import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, test } from 'node:test';
import ts from 'typescript';
import { localize, type MenuData } from './menus';
import { VIDEO_PATH, VIDEO_TYPES } from './storage';
import { mediaList, mergeItems, mergeOffers, mergePlaylists } from './tv-api';
import { DEFAULT_SECONDS, DEFAULT_VOLUME, isAudio, MAX_SECONDS, MAX_TRACKS, MIN_SECONDS, parseReviews, playlist, renderTvScreen, REVIEW_SLIDE_MAX_CHARS, reviewWriteUrl, screenList, screenStamp, stageSize, tvConfig } from './tv';

/**
 * Tests der TV-Menütafeln (/tv/<slug>/<n>). Ausführen mit `npm run test:server`.
 * Wichtig: alles aus der Datenbank wird maskiert, und der Inhaber kann nur
 * Gerichte und Wiedergabelisten ändern — nicht Rubriken, Seiten oder Drehung.
 */

const VID = '0f8fad5b-d9cb-469f-a165-70867728950e';

const menu: MenuData = {
  name: 'Palace',
  categories: [
    { title: 'Pizza', items: [{ name: 'Margherita', price: '10,00', diet: 'vegetarian' }, { name: 'Salami', price: '10,50' }] },
    { title: 'Vegan', items: [{ name: 'Falafel', price: '8,50', diet: 'vegan' }] },
  ],
};

const raw = {
  pages: [
    { id: 'pizza', title: 'Pizza', look: 'dark', cols: [[0]], legend: true },
    { id: 'vegan', title: 'Vegan', look: 'green', cols: [[1, 1, 7, -1, 'x']], photos: ['https://x.de/a.jpg', 'http://x.de/b.jpg'], legend: 'ja' },
    { id: 'pizza', title: 'doppelt' },
    { id: 'Böse Id!', cols: [[0]] },
  ],
  screens: [
    { name: 'Eins', rotate: 90, items: [{ page: 'pizza', seconds: 2 }, { video: VID }, { page: 'gibtsnicht' }] },
    { rotate: 45, items: [{ page: 'vegan', seconds: 9999 }] },
  ],
};

describe('tvConfig', () => {
  const cfg = tvConfig(raw, { categories: 2, videos: new Set([VID]) });

  test('Seiten: doppelte und ungültige Ids fallen weg, Spalten nur mit bekannten Rubriken', () => {
    assert.deepEqual(cfg.pages.map((p) => p.id), ['pizza', 'vegan']);
    assert.deepEqual(cfg.pages[1]!.cols, [[1]]);
    assert.equal(cfg.pages[1]!.look, 'green');
    assert.deepEqual(cfg.pages[1]!.photos, ['https://x.de/a.jpg']);
  });

  test('Legende nur, wo legend genau true ist', () => {
    assert.equal(cfg.pages[0]!.legend, true);
    assert.equal('legend' in cfg.pages[1]!, false);
  });

  test('Bildschirme: Drehung nur 0/90/180/270, Name als Ersatz, Sekunden begrenzt', () => {
    assert.equal(cfg.screens[0]!.rotate, 90);
    assert.equal(cfg.screens[1]!.rotate, 0);
    assert.equal(cfg.screens[1]!.name, 'Bildschirm 2');
    assert.deepEqual(cfg.screens[0]!.items, [{ page: 'pizza', seconds: MIN_SECONDS }, { video: VID }]);
    assert.deepEqual(cfg.screens[1]!.items, [{ page: 'vegan', seconds: MAX_SECONDS }]);
  });

  test('unbekanntes Video fällt weg', () => {
    const c = tvConfig(raw, { categories: 2, videos: new Set() });
    assert.deepEqual(c.screens[0]!.items, [{ page: 'pizza', seconds: MIN_SECONDS }]);
  });

  test('Müll ergibt eine leere Anlage', () => {
    assert.deepEqual(tvConfig(null), { pages: [], screens: [] });
    assert.deepEqual(tvConfig({ pages: 'x', screens: {} }), { pages: [], screens: [] });
  });

  test('Hochkant-Bühne bei 90 und 270', () => {
    assert.deepEqual(stageSize(90), [1080, 1920]);
    assert.deepEqual(stageSize(270), [1080, 1920]);
    assert.deepEqual(stageSize(0), [1920, 1080]);
  });
});

describe('playlist', () => {
  test('ohne Sekunden gilt der Standard', () => {
    assert.deepEqual(playlist([{ page: 'a' }], new Set(['a'])), [{ page: 'a', seconds: DEFAULT_SECONDS }]);
  });
  test('Video nur als UUID', () => {
    assert.deepEqual(playlist([{ video: '../x' }, { video: VID }], new Set()), [{ video: VID }]);
  });
  test('Video/Foto mit Sekunden, begrenzt; ohne Sekunden bis zum Ende', () => {
    assert.deepEqual(playlist([{ video: VID, seconds: 1 }, { video: VID, seconds: 9999 }, { video: VID, seconds: 'x' }], new Set()), [
      { video: VID, seconds: MIN_SECONDS },
      { video: VID, seconds: MAX_SECONDS },
      { video: VID },
    ]);
  });
});

describe('Fotos und Videos mit Zeit auf dem Bildschirm', () => {
  const PIC = '1f8fad5b-d9cb-469f-a165-70867728950e';
  const cfg = tvConfig({ screens: [{ items: [{ video: PIC }, { video: VID, seconds: 12 }, { video: PIC, seconds: 7 }] }] }, { videos: new Set([VID, PIC]) });
  const html = renderTvScreen({
    slug: 'palace',
    name: 'Palace',
    n: 1,
    stamp: 's',
    cfg,
    menu: null,
    videos: [
      { id: VID, name: 'v', url: 'https://s.supabase.co/v.mp4' },
      { id: PIC, name: 'p', url: 'https://s.supabase.co/2026/x.jpg' },
    ],
  });
  test('Foto als Bild mit Standard- oder eigener Dauer', () => {
    assert.ok(html.includes(`<section class="slide media" data-i="0" data-s="${DEFAULT_SECONDS}"><img class="full" src="https://s.supabase.co/2026/x.jpg"`));
    assert.ok(html.includes('<section class="slide media" data-i="2" data-s="7">'));
  });
  test('Video mit Sekunden trägt data-s', () => {
    assert.ok(html.includes('<section class="slide video" data-i="1" data-s="12"><video'));
  });
});

/**
 * Skript der Tafel: alle Teile stehen in einer Funktion. Hieß eine Variable zweimal gleich (var M = Rand und
 * var M = Musik), überschrieb die zweite die erste, und ohne Musik liefen die Palace-Tafeln aus dem Bildschirm
 * (21.12.2026). Darum: in keinem Gültigkeitsbereich darf ein Name doppelt vergeben sein.
 */
