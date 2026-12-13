import { createHash } from 'node:crypto';
import { esc, httpsUrl } from './cards';
import { type MenuData, type MenuItem, priceText } from './menus';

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
}

/** Ein Eintrag der Wiedergabeliste: entweder eine Seite (für `seconds`) oder ein Video (bis zum Ende). */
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
      out.push({ video });
    }
  }
  return out;
}

/**
 * Stempel eines Bildschirms: ändert sich, sobald sich etwas ändert, das er zeigt — seine Liste, eine
 * seiner Seiten, die Karte (nur wenn er Seiten zeigt), ein Video oder der Stand der Website (`build`,
 * damit eine neue Gestaltung nach dem Deploy auf allen Fernsehern ankommt).
 */
export function screenStamp(cfg: TvConfig, index: number, menuStamp: string, videos: readonly TvVideo[], build: string): string {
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
    build,
  };
  return createHash('sha256').update(JSON.stringify(basis)).digest('hex').slice(0, 16);
}

/** Bildschirme für die Auswahl in der App und für den Abgleich: Nummer ab 1, Name, Stempel. */
export function screenList(cfg: TvConfig, menuStamp: string, videos: readonly TvVideo[], build: string) {
  return cfg.screens.map((s, i) => ({ n: i + 1, name: s.name, v: screenStamp(cfg, i, menuStamp, videos, build) }));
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

/** Grünes Siegel mit Blatt (eigenes Zeichen, nicht das geschützte V-Label). */
const SEAL_SVG = (dark: boolean) =>
  `<svg class="seal" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${dark ? '#1f8a36' : '#7ad36b'}" stroke="#fff" stroke-width="2"/><path d="M12 27c1-9 7-14 17-15-1 10-6 16-15 16-1 0-2-.4-2-1zm2-1c3-4 6-7 10-9" fill="${dark ? '#fff' : '#10361b'}" stroke="${dark ? '#1f8a36' : '#7ad36b'}" stroke-width="1.4"/></svg>`;

function dietMark(it: MenuItem, all: boolean): string {
  if (all || !it.diet) return '';
  return `<span class="dm ${it.diet}">${SEAL_SVG(it.diet === 'vegan')}<b>${it.diet === 'vegan' ? 'vegan' : 'vegetarisch'}</b></span>`;
}

function renderPage(page: TvPage, menu: MenuData | null, rotate: TvRotation, idx: number): string {
  const cats = menu?.categories ?? [];
  const cols = page.cols
    .map((col) => {
      const boxes = col
        .map((ci) => cats[ci])
        .filter((c) => !!c)
        .map((c) => {
          // Ist die ganze Rubrik vegan oder vegetarisch, steht das Zeichen einmal an der Überschrift
          const first = c.items[0]?.diet;
          const all = !!first && c.items.every((it) => it.diet === first);
          const head = `<div class="head"><h2>${esc(c.title)}</h2>${all ? `<span class="dm big ${first}">${SEAL_SVG(first === 'vegan')}<b>${first === 'vegan' ? 'vegan' : 'vegetarisch'}</b></span>` : ''}</div>`;
          const note = c.note ? `<div class="note">${esc(c.note)}</div>` : '';
          const rows = c.items
            .map(
              (it) =>
                `<div class="row"><span class="n">${it.num ? `<i class="num">${esc(it.num)}</i>` : ''}${esc(it.name)}${it.marks ? `<span class="c">${esc(it.marks)}</span>` : ''}${dietMark(it, all)}${it.desc ? `<small>${esc(it.desc)}</small>` : ''}</span><span class="p">${esc(price(it))}</span></div>`,
            )
            .join('');
          return `<div class="cat">${head}${note}${rows}</div>`;
        })
        .join('');
      return `<div class="col"><div class="fit">${boxes}</div></div>`;
    })
    .join('');
  const photos = (page.photos ?? []).map((u) => `<div class="ph"><img src="${esc(u)}" alt="" decoding="async"></div>`).join('');
  const tall = rotate === 90 || rotate === 270;
  return `<section class="slide page ${page.look}${tall ? ' tall' : ''}${photos ? ' with-photos' : ''}" data-i="${idx}">
<div class="bg"></div>${page.look === 'green' ? '<div class="leaves"></div><div class="panel"></div>' : '<div class="glow"></div>'}
<div class="list">${cols || '<p class="empty">Diese Seite hat noch keine Rubriken.</p>'}</div>
${photos ? `<div class="photos">${photos}</div>` : ''}
</section>`;
}

const CSS = `*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;overflow:hidden;background:#000;cursor:none}
body{color:#fff;font-family:Montserrat,"Segoe UI",Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased}
#stage{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;background:#2c2f33}
.slide{position:absolute;inset:0;opacity:0;pointer-events:none}
.ready .slide{transition:opacity .7s ease}
.slide.on{opacity:1}
.slide video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.bg{position:absolute;inset:0}
.dark .bg{background:${'url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27600%27%20height%3D%27600%27%3E%3Cfilter%20id%3D%27a%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%27.9%27%20numOctaves%3D%273%27%20seed%3D%274%27%20stitchTiles%3D%27stitch%27/%3E%3CfeColorMatrix%20values%3D%270%200%200%200%201%20%200%200%200%200%201%20%200%200%200%200%201%20%200%200%200%20.55%20-.2%27/%3E%3C/filter%3E%3Cfilter%20id%3D%27b%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%27.012%20.02%27%20numOctaves%3D%273%27%20seed%3D%279%27%20stitchTiles%3D%27stitch%27/%3E%3CfeColorMatrix%20values%3D%270%200%200%200%200%20%200%200%200%200%200%20%200%200%200%200%200%20%200%200%200%20.9%20-.3%27/%3E%3C/filter%3E%3Crect%20width%3D%27600%27%20height%3D%27600%27%20filter%3D%27url%28%23b%29%27%20opacity%3D%27.5%27/%3E%3Crect%20width%3D%27600%27%20height%3D%27600%27%20filter%3D%27url%28%23a%29%27%20opacity%3D%27.22%27/%3E%3C/svg%3E")'} 0 0/600px 600px,radial-gradient(1500px 1100px at 30% 0,#4b4f54,#3a3e42 55%,#2c2f33)}
.dark .glow{position:absolute;right:-300px;top:120px;width:1300px;height:1100px;background:radial-gradient(closest-side,rgba(255,165,0,.15),transparent)}
.green .bg{background:linear-gradient(100deg,rgba(255,255,255,.92),rgba(238,250,233,.78) 55%,rgba(150,214,138,.55)),url(/tv/assets/gruen.jpg) center/cover}
.green .panel{position:absolute;left:24px;right:24px;border-radius:34px;background:rgba(255,255,255,.82);box-shadow:0 24px 60px rgba(16,70,32,.28),inset 0 0 0 2px #fff}
.leaves{position:absolute;inset:0;overflow:hidden}
.leaf{position:absolute;left:0;top:0;background:center/contain no-repeat;filter:drop-shadow(0 6px 8px rgba(16,70,32,.3));will-change:transform}
#logo{position:absolute;z-index:5;filter:drop-shadow(0 6px 16px rgba(0,0,0,.7));transition:opacity .7s}
.vid #logo{opacity:0}
img#logo{max-width:360px;object-fit:contain}
#logo.text{font:900 64px/1 Georgia,"Times New Roman",serif;letter-spacing:.18em;color:#ffc63d;text-transform:uppercase;transition:color .7s}
.g #logo.text{color:#14532d;filter:none}
.list{position:absolute;display:flex;gap:34px}
.col{flex:1;min-width:0;position:relative}
.fit{transform-origin:0 0}
.cat{margin-bottom:24px}
.head{display:flex;flex-wrap:wrap;align-items:center;column-gap:14px}
h2{display:inline-block;font-size:42px;font-weight:900;text-transform:uppercase;letter-spacing:.08em;padding:12px 46px 16px 30px;margin:0 0 4px -14px;background-repeat:no-repeat;background-size:100% 100%;color:#17110a;white-space:nowrap}
.green h2{color:#0b1d10}
.note{font-size:20px;color:#e2d4ce;margin:0 0 6px;line-height:1.3}
.green .note{color:#2c6e3c;font-weight:600}
.row{display:flex;align-items:baseline;gap:14px;padding:8px 14px;border-bottom:1px solid rgba(255,255,255,.1);font-size:32px;font-weight:700;line-height:1.18}
.green .row{color:#10261a;font-weight:800;border-bottom-color:rgba(20,90,40,.14)}
.row .n{flex:1;min-width:0;font-size:1.06em}
.row small{display:block;font-size:20px;font-weight:500;color:#cdbfb9;margin-top:2px}
.green .row small{color:#2b8a3e;font-weight:600}
.row .p{font-weight:900;color:#ffc63d;white-space:nowrap;font-variant-numeric:tabular-nums}
.green .row .p{color:#d9480f}
.num{font-style:normal;display:inline-block;min-width:1.6em;color:#ffc63d;font-weight:900;margin-right:8px}
.green .num{color:#1f7a32}
.c{font-size:.42em;font-weight:700;color:#ffd98a;margin-left:6px;vertical-align:.9em}
.green .c{color:#2f9e44}
.dm{display:inline-flex;align-items:center;gap:6px;margin-left:10px;vertical-align:.12em;font-size:15px;font-weight:900;text-transform:uppercase;letter-spacing:.05em;color:#b5f5bc;white-space:nowrap}
.green .dm{color:#16702c}
.dm .seal{width:30px;height:30px}
.dm.big{font-size:20px;margin:0 0 6px}
.dm.big .seal{width:52px;height:52px}
.photos{position:absolute;display:flex;justify-content:space-around;align-items:center}
.ph{border-radius:50%;overflow:hidden;border:4px solid #fff;box-shadow:0 0 0 5px #ffb000,0 26px 60px rgba(0,0,0,.6);background:#1d1d20;flex:none}
.green .ph{box-shadow:0 0 0 5px #2fb344,0 26px 60px rgba(10,60,25,.4)}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.empty{font-size:36px;opacity:.6;padding:40px}
#off{position:absolute;right:14px;bottom:10px;z-index:9;width:16px;height:16px;border-radius:50%;background:#d9480f;opacity:0;transition:opacity .4s}
#off.on{opacity:.9}`;

/**
 * Skript der Tafel. Eingaben: `window.TV` (Bühne, Liste, Stempel) aus dem JSON im Dokument.
 * Aufgaben: Bühne einpassen und drehen, Listen so groß wie möglich setzen, Pinselstriche und Blätter
 * zeichnen, die Wiedergabeliste abspielen, Videos über den Service Worker zwischenspeichern und
 * alle 30 s den Stempel abfragen — bei Änderung neu laden.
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
var tall=H>W,M=40,logo=document.getElementById('logo'),LOGO_H=tall?190:150;
if(logo){if(logo.tagName==='IMG'){logo.style.height=LOGO_H+'px'}
if(tall){logo.style.left='50%';logo.style.top='34px';logo.style.transform='translateX(-50%)'}else{logo.style.right='40px';logo.style.top='26px'}}
var seed=T.n*10+1;
function brush(color,s){s=s*7919+17;function r(){return(s=(s*9301+49297)%233280)/233280}
var w=600,h=120,p=[],x,y,i,m='';for(x=26;x<=w-30;x+=18)p.push([x,15+r()*8+Math.sin(x/90+s)*3]);
for(y=18;y<=h-16;y+=7)p.push([w-30+r()*26-(y%14?12:0),y]);for(x=w-30;x>=26;x-=18)p.push([x,h-13-r()*8+Math.sin(x/70+s)*3]);
for(y=h-16;y>=18;y-=7)p.push([24-r()*20+(y%14?9:0),y]);
m='<path d="M'+p.map(function(q){return q[0].toFixed(1)+' '+q[1].toFixed(1)}).join('L')+'Z"/>';
for(i=0;i<16;i++){var yy=16+r()*(h-32),hh=1.5+r()*4,x0=2+r()*70,x1=w-60+r()*58;m+='<rect x="'+x0.toFixed(1)+'" y="'+yy.toFixed(1)+'" width="'+(x1-x0).toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="'+(hh/2).toFixed(1)+'" opacity="'+(.5+r()*.5).toFixed(2)+'"/>'}
for(i=0;i<10;i++){var y2=22+r()*(h-44),h2=2+r()*6,x2=40+r()*140,w2=Math.min(180+r()*320,w-70-x2);m+='<rect x="'+x2.toFixed(1)+'" y="'+y2.toFixed(1)+'" width="'+w2.toFixed(1)+'" height="'+h2.toFixed(1)+'" rx="'+(h2/2).toFixed(1)+'" fill="'+(r()<.6?'#fff':'#000')+'" opacity="'+(.06+r()*.12).toFixed(2)+'"/>'}
var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><filter id="f" x="-5%" y="-25%" width="110%" height="150%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.55" numOctaves="2" seed="'+(s%1000)+'"/><feDisplacementMap in="SourceGraphic" scale="10"/></filter><g filter="url(#f)" fill="'+color+'">'+m+'</g></svg>';
return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'}
var slides=[].slice.call(stage.querySelectorAll('.slide'));
slides.forEach(function(sl){if(!sl.classList.contains('page'))return;
var green=sl.classList.contains('green'),ph=sl.querySelector('.photos'),list=sl.querySelector('.list'),panel=sl.querySelector('.panel');
var top=tall?34+LOGO_H+30:40,bottom=H-40,right=W-M,left=M;
if(ph){var n=ph.children.length;
if(tall){var d=Math.min(330,(W-2*M-(n-1)*40)/Math.max(n,1));ph.style.left=M+'px';ph.style.width=(W-2*M)+'px';ph.style.height=(d+40)+'px';ph.style.top=(H-M-d-40)+'px';bottom=H-M-d-70;
[].forEach.call(ph.children,function(c){c.style.width=c.style.height=d+'px'})}
else{var dw=Math.min(560,(H-260-(n-1)*30)/Math.max(n,1));ph.style.flexDirection='column';ph.style.right=M+'px';ph.style.width=(dw+40)+'px';ph.style.top='210px';ph.style.height=(H-250)+'px';right=W-M-dw-90;
[].forEach.call(ph.children,function(c){c.style.width=c.style.height=dw+'px'})}}
else if(!tall&&logo){right=W-M-400}
if(green&&panel){panel.style.top=(top-20)+'px';panel.style.height=(bottom-top+40)+'px';if(!tall){panel.style.right=(W-right-20)+'px'}}
list.style.left=left+'px';list.style.top=top+'px';list.style.width=(right-left)+'px';list.style.height=(bottom-top)+'px';
[].forEach.call(sl.querySelectorAll('h2'),function(h){h.style.backgroundImage=brush(green?'#3dcc3d':'#ffb300',seed++)});
var fits=[].slice.call(sl.querySelectorAll('.fit')),heads=[].slice.call(sl.querySelectorAll('h2')),LH=bottom-top;
function size(k){fits.forEach(function(f){f.style.width=100/k+'%';f.style.transform='scale('+k+')'});heads.forEach(function(h){h.style.fontSize=''});
var r=1;heads.forEach(function(h){var cs=getComputedStyle(h),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),avail=h.closest('.fit').clientWidth+14-pad,need=h.offsetWidth-pad;if(need>0)r=Math.min(r,avail/need)});
if(r<1)heads.forEach(function(h){h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*r*.98+'px'})}
// Ein langes Wort im Namen („Grillgemüse") darf nicht unter den Preis laufen: auch das zählt als zu groß
var names=[].slice.call(sl.querySelectorAll('.row .n'));
function over(){return fits.some(function(f){return f.scrollHeight*k>LH||f.scrollWidth>f.clientWidth+1})||names.some(function(n){return n.scrollWidth>n.clientWidth+1})}
var k=1.8;size(k);while(k>.45&&over()){k-=.02;size(k)}
var free=LH-Math.max.apply(null,fits.map(function(f){return f.scrollHeight*k}).concat([0]));if(free>0)list.style.top=(top+Math.round(free*.35))+'px';
if(green)leaves(sl.querySelector('.leaves'))});
function leaves(box){var V=['petersilie-1','tomate-1','gurke-1','petersilie-2','tomate-3','gurke-2'],a=[],i;
for(i=0;i<16;i++){var e=document.createElement('div'),s=60+((i*37)%50);e.className='leaf';e.style.width=e.style.height=s+'px';e.style.backgroundImage='url(/tv/assets/veg/'+V[i%V.length]+'.png)';box.appendChild(e);
a.push({e:e,x:((i*173)%W),sp:.35+((i*29)%40)/100,ph:(i*0.61)%1,rot:(i*47)%360})}
function step(t){t/=1000;a.forEach(function(o){var y=((t*o.sp*60/H+o.ph)%1)*(H+200)-100,x=o.x+Math.sin(t*.6+o.ph*6)*40;o.e.style.transform='translate('+x+'px,'+y+'px) rotate('+(o.rot+t*25)+'deg)'});requestAnimationFrame(step)}
requestAnimationFrame(step)}
// Videos: einmal ganz laden (der Service Worker hebt sie auf), dann aus dem Speicher abspielen
function loadVideo(v){var url=v.getAttribute('data-src');if(!url)return Promise.resolve(false);
if(!window.fetch||!window.URL)return Promise.resolve(v.src=url,true);
return fetch(url,{mode:'cors'}).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){v.src=URL.createObjectURL(b);return true}).catch(function(){v.src=url;return true})}
var cur=-1,timer=0,showing=false,vids=slides.map(function(s){return s.querySelector('video')}),ready=vids.map(function(v){return !v});
// Seiten laufen sofort; ein Video kommt erst dran, wenn es geladen ist
vids.forEach(function(v,j){if(v)loadVideo(v).then(function(){ready[j]=true;if(!showing)next()})});
function show(i){showing=true;stage.classList.toggle('vid',!!vids[i]);stage.classList.toggle('g',slides[i].classList.contains('green'));if(!stage.classList.contains('ready'))setTimeout(function(){stage.classList.add('ready')},50);slides.forEach(function(s,j){s.classList.toggle('on',j===i)});
vids.forEach(function(v,j){if(v&&j!==i)try{v.pause()}catch(e){}})}
function next(){clearTimeout(timer);if(!slides.length)return;
for(var t=0;t<slides.length;t++){cur=(cur+1)%slides.length;if(ready[cur])break}
if(!ready[cur])return;
var s=slides[cur],v=vids[cur];show(cur);
if(v){v.loop=slides.length===1;v.muted=true;try{v.currentTime=0}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){timer=setTimeout(next,5000)});
v.onended=function(){if(slides.length>1)next()};v.onerror=function(){timer=setTimeout(next,2000)}}
else if(slides.length>1)timer=setTimeout(next,(+s.getAttribute('data-s')||20)*1000)}
next();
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
  const slides = (screen?.items ?? [])
    .map((it, i) => {
      if (it.page) {
        const p = pages.get(it.page);
        return p ? renderPage(p, r.menu, rotate, i).replace('<section ', `<section data-s="${it.seconds ?? DEFAULT_SECONDS}" `) : '';
      }
      const v = it.video ? videos.get(it.video) : undefined;
      const url = v && httpsUrl(v.url);
      return url ? `<section class="slide video" data-i="${i}"><video muted playsinline preload="auto" data-src="${esc(url)}"></video></section>` : '';
    })
    .filter(Boolean)
    .join('\n');
  const logoUrl = r.cfg.logoUrl ?? r.menu?.logoUrl;
  const logo = logoUrl ? `<img id="logo" src="${esc(logoUrl)}" alt="">` : `<div id="logo" class="text">${esc(r.menu?.name ?? r.name)}</div>`;
  const data = JSON.stringify({ slug: r.slug, n: r.n, stamp: r.stamp, rotate, w, h, p: r.preview ? 1 : 0 }).replace(/</g, '\\u003c');
  const empty = slides ? '' : `<section class="slide page dark on"><div class="bg"></div><p class="empty" style="position:absolute;left:60px;top:300px">Für diesen Bildschirm ist noch nichts eingestellt.</p></section>`;
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(r.name)} · ${esc(screen?.name ?? `Bildschirm ${r.n}`)}</title><style>${CSS}</style></head>
<body><div id="stage">${slides}${empty}${logo}</div><div id="off"></div>
<script type="application/json" id="tv-data">${data}</script>
<script>${SCRIPT}</script></body></html>`;
}
