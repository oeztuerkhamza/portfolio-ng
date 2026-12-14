import { createHash } from 'node:crypto';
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

/** „dark": Anthrazit mit gelbem Pinselstrich; „green": weiß-grün mit fallenden Blättern (vegan/vegetarisch). */
export const TV_LOOKS = ['dark', 'green'] as const;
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
}

/**
 * Ein Eintrag der Wiedergabeliste: eine Seite (für `seconds`) oder eine hochgeladene Datei (`video`):
 * ein Foto steht `seconds` lang (sonst DEFAULT_SECONDS), ein Video läuft bis zum Ende oder, mit `seconds`,
 * genau so lange (kürzere Videos laufen dafür in Schleife).
 */
export interface TvItem {
  page?: string;
  video?: string;
  seconds?: number;
}

export interface TvScreen {
  name: string;
  /** Wie der Fernseher hängt: 90 oder 270 = hochkant; die Seite dreht sich selbst, Android TV kann es nicht. */
  rotate: TvRotation;
  items: TvItem[];
}

export interface TvConfig {
  logoUrl?: string;
  pages: TvPage[];
  screens: TvScreen[];
}

/** Hochgeladenes Foto statt Video? (gleiche Liste tv_videos, erkannt an der Endung) */
export function isImage(url: string): boolean {
  return /\.(jpe?g|png|webp)(\?|#|$)/i.test(url);
}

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
      look: o['look'] === 'green' ? 'green' : 'dark',
      cols,
      ...(photos.length ? { photos } : {}),
      ...(o['legend'] === true ? { legend: true } : {}),
    });
  }

  const screens: TvScreen[] = [];
  for (const s of arr(d['screens']).slice(0, MAX_SCREENS)) {
    const o = obj(s);
    const rotate = (TV_ROTATIONS as readonly number[]).includes(Number(o['rotate'])) ? (Number(o['rotate']) as TvRotation) : 0;
    screens.push({
      name: text(o['name'], 60) ?? `Bildschirm ${screens.length + 1}`,
      rotate,
      items: playlist(o['items'], ids, known.videos),
    });
  }

  const logoUrl = httpsUrl(d['logoUrl']);
  return { ...(logoUrl ? { logoUrl } : {}), pages, screens };
}

/** Wiedergabeliste prüfen: Seiten müssen es geben, Videos (wenn bekannt) ebenso; Sekunden in Grenzen. */
export function playlist(input: unknown, pages: ReadonlySet<string>, videos?: ReadonlySet<string>): TvItem[] {
  const out: TvItem[] = [];
  for (const i of arr(input).slice(0, MAX_PLAYLIST)) {
    const o = obj(i);
    const page = String(o['page'] ?? '').trim().toLowerCase();
    const video = String(o['video'] ?? '').trim().toLowerCase();
    if (page && pages.has(page)) {
      const n = Math.round(Number(o['seconds']));
      out.push({ page, seconds: Number.isFinite(n) && n > 0 ? Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, n)) : DEFAULT_SECONDS });
    } else if (video && UUID.test(video) && (!videos || videos.has(video))) {
      const n = Math.round(Number(o['seconds']));
      out.push(Number.isFinite(n) && n > 0 ? { video, seconds: Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, n)) } : { video });
    }
  }
  return out;
}

/**
 * Stempel eines Bildschirms: ändert sich, sobald sich etwas ändert, das er zeigt — seine Liste, eine
 * seiner Seiten, die Karte (nur wenn er Seiten zeigt) oder ein Video. Ein Deploy allein ändert ihn nicht,
 * sonst lädt jeder Fernseher nach jedem Deploy neu; eine neue Gestaltung kommt spätestens mit dem
 * täglichen Neuladen der Seite an.
 */