describe('Skript der Tafel', () => {
  const html = renderTvScreen({ slug: 'palace', name: 'Palace', n: 1, stamp: 'x', cfg: tvConfig({ screens: [{}] }), menu: null, videos: [] });
  const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!).join('\n');

  /** Namen aus var und function je Funktion (wie JavaScript sie hochzieht), ohne die inneren Funktionen. */
  function duplicates(src: string): string[] {
    const file = ts.createSourceFile('tafel.js', src, ts.ScriptTarget.ES2015, true, ts.ScriptKind.JS);
    const found: string[] = [];
    const scope = (body: ts.Node): void => {
      const seen = new Map<string, string>();
      const add = (name: string, kind: string): void => {
        const before = seen.get(name);
        // var x zweimal mit Wert, oder var x neben function x: der spätere überschreibt den früheren
        if (before) found.push(`${name} (${before} + ${kind})`);
        seen.set(name, kind);
      };
      const walk = (n: ts.Node): void => {
        if (ts.isFunctionDeclaration(n)) {
          if (n.name) add(n.name.text, 'function');
          scope(n);
          return;
        }
        if (ts.isFunctionExpression(n) || ts.isArrowFunction(n)) return scope(n);
        if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && (n.parent.flags & ts.NodeFlags.BlockScoped) === 0) add(n.name.text, 'var');
        ts.forEachChild(n, walk);
      };
      ts.forEachChild(body === file ? file : (body as ts.FunctionLikeDeclaration).body ?? body, walk);
    };
    scope(file);
    return found;
  }

  test('kein Name doppelt in einem Gültigkeitsbereich', () => {
    assert.ok(code.includes('function layout('), 'Skript gefunden');
    assert.deepEqual(duplicates(code), []);
  });

  test('der Test erkennt den Fehler vom 21.12.2026', () => {
    assert.deepEqual(duplicates('(function(){var M=40;function f(){return M}var M=T.m})()'), ['M (var + var)']);
  });
});

describe('screenStamp', () => {
  const cfg = tvConfig(raw, { categories: 2, videos: new Set([VID]) });
  const videos = [{ id: VID, name: 'Intro', url: 'https://s.supabase.co/v.mp4' }];

  test('neue Preise ändern den Stempel eines Bildschirms mit Seiten', () => {
    assert.notEqual(screenStamp(cfg, 0, 'a', videos), screenStamp(cfg, 0, 'b', videos));
  });

  test('eine fremde Seite ändert ihn nicht', () => {
    const other = { ...cfg, pages: cfg.pages.map((p) => (p.id === 'vegan' ? { ...p, title: 'neu' } : p)) };
    assert.equal(screenStamp(cfg, 0, 'a', videos), screenStamp(other, 0, 'a', videos));
    assert.notEqual(screenStamp(cfg, 1, 'a', videos), screenStamp(other, 1, 'a', videos));
  });

  test('Liste für die App: Nummern ab 1', () => {
    assert.deepEqual(screenList(cfg, 'a', videos).map((s) => [s.n, s.name]), [[1, 'Eins'], [2, 'Bildschirm 2']]);
  });
});

describe('renderTvScreen', () => {
  const evil: MenuData = {
    name: 'Palace',
    categories: [{ title: '<script>alert(1)</script>', items: [{ name: 'A"><img src=x onerror=alert(1)>', price: '9,50', desc: '</style>' }] }],
  };
  const cfg = tvConfig(
    { pages: [{ id: 'p', cols: [[0]] }], screens: [{ name: '</title><b>', rotate: 90, items: [{ page: 'p' }, { video: VID }] }] },
    { categories: 1, videos: new Set([VID]) },
  );
  const html = renderTvScreen({
    slug: 'palace',
    name: 'Palace',
    n: 1,
    stamp: 'abc',
    cfg,
    menu: evil,
    videos: [{ id: VID, name: 'v', url: 'https://s.supabase.co/v.mp4?a=1&b="2"' }],
  });

  test('Texte aus der Datenbank sind maskiert', () => {
    assert.ok(!html.includes('<script>alert(1)'));
    assert.ok(!html.includes('<img src=x'));
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!html.includes('</title><b>'));
    assert.ok(html.includes('data-src="https://s.supabase.co/v.mp4?a=1&amp;b=&quot;2&quot;"'));
  });

  test('Preis mit Euro, Seitendauer und Daten für das Skript', () => {
    assert.ok(html.includes('9,50 €'));
    assert.ok(html.includes(`data-s="${DEFAULT_SECONDS}"`));
    const data = JSON.parse(/<script type="application\/json" id="tv-data">(.*?)<\/script>/.exec(html)![1]!);
    assert.deepEqual(data, { slug: 'palace', n: 1, stamp: 'abc', rotate: 90, w: 1080, h: 1920, p: 0 });
  });

  test('das Skript der Tafel ist gültiges JavaScript', () => {
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);
    assert.equal(scripts.length, 1);
    assert.doesNotThrow(() => new Function(scripts[0]!));
  });

  test('Gericht mit Foto: Fotokreis, Name maskiert, Preisschild, Zeile verknüpft', () => {
    const menu: MenuData = {
      name: 'Palace',
      footnote: 'Allergene: A Weizen\nFotos sind Beispiele',
      categories: [
        { title: 'Pizza', note: 'Ø 31 cm · Extra Käse +1,50 €', items: [{ name: 'Marg<b>', price: '8,50', desc: 'Auch vegan möglich', img: 'https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-pizza-margherita.jpg?v=1' }] },
        { title: 'Smash Burger', items: [] },
      ],
    };
    const c = tvConfig({ pages: [{ id: 'pizza', cols: [[0]], legend: true }, { id: 'burger', cols: [[1]] }], screens: [{ rotate: 90, items: [{ page: 'burger' }, { page: 'pizza', seconds: 30 }] }] }, { categories: 2 });
    const out = renderTvScreen({ slug: 'palace', name: 'Palace', n: 1, stamp: 's', cfg: c, menu, videos: [] });
    assert.equal((out.match(/<section /g) ?? []).length, 1, 'Seite ohne Gerichte fällt aus');
    assert.ok(out.includes('data-s="30"'));
    assert.ok(out.includes('<div class="row a" data-f="0">'));
    assert.ok(out.includes('data-bb="0.289,0.145,0.682,0.845,1"'));
    assert.ok(out.includes('<div class="hi"><small>Pizza</small>Marg&lt;b&gt;</div>'));
    assert.ok(out.includes('<b>8,50<small>€</small></b>'));
    assert.ok(out.includes('<span class="vm">vegan möglich</span>') && !out.includes('Auch vegan möglich'));
    // Hinweis ohne Preis unter der Überschrift, Extras mit Preis als Pille unter den Gerichten
    assert.ok(out.includes('<div class="note a">Ø 31 cm</div>'));
    assert.ok(out.indexOf('<div class="note foot a"><span class="pill">Extra Käse +1,50 €</span></div>') > out.indexOf('Marg&lt;b&gt;'));
    assert.ok(out.includes('<p><b>Allergene</b> A Weizen</p><p>Fotos sind Beispiele</p>'));
  });

  test('Legende nur auf Seiten mit legend', () => {
    const menu: MenuData = { name: 'Palace', footnote: 'Allergene: A Weizen', categories: [{ title: 'Pide', items: [{ name: 'Käse', price: '9,00' }] }] };
    const render = (legend: boolean) =>
      renderTvScreen({ slug: 'palace', name: 'Palace', n: 1, stamp: 's', cfg: tvConfig({ pages: [{ id: 'pide', cols: [[0]], legend }], screens: [{ items: [{ page: 'pide' }] }] }, { categories: 1 }), menu, videos: [] });
    assert.ok(render(true).includes('<div class="legend">'));
    assert.ok(!render(false).includes('<div class="legend">'));
  });

  test('leerer Bildschirm sagt, dass nichts eingestellt ist', () => {
    const empty = renderTvScreen({ slug: 'palace', name: 'Palace', n: 1, stamp: 'x', cfg: tvConfig({ screens: [{}] }), menu: null, videos: [] });
    assert.ok(empty.includes('noch nichts eingestellt'));
  });
});

