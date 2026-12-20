import express, { type Request, type Response } from 'express';
import { requireOwner } from './auth';
import { config } from './config';
import { db } from './db';
import { h, sqlOr503, str, UUID } from './http';
import { type MenuCategory, type MenuData, menuData, menuText, parseMenuText } from './menus';
import { fetchReviews } from './reviews';
import { VIDEO_PATH, deleteVideo, publicUrl, signVideoUpload, VIDEO_BUCKET, videoExists } from './storage';
import { MAX_STORED_REVIEWS, type TvConfig, type TvReviews, type TvVideo, isAudio, isImage, parseReviews, playlist, renderTvScreen, screenList, screenStamp, tvConfig } from './tv';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Strecken der TV-Menütafeln (src/server/tv.ts):
 *
 *   GET  /tv/<slug>/<n>        die Tafel für Bildschirm n (die App auf dem Fernseher lädt sie)
 *   GET  /api/tv/<slug>        Bildschirme mit Stempel — Auswahl in der App, Abgleich der Tafel
 *   /api/kunde/…               Kundenbereich: Preise, Gerichte, Wiedergabelisten (Inhaber)
 *   /api/admin/tv/…            Portal: Anlagen, Seiten, Videos, Inhaber
 */

type Sql = NonNullable<ReturnType<typeof db>>;

const SLUG = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Stand der Website: ein neuer Deploy ändert jeden Stempel, die Fernseher laden die neue Gestaltung. */
const BUILD = (process.env['VERCEL_GIT_COMMIT_SHA'] ?? '').slice(0, 12);

interface Site {
  id: string;
  slug: string;
  label: string;
  menuId: string | null;
  menu: MenuData | null;
  /** updated_at der Karte als Text — genau genug für den Vergleich beim Speichern. */
  menuStamp: string;
  cfg: TvConfig;
  videos: TvVideo[];
  /** Google-Bewertungen aus dem Zwischenspeicher; null, wenn keine da sind oder sie zu alt wurden. */
  reviews: TvReviews | null;
}

/** Wie lange Google-Bewertungen gezeigt werden dürfen (wie REVIEW_MAX_AGE_DAYS der Website). */
const REVIEWS_MAX_AGE_DAYS = 30;
/** Ab wann sie neu geholt werden: kürzer als das tägliche Neuladen der Tafel, damit sie dabei schon frisch sind. */
const REVIEWS_REFRESH_HOURS = 20;
/** Nach einem Versuch (auch einem fehlgeschlagenen) so lange keiner mehr. */
const REVIEWS_RETRY_HOURS = 3;
/** Länger wartet die Tafel beim Laden nicht auf Google. */
const REVIEWS_WAIT_MS = 8000;

async function loadSite(sql: Sql, slug: string): Promise<Site | null> {
  if (!SLUG.test(slug)) return null;
  const [row] = await sql`
    select s.id, s.slug, s.label, s.config, s.menu_id, m.data as menu_data, m.updated_at::text as menu_stamp,
      case when s.reviews_at > now() - ${`${REVIEWS_MAX_AGE_DAYS} days`}::interval then s.reviews end as reviews
    from tv_sites s left join menus m on m.id = s.menu_id
    where s.slug = ${slug}`;
  if (!row) return null;
  const videos = (await sql`select id, name, url from tv_videos where site_id = ${row['id']} order by created_at`).map((v) => ({
    id: String(v['id']),
    name: String(v['name']),
    url: String(v['url']),
  }));
  const menu = menuData(row['menu_data']);
  return {
    id: String(row['id']),
    slug: String(row['slug']),
    label: String(row['label'] ?? row['slug']),
    menuId: row['menu_id'] ? String(row['menu_id']) : null,
    menu,
    menuStamp: String(row['menu_stamp'] ?? ''),
    cfg: tvConfig(row['config'], { categories: menu?.categories.length ?? 0, videos: new Set(videos.map((v) => v.id)) }),
    videos,
    reviews: parseReviews(row['reviews']),
  };
}

