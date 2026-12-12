// Rendert die 4 Menütafeln als MP4 (1920x1080, 30 fps, nahtlose 48-s-Schleife).
//   node render.mjs            alle vier Videos
//   node render.mjs stills     nur Standbilder zur Kontrolle
//   node render.mjs 2 3        nur diese Bildschirme
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = fileURLToPath(new URL('.', import.meta.url));
const migrations = join(dir, '../supabase/migrations');
const menu = JSON.parse(readFileSync(join(migrations, '20261209120000_freiburger_kebap_menu.sql'), 'utf8').split('$menu$')[1]);

// Fotos wie in der Migration 20261210140000 (Rubrik, Gericht, Datei); alle anderen Gerichte ohne Bild.
// Nur Dateien, die noch unter public/ liegen (Philadelphia ist seit 20261210160000 im Archiv).
for (const c of menu.categories) for (const it of c.items) delete it.img;
const fotos = readFileSync(join(migrations, '20261210140000_freiburger_kebap_fotos.sql'), 'utf8');
let count = 0;
for (const [, ci, ii, f] of fotos.matchAll(/\((\d+), (\d+), '([\w-]+)'\)/g)) {
  if (!existsSync(join(dir, `../public/menu/freiburger-kebap/fotos/${f}.jpg`))) continue;
  menu.categories[ci].items[ii].img = `https://breisgau-digital.de/menu/freiburger-kebap/fotos/${f}.jpg?v=1`;
  count++;
}

// Allergene und Zusatzstoffe wie in der Migration 20261210170000 ergänzt (nur wenn Rubrik, Nummer und Name passen)
const fix = readFileSync(join(migrations, '20261210170000_freiburger_kebap_allergene_ergaenzt.sql'), 'utf8');
let fixed = 0;
for (const [, ci, ii, name, a, z] of fix.matchAll(/\((\d+), (\d+), '([^']+)', '(\[[^\]]*\])'::jsonb, (?:'(\[[^\]]*\])'::jsonb|null)\)/g)) {
  const it = menu.categories[ci]?.items[ii];
  if (it?.name !== name) continue;
  it.allergens = JSON.parse(a);
  if (z) it.additives = JSON.parse(z);
  fixed++;
}

// Preise wie in der Migration 20261210200000: seit 10.12.2026 stehen dieselben Preise in der QR-Karte
// (Rubrik, Nummer, Name und alter Preis müssen passen, sonst bricht das Rendern ab)
const PIZZA = 10;
const preise = readFileSync(join(migrations, '20261210200000_freiburger_kebap_preise_wie_tv.sql'), 'utf8');
let priced = 0;
for (const [, ci, ii, name, alt, neu] of preise.matchAll(/\((\d+), (\d+), '((?:[^']|'')+)', '([\d,]+)', '([\d,]+)'\)/g)) {
  const it = menu.categories[ci]?.items[ii];
  if (it?.name !== name.replace(/''/g, "'") || it.price !== alt) throw new Error(`Preis ${ci}/${ii} ${name}: Karte hat ${it?.name} ${it?.price}`);
  it.price = neu;
  priced++;
}

// Arabische Gerichte: Schawarma gibt es mit Hähnchen oder Steak, nicht mit Kalb.
const set = (ci, ii, name, change) => {
  const it = menu.categories[ci].items[ii];
  if (it?.name !== name) throw new Error(`Rubrik ${ci}, Gericht ${ii} heißt nicht ${name}`);
  Object.assign(it, change);
};
set(4, 1, 'Schawarma-Kalb-Wrap', { name: 'Schawarma Steak-Wrap' });
set(4, 3, 'Schawarma-Kalb-Teller', { name: 'Schawarma Steak-Teller' });

// Die folgenden Änderungen stehen seit der Migration 20261210210000 auch in der QR-Karte; hier werden sie auf den
// Stand von 20261209120000 angewandt, aus dem die Bildschirme gebaut werden.
// Döner mit Sucuk gibt es nicht: die drei Sucuk-Varianten (normal, Spezial, Pomm) fallen weg.
// Erst hier, weil Fotos und Allergene oben über die Nummern der Gerichte zugeordnet werden.
const doener = menu.categories[0];
const sucuk = doener.items.filter((it) => / · Sucuk$/.test(it.name));
if (sucuk.length !== 3) throw new Error(`Döner Sucuk: ${sucuk.length} statt 3 Gerichte gefunden`);
doener.items = doener.items.filter((it) => !sucuk.includes(it));

