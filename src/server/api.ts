import { randomUUID, timingSafeEqual } from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { requireAdmin } from './auth';
import { config } from './config';
import { db } from './db';
import {
  CARD_KINDS,
  CARD_LANGS,
  CARD_THEMES,
  type BusinessCardData,
  type CardKind,
  type CardLang,
  type CardTheme,
  type LeadInput,
  cardData,
  cardDesigns,
  cardNotice,
  designImageUrls,
  label,
  cardSlug,
  cardVisible,
  leadFields,
  leadRedirect,
  renderCard,
  vcard,
} from './cards';
import { h, sqlOr503, str, UUID } from './http';
import { DEMO_SLUG, MENU_LANGS, MENU_THEMES, type Menu, buildOrder, demoMenu, menuData, menuText, newTableToken, parseMenuText, publicMenu, renderMenu } from './menus';
import { ALLOWED_TYPES, deleteImage, uploadImage } from './storage';
import { invoices } from './invoices';
import { adminInvites, invites } from './invites';
import { createAuthUser, kunde, tvAdmin, tvPublic } from './tv-api';
import {
  PLACE_ID_SETTING,
  REVIEWS_SETTING,
  REVIEW_MAX_AGE_DAYS,
  fetchReviews,
} from './reviews';
import { type MaintenanceState, newToken, parseMaintenance, sha256Hex } from './maintenance';
import { type EnquiryMailData, type OrderMailItem, enquiryNotification, leadNotification, mailer, orderConfirmation } from './mail';
import {
  CANCELLED_EVENTS,
  PAID_EVENTS,
  WEBHOOK_EVENTS,
  blocksCheckout,
  checkStripe,
  createCheckoutSession,
  verifyWebhook,
  webhookStatus,
} from './stripe';

/* eslint-disable @typescript-eslint/no-explicit-any */

const LANGS = ['de', 'fr', 'en', 'tr', 'ku'];
const TOPICS = ['cards', 'web', 'sh', 'abo', 'update', 'wartung', 'gastro', 'other'];
const PLANS = ['basis', 'business', 'premium', 'start', 'standard', 'komplett', 'pflege', 'plus'];

/** Nur erlaubte Spalten übernehmen; leere Texte werden zu NULL. */
function pick(body: any, cols: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const c of cols) {
    if (!(c in (body ?? {}))) continue;
    const v = body[c];
    out[c] = typeof v === 'string' ? (v.trim() === '' ? null : v.trim()) : v;
  }
  return out;
}

/** Einfache Bremse gegen Formular-Spam, pro Server-Instanz. */
const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

/** Nur die grobe Gattung, nie die IP — siehe Datenschutzerklärung. */
const deviceOf = (req: Request): 'ios' | 'android' | 'other' => {
  const ua = String(req.headers['user-agent'] ?? '');
  return /iphone|ipad|ipod/i.test(ua) ? 'ios' : /android/i.test(ua) ? 'android' : 'other';
};

const clientIp = (req: Request) =>
  String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? '').split(',')[0].trim();

function origin(req: Request): string {
  if (config.siteUrl) return config.siteUrl;
  const proto = String(req.headers['x-forwarded-proto'] ?? req.protocol).split(',')[0];
  return `${proto}://${req.get('host')}`;
}

async function shopEnabled(sql: NonNullable<ReturnType<typeof db>>): Promise<boolean> {
  if (!config.stripeSecretKey) return false;
  const [row] = await sql`select value from settings where key = 'shop_enabled'`;
  return row?.['value'] === true;
}

// ── NFC-Weiterleitung ──────────────────────────────────────
export async function nfcRedirect(req: Request, res: Response) {
  res.set('Cache-Control', 'no-store');
  res.set('Referrer-Policy', 'no-referrer');
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  const sql = db();
  if (!sql || !/^[a-z0-9-]{3,50}$/.test(slug)) return res.redirect(302, '/');

  const device = deviceOf(req);
  try {
    const [row] = await sql`
      with r as (select id, target_url from redirects where slug = ${slug} and active),
           s as (insert into scans (redirect_id, device) select id, ${device} from r)
      select target_url from r`;
    return res.redirect(302, row ? String(row['target_url']) : '/');
  } catch (err) {
    console.error('[r]', err);
    return res.redirect(302, '/');
  }
}

/**
 * Bestellbestätigung an den Kunden, Kopie ans eigene Postfach. Wird nur beim
 * Übergang auf „bezahlt" aufgerufen, also genau einmal je Bestellung.
 *
 * Ein Fehler beim Verschicken darf den Webhook nicht scheitern lassen: Stripe
 * würde das Ereignis sonst endlos erneut zustellen, obwohl die Bestellung
 * längst bezahlt ist. Darum wird er nur protokolliert.
 */
async function confirmOrder(
  sql: NonNullable<ReturnType<typeof db>>,
  order: Record<string, unknown>,
  base: string,
): Promise<void> {
  const to = String(order['customer_email'] ?? '').trim();
  const transport = mailer();
  if (!to || !transport) return;
  try {
    const [row] = await sql`select value from settings where key = 'invoice_profile'`;
    const sender = ((row?.['value'] as Record<string, string>) ?? {}) as Record<string, string>;
    const { subject, text } = orderConfirmation({
      orderId: String(order['id']),
      customerName: (order['customer_name'] as string | null) ?? null,
      items: ((order['items'] as OrderMailItem[]) ?? []).filter((i) => i && i.label),
      amountTotal: Number(order['amount_total']) || 0,
      siteUrl: base,
      sender,
    });
    await transport.sendMail({
      from: { name: sender['company'] || 'Breisgau Digital', address: config.smtpUser },
      to,
      bcc: config.smtpUser,
      subject,
      text,
    });
  } catch (err) {
    console.error('[shop] Bestellbestätigung', err);
  }
}

/**
 * Nach der Bezahlung: für jede bestellte NFC-Karte einen Entwurf anlegen.
 *
 * So entsteht aus einer Bestellung Arbeit im Portal statt einer Notiz im
 * Postfach: die Karte steht da, ist der Bestellung zugeordnet und wartet auf
 * ihren Inhalt. `active = false` — bis wir sie gefüllt und freigegeben haben,
 * zeigt /k/<name> sie nicht.
 *
 * Läuft im Ablauf des Webhooks und darf ihn nicht scheitern lassen: Stripe
 * würde das Ereignis sonst endlos erneut zustellen, obwohl längst bezahlt
 * ist. Darum wird ein Fehler nur protokolliert.
 *
 * Mehrfach kann es nicht laufen: aufgerufen wird es nur beim Übergang auf
 * „bezahlt", und den macht genau eine Abfrage genau einmal.
 *
 * Hat der Kunde die Karte im Gestalter selbst gefüllt (/karte-gestalten), steht
 * sein Entwurf in `card_designs` und wird übernommen — die Karte kommt dann
 * fertig im Portal an statt leer. Sonst bleibt es beim bisherigen Platzhalter.
 */
export async function draftCards(sql: NonNullable<ReturnType<typeof db>>, order: Record<string, unknown>): Promise<number> {
  const items = (order['items'] as { key?: string; qty?: number }[] | null) ?? [];
  const label = str(order['business_name'], 200);
  // Erneut geprüft, nicht bloß gelesen: die Spalte ist frei geformtes JSON,
  // und was die Karte nicht kennt, darf nicht in `data` landen.
  const designs = cardDesigns(order['card_designs']) ?? {};
  let made = 0;

  for (const item of items) {
    const kind = CARD_KINDS.find((k) => `card.${k}` === item?.key);
    if (!kind) continue;
    const qty = Math.min(Math.max(Math.floor(Number(item?.qty) || 0), 0), 20);

    for (let n = 0; n < qty; n++) {
      // Der Inhalt läuft durch dieselbe Prüfung wie im Portal, damit im Feld
      // `data` nie etwas steht, das die Karte nicht kennt.
      const draft =
        designs[kind] ??
        cardData(kind, kind === 'business' ? { company: label || 'Neue Karte' } : { headline: 'Alles Gute!' }) ??
        {};
      // Die Sprache der Bestellung ist geprüft (LANGS im Checkout) — geprüft
      // wird sie hier trotzdem: eine Zeile, die die Spaltenprüfung verletzt,
      // würde eine bezahlte Karte verschlucken.
      const lang = CARD_LANGS.includes(order['lang'] as CardLang) ? (order['lang'] as CardLang) : 'de';

      // Zwei Karten dürfen nicht denselben Kurznamen haben. Bei einem
      // Zusammenstoß hilft ein neuer Anhang, darum ein paar Versuche.
      for (let tries = 0; tries < 5; tries++) {
        const slug = cardSlug(label, randomUUID().slice(0, 6));
        const [row] = await sql`
          insert into cards (slug, kind, theme, lang, data, label, order_id, active)
          values (${slug}, ${kind}, 'brand', ${lang}, ${sql.json(draft as any)},
                  ${label}, ${String(order['id'])}, false)
          on conflict (slug) do nothing
          returning id`;
        if (row) {
          made++;
          break;
        }
      }
    }
  }
  return made;
}

/**
 * Seite einer NFC-Karte: /k/<slug>. Zählt die Okutma in derselben Abfrage,
 * wie /r/<slug> es für die Kurzlinks tut. Unbekannt oder abgeschaltet →
 * zurück auf die Startseite, damit eine alte Karte nie ins Leere zeigt.
 */