/**
 * Google-Bewertungen der Anlage auffrischen, wenn ein Bildschirm sie zeigt und der Zwischenspeicher alt ist.
 * Wer zuerst kommt, holt: `reviews_try_at` wird in derselben Anweisung gesetzt, die anderen Fernseher und
 * Bildschirme derselben Anlage sehen den Versuch und holen nicht noch einmal. Schlägt Google fehl, bleibt
 * der alte Stand (bis REVIEWS_MAX_AGE_DAYS); nach REVIEWS_RETRY_HOURS wird erneut versucht.
 * Gibt zurück, was die Tafel jetzt zeigen soll.
 */
async function freshReviews(sql: Sql, site: Site): Promise<TvReviews | null> {
  const placeId = site.cfg.google?.placeId;
  const shows = site.cfg.screens.some((s) => s.items.some((i) => i.reviews));
  if (!placeId || !shows) return site.reviews;
  try {
    const [claimed] = await sql`
      update tv_sites set reviews_try_at = now()
      where id = ${site.id}
        and (reviews_at is null or reviews_at < now() - ${`${REVIEWS_REFRESH_HOURS} hours`}::interval)
        and (reviews_try_at is null or reviews_try_at < now() - ${`${REVIEWS_RETRY_HOURS} hours`}::interval)
      returning id`;
    if (!claimed) return site.reviews;
    const got = await Promise.race([fetchReviews(placeId), new Promise<null>((r) => setTimeout(() => r(null), REVIEWS_WAIT_MS))]);
    if (!got?.ok) {
      if (got) console.warn('[tv] Bewertungen von Google:', got.error);
      return site.reviews;
    }
    const next = parseReviews({
      rating: got.rating,
      total: got.total,
      items: got.reviews.slice(0, MAX_STORED_REVIEWS).map((r) => ({ author: r.author, rating: r.rating, text: r.text })),
    });
    await sql`update tv_sites set reviews = ${sql.json(next as any)}, reviews_at = now() where id = ${site.id}`;
    return next;
  } catch (err) {
    console.error('[tv] Bewertungen auffrischen', err);
    return site.reviews;
  }
}

const supabaseOrigin = () => {
  try {
    return config.supabaseUrl ? new URL(config.supabaseUrl).origin : '';
  } catch {
    return '';
  }
};