// Köfte Vegan Teller gibt es nicht mehr (Wunsch vom 10.12.2026)
const vTeller = menu.categories[18];
if (!vTeller.items.some((it) => it.name === 'Köfte Vegan Teller')) throw new Error('Köfte Vegan Teller nicht gefunden');
vTeller.items = vTeller.items.filter((it) => it.name !== 'Köfte Vegan Teller');

// Fleisch gibt es als Hähnchen oder Steak: „Kalb" heißt überall „Steak"
for (const c of menu.categories) for (const it of c.items) {
  it.name = it.name.replace(/\bKalb\b/g, 'Steak');
  if (it.desc) it.desc = it.desc.replace(/\bKalbfleisch\b/g, 'Steakfleisch');
}

// Zuschläge: Extra Fleisch 2,50 €; bei der Pizza Fleisch oder Fisch 2,50 €, vegetarische Zutat 1,50 €.
// Die Pizza-Zuschläge stehen nicht mehr im Hinweis oben, sondern unten auf dem Bildschirm (extras).
const swap = (c, from, to) => {
  if (!c.note?.includes(from)) throw new Error(`Hinweis „${c.title}" enthält nicht: ${from}`);
  c.note = c.note.replace(from, to).trim();
};
for (const c of menu.categories) {
  if (c.note?.includes('Extra Fleisch +2,00 €')) swap(c, 'Extra Fleisch +2,00 €', 'Extra Fleisch +2,50 €');
  if (c.note?.includes('Extra Schawarma-Fleisch +2,00 €')) swap(c, 'Extra Schawarma-Fleisch +2,00 €', 'Extra Schawarma-Fleisch +2,50 €');
}
const pizza = menu.categories[PIZZA];
swap(pizza, 'Jede weitere Zutat (Fleisch und Fisch) 2,00 € Jede weitere Zutat (Gemüse) 1,00 €', '');
pizza.extras = [['Extra Fleisch oder Fisch', '2,50'], ['Extra vegetarische Zutat', '1,50']];

// Ohne Zeichen „vegetarisch" (Wunsch vom 10.12.2026)
for (const name of ['Gorgonzola', 'Love', 'Formaggi', 'Mozzarella', 'Crème Fraîche']) {
  const it = pizza.items.find((x) => x.name === name);
  if (!it) throw new Error(`Pizza ${name} nicht gefunden`);
  delete it.diet;
}