export async function cardPage(req: Request, res: Response) {
  res.set('Cache-Control', 'no-store');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('X-Content-Type-Options', 'nosniff');
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  const sql = db();
  if (!sql || !/^[a-z0-9-]{3,50}$/.test(slug)) return res.redirect(302, '/');

  // Rückmeldung des Kontaktbogens: sie steht in der Adresse, weil nach dem
  // Absenden weitergeleitet wird (POST-Redirect-GET).
  const notice = cardNotice(req.query as Record<string, unknown>);

  /**
   * Vorschau vor der Freigabe. Die Bestellbestätigung verspricht dem Kunden
   * „die Adresse zur Freigabe" — ohne das hier wäre das ein Versprechen, das
   * der Code nicht halten kann: eine abgeschaltete Karte leitet sonst auf die
   * Startseite.
   *
   * Der Schlüssel ist die id der Karte selbst: ein Zufalls-UUID, aus dem
   * Kurznamen nicht zu erraten, und keine neue Spalte nötig. Wer den Link
   * nicht hat, sieht die Karte nicht.
   */
  const token = str(req.query['vorschau'], 40);

  try {
    // Bei einer Vorschau wird nicht gezählt: da schaut der Kunde auf seinen
    // Entwurf, das ist keine Okutma.
    const [row] = token
      ? await sql`select id, slug, kind, theme, lang, data, active from cards where slug = ${slug}`
      : await sql`
          with c as (select id, slug, kind, theme, lang, data, active from cards where slug = ${slug} and active),
               s as (insert into scans (card_id, device) select id, ${deviceOf(req)} from c)
          select id, slug, kind, theme, lang, data, active from c`;
    if (!row) return res.redirect(302, '/');

    // Mit Schlüssel, aber dem falschen: nichts verraten, wie ohne Karte.
    if (!cardVisible(row['active'], token, row['id'])) return res.redirect(302, '/');
    const preview = row['active'] !== true;

    return res.type('html').send(
      renderCard(
        {
          slug: String(row['slug']),
          kind: row['kind'] as CardKind,
          theme: row['theme'] as CardTheme,
          lang: row['lang'] as CardLang,
          preview,
          data: row['data'] as never,
        },
        origin(req),
        notice,
      ),
    );
  } catch (err) {
    console.error('[k]', err);
    return res.redirect(302, '/');
  }
}

/**
 * Dieselbe Karte als Kontaktdatei: /k/<slug>/kontakt.vcf. Das Handy legt sie
 * direkt in die Kontakte, der Rechner lädt sie herunter.
 *
 * Hier wird nichts gezählt: die Okutma steht längst in der Statistik — der
 * Knopf sitzt auf der Seite, die sie gerade erzeugt hat. Und nur Firmenkarten
 * haben Kontaktdaten; eine Geburtstagskarte gehört in kein Adressbuch.
 */
export async function cardVcard(req: Request, res: Response) {
  res.set('Cache-Control', 'no-store');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('X-Content-Type-Options', 'nosniff');
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  const sql = db();
  if (!sql || !/^[a-z0-9-]{3,50}$/.test(slug)) return res.redirect(302, '/');

  try {
    // Wie bei der Seite: mit dem Vorschau-Schlüssel auch vor der Freigabe,
    // sonst führt der Knopf im Entwurf ins Leere.
    const token = str(req.query['vorschau'], 40);
    const [row] = await sql`select id, data, active from cards where slug = ${slug} and kind = 'business'`;
    if (!row) return res.redirect(302, '/');
    if (!cardVisible(row['active'], token, row['id'])) return res.redirect(302, '/');
    const body = vcard(row['data'] as BusinessCardData);
    // Karte ohne Telefon, Mail, Web und Adresse: zurück auf die Karte.
    if (!body) return res.redirect(302, `/k/${slug}`);
    res.set('Content-Disposition', `attachment; filename="${slug}.vcf"`);
    return res.type('text/vcard; charset=utf-8').send(body);
  } catch (err) {
    console.error('[k.vcf]', err);
    return res.redirect(302, '/');
  }
}

/**
 * Speisekarte eines Kunden: /m/<slug>. Zählt den Aufruf in derselben Abfrage.
 * Unbekannt oder abgeschaltet → Startseite. Mit dem Vorschau-Schlüssel (der id
 * der Karte, wie bei den NFC-Karten) sieht man auch den Entwurf, ungezählt.
 */
export async function menuPage(req: Request, res: Response) {
  res.set('Cache-Control', 'no-store');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('X-Content-Type-Options', 'nosniff');
  // Die Seite bringt ihr Skript und ihre Stile selbst mit und holt nur Bilder von außen;
  // Bestellungen gehen ausschließlich an die eigene Domain. Einbetten in fremde Seiten ist verboten.
  res.set(
    'Content-Security-Policy',
    "default-src 'none'; img-src 'self' https: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  );
  res.set('X-Frame-Options', 'DENY');
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  if (slug === DEMO_SLUG) return res.type('html').send(renderMenu(demoMenu(origin(req)), origin(req), { lang: str(req.query['l'], 5) ?? undefined }));
  const sql = db();
  if (!sql || !/^[a-z0-9-]{3,50}$/.test(slug)) return res.redirect(302, '/');
  const token = str(req.query['vorschau'], 40);
  try {
    const [row] = token
      ? await sql`select id, slug, lang, theme, data, active, ordering from menus where slug = ${slug}`
      : await sql`
          with m as (select id, slug, lang, theme, data, active, ordering from menus where slug = ${slug} and active),
               s as (insert into scans (menu_id, device) select id, ${deviceOf(req)} from m)
          select id, slug, lang, theme, data, active, ordering from m`;
    if (!row || !cardVisible(row['active'], token, row['id'])) return res.redirect(302, '/');
    const data = menuData(row['data']);
    if (!data) return res.redirect(302, '/');
    const menu: Menu = {
      slug: String(row['slug']),
      lang: row['lang'] as Menu['lang'],
      theme: row['theme'] as Menu['theme'],
      preview: row['active'] !== true,
      data,
    };
    // Bestellen nur mit gültigem Tischkürzel (aus dem QR-Code/NFC-Aufsteller auf dem Tisch).
    let table: { label: string; token: string } | undefined;
    const t = str(req.query['t'], 64);
    if (t && row['ordering'] === true && row['active'] === true) {
      const [tr] = await sql`select label from menu_tables where menu_id = ${row['id']} and token = ${t}`;
      if (tr) table = { label: String(tr['label']), token: t };
    }
    // /m/<slug>/karte: die ganze Karte für Gäste außer Haus; /m/<slug>: die Seite am Tisch.
    const view = /\/karte\/?$/.test(req.path) ? 'full' : undefined;
    return res.type('html').send(renderMenu(menu, origin(req), { lang: str(req.query['l'], 5) ?? undefined, table, view }));
  } catch (err) {
    console.error('[m]', err);
    return res.redirect(302, '/');
  }
}

/**
 * Die Karte als JSON für die eigene Website des Betriebs: /m/<slug>/karte.json.
 * Nur freigegebene Karten, ohne Vorschau und ohne Zählung. Der Inhalt ist derselbe
 * wie auf /m/<slug>/karte; die Website baut daraus eine statische Seite.
 */
export async function menuJson(req: Request, res: Response) {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Access-Control-Allow-Origin', '*');
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  const sql = db();
  if (!sql) return res.status(503).json({ error: 'unavailable' });
  if (!/^[a-z0-9-]{3,50}$/.test(slug)) return res.status(404).json({ error: 'not found' });
  try {
    const [row] = await sql`select data, updated_at from menus where slug = ${slug} and active`;
    const data = row ? menuData(row['data']) : null;
    if (!data) return res.status(404).json({ error: 'not found' });
    // ?l=en: Rubriken und Gerichte aus der Übersetzung; unbekannte Sprache = Hauptsprache.
    const l = str(req.query['l'], 5);
    const lang = (MENU_LANGS as readonly string[]).includes(l ?? '') ? (l as Menu['lang']) : undefined;
    res.set('Cache-Control', 'public, max-age=300');
    return res.json({ updatedAt: new Date(row!['updated_at'] as string).toISOString(), lang: lang ?? null, ...publicMenu(data, lang) });
  } catch (err) {
    console.error('[m.json]', err);
    return res.status(500).json({ error: 'failed' });
  }
}

/**
 * Rumpf des Kontaktbogens. Die Karte schickt ein gewöhnliches Formular, kein
 * JSON — darum ein eigener Parser, und ein enges Limit: mehr als ein paar
 * Zeilen Text nimmt der Bogen nicht.
 */
export const leadBody = express.urlencoded({ extended: false, limit: '16kb' });

/**
 * Ein Gast lässt seine Daten auf einer Firmenkarte: POST /k/<slug>/kontakt.
 *
 * Danach wird immer weitergeleitet (303), damit ein Neuladen den Eintrag
 * nicht ein zweites Mal schickt. Was schiefgeht, steht in der Adresse, nicht
 * in einer Fehlerseite — die Karte soll nie kaputt aussehen.
 *
 * Gespeichert wird nur, was im Bogen steht, und die grobe Gerätegattung.
 * Keine IP-Adresse: was nicht gespeichert wird, muss auch nicht geschützt
 * werden.
 */
export async function cardLead(req: Request, res: Response) {
  res.set('Cache-Control', 'no-store');
  res.set('Referrer-Policy', 'no-referrer');
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  const sql = db();
  if (!sql || !/^[a-z0-9-]{3,50}$/.test(slug)) return res.redirect(302, '/');
  const drop = leadRedirect(slug, 'drop');

  // Ein Bot bekommt dieselbe Antwort wie ein Mensch — er soll nicht lernen,
  // woran es lag.
  const lead = leadFields(req.body);
  if (lead === 'trap') return res.redirect(303, drop);
  if (limited('lead:' + clientIp(req), 5, 10 * 60_000)) return res.redirect(303, drop);
  if (lead === 'consent') return res.redirect(303, leadRedirect(slug, 'consent'));
  if (lead === 'need') return res.redirect(303, leadRedirect(slug, 'need'));

  try {
    const [card] = await sql`select id, lang, data from cards where slug = ${slug} and active and kind = 'business'`;
    if (!card) return res.redirect(302, '/');
    const data = card['data'] as BusinessCardData | null;
    // Nur Karten, auf denen der Bogen ausdrücklich eingeschaltet ist.
    if (data?.leads !== true) return res.redirect(303, drop);

    /**
     * Art. 7 Abs. 1 DSGVO: die Einwilligung muss nachweisbar sein. Also wird
     * nicht ein „ja" gespeichert, sondern der genaue Satz, dem zugestimmt
     * wurde — und zwar der vom Server, nicht der aus dem Browser: sonst
     * könnte man behaupten, einem anderen Satz zugestimmt zu haben. Der
     * Zeitpunkt ist `created_at`.
     */
    const lang = CARD_LANGS.includes(card['lang'] as CardLang) ? (card['lang'] as CardLang) : 'de';
    const consent = label(lang, 'leadConsent');

    await sql`
      insert into card_leads (card_id, name, email, phone, company, message, device, consent)
      values (${String(card['id'])}, ${lead.name}, ${lead.email}, ${lead.phone},
              ${lead.company}, ${lead.message}, ${deviceOf(req)}, ${consent})`;

    // Bei der Gelegenheit ausräumen, was zu alt ist. Das ist der Weg, auf dem
    // die Frist aus der Datenschutzerklärung auch ohne eingerichteten
    // Tageslauf eingehalten wird.
    void purgeLeads(sql)
      .then((n) => n && console.log('[k.kontakt] alte Kontakte gelöscht:', n))
      .catch((err) => console.error('[k.kontakt] Aufräumen', err));

    // Gespeichert ist gespeichert: die Benachrichtigung darf den Gast nicht
    // aufhalten und auch nicht scheitern lassen, was schon in der Datenbank
    // steht. Darum ohne await und mit eigenem Fang.
    void notifyLead(lead, {
      slug,
      title: data.company,
      lang,
      base: origin(req),
    }).catch((err) => console.error('[k.kontakt] Benachrichtigung', err));

    return res.redirect(303, leadRedirect(slug, 'ok'));
  } catch (err) {
    console.error('[k.kontakt]', err);
    return res.redirect(303, drop);
  }
}

/**
 * Uns melden, dass jemand seine Daten dagelassen hat. `reply-to` ist die
 * Adresse des Gastes: ein Klick auf Antworten geht an ihn, nicht an uns.
 */
async function notifyLead(
  lead: LeadInput,
  card: { slug: string; title: string; lang: string; base: string },
): Promise<void> {
  const transport = mailer();
  if (!transport) return;
  const { subject, text } = leadNotification({
    cardTitle: card.title,
    cardSlug: card.slug,
    lang: card.lang,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    message: lead.message,
    siteUrl: card.base,
  });
  await transport.sendMail({
    from: { name: 'Breisgau Digital', address: config.smtpUser },
    to: config.smtpUser,
    ...(lead.email ? { replyTo: lead.email } : {}),
    subject,
    text,
  });
}

/**
 * Uns melden, dass über den Anfrage-Assistenten jemand geschrieben hat.
 * `reply-to` ist die E-Mail-Adresse des Kunden, falls er eine angegeben hat —
 * eine Telefonnummer taugt nicht als Antwortadresse.
 */
async function notifyEnquiry(d: EnquiryMailData): Promise<void> {
  const transport = mailer();
  if (!transport) return;
  const { subject, text } = enquiryNotification(d);
  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.reach) ? d.reach : null;
  await transport.sendMail({
    from: { name: 'Breisgau Digital', address: config.smtpUser },
    to: config.smtpUser,
    ...(replyTo ? { replyTo } : {}),
    subject,
    text,
  });
}