describe('renderTvScreen: Saucen als kleine Fotos', () => {
  const img = (n: string) => `https://x.de/${n}.png`;
  const sauces: MenuData = {
    name: 'Palace',
    categories: [
      { title: 'Teller', items: [{ name: 'Teller', price: '14,00', img: img('teller') }] },
      { title: 'Saucen', note: 'Je Sauce 1,00 €', items: [{ name: 'Tzatziki', img: img('tz') }] },
      { title: 'Vegane Saucen', note: 'Je Sauce 1,00 €', items: [{ name: 'Sesam Vegan', diet: 'vegan', img: img('se') }] },
    ],
  };
  const html = (look: string) =>
    renderTvScreen({
      slug: 'palace',
      name: 'Palace',
      n: 1,
      stamp: 'abc',
      cfg: tvConfig({ pages: [{ id: 'p', look, cols: [[0, 1, 2]] }], screens: [{ name: 'A', items: [{ page: 'p' }] }] }, { categories: 3 }),
      menu: sauces,
      videos: [],
    });

  test('Saucen ohne Preis stehen als kleine Fotos, nicht im Fotokreis', () => {
    const h = html('dark');
    assert.equal((h.match(/class="tile a"/g) ?? []).length, 2);
    assert.ok(h.includes(`<img src="${img('teller')}"`) && h.includes('data-f="0"'));
    assert.ok(!h.includes('data-f="1"'));
  });

  test('auf dunklen Seiten laufen vegane Saucen ohne eigene Überschrift weiter, auf grünen nicht', () => {
    assert.ok(!html('dark').includes('<h2>Vegane Saucen</h2>'));
    assert.ok(html('green').includes('<h2>Vegane Saucen</h2>'));
  });

  test('V-Label: ganzes Zeichen an rein veganer Rubrik, kein Kreis mehr an deren Gerichten', () => {
    const h = html('green');
    assert.ok(h.includes('<h2>Vegane Saucen</h2><img class="tag" src="/tv/assets/v-label/vegan.png"'));
    assert.ok(!h.includes('vegan-kreis.png'));
  });
});

describe('mergeItems (Inhaber ändert Gerichte)', () => {
  test('Gerichte neu, Rubriken bleiben', () => {
    const out = mergeItems(menu, {
      categories: [{ title: 'Gehackt', items: [{ name: 'Margherita', price: '11,00' }, { name: 'Neu', price: '12,00', img: 'javascript:alert(1)' }] }, {}],
    })!;
    assert.equal(out.categories[0]!.title, 'Pizza');
    assert.deepEqual(out.categories[0]!.items.map((i) => [i.name, i.price]), [['Margherita', '11,00'], ['Neu', '12,00']]);
    assert.equal(out.categories[0]!.items[1]!.img, undefined);
    assert.deepEqual(out.categories[1]!.items.map((i) => i.name), ['Falafel']);
  });

  test('Übersetzungen bleiben beim richtigen Gericht', () => {
    const tr = { ...menu, translations: { en: '# Pizza EN\nMargherita EN | | basil\nSalami EN\n\n# Vegan EN\nFalafel EN' } };
    const out = mergeItems(tr, {
      categories: [{ items: [{ name: 'Neu', price: '9,00' }, { name: 'Salami', price: '11,00', desc: 'scharf' }, { name: 'Margherita', price: '10,00' }] }, {}],
    })!;
    const en = localize(out, 'en');
    assert.equal(en[0]!.title, 'Pizza EN');
    assert.deepEqual(en[0]!.items.map((i) => [i.name, i.desc, i.price]), [['Neu', undefined, '9,00'], ['Salami EN', 'scharf', '11,00'], ['Margherita EN', 'basil', '10,00']]);
    assert.equal(en[1]!.items[0]!.name, 'Falafel EN');
  });

  test('andere Zahl von Rubriken wird abgelehnt', () => {
    assert.equal(mergeItems(menu, { categories: [{ items: [] }] }), null);
    assert.equal(mergeItems(menu, {}), null);
  });
});

describe('mergePlaylists (Inhaber wählt Seiten und Videos)', () => {
  const cfg = tvConfig(raw, { categories: 2, videos: new Set([VID]) });

  test('nur die Listen ändern sich, Name und Drehung bleiben', () => {
    const out = mergePlaylists(cfg, { screens: [{ name: 'X', rotate: 0, items: [{ page: 'vegan', seconds: 30 }] }, { items: [] }] }, new Set([VID]))!;
    assert.equal(out.screens[0]!.name, 'Eins');
    assert.equal(out.screens[0]!.rotate, 90);
    assert.deepEqual(out.screens[0]!.items, [{ page: 'vegan', seconds: 30 }]);
    assert.deepEqual(out.screens[1]!.items, []);
    assert.deepEqual(out.pages, cfg.pages);
  });

  test('falsche Zahl von Bildschirmen wird abgelehnt', () => {
    assert.equal(mergePlaylists(cfg, { screens: [] }, new Set()), null);
  });
});

// ── Angebote, Google-Bewertungen, Bewertungs-QR ─────────────

const PLACE = 'ChIJabcdefgh12345';

const withExtras = tvConfig({
  google: { placeId: PLACE },
  offers: [
    { id: 'mittag', title: 'Mittagsmenü <b>', text: 'Suppe & Hauptgang', price: '9,90', image: 'https://x.de/m.jpg', until: '2026-12-31' },
    { id: 'alt', title: 'Abgelaufen', until: '2026-01-01' },
    { id: 'mittag', title: 'doppelt' },
    { id: 'Böse Id!', title: 'x' },
    { id: 'ohnetitel' },
    { id: 'bild', title: 'Bild', image: 'http://x.de/unsicher.jpg' },
  ],
  screens: [
    {
      items: [
        { offer: 'mittag', seconds: 12 },
        { offer: 'gibtsnicht' },
        { offer: 'alt' },
        { reviews: true, seconds: 15 },
        { qr: true },
      ],
    },
  ],
});

const reviewsCache = {
  rating: 4.7,
  total: 312,
  items: [
    { author: 'Anna <script>', rating: 5, text: 'Sehr lecker & freundlich' },
    { author: 'Ben', rating: 2, text: 'Zu laut' },
    { author: 'Cem', rating: 4, text: 'Gut' },
    { author: 'Dora', rating: 5, text: '' },
    { author: 'Eva', rating: 5, text: 'x'.repeat(800) },
  ],
};

const renderExtras = (over: Partial<Parameters<typeof renderTvScreen>[0]> = {}) =>
  renderTvScreen({ slug: 'laden', name: 'Laden', n: 1, stamp: 's', cfg: withExtras, menu: null, videos: [], reviews: reviewsCache, today: '2026-06-01', ...over });