// Änderungen vom 11.12.2026 wie in der Migration 20261211110000: Hinweise, Preise, entfernte Gerichte, neue Reihenfolge
const m11 = readFileSync(join(migrations, '20261211110000_freiburger_kebap_bildschirme_1_bis_3.sql'), 'utf8');
const cats = menu.categories;
if (cats[2].items[9]?.name !== 'Vegan Köfte Box' || cats[16].items[5]?.name !== 'Vegane Köfte' || cats[5].items[3]?.name !== 'Reis oder Bulgur') throw new Error('Karte hat nicht den Stand vor 20261211110000');
for (const [, path, value] of m11.matchAll(/jsonb_set\(cats, '\{([\w,]+)\}', '("[^']*")'\)/g)) {
  const keys = path.split(','), last = keys.pop();
  keys.reduce((o, k) => o[k], cats)[last] = JSON.parse(value);
}
cats[13].items.forEach((it, i) => (it.price = i <= 4 ? '14,00' : '15,00'));
cats[14].items.forEach((it, i) => (it.price = i <= 4 ? '12,50' : '13,50'));
for (const it of cats[15].items) it.price = '11,00';
cats[2].items.splice(9, 1);
cats[16].items.splice(5, 1);
menu.categories = [...Array(15).keys(), 16, 18, 17, 15, 19].map((i) => cats[i]);

// TV-Fotos wie in den Migrationen ab 20261211120000 (Nummern gelten nach der Umsortierung): Listen mit (Rubrik, Gericht, Datei)
// und einzelne Aktualisierungen von {categories,Rubrik,items,Gericht,img}
const FOTO_URL = 'https://breisgau-digital.de/menu/freiburger-kebap/fotos/';
for (const file of readdirSync(migrations).filter((f) => f >= '20261211120000' && /_fotos?\.sql$/.test(f)).sort()) {
  const sql = readFileSync(join(migrations, file), 'utf8');
  for (const [, ci, ii, f] of sql.matchAll(/\((\d+), (\d+), '(tv-[\w-]+)'\)/g)) menu.categories[ci].items[ii].img = `${FOTO_URL}${f}.jpg?v=1`;
  for (const [, ci, ii, f, v] of sql.matchAll(/\{categories,(\d+),items,(\d+),img\}',\s*to_jsonb\('[^']*\/fotos\/(tv-[\w-]+)\.jpg\?v=(\d+)'/g)) menu.categories[ci].items[ii].img = `${FOTO_URL}${f}.jpg?v=${v}`;
}

// Freiburger Bowl und Humus Bowl mit Falloumi wie in der Migration 20261211130000 (je an dritter Stelle, mit Foto);
// erst hier, weil die Fotos oben mit den Nummern von davor zugeordnet werden
const falloumi = readFileSync(join(migrations, '20261211130000_freiburger_kebap_falloumi_bowls.sql'), 'utf8');
for (const [ci, title, price, f, extra] of [
  [13, 'Freiburger Bowl', '14,00', 'tv-bowl-falloumi', { allergens: ['gluten', 'milch'] }],
  [14, 'Humus Bowl', '12,50', 'tv-humus-bowl-falloumi', { additives: ['konservierungsstoff'], allergens: ['gluten', 'milch', 'sesam'] }],
]) {
  const c = menu.categories[ci], name = `${title} · Falloumi`;
  if (c.title !== title || c.items[2]?.name !== `${title} · Crispy Vegan` || !falloumi.includes(`'${name}', 'price', '${price}'`)) throw new Error(`${name}: Karte oder Migration passt nicht`);
  c.items.splice(2, 0, { name, price, diet: 'vegetarian', ...extra, img: `${FOTO_URL}${f}.jpg?v=1` });
}
// Bowls ohne Vegane Köfte wie in der Migration 20261212210000 (Rubrik 13 und 14, Gericht 5)
const ohneKoefte = readFileSync(join(migrations, '20261212210000_freiburger_kebap_ohne_vegane_koefte.sql'), 'utf8');
for (const ci of [13, 14]) {
  const c = menu.categories[ci], name = `${c.title} · Vegane Köfte`;
  if (c.items[5]?.name !== name || !ohneKoefte.includes(`'${name}'`)) throw new Error(`${name}: Karte oder Migration passt nicht`);
  c.items.splice(5, 1);
}

// Wünsche vom 12.12.2026 wie in der Migration 20261212190000: Preise und Hinweise (Nummern wie in der Karte;
// Rubrik, Nummer, Name und alter Wert müssen passen, sonst bricht das Rendern ab)
const m12 = readFileSync(join(migrations, '20261212190000_freiburger_kebap_tv_wuensche.sql'), 'utf8');
for (const [, ci, ii, name, alt, neu] of m12.matchAll(/\((\d+), (\d+), '((?:[^']|'')+)', '([\d,]+)', '([\d,]+)'\)/g)) {
  const it = menu.categories[ci]?.items[ii];
  if (it?.name !== name.replace(/''/g, "'") || it.price !== alt) throw new Error(`Preis ${ci}/${ii} ${name}: Karte hat ${it?.name} ${it?.price}`);
  it.price = neu;
}
for (const [, ci, alt, neu] of m12.matchAll(/\((\d+), '((?:[^']|'')+)', '((?:[^']|'')+)'\)/g)) {
  const c = menu.categories[ci];
  if (c?.note !== alt.replace(/''/g, "'")) throw new Error(`Hinweis ${ci}: Karte hat ${c?.note}`);
  c.note = neu.replace(/''/g, "'");
}

// Nur auf den Bildschirmen (Wunsch vom 12.12.2026): Zuschläge stehen unten unter der Rubrik (foot) statt oben im Hinweis
const foot = (ci, title, parts) => {
  const c = menu.categories[ci];
  if (c?.title !== title) throw new Error(`Rubrik ${ci} heißt nicht ${title}`);
  for (const p of parts) {
    if (!c.note?.includes(p)) throw new Error(`Hinweis „${title}" enthält nicht: ${p}`);
    c.note = c.note.replace(p, '').trim();
  }
  c.foot = parts.map((p) => p.replace(/\.$/, ''));
};
foot(0, 'Fleisch', ['Extra Fleisch 2,50 €']);
foot(1, 'Fleisch Teller', ['Extra Fleisch 2,50 €']);
foot(4, 'Arabische Gerichte', ['Extra Fleisch 2,50 €']);
foot(6, 'Pide', ['Jede Pide mit Beilagensalat +4,00 €.', 'Extra Ei 1,00 €']);
foot(7, 'Börek', ['Jeder Börek mit Beilagensalat +4,00 €.', 'Extra Ei 1,00 €']);
// Kurze Beschreibung unter dem Namen (sub), nur auf den Bildschirmen
set(2, 6, 'Vegi Box', { sub: 'Mit Grillgemüse' });
set(11, 0, 'Vegi', { sub: 'Mit Weichkäse' });
set(11, 4, 'Falloumi', { sub: 'Mit Falafel und Halloumi' });
set(11, 5, 'Freiburger Vegi', { sub: 'Mit Falafel, Halloumi, Grillgemüse, Bulgur, Salat und Soße' });
set(12, 3, 'Vegi Teller', { sub: 'Mit Falafel, Halloumi, Grillgemüse, Weichkäse, Salat und Soße' });
set(16, 4, 'Mix Vegan Teller', { sub: 'Mit Falafel, Crispy Vegan und veganem Döner' });

// tv-freiburger-vegi ist das Falloumi-Sandwich (Migration 20261212110000): bei Freiburger Vegi kein Foto
for (const c of menu.categories) for (const it of c.items) if (it.img?.includes('/tv-freiburger-vegi.')) delete it.img;

// Vorerst nur die Fotos vom 11.12.2026, wie in der Migration 20261211200000
for (const c of menu.categories) for (const it of c.items) if (it.img && !it.img.includes('/fotos/tv-')) delete it.img;

writeFileSync(join(dir, 'menu-data.js'),'const MENU = ' + JSON.stringify(menu) + ';\nconst CROP = {};\n');
console.log('Fotos:', count, '· Allergene ergänzt:', fixed, '· Preise:', priced);

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FPS = 30, LOOP = 48;
// stills: Prüfbilder je Seite (JPG); png: Standbild je Seite als PNG, ohne hervorgehobene Zeile
const png = process.argv.includes('png');
const stills = png || process.argv.includes('stills');
mkdirSync(join(dir, 'out'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function render(n) {
  const profile = mkdtempSync(join(tmpdir(), 'menu-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1920,1080', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank']);
  try {
    const portFile = join(profile, 'DevToolsActivePort');
    let port;
    while (!port) {
      await sleep(100);
      // Chrome schreibt die Datei noch: unter Windows kann das Lesen kurz gesperrt sein
      try { const text = readFileSync(portFile, "utf8"); if (text.includes("\n")) port = text.split("\n")[0]; } catch {}
    }
    const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let id = 0; const waiting = new Map();
    ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
    const send = (method, params = {}) => new Promise((res, rej) => {
      waiting.set(++id, (m) => (m.error ? rej(new Error(m.error.message)) : res(m.result)));
      ws.send(JSON.stringify({ id, method, params }));
    });
    const run = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(join(dir, 'board.html')).href + `?s=${n}&render` });
    while (!(await run('document.readyState === "complete" && !!window.ready'))) await sleep(100);
    await run('window.ready');
    const shot = async (t) => {
      await run(`seek(${t}); Promise.all([...document.querySelectorAll('#frame img, #hname img')].map((i) => i.decode())).then(() => 1)`);
      return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 })).data, 'base64');
    };
    if (stills) {
      const pages = await run('document.querySelectorAll(".page").length');
      for (let p = 0; p < pages; p++) {
        const t = (p + 0.6) * LOOP / pages;
        if (!png) { writeFileSync(join(dir, 'out', `still-${n}-${p + 1}.jpg`), await shot(t)); continue; }
        await shot(t);
        await run(`document.querySelectorAll('.row.hot').forEach((r) => r.classList.remove('hot'))`);
        const img = Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
        writeFileSync(join(dir, 'out', `ekran-${n}${pages > 1 ? '-' + (p + 1) : ''}.png`), img);
      }
    } else {
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1',
        '-movflags', '+faststart', join(dir, 'out', `ekran-${n}${process.env.SUFFIX ?? ''}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
      const done = new Promise((res, rej) => ff.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res())));
      for (let f = 0; f < FPS * LOOP; f++) {
        if (!ff.stdin.write(await shot(f / FPS))) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await done;
    }
    ws.close();
    console.log('ekran', n, 'ok');
  } finally {
    chrome.kill();
  }
}

const only = process.argv.slice(2).map(Number).filter(Boolean);
await Promise.all((only.length ? only : [1, 2, 3, 4]).map(render));
process.exit(0);