/**
 * Wie lange ein hinterlassener Kontakt höchstens liegen bleibt.
 *
 * Die Zahl steht auch in der Datenschutzerklärung (/datenschutz, Abschnitt zu
 * den NFC-Karten). Wer sie hier ändert, ändert eine Zusage an den Gast — dann
 * muss der Text mit.
 */
export const LEAD_RETENTION_MONTHS = 12;

/**
 * Alte Kontakte löschen. Zwei Wege führen hierher, damit die Zusage auch
 * dann stimmt, wenn einer ausfällt:
 *
 *   * bei jedem neuen Eintrag (kostet eine Anweisung auf einem seltenen Weg),
 *   * einmal am Tag über /api/cron/cleanup, für den Fall, dass gar keine
 *     neuen Kontakte mehr kommen.
 *
 * Gibt zurück, wie viele Zeilen gegangen sind — nie, welche.
 */
/**
 * So lange darf ein hochgeladenes Bild ohne Bestellung liegen bleiben.
 *
 * Zwei Wochen, weil der Gestalter kein Formular ist, das man in einem Zug
 * ausfüllt: wer ein Logo hochlädt, holt danach vielleicht erst das
 * Portrait vom Fotografen. Ein Entwurf, der so lange nicht bestellt wurde,
 * wird es auch nicht mehr — und bis dahin steht er im Browser des Kunden,
 * nicht bei uns.
 */
export const UPLOAD_RETENTION_DAYS = 14;

/**
 * Hochgeladene Bilder, die nie in einer Bestellung auftauchten, wegräumen.
 *
 * Erst aus dem Speicher, dann aus dem Verzeichnis: andersherum wüsste
 * niemand mehr, welche Datei zu löschen wäre, wenn der Lauf dazwischen
 * abbricht. Eine Datei, die sich nicht löschen lässt, bleibt darum auch im
 * Verzeichnis und wird beim nächsten Lauf erneut versucht.
 *
 * Gibt zurück, wie viele gegangen sind — nie, welche.
 */
export async function purgeUploads(sql: NonNullable<ReturnType<typeof db>>): Promise<number> {
  const old = await sql`
    select id, path from card_uploads
    where claimed_at is null
      and created_at < now() - ${`${UPLOAD_RETENTION_DAYS} days`}::interval
    limit 500`;

  let gone = 0;
  for (const row of old) {
    if (!(await deleteImage(String(row['path'])))) continue;
    await sql`delete from card_uploads where id = ${String(row['id'])}`;
    gone++;
  }
  return gone;
}

/**
 * Die Bilder einer Bestellung als „gehört dazu" merken.
 *
 * Ein Fehler hier darf die Bestellung nicht scheitern lassen: bezahlt ist
 * bezahlt, und das Schlimmste, was passiert, ist ein Bild, das zwei Wochen
 * später weggeräumt wird, obwohl es gebraucht wurde. Darum wird der Fehler
 * nur protokolliert — sichtbar genug, um ihn zu bemerken.
 */
async function claimUploads(
  sql: NonNullable<ReturnType<typeof db>>,
  designs: Parameters<typeof designImageUrls>[0],
): Promise<void> {
  const urls = designImageUrls(designs);
  if (!urls.length) return;
  try {
    await sql`update card_uploads set claimed_at = now() where claimed_at is null and url in ${sql(urls)}`;
  } catch (err) {
    console.error('[upload] Zuordnung zur Bestellung', err);
  }
}

/**
 * Darf dieser Aufruf aufräumen?
 *
 * Ohne gesetztes Geheimnis nie — eine offene Löschstrecke im Netz wäre
 * schlimmer als ein ausgefallener Lauf. Verglichen wird in konstanter Zeit:
 * ein zeichenweiser Vergleich verrät über die Laufzeit, wie weit jemand
 * richtig geraten hat.
 */
export function cronAuthorized(header: unknown, secret: string): boolean {
  if (!secret) return false;
  const sent = Buffer.from(typeof header === 'string' ? header : '');
  const want = Buffer.from(`Bearer ${secret}`);
  // timingSafeEqual wirft bei verschiedenen Längen, darum vorher prüfen.
  return sent.length === want.length && timingSafeEqual(sent, want);
}

/**
 * Bewertungen, die zu lange liegen, löschen. Google erlaubt nur ein
 * begrenztes Zwischenspeichern — was älter ist als REVIEW_MAX_AGE_DAYS, darf
 * nicht bleiben, auch wenn es hübsch auf der Seite aussah.
 */
export async function purgeReviews(sql: NonNullable<ReturnType<typeof db>>): Promise<number> {
  const gone = await sql`
    delete from reviews
    where fetched_at < now() - ${`${REVIEW_MAX_AGE_DAYS} days`}::interval
    returning id`;
  return gone.length;
}

/**
 * Bewertungen bei Google holen und in die eigene Datenbank schreiben.
 *
 * Bestehende Zeilen werden aktualisiert, nicht verdoppelt (`external_id`).
 * Das Ergebnis — auch ein Fehlschlag — landet unter `google_reviews` in den
 * Einstellungen, damit das Portal sagen kann, was zuletzt passiert ist.
 */