// ── Die Tafel ───────────────────────────────────────────────
export async function tvPage(req: Request, res: Response) {
  res.set('Cache-Control', 'no-cache');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('X-Robots-Tag', 'noindex');
  const sb = supabaseOrigin();
  // Videos kommen per fetch() aus dem Supabase-Speicher und spielen als blob:; Fotos von überall per https.
  res.set(
    'Content-Security-Policy',
    `default-src 'none'; font-src 'self'; img-src 'self' https: data:; media-src 'self' blob: ${sb}; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self' ${sb}; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
  );
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  const n = Number(req.params['n']);
  const sql = db();
  if (!sql) return res.status(503).type('text').send('Datenbank nicht erreichbar.');
  try {
    const site = await loadSite(sql, slug);
    if (!site || !Number.isInteger(n) || n < 1 || n > site.cfg.screens.length) return res.status(404).type('text').send('Unbekannter Bildschirm.');
    const reviews = await freshReviews(sql, site);
    const stamp = screenStamp(site.cfg, n - 1, site.menuStamp, site.videos, { reviews });
    return res.type('html').send(
      renderTvScreen({ slug, name: site.label, n, stamp, cfg: site.cfg, menu: site.menu, videos: site.videos, reviews, preview: req.query['vorschau'] !== undefined }),
    );
  } catch (err) {
    console.error('[tv]', err);
    return res.status(500).type('text').send('Fehler.');
  }
}

// ── Öffentlich: Bildschirme und Stempel ─────────────────────
export const tvPublic = express.Router();
tvPublic.get(
  '/:slug',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    if (!site) return res.status(404).json({ error: 'not_found' });
    // Alle Fernseher eines Ladens fragen dieselbe Adresse: kurz am Rand zwischenspeichern, im Gerät nicht.
    res.set('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=20');
    return res.json({ name: site.label, screens: screenList(site.cfg, site.menuStamp, site.videos, { reviews: site.reviews }) });
  }),
);

/** Die Liste der Uploads für die Oberfläche. Musik sieht nur das Portal (withMusic): sie lädt und wählt nur das Portal. */
export function mediaList(videos: readonly TvVideo[], withMusic: boolean) {
  return videos.filter((v) => withMusic || !isAudio(v.url)).map((v) => ({ ...v, image: isImage(v.url) }));
}

// ── Gemeinsam: was Portal und Kundenbereich zum Bearbeiten bekommen ─
function siteView(site: Site) {
  return {
    slug: site.slug,
    label: site.label,
    menuStamp: site.menuStamp,
    categories: (site.menu?.categories ?? []).map((c) => ({ title: c.title, note: c.note, items: c.items })),
    pages: site.cfg.pages.map((p) => ({ id: p.id, title: p.title, look: p.look })),
    screens: site.cfg.screens.map((s, i) => ({ n: i + 1, name: s.name, rotate: s.rotate, items: s.items })),
    videos: mediaList(site.videos, false),
    offers: site.cfg.offers ?? [],
    google: site.cfg.google ? { placeId: site.cfg.google.placeId, rating: site.reviews?.rating ?? null, total: site.reviews?.total ?? null } : null,
  };
}

/**
 * Neue Gerichte des Inhabers übernehmen: Rubriken (Titel, Hinweis, Bild, Zeiten) bleiben, wie sie sind;
 * je Rubrik kommen nur die Gerichte vom Inhaber. Fehlt eine Rubrik in der Eingabe, bleibt sie unverändert.
 * Zurück kommt die geprüfte Karte oder null.
 */
export function mergeItems(menu: MenuData, input: unknown): MenuData | null {
  const cats = Array.isArray((input as any)?.categories) ? ((input as any).categories as unknown[]) : null;
  if (!cats || cats.length !== menu.categories.length) return null;
  const categories: MenuCategory[] = menu.categories.map((c, i) => {
    const items = (cats[i] as any)?.items;
    return Array.isArray(items) ? { ...c, items } : c;
  });
  const data = menuData({ ...menu, categories });
  if (!data || !menu.translations) return data;
  const translations: NonNullable<MenuData['translations']> = {};
  for (const [lang, text] of Object.entries(menu.translations)) {
    if (text) translations[lang as keyof typeof translations] = realign(menu.categories, data.categories, text);
  }
  return { ...data, translations };
}

/**
 * Übersetzungen gehören zu den Gerichten über ihre Stelle in der Rubrik. Fügt der Inhaber ein Gericht ein
 * oder löscht eines, rutschen sie sonst auf das falsche Gericht. Darum wird jede Übersetzung neu geordnet:
 * gleicher Name wie vorher → die alte Übersetzung (bei geänderter Beschreibung die deutsche Beschreibung),
 * neuer oder umbenannter Name → Deutsch, bis jemand übersetzt.
 */
function realign(before: MenuCategory[], after: MenuCategory[], text: string): string {
  const tr = parseMenuText(text);
  const cats = after.map((c, i) => {
    const t = tr[i];
    const old = before[i]?.items ?? [];
    const pool = new Map<string, { name: string; desc?: string; oldDesc?: string }[]>();
    old.forEach((it, j) => {
      const ti = t?.items[j];
      if (!ti) return;
      const list = pool.get(it.name) ?? [];
      list.push({ name: ti.name, desc: ti.desc, oldDesc: it.desc });
      pool.set(it.name, list);
    });
    return {
      title: t?.title || c.title,
      note: t ? t.note : c.note,
      items: c.items.map((it) => {
        const hit = pool.get(it.name)?.shift();
        if (!hit) return { name: it.name, desc: it.desc };
        return { name: hit.name, desc: hit.oldDesc === it.desc ? hit.desc : it.desc };
      }),
    };
  });
  return menuText(cats);
}

/** Nur die Wiedergabelisten ändern; Namen und Drehung der Bildschirme bleiben beim Portal. */
export function mergePlaylists(cfg: TvConfig, input: unknown, videoIds: ReadonlySet<string>): TvConfig | null {
  const screens = Array.isArray((input as any)?.screens) ? ((input as any).screens as unknown[]) : null;
  if (!screens || screens.length !== cfg.screens.length) return null;
  const pages = new Set(cfg.pages.map((p) => p.id));
  const offers = new Set((cfg.offers ?? []).map((o) => o.id));
  const sets = new Set((cfg.sets ?? []).map((s) => s.id));
  return { ...cfg, screens: cfg.screens.map((s, i) => ({ ...s, items: playlist((screens[i] as any)?.items, pages, videoIds, offers, sets) })) };
}

/**
 * Angebote des Inhabers übernehmen. Sie laufen noch einmal durch `tvConfig`: ungültige Angebote fallen weg,
 * und Wiedergabelisten verlieren Einträge, deren Angebot es nicht mehr gibt. Alles andere bleibt, wie es ist.
 */
export function mergeOffers(cfg: TvConfig, input: unknown): TvConfig | null {
  const offers = (input as any)?.offers;
  if (!Array.isArray(offers)) return null;
  return tvConfig({ ...cfg, offers });
}

async function saveMenu(sql: Sql, site: Site, body: any, res: Response) {
  if (!site.menu || !site.menuId) return res.status(400).json({ error: 'no_menu' });
  return saveItems(sql, site.menuId, site.menu, body, res);
}

/** Gerichte des Inhabers in die Karte schreiben (TV-Anlage oder eigene Speisekarte). */
async function saveItems(sql: Sql, menuId: string, menu: MenuData, body: any, res: Response) {
  const data = mergeItems(menu, body);
  if (!data) return res.status(400).json({ error: 'invalid_menu' });
  // Nur speichern, wenn seit dem Laden niemand sonst gespeichert hat.
  const [row] = await sql`
    update menus set data = ${sql.json(data as any)}
    where id = ${menuId} and updated_at::text = ${String(body?.since ?? '')}
    returning updated_at::text as stamp`;
  if (!row) return res.status(409).json({ error: 'conflict' });
  return res.json({ ok: true, menuStamp: row['stamp'] });
}

async function savePlaylists(sql: Sql, site: Site, body: any, res: Response) {
  const cfg = mergePlaylists(site.cfg, body, new Set(site.videos.map((v) => v.id)));
  if (!cfg) return res.status(400).json({ error: 'invalid_screens' });
  await sql`update tv_sites set config = ${sql.json(cfg as any)} where id = ${site.id}`;
  return res.json({ ok: true });
}

async function saveOffers(sql: Sql, site: Site, body: any, res: Response) {
  const cfg = mergeOffers(site.cfg, body);
  if (!cfg) return res.status(400).json({ error: 'invalid_offers' });
  await sql`update tv_sites set config = ${sql.json(cfg as any)} where id = ${site.id}`;
  return res.json({ ok: true, offers: cfg.offers ?? [], screens: cfg.screens.map((s, i) => ({ n: i + 1, name: s.name, rotate: s.rotate, items: s.items })) });
}

// ── Kundenbereich ───────────────────────────────────────────
export const kunde = express.Router();
kunde.use(requireOwner, express.json({ limit: '256kb' }), (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

/** Die Anlage, wenn das angemeldete Konto sie bearbeiten darf. */
async function ownedSite(sql: Sql, req: Request, res: Response): Promise<Site | null> {
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  const [ok] = await sql`
    select 1 from tv_owners o join tv_sites s on s.id = o.site_id
    where s.slug = ${slug} and o.email = ${String(res.locals['ownerEmail'])}`;
  return ok ? loadSite(sql, slug) : null;
}

/** Eine Speisekarte ohne TV-Anlage, wenn das angemeldete Konto in menu_owners steht. */
async function ownedMenu(sql: Sql, req: Request, res: Response) {
  const slug = String(req.params['slug'] ?? '').toLowerCase();
  if (!SLUG.test(slug)) return null;
  const [row] = await sql`
    select m.id, m.slug, m.label, m.data, m.updated_at::text as stamp
    from menu_owners o join menus m on m.id = o.menu_id
    where m.slug = ${slug} and o.email = ${String(res.locals['ownerEmail'])}`;
  const menu = row ? menuData(row['data']) : null;
  if (!row || !menu) return null;
  return { id: String(row['id']), slug: String(row['slug']), label: String(row['label'] ?? menu.name ?? row['slug']), menu, stamp: String(row['stamp']) };
}

kunde.get(
  '/me',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const email = String(res.locals['ownerEmail']);
    const sites = await sql`
      select s.slug, s.label from tv_owners o join tv_sites s on s.id = o.site_id
      where o.email = ${email} order by s.label`;
    const menus = await sql`
      select m.slug, coalesce(m.label, m.data->>'name', m.slug) as label
      from menu_owners o join menus m on m.id = o.menu_id
      where o.email = ${email} order by 2`;
    if (!sites.length && !menus.length) return res.status(403).json({ error: 'not_owner', email });
    return res.json({ email, sites, menus });
  }),
);

// Eigene Speisekarte (/m/<slug>) ohne Bildschirme: gleiche Bearbeitung wie bei einer TV-Anlage.
kunde.get(
  '/karte/:slug',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const m = await ownedMenu(sql, req, res);
    if (!m) return res.status(404).json({ error: 'not_found' });
    return res.json({
      slug: m.slug,
      label: m.label,
      menuStamp: m.stamp,
      categories: m.menu.categories.map((c) => ({ title: c.title, note: c.note, items: c.items })),
      pages: [],
      screens: [],
      videos: [],
    });
  }),
);

kunde.put(
  '/karte/:slug',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const m = await ownedMenu(sql, req, res);
    return m ? saveItems(sql, m.id, m.menu, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

kunde.get(
  '/:slug',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await ownedSite(sql, req, res);
    return site ? res.json(siteView(site)) : res.status(404).json({ error: 'not_found' });
  }),
);

kunde.put(
  '/:slug/menu',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await ownedSite(sql, req, res);
    return site ? saveMenu(sql, site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

kunde.put(
  '/:slug/screens',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await ownedSite(sql, req, res);
    return site ? savePlaylists(sql, site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

kunde.put(
  '/:slug/offers',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await ownedSite(sql, req, res);
    return site ? saveOffers(sql, site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

// Eigene Videos und Fotos des Inhabers (gleicher Weg wie im Portal, nur für die eigene Anlage)
kunde.post(
  '/:slug/videos/sign',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await ownedSite(sql, req, res);
    return site ? signMedia(site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

kunde.post(
  '/:slug/videos',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await ownedSite(sql, req, res);
    return site ? addMedia(sql, site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

kunde.delete(
  '/:slug/videos/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await ownedSite(sql, req, res);
    return site ? removeMedia(sql, site, String(req.params['id']), res) : res.status(404).json({ error: 'not_found' });
  }),
);

// ── Portal ──────────────────────────────────────────────────
export const tvAdmin = express.Router();

tvAdmin.get(
  '/',
  h(async (_req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const rows = await sql`
      select s.id, s.slug, s.label, s.menu_id, m.slug as menu_slug,
        jsonb_array_length(coalesce(s.config->'screens', '[]'::jsonb)) as screens,
        coalesce((select json_agg(o.email order by o.email) from tv_owners o where o.site_id = s.id), '[]'::json) as owners,
        (select count(*)::int from tv_videos v where v.site_id = s.id) as videos
      from tv_sites s left join menus m on m.id = s.menu_id
      order by s.created_at`;
    const menus = await sql`select id, slug, label from menus order by slug`;
    return res.json({ sites: rows, menus });
  }),
);

tvAdmin.post(
  '/',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const slug = String(req.body?.slug ?? '').toLowerCase().trim();
    if (!SLUG.test(slug)) return res.status(400).json({ error: 'invalid_slug' });
    const menuId = UUID.test(String(req.body?.menu_id ?? '')) ? String(req.body.menu_id) : null;
    const [row] = await sql`
      insert into tv_sites (slug, label, menu_id, config)
      values (${slug}, ${str(req.body?.label, 200) ?? slug}, ${menuId}, ${sql.json({ pages: [], screens: [{ name: 'Bildschirm 1', rotate: 0, items: [] }] } as any)})
      returning id, slug`;
    return res.status(201).json(row);
  }),
);

tvAdmin.get(
  '/:slug',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    if (!site) return res.status(404).json({ error: 'not_found' });
    const owners = await sql`select email from tv_owners where site_id = ${site.id} order by email`;
    return res.json({
      ...siteView(site),
      videos: mediaList(site.videos, true),
      menuId: site.menuId,
      config: site.cfg,
      owners: owners.map((o) => o['email']),
      build: BUILD,
    });
  }),
);

tvAdmin.put(
  '/:slug',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    if (!site) return res.status(404).json({ error: 'not_found' });
    const b = req.body ?? {};
    const menuId = b.menu_id === null ? null : UUID.test(String(b.menu_id ?? '')) ? String(b.menu_id) : site.menuId;
    // Gegen die Karte prüfen, die nach dem Speichern gilt
    let categories = site.menu?.categories.length ?? 0;
    if (menuId !== site.menuId) {
      const [m] = menuId ? await sql`select data from menus where id = ${menuId}` : [];
      categories = menuData(m?.['data'])?.categories.length ?? 0;
    }
    const cfg = tvConfig(b.config, { categories, videos: new Set(site.videos.map((v) => v.id)) });
    await sql`
      update tv_sites set label = ${str(b.label, 200) ?? site.label}, menu_id = ${menuId}, config = ${sql.json(cfg as any)}
      where id = ${site.id}`;
    return res.json({ ok: true, config: cfg });
  }),
);

tvAdmin.delete(
  '/:slug',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    if (!site) return res.status(404).json({ error: 'not_found' });
    const vids = await sql`select path from tv_videos where site_id = ${site.id}`;
    for (const v of vids) await deleteVideo(String(v['path']));
    await sql`delete from tv_sites where id = ${site.id}`;
    return res.status(204).end();
  }),
);

/** Preise und Gerichte auch aus dem Portal, mit derselben Prüfung wie im Kundenbereich. */
tvAdmin.put(
  '/:slug/menu',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    return site ? saveMenu(sql, site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

/**
 * Inhaber eintragen. Mit Passwort legt der Server das Konto in Supabase Auth an (bestätigt, ohne
 * E-Mail); gibt es das Konto schon, bleibt sein Passwort — dann hilft „Passwort vergessen" in /kunde.
 */
tvAdmin.post(
  '/:slug/owners',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    if (!site) return res.status(404).json({ error: 'not_found' });
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    if (!EMAIL.test(email) || email.length > 200) return res.status(400).json({ error: 'invalid_email' });
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    let account: 'created' | 'exists' | 'skipped' = 'skipped';
    if (password) {
      if (password.length < 10) return res.status(400).json({ error: 'weak_password' });
      account = await createAuthUser(email, password);
    }
    await sql`insert into tv_owners (site_id, email) values (${site.id}, ${email}) on conflict do nothing`;
    return res.status(201).json({ email, account });
  }),
);

tvAdmin.delete(
  '/:slug/owners/:email',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    if (!site) return res.status(404).json({ error: 'not_found' });
    await sql`delete from tv_owners where site_id = ${site.id} and email = ${String(req.params['email']).toLowerCase()}`;
    return res.status(204).end();
  }),
);

/** Schritt 1 des Uploads (Video oder Foto): signierte Adresse holen; der Browser lädt direkt zu Supabase. */
async function signMedia(site: Site, body: any, res: Response) {
  const r = await signVideoUpload(body?.type, body?.bytes);
  if (!r.ok) {
    console.error('[tv] Upload', site.slug, r.error, r.detail ?? '');
    return res.status(r.error === 'storage_not_configured' ? 503 : r.error === 'upload_failed' ? 502 : 400).json({ error: r.error });
  }
  return res.json({ path: r.path, uploadUrl: r.uploadUrl });
}

/** Schritt 2: hochgeladene Datei eintragen — nur, wenn sie wirklich im Speicher liegt. */
async function addMedia(sql: Sql, site: Site, body: any, res: Response) {
  const path = String(body?.path ?? '');
  const name = str(body?.name, 120) ?? 'Video';
  if (!VIDEO_PATH.test(path)) return res.status(400).json({ error: 'invalid_path' });
  if (!(await videoExists(path))) return res.status(400).json({ error: 'not_uploaded' });
  const bytes = Number(body?.bytes);
  const [row] = await sql`
    insert into tv_videos (site_id, name, path, url, bytes)
    values (${site.id}, ${name}, ${path}, ${publicUrl(VIDEO_BUCKET, path)}, ${Number.isFinite(bytes) ? Math.round(bytes) : null})
    returning id, name, url`;
  return res.status(201).json(row);
}

/** Datei löschen; Einträge in Wiedergabelisten fallen beim nächsten Laden von selbst weg (tvConfig). */
async function removeMedia(sql: Sql, site: Site, id: string, res: Response) {
  if (!UUID.test(id)) return res.status(400).json({ error: 'invalid_id' });
  const [row] = await sql`delete from tv_videos where id = ${id} and site_id = ${site.id} returning path, url`;
  if (row) {
    await deleteVideo(String(row['path']));
    // Ein Angebot, das dieses Foto zeigte, bleibt ohne Bild stehen statt ins Leere zu zeigen
    const url = String(row['url']);
    if (site.cfg.offers?.some((o) => o.image === url)) {
      const offers = site.cfg.offers.map(({ image, ...o }) => (image === url ? o : { ...o, ...(image ? { image } : {}) }));
      await sql`update tv_sites set config = ${sql.json({ ...site.cfg, offers } as any)} where id = ${site.id}`;
    }
  }
  return res.status(204).end();
}

tvAdmin.post(
  '/:slug/videos/sign',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    return site ? signMedia(site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

tvAdmin.post(
  '/:slug/videos',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    return site ? addMedia(sql, site, req.body, res) : res.status(404).json({ error: 'not_found' });
  }),
);

tvAdmin.delete(
  '/:slug/videos/:id',
  h(async (req, res) => {
    const sql = sqlOr503(res);
    if (!sql) return;
    const site = await loadSite(sql, String(req.params['slug']).toLowerCase());
    return site ? removeMedia(sql, site, String(req.params['id']), res) : res.status(404).json({ error: 'not_found' });
  }),
);

/** Konto in Supabase Auth anlegen (Admin-API, Dienstschlüssel); „exists", wenn es die Adresse schon gibt. */
export async function createAuthUser(email: string, password: string): Promise<'created' | 'exists'> {
  if (!config.supabaseUrl || !config.supabaseServiceKey) throw Object.assign(new Error('auth_not_configured'), { code: 'auth_not_configured' });
  const res = await fetch(`${config.supabaseUrl}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { apikey: config.supabaseServiceKey, Authorization: `Bearer ${config.supabaseServiceKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, email_confirm: true }),
    signal: AbortSignal.timeout(15_000),
  });
  if (res.ok) return 'created';
  const body = (await res.json().catch(() => ({}))) as { error_code?: string; code?: string; msg?: string };
  if (res.status === 422 || body.error_code === 'email_exists' || /already/i.test(body.msg ?? '')) return 'exists';
  throw new Error(`Supabase Auth ${res.status}: ${body.error_code ?? body.msg ?? ''}`);
}