describe('Angebote, Bewertungen, QR: Eingabe', () => {
  test('Angebote: ungültige und doppelte Ids, fehlende Titel und unsichere Bilder fallen weg', () => {
    assert.deepEqual(withExtras.offers!.map((o) => o.id), ['mittag', 'alt', 'bild']);
    assert.equal(withExtras.offers![0]!.image, 'https://x.de/m.jpg');
    assert.equal(withExtras.offers![2]!.image, undefined);
    assert.equal(withExtras.offers![0]!.until, '2026-12-31');
  });

  test('Place-ID wird geprüft, Müll fällt weg', () => {
    assert.equal(withExtras.google?.placeId, PLACE);
    assert.equal(tvConfig({ google: { placeId: 'zu kurz!' } }).google, undefined);
    assert.equal(tvConfig({ google: { placeId: '<script>alert(1)</script>' } }).google, undefined);
  });

  test('Wiedergabeliste: Angebote nur mit bekannter Id, Bewertungen und QR ohne Zusatz', () => {
    const items = withExtras.screens[0]!.items;
    assert.deepEqual(items, [
      { offer: 'mittag', seconds: 12 },
      { offer: 'alt', seconds: DEFAULT_SECONDS },
      { reviews: true, seconds: 15 },
      { qr: true, seconds: DEFAULT_SECONDS },
    ]);
  });

  test('ohne Angebote und Place-ID bleibt die Anlage so schmal wie vorher', () => {
    assert.deepEqual(tvConfig({ pages: [], screens: [] }), { pages: [], screens: [] });
  });
});

describe('Angebote, Bewertungen, QR: Tafel', () => {
  test('Angebot: Text maskiert, Preis mit €, Dauer in data-s', () => {
    const html = renderExtras();
    assert.ok(html.includes('data-s="12"'));
    assert.ok(html.includes('Mittagsmenü &lt;b&gt;'));
    assert.ok(!html.includes('Mittagsmenü <b>'));
    assert.ok(html.includes('9,90 €'));
    assert.ok(html.includes('src="https://x.de/m.jpg"'));
  });

  test('abgelaufenes Angebot fehlt, am letzten Tag ist es noch da', () => {
    assert.ok(!renderExtras().includes('Abgelaufen'));
    const last = renderExtras({ today: '2026-12-31' });
    assert.ok(last.includes('Mittagsmenü'));
    assert.ok(!renderExtras({ today: '2027-01-01' }).includes('Mittagsmenü'));
  });

  test('Bewertungen: nur 4 und 5 Sterne mit kurzem Text, alles maskiert, Gesamtnote und Anzahl', () => {
    const html = renderExtras();
    assert.ok(html.includes('Sehr lecker &amp; freundlich'));
    assert.ok(html.includes('Anna &lt;script&gt;'));
    assert.ok(!html.includes('<script>alert'));
    assert.ok(html.includes('Cem'));
    assert.ok(!html.includes('Zu laut'), '2 Sterne nicht zeigen');
    assert.ok(!html.includes('Dora'), 'ohne Text nicht zeigen');
    assert.ok(!html.includes('xxxxxxxxxx'), 'zu lange Texte werden nicht gekürzt, sondern übersprungen');
    assert.ok(html.includes('4,7'));
    assert.ok(html.includes('312'));
  });

  test('Bewertungen: eine Folie je Bewertung, jede mit Gesamtnote; lange Texte bis zur Grenze ungekürzt', () => {
    const html = renderExtras();
    assert.equal(html.split('class="slide reviews').length - 1, 2, 'Anna und Cem');
    assert.equal(html.split('312 Bewertungen auf Google').length - 1, 2);
    const long = 'Sehr gutes Essen. '.repeat(35).trim();
    assert.ok(long.length > 240 && long.length <= REVIEW_SLIDE_MAX_CHARS);
    const one = renderExtras({ reviews: { rating: 4.6, total: 9, items: [{ author: 'Lang', rating: 5, text: long }] } });
    assert.ok(one.includes(long), 'Text steht vollständig im Dokument');
  });

  test('Bewertungen ohne passende Texte: eine Folie nur mit Note und Anzahl', () => {
    const html = renderExtras({ reviews: { rating: 4.6, total: 1468, items: [{ author: 'Zorn', rating: 1, text: 'schlecht' }] } });
    assert.equal(html.split('class="slide reviews').length - 1, 1);
    assert.ok(html.includes('4,6'));
    assert.ok(html.includes('1468 Bewertungen auf Google'));
    assert.ok(!html.includes('schlecht'));
  });

  test('Bewertungen ohne Daten: Folie fällt aus', () => {
    const html = renderExtras({ reviews: null });
    assert.ok(!html.includes('class="slide reviews'));
  });

  test('QR: Google-Bewertungslink im Code, Hinweistext, Folie fällt ohne Place-ID aus', () => {
    const html = renderExtras();
    assert.ok(html.includes('class="slide qr'));
    assert.ok(html.includes('<svg'));
    assert.ok(html.includes('Bewerten Sie uns'));
    const none = renderExtras({ cfg: { ...withExtras, google: undefined } });
    assert.ok(!none.includes('class="slide qr'));
  });

  test('Link zur Bewertung', () => {
    assert.equal(reviewWriteUrl(PLACE), `https://search.google.com/local/writereview?placeid=${PLACE}`);
  });
});

describe('Angebote, Bewertungen: Stempel', () => {
  const stamp = (extra = {}) => screenStamp(withExtras, 0, 'm', [], extra);

  test('Ablauf eines Angebots ändert den Stempel', () => {
    assert.notEqual(stamp({ today: '2026-06-01' }), stamp({ today: '2027-01-01' }));
    assert.equal(stamp({ today: '2026-06-01' }), stamp({ today: '2026-06-02' }));
  });

  test('neue Bewertungen ändern den Stempel', () => {
    assert.notEqual(stamp({ reviews: reviewsCache }), stamp({ reviews: { ...reviewsCache, total: 313 } }));
  });
});

describe('Angebote, Bewertungen: Zwischenspeicher und Inhaber', () => {
  test('parseReviews nimmt nur die bekannten Felder und kappt die Liste', () => {
    const r = parseReviews({
      rating: 4.66,
      total: 312,
      items: [{ author: 'A', rating: 5, text: 'gut', extra: 1 }, { author: '', rating: 5, text: 'x' }, { author: 'B', rating: 9, text: 'x' }, ...Array.from({ length: 30 }, (_, i) => ({ author: `N${i}`, rating: 4, text: 't' }))],
    });
    assert.equal(r?.rating, 4.7);
    assert.equal(r?.total, 312);
    assert.deepEqual(r?.items[0], { author: 'A', rating: 5, text: 'gut' });
    assert.ok(r!.items.length <= 12);
    assert.ok(r!.items.every((i) => i.author && i.rating >= 1 && i.rating <= 5));
  });

  test('parseReviews: Müll ergibt null', () => {
    assert.equal(parseReviews(null), null);
    assert.equal(parseReviews('x'), null);
    assert.equal(parseReviews({ items: 'x' }), null);
  });

  test('Inhaber speichert Wiedergabelisten: Angebote, Bewertungen und QR bleiben, fremde Angebote fallen weg', () => {
    const out = mergePlaylists(withExtras, { screens: [{ items: [{ offer: 'mittag', seconds: 8 }, { offer: 'fremd' }, { reviews: true }, { qr: true }] }] }, new Set());
    assert.deepEqual(out?.screens[0]!.items, [
      { offer: 'mittag', seconds: 8 },
      { reviews: true, seconds: DEFAULT_SECONDS },
      { qr: true, seconds: DEFAULT_SECONDS },
    ]);
    assert.deepEqual(out?.offers, withExtras.offers);
    assert.deepEqual(out?.google, withExtras.google);
  });

  test('mergeOffers: Inhaber ändert nur Angebote, Playlisten räumen verwaiste Einträge', () => {
    const out = mergeOffers(withExtras, { offers: [{ id: 'neu', title: 'Neu', price: '5' }] });
    assert.deepEqual(out?.offers?.map((o) => o.id), ['neu']);
    assert.deepEqual(out?.google, withExtras.google);
    assert.deepEqual(out?.screens[0]!.items, [{ reviews: true, seconds: 15 }, { qr: true, seconds: DEFAULT_SECONDS }]);
    assert.equal(mergeOffers(withExtras, { offers: 'x' }), null);
    assert.equal(mergeOffers(withExtras, { offers: [] })?.offers, undefined, 'leere Liste löscht alle Angebote');
    assert.equal(mergeOffers(withExtras, {}), null);
  });
});

