import { createHash } from 'node:crypto';
import qrcode from 'qrcode-generator';
import { esc, httpsUrl } from './cards';
import { type MenuCategory, type MenuData, type MenuItem, priceText } from './menus';
import { TV_BBOX } from './tv-bbox';

/**
 * TV-Menütafeln für Kunden: /tv/<slug>/<n> zeigt Bildschirm n einer Anlage.
 *
 * Anders als die Freiburger-Kebap-Videos (menu-screens/, fertig gerendert)
 * entsteht die Tafel hier bei jedem Laden aus der Datenbank: Preise und
 * Gerichte kommen aus der Speisekarte der Anlage (Tabelle `menus`), welche
 * Seite oder welches Video ein Bildschirm zeigt, aus `tv_sites.config`.
 * Der Inhaber ändert beides im Kundenbereich (/kunde); die App auf dem
 * Fernseher fragt alle 30 s `/api/tv/<slug>` und lädt die Seite neu, sobald
 * sich der Stempel ihres Bildschirms ändert (siehe `screenStamp`).
 *
 * Alles aus der Datenbank läuft beim Bauen durch `esc`; Bild- und
 * Videoadressen durch `httpsUrl`. Das Skript der Seite setzt nur Größen und
 * wechselt Seiten, es schreibt keinen Text aus den Daten ins Dokument.
 */

export const TV_ROTATIONS = [0, 90, 180, 270] as const;
export type TvRotation = (typeof TV_ROTATIONS)[number];

/**
 * „dark": Anthrazit mit gelbem Pinselstrich; „green": weiß-grün mit fallenden Blättern (vegan/vegetarisch);
 * „gold": schwarz mit Gold und tiefem Rot, ein Foto, nur Namen (siehe renderGoldPage).
 */
export const TV_LOOKS = ['dark', 'green', 'gold'] as const;
export type TvLook = (typeof TV_LOOKS)[number];

export const MAX_SCREENS = 12;
export const MAX_PAGES = 30;
export const MAX_COLS = 4;
export const MAX_PHOTOS = 6;
export const MAX_PLAYLIST = 20;
export const DEFAULT_SECONDS = 20;
export const MIN_SECONDS = 5;
export const MAX_SECONDS = 600;

export interface TvPage {
  /** Kurzname, auf den die Wiedergabelisten zeigen, z. B. „pizza". */
  id: string;
  /** Name im Portal; steht nicht auf dem Bildschirm (dort stehen die Rubriken). */
  title: string;
  look: TvLook;
  /** Spalten mit Rubriken der Speisekarte (Indizes ab 0). */
  cols: number[][];
  /** Fotos neben (quer) oder unter (hochkant) der Liste, https. */
  photos?: string[];
  /** Zusatzstoffe und Allergene (`footnote` der Karte) unten auf dieser Seite. */
  legend?: boolean;
  /**
   * Nur „gold": Preise zeigen. Ohne diese Angabe stehen auf der Seite nur Namen. Haben alle Gerichte einer
   * Rubrik denselben Preis (Mittagsmenü), steht er einmal an der Überschrift statt an jeder Zeile.
   */
  prices?: boolean;
}

/**
 * Ein Eintrag der Wiedergabeliste: eine Seite (für `seconds`) oder eine hochgeladene Datei (`video`):
 * ein Foto steht `seconds` lang (sonst DEFAULT_SECONDS), ein Video läuft bis zum Ende oder, mit `seconds`,
 * genau so lange (kürzere Videos laufen dafür in Schleife).
 */
export interface TvItem {
  page?: string;
  video?: string;
  /** Id eines Angebots (`TvConfig.offers`). */
  offer?: string;
  /** Google-Bewertungen des Ladens (`reviews`-Zwischenspeicher der Anlage). */
  reviews?: true;
  /** QR-Code zur Google-Bewertung (braucht `TvConfig.google`). */
  qr?: true;
  /** Foto-Reihe (`TvConfig.sets`): die Bilder wechseln innerhalb der goldenen Folie, jedes mit Bildunterschrift. */
  set?: string;
  /** Mit `reviews`: goldene Folie mit 2 oder 3 Bewertungen nebeneinander (ohne: eine Folie je Bewertung). */
  per?: 2 | 3;
  /** Mit `qr`: goldene Folie mit zwei Codes, Instagram (`TvConfig.instagram`) und Google-Bewertung. */
  insta?: true;
  seconds?: number;
}

export const MAX_SETS = 12;
export const MAX_SET_PHOTOS = 30;

/** Ein Bild einer Foto-Reihe: https-Adresse (auch fremde Server), Bildunterschrift und eine Zeile darunter (z. B. Jahr). */
export interface TvSetPhoto {
  url: string;
  caption?: string;
  sub?: string;
}

/** Foto-Reihe für Bildschirme, die nur Stimmung zeigen (Innenraum): `title` steht klein über der Unterschrift. */
export interface TvSet {
  id: string;
  title?: string;
  photos: TvSetPhoto[];
}

export const MAX_OFFERS = 20;

/** Ein Angebot des Ladens: eine Folie mit Titel, Text, Preis und Bild. `until` (JJJJ-MM-TT) ist der letzte Tag. */
export interface TvOffer {
  id: string;
  title: string;
  text?: string;
  price?: string;
  image?: string;
  until?: string;
}

/** Google-Eintrag des Ladens: nur die Place-ID; Bewertungen und QR-Link ergeben sich daraus. */
export interface TvGoogle {
  placeId: string;
}

/** Zwischengespeicherte Google-Bewertungen einer Anlage (siehe tv-api: `tv_sites.reviews`). */
export interface TvReviews {
  rating: number | null;
  total: number | null;
  items: { author: string; rating: number; text: string }[];
}

export interface TvScreen {
  name: string;
  /** Wie der Fernseher hängt: 90 oder 270 = hochkant; die Seite dreht sich selbst, Android TV kann es nicht. */
  rotate: TvRotation;
  items: TvItem[];
}

/** Musik im Hintergrund, auf allen Bildschirmen der Anlage: Titel (Ids aus der Liste der Uploads) und Lautstärke in Prozent. */
export interface TvMusic {
  tracks: string[];
  volume: number;
}

export interface TvConfig {
  logoUrl?: string;
  pages: TvPage[];
  screens: TvScreen[];
  offers?: TvOffer[];
  google?: TvGoogle;
  music?: TvMusic;
  sets?: TvSet[];
  /** Instagram-Name des Ladens ohne @; daraus entsteht der QR-Code (`qr` mit `insta`). */
  instagram?: string;
}