export function screenStamp(cfg: TvConfig, index: number, menuStamp: string, videos: readonly TvVideo[]): string {
  const screen = cfg.screens[index];
  if (!screen) return 'none';
  const pageIds = new Set(screen.items.map((i) => i.page).filter(Boolean));
  const videoIds = new Set(screen.items.map((i) => i.video).filter(Boolean));
  const basis = {
    screen,
    pages: cfg.pages.filter((p) => pageIds.has(p.id)),
    videos: videos.filter((v) => videoIds.has(v.id)).map((v) => v.url),
    menu: pageIds.size ? menuStamp : '',
    logo: cfg.logoUrl ?? '',
  };
  return createHash('sha256').update(JSON.stringify(basis)).digest('hex').slice(0, 16);
}

/** Bildschirme für die Auswahl in der App und für den Abgleich: Nummer ab 1, Name, Stempel. */
export function screenList(cfg: TvConfig, menuStamp: string, videos: readonly TvVideo[]) {
  return cfg.screens.map((s, i) => ({ n: i + 1, name: s.name, v: screenStamp(cfg, i, menuStamp, videos) }));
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

function renderPage(page: TvPage, menu: MenuData | null, idx: number, seconds: number, logo: string): string {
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
.legend{position:absolute;z-index:1;font-size:15px;line-height:1.35;color:#cfc4bf;padding-top:10px;border-top:3px solid #ffb000}
.legend p+p{margin-top:2px}
.legend b{color:#fff;font-weight:900;text-transform:uppercase;letter-spacing:.06em;margin-right:6px}
.green .legend{color:#2c5a38;border-top-color:#2fb344}
.green .legend b{color:#10361b}
.empty{font-size:50px;opacity:.6;padding:40px}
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
if(s.classList.contains('page'))heroRun(s);else clearInterval(heroTimer);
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
function start(){if(started)return;started=true;slides.forEach(function(sl){if(sl.querySelector('.list'))layout(sl)});next()}
var fonts=document.fonts;if(fonts&&fonts.load)Promise.all([fonts.load('900 40px TVSans'),fonts.load('500 20px TVSans')]).then(start,start);
setTimeout(start,3000);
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
  const logoUrl = r.cfg.logoUrl ?? r.menu?.logoUrl;
  const logo = logoUrl ? `<img src="${esc(logoUrl)}" alt="">` : `<span class="text">${esc(r.menu?.name ?? r.name)}</span>`;
  const slides = (screen?.items ?? [])
    .map((it, i) => {
      if (it.page) {
        const p = pages.get(it.page);
        // Seite ohne Gerichte (z. B. Rubrik noch leer): fällt aus, bis der Inhaber etwas einträgt
        return p && pageSize(p, r.menu) ? renderPage(p, r.menu, i, it.seconds ?? DEFAULT_SECONDS, logo) : '';
      }
      const v = it.video ? videos.get(it.video) : undefined;
      const url = v && httpsUrl(v.url);
      if (!url) return '';
      if (isImage(url)) return `<section class="slide media" data-i="${i}" data-s="${it.seconds ?? DEFAULT_SECONDS}"><img class="full" src="${esc(url)}" alt=""></section>`;
      return `<section class="slide video" data-i="${i}"${it.seconds ? ` data-s="${it.seconds}"` : ''}><video muted playsinline preload="auto" data-src="${esc(url)}"></video></section>`;
    })
    .filter(Boolean)
    .join('\n');
  const data = JSON.stringify({ slug: r.slug, n: r.n, stamp: r.stamp, rotate, w, h, p: r.preview ? 1 : 0 }).replace(/</g, '\\u003c');
  const empty = slides ? '' : `<section class="slide page dark on"><div class="bg"></div><p class="empty" style="position:absolute;left:60px;top:300px">Für diesen Bildschirm ist noch nichts eingestellt.</p></section>`;
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(r.name)} · ${esc(screen?.name ?? `Bildschirm ${r.n}`)}</title><style>${CSS}</style></head>
<body><div id="stage">${slides}${empty}</div><div id="off"></div>
<script type="application/json" id="tv-data">${data}</script>
<script>${SCRIPT}</script></body></html>`;
}