export async function refreshReviews(
  sql: NonNullable<ReturnType<typeof db>>,
): Promise<{ ok: boolean; saved: number; changed: boolean; purged?: number; error?: string }> {
  const [row] = await sql`select value from settings where key = ${PLACE_ID_SETTING}`;
  const placeId = String(row?.['value'] ?? '').trim();

  const [before, previous] = await Promise.all([reviewsFingerprint(sql), reviewSummary(sql)]);
  const result = await fetchReviews(placeId);

  if (!result.ok) {
    /**
     * Note und Anzahl bleiben stehen. Google einmal nicht erreichbar heißt
     * nicht, dass der Betrieb keine Bewertungen mehr hat — sie zu leeren
     * würde beim nächsten Bauen das „4,9 von 5" von der Seite nehmen. Was
     * wirklich zu alt ist, räumt purgeReviews weg, und ohne Bewertungen
     * zeigt der Abschnitt sich gar nicht.
     */
    await writeSummary(sql, {
      rating: previous.rating,
      total: previous.total,
      fetched_at: new Date().toISOString(),
      via: null,
      error: result.error ?? 'unbekannt',
      detail: result.detail ?? null,
    });
    return { ok: false, saved: 0, changed: false, error: result.error };
  }

  for (const r of result.reviews) {
    await sql`
      insert into reviews (source, external_id, author, rating, text, published_at, published_label, lang, fetched_at)
      values ('google', ${r.externalId}, ${r.author}, ${r.rating}, ${r.text},
              ${r.publishedAt}, ${r.publishedLabel}, ${r.lang}, now())
      on conflict (source, external_id) do update set
        author = excluded.author, rating = excluded.rating, text = excluded.text,
        published_at = excluded.published_at, published_label = excluded.published_label,
        lang = excluded.lang, fetched_at = now()`;
  }

  await writeSummary(sql, {
    rating: result.rating,
    total: result.total,
    fetched_at: new Date().toISOString(),
    via: result.via,
    error: null,
    detail: null,
  });

  const purged = await purgeReviews(sql);
  // Die Website zeigt den Stand der letzten Bauzeit. Ob neu gebaut werden
  // muss, entscheidet sich hier — nicht am Kalender.
  const changed = (await reviewsFingerprint(sql)) !== before;
  return { ok: true, saved: result.reviews.length, changed, purged };
}

/** Was unter `google_reviews` steht — leer, wenn noch nie geholt wurde. */
async function reviewSummary(sql: NonNullable<ReturnType<typeof db>>): Promise<{ rating: number | null; total: number | null }> {
  const [row] = await sql`select value from settings where key = ${REVIEWS_SETTING}`;
  const value = (row?.['value'] ?? {}) as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  return { rating: num(value['rating']), total: num(value['total']) };
}

