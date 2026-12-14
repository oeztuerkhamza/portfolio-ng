import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { localize, type MenuData } from './menus';
import { mergeItems, mergePlaylists } from './tv-api';
import { DEFAULT_SECONDS, MAX_SECONDS, MIN_SECONDS, playlist, renderTvScreen, screenList, screenStamp, stageSize, tvConfig } from './tv';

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

describe('screenStamp', () => {
  const cfg = tvConfig(raw, { categories: 2, videos: new Set([VID]) });
  const videos = [{ id: VID, name: 'Intro', url: 'https://s.supabase.co/v.mp4' }];

  test('neue Preise ändern den Stempel eines Bildschirms mit Seiten', () => {
    assert.notEqual(screenStamp(cfg, 0, 'a', videos, 'b1'), screenStamp(cfg, 0, 'b', videos, 'b1'));
  });

  test('ein Deploy ändert den Stempel', () => {
    assert.notEqual(screenStamp(cfg, 0, 'a', videos, 'b1'), screenStamp(cfg, 0, 'a', videos, 'b2'));
  });

  test('eine fremde Seite ändert ihn nicht', () => {
    const other = { ...cfg, pages: cfg.pages.map((p) => (p.id === 'vegan' ? { ...p, title: 'neu' } : p)) };
    assert.equal(screenStamp(cfg, 0, 'a', videos, 'b'), screenStamp(other, 0, 'a', videos, 'b'));
    assert.notEqual(screenStamp(cfg, 1, 'a', videos, 'b'), screenStamp(other, 1, 'a', videos, 'b'));
  });

  test('Liste für die App: Nummern ab 1', () => {
    assert.deepEqual(screenList(cfg, 'a', videos, 'b').map((s) => [s.n, s.name]), [[1, 'Eins'], [2, 'Bildschirm 2']]);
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