/** Hochgeladenes Foto statt Video? (gleiche Liste tv_videos, erkannt an der Endung) */
export function isImage(url: string): boolean {
  return /\.(jpe?g|png|webp)(\?|#|$)/i.test(url);
}

/** Musik statt Video oder Foto? (gleiche Liste tv_videos, erkannt an der Endung) */
export function isAudio(url: string): boolean {
  return /\.(mp3|m4a|ogg)(\?|#|$)/i.test(url);
}

export const MAX_TRACKS = 20;
export const DEFAULT_VOLUME = 30;

export interface TvVideo {
  id: string;
  name: string;
  url: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE_ID = /^[a-z0-9][a-z0-9-]{0,39}$/;

const text = (v: unknown, max: number): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  return s ? s.slice(0, max) : undefined;
};

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/**
 * Nimmt, was gespeichert oder eingegeben wurde, und gibt genau die bekannten Felder zurück.
 * `categories`: Anzahl der Rubriken der Karte; Spalten mit Rubriken außerhalb fallen weg.
 * `videos`: bekannte Video-Ids; Einträge mit fremden Videos fallen weg.
 */
export function tvConfig(input: unknown, known: { categories?: number; videos?: ReadonlySet<string> } = {}): TvConfig {
  const d = obj(input);
  const pages: TvPage[] = [];
  const ids = new Set<string>();
  for (const p of arr(d['pages']).slice(0, MAX_PAGES)) {
    const o = obj(p);
    const id = String(o['id'] ?? '').trim().toLowerCase();
    if (!PAGE_ID.test(id) || ids.has(id)) continue;
    const cols = arr(o['cols'])
      .slice(0, MAX_COLS)
      .map((c) => {
        const seen = new Set<number>();
        return arr(c).filter((n): n is number => {
          const ok = Number.isInteger(n) && (n as number) >= 0 && (known.categories === undefined || (n as number) < known.categories) && !seen.has(n as number);
          if (ok) seen.add(n as number);
          return ok;
        });
      })
      .filter((c) => c.length);
    const photos = arr(o['photos'])
      .map((u) => httpsUrl(u))
      .filter((u): u is string => !!u)
      .slice(0, MAX_PHOTOS);
    ids.add(id);
    pages.push({
      id,
      title: text(o['title'], 80) ?? id,
      look: o['look'] === 'green' || o['look'] === 'gold' ? o['look'] : 'dark',
      cols,
      ...(photos.length ? { photos } : {}),
      ...(o['legend'] === true ? { legend: true } : {}),
      ...(o['prices'] === true ? { prices: true } : {}),
    });
  }

  const offers = parseOffers(d['offers']);
  const offerIds = new Set(offers.map((o) => o.id));
  const sets = parseSets(d['sets']);
  const setIds = new Set(sets.map((s) => s.id));

  const screens: TvScreen[] = [];
  for (const s of arr(d['screens']).slice(0, MAX_SCREENS)) {
    const o = obj(s);
    const rotate = (TV_ROTATIONS as readonly number[]).includes(Number(o['rotate'])) ? (Number(o['rotate']) as TvRotation) : 0;
    screens.push({
      name: text(o['name'], 60) ?? `Bildschirm ${screens.length + 1}`,
      rotate,
      items: playlist(o['items'], ids, known.videos, offerIds, setIds),
    });
  }

  const logoUrl = httpsUrl(d['logoUrl']);
  const placeId = obj(d['google'])['placeId'];
  const google = typeof placeId === 'string' && PLACE_ID.test(placeId.trim()) ? { placeId: placeId.trim() } : undefined;
  const music = parseMusic(d['music'], known.videos);
  const instagram = parseInstagram(d['instagram']);
  return {
    ...(logoUrl ? { logoUrl } : {}),
    pages,
    screens,
    ...(offers.length ? { offers } : {}),
    ...(google ? { google } : {}),
    ...(music ? { music } : {}),
    ...(sets.length ? { sets } : {}),
    ...(instagram ? { instagram } : {}),
  };
}

/** Foto-Reihen prüfen: Kurzname wie bei Seiten, nur https-Bilder, Unterschriften gekürzt, ohne Bilder fällt die Reihe weg. */
function parseSets(input: unknown): TvSet[] {
  const out: TvSet[] = [];
  const ids = new Set<string>();
  for (const s of arr(input).slice(0, MAX_SETS)) {
    const o = obj(s);
    const id = String(o['id'] ?? '').trim().toLowerCase();
    if (!PAGE_ID.test(id) || ids.has(id)) continue;
    const photos: TvSetPhoto[] = [];
    for (const p of arr(o['photos']).slice(0, MAX_SET_PHOTOS)) {
      const q = obj(p);
      const url = httpsUrl(q['url']);
      if (!url) continue;
      const caption = text(q['caption'], 90);
      const sub = text(q['sub'], 120);
      photos.push({ url, ...(caption ? { caption } : {}), ...(sub ? { sub } : {}) });
    }
    if (!photos.length) continue;
    ids.add(id);
    const title = text(o['title'], 60);
    out.push({ id, ...(title ? { title } : {}), photos });
  }
  return out;
}

/** Instagram-Name: auch „@name" oder die Profiladresse werden angenommen; nur Buchstaben, Ziffern, Punkt, Unterstrich. */
function parseInstagram(input: unknown): string | undefined {
  const raw = text(input, 200);
  if (!raw) return undefined;
  const name = raw.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(name) ? name : undefined;
}

/** Titel nur aus bekannten Uploads (wenn die Liste bekannt ist), ohne Doppelte; ohne Titel gibt es keine Musik. */
function parseMusic(input: unknown, videos?: ReadonlySet<string>): TvMusic | undefined {
  const o = obj(input);
  const tracks: string[] = [];
  for (const t of arr(o['tracks'])) {
    const id = typeof t === 'string' ? t.trim().toLowerCase() : '';
    if (UUID.test(id) && (!videos || videos.has(id)) && !tracks.includes(id)) tracks.push(id);
    if (tracks.length >= MAX_TRACKS) break;
  }
  if (!tracks.length) return undefined;
  const v = Number(o['volume']);
  return { tracks, volume: Number.isFinite(v) ? Math.min(100, Math.max(5, Math.round(v))) : DEFAULT_VOLUME };
}

const PLACE_ID = /^[A-Za-z0-9_-]{6,200}$/;
const OFFER_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Angebote prüfen: Id und Titel sind Pflicht, Bilder nur https, `until` als Datum. */
function parseOffers(input: unknown): TvOffer[] {
  const out: TvOffer[] = [];
  const seen = new Set<string>();
  for (const x of arr(input).slice(0, MAX_OFFERS)) {
    const o = obj(x);
    const id = String(o['id'] ?? '').trim().toLowerCase();
    const title = text(o['title'], 80);
    if (!PAGE_ID.test(id) || seen.has(id) || !title) continue;
    seen.add(id);
    const body = text(o['text'], 240);
    const price = text(o['price'], 20);
    const image = httpsUrl(o['image']);
    const until = typeof o['until'] === 'string' && OFFER_DAY.test(o['until']) ? o['until'] : undefined;
    out.push({ id, title, ...(body ? { text: body } : {}), ...(price ? { price } : {}), ...(image ? { image } : {}), ...(until ? { until } : {}) });
  }
  return out;
}

/** Heutiges Datum in Freiburg (JJJJ-MM-TT): bis wann ein Angebot gilt, zählt nach der Uhr des Ladens, nicht nach UTC. */
export const berlinDay = (d: Date = new Date()): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(d);

/** Angebote, die am Tag `today` noch gelten (der letzte Tag zählt mit). */
export const activeOffers = (offers: readonly TvOffer[] | undefined, today: string): TvOffer[] => (offers ?? []).filter((o) => !o.until || o.until >= today);

/** Link, der bei Google direkt das Bewertungsfenster des Ladens öffnet. */
export const reviewWriteUrl = (placeId: string): string => `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;

export const MAX_STORED_REVIEWS = 12;

/** Zwischengespeicherte Bewertungen aus der Datenbank lesen: nur bekannte Felder, Note 1–5, höchstens MAX_STORED_REVIEWS. */
export function parseReviews(input: unknown): TvReviews | null {
  const o = obj(input);
  if (!Array.isArray(o['items'])) return null;
  const rating = typeof o['rating'] === 'number' && o['rating'] >= 1 && o['rating'] <= 5 ? Math.round(o['rating'] * 10) / 10 : null;
  const total = Number.isInteger(o['total']) && (o['total'] as number) >= 0 ? (o['total'] as number) : null;
  const items: TvReviews['items'] = [];
  for (const x of o['items']) {
    const r = obj(x);
    const author = text(r['author'], 200);
    const body = text(r['text'], 1000);
    const stars = Number(r['rating']);
    if (author && body && Number.isInteger(stars) && stars >= 1 && stars <= 5) items.push({ author, rating: stars, text: body });
    if (items.length >= MAX_STORED_REVIEWS) break;
  }
  return { rating, total, items };
}

/** Wiedergabeliste prüfen: Seiten müssen es geben, Videos (wenn bekannt) ebenso; Sekunden in Grenzen. */
export function playlist(input: unknown, pages: ReadonlySet<string>, videos?: ReadonlySet<string>, offers: ReadonlySet<string> = new Set(), sets: ReadonlySet<string> = new Set()): TvItem[] {
  const out: TvItem[] = [];
  for (const i of arr(input).slice(0, MAX_PLAYLIST)) {
    const o = obj(i);
    const page = String(o['page'] ?? '').trim().toLowerCase();
    const video = String(o['video'] ?? '').trim().toLowerCase();
    const offer = String(o['offer'] ?? '').trim().toLowerCase();
    const set = String(o['set'] ?? '').trim().toLowerCase();
    const n = Math.round(Number(o['seconds']));
    const seconds = Number.isFinite(n) && n > 0 ? Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, n)) : DEFAULT_SECONDS;
    if (page && pages.has(page)) {
      out.push({ page, seconds });
    } else if (offer && offers.has(offer)) {
      out.push({ offer, seconds });
    } else if (set && sets.has(set)) {
      out.push({ set, seconds });
    } else if (o['reviews'] === true) {
      out.push(o['per'] === 2 || o['per'] === 3 ? { reviews: true, per: o['per'], seconds } : { reviews: true, seconds });
    } else if (o['qr'] === true) {
      out.push(o['insta'] === true ? { qr: true, insta: true, seconds } : { qr: true, seconds });
    } else if (video && UUID.test(video) && (!videos || videos.has(video))) {
      out.push(Number.isFinite(n) && n > 0 ? { video, seconds } : { video });
    }
  }
  return out;
}

/**
 * Stempel eines Bildschirms: ändert sich, sobald sich etwas ändert, das er zeigt — seine Liste, eine
 * seiner Seiten, die Karte (nur wenn er Seiten zeigt) oder ein Video. Ein Deploy allein ändert ihn nicht,
 * sonst lädt jeder Fernseher nach jedem Deploy neu; eine neue Gestaltung kommt spätestens mit dem
 * täglichen Neuladen der Seite an. Ausnahme: Bildschirme mit goldenen Seiten (Divan) tragen die Fassung
 * der Gestaltung (`goldRev`) im Stempel und laden nach jeder Änderung daran sofort neu.
 */
export function screenStamp(cfg: TvConfig, index: number, menuStamp: string, videos: readonly TvVideo[], extra: TvExtra = {}): string {
  const screen = cfg.screens[index];
  if (!screen) return 'none';
  const pageIds = new Set(screen.items.map((i) => i.page).filter(Boolean));
  const videoIds = new Set(screen.items.map((i) => i.video).filter(Boolean));
  const offerIds = new Set(screen.items.map((i) => i.offer).filter(Boolean));
  const offers = activeOffers(cfg.offers, extra.today ?? berlinDay()).filter((o) => offerIds.has(o.id));
  const qr = screen.items.some((i) => i.qr) ? cfg.google?.placeId : undefined;
  const reviews = screen.items.some((i) => i.reviews) ? extra.reviews : undefined;
  const setIds = new Set(screen.items.map((i) => i.set).filter(Boolean));
  const sets = (cfg.sets ?? []).filter((s) => setIds.has(s.id));
  const insta = screen.items.some((i) => i.qr && i.insta) ? cfg.instagram : undefined;
  const gold = cfg.pages.some((p) => pageIds.has(p.id) && p.look === 'gold') || sets.length > 0 || screen.items.some((i) => i.per || i.insta);
  const music = musicOf(cfg, videos);
  // Neue Schlüssel nur, wenn der Bildschirm sie braucht; ein Deploy lädt einen Fernseher nur neu, wenn sich Stil oder Skript ändern.
  const basis = {
    screen,
    pages: cfg.pages.filter((p) => pageIds.has(p.id)),
    videos: videos.filter((v) => videoIds.has(v.id)).map((v) => v.url),
    menu: pageIds.size ? menuStamp : '',
    logo: cfg.logoUrl ?? '',
    ...(offers.length ? { offers } : {}),
    ...(qr ? { qr } : {}),
    ...(reviews ? { reviews } : {}),
    ...(sets.length ? { sets } : {}),
    ...(insta ? { insta } : {}),
    // Fassung von Stil und Skript: ändert sich der Code der Tafel, lädt jeder Fernseher von selbst neu
    // (sonst blieb ein behobener Fehler auf den Palace-Tafeln stehen, 21.12.2026).
    ...(gold ? { rev: goldRev() } : { code: codeRev() }),
    ...(music ? { music } : {}),
  };
  return createHash('sha256').update(JSON.stringify(basis)).digest('hex').slice(0, 16);
}

/** Fassung von Stil und Skript der Tafel: Hash über CSS und SCRIPT, für Bildschirme ohne goldene Seiten. */
let codeRevCache = '';
function codeRev(): string {
  codeRevCache ||= createHash('sha256').update(CSS).update(SCRIPT).digest('hex').slice(0, 8);
  return codeRevCache;
}

/**
 * Fassung der goldenen Gestaltung: ein Hash über Stil, Skript und Aufbau der Seite. Ändert sich einer davon,
 * ändert sich der Stempel jedes Bildschirms mit goldenen Seiten, und der Fernseher lädt neu (ohne Handarbeit).
 */
let goldRevCache = '';
function goldRev(): string {
  goldRevCache ||= createHash('sha256').update(CSS).update(SCRIPT).update(renderGoldPage.toString()).update(renderSet.toString()).update(renderReviewsGold.toString()).update(renderQrGold.toString()).update(goldName.toString()).digest('hex').slice(0, 8);
  return goldRevCache;
}

/** Adressen der Musiktitel (nur vorhandene Uploads, in der gewählten Reihenfolge) und Lautstärke; ohne Titel nichts. */
function musicOf(cfg: TvConfig, videos: readonly TvVideo[]): { urls: string[]; volume: number } | undefined {
  if (!cfg.music) return undefined;
  const urls = cfg.music.tracks.flatMap((id) => {
    const url = httpsUrl(videos.find((v) => v.id === id)?.url);
    return url && isAudio(url) ? [url] : [];
  });
  return urls.length ? { urls, volume: cfg.music.volume } : undefined;
}

/** Was außer Konfiguration und Karte in den Stempel eingeht: Bewertungen aus dem Zwischenspeicher, der heutige Tag. */
export interface TvExtra {
  reviews?: TvReviews | null;
  today?: string;
}

/** Bildschirme für die Auswahl in der App und für den Abgleich: Nummer ab 1, Name, Stempel. */
export function screenList(cfg: TvConfig, menuStamp: string, videos: readonly TvVideo[], extra: TvExtra = {}) {
  return cfg.screens.map((s, i) => ({ n: i + 1, name: s.name, v: screenStamp(cfg, i, menuStamp, videos, extra) }));
}


// ── Darstellung ─────────────────────────────────────────────

export interface TvRender {
  slug: string;
  name: string;
  n: number;
  stamp: string;
  cfg: TvConfig;
  menu: MenuData | null;
  videos: readonly TvVideo[];
  /** Zwischengespeicherte Google-Bewertungen der Anlage; null/fehlt = Folie fällt aus. */
  reviews?: TvReviews | null;
  /** Heutiger Tag (JJJJ-MM-TT) für ablaufende Angebote; Standard: heute in Freiburg. */
  today?: string;
  /** Vorschau im Browser: hochkant aufrecht statt gedreht, ohne Service Worker. */
  preview?: boolean;
}

/** Hochkant: 1080 × 1920, quer: 1920 × 1080 — die Seite wird für die Bühne gebaut und dann eingepasst. */
export const stageSize = (rotate: TvRotation): [number, number] => (rotate === 90 || rotate === 270 ? [1080, 1920] : [1920, 1080]);

/** „9,50" → „9,50 €"; leer bleibt leer (Preis folgt). */
const price = (it: MenuItem): string => (it.price ? priceText(it.price) : '');

/**
 * V-Label wie auf den Freiburger Tafeln (Lizenz laut Wirt vorhanden, Dateien aus menu-screens/v-label):
 * kleiner Kreis neben dem Gericht, ganzes Zeichen mit Schriftzug an einer rein veganen oder vegetarischen Rubrik.
 * width/height geben das Seitenverhältnis vor, damit die Liste schon vor dem Laden richtig vermessen wird.
 */
const VL: Record<string, { kreis: [string, number, number]; ganz: [string, number, number]; alt: string }> = {
  vegan: { kreis: ['vegan-kreis', 228, 229], ganz: ['vegan', 228, 304], alt: 'Vegan' },
  vegetarian: { kreis: ['vegetarisch-kreis', 236, 236], ganz: ['vegetarisch', 256, 299], alt: 'Vegetarisch' },
};
const vimg = (cls: string, [file, w, h]: [string, number, number], alt: string): string =>
  `<img class="${cls}" src="/tv/assets/v-label/${file}.png" width="${w}" height="${h}" alt="${alt}">`;
const VL_OF = (diet: string | undefined) => VL[diet === 'vegan' ? 'vegan' : 'vegetarian']!;

function dietMark(it: MenuItem, all: boolean): string {
  if (all || !it.diet) return '';
  const v = VL_OF(it.diet);
  return vimg('seal', v.kreis, v.alt);
}

/** Lage des Gerichts auf einem bekannten Foto (Dateiname ohne Endung), sonst nichts. */
function bboxOf(url: string) {
  const file = (url.split(/[?#]/)[0] ?? '').split('/').pop() ?? '';
  return TV_BBOX[file.replace(/\.(jpe?g|png|webp)$/i, '')];
}

/** „auch vegan möglich" in der Beschreibung wird zum Schild „vegan möglich"; der Rest bleibt Beschreibung. */
const VEGAN_OK = /\(?\s*auch\s+vegan\s+möglich\s*\)?/i;
function splitDesc(desc: string | undefined): [string, boolean] {
  if (!desc || !VEGAN_OK.test(desc)) return [desc ?? '', false];
  return [desc.replace(VEGAN_OK, '').replace(/[\s,;·–-]+$/, '').trim(), true];
}

/**
 * Hinweis einer Rubrik: Teile mit „ · " getrennt. Teile ohne Preis stehen unter der Überschrift;
 * Teile mit Preis (€: Extras, Menü) werden zu Pillen unter den Gerichten, wie der Kunde es will.
 */
function noteHtml(note: string | undefined): [string, string] {
  const parts = (note ?? '').split(/\s+·\s+/).filter(Boolean);
  const top = parts.filter((t) => !t.includes('€')).map(esc).join(' · ');
  const foot = parts.filter((t) => t.includes('€')).map((t) => `<span class="pill">${esc(t)}</span>`).join(' ');
  return [top ? `<div class="note a">${top}</div>` : '', foot ? `<div class="note foot a">${foot}</div>` : ''];
}

/** Zusatzstoffe und Allergene unten auf der Seite (`footnote` der Karte); „Titel: Text" je Zeile. */
function legendHtml(text: string | undefined): string {
  const lines = (text ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 6);
  if (!lines.length) return '';
  const p = lines.map((l) => {
    const m = /^([^:]{1,24}):\s*(.+)$/.exec(l);
    return `<p>${m ? `<b>${esc(m[1]!)}</b> ${esc(m[2]!)}` : esc(l)}</p>`;
  });
  return `<div class="legend">${p.join('')}</div>`;
}

/** Wie viele Gerichte eine Seite zeigt; eine Seite ohne Gerichte und ohne Fotos fällt aus der Wiedergabe. */
function pageSize(page: TvPage, menu: MenuData | null): number {
  const cats = menu?.categories ?? [];
  return page.cols.reduce((n, col) => n + col.reduce((m, ci) => m + (cats[ci]?.items.length ?? 0), 0), 0) + (page.photos?.length ?? 0);
}

/** Ein Gericht mit Foto: kommt in den Fotokreis, seine Zeile leuchtet, solange es zu sehen ist. */
interface Feat {
  img: string;
  name: string;
  cat: string;
  price: string;
}

const isTiles = (c: MenuCategory): boolean => c.items.length > 0 && c.items.every((it) => !it.price && !!httpsUrl(it.img));

/** „Kiymali Makarna (Mittagsmenü)" in der Rubrik „Mittagsmenü": der Zusatz wiederholt nur die Überschrift. */
function goldName(name: string, cat: string): string {
  const m = /\s*\(([^)]*)\)\s*$/.exec(name);
  return m && m[1]!.trim().toLowerCase() === cat.trim().toLowerCase() ? name.slice(0, m.index) : name;
}

/** So viele Fotos wechseln je Seite höchstens. */
const GOLD_SHOTS = 6;

const goldMoney = (p: string): string => `${esc(p.replace(/\s*€\s*$/, ''))}<small>€</small>`;

/**
 * Seitenart „gold" (Divan): schwarz mit Gold und tiefem Rot, für große Bildschirme und wenig Text.
 * Nur Namen, keine Beschreibungen; Preise nur mit `prices`, und dann bei gleichem Preis einmal an der Überschrift.
 * Ein Fotorahmen je Seite, die Fotos wechseln: `photos`, sonst die Gerichte mit Foto in der Reihenfolge der Seite
 * (höchstens 6, gleiche Fotos einmal); zum Foto eines Gerichts leuchtet seine Zeile und sein Name steht darunter.
 * Ohne Foto nimmt die Liste die ganze Breite. Schriftgröße und Wechsel macht das Skript (fitGold, goldRun).
 */
function renderGoldPage(page: TvPage, menu: MenuData | null, idx: number, seconds: number, logo: string): string {
  const cats = menu?.categories ?? [];
  type Shot = { url: string; it?: MenuItem; cat?: string };
  const own: Shot[] = (page.photos ?? []).flatMap((u) => httpsUrl(u) ?? []).slice(0, GOLD_SHOTS).map((url) => ({ url }));
  const shots: Shot[] = [];
  if (!own.length) {
    for (const ci of page.cols.flat()) {
      for (const it of cats[ci]?.items ?? []) {
        const url = httpsUrl(it.img);
        if (url && shots.length < GOLD_SHOTS && !shots.some((s) => s.url === url)) shots.push({ url, it, cat: cats[ci]!.title });
      }
    }
  }
  const pics = own.length ? own : shots;

  // Eine einzige Rubrik mit vielen Gerichten läuft in zwei Spalten
  const flow = page.cols.length === 1 && page.cols[0]!.length === 1;
  let n = 0;
  const cols = page.cols
    .map((col) => {
      const boxes = col
        .map((ci) => cats[ci])
        .filter((c): c is MenuCategory => !!c)
        .map((c) => {
          const prices = c.items.map(price);
          const flat = page.prices && prices.length > 1 && prices[0] && prices.every((p) => p === prices[0]) ? prices[0] : '';
          const note = (c.note ?? '').split(/\s+·\s+/).filter((t) => t && !t.includes('€')).join(' · ');
          const rows = c.items
            .map((it, k) => {
              const p = page.prices && !flat ? (prices[k] ?? '') : '';
              const pi = pics.findIndex((s) => s.it === it);
              return `<div class="gr${pi === 0 ? ' hot' : ''}"${pi >= 0 ? ` data-p="${pi}"` : ''} style="--d:${n++ * 40}ms"><span class="gn">${it.num ? `<i>${esc(it.num)}</i>` : ''}<span>${esc(goldName(it.name, c.title))}${it.marks ? `<sup>${esc(it.marks)}</sup>` : ''}</span></span>${p ? `<span class="gd"></span><span class="gp">${goldMoney(p)}</span>` : ''}</div>`;
            })
            .join('');
          const head = `<div class="gh"><h3>${esc(c.title)}</h3>${flat ? `<div class="gflat"><b>${goldMoney(flat)}</b><span class="gcap">alle Gerichte</span></div>` : ''}</div>`;
          return `<div class="gcat">${head}${note ? `<p class="gnote">${esc(note)}</p>` : ''}${flow && c.items.length > 8 ? `<div class="gflow">${rows}</div>` : rows}</div>`;
        })
        .join('');
      return `<div class="gcol">${boxes}</div>`;
    })
    .join('');

  const imgs = pics.map((s, k) => `<img class="gi${k ? '' : ' on'}" src="${esc(s.url)}" alt="" decoding="async">`).join('');
  const names = pics
    .map((s, k) => (s.it && s.cat ? `<span class="gc${k ? '' : ' on'}"><small>${esc(s.cat)}</small><b>${esc(goldName(s.it.name, s.cat))}</b></span>` : ''))
    .join('');
  const pic = pics.length
    ? `<aside class="gright"><figure class="gpic" style="--d:200ms"><div class="gimg"><div class="gph">${imgs}</div></div>${names ? `<figcaption>${names}</figcaption>` : ''}</figure></aside>`
    : '';
  return `<section class="slide gold" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div><div class="gline"></div><div class="logo">${logo}</div>
<div class="gmain${pic ? '' : ' nopic'}"><div class="gleft"><div class="glist">${cols || '<p class="empty">Diese Seite hat noch keine Rubriken.</p>'}</div></div>${pic}</div>
</section>`;
}

function renderPage(page: TvPage, menu: MenuData | null, idx: number, seconds: number, logo: string): string {
  if (page.look === 'gold') return renderGoldPage(page, menu, idx, seconds, logo);
  const cats = menu?.categories ?? [];
  const feats: Feat[] = [];
  // Eine einzige Spalte mit einer langen Rubrik (Pizza) läuft in zwei Spalten
  const flow = page.cols.length === 1 && page.cols[0]!.length === 1;
  const cols = page.cols
    .map((col) => {
      const boxes = col
        .map((ci) => cats[ci])
        .filter((c): c is MenuCategory => !!c)
        .map((c, i, list) => {
          // Ist die ganze Rubrik vegan oder vegetarisch, steht das Zeichen einmal an der Überschrift
          const first = c.items[0]?.diet;
          const all = !!first && c.items.every((it) => it.diet === first);
          const head = `<div class="head a"><h2>${esc(c.title)}</h2>${all ? vimg('tag', VL_OF(first).ganz, VL_OF(first).alt) : ''}</div>`;
          const [note, foot] = noteHtml(c.note);
          // Rubrik ohne Einzelpreise, jedes Gericht mit Foto (Saucen): kleine Fotos nebeneinander statt Fotokreis
          if (isTiles(c)) {
            const tiles = c.items
              .map((it) => `<div class="tile a"><img src="${esc(httpsUrl(it.img)!)}" alt="" decoding="async"><span>${esc(it.name)}</span></div>`)
              .join('');
            // Auf dunklen Seiten laufen „Vegane Saucen" direkt unter „Saucen" weiter, ohne eigene Überschrift
            const prev = list[i - 1];
            if (page.look !== 'green' && prev && isTiles(prev)) return `<div class="cat cont"><div class="tiles">${tiles}</div></div>`;
            return `<div class="cat">${head}${note}<div class="tiles">${tiles}</div>${foot}</div>`;
          }
          const rows = c.items
            .map((it) => {
              const p = price(it);
              const img = httpsUrl(it.img);
              const f = img ? feats.push({ img, name: it.name, cat: c.title, price: p }) - 1 : -1;
              const [desc, vegan] = splitDesc(it.desc);
              return `<div class="row a"${f >= 0 ? ` data-f="${f}"` : ''}><span class="n">${it.num ? `<i class="num">${esc(it.num)}</i>` : ''}${esc(it.name)}${it.marks ? `<span class="c">${esc(it.marks)}</span>` : ''}${dietMark(it, all)}${vegan ? '<span class="vm">vegan möglich</span>' : ''}${desc ? `<small>${esc(desc)}</small>` : ''}</span><span class="p">${esc(p)}</span></div>`;
            })
            .join('');
          // Bild der Rubrik (z. B. Burger-Menü) unter den Gerichten, die Menü-Pille darunter
          const cimg = httpsUrl(c.img);
          const pic = cimg ? `<div class="catimg a"><img src="${esc(cimg)}" alt="" decoding="async"></div>` : '';
          return `<div class="cat">${head}${note}${flow && c.items.length > 12 ? `<div class="two">${rows}</div>` : rows}${pic}${foot}</div>`;
        })
        .join('');
      return `<div class="col"><div class="fit">${boxes}</div></div>`;
    })
    .join('');
  for (const img of page.photos ?? []) feats.push({ img, name: '', cat: '', price: '' });

  // Fotokreis wie auf den Freiburger Tafeln: Foto, gestrichelter Ring, Preisschild; daneben der Name
  const hero = feats.length
    ? `<div class="hero"><div class="bob"><div class="ring"></div><div class="frame">${feats
        .map((f) => {
          const bb = bboxOf(f.img);
          return `<img src="${esc(f.img)}" alt="" decoding="async"${bb ? ` data-bb="${bb.slice(0, 4).join(',')},${bb[5]}" data-bg="${esc(bb[4])}"` : ''}>`;
        })
        .join('')}</div><div class="badge">${feats
        .map((f) => `<b>${f.price ? `${esc(f.price.replace(/\s*€\s*$/, ''))}<small>€</small>` : ''}</b>`)
        .join('')}</div></div></div><div class="hname">${feats.map((f) => `<div class="hi">${f.cat ? `<small>${esc(f.cat)}</small>` : ''}${esc(f.name)}</div>`).join('')}</div>`
    : '';

  return `<section class="slide page ${page.look}" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div>${page.look === 'green' ? '<div class="leaves"></div><div class="panel"></div>' : '<div class="glow"></div><div class="embers"></div>'}
<div class="logo">${logo}</div>${hero}<div class="dots"></div>
<div class="list">${cols || '<p class="empty">Diese Seite hat noch keine Rubriken.</p>'}</div>${page.legend ? legendHtml(menu?.footnote) : ''}
</section>`;
}

// ── Folien ohne Speisekarte: Angebot, Google-Bewertungen, Bewertungs-QR ──

const STAR = '<svg class="st" viewBox="0 0 24 24"><path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.5l7.1-.6z"/></svg>';
const STAR_OFF = STAR.replace('class="st"', 'class="st off"');
const stars = (n: number): string => `<div class="stars">${STAR.repeat(n)}${STAR_OFF.repeat(5 - n)}</div>`;

/** Bewertungen mit Text, die die Folie ungekürzt zeigen kann (Google verlangt unveränderte Texte). */
export const REVIEW_SLIDE_MAX_CHARS = 700;
export const REVIEW_SLIDE_COUNT = 3;

const decimal = (n: number): string => n.toFixed(1).replace('.', ',');

/** „2026-12-31" → „31.12." */
const dayText = (d: string): string => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;

function renderOffer(o: TvOffer, idx: number, seconds: number, logo: string): string {
  const img = httpsUrl(o.image);
  return `<section class="slide offer dark" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div><div class="logo">${logo}</div>
<div class="xwrap"><div class="xtext"><div class="kick">Angebot</div><h1${o.title.length > 36 ? ' class="long"' : ''}>${esc(o.title)}</h1>${o.text ? `<p>${esc(o.text)}</p>` : ''}${o.price ? `<div class="xprice">${esc(priceText(o.price))}</div>` : ''}${o.until ? `<div class="xuntil">gültig bis ${esc(dayText(o.until))}</div>` : ''}</div>${img ? `<div class="ximg"><img src="${esc(img)}" alt="" decoding="async"></div>` : ''}</div>
</section>`;
}

/**
 * Eine Folie je Bewertung (höchstens REVIEW_SLIDE_COUNT), jede mit Gesamtnote und Anzahl darüber: echte
 * Bewertungen sind oft mehrere hundert Zeichen lang und müssen ungekürzt lesbar bleiben. Gibt es keine
 * passende, steht eine Folie nur mit Note und Anzahl; fehlt auch die, fällt die Folie aus.
 */
function renderReviews(r: TvReviews, idx: number, seconds: number, logo: string): string {
  const shown = r.items.filter((x) => x.rating >= 4 && x.text.trim() && x.text.length <= REVIEW_SLIDE_MAX_CHARS).slice(0, REVIEW_SLIDE_COUNT);
  const head =
    r.rating !== null
      ? `<div class="rhead">${stars(Math.round(r.rating))}<b>${esc(decimal(r.rating))}</b><span class="t">${r.total ? `${esc(r.total)} Bewertungen auf Google` : 'auf Google'}</span></div>`
      : '';
  const slide = (body: string, cls = ''): string => `<section class="slide reviews dark" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div><div class="logo">${logo}</div>
<div class="xwrap col${cls}">${head}${body}</div>
</section>`;
  if (!shown.length) return head ? slide('', ' solo') : '';
  // Schriftgröße nach Textlänge: kurze Sätze groß, lange Bewertungen noch gut lesbar
  const size = (t: string): string => (t.length <= 160 ? 's' : t.length <= 360 ? 'm' : 'l');
  return shown
    .map((x) => slide(`<div class="rcards"><div class="rc ${size(x.text)}">${stars(x.rating)}<p>${esc(x.text)}</p><small>${esc(x.author)}</small></div></div>`))
    .join('\n');
}

/** Der QR-Code als SVG aus dem Bewertungslink; Nutzdaten stecken nur im Punktmuster. */
function qrSvg(url: string): string {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  return qr.createSvgTag({ cellSize: 1, margin: 0, scalable: true });
}

function renderQr(placeId: string, idx: number, seconds: number, logo: string): string {
  return `<section class="slide qr dark" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div><div class="logo">${logo}</div>
<div class="xwrap"><div class="xtext"><div class="kick">Google</div><h1>Gefällt es Ihnen? Bewerten Sie uns auf Google!</h1><p>Kamera auf den Code richten – das dauert nur eine Minute.</p>${stars(5)}</div><div class="qrbox">${qrSvg(reviewWriteUrl(placeId))}</div></div>
</section>`;
}

/**
 * Foto-Reihe als goldene Folie: links das große Bild im Rahmen (die Bilder der Reihe wechseln darin, mit
 * langsamem Zoom), rechts die Unterschrift des gerade gezeigten Bildes. Bilder, die nicht https sind, fallen weg.
 * Der Titel wird türkisch großgeschrieben (i → İ), damit „İstanbul" und „Nostalji" stimmen; so heißt die Reihe im Divan.
 */
function renderSet(set: TvSet, idx: number, seconds: number, logo: string): string {
  const photos = set.photos.flatMap((p) => {
    const url = httpsUrl(p.url);
    return url ? [{ ...p, url }] : [];
  });
  if (!photos.length) return '';
  const imgs = photos.map((p, k) => `<img class="gi${k ? '' : ' on'}" src="${esc(p.url)}" alt="${esc(p.caption ?? '')}" decoding="async">`).join('');
  const caps = photos
    .map((p, k) => `<span class="gc${k ? '' : ' on'}">${set.title ? `<small lang="tr">${esc(set.title)}</small>` : ''}<b>${esc(p.caption ?? '')}</b>${p.sub ? `<i>${esc(p.sub)}</i>` : ''}</span>`)
    .join('');
  return `<section class="slide gold gal" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div><div class="gline"></div><div class="logo">${logo}</div>
<div class="gmain gal"><figure class="gpic" style="--d:200ms"><div class="gimg"><div class="gph">${imgs}</div></div></figure><div class="gtxt">${caps}</div></div>
</section>`;
}

/**
 * Bewertungen in Gold, `per` (2 oder 3) nebeneinander auf einer Folie; Texte bleiben ungekürzt (Google verlangt
 * unveränderte Texte), darum richtet sich die Schriftgröße nach dem längsten Text der Folie. Die passenden
 * Bewertungen verteilen sich gleichmäßig auf die Folien (4 bei `per` 3 ergeben 2 + 2).
 */
function renderReviewsGold(r: TvReviews, idx: number, seconds: number, logo: string, per: number): string {
  const eligible = r.items.filter((x) => x.rating >= 4 && x.text.trim() && x.text.length <= REVIEW_SLIDE_MAX_CHARS);
  const head =
    r.rating !== null
      ? `<div class="gxh gxit">${stars(Math.round(r.rating))}<b>${esc(decimal(r.rating))}</b><span>${r.total ? `${esc(r.total)} Bewertungen auf Google` : 'auf Google'}</span></div>`
      : '';
  const slide = (body: string, fs = 34): string => `<section class="slide gold gx" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div><div class="gline"></div><div class="logo">${logo}</div>
<div class="gxwrap">${head}<div class="gxcards" style="--fs:${fs}px">${body}</div></div>
</section>`;
  if (!eligible.length) return head ? slide('') : '';
  const slides = Math.ceil(eligible.length / per);
  const size = Math.ceil(eligible.length / slides);
  // Schriftgröße (px) nach Anzahl und längstem Text: nichts wird gekürzt, nur kleiner gesetzt
  const fontSize = (n: number, longest: number): number => {
    const steps = n === 1 ? [[160, 62], [360, 48], [700, 38]] : n === 2 ? [[180, 40], [300, 34], [450, 30], [700, 27]] : [[120, 34], [200, 30], [300, 26], [700, 23]];
    return steps.find(([max]) => longest <= max!)?.[1] ?? 23;
  };
  const out: string[] = [];
  for (let i = 0; i < eligible.length; i += size) {
    const group = eligible.slice(i, i + size);
    const cards = group
      .map((x, k) => `<div class="gxc gxit" style="--d:${300 + k * 150}ms">${stars(x.rating)}<p>${esc(x.text)}</p><small>${esc(x.author)}</small></div>`)
      .join('');
    out.push(slide(cards, fontSize(group.length, Math.max(...group.map((x) => x.text.length)))));
  }
  return out.join('\n');
}

/** Zwei QR-Codes in Gold: Instagram des Ladens und Google-Bewertung. Fehlt eine Angabe, steht nur der andere Code; fehlen beide, fällt die Folie aus. */
function renderQrGold(placeId: string | undefined, instagram: string | undefined, idx: number, seconds: number, logo: string): string {
  const cards: string[] = [];
  const card = (url: string, title: string, sub: string): void => {
    cards.push(`<div class="gq gxit" style="--d:${300 + cards.length * 200}ms"><div class="qrbox">${qrSvg(url)}</div><b>${esc(title)}</b><span>${esc(sub)}</span></div>`);
  };
  if (instagram) card(`https://www.instagram.com/${instagram}/`, 'Folgen Sie uns', `@${instagram}`);
  if (placeId) card(reviewWriteUrl(placeId), 'Bewerten Sie uns', 'auf Google');
  if (!cards.length) return '';
  return `<section class="slide gold gx" data-i="${idx}" data-s="${seconds}">
<div class="bg"></div><div class="gline"></div><div class="logo">${logo}</div>
<div class="gxwrap"><div class="gqrow">${cards.join('')}</div><p class="gqn gxit" style="--d:900ms">Kamera auf den Code richten</p></div>
</section>`;
}

const NOISE =
  'url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27600%27%20height%3D%27600%27%3E%3Cfilter%20id%3D%27a%27%20x%3D%270%27%20y%3D%270%27%20width%3D%27100%25%27%20height%3D%27100%25%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%27.9%27%20numOctaves%3D%273%27%20seed%3D%274%27%20stitchTiles%3D%27stitch%27/%3E%3CfeColorMatrix%20values%3D%270%200%200%200%201%20%200%200%200%200%201%20%200%200%200%200%201%20%200%200%200%20.55%20-.2%27/%3E%3C/filter%3E%3Cfilter%20id%3D%27b%27%20x%3D%270%27%20y%3D%270%27%20width%3D%27100%25%27%20height%3D%27100%25%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%27.012%20.02%27%20numOctaves%3D%273%27%20seed%3D%279%27%20stitchTiles%3D%27stitch%27/%3E%3CfeColorMatrix%20values%3D%270%200%200%200%200%20%200%200%200%200%200%20%200%200%200%200%200%20%200%200%200%20.9%20-.3%27/%3E%3C/filter%3E%3Crect%20width%3D%27600%27%20height%3D%27600%27%20filter%3D%27url%28%23b%29%27%20opacity%3D%27.5%27/%3E%3Crect%20width%3D%27600%27%20height%3D%27600%27%20filter%3D%27url%28%23a%29%27%20opacity%3D%27.22%27/%3E%3C/svg%3E")';

// Ohne inset, ohne gap bei Flexbox: ältere Android-TV-WebViews kennen beides nicht.
const CSS = `@font-face{font-family:TVSans;src:url(/tv/assets/inter.woff2) format("woff2");font-weight:100 900;font-style:normal}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;overflow:hidden;background:#000;cursor:none}
body{color:#fff;font-family:TVSans,Roboto,"Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased}
#stage{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;background:#2c2f33}
.slide,.bg,.leaves,.embers{position:absolute;left:0;top:0;width:100%;height:100%}
.slide{opacity:0;visibility:hidden}
.ready .slide{transition:opacity .8s ease,visibility 0s linear .8s}
.slide.on{opacity:1;visibility:visible;transition:opacity .8s ease}
.slide video,.slide img.full{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;background:#000}
.dark .bg{background:radial-gradient(900px 700px at 18% 8%,rgba(255,176,64,.13),transparent 70%),radial-gradient(1200px 900px at 85% 100%,rgba(255,140,30,.07),transparent 70%),${NOISE} 0 0/600px 600px,linear-gradient(160deg,#17171a,#0e0e10 45%,#08080a)}
.dark .bg:after{content:"";position:absolute;left:26px;top:var(--ft,26px);right:26px;bottom:26px;border:3px solid rgba(255,149,0,.85);border-radius:8px;box-shadow:inset 0 0 0 8px rgba(255,149,0,.06)}
.glow{position:absolute;right:-420px;top:60px;width:1300px;height:1300px;background:radial-gradient(closest-side,rgba(255,165,0,.09),transparent);animation:glow 6s ease-in-out infinite alternate}
@keyframes glow{from{opacity:.55}to{opacity:1}}
.embers{overflow:hidden}
.ember{position:absolute;bottom:-20px;border-radius:50%;background:#ffb04a;box-shadow:0 0 14px 5px rgba(255,100,20,.6);opacity:0;animation:rise linear infinite}
@keyframes rise{0%{opacity:0;transform:translate3d(0,0,0)}10%{opacity:.85}50%{transform:translate3d(28px,-1000px,0)}85%{opacity:.55}100%{opacity:0;transform:translate3d(-14px,-2000px,0)}}
.green .bg{background:radial-gradient(1500px 1800px at 50% 10%,#e4f7cb,#dcf2c4 55%,#cfeaba)}
.panel{position:absolute;border-radius:34px;background:rgba(255,255,255,.84);box-shadow:0 24px 60px rgba(16,70,32,.28),inset 0 0 0 4px #2fb344}
.leaves{overflow:hidden}
.leaf{position:absolute;left:0;top:0;background:center/contain no-repeat;filter:drop-shadow(0 6px 8px rgba(16,70,32,.3));will-change:transform}
.logo{position:absolute;z-index:3;line-height:0}
.logo img{display:block;height:100%;width:auto;filter:drop-shadow(0 8px 18px rgba(0,0,0,.55))}
.green .logo{background:#151815;border-radius:28px;padding:14px 18px;box-shadow:0 12px 30px rgba(10,60,25,.35)}
.green .logo img{filter:none}
.logo .text{display:block;font:900 64px/1.1 Georgia,"Times New Roman",serif;letter-spacing:.16em;color:#ffc63d;text-transform:uppercase;white-space:nowrap}
.green .logo .text{color:#7ad36b}
.hero{position:absolute;z-index:2}
.bob{position:absolute;left:0;top:0;width:100%;height:100%;animation:bob 5s ease-in-out infinite alternate}
@keyframes bob{from{transform:translateY(-7px)}to{transform:translateY(7px)}}
.ring{position:absolute;left:-32px;top:-32px;right:-32px;bottom:-32px;border-radius:50%;border:5px dashed rgba(255,198,61,.75);animation:spin 40s linear infinite}
.green .ring{border-color:rgba(255,255,255,.95)}
@keyframes spin{to{transform:rotate(360deg)}}
.frame{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;overflow:hidden;border:4px solid #fff;box-shadow:0 0 0 5px #ffb000,0 30px 70px rgba(0,0,0,.6);background:#e3dbd8}
.green .frame{box-shadow:0 0 0 5px #2fb344,0 30px 70px rgba(10,60,25,.4)}
.frame img{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;opacity:0;transform:scale(1.18);-webkit-clip-path:circle(0% at 50% 50%);clip-path:circle(0% at 50% 50%)}
.frame img.prev{opacity:0;transition:opacity .4s .9s;z-index:1;transform:scale(1.03);-webkit-clip-path:circle(75% at 50% 50%);clip-path:circle(75% at 50% 50%)}
.frame img.cur{opacity:1;z-index:2;transform:scale(1.03);-webkit-clip-path:circle(75% at 50% 50%);clip-path:circle(75% at 50% 50%);transition:-webkit-clip-path .9s cubic-bezier(.2,.7,.2,1),clip-path .9s cubic-bezier(.2,.7,.2,1),transform 4s cubic-bezier(.2,.7,.2,1)}
.badge{position:absolute;right:-18px;bottom:16px;width:134px;height:134px;z-index:3}
.badge b{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe07a,#ffb800);color:#1b1111;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:36px;line-height:1;border:6px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.5);opacity:0;transform:scale(0) rotate(-40deg)}
.badge b small{font-size:18px;margin-top:2px}
.badge b:empty{display:none}
.badge b.cur{opacity:1;transform:scale(1) rotate(-9deg);transition:transform .6s cubic-bezier(.34,1.56,.64,1) .35s,opacity .2s .35s}
.hname{position:absolute;z-index:2}
.hi{position:absolute;left:0;top:0;width:100%;font-size:46px;font-weight:900;line-height:1.08;opacity:0;transform:translateY(24px);text-shadow:0 4px 14px rgba(0,0,0,.6)}
.hi small{display:block;font-size:22px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#ffc21a;margin-bottom:8px;text-shadow:none}
.hi.cur{opacity:1;transform:none;transition:opacity .5s .25s,transform .6s cubic-bezier(.2,.8,.2,1) .25s}
.green .hi{color:#0d2b17;text-shadow:0 0 18px #fff,0 0 6px #fff}
.green .hi small{color:#1f7a32}
.dots{position:absolute;z-index:3;display:flex}
.dots i{display:block;width:70px;height:9px;border-radius:5px;background:rgba(255,255,255,.22);overflow:hidden;margin:0 5px}
.green .dots i{background:rgba(20,90,40,.18)}
.dots b{display:block;height:100%;width:0;background:#ffb000}
.green .dots b{background:#2fb344}
.list{position:absolute;display:flex;z-index:1}
.col{flex:1;min-width:0;position:relative}
.col+.col{margin-left:34px}
.fit{transform-origin:0 0}
.cat{margin-bottom:26px}
.cat.cont{margin-top:-22px}
.head{display:flex;flex-wrap:wrap;align-items:center}
h2{display:inline-block;font-size:80px;font-weight:900;text-transform:uppercase;letter-spacing:.04em;padding:12px 46px 16px 30px;margin:0 14px 4px -14px;background-repeat:no-repeat;background-size:100% 100%;color:#17110a;white-space:nowrap}
.green h2{color:#0b1d10}
.note{font-size:28px;color:#e2d4ce;margin:0 0 8px;line-height:1.35}
.note.foot{margin:10px 0 0}
.catimg{position:relative;padding:18px 14px 4px}
.catimg:before{content:"";position:absolute;left:8%;right:8%;top:14%;bottom:0;border-radius:50%;background:radial-gradient(closest-side,rgba(255,149,0,.30),rgba(255,149,0,.08) 60%,transparent)}
.green .catimg:before{background:radial-gradient(closest-side,rgba(47,179,68,.22),transparent)}
.catimg img{position:relative;display:block;width:100%;aspect-ratio:7/5;object-fit:contain;filter:drop-shadow(0 18px 22px rgba(0,0,0,.55))}
.green .note{color:#2c6e3c;font-weight:600}
.pill{display:inline-block;margin:4px 6px 2px 0;padding:3px 16px 5px;border-radius:999px;background:#ffc21a;color:#1b1111;font-weight:800;max-width:100%;box-shadow:0 3px 10px rgba(0,0,0,.3)}
.green .pill{background:#1f8a36;color:#fff}
.two{-webkit-column-count:2;column-count:2;-webkit-column-gap:34px;column-gap:34px}
.row{position:relative;z-index:0;display:flex;align-items:baseline;padding:6px 14px;border-bottom:1px solid rgba(255,255,255,.1);font-size:45px;font-weight:700;line-height:1.18;-webkit-column-break-inside:avoid;break-inside:avoid;page-break-inside:avoid}
.green .row{color:#10261a;font-weight:800;border-bottom-color:rgba(20,90,40,.14)}
.row:before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;z-index:-1;border-radius:12px;background:linear-gradient(90deg,#ffc21a,#ff9500);box-shadow:0 6px 24px rgba(255,165,0,.45);opacity:0;transition:opacity .45s}
.green .row:before{background:linear-gradient(90deg,#2fb344,#1b7a30);box-shadow:0 6px 22px rgba(30,140,60,.45)}
.row.hot:before{opacity:1}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 12px;padding:8px 14px 4px}
.tile{text-align:center;font-size:26px;font-weight:700;line-height:1.1}
.tile img{display:block;width:78%;aspect-ratio:1;object-fit:contain;margin:0 auto 6px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35))}
.green .tile{color:#10261a;font-weight:800}
.row .n{flex:1;min-width:0;font-size:1.06em;margin-right:14px}
.row small{display:block;font-size:24px;font-weight:500;color:#cdbfb9;margin-top:2px}
.green .row small{color:#2b8a3e;font-weight:600}
.row .p{font-weight:900;color:#ffc63d;white-space:nowrap;font-variant-numeric:tabular-nums}
.green .row .p{color:#d9480f}
.row .n,.row .p,.row small,.row .c,.row .num{transition:color .45s}
.row.hot .n,.row.hot .p,.row.hot small,.row.hot .c,.row.hot .num{color:#17110a}
.green .row.hot .n,.green .row.hot .p,.green .row.hot small,.green .row.hot .c,.green .row.hot .num{color:#fff}
.num{font-style:normal;display:inline-block;min-width:1.6em;color:#ffc63d;font-weight:900;margin-right:8px}
.green .num{color:#1f7a32}
.c{font-size:.42em;font-weight:700;color:#ffd98a;margin-left:6px;vertical-align:.9em;letter-spacing:.02em;white-space:nowrap}
.green .c{color:#2f9e44}
.seal{display:inline-block;width:1.1em;height:auto;margin-left:10px;vertical-align:-.18em;filter:drop-shadow(0 2px 4px rgba(0,0,0,.3))}
.tag{display:inline-block;height:110px;width:auto;margin:0 0 6px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.25))}
.vm{display:inline-block;margin-left:10px;padding:3px 11px 4px;border-radius:999px;font-size:21px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;vertical-align:.28em;white-space:nowrap;line-height:1.1;border:2px solid #4cd45c;color:#b5f5bc;background:rgba(22,120,50,.35)}
.green .vm{border-color:#2f9e44;color:#16702c;background:#e6f7e9}
.row.hot .vm{border-color:#17110a;color:#17110a;background:rgba(255,255,255,.35)}
.a{opacity:0;transform:translateX(-80px)}
.in .a{opacity:1;transform:none;transition:opacity .55s ease-out,transform .7s cubic-bezier(.2,.8,.2,1)}
.gold .bg{background:radial-gradient(1100px 820px at 6% 108%,rgba(140,18,26,.55),transparent 70%),radial-gradient(900px 700px at 96% -6%,rgba(201,162,74,.15),transparent 70%),${NOISE} 0 0/600px 600px,linear-gradient(165deg,#130a0a,#0a0606 50%,#060404)}
.gold .bg:before{content:"";position:absolute;left:-380px;bottom:-460px;width:1400px;height:1400px;background:radial-gradient(closest-side,rgba(168,22,32,.34),transparent);animation:glow 7s ease-in-out infinite alternate}
.gold .bg:after{content:"";position:absolute;left:34px;top:34px;right:34px;bottom:34px;border:2px solid rgba(214,178,94,.72)}
.gline{position:absolute;left:48px;top:48px;right:48px;bottom:48px;border:1px solid rgba(214,178,94,.26);pointer-events:none}
.gold .logo{left:50%;top:56px;height:100px;transform:translateX(-50%);display:flex;align-items:center;white-space:nowrap}
.gold .logo img{filter:none;margin-right:28px}
.gold .logo .text{font:400 48px/1.1 Georgia,"Times New Roman",serif;letter-spacing:.3em;margin-right:-.3em;text-transform:uppercase;color:#d9b866;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.gmain{position:absolute;left:100px;right:100px;top:184px;bottom:92px;display:grid;grid-template-columns:minmax(0,1fr) 840px;column-gap:64px}
.gmain.nopic{grid-template-columns:minmax(0,1fr)}
.gleft{min-width:0;min-height:0;overflow:hidden;margin-left:-1.2em;padding-left:1.2em;font-size:33px;color:#f3ead8}
.glist{display:flex;align-items:flex-start}
.gcol{flex:1 1 0;min-width:0}
.gcol+.gcol{margin-left:2.6em}
.gcat+.gcat{margin-top:1.6em}
.gh{display:flex;align-items:center;margin-bottom:.5em}
.gh h3{font:italic 400 1.7em/1.1 Georgia,"Times New Roman",serif;color:#e2c071;letter-spacing:.01em}
.gh:before{content:"";flex:none;order:-1;width:.2em;height:.2em;margin:0 .6em 0 .08em;transform:rotate(45deg);background:#a1161e;border:1px solid #d6b25e}
.gh:after{content:"";order:1;flex:1;height:1px;margin-left:.8em;background:linear-gradient(90deg,rgba(214,178,94,.55),transparent)}
.gflat{order:2;margin-left:.9em;padding:.3em .9em .34em;text-align:center;white-space:nowrap;background:linear-gradient(160deg,#9a151c,#5c0a10);border:1px solid #d6b25e;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.gflat b{display:block;font:400 1.9em/1.05 Georgia,"Times New Roman",serif;color:#f4dc8f}
.gflat b small{font-size:.5em;margin-left:.15em}
.gcap{display:block;margin-top:.2em;font-size:.5em;letter-spacing:.3em;text-transform:uppercase;color:#f0d9a0}
.gnote{margin:-.1em 0 .7em;font-size:.58em;line-height:1.4;font-style:italic;letter-spacing:.03em;color:#a8946a}
.gr{position:relative;display:flex;align-items:baseline;padding:.34em 0;font:400 1em/1.25 Georgia,"Times New Roman",serif;letter-spacing:.015em;border-bottom:1px solid rgba(214,178,94,.09)}
.gr .gn{display:flex;align-items:baseline;min-width:0}
.gr i{flex:none;min-width:2.8em;margin-right:.3em;font:500 .5em/1 TVSans,Arial,sans-serif;letter-spacing:.12em;color:#a8863f}
.gr sup{margin-left:.3em;font-size:.5em;color:#a58f5f}
.gr .gn{transition:color .8s}
.gr.hot .gn{color:#f4dc8f}
.gr:before{content:"";position:absolute;left:-1em;top:.78em;width:.42em;height:.42em;transform:rotate(45deg);background:#c8202a;box-shadow:0 0 .6em rgba(200,32,42,.8);opacity:0;transition:opacity .8s}
.gr.hot:before{opacity:1}
.gd{flex:1;margin:0 .6em;border-bottom:1px dotted rgba(214,178,94,.35);transform:translateY(-.3em)}
.gp{color:#f1d78a;white-space:nowrap;font-variant-numeric:tabular-nums}
.gp small{margin-left:.2em;font-size:.65em}
.gflow{-webkit-column-count:2;column-count:2;-webkit-column-gap:2.6em;column-gap:2.6em}
.gflow .gr{-webkit-column-break-inside:avoid;break-inside:avoid;page-break-inside:avoid}
.gright{min-height:0;display:flex;flex-direction:column;justify-content:center}
.gpic{margin:0}
.gimg{padding:14px;border:2px solid #d6b25e;background:#0a0606;box-shadow:0 36px 90px rgba(0,0,0,.8),0 0 150px rgba(150,20,28,.3)}
.gph{position:relative;height:0;padding-top:75%;overflow:hidden;border:1px solid #8e1319}
.gi{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1);transition:opacity 1.2s ease,transform 0s 1.2s}
.gi.on{z-index:1;opacity:1}
.gold.in .gi.on{transform:scale(1.08);transition:opacity 1.2s ease,transform 12s linear}
.gpic figcaption{display:grid;margin-top:30px;text-align:center}
.gc{grid-area:1/1;opacity:0;transition:opacity 1s ease}
.gc.on{opacity:1}
.gpic figcaption small{display:block;margin-bottom:12px;font:500 20px/1 TVSans,Arial,sans-serif;letter-spacing:.42em;text-transform:uppercase;color:#b8944a}
.gpic figcaption b{display:block;font:italic 400 48px/1.15 Georgia,"Times New Roman",serif;letter-spacing:.01em;color:#f6ecd6}
.gold .gh,.gold .gr,.gold .gpic,.gold .gtxt,.gold .gxit{opacity:0;transform:translateY(16px)}
.gold.in .gh,.gold.in .gr,.gold.in .gpic,.gold.in .gtxt,.gold.in .gxit{opacity:1;transform:none;transition:opacity .8s ease-out var(--d,0ms),transform .9s cubic-bezier(.2,.8,.2,1) var(--d,0ms)}
.tall .gold .logo{top:54px}
.gmain.gal{grid-template-columns:1040px minmax(0,1fr);column-gap:80px;align-items:center}
.tall .gmain.gal{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;row-gap:56px;align-content:center}
.gtxt{display:grid;min-width:0}
.gtxt .gc:before{content:"";display:block;width:140px;height:1px;margin-bottom:38px;background:linear-gradient(90deg,#d6b25e,transparent)}
.gtxt small{display:block;margin-bottom:22px;font:500 20px/1 TVSans,Arial,sans-serif;letter-spacing:.42em;text-transform:uppercase;color:#b8944a}
.gtxt b{display:block;font:italic 400 58px/1.18 Georgia,"Times New Roman",serif;letter-spacing:.01em;color:#f6ecd6}
.gtxt i{display:block;margin-top:26px;font:400 26px/1.4 Georgia,"Times New Roman",serif;font-style:normal;letter-spacing:.06em;color:#a8946a}
.gxwrap{position:absolute;left:100px;right:100px;top:184px;bottom:92px;z-index:2;display:flex;flex-direction:column;justify-content:center}
.gold .st{fill:#d6b25e}
.gold .st.off{fill:rgba(214,178,94,.2)}
.gxh{display:flex;align-items:center;justify-content:center;margin-bottom:56px}
.gxh .st{width:46px;height:46px;margin-right:5px}
.gxh b{margin:0 28px 0 22px;font:400 92px/1 Georgia,"Times New Roman",serif;color:#f6ecd6}
.gxh span{font:500 24px/1.2 TVSans,Arial,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#b8944a}
.gxcards{display:flex;align-items:stretch}
.gxc{flex:1 1 0;min-width:0;display:flex;flex-direction:column;margin-right:40px;padding:44px 50px;border:1px solid rgba(214,178,94,.5);background:rgba(255,255,255,.035);box-shadow:inset 0 0 0 7px rgba(0,0,0,.28)}
.gxc:last-child{margin-right:0}
.gxc .st{width:36px;height:36px;margin-right:4px}
.gxc p{flex:1 1 auto;margin:26px 0 30px;font:italic 400 var(--fs,34px)/1.4 Georgia,"Times New Roman",serif;color:#f3ead8;word-wrap:break-word}
.gxc small{display:block;font:500 22px/1.2 TVSans,Arial,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#d9b866}
.gqrow{display:flex;justify-content:center;align-items:flex-start}
.gq{margin:0 100px;text-align:center}
.gq .qrbox{flex:none;width:460px;height:460px;padding:26px;margin:0 auto 38px;border-radius:0;border:6px solid #d6b25e;box-shadow:0 36px 90px rgba(0,0,0,.8),0 0 150px rgba(150,20,28,.3)}
.gq b{display:block;font:italic 400 50px/1.15 Georgia,"Times New Roman",serif;color:#f6ecd6}
.gq span{display:block;margin-top:16px;font:500 24px/1.2 TVSans,Arial,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#d9b866}
.gqn{margin-top:54px;text-align:center;font:400 28px/1.3 Georgia,"Times New Roman",serif;letter-spacing:.1em;color:#a8946a}
.tall .gxcards{flex-direction:column}
.tall .gxc{margin:0 0 30px}
.tall .gqrow{flex-direction:column;align-items:center}
.tall .gq{margin:0 0 60px}
.tall .gmain{left:76px;right:76px;top:190px;bottom:76px;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);row-gap:56px}
.tall .gmain.nopic{grid-template-rows:minmax(0,1fr)}
.tall .gright{order:-1}
.legend{position:absolute;z-index:1;font-size:15px;line-height:1.35;color:#cfc4bf;padding-top:10px;border-top:3px solid #ffb000}
.legend p+p{margin-top:2px}
.legend b{color:#fff;font-weight:900;text-transform:uppercase;letter-spacing:.06em;margin-right:6px}
.green .legend{color:#2c5a38;border-top-color:#2fb344}
.green .legend b{color:#10361b}
.empty{font-size:50px;opacity:.6;padding:40px}
.offer .logo,.reviews .logo,.qr .logo{left:70px;top:56px;height:96px}
.xwrap{position:absolute;left:90px;right:90px;top:200px;bottom:90px;z-index:2;display:flex;flex-direction:row;align-items:center}
.xwrap.col{flex-direction:column;align-items:stretch;justify-content:center}
.xtext{flex:1 1 0;min-width:0;padding-right:70px}
.kick{font-size:34px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#ffb000;margin-bottom:26px}
.xtext h1{font-size:112px;line-height:1.04;font-weight:900;margin-bottom:34px;word-wrap:break-word}
.xtext h1.long{font-size:78px}
.xtext p{font-size:48px;line-height:1.3;color:#e8e2dd;margin-bottom:40px}
.xprice{display:inline-block;font-size:140px;font-weight:900;line-height:1;color:#ffb000}
.xuntil{margin-top:28px;font-size:36px;color:#cfc4bf}
.ximg{flex:0 0 44%;height:100%;border-radius:28px;overflow:hidden;background:#000;box-shadow:0 30px 70px rgba(0,0,0,.55)}
.ximg img{display:block;width:100%;height:100%;object-fit:cover}
.stars{display:block;line-height:0;white-space:nowrap}
.st{width:56px;height:56px;margin-right:6px;fill:#ffb000}
.st.off{fill:rgba(255,255,255,.2)}
.rhead{display:flex;align-items:center;margin-bottom:56px}
.rhead b{font-size:128px;font-weight:900;line-height:1;margin:0 30px}
.rhead .t{font-size:44px;color:#e8e2dd}
.rcards{display:flex;flex-direction:row;align-items:stretch}
.rc{flex:1 1 0;min-width:0;margin-right:36px;padding:40px;border-radius:26px;background:rgba(255,255,255,.06);border:2px solid rgba(255,176,0,.35)}
.rc:last-child{margin-right:0}
.rc{padding:48px 56px}
.rc .st{width:48px;height:48px}
.rc p{font-size:38px;line-height:1.4;margin:26px 0 30px;word-wrap:break-word}
.rc.s p{font-size:64px;line-height:1.25}
.rc.m p{font-size:48px}
.rc small{font-size:36px;font-weight:700;color:#ffb000}
.xwrap.solo{align-items:center}
.solo .rhead{justify-content:center;flex-wrap:wrap;margin-bottom:0}
.solo .rhead .st{width:90px;height:90px}
.solo .rhead b{font-size:220px}
.solo .rhead .t{flex:1 0 100%;margin-top:30px;text-align:center;font-size:56px}
.qrbox{flex:0 0 640px;height:640px;padding:44px;border-radius:34px;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.55)}
.qrbox svg{display:block;width:100%;height:100%;shape-rendering:crispEdges}
.tall .xwrap{flex-direction:column;align-items:stretch;justify-content:center;top:260px}
.tall .xtext{flex:0 0 auto;padding-right:0}
.tall .xtext h1{font-size:96px}
.tall .xtext h1.long{font-size:70px}
.tall .ximg{flex:0 0 640px;width:100%;height:640px;margin-top:40px}
.tall .rhead{flex-wrap:wrap}
.tall .rhead .t{flex:1 0 100%;margin-top:18px}
.tall .rcards{flex-direction:column}
.tall .rc{margin:0 0 28px}
.tall .qrbox{margin:60px auto 0}
#off{position:absolute;right:14px;bottom:10px;z-index:9;width:16px;height:16px;border-radius:50%;background:#d9480f;opacity:0;transition:opacity .4s}
#off.on{opacity:.9}`;

/**
 * Skript der Tafel. Eingaben: `window.TV` (Bühne, Liste, Stempel) aus dem JSON im Dokument.
 * Aufgaben: Bühne einpassen und drehen; sobald die Schrift da ist, jede Seite anordnen (Logo, Fotokreis,
 * Liste so groß wie möglich, Legende), Pinselstriche, Glut und Blätter zeichnen; dann die Wiedergabeliste
 * abspielen, im Fotokreis die Gerichte der Seite wechseln und ihre Zeile hervorheben, Videos über den
 * Service Worker zwischenspeichern und alle 30 s den Stempel abfragen — bei Änderung neu laden.
 * Das Skript schreibt keinen Text aus den Daten: Namen und Preise im Fotokreis stehen schon im Dokument.
 */
const SCRIPT = String.raw`(function(){
var T=JSON.parse(document.getElementById('tv-data').textContent);
var W=T.w,H=T.h,stage=document.getElementById('stage');
function place(){var vw=innerWidth,vh=innerHeight,r=T.p?0:T.rotate,tall=r===90||r===270;
var k=tall?Math.min(vw/H,vh/W):Math.min(vw/W,vh/H),sw=(tall?H:W)*k,sh=(tall?W:H)*k,ox=(vw-sw)/2,oy=(vh-sh)/2,t;
if(r===90)t='translate('+(ox+sw)+'px,'+oy+'px) rotate(90deg) scale('+k+')';
else if(r===270)t='translate('+ox+'px,'+(oy+sh)+'px) rotate(270deg) scale('+k+')';
else if(r===180)t='translate('+(ox+sw)+'px,'+(oy+sh)+'px) rotate(180deg) scale('+k+')';
else t='translate('+ox+'px,'+oy+'px) scale('+k+')';
stage.style.width=W+'px';stage.style.height=H+'px';stage.style.transform=t}
place();addEventListener('resize',place);
function all(el,s){return [].slice.call(el.querySelectorAll(s))}
function box(e,x,y,w,h){if(!e)return;e.style.left=x+'px';e.style.top=y+'px';if(w!=null)e.style.width=w+'px';if(h!=null)e.style.height=h+'px'}
function mid(e,x,y){if(!e)return;e.style.left=x+'px';e.style.top=y+'px';e.style.transform='translateX(-50%)'}
var tall=H>W,M=40,seed=T.n*10+1,slides=all(stage,'.slide');
function brush(color,s){s=s*7919+17;function r(){return(s=(s*9301+49297)%233280)/233280}
var w=600,h=120,p=[],x,y,i,m='';for(x=26;x<=w-30;x+=18)p.push([x,15+r()*8+Math.sin(x/90+s)*3]);
for(y=18;y<=h-16;y+=7)p.push([w-30+r()*26-(y%14?12:0),y]);for(x=w-30;x>=26;x-=18)p.push([x,h-13-r()*8+Math.sin(x/70+s)*3]);
for(y=h-16;y>=18;y-=7)p.push([24-r()*20+(y%14?9:0),y]);
m='<path d="M'+p.map(function(q){return q[0].toFixed(1)+' '+q[1].toFixed(1)}).join('L')+'Z"/>';
for(i=0;i<16;i++){var yy=16+r()*(h-32),hh=1.5+r()*4,x0=2+r()*70,x1=w-60+r()*58;m+='<rect x="'+x0.toFixed(1)+'" y="'+yy.toFixed(1)+'" width="'+(x1-x0).toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="'+(hh/2).toFixed(1)+'" opacity="'+(.5+r()*.5).toFixed(2)+'"/>'}
for(i=0;i<10;i++){var y2=22+r()*(h-44),h2=2+r()*6,x2=40+r()*140,w2=Math.min(180+r()*320,w-70-x2);m+='<rect x="'+x2.toFixed(1)+'" y="'+y2.toFixed(1)+'" width="'+w2.toFixed(1)+'" height="'+h2.toFixed(1)+'" rx="'+(h2/2).toFixed(1)+'" fill="'+(r()<.6?'#fff':'#000')+'" opacity="'+(.06+r()*.12).toFixed(2)+'"/>'}
var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><filter id="f" x="-5%" y="-25%" width="110%" height="150%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.55" numOctaves="2" seed="'+(s%1000)+'"/><feDisplacementMap in="SourceGraphic" scale="10"/></filter><g filter="url(#f)" fill="'+color+'">'+m+'</g></svg>';
return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'}
// Foto im Kreis: auf das Gericht zoomen (data-bb: Lage als Anteile, Zoom), sonst die kurze Seite füllen
function crop(im){var F=im.parentNode.clientWidth,iw=im.naturalWidth,ih=im.naturalHeight;if(!iw||!F)return;
var b=(im.getAttribute('data-bb')||'').split(',').map(Number),cx=iw/2,cy=ih/2,side=Math.min(iw,ih);
if(b.length===5&&!b.some(isNaN)){var bw=(b[2]-b[0])*iw,bh=(b[3]-b[1])*ih;cx=(b[0]+b[2])/2*iw;cy=(b[1]+b[3])/2*ih;side=(Math.max(bw,bh)/Math.min(bw,bh)<1.25?Math.max(bw,bh)*1.04:Math.sqrt(bw*bw+bh*bh)*.92)*b[4]}
var k=F/side;im.style.width=iw*k+'px';im.style.height=ih*k+'px';im.style.left=(F/2-cx*k)+'px';im.style.top=(F/2-cy*k)+'px'}
// Grund im Kreis: Farbe der oberen und unteren Fotokante, damit das Foto nahtlos in den Kreis übergeht
function edge(im){try{var c=document.createElement('canvas'),w=c.width=24,h=c.height=14,x=c.getContext('2d');x.drawImage(im,0,0,w,h);var d=x.getImageData(0,0,w,h).data;
function avg(row){var r=0,g=0,b=0,i,o;for(i=0;i<w;i++){o=(row*w+i)*4;r+=d[o];g+=d[o+1];b+=d[o+2]}return 'rgb('+Math.round(r/w)+','+Math.round(g/w)+','+Math.round(b/w)+')'}
im.setAttribute('data-bg','linear-gradient('+avg(0)+','+avg(h-1)+')')}catch(e){}}
all(stage,'.frame img').forEach(function(im){im.addEventListener('load',function(){edge(im);crop(im);if(im.classList.contains('cur'))im.parentNode.style.background=im.getAttribute('data-bg')||''})});
function layout(sl){var green=sl.classList.contains('green'),hero=sl.querySelector('.hero'),hn=sl.querySelector('.hname'),logo=sl.querySelector('.logo'),list=sl.querySelector('.list'),panel=sl.querySelector('.panel'),legend=sl.querySelector('.legend'),dots=sl.querySelector('.dots');
var top,bottom=H-26,left=M,right=W-M,LG,D=0,hy=0,hx=0,nameTop=0,nameBottom=0,C=600;
if(!tall)right=W-M-C-40;
if(legend){box(legend,left,0,right-left);bottom=H-22-legend.offsetHeight;legend.style.top=bottom+'px';bottom-=22}
if(tall){if(hero){D=352;hx=W-M-32-D;hy=66;LG=200;box(logo,M,40,null,LG);logo.style.height=LG+'px';box(hero,hx,hy,D,D);
nameTop=40+LG+36;nameBottom=hy+D-34;box(hn,M,nameTop,hx-M-64);box(dots,M-5,hy+D-8);top=hy+D+62}
else{LG=220;mid(logo,W/2,40);logo.style.height=LG+'px';mid(dots,W/2,40+LG+18);top=40+LG+58}}
else{LG=150;mid(logo,W-M-C/2,26);logo.style.height=LG+'px';mid(dots,W-M-C/2,26+LG+16);top=44;
if(hero){D=336;hx=W-M-C/2-D/2;hy=26+LG+70;box(hero,hx,hy,D,D);nameTop=hy+D+52;nameBottom=bottom;box(hn,W-M-C,nameTop,C);hn.style.textAlign='center'}}
if(green&&panel){if(tall)box(panel,22,top-28,W-44,H-18-(top-28));else box(panel,20,20,right+20-20,H-40)}
// Dunkle Hochkant-Seite mit Foto: die obere Rahmenlinie läuft unter dem Foto durch, Logo, Name und Foto stehen darüber
if(!green&&tall&&hero)sl.style.setProperty('--ft',(top-28)+'px');
box(list,left,top,right-left,bottom-top);
all(sl,'h2').forEach(function(h){h.style.backgroundImage=brush(green?'#3dcc3d':'#ffb300',seed++)});
// Liste so groß wie möglich (höchstens 1,3-fach), alle Spalten gleich; ist eine Überschrift zu breit, werden alle der Seite gleich kleiner
var fits=all(sl,'.fit'),heads=all(sl,'h2'),names=all(sl,'.row .n'),LH=bottom-top,k;
function size(k){fits.forEach(function(f){f.style.width=100/k+'%';f.style.transform='scale('+k+')'});heads.forEach(function(h){h.style.fontSize=''});
var r=1,fs=0;heads.forEach(function(h){var cs=getComputedStyle(h),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),avail=h.closest('.fit').clientWidth+14-pad,need=h.offsetWidth-pad;fs=parseFloat(cs.fontSize);if(need>avail)r=Math.min(r,avail/need*.98)});
// Alle Überschriften der Seite gleich groß, sonst sitzt eine kleinere schief neben der anderen
if(r<1)heads.forEach(function(h){h.style.fontSize=fs*r+'px'})}
// Ein langes Wort im Namen („Grillgemüse") darf nicht unter den Preis laufen: auch das zählt als zu groß
function over(){return fits.some(function(f){return f.scrollHeight*k>LH||f.scrollWidth>f.clientWidth+1})||names.some(function(n){return n.scrollWidth>n.clientWidth+1})}
k=1.3;size(k);while(k>.3&&over()){k-=.02;size(k)}
// Liste beginnt immer oben (top): so stehen die obersten Überschriften auf allen Bildschirmen gleich hoch
// Name im Fotokreis: kleiner, bis er in den Platz passt
if(hn)all(hn,'.hi').forEach(function(e){var fs=tall?46:44;e.style.fontSize=fs+'px';while(e.offsetHeight>nameBottom-nameTop&&fs>24){fs-=2;e.style.fontSize=fs+'px'}});
all(sl,'.frame img').forEach(function(im){if(im.complete&&im.naturalWidth)edge(im);crop(im)});
all(sl,'.a').forEach(function(e,j){e.style.transitionDelay=Math.min(j*45,1400)+'ms'});
if(slides.length>1&&dots)slides.forEach(function(){var i=document.createElement('i');i.appendChild(document.createElement('b'));dots.appendChild(i)});
if(green)leaves(sl.querySelector('.leaves'));else embers(sl.querySelector('.embers'))}
function embers(box){if(!box)return;for(var i=0;i<26;i++){var e=document.createElement('div'),s=2+((i*7)%6);e.className='ember';e.style.width=e.style.height=s+'px';e.style.left=((i*397)%W)+'px';
var d=9+((i*13)%9);e.style.animationDuration=d+'s';e.style.animationDelay=(-((i*1.7)%d)).toFixed(1)+'s';box.appendChild(e)}}
function leaves(box){var V=['petersilie-1','tomate-1','gurke-1','petersilie-2','tomate-3','gurke-2'],a=[],i;
for(i=0;i<16;i++){var e=document.createElement('div'),s=60+((i*37)%50);e.className='leaf';e.style.width=e.style.height=s+'px';e.style.backgroundImage='url(/tv/assets/veg/'+V[i%V.length]+'.png)';box.appendChild(e);
a.push({e:e,x:((i*173)%W),sp:.35+((i*29)%40)/100,ph:(i*0.61)%1,rot:(i*47)%360})}
function step(t){t/=1000;a.forEach(function(o){var y=((t*o.sp*60/H+o.ph)%1)*(H+200)-100,x=o.x+Math.sin(t*.6+o.ph*6)*40;o.e.style.transform='translate('+x+'px,'+y+'px) rotate('+(o.rot+t*25)+'deg)'});requestAnimationFrame(step)}
requestAnimationFrame(step)}
// Fotokreis: Gericht k zeigen — Foto mit kreisförmiger Blende, Name, Preisschild, Zeile hervorheben
var heroTimer=0;
function feat(sl,k){var imgs=all(sl,'.frame img'),frame=sl.querySelector('.frame');
imgs.forEach(function(im,j){im.classList.remove('prev');if(j!==k&&im.classList.contains('cur')){im.classList.remove('cur');im.classList.add('prev')}});
var im=imgs[k];if(im){im.classList.remove('cur');void im.offsetWidth;im.classList.add('cur');frame.style.background=im.getAttribute('data-bg')||''}
all(sl,'.hi').forEach(function(e,j){e.classList.toggle('cur',j===k)});
all(sl,'.badge b').forEach(function(e,j){e.classList.toggle('cur',j===k)});
all(sl,'.row[data-f]').forEach(function(r){r.classList.toggle('hot',+r.getAttribute('data-f')===k)})}
// Goldene Seite: Foto k zeigen (mit Name) und die Zeile des Gerichts hervorheben, dann im Takt weiter
function gfeat(sl,k){['.gi','.gc'].forEach(function(q){all(sl,q).forEach(function(e,j){e.classList.toggle('on',j===k)})});
all(sl,'.gr[data-p]').forEach(function(r){r.classList.toggle('hot',+r.getAttribute('data-p')===k)})}
function goldRun(sl){clearInterval(heroTimer);var n=all(sl,'.gi').length;if(!n)return;gfeat(sl,0);if(n<2)return;
var k=0,d=Math.max(3,Math.min(sl.classList.contains('gal')?9:6,(+sl.getAttribute('data-s')||20)/n));heroTimer=setInterval(function(){k=(k+1)%n;gfeat(sl,k)},d*1000)}
function heroRun(sl){clearInterval(heroTimer);var n=all(sl,'.frame img').length;if(!n)return;
var secs=+sl.getAttribute('data-s')||20,k=0,d=Math.max(2.5,Math.min(6,secs/n));feat(sl,0);
if(n>1)heroTimer=setInterval(function(){k=(k+1)%n;feat(sl,k)},d*1000)}
// Videos: einmal ganz laden (der Service Worker hebt sie auf), dann aus dem Speicher abspielen
function loadVideo(v){var url=v.getAttribute('data-src');if(!url)return Promise.resolve(false);
if(!window.fetch||!window.URL)return Promise.resolve(v.src=url,true);
return fetch(url,{mode:'cors'}).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){v.src=URL.createObjectURL(b);return true}).catch(function(){v.src=url;return true})}
var cur=-1,timer=0,showing=false,started=false,vids=slides.map(function(s){return s.querySelector('video')}),ready=vids.map(function(v){return !v});
function show(i){showing=true;var s=slides[i];stage.classList.toggle('vid',!!vids[i]);if(!stage.classList.contains('ready'))setTimeout(function(){stage.classList.add('ready')},50);
slides.forEach(function(x,j){if(j===i)return;x.classList.remove('on');setTimeout(function(){if(!x.classList.contains('on'))x.classList.remove('in')},900)});
s.classList.add('on');s.classList.add('in');
vids.forEach(function(v,j){if(v&&j!==i)try{v.pause()}catch(e){}});
if(s.classList.contains('page'))heroRun(s);else if(s.classList.contains('gold'))goldRun(s);else clearInterval(heroTimer);
// Seitenpunkte: vergangene voll, die laufende füllt sich in ihrer Zeit
all(stage,'.dots').forEach(function(d){[].forEach.call(d.children,function(e,j){var b=e.firstChild;b.style.transition='none';b.style.width=(j<i?100:0)+'%';
if(j===i){void b.offsetWidth;b.style.transition='width '+(+s.getAttribute('data-s')||20)+'s linear';b.style.width='100%'}})})}
function next(){clearTimeout(timer);if(!slides.length)return;
for(var t=0;t<slides.length;t++){cur=(cur+1)%slides.length;if(ready[cur])break}
if(!ready[cur])return;
var s=slides[cur],v=vids[cur];show(cur);
if(v){var lim=+s.getAttribute('data-s')||0;v.loop=slides.length===1||!!lim;v.muted=true;try{v.currentTime=0}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){timer=setTimeout(next,5000)});
if(lim&&slides.length>1)timer=setTimeout(next,lim*1000);
v.onended=function(){if(!lim&&slides.length>1)next()};v.onerror=function(){timer=setTimeout(next,2000)}}
else if(slides.length>1)timer=setTimeout(next,(+s.getAttribute('data-s')||20)*1000)}
// Seiten laufen, sobald die Schrift geladen und alles angeordnet ist; ein Video kommt erst dran, wenn es geladen ist
vids.forEach(function(v,j){if(v)loadVideo(v).then(function(){ready[j]=true;if(started&&!showing)next()})});
// Goldene Seite: die ganze Liste in einer Schriftgröße (alles darin in em), so groß wie der Platz erlaubt
function fitGold(sl){var box=sl.querySelector('.gleft'),list=sl.querySelector('.glist');if(!box||!list)return;
var s=1.25;box.style.fontSize=(33*s).toFixed(1)+'px';
var cols=[].slice.call(sl.querySelectorAll('.gcol'));
function over(){if(list.offsetHeight>box.clientHeight)return true;var b=box.getBoundingClientRect().right+1;
return cols.some(function(c){var r=Math.min(c.getBoundingClientRect().right,b)+1;
return [].some.call(c.querySelectorAll('.gh h3,.gn>span,.gnote'),function(e){return e.getBoundingClientRect().right>r})})}
while(s>.5&&over()){s-=.03;box.style.fontSize=(33*s).toFixed(1)+'px'}}
function start(){if(started)return;started=true;slides.forEach(function(sl){if(sl.querySelector('.list'))layout(sl);else if(sl.classList.contains('gold'))fitGold(sl)});next()}
var fonts=document.fonts;if(fonts&&fonts.load)Promise.all([fonts.load('900 40px TVSans'),fonts.load('500 20px TVSans')]).then(start,start);
setTimeout(start,3000);
// Musik im Hintergrund: Titel der Reihe nach, jeder ganz geladen (der Service Worker hebt ihn auf), leise unter den Folien.
// Eigener Gültigkeitsbereich: eine Variable hier (früher M) darf keine der Tafel überschreiben (M = Rand, 21.12.2026).
(function(){
var MU=T.m,au=null,mk=0,mfail=0,mblob='';
function mwait(){['click','keydown','touchstart'].forEach(function(n){document.addEventListener(n,function g(){document.removeEventListener(n,g);if(au&&au.paused)au.play()})})}
function mplay(){fetch(MU.u[mk%MU.u.length],{mode:'cors'}).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){
if(mblob)URL.revokeObjectURL(mblob);mblob=URL.createObjectURL(b);au.src=mblob;mfail=0;var p=au.play();if(p&&p.catch)p.catch(mwait)})
.catch(function(){mfail++;mk++;setTimeout(mplay,mfail<MU.u.length?2000:60000)})}
if(MU&&MU.u&&MU.u.length&&window.fetch&&window.URL){au=new Audio();au.volume=MU.v;au.onended=function(){mk++;mplay()};mplay()}
})();
// Abgleich: neuer Stempel → neu laden; ohne Netz bleibt alles, wie es ist, und ein Punkt unten rechts leuchtet
var off=document.getElementById('off'),born=Date.now();
function check(){var x=new XMLHttpRequest();x.open('GET','/api/tv/'+T.slug);x.timeout=15000;
x.onload=function(){if(x.status!==200){off.classList.add('on');return}off.classList.remove('on');
try{var d=JSON.parse(x.responseText),me=(d.screens||[]).filter(function(s){return s.n===T.n})[0];
if(me&&me.v!==T.stamp||Date.now()-born>864e5)location.reload()}catch(e){}};
x.onerror=x.ontimeout=function(){off.classList.add('on')};x.send()}
setInterval(check,30000);
// Speicher aufräumen: fremde Dateien (Fotos, Videos), die dieser Bildschirm nicht mehr zeigt
setTimeout(function(){if(!window.caches)return;var keep={};
[].forEach.call(document.querySelectorAll('img[src],video[data-src]'),function(e){try{keep[new URL(e.getAttribute('data-src')||e.getAttribute('src'),location.href).href]=1}catch(x){}});
((T.m||{}).u||[]).forEach(function(u){keep[u]=1});
caches.open('tv-v1').then(function(c){return c.keys().then(function(ks){ks.forEach(function(k){if(new URL(k.url).origin!==location.origin&&!keep[k.url])c.delete(k)})})}).catch(function(){})},120000);
if(!T.p&&'serviceWorker' in navigator)navigator.serviceWorker.register('/tv/sw.js',{scope:'/tv/'}).catch(function(){});
})();`;

/** Ganze Seite für einen Bildschirm. */
export function renderTvScreen(r: TvRender): string {
  const screen = r.cfg.screens[r.n - 1];
  const rotate = screen?.rotate ?? 0;
  const [w, h] = stageSize(rotate);
  const pages = new Map(r.cfg.pages.map((p) => [p.id, p]));
  const videos = new Map(r.videos.map((v) => [v.id, v]));
  const offers = new Map(activeOffers(r.cfg.offers, r.today ?? berlinDay()).map((o) => [o.id, o]));
  const sets = new Map((r.cfg.sets ?? []).map((s) => [s.id, s]));
  const logoUrl = r.cfg.logoUrl ?? r.menu?.logoUrl;
  const logo = logoUrl ? `<img src="${esc(logoUrl)}" alt="">` : `<span class="text">${esc(r.menu?.name ?? r.name)}</span>`;
  // Goldene Seiten: Zeichen und voller Name des Lokals nebeneinander („Divan Ocakbaşı", wie auf der Website)
  const goldLogo = `${logoUrl ? `<img src="${esc(logoUrl)}" alt="">` : ''}<span class="text">${esc(r.name)}</span>`;
  const slides = (screen?.items ?? [])
    .map((it, i) => {
      if (it.page) {
        const p = pages.get(it.page);
        // Seite ohne Gerichte (z. B. Rubrik noch leer): fällt aus, bis der Inhaber etwas einträgt
        return p && pageSize(p, r.menu) ? renderPage(p, r.menu, i, it.seconds ?? DEFAULT_SECONDS, p.look === 'gold' ? goldLogo : logo) : '';
      }
      // Folien ohne Daten (abgelaufenes Angebot, keine Bewertungen, keine Place-ID) fallen aus, wie leere Seiten
      const secs = it.seconds ?? DEFAULT_SECONDS;
      if (it.offer) {
        const o = offers.get(it.offer);
        return o ? renderOffer(o, i, secs, logo) : '';
      }
      if (it.set) {
        const s = sets.get(it.set);
        return s ? renderSet(s, i, secs, goldLogo) : '';
      }
      if (it.reviews) return r.reviews ? (it.per ? renderReviewsGold(r.reviews, i, secs, goldLogo, it.per) : renderReviews(r.reviews, i, secs, logo)) : '';
      if (it.qr) {
        if (it.insta) return renderQrGold(r.cfg.google?.placeId, r.cfg.instagram, i, secs, goldLogo);
        return r.cfg.google ? renderQr(r.cfg.google.placeId, i, secs, logo) : '';
      }
      const v = it.video ? videos.get(it.video) : undefined;
      const url = v && httpsUrl(v.url);
      if (!url) return '';
      if (isAudio(url)) return '';
      if (isImage(url)) return `<section class="slide media" data-i="${i}" data-s="${it.seconds ?? DEFAULT_SECONDS}"><img class="full" src="${esc(url)}" alt=""></section>`;
      return `<section class="slide video" data-i="${i}"${it.seconds ? ` data-s="${it.seconds}"` : ''}><video muted playsinline preload="auto" data-src="${esc(url)}"></video></section>`;
    })
    .filter(Boolean)
    .join('\n');
  const music = musicOf(r.cfg, r.videos);
  // Musik: nicht in der Vorschau (der Admin soll nicht beschallt werden)
  const data = JSON.stringify({ slug: r.slug, n: r.n, stamp: r.stamp, rotate, w, h, p: r.preview ? 1 : 0, ...(music && !r.preview ? { m: { u: music.urls, v: music.volume / 100 } } : {}) }).replace(/</g, '\\u003c');
  const empty = slides ? '' : `<section class="slide page dark on"><div class="bg"></div><p class="empty" style="position:absolute;left:60px;top:300px">Für diesen Bildschirm ist noch nichts eingestellt.</p></section>`;
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(r.name)} · ${esc(screen?.name ?? `Bildschirm ${r.n}`)}</title><style>${CSS}</style></head>
<body><div id="stage"${h > w ? ' class="tall"' : ''}>${slides}${empty}</div><div id="off"></div>
<script type="application/json" id="tv-data">${data}</script>
<script>${SCRIPT}</script></body></html>`;
}