async function writeSummary(sql: NonNullable<ReturnType<typeof db>>, summary: Record<string, unknown>): Promise<void> {
  await sql`
    insert into settings (key, value) values (${REVIEWS_SETTING}, ${sql.json(summary as never)})
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

/**
 * Fingerabdruck dessen, was die Website zeigt.
 *
 * Absichtlich nur die sichtbaren Felder: `fetched_at` ändert sich bei jedem
 * Lauf, und ein neuer Bau deswegen wäre jeden Tag einer für nichts. Die
 * Zeitangabe („vor zwei Monaten") steht dagegen auf der Seite und gehört
 * darum dazu.
 */
async function reviewsFingerprint(sql: NonNullable<ReturnType<typeof db>>): Promise<string> {
  const rows = await sql`
    select external_id, rating, text, published_label, published_at
    from reviews
    where not hidden and length(text) > 0
    order by external_id`;
  const { rating, total } = await reviewSummary(sql);
  return JSON.stringify([rows, rating, total]);
}

export async function purgeLeads(sql: NonNullable<ReturnType<typeof db>>): Promise<number> {
  const gone = await sql`
    delete from card_leads
    where created_at < now() - ${`${LEAD_RETENTION_MONTHS} months`}::interval
    returning id`;
  return gone.length;
}

export const api = express.Router();

// Stripe braucht den unveränderten Rohtext für die Signaturprüfung.
api.post(
  '/stripe/webhook',
  express.raw({ type: 'application/json', limit: '1mb' }),
  h(async (req, res) => {
    const secret = config.stripeWebhookSecret;
    const sig = String(req.headers['stripe-signature'] ?? '');
    if (!secret || !Buffer.isBuffer(req.body) || !verifyWebhook(req.body, sig, secret)) {
      // Laut protokollieren: passt das Geheimnis nicht zum Modus des
      // Schlüssels, bleiben bezahlte Bestellungen sonst stumm auf „offen".
      console.error(
        '[stripe] Webhook abgewiesen — Signatur passt nicht zu STRIPE_WEBHOOK_SECRET.',
        secret ? 'Testmodus und Echtbetrieb haben verschiedene Geheimnisse.' : 'STRIPE_WEBHOOK_SECRET fehlt.',
      );
      return res.status(400).json({ error: 'bad_signature' });
    }
    const event = JSON.parse(req.body.toString('utf8'));
    const sql = sqlOr503(res);
    if (!sql) return;
    if (PAID_EVENTS.includes(event.type)) {
      const s = event.data.object;
      const shipping = s.collected_information?.shipping_details ?? s.shipping_details ?? null;
      await sql`
        update orders set
          customer_email = ${s.customer_details?.email ?? null},
          customer_name = ${s.customer_details?.name ?? null},
          phone = ${s.customer_details?.phone ?? null},
          shipping = ${shipping ? sql.json(shipping) : null},
          amount_total = ${(s.amount_total ?? 0) / 100}
        where stripe_session_id = ${s.id}`;

      // Auf „bezahlt" nur beim ersten Mal: Stripe stellt dasselbe Ereignis
      // notfalls mehrfach zu, und die Bestätigung darf nur einmal raus.
      if (s.payment_status === 'paid') {
        const [order] = await sql`
          update orders set status = 'bezahlt', paid_at = now()
          where stripe_session_id = ${s.id} and status = 'offen'
          returning id, items, amount_total, customer_email, customer_name, business_name, lang, card_designs`;
        if (order) {
          // Erst die Entwürfe, dann die Mail: die Mail verspricht dem Kunden,
          // dass wir seine Karte einrichten — dann soll sie auch schon im
          // Portal liegen.
          try {
            const made = await draftCards(sql, order);
            if (made) console.log('[shop] Kartenentwürfe angelegt:', made);
          } catch (err) {
            console.error('[shop] Kartenentwürfe', err);
          }
          await confirmOrder(sql, order, origin(req));
        }
      }
    }
    if (CANCELLED_EVENTS.includes(event.type)) {
      await sql`update orders set status = 'storniert' where stripe_session_id = ${event.data.object.id} and status = 'offen'`;
    }
    return res.json({ received: true });
  }),
);

// Der Rechnungsversand trägt das PDF im Body: erst anmelden, dann bis 4 MB lesen.
api.post('/admin/invoices/:id/send', requireAdmin, express.json({ limit: '4mb' }));

// Digitale Einladungen: eigene Körpergrenzen je Route (Fotos, große Einladung),
// darum vor dem allgemeinen JSON-Parser.
api.use('/invites', invites);

// TV-Menütafeln: Kundenbereich mit eigener Körpergrenze (ganze Karte), Stempel öffentlich.
api.use('/kunde', kunde);
api.use('/tv', tvPublic);

api.use(express.json({ limit: '32kb' }));

/**
 * Bestellung vom Tisch: POST /api/menu-order. Angenommen wird sie nur mit dem
 * geheimen Tischkürzel (steckt im QR-Code/NFC-Aufsteller auf genau diesem
 * Tisch), bei aktiver Karte mit eingeschaltetem Bestellen. Namen und Preise
 * kommen von der gespeicherten Karte, nicht vom Gast (siehe buildOrder).
 * Bremsen: eine Bestellung je Tisch alle 30 s, höchstens 5 offene je Tisch.
 */
api.post(
  '/menu-order',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const slug = String(req.body?.slug ?? '').toLowerCase();
    const token = str(req.body?.t, 64);
    if (!token || !/^[a-z0-9-]{3,50}$/.test(slug)) return res.status(403).json({ error: 'forbidden' });
    const [t] = await sql`
      select t.id, t.label, m.id as menu_id, m.data
      from menu_tables t join menus m on m.id = t.menu_id
      where m.slug = ${slug} and m.active and m.ordering and t.token = ${token}`;
    if (!t) return res.status(403).json({ error: 'forbidden' });
    const data = menuData(t['data']);
    const order = data && buildOrder(data, req.body);
    if (!order) return res.status(400).json({ error: 'invalid_order' });
    // Prüfen und Einfügen in einer Anweisung: zwei gleichzeitige Anfragen vom selben Tisch
    // dürfen die Bremse nicht beide passieren.
    res.set('Cache-Control', 'no-store');
    const [row] = await sql`
      insert into menu_orders (menu_id, table_id, table_label, items, total_cents, note)
      select ${t['menu_id']}, ${t['id']}, ${t['label']}, ${sql.json(order.lines as any)}, ${order.totalCents}, ${order.note}
      where not exists (select 1 from menu_orders where table_id = ${t['id']} and created_at > now() - interval '30 seconds')
        and (select count(*) from menu_orders where table_id = ${t['id']} and status = 'new') < 5
      returning id`;
    if (!row) return res.status(429).json({ error: 'slow_down' });
    return res.status(201).json({ id: row['id'] });
  }),
);

// ── Öffentlich: Anfrage speichern ──────────────────────────
api.post(
  '/enquiry',
  h(async (req, res) => {
    const b = req.body ?? {};
    if (b.website) return res.status(201).json({ ok: true }); // Honeypot: still verwerfen
    if (limited('enq:' + clientIp(req), 5, 10 * 60_000)) return res.status(429).json({ error: 'too_many' });

    const name = str(b.name, 200);
    const reach = str(b.reach, 200);
    if (!name || !reach) return res.status(400).json({ error: 'invalid' });
    const topics = Array.isArray(b.topics) ? b.topics.filter((t: unknown) => TOPICS.includes(String(t))) : [];
    const plan = PLANS.includes(b.plan) ? b.plan : null;
    const billing = ['monthly', 'yearly'].includes(b.billing) ? b.billing : null;
    const lang = LANGS.includes(b.lang) ? b.lang : null;

    const sql = sqlOr503(res);
    if (!sql) return;
    await sql`
      insert into enquiries (name, business, reach, message, topics, plan, billing, lang)
      values (${name}, ${str(b.business, 200)}, ${reach}, ${str(b.message, 5000)}, ${topics}, ${plan}, ${billing}, ${lang})`;

    // Gespeichert ist gespeichert: die E-Mail an uns darf die Antwort an den
    // Kunden nicht aufhalten und nicht scheitern lassen, was schon in der
    // Datenbank steht. Darum ohne await und mit eigenem Fang.
    void notifyEnquiry(
      { name, reach, business: str(b.business, 200), message: str(b.message, 5000), topics, plan, lang, siteUrl: origin(req) },
    ).catch((err) => console.error('[enquiry] Benachrichtigung', err));
    return res.status(201).json({ ok: true });
  }),
);

// ── Aufräumen (Vercel Cron, einmal am Tag) ─────────────────
/**
 * Löscht Kontakte, die älter sind als die Frist in der
 * Datenschutzerklärung. Vercel ruft die Strecke nach dem Eintrag in
 * vercel.json auf und schickt dabei `Authorization: Bearer $CRON_SECRET`.
 *
 * Ohne gesetztes Geheimnis nimmt die Strecke niemanden an: eine offene
 * Löschstrecke im Netz wäre schlimmer als ein ausgefallener Lauf — und
 * aufgeräumt wird ohnehin auch bei jedem neuen Eintrag.
 */
api.get(
  '/cron/cleanup',
  h(async (req, res) => {
    if (!config.cronSecret) return res.status(503).json({ error: 'not_configured' });
    if (!cronAuthorized(req.headers['authorization'], config.cronSecret)) {
      return res.status(401).json({ error: 'unauthorized' });
    }

    const sql = sqlOr503(res);
    if (!sql) return;
    const removed = await purgeLeads(sql);
    console.log('[cron] alte Kontakte gelöscht:', removed);

    // Bilder, die jemand im Gestalter hochgeladen und nie bestellt hat.
    // Ein Fehlschlag darf den übrigen Lauf nicht mitnehmen.
    let uploads = 0;
    try {
      uploads = await purgeUploads(sql);
      console.log('[cron] unbeanspruchte Bilder gelöscht:', uploads);
    } catch (err) {
      console.error('[cron] Bilder aufräumen', err);
    }

    // Tischbestellungen brauchen nach einem Monat niemand mehr.
    try {
      await sql`delete from menu_orders where created_at < now() - interval '30 days'`;
    } catch (err) {
      console.error('[cron] Bestellungen aufräumen', err);
    }

    // Bei derselben Gelegenheit die Bewertungen erneuern. Ein Fehlschlag
    // darf den Lauf nicht scheitern lassen — das Aufräumen ist wichtiger,
    // und der Grund steht danach im Portal.
    let reviews: Awaited<ReturnType<typeof refreshReviews>> = { ok: false, saved: 0, changed: false, error: 'nicht versucht' };
    try {
      reviews = await refreshReviews(sql);
      console.log('[cron] Bewertungen:', reviews.ok ? `${reviews.saved} geholt` : reviews.error);
    } catch (err) {
      console.error('[cron] Bewertungen', err);
    }

    /**
     * Die Bewertungen stehen zur Bauzeit in der Seite. Ohne einen neuen Bau
     * bliebe die Website auf dem Stand des letzten — bis die Zeilen nach
     * REVIEW_MAX_AGE_DAYS aus der Datenbank verschwinden und die Seite
     * Bewertungen zeigt, die sie nicht mehr zeigen darf. Darum baut der Lauf
     * neu, aber nur wenn sich am Sichtbaren etwas geändert hat.
     */
    let rebuilt = false;
    if (reviews.changed && config.deployHookUrl) {
      try {
        const hook = await fetch(config.deployHookUrl, { method: 'POST' });
        rebuilt = hook.ok;
        console.log('[cron] Neubau angestoßen:', hook.status);
      } catch (err) {
        console.error('[cron] Neubau', err);
      }
    }

    return res.json({ removed, uploads, retentionMonths: LEAD_RETENTION_MONTHS, reviews, rebuilt });
  }),
);

// ── Öffentlich: Shop ───────────────────────────────────────
api.get(
  '/shop',
  h(async (_req, res) => {
    const sql = db();
    if (!sql) return res.json({ enabled: false });
    return res.json({ enabled: await shopEnabled(sql) });
  }),
);

/**
 * Auskunft für `middleware.ts`: ist die Website in Wartung?
 *
 * Wird vor **jeder** Seite abgefragt, darum zwei Dinge:
 *
 *   * Die Antwort darf am Rand zwischengespeichert werden (`s-maxage`) —
 *     sonst hinge jede Seite an einer Datenbankabfrage.
 *   * Ohne Datenbank lautet die Antwort `off`. Die Website bleibt offen,
 *     wenn die Datenbank schweigt; alles andere wäre ein Ausfall, den wir
 *     selbst herbeigeführt haben.
 *
 * Das Klartext-Kennwort verlässt den Server nie; nach außen geht nur sein
 * Hashwert, und den vergleicht die Middleware.
 */
api.get(
  '/maintenance',
  h(async (_req, res) => {
    res.set('Cache-Control', 'public, s-maxage=20, stale-while-revalidate=60');
    const sql = db();
    if (!sql) return res.json({ on: false, message: null, bypass: null });
    const [row] = await sql`select value from settings where key = 'maintenance'`;
    const state = parseMaintenance(row?.['value']);
    return res.json({
      on: state.on,
      message: state.message,
      bypass: state.token ? await sha256Hex(state.token) : null,
    });
  }),
);

/**
 * Ein Bild für den Kartengestalter hochladen — ohne Anmeldung.
 *
 * Das ist die einzige offene Schreibstrecke der Seite, und sie musste es
 * werden: wer eine Karte gestaltet, hat noch nichts bestellt und kann sich
 * nirgends anmelden. Vorher blieb nur „geben Sie die Adresse Ihres Logos
 * an" — was voraussetzt, dass das Logo schon irgendwo im Netz steht, und
 * das trifft für einen Handwerksbetrieb selten zu.
 *
 * Geprüft wird nichts hier, sondern in `uploadImage`: erlaubte Bildarten
 * (SVG bewusst nicht, es darf Skript enthalten), Größe, und der Dateiname
 * kommt vom Server, nie aus der Anfrage.
 *
 * Gegen Missbrauch dreierlei: eine Grenze je Stunde und Adresse, die Größe
 * aus dem Speicher-Modul, und das Verzeichnis `card_uploads` — was nie in
 * einer Bestellung auftaucht, räumt der tägliche Lauf nach
 * UPLOAD_RETENTION_DAYS wieder weg.
 *
 * Ohne Datenbank wird trotzdem hochgeladen: das Bild ist dem Kunden
 * wichtiger als unsere Buchführung darüber. Dann fehlt nur die Zeile, und
 * das steht im Protokoll.
 */
api.post(
  '/card-image',
  express.raw({ type: ALLOWED_TYPES, limit: '6mb' }),
  h(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    // Eine Karte braucht Logo, Portrait und bis zu acht Fotos — zehn Stück
    // sind der Normalfall, zwanzig je Stunde also reichlich Luft.
    if (limited('cu:' + clientIp(req), 20, 60 * 60_000)) return res.status(429).json({ error: 'too_many' });

    const bytes = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const result = await uploadImage(bytes, req.headers['content-type']);
    if (!result.ok) {
      console.error('[card-image]', result.error, result.detail ?? '');
      const status = result.error === 'storage_not_configured' ? 503 : result.error === 'upload_failed' ? 502 : 400;
      return res.status(status).json({ error: result.error });
    }

    const sql = db();
    if (sql) {
      try {
        await sql`insert into card_uploads (path, url, bytes) values (${result.path}, ${result.url}, ${bytes.length})`;
      } catch (err) {
        // Das Bild liegt schon da; ohne Zeile wird es nur nie aufgeräumt.
        console.error('[card-image] Verzeichniseintrag', err);
      }
    }

    return res.status(201).json({ url: result.url });
  }),
);

/**
 * Vorschau des Kartengestalters: Entwurf rein, fertige Kartenseite raus.
 *
 * Gezeichnet wird mit demselben `renderCard`, das auch /k/<name> ausliefert.
 * Das ist der ganze Sinn dieser Runde zum Server: eine zweite, nachgebaute
 * Vorschau im Browser würde früher oder später etwas anderes zeigen als die
 * Karte, die der Kunde am Ende bekommt.
 *
 * Nichts wird gespeichert und nichts gezählt — der Entwurf lebt bis hierher
 * nur im Browser des Kunden. Gebremst wird trotzdem: die Seite zu zeichnen
 * kostet Rechenzeit, und der Bogen schickt bei jeder Eingabe neu.
 *
 * `preview` steht bewusst nicht auf `true`: der Hinweis dort spricht von einer
 * noch nicht veröffentlichten Karte und passt nicht zu einem Entwurf, der noch
 * gar nicht bestellt ist. Dass es eine Vorschau ist, sagt die Seite drumherum.
 */
api.post(
  '/card-preview',
  h(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (limited('cv:' + clientIp(req), 120, 60_000)) return res.status(429).json({ error: 'too_many' });

    const b = req.body ?? {};
    const kind = CARD_KINDS.find((k) => k === b.kind);
    if (!kind) return res.status(400).json({ error: 'invalid_kind' });
    const theme = CARD_THEMES.find((t) => t === b.theme) ?? 'brand';
    const lang = CARD_LANGS.includes(b.lang as CardLang) ? (b.lang as CardLang) : 'de';

    // Fehlt das Pflichtfeld (Firmenname bzw. Überschrift), gibt es noch nichts
    // zu zeigen. Das ist kein Fehler, sondern der Anfang jedes Entwurfs — der
    // Bogen macht daraus einen Hinweis, keine Fehlermeldung.
    const data = cardData(kind, b.data);
    if (!data) return res.status(422).json({ error: 'incomplete' });

    // Der Kurzname ist erfunden: eine Karte hat ihn erst, wenn es sie gibt.
    // Die Knöpfe darauf zeigen ins Leere — im abgeschotteten Rahmen der
    // Vorschau kann sie ohnehin niemand betätigen.
    return res.json({
      html: renderCard({ slug: 'vorschau', kind, theme, lang, data }, origin(req)),
    });
  }),
);

api.post(
  '/checkout',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!(await shopEnabled(sql))) return res.status(503).json({ error: 'shop_disabled' });
    if (limited('co:' + clientIp(req), 10, 10 * 60_000)) return res.status(429).json({ error: 'too_many' });

    /**
     * Ein Testmodus-Webhook und ein Echtbetrieb-Schlüssel (oder umgekehrt)
     * sind eine stille Geldfalle: der Kunde zahlt, Stripe signiert das
     * Ereignis mit einem anderen Geheimnis, die Prüfung schlägt fehl und die
     * Bestellung bleibt für immer „offen". Dann lieber gar nichts annehmen.
     * Ist Stripe nur nicht erreichbar, wird nicht blockiert.
     */
    const base = origin(req);
    const hook = await webhookStatus(`${base}/api/stripe/webhook`);
    if (blocksCheckout(hook)) {
      console.error(
        '[checkout] abgelehnt — kein passender Stripe-Webhook im Modus des Schlüssels:',
        hook.state,
        hook.missingEvents.join(',') || '(kein Endpunkt)',
      );
      return res.status(503).json({ error: 'webhook_missing' });
    }

    const b = req.body ?? {};
    const lang = LANGS.includes(b.lang) ? b.lang : 'de';
    const wanted: { key: string; qty: number }[] = (Array.isArray(b.items) ? b.items : [])
      .map((i: any) => ({ key: String(i?.key ?? ''), qty: Math.floor(Number(i?.qty)) }))
      .filter((i: { key: string; qty: number }) => i.qty >= 1 && i.qty <= 20);
    if (!wanted.length || wanted.length > 10) return res.status(400).json({ error: 'invalid_items' });

    // Preise kommen ausschließlich aus der Datenbank, nie aus dem Browser.
    const rows = await sql`select key, label, value from prices where shop and key in ${sql(wanted.map((w) => w.key))}`;
    const byKey = new Map(rows.map((r) => [String(r['key']), r]));
    if (wanted.some((w) => !byKey.has(w.key))) return res.status(400).json({ error: 'invalid_items' });

    const items = wanted.map((w) => {
      const r = byKey.get(w.key)!;
      return { key: w.key, label: String(r['label']), qty: w.qty, unit_price: Number(r['value']) };
    });
    const [ship] = await sql`select value from prices where key = 'shop.shipping'`;
    const shipping = Number(ship?.['value'] ?? 0);
    const total = items.reduce((s, i) => s + i.qty * i.unit_price, 0) + shipping;

    // Was der Kunde im Gestalter gefüllt hat, fährt bis zur Bestellung mit.
    // Ohne Karte im Korb ist es gegenstandslos: dann käme die Spalte nie zum
    // Einsatz und stünde nur als fremde Angabe in der Bestellung.
    const wantsCard = items.some((i) => CARD_KINDS.some((k) => i.key === `card.${k}`));
    const designs = wantsCard ? cardDesigns(b.cardDesigns) : null;

    // Die Bilder daraus gehören ab jetzt zu einer Bestellung und dürfen
    // nicht mehr weggeräumt werden.
    await claimUploads(sql, designs);

    const [order] = await sql`
      insert into orders (items, amount_total, business_name, google_link, lang, card_designs)
      values (${sql.json(items)}, ${total}, ${str(b.businessName, 200)}, ${str(b.googleLink, 500)}, ${lang},
              ${designs ? sql.json(designs as any) : null})
      returning id`;
    const orderId = String(order['id']);

    const lines = items.map((i) => ({ name: i.label, unitAmountCents: Math.round(i.unit_price * 100), quantity: i.qty }));
    if (shipping > 0) lines.push({ name: 'Versand', unitAmountCents: Math.round(shipping * 100), quantity: 1 });

    const session = await createCheckoutSession({
      lines,
      orderId,
      successUrl: `${base}/${lang}/bestellen/danke?bestellung=${orderId}`,
      cancelUrl: `${base}/${lang}/bestellen`,
      locale: lang === 'ku' ? 'auto' : lang,
    });
    await sql`update orders set stripe_session_id = ${session.id} where id = ${orderId}`;
    return res.json({ url: session.url });
  }),
);

// ── Admin: Anmeldedaten für das Portal (öffentlich, nur Nicht-Geheimes) ──
/**
 * Verbindung zur Datenbank prüfen und einen verständlichen Grund liefern,
 * ohne Zugangsdaten preiszugeben.
 */
async function checkDb(): Promise<string | null> {
  const sql = db();
  if (!sql) return 'DATABASE_URL fehlt';
  try {
    await Promise.race([
      sql`select 1 from prices limit 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Zeitüberschreitung (10 s)')), 10_000)),
    ]);
    return null;
  } catch (err) {
    const e = err as { code?: string; message?: string };
    const msg = String(e.message ?? err).replace(/postgres(ql)?:\/\/[^\s]+/gi, '[DATABASE_URL]');
    if (e.code === '42P01') return 'Tabellen fehlen — SQL-Datei im Supabase SQL Editor ausführen';
    return (e.code ? e.code + ': ' : '') + msg.slice(0, 300);
  }
}