describe('Seitenart „gold" (Divan): schwarz, Gold, Rot, wechselnde Fotos, kaum Text', () => {
  const goldMenu: MenuData = {
    name: 'Divan',
    categories: [
      {
        title: 'Mittagsmenü',
        items: [
          { num: 'M1', name: 'Hindi Salatasi (Mittagsmenü)', price: '10,90', desc: 'GEHEIME-BESCHREIBUNG' },
          { num: 'M2', name: 'Kiymali Makarna (Mittagsmenü)', price: '10,90', img: 'https://x.de/makarna.jpg' },
          { num: 'M3', name: 'Pilav Spezial', price: '10,90' },
        ],
      },
      {
        title: 'Grill',
        note: 'Unser Hackfleisch ist Rinderhack · ab 20,90 €',
        items: [
          { num: '114', name: 'Köfte', price: '20,90', img: 'https://x.de/koefte.jpg' },
          { num: '115', name: 'Adana Şiş', price: '24,90', img: 'https://x.de/adana.jpg' },
        ],
      },
      { title: 'Bier', items: [{ name: 'Pils', price: '5,30' }, { name: 'Weizen', price: '5,90' }] },
      { title: 'Böse <b>', items: [{ name: 'A"><img src=x onerror=alert(1)>', price: '1,00', img: 'https://x.de/e.jpg?a=1&b="2"' }] },
    ],
  };
  const gold = (pages: unknown[], m: MenuData = goldMenu): string => {
    const ids = (pages as { id: string }[]).map((p) => p.id);
    const cfg = tvConfig({ pages, screens: [{ items: ids.map((id) => ({ page: id })) }] }, { categories: m.categories.length });
    return renderTvScreen({ slug: 'divan', name: 'Divan', n: 1, stamp: 's', cfg, menu: m, videos: [] });
  };
  const count = (s: string, part: string): number => s.split(part).length - 1;
  const mittag = { id: 'mittag', look: 'gold', prices: true, cols: [[0]] };
  const grill = { id: 'grill', look: 'gold', cols: [[1]] };

  test('Eingabe: gold ist eine gültige Seitenart, prices nur bei true, sonst Antrazit wie bisher', () => {
    const cfg = tvConfig({ pages: [{ id: 'a', look: 'gold', prices: true, cols: [[0]] }, { id: 'b', look: 'gold', prices: 'ja', cols: [[0]] }, { id: 'c', look: 'rosa', cols: [[0]] }] });
    assert.equal(cfg.pages[0]?.look, 'gold');
    assert.equal(cfg.pages[0]?.prices, true);
    assert.equal(cfg.pages[1]?.look, 'gold');
    assert.ok(!('prices' in cfg.pages[1]!));
    assert.equal(cfg.pages[2]?.look, 'dark');
  });

  test('Mittagsmenü: ein Preis für alle Gerichte, keine Preise an den Zeilen, keine Beschreibung', () => {
    const html = gold([mittag]);
    assert.ok(html.includes('class="slide gold"'));
    assert.equal(count(html, '10,90'), 1, 'der Einheitspreis steht genau einmal');
    assert.ok(html.includes('alle Gerichte'));
    assert.ok(!html.includes('GEHEIME-BESCHREIBUNG'));
    assert.ok(html.includes('Hindi Salatasi') && html.includes('Pilav Spezial'));
  });

  test('Das Wort der Rubrik in Klammern hinter dem Namen entfällt, die Nummer bleibt', () => {
    const html = gold([mittag]);
    assert.ok(!html.includes('(Mittagsmenü)'));
    assert.ok(html.includes('<i>M1</i><span>Hindi Salatasi'));
  });

  test('Andere Seiten zeigen gar keine Preise, auch nicht im Fototext und in den Hinweisen', () => {
    const html = gold([grill, { id: 'bier', look: 'gold', cols: [[2]] }]);
    assert.ok(!/\d,\d\d/.test(html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<script[\s\S]*<\/script>/, '')), 'keine Zahl mit Komma im Inhalt');
    assert.ok(!html.includes('€'), 'kein Eurozeichen');
    assert.ok(html.includes('Unser Hackfleisch ist Rinderhack'), 'Hinweis ohne Preis bleibt');
    assert.ok(!html.includes('ab 20,90'), 'Hinweis mit Preis fällt weg');
  });

  test('Mit prices und verschiedenen Preisen stehen die Preise an den Zeilen', () => {
    const html = gold([{ id: 'g', look: 'gold', prices: true, cols: [[1]] }]);
    assert.ok(html.includes('20,90') && html.includes('24,90'));
    assert.ok(!html.includes('alle Gerichte'));
  });

  test('Die Fotos der Gerichte wechseln: ein Rahmen, das erste Foto an, jedes Foto mit Name ohne Preis, Zeilen verknüpft', () => {
    const html = gold([grill]);
    assert.equal(count(html, '<figure'), 1, 'ein Rahmen');
    assert.equal(count(html, '<img class="gi'), 2, 'beide Fotos der Seite');
    assert.ok(html.includes('<img class="gi on" src="https://x.de/koefte.jpg"'), 'das erste Foto steht an');
    assert.ok(html.includes('<img class="gi" src="https://x.de/adana.jpg"'));
    assert.ok(html.includes('<span class="gc on"><small>Grill</small><b>Köfte</b></span>'));
    assert.ok(html.includes('<span class="gc"><small>Grill</small><b>Adana Şiş</b></span>'));
    assert.equal(count(html, 'class="gr hot"'), 1, 'zuerst leuchtet nur die Zeile des ersten Fotos');
    assert.ok(html.includes('data-p="0"') && html.includes('data-p="1"'));
  });

  test('Gleiche Fotos kommen einmal, höchstens 6 Fotos je Seite', () => {
    const items = Array.from({ length: 9 }, (_, i) => ({ name: `G${i}`, price: '1,00', img: `https://x.de/${i < 2 ? 'gleich' : i}.jpg` }));
    const html = gold([{ id: 'v', look: 'gold', cols: [[0]] }], { name: 'X', categories: [{ title: 'Viele', items }] });
    assert.equal(count(html, '<img class="gi'), 6);
    assert.equal(count(html, 'x.de/gleich.jpg'), 1);
  });

  test('Fotos der Seite (photos) haben Vorrang vor den Fotos der Gerichte, wechseln ohne Namen und ohne leuchtende Zeile', () => {
    const html = gold([{ ...grill, photos: ['https://x.de/eins.jpg', 'https://x.de/zwei.jpg', 'http://x.de/unsicher.jpg'] }]);
    assert.equal(count(html, '<img class="gi'), 2);
    assert.ok(html.includes('https://x.de/eins.jpg') && html.includes('https://x.de/zwei.jpg'));
    assert.ok(!html.includes('koefte.jpg') && !html.includes('unsicher.jpg'));
    assert.ok(!html.includes('<figcaption>'));
    assert.equal(count(html, 'class="gr hot"'), 0);
  });

  test('Das Skript wechselt die Fotos der goldenen Seite', () => {
    const html = gold([grill]);
    assert.ok(html.includes('function goldRun(sl)') && html.includes('goldRun(s)'));
  });

  test('Ohne Foto: Liste über die ganze Breite, kein Bildfeld', () => {
    const html = gold([{ id: 'bier', look: 'gold', cols: [[2]] }]);
    assert.ok(html.includes('gmain nopic'));
    assert.ok(!html.includes('<figure'));
  });

  test('Spalten der Seite werden Spalten der Liste', () => {
    const html = gold([{ id: 'zwei', look: 'gold', cols: [[1], [2]] }]);
    assert.equal(count(html, 'class="gcol"'), 2);
  });

  test('Texte aus der Datenbank sind maskiert', () => {
    const html = gold([{ id: 'e', look: 'gold', cols: [[3]] }]);
    assert.ok(!html.includes('<img src=x'));
    assert.ok(!html.includes('<b>\n') && !html.includes('Böse <b>'));
    assert.ok(html.includes('https://x.de/e.jpg?a=1&amp;b=&quot;2&quot;'));
  });

  test('Kopf der goldenen Seite: voller Name des Lokals, davor das Zeichen, wenn eines eingestellt ist; andere Seiten bleiben', () => {
    const render = (logoUrl: string | undefined, look: string): string => {
      const cfg = tvConfig({ ...(logoUrl ? { logoUrl } : {}), pages: [{ id: 'g', look, cols: [[1]] }], screens: [{ items: [{ page: 'g' }] }] });
      return renderTvScreen({ slug: 'divan', name: 'Divan Ocakbaşı', n: 1, stamp: 's', cfg, menu: goldMenu, videos: [] });
    };
    const mit = render('https://x.de/logo.webp', 'gold');
    assert.ok(mit.includes('<div class="logo"><img src="https://x.de/logo.webp" alt=""><span class="text">Divan Ocakbaşı</span></div>'));
    const ohne = render(undefined, 'gold');
    assert.ok(ohne.includes('<div class="logo"><span class="text">Divan Ocakbaşı</span></div>'));
    const dunkel = render('https://x.de/logo.webp', 'dark');
    assert.ok(dunkel.includes('<div class="logo"><img src="https://x.de/logo.webp" alt=""></div>'), 'Antrazit zeigt nur das Zeichen wie bisher');
  });

  test('Stempel: jeder Bildschirm trägt die Fassung des Codes, goldene die der Gestaltung', () => {
    const items = [{ page: 'm' }];
    const mk = (look: string) => tvConfig({ pages: [{ id: 'm', look, cols: [[0]] }], screens: [{ items }] });
    const stamp = (look: string): string => screenStamp(mk(look), 0, 'm', []);
    assert.equal(stamp('gold'), stamp('gold'), 'gleiche Fassung, gleicher Stempel');
    const manual = (look: string): string => {
      const cfg = mk(look);
      return createHash('sha256')
        .update(JSON.stringify({ screen: cfg.screens[0], pages: cfg.pages, videos: [], menu: 'm', logo: '' }))
        .digest('hex')
        .slice(0, 16);
    };
    // Seit 21.12.2026 auch ohne goldene Seiten: sonst erreicht eine Korrektur im Skript die Fernseher nie
    assert.notEqual(stamp('dark'), manual('dark'), 'ohne goldene Seiten geht die Fassung des Codes ein');
    assert.notEqual(stamp('gold'), manual('gold'), 'mit goldenen Seiten geht die Fassung ein');
    assert.notEqual(stamp('dark'), stamp('gold'));
  });

  test('Stempel: prices ein- oder ausschalten lädt den Fernseher neu', () => {
    const a = tvConfig({ pages: [{ id: 'm', look: 'gold', cols: [[0]] }], screens: [{ items: [{ page: 'm' }] }] });
    const b = tvConfig({ pages: [{ id: 'm', look: 'gold', prices: true, cols: [[0]] }], screens: [{ items: [{ page: 'm' }] }] });
    assert.notEqual(screenStamp(a, 0, 'm', []), screenStamp(b, 0, 'm', []));
  });
});