// ── Admin: Anmeldedaten für das Portal (öffentlich, nur Nicht-Geheimes) ──
api.get(
  '/admin/config',
  h(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const dbError = await checkDb();
    res.json({
      supabaseUrl: config.supabaseUrl,
      supabaseAnonKey: config.supabaseAnonKey,
      dbError,
      ready: {
        db: !dbError,
        auth: !!(config.supabaseUrl && config.supabaseAnonKey && config.adminEmails.length),
        stripe: !!(config.stripeSecretKey && config.stripeWebhookSecret),
        deployHook: !!config.deployHookUrl,
        mail: !!(config.smtpHost && config.smtpUser && config.smtpPass),
      },
    });
  }),
);

const admin = express.Router();
api.use('/admin', requireAdmin, admin);
admin.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

admin.use('/invites', adminInvites);
admin.use('/tv', tvAdmin);

admin.get('/me', (_req, res) => {
  res.json({ email: res.locals['adminEmail'] });
});

/**
 * Stripe-Einrichtung prüfen: funktioniert der Schlüssel, läuft das Konto im
 * Test- oder Echtbetrieb, und welche Adresse samt Ereignissen gehört im
 * Stripe-Dashboard an den Webhook. Absichtlich hinter der Anmeldung, damit
 * die Stripe-API nicht von außen angestoßen werden kann.
 */
admin.get(
  '/stripe',
  h(async (req, res) => {
    const webhookUrl = `${origin(req)}/api/stripe/webhook`;
    const [status, hook] = await Promise.all([checkStripe(), webhookStatus(webhookUrl)]);
    res.json({
      ...status,
      webhookUrl,
      webhookEvents: WEBHOOK_EVENTS,
      webhook: hook,
      /** true = der Shop nimmt gerade kein Geld an. */
      checkoutBlocked: blocksCheckout(hook),
    });
  }),
);

admin.get(
  '/stats',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const [s] = await sql`
      select
        (select count(*)::int from enquiries where status = 'neu') as new_enquiries,
        (select count(*)::int from subscriptions where status = 'aktiv') as active_subscriptions,
        (select coalesce(sum(case when billing = 'yearly' then monthly_price * 10 / 12 else monthly_price end), 0)::float
           from subscriptions where status = 'aktiv') as monthly_revenue,
        (select count(*)::int from scans where scanned_at > now() - interval '30 days') as scans_30d,
        (select count(*)::int from orders where status in ('bezahlt', 'in_arbeit')) as open_orders`;
    res.json(s);
  }),
);

// Anfragen
admin.get(
  '/enquiries',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`select * from enquiries order by created_at desc limit 500`);
  }),
);

/** Einfache CRUD-Endpunkte mit fester Spaltenliste je Tabelle. */
function crud(path: string, table: string, cols: string[], opts: { create?: boolean; remove?: boolean } = {}) {
  admin.patch(
    `/${path}/:id`,
    h(async (req, res) => {
      const sql = sqlOr503(res);
      if (!sql) return;
      if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
      const data = pick(req.body, cols);
      if (!Object.keys(data).length) return res.status(400).json({ error: 'nothing_to_update' });
      const [row] = await sql`update ${sql(table)} set ${sql(data as any)} where id = ${req.params['id']} returning *`;
      return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
    }),
  );
  if (opts.create) {
    admin.post(
      `/${path}`,
      h(async (req, res) => {
        const sql = sqlOr503(res);
        if (!sql) return;
        const [row] = await sql`insert into ${sql(table)} ${sql(pick(req.body, cols) as any)} returning *`;
        return res.status(201).json(row);
      }),
    );
  }
  if (opts.remove) {
    admin.delete(
      `/${path}/:id`,
      h(async (req, res) => {
        const sql = sqlOr503(res);
        if (!sql) return;
        if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
        await sql`delete from ${sql(table)} where id = ${req.params['id']}`;
        return res.status(204).end();
      }),
    );
  }
}

crud('enquiries', 'enquiries', ['status', 'notes', 'customer_id'], { remove: true });

/** Aus einer Anfrage einen Kunden anlegen und verknüpfen. */
admin.post(
  '/enquiries/:id/customer',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    const [e] = await sql`select * from enquiries where id = ${req.params['id']}`;
    if (!e) return res.status(404).json({ error: 'not_found' });
    const reach = String(e['reach'] ?? '');
    const isMail = reach.includes('@');
    const [c] = await sql`
      insert into customers (name, business, email, phone, notes)
      values (${e['name']}, ${e['business']}, ${isMail ? reach : null}, ${isMail ? null : reach}, ${e['message']})
      returning *`;
    await sql`update enquiries set customer_id = ${c['id']} where id = ${e['id']}`;
    return res.status(201).json(c);
  }),
);

// Kunden
admin.get(
  '/customers',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`
      select c.*,
        (select count(*)::int from subscriptions s where s.customer_id = c.id and s.status = 'aktiv') as active_subscriptions,
        (select count(*)::int from redirects r where r.customer_id = c.id) as redirects
      from customers c order by c.name`);
  }),
);
crud('customers', 'customers', ['name', 'business', 'email', 'phone', 'street', 'city', 'google_link', 'notes'], {
  create: true,
  remove: true,
});

// Abos
admin.get(
  '/subscriptions',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`
      select s.*, c.name as customer_name, c.business as customer_business,
        (s.start_date + make_interval(months => s.min_term_months))::date as min_term_end
      from subscriptions s join customers c on c.id = s.customer_id
      order by s.status, s.start_date desc`);
  }),
);
crud(
  'subscriptions',
  'subscriptions',
  ['customer_id', 'plan', 'billing', 'monthly_price', 'setup_fee', 'start_date', 'min_term_months', 'status', 'end_date', 'notes'],
  { create: true, remove: true },
);

// NFC-Links
admin.get(
  '/redirects',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`
      select r.*, c.name as customer_name,
        count(s.id)::int as scans_total,
        (count(s.id) filter (where s.scanned_at > now() - interval '30 days'))::int as scans_30d,
        max(s.scanned_at) as last_scan
      from redirects r
      left join scans s on s.redirect_id = r.id
      left join customers c on c.id = r.customer_id
      group by r.id, c.name
      order by r.created_at desc`);
  }),
);
crud('redirects', 'redirects', ['slug', 'target_url', 'label', 'customer_id', 'active'], { create: true, remove: true });

/**
 * Kontakte, die Gäste auf Karten hinterlassen haben. Neueste zuerst, mit dem
 * Kurznamen der Karte — sonst weiß man nicht, welche Karte jemand in der Hand
 * hatte.
 */
admin.get(
  '/leads',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`
      select l.*, k.slug as card_slug, k.label as card_label
      from card_leads l
      join cards k on k.id = l.card_id
      order by l.created_at desc
      limit 300`);
  }),
);
crud('leads', 'card_leads', ['handled'], { remove: true });

/**
 * Bewertungen im Portal: was in der eigenen Datenbank liegt, plus was beim
 * letzten Holen passiert ist. Ohne die zweite Hälfte rät man bei einem
 * Fehlschlag herum.
 */
admin.get(
  '/reviews',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const [reviews, summary, place] = await Promise.all([
      sql`select * from reviews order by hidden, published_at desc nulls last, rating desc`,
      sql`select value from settings where key = ${REVIEWS_SETTING}`,
      sql`select value from settings where key = ${PLACE_ID_SETTING}`,
    ]);
    return res.json({
      reviews,
      summary: summary[0]?.['value'] ?? {},
      placeId: String(place[0]?.['value'] ?? ''),
      // Ohne Schlüssel kann das Holen nicht klappen; das soll man sehen,
      // bevor man auf den Knopf drückt.
      hasKey: !!config.googleApiKey,
      maxAgeDays: REVIEW_MAX_AGE_DAYS,
    });
  }),
);

/** Place ID setzen — die Kennung des Betriebs bei Google. */
admin.put(
  '/reviews/place',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const value = str(req.body?.placeId, 200) ?? '';
    await sql`
      insert into settings (key, value) values (${PLACE_ID_SETTING}, ${sql.json(value)})
      on conflict (key) do update set value = excluded.value, updated_at = now()`;
    return res.json({ placeId: value });
  }),
);

/** Jetzt holen. Antwortet auch bei einem Fehlschlag mit 200 und dem Grund. */
admin.post(
  '/reviews/fetch',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    return res.json(await refreshReviews(sql));
  }),
);

crud('reviews', 'reviews', ['hidden'], { remove: true });



// NFC-Karten mit eigener Seite (/k/<slug>)
admin.get(
  '/cards',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`
      select k.*, c.name as customer_name,
        count(distinct s.id)::int as scans_total,
        (count(distinct s.id) filter (where s.scanned_at > now() - interval '30 days'))::int as scans_30d,
        max(s.scanned_at) as last_scan,
        count(distinct l.id)::int as leads_total,
        (count(distinct l.id) filter (where not l.handled))::int as leads_open
      from cards k
      left join scans s on s.card_id = k.id
      left join card_leads l on l.card_id = k.id
      left join customers c on c.id = k.customer_id
      group by k.id, c.name
      order by k.created_at desc`);
  }),
);

/** Art, Thema, Sprache und Inhalt zusammen prüfen — der Inhalt hängt an der Art. */
function cardFields(body: any): { kind: CardKind; theme: CardTheme; lang: CardLang; data: unknown } | null {
  const kind = CARD_KINDS.find((k) => k === body?.kind);
  if (!kind) return null;
  const data = cardData(kind, body?.data);
  if (!data) return null;
  const theme = (CARD_THEMES as readonly string[]).includes(body?.theme) ? (body.theme as CardTheme) : 'brand';
  const lang = (CARD_LANGS as readonly string[]).includes(body?.lang) ? (body.lang as CardLang) : 'de';
  return { kind, theme, lang, data };
}

admin.post(
  '/cards',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const fields = cardFields(req.body);
    if (!fields) return res.status(400).json({ error: 'invalid_card' });
    const slug = String(req.body?.slug ?? '').toLowerCase().trim();
    if (!/^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(slug)) return res.status(400).json({ error: 'invalid_slug' });
    try {
      const [row] = await sql`
        insert into cards (slug, kind, theme, lang, data, label, customer_id)
        values (${slug}, ${fields.kind}, ${fields.theme}, ${fields.lang}, ${sql.json(fields.data as any)},
                ${str(req.body?.label, 200)}, ${req.body?.customer_id || null})
        returning *`;
      return res.status(201).json(row);
    } catch (err) {
      // Doppelter Kurzname: verständlich melden, nicht als 500.
      if ((err as { code?: string }).code === '23505') return res.status(409).json({ error: 'slug_taken' });
      throw err;
    }
  }),
);

admin.patch(
  '/cards/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    const b = req.body ?? {};

    // Nur den Schalter umlegen: ohne Inhalt prüfen zu müssen.
    if (Object.keys(b).length === 1 && typeof b.active === 'boolean') {
      const [row] = await sql`update cards set active = ${b.active} where id = ${req.params['id']} returning *`;
      return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
    }

    const fields = cardFields(b);
    if (!fields) return res.status(400).json({ error: 'invalid_card' });
    const [row] = await sql`
      update cards set kind = ${fields.kind}, theme = ${fields.theme}, lang = ${fields.lang}, data = ${sql.json(fields.data as any)},
        label = ${str(b.label, 200)}, customer_id = ${b.customer_id || null},
        active = ${typeof b.active === 'boolean' ? b.active : true}
      where id = ${req.params['id']}
      returning *`;
    return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
  }),
);

/**
 * Bild für eine Karte in den eigenen Supabase-Speicher legen. Der Körper
 * sind rohe Bytes — darum ein eigener Parser; der JSON-Parser lässt fremde
 * Arten ohnehin durch. Zurück kommt nur die öffentliche Adresse.
 */
admin.post(
  '/cards/upload',
  express.raw({ type: ALLOWED_TYPES, limit: '6mb' }),
  h(async (req, res) => {
    const bytes = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const result = await uploadImage(bytes, req.headers['content-type']);
    if (!result.ok) {
      console.error('[upload]', result.error, result.detail ?? '');
      const status = result.error === 'storage_not_configured' ? 503 : result.error === 'upload_failed' ? 502 : 400;
      return res.status(status).json({ error: result.error });
    }
    return res.status(201).json({ url: result.url, path: result.path });
  }),
);

admin.delete(
  '/cards/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    await sql`delete from cards where id = ${req.params['id']}`;
    return res.status(204).end();
  }),
);

// Speisekarten der Kunden (/m/<slug>)
admin.get(
  '/menus',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const rows = await sql`
      select m.*, c.name as customer_name,
        coalesce((select json_agg(json_build_object('id', t.id, 'label', t.label, 'token', t.token) order by t.label)
                  from menu_tables t where t.menu_id = m.id), '[]'::json) as tables,
        (select count(*)::int from menu_orders o where o.menu_id = m.id and o.status = 'new') as open_orders,
        coalesce((select json_agg(w.email order by w.email) from menu_owners w where w.menu_id = m.id), '[]'::json) as owners,
        count(s.id)::int as scans_total,
        (count(s.id) filter (where s.scanned_at > now() - interval '30 days'))::int as scans_30d,
        max(s.scanned_at) as last_scan
      from menus m
      left join scans s on s.menu_id = m.id
      left join customers c on c.id = m.customer_id
      group by m.id, c.name
      order by m.created_at desc`;
    // Das Portal bearbeitet die Rubriken als Text (siehe parseMenuText).
    res.json(rows.map((r) => ({ ...r, text: menuText(menuData(r['data'])?.categories ?? []) })));
  }),
);

/** Eingabe des Portals → geprüfte Felder; null, wenn der Name fehlt. */
function menuFields(body: any) {
  const data = menuData({ ...(body?.data ?? {}), translations: body?.translations, categories: parseMenuText(body?.text) });
  if (!data) return null;
  const theme = (MENU_THEMES as readonly string[]).includes(body?.theme) ? body.theme : 'warm';
  const lang = (MENU_LANGS as readonly string[]).includes(body?.lang) ? body.lang : 'de';
  return { data, theme: theme as string, lang: lang as string };
}