describe('Musik im Hintergrund', () => {
  const A = '11111111-1111-4111-8111-111111111111';
  const B = '22222222-2222-4222-8222-222222222222';
  const FOREIGN = '33333333-3333-4333-8333-333333333333';
  const videos = [
    { id: A, name: 'Lied A', url: 'https://x.de/tv/2026/a.mp3' },
    { id: B, name: 'Lied B', url: 'https://x.de/tv/2026/b.m4a' },
    { id: '44444444-4444-4444-8444-444444444444', name: 'Film', url: 'https://x.de/tv/2026/film.mp4' },
  ];
  const known = (): { videos: ReadonlySet<string> } => ({ videos: new Set(videos.map((v) => v.id)) });
  const base = { pages: [{ id: 'm', look: 'gold', cols: [[0]] }], screens: [{ items: [{ page: 'm' }] }] };
  const withMusic = (music: unknown) => tvConfig({ ...base, music }, known());
  const render = (music: unknown, preview = false): string => {
    const cfg = withMusic(music);
    return renderTvScreen({ slug: 'divan', name: 'Divan', n: 1, stamp: 's', cfg, menu: null, videos, preview });
  };

  test('Endungen: mp3, m4a und ogg sind Musik, Videos und Fotos nicht', () => {
    assert.ok(isAudio('https://x.de/a.mp3') && isAudio('https://x.de/a.M4A?v=1') && isAudio('https://x.de/a.ogg'));
    assert.ok(!isAudio('https://x.de/a.mp4') && !isAudio('https://x.de/a.jpg') && !isAudio('https://x.de/mp3'));
  });

  test('Upload: Musik kommt durch den gleichen Weg wie Videos, der Pfad passt zur Prüfung', () => {
    assert.equal(VIDEO_TYPES['audio/mpeg'], 'mp3');
    assert.equal(VIDEO_TYPES['audio/mp4'], 'm4a');
    assert.equal(VIDEO_TYPES['audio/x-m4a'], 'm4a');
    assert.equal(VIDEO_TYPES['audio/ogg'], 'ogg');
    for (const ext of ['mp3', 'm4a', 'ogg']) assert.ok(VIDEO_PATH.test(`2026/${A}.${ext}`), ext);
    assert.ok(!VIDEO_PATH.test(`2026/${A}.exe`));
  });

  test('Eingabe: nur bekannte Titel, ohne Doppelte, Lautstärke zwischen 5 und 100, ohne Titel keine Musik', () => {
    const m = withMusic({ tracks: [B, A, B, FOREIGN, 'kein-uuid', 7], volume: 45 });
    assert.deepEqual(m.music, { tracks: [B, A], volume: 45 });
    assert.equal(withMusic({ tracks: [A], volume: 500 }).music?.volume, 100);
    assert.equal(withMusic({ tracks: [A], volume: 0 }).music?.volume, 5);
    assert.equal(withMusic({ tracks: [A] }).music?.volume, DEFAULT_VOLUME);
    assert.equal(withMusic({ tracks: [A], volume: 'laut' }).music?.volume, DEFAULT_VOLUME);
    assert.ok(!('music' in withMusic({ tracks: [FOREIGN] })));
    assert.ok(!('music' in withMusic({ tracks: [] })));
    assert.ok(!('music' in withMusic('nichts')));
  });

  test('Eingabe: ohne Liste der Uploads zählt jede gültige Id, höchstens MAX_TRACKS Titel', () => {
    const many = Array.from({ length: MAX_TRACKS + 5 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`);
    assert.equal(tvConfig({ ...base, music: { tracks: many } }).music?.tracks.length, MAX_TRACKS);
  });

  test('Tafel: Titel in gewählter Reihenfolge und Lautstärke als Anteil für das Skript, nicht in der Vorschau', () => {
    const html = render({ tracks: [B, A], volume: 40 });
    const data = JSON.parse(/<script type="application\/json" id="tv-data">([\s\S]*?)<\/script>/.exec(html)![1]!) as { m?: { u: string[]; v: number } };
    assert.deepEqual(data.m, { u: ['https://x.de/tv/2026/b.m4a', 'https://x.de/tv/2026/a.mp3'], v: 0.4 });
    assert.ok(html.includes('function mplay()'));
    assert.ok(!/"m":/.test(render({ tracks: [A] }, true)), 'Vorschau bleibt still');
    assert.ok(!/"m":/.test(render(undefined)), 'ohne Musik kein Eintrag');
  });

  test('Liste der Uploads: das Portal sieht die Musik (zum Auswählen), der Inhaber nicht', () => {
    const portal = mediaList(videos, true);
    assert.deepEqual(portal.map((v) => v.name), ['Lied A', 'Lied B', 'Film']);
    assert.deepEqual(portal.map((v) => v.image), [false, false, false]);
    const inhaber = mediaList(videos, false);
    assert.deepEqual(inhaber.map((v) => v.name), ['Film']);
  });

  test('Eine Musikdatei in der Wiedergabeliste wird keine Folie', () => {
    const cfg = tvConfig({ pages: [], screens: [{ items: [{ video: A }] }] }, known());
    const html = renderTvScreen({ slug: 'divan', name: 'Divan', n: 1, stamp: 's', cfg, menu: null, videos });
    assert.ok(!html.includes('class="slide video"') && !html.includes('a.mp3'));
  });

  test('Stempel: Titel, Reihenfolge und Lautstärke laden den Fernseher neu; ohne Musik bleibt der Stempel wie vorher', () => {
    const stamp = (music: unknown): string => screenStamp(withMusic(music), 0, 'm', videos);
    const ohne = stamp(undefined);
    assert.notEqual(stamp({ tracks: [A] }), ohne);
    assert.notEqual(stamp({ tracks: [A, B] }), stamp({ tracks: [B, A] }));
    assert.notEqual(stamp({ tracks: [A], volume: 20 }), stamp({ tracks: [A], volume: 60 }));
    assert.equal(stamp({ tracks: [A], volume: 20 }), stamp({ tracks: [A], volume: 20 }));
    assert.equal(ohne, screenStamp(tvConfig(base, known()), 0, 'm', videos));
  });
});

// ── Innenraum-Bildschirm: Foto-Reihen, Bewertungen nebeneinander, QR mit Instagram ─────────────

describe('Foto-Reihen, Bewertungen nebeneinander, QR mit Instagram (Divan, Innenraum)', () => {
  const IMG = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Bild.jpg/1280px-Bild.jpg';
  const sets = [
    { id: 'istanbul', title: 'İstanbul · Nostalji', photos: [{ url: IMG, caption: 'Ayasofya', sub: 'Photochrom · um 1897' }, { url: 'https://x.de/zwei.jpg', caption: '<b>Zwei</b>' }] },
  ];
  const place = 'ChIJTZYB72EbkUcRHkw_vobgWvc';
  const mk = (items: unknown[], extra: Record<string, unknown> = {}) =>
    tvConfig({ pages: [], sets, instagram: 'divanfreiburg', google: { placeId: place }, screens: [{ name: 'Innen', items }], ...extra }, { categories: 0 });
  const render = (cfg: ReturnType<typeof mk>, reviews?: Parameters<typeof renderTvScreen>[0]['reviews']) =>
    renderTvScreen({ slug: 'divan', name: 'Divan Ocakbaşı', n: 1, stamp: 's', cfg, menu: null, videos: [], reviews, preview: true });
  const review = (author: string, rating: number, text: string) => ({ author, rating, text });

  test('Eingabe: nur gültige Reihen, https-Bilder, gekürzte Unterschriften, Instagram-Name in jeder Schreibweise', () => {
    const cfg = tvConfig(
      {
        pages: [],
        instagram: ' @divan.freiburg ',
        sets: [
          { id: 'ok', photos: [{ url: 'http://x.de/a.jpg' }, { url: IMG, caption: 'x'.repeat(200), sub: 'y'.repeat(300) }, { url: 123 }] },
          { id: 'ok', photos: [{ url: IMG }] },
          { id: 'ohne-bilder', photos: [{ url: 'ftp://x.de/a.jpg' }] },
          { id: 'Böse Id!', photos: [{ url: IMG }] },
        ],
        screens: [],
      },
      { categories: 0 },
    );
    assert.equal(cfg.sets?.length, 1, 'doppelte Id, leere Reihe und ungültige Id fallen weg');
    assert.deepEqual(cfg.sets![0]!.photos.map((p) => p.url), [IMG]);
    assert.equal(cfg.sets![0]!.photos[0]!.caption!.length, 90);
    assert.equal(cfg.sets![0]!.photos[0]!.sub!.length, 120);
    assert.equal(cfg.instagram, 'divan.freiburg');
    for (const [input, want] of [['https://www.instagram.com/divanfreiburg/', 'divanfreiburg'], ['divanfreiburg', 'divanfreiburg'], ['zwei wörter', undefined], ['a'.repeat(31), undefined], ['', undefined]] as const) {
      assert.equal(tvConfig({ pages: [], instagram: input, screens: [] }, { categories: 0 }).instagram, want, String(input));
    }
    const ohne = tvConfig({ pages: [], screens: [] }, { categories: 0 });
    assert.ok(!('sets' in ohne) && !('instagram' in ohne), 'ohne Angabe keine neuen Schlüssel');
  });

  test('Wiedergabeliste: Reihe nur, wenn es sie gibt; per nur 2 oder 3; insta nur beim QR', () => {
    const cfg = mk([{ set: 'istanbul', seconds: 40 }, { set: 'gibt-es-nicht' }, { reviews: true, per: 3 }, { reviews: true, per: 7 }, { qr: true, insta: true }, { qr: true }, { page: 'x', insta: true }]);
    assert.deepEqual(cfg.screens[0]!.items, [
      { set: 'istanbul', seconds: 40 },
      { reviews: true, per: 3, seconds: DEFAULT_SECONDS },
      { reviews: true, seconds: DEFAULT_SECONDS },
      { qr: true, insta: true, seconds: DEFAULT_SECONDS },
      { qr: true, seconds: DEFAULT_SECONDS },
    ]);
    assert.deepEqual(playlist([{ set: 'istanbul' }], new Set()), [], 'ohne bekannte Reihen fällt der Eintrag weg');
  });

  test('Folie der Reihe: goldene Gestaltung, alle Bilder mit Unterschrift, Texte maskiert', () => {
    const html = render(mk([{ set: 'istanbul', seconds: 30 }]));
    assert.equal((html.match(/<section class="slide gold gal"/g) ?? []).length, 1);
    assert.equal((html.match(/<img class="gi/g) ?? []).length, 2);
    assert.ok(html.includes(IMG) && html.includes('<small lang="tr">İstanbul · Nostalji</small>'));
    assert.ok(html.includes('<b>Ayasofya</b>') && html.includes('<i>Photochrom · um 1897</i>'));
    assert.ok(html.includes('&lt;b&gt;Zwei&lt;/b&gt;') && !html.includes('<b>Zwei</b>'), 'Unterschrift wird maskiert');
    assert.ok(html.includes('<div class="logo"><span class="text">Divan Ocakbaşı</span></div>'), 'goldener Kopf mit dem Namen des Lokals');
  });

  test('Bewertungen mit per: passende nebeneinander, gleichmäßig verteilt, Text unverändert', () => {
    const lang = 'x'.repeat(REVIEW_SLIDE_MAX_CHARS);
    const items = [
      review('Anna <b>', 5, 'Sehr gut & günstig'),
      review('Ben', 4, 'Nett'),
      review('Cem', 5, lang),
      review('Dora', 5, 'Immer wieder'),
      review('Egon', 3, 'Mittelmäßig'),
      review('Fritz', 5, 'x'.repeat(REVIEW_SLIDE_MAX_CHARS + 1)),
    ];
    const reviews = { rating: 4.6, total: 1468, items };
    const drei = render(mk([{ reviews: true, per: 3 }]), reviews);
    assert.equal((drei.match(/<section class="slide gold gx"/g) ?? []).length, 2, '4 passende bei per 3 → 2 + 2');
    assert.equal((drei.match(/class="gxc /g) ?? []).length, 4);
    assert.ok(drei.includes('Sehr gut &amp; günstig') && drei.includes('Anna &lt;b&gt;'), 'maskiert, sonst unverändert');
    assert.ok(!drei.includes('Egon') && !drei.includes('Fritz'), 'unter 4 Sternen und zu lang bleiben draußen');
    assert.ok(drei.includes('4,6') && drei.includes('1468 Bewertungen auf Google'));
    const zwei = render(mk([{ reviews: true, per: 2 }]), { ...reviews, items: items.slice(0, 2) });
    assert.equal((zwei.match(/class="gxc /g) ?? []).length, 2);
    assert.equal((zwei.match(/<section class="slide gold gx"/g) ?? []).length, 1);
    // Lange Texte werden kleiner gesetzt, nicht gekürzt
    assert.ok(/--fs:2[0-9]px/.test(render(mk([{ reviews: true, per: 3 }]), { rating: null, total: null, items: [review('A', 5, lang), review('B', 5, 'kurz'), review('C', 5, 'kurz')] })));
    assert.ok(/--fs:\d\dpx/.test(zwei) && !/--fs:2[0-9]px/.test(zwei));
  });

  test('Bewertungen ohne per: wie bisher, eine Folie je Bewertung im dunklen Look', () => {
    const html = render(mk([{ reviews: true }]), { rating: 4.6, total: 10, items: [review('Anna', 5, 'Gut'), review('Ben', 5, 'Auch gut')] });
    assert.equal((html.match(/<section class="slide reviews dark"/g) ?? []).length, 2);
    assert.ok(!html.includes('class="gxc '));
  });

  test('QR mit insta: zwei Codes; fehlt eine Angabe, nur der andere; ohne beide fällt die Folie aus; ohne insta wie bisher', () => {
    const both = render(mk([{ qr: true, insta: true }]));
    assert.equal((both.match(/class="gq gxit"/g) ?? []).length, 2);
    assert.equal((both.match(/<svg/g) ?? []).length >= 2, true);
    assert.ok(both.includes('@divanfreiburg') && both.includes('Folgen Sie uns') && both.includes('Bewerten Sie uns'));
    const nurGoogle = render(tvConfig({ pages: [], google: { placeId: place }, screens: [{ items: [{ qr: true, insta: true }] }] }, { categories: 0 }));
    assert.equal((nurGoogle.match(/class="gq gxit"/g) ?? []).length, 1);
    const nurInsta = render(tvConfig({ pages: [], instagram: 'divanfreiburg', screens: [{ items: [{ qr: true, insta: true }] }] }, { categories: 0 }));
    assert.equal((nurInsta.match(/class="gq gxit"/g) ?? []).length, 1);
    const keiner = render(tvConfig({ pages: [], screens: [{ items: [{ qr: true, insta: true }] }] }, { categories: 0 }));
    assert.ok(!keiner.includes('class="gq'));
    const alt = render(mk([{ qr: true }]));
    assert.ok(alt.includes('<section class="slide qr dark"') && !alt.includes('class="gq'), 'ohne insta bleibt die dunkle Folie');
  });

  test('Stempel: Reihe und Instagram laden den Fernseher neu, andere Bildschirme und ihre Stempel bleiben', () => {
    const items = [{ set: 'istanbul' }, { qr: true, insta: true }];
    const stamp = (cfg: ReturnType<typeof mk>): string => screenStamp(cfg, 0, 'm', []);
    const basis = stamp(mk(items));
    assert.equal(basis, stamp(mk(items)));
    assert.notEqual(basis, stamp(mk(items, { sets: [{ ...sets[0]!, photos: [{ url: IMG }] }] })), 'anderes Foto');
    assert.notEqual(basis, stamp(mk(items, { instagram: 'anders' })), 'anderer Instagram-Name');
    const nurSeite = (cfg: Record<string, unknown>): string => screenStamp(tvConfig({ pages: [{ id: 'p', title: 'P', cols: [[0]] }], screens: [{ items: [{ page: 'p' }] }], ...cfg }, { categories: 1 }), 0, 'm', []);
    assert.equal(nurSeite({}), nurSeite({ sets, instagram: 'divanfreiburg' }), 'ein Bildschirm ohne Reihen merkt nichts davon');
  });

  test('Inhaber-Portal: Reihen, per und insta bleiben beim Speichern der Wiedergabelisten erhalten', () => {
    const cfg = mk([{ set: 'istanbul', seconds: 30 }, { reviews: true, per: 3 }, { qr: true, insta: true }]);
    const out = mergePlaylists(cfg, { screens: [{ items: [{ qr: true, insta: true }, { set: 'istanbul', seconds: 45 }, { reviews: true, per: 2 }] }] }, new Set())!;
    assert.deepEqual(out.screens[0]!.items, [
      { qr: true, insta: true, seconds: DEFAULT_SECONDS },
      { set: 'istanbul', seconds: 45 },
      { reviews: true, per: 2, seconds: DEFAULT_SECONDS },
    ]);
    assert.deepEqual(out.sets, cfg.sets);
    assert.equal(out.instagram, 'divanfreiburg');
  });
});