admin.post(
  '/menus',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const fields = menuFields(req.body);
    if (!fields) return res.status(400).json({ error: 'invalid_menu' });
    const slug = String(req.body?.slug ?? '').toLowerCase().trim();
    if (!/^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(slug) || slug === DEMO_SLUG) return res.status(400).json({ error: 'invalid_slug' });
    try {
      const [row] = await sql`
        insert into menus (slug, lang, theme, data, label, customer_id, active)
        values (${slug}, ${fields.lang}, ${fields.theme}, ${sql.json(fields.data as any)},
                ${str(req.body?.label, 200)}, ${req.body?.customer_id || null}, false)
        returning *`;
      return res.status(201).json(row);
    } catch (err) {
      if ((err as { code?: string }).code === '23505') return res.status(409).json({ error: 'slug_taken' });
      throw err;
    }
  }),
);

admin.patch(
  '/menus/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    const b = req.body ?? {};
    if (Object.keys(b).length === 1 && typeof b.active === 'boolean') {
      const [row] = await sql`update menus set active = ${b.active} where id = ${req.params['id']} returning *`;
      return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
    }
    if (Object.keys(b).length === 1 && typeof b.ordering === 'boolean') {
      const [row] = await sql`update menus set ordering = ${b.ordering} where id = ${req.params['id']} returning *`;
      return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
    }
    const fields = menuFields(b);
    if (!fields) return res.status(400).json({ error: 'invalid_menu' });
    const [row] = await sql`
      update menus set lang = ${fields.lang}, theme = ${fields.theme}, data = ${sql.json(fields.data as any)},
        label = ${str(b.label, 200)}, customer_id = ${b.customer_id || null},
        active = ${typeof b.active === 'boolean' ? b.active : true}
      where id = ${req.params['id']}
      returning *`;
    return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
  }),
);

admin.delete(
  '/menus/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    await sql`delete from menus where id = ${req.params['id']}`;
    return res.status(204).end();
  }),
);

/**
 * Inhaber einer Speisekarte: ändern die Gerichte selbst unter /kunde. Mit Passwort legt der Server
 * das Konto in Supabase Auth an (bestätigt, ohne E-Mail); gibt es das Konto schon, bleibt sein Passwort.
 */
admin.post(
  '/menus/:id/owners',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return res.status(400).json({ error: 'invalid_email' });
    const [menu] = await sql`select id from menus where id = ${req.params['id']}`;
    if (!menu) return res.status(404).json({ error: 'not_found' });
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    let account: 'created' | 'exists' | 'skipped' = 'skipped';
    if (password) {
      if (password.length < 10) return res.status(400).json({ error: 'weak_password' });
      account = await createAuthUser(email, password);
    }
    await sql`insert into menu_owners (menu_id, email) values (${req.params['id']}, ${email}) on conflict do nothing`;
    return res.status(201).json({ email, account });
  }),
);

admin.delete(
  '/menus/:id/owners/:email',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    await sql`delete from menu_owners where menu_id = ${req.params['id']} and email = ${String(req.params['email']).toLowerCase()}`;
    return res.status(204).end();
  }),
);

// Tische und Bestellungen der Speisekarten
admin.post(
  '/menus/:id/tables',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    const label = str(req.body?.label, 40);
    if (!label) return res.status(400).json({ error: 'invalid_label' });
    try {
      const [row] = await sql`
        insert into menu_tables (menu_id, label, token) values (${req.params['id']}, ${label}, ${newTableToken()})
        returning id, label, token`;
      return res.status(201).json(row);
    } catch (err) {
      if ((err as { code?: string }).code === '23505') return res.status(409).json({ error: 'label_taken' });
      throw err;
    }
  }),
);

/** Neues Kürzel: Fotos des alten QR-Codes funktionieren danach nicht mehr. */
admin.post(
  '/menu-tables/:id/rotate',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    const [row] = await sql`update menu_tables set token = ${newTableToken()} where id = ${req.params['id']} returning id, label, token`;
    return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
  }),
);

admin.delete(
  '/menu-tables/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    await sql`delete from menu_tables where id = ${req.params['id']}`;
    return res.status(204).end();
  }),
);

// Bestell-Board: alle Tischbestellungen, offene und die der letzten 12 Stunden
admin.get(
  '/menu-orders',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(
      await sql`
        select o.id, o.created_at, o.menu_id, o.table_label, o.items, o.total_cents, o.note, o.status,
               coalesce(m.data ->> 'name', m.slug) as menu_name
        from menu_orders o join menus m on m.id = o.menu_id
        where o.status in ('new', 'accepted') or o.created_at > now() - interval '12 hours'
        order by o.created_at asc limit 300`,
    );
  }),
);

admin.get(
  '/menus/:id/orders',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    return res.json(
      await sql`
        select id, created_at, table_label, items, total_cents, note, status
        from menu_orders
        where menu_id = ${req.params['id']} and (status in ('new', 'accepted') or created_at > now() - interval '12 hours')
        order by created_at desc limit 100`,
    );
  }),
);

admin.patch(
  '/menu-orders/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    if (!UUID.test(req.params['id'])) return res.status(400).json({ error: 'invalid_id' });
    const status = req.body?.status;
    if (!['new', 'accepted', 'done', 'cancelled'].includes(status)) return res.status(400).json({ error: 'invalid_status' });
    const [row] = await sql`update menu_orders set status = ${status} where id = ${req.params['id']} returning id, status`;
    return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
  }),
);

// Preise
admin.get(
  '/prices',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`select * from prices order by sort, key`);
  }),
);
admin.put(
  '/prices/:key',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const value = Number(req.body?.value);
    if (!Number.isFinite(value) || value < 0 || value > 100000) return res.status(400).json({ error: 'invalid_value' });
    const [row] = await sql`update prices set value = ${value} where key = ${req.params['key']} returning *`;
    return row ? res.json(row) : res.status(404).json({ error: 'not_found' });
  }),
);

// Bestellungen
admin.get(
  '/orders',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    res.json(await sql`select * from orders order by created_at desc limit 500`);
  }),
);
crud('orders', 'orders', ['status', 'notes']);

// Einstellungen
admin.get(
  '/settings',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const rows = await sql`select key, value from settings`;
    res.json(Object.fromEntries(rows.map((r) => [r['key'], r['value']])));
  }),
);
admin.put(
  '/settings/shop_enabled',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const value = req.body?.value === true;
    await sql`
      insert into settings (key, value) values ('shop_enabled', ${sql.json(value)})
      on conflict (key) do update set value = excluded.value`;
    res.json({ shop_enabled: value });
  }),
);

/**
 * Wartungsmodus im Portal. Gibt zusätzlich die Adresse zurück, mit der der
 * Inhaber seine Seite trotz Wartung ansehen kann — ohne die wäre der
 * Schalter eine Falle: man schaltet ein und sieht die eigene Arbeit nicht.
 */
async function maintenanceState(sql: NonNullable<ReturnType<typeof db>>): Promise<MaintenanceState> {
  const [row] = await sql`select value from settings where key = 'maintenance'`;
  return parseMaintenance(row?.['value']);
}

admin.get(
  '/maintenance',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const state = await maintenanceState(sql);
    return res.json({ ...state, bypassUrl: bypassUrl(state.token) });
  }),
);

/** Die Adresse, die die Wartung für diesen Browser zwölf Stunden aufhebt. */
function bypassUrl(token: string | null): string | null {
  if (!token) return null;
  const base = config.siteUrl || 'https://breisgau-digital.de';
  return `${base}/de/?wartung=${encodeURIComponent(token)}`;
}

admin.put(
  '/maintenance',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const on = req.body?.on === true;
    const message = str(req.body?.message, 200);
    const before = await maintenanceState(sql);

    /**
     * Das Kennwort wird einmal erzeugt und bleibt dann. Es bei jedem
     * Einschalten neu zu würfeln hieße, dass ein gespeicherter Verweis beim
     * nächsten Mal nicht mehr stimmt.
     */
    const next: MaintenanceState = {
      on,
      since: on ? (before.on && before.since ? before.since : new Date().toISOString()) : null,
      message: message ?? null,
      token: before.token ?? newToken(),
    };

    await sql`
      insert into settings (key, value) values ('maintenance', ${sql.json(next as never)})
      on conflict (key) do update set value = excluded.value, updated_at = now()`;
    console.log('[wartung]', on ? 'eingeschaltet' : 'ausgeschaltet');
    return res.json({ ...next, bypassUrl: bypassUrl(next.token) });
  }),
);

// Rechnungen
admin.use('/invoices', invoices);

/** Website neu bauen lassen, damit geänderte Preise online gehen. */
admin.post(
  '/publish',
  h(async (_req, res) => {
    if (!config.deployHookUrl) return res.status(503).json({ error: 'no_deploy_hook' });
    const r = await fetch(config.deployHookUrl, { method: 'POST' });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  }),
);

api.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'not_found' });
});

api.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[api]', err);
  const code = (err as { code?: string })?.code;
  // Eindeutigkeit (z. B. Kurzlink schon vergeben) und Prüfregeln verständlich melden.
  if (code === '23505') return res.status(409).json({ error: 'duplicate' });
  if (code === '23514' || code === '22P02' || code === '23503') return res.status(400).json({ error: 'invalid' });
  // Tabelle fehlt: eine SQL-Datei aus supabase/migrations wurde nicht ausgeführt.
  if (code === '42P01') {
    const table = /relation "(?:public\.)?([^"]+)" does not exist/.exec(String((err as Error)?.message))?.[1];
    return res.status(503).json({ error: 'missing_table', table: table ?? null });
  }
  // Nur der Fehlercode, keine Meldung — reicht zur Diagnose und verrät nichts.
  return res.status(500).json({ error: 'server_error', code: typeof code === 'string' ? code : null });
});
