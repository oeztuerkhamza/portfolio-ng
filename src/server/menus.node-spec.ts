import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import { ALLERGENS, buildOrder, hoursSpec, openAt, priceText, parseSteps, parseTags, tagsText, demoMenu, localize, menuData, menuText, newTableToken, parseMenuText, photoSrcset, priceCents, publicMenu, renderMenu, type Menu } from './menus';
import { PHOTO_VARIANTS, PHOTO_WIDTHS } from './photo-variants';

/**
 * Tests der Kunden-Speisekarten (/m/<slug>). Der Inhalt kommt aus der
 * Datenbank und landet direkt in HTML — die Maskierung ist das Wichtigste.
 * Ausführen mit `npm run test:server`.
 */

const SRC = `# Vorspeisen | kalt & warm
Tomatensuppe | 6,50 | mit Basilikum
Bruschetta | 7,00

# Hauptgerichte
Schnitzel | 16,90 | mit Pommes | und Salat
Ohne Preis`;

describe('parseMenuText', () => {
  test('Rubriken, Gerichte, Preis und Beschreibung', () => {
    const cats = parseMenuText(SRC);
    assert.equal(cats.length, 2);
    assert.deepEqual(cats[0], {
      title: 'Vorspeisen',
      note: 'kalt & warm',
      items: [
        { name: 'Tomatensuppe', price: '6,50', desc: 'mit Basilikum' },
        { name: 'Bruschetta', price: '7,00', desc: undefined },
      ],
    });
    assert.equal(cats[1]!.items[0]!.desc, 'mit Pommes | und Salat');
    assert.deepEqual(cats[1]!.items[1], { name: 'Ohne Preis', price: undefined, desc: undefined });
  });

  test('Zeilen vor der ersten Rubrik fallen weg', () => {
    assert.deepEqual(parseMenuText('Verirrt | 1\n# A\nB | 2'), [{ title: 'A', note: undefined, items: [{ name: 'B', price: '2', desc: undefined }] }]);
  });

  test('Foto als letzte https-Spalte', () => {
    const [cat] = parseMenuText('# A\nSchäufele | 14,80 | mit Brägele | https://x.de/a.jpg\nKäsespätzle | 12,80 | https://x.de/b.jpg\nNur Text | 1 | siehe https://x.de');
    assert.equal(cat!.items[0]!.img, 'https://x.de/a.jpg');
    assert.equal(cat!.items[0]!.desc, 'mit Brägele');
    assert.equal(cat!.items[1]!.img, 'https://x.de/b.jpg');
    assert.equal(cat!.items[1]!.desc, undefined);
    assert.equal(cat!.items[2]!.img, undefined);
    const once = menuText([cat!]);
    assert.deepEqual(parseMenuText(once)[0], cat);
  });

  test('Text → Karte → Text bleibt stabil', () => {
    const once = menuText(parseMenuText(SRC));
    assert.equal(menuText(parseMenuText(once)), once);
  });

  test('Nummer vor dem Namen: „M4. Salat", „37. Musakka"', () => {
    const [c] = parseMenuText(['# Mittag', 'M4. Salata Spezial | 10,90 | mit Avocado', '37. Musakka | 20,90', '1/8 Wein | 5,50', 'Pide 2. Wahl | 9,00', '206/208. Radler | 3,90'].join('\n'));
    assert.deepEqual(c!.items.map((i) => [i.num, i.name]), [['M4', 'Salata Spezial'], ['37', 'Musakka'], [undefined, '1/8 Wein'], [undefined, 'Pide 2. Wahl'], ['206/208', 'Radler']]);
    const text = menuText([c!]);
    assert.ok(text.includes('M4. Salata Spezial | 10,90'));
    assert.equal(menuText(parseMenuText(text)), text);
  });
});

describe('menuData', () => {
  test('ohne Namen keine Karte', () => {
    assert.equal(menuData({ categories: [] }), null);
    assert.equal(menuData(null), null);
  });

  test('verwirft unsichere Adressen und ungültige Telefonnummern', () => {
    const d = menuData({ name: 'X', logoUrl: 'javascript:alert(1)', reviewUrl: 'http://x.de', phone: 'abc', email: 'kein-mail' })!;
    assert.equal(d.logoUrl, undefined);
    assert.equal(d.reviewUrl, undefined);
    assert.equal(d.phone, undefined);
    assert.equal(d.email, undefined);
    assert.equal(menuData({ name: 'X', reviewUrl: 'https://breisgaudigital.de/r/x' })!.reviewUrl, 'https://breisgaudigital.de/r/x');
  });

  test('Rubriken ohne Titel und Gerichte ohne Namen fallen weg', () => {
    const d = menuData({ name: 'X', categories: [{ title: '', items: [] }, { title: 'A', items: [{ name: '' }, { name: 'B' }] }] })!;
    assert.equal(d.categories.length, 1);
    assert.equal(d.categories[0]!.items.length, 1);
  });
});

const menu = (over: Partial<Menu['data']> = {}, preview = false): Menu => ({
  slug: 'sichelschmiede',
  lang: 'de',
  theme: 'warm',
  preview,
  data: menuData({ name: 'Sichelschmiede', tagline: 'Speisekarte', categories: parseMenuText(SRC), ...over })!,
});

describe('renderMenu', () => {
  test('zeigt Name, Rubriken, Gerichte und Preise', () => {
    const html = renderMenu(menu(), 'https://breisgaudigital.de');
    for (const s of ['Sichelschmiede', 'Vorspeisen', 'Tomatensuppe', '6,50', 'Hauptgerichte', 'href="#k2"']) assert.ok(html.includes(s), s);
    assert.ok(!html.includes('menu-order'));
  });

  test('zeigt die Nummer vor dem Namen, auch in einer Übersetzung', () => {
    const data = menuData({ name: 'X', translations: { en: '# Lunch\nSalad | 10,90' }, categories: [{ title: 'Mittag', items: [{ name: 'Salat', num: 'M1', price: '10,90' }, { name: 'Suppe', num: '<b>' }] }] })!;
    assert.equal(data.categories[0]!.items[0]!.num, 'M1');
    assert.equal(data.categories[0]!.items[1]!.num, undefined);
    assert.equal(menuData({ name: 'X', categories: [{ title: 'Bier', items: [{ name: 'Radler', num: '206/208' }] }] })!.categories[0]!.items[0]!.num, '206/208');
    const m: Menu = { slug: 'x', lang: 'de', theme: 'orient', preview: false, data };
    assert.ok(renderMenu(m, 'https://breisgaudigital.de').includes('<span class="num">M1</span><span class="nt">Salat'));
    assert.ok(renderMenu({ ...m, lang: 'en' }, 'https://breisgaudigital.de', { lang: 'en' } as never).includes('<span class="num">M1</span><span class="nt">Salad'));
  });

  test('maskiert Inhalt aus der Datenbank', () => {
    const html = renderMenu(menu({ name: '<script>x</script>' }));
    assert.ok(!html.includes('<script>x'));
    assert.ok(html.includes('&lt;script&gt;'));
  });

  test('Bewertungsknopf nur mit gültiger Adresse', () => {
    assert.ok(renderMenu(menu({ reviewUrl: 'https://breisgaudigital.de/r/x' })).includes('Bewerten Sie uns auf Google'));
    assert.ok(!renderMenu(menu()).includes('Bewerten Sie uns auf Google'));
  });

  test('Hinweis am Ende in der gewählten Sprache, sonst der der Hauptsprache', () => {
    const tr = { en: '# Starters\nTomato soup', ar: '# مقبلات\nحساء الطماطم' };
    const m = menu({ footnote: 'Alle Preise inkl. MwSt.', footnotes: { en: 'All prices incl. VAT.', xx: 'nope' } as never, translations: tr });
    assert.deepEqual(m.data.footnotes, { en: 'All prices incl. VAT.' });
    assert.ok(renderMenu(m, '').includes('<p class="foot-note">Alle Preise inkl. MwSt.</p>'));
    const en = renderMenu(m, '', { lang: 'en' });
    assert.ok(en.includes('<p class="foot-note">All prices incl. VAT.</p>') && !en.includes('inkl. MwSt.'));
    // Arabisch hat keinen eigenen Hinweis: der deutsche steht da, als Deutsch ausgezeichnet.
    assert.ok(renderMenu(m, '', { lang: 'ar' }).includes('<p class="foot-note" lang="de" dir="auto">Alle Preise inkl. MwSt.</p>'));
    assert.equal(menuData({ name: 'X', footnotes: { en: 'x'.repeat(700) } })!.footnotes!.en!.length, 600);
    assert.equal(menuData({ name: 'X', footnotes: 'nur Text' })!.footnotes, undefined);
  });

  test('Bildnachweis-Link nur mit https-Adresse', () => {
    assert.equal(menuData({ name: 'X', creditsUrl: 'http://x.de/b.html' })!.creditsUrl, undefined);
    const html = renderMenu(menu({ creditsUrl: 'https://breisgaudigital.de/menu/x/bildnachweis.html' }));
    assert.ok(html.includes('href="https://breisgaudigital.de/menu/x/bildnachweis.html"'));
    assert.ok(html.includes('Bildnachweis'));
    assert.ok(!renderMenu(menu()).includes('Bildnachweis'));
  });

  test('Theme „orient" bringt eigene Regeln mit, die anderen nicht', () => {
    const orient = renderMenu({ ...menu(), theme: 'orient' });
    assert.ok(orient.includes('.hero::before'));
    assert.ok(orient.includes('data:image/svg+xml,'));
    assert.ok(!renderMenu(menu()).includes('.hero::before'));
  });

  test('Divan: Fotos des Gastraums hinter dem Kopf, nur bei der Divan-Karte', () => {
    const divan = renderMenu({ ...menu(), slug: 'divan', theme: 'orient' });
    assert.ok(divan.includes('<div class="dshow"'));
    for (const n of ['tisch-vorhang', 'tische-theke', 'wandbild-derwische']) assert.ok(divan.includes(`/menu/divan/${n}.webp`), n);
    assert.ok(!renderMenu({ ...menu(), theme: 'orient' }).includes('<div class="dshow"'));
  });

  test('Theme „kebap": Glut im Kopf, Logo statt Schriftzug, eigener Eingang ohne die Türen von „orient"', () => {
    const kebap = renderMenu({ ...menu({ logoUrl: 'https://breisgaudigital.de/menu/x/logo.png' }), theme: 'kebap' });
    assert.ok(kebap.includes('<div class="embers" aria-hidden="true">'));
    assert.ok(kebap.includes('.logo+h1{'));
    assert.ok(kebap.includes('<div class="intro" aria-hidden="true"><div class="embers">'));
    assert.ok(kebap.includes('<span class="kmark"><img class="klogo" src="https://breisgaudigital.de/menu/x/logo.png" alt="" /></span>'));
    const kLogo = kebap.match(/@keyframes kLogo\{[^\n]*\}\}/)?.[0] ?? '';
    assert.ok(kLogo && !kLogo.includes('filter'), 'kein animierter filter am Logo: Safari zeichnet es sonst als weißes Rechteck');
    assert.ok(kebap.includes('sessionStorage.getItem(k)'), 'beim Sprachwechsel kein Vorhang');
    assert.ok(!kebap.includes('class="door'));
    assert.ok(renderMenu({ ...menu(), theme: 'kebap' }).includes('<span class="kname">'), 'ohne Logo der Name');
    assert.ok(!renderMenu(menu()).includes('class="embers"'));
  });

  test('Arabisch und Russisch als Übersetzung, Arabisch von rechts nach links', () => {
    const d = { translations: { ar: '# مقبلات\nحساء الطماطم | | بالريحان', ru: '# Закуски\nТоматный суп | | с базиликом' } };
    const ar = renderMenu(menu(d), 'https://breisgaudigital.de', { lang: 'ar' });
    assert.ok(ar.includes('<html lang="ar" dir="rtl">'));
    assert.ok(ar.includes('حساء الطماطم'));
    assert.ok(ar.includes('6,50'));
    const ru = renderMenu(menu(d), 'https://breisgaudigital.de', { lang: 'ru' });
    assert.ok(ru.includes('<html lang="ru">'));
    assert.ok(ru.includes('Томатный суп'));
    assert.ok(ru.includes('Русский') && ru.includes('العربية'));
  });

  test('Rubriken zuklappbar, sonst wie bisher offen', () => {
    const open = renderMenu(menu());
    assert.ok(!open.includes('<details class="cat"'));
    assert.ok(open.includes('<section><h2 id="k1">Vorspeisen</h2>'));
    const fold = renderMenu(menu({ sections: 'collapsed' }));
    assert.ok(fold.includes('<details class="cat" name="cats"><summary><h2 id="k1">Vorspeisen</h2><span class="cnt">2</span></summary>'));
    assert.equal(fold.split('<details class="cat"').length - 1, 2);
    assert.ok(fold.includes('</ul></details></section>'));
    assert.equal(menuData({ name: 'X', sections: 'irgendwas' })!.sections, undefined);
  });

  test('Schritt-für-Schritt-Auswahl nur mit gültigen Schritten', () => {
    assert.deepEqual(parseSteps('start:1; main:2', 2), [{ kind: 'start', cats: [0] }, { kind: 'main', cats: [1] }]);
    assert.deepEqual(parseSteps('start:1-3, 5; bogus:2; drinks:9; main:2-1', 5), [{ kind: 'start', cats: [0, 1, 2, 4] }]);
    assert.deepEqual(parseSteps(undefined, 3), []);
    assert.ok(!renderMenu(menu()).includes('id="wiz"'));
    const html = renderMenu(menu({ steps: 'start:1; main:2' }), 'https://breisgaudigital.de');
    assert.ok(html.includes('<button type="button" class="btn" id="wopen" hidden>Menü</button>'));
    assert.ok(html.includes('data-t="Vorspeisen"') && html.includes('data-t="Hauptgerichte"') && html.includes('data-t="Ihre Auswahl"'));
    assert.equal(html.split('class="wi"').length - 1, 4);
    assert.ok(html.includes('data-c="650" data-p="6,50"'));
    assert.ok(!html.includes('id="wsend"'));
  });

  test('Schritt-für-Schritt-Auswahl bestellt nur mit Tischkürzel', () => {
    const html = renderMenu(menu({ steps: 'start:1-2' }), 'https://breisgaudigital.de', { table: { label: '4', token: 'abc' } });
    assert.ok(html.includes('id="wsend"'));
    assert.ok(html.includes('"t":"abc"'));
  });

  test('Rubrikbild: Textformat, nur https, Bildkarte oder Banner', () => {
    const cats = parseMenuText('# Vorspeisen | kalt | https://x.de/v.jpg\nSuppe | 5\n\n# Salate | https://x.de/s.jpg\nGrün | 4\n\n# Dessert\nEis | 3');
    assert.equal(cats[0]!.img, 'https://x.de/v.jpg');
    assert.equal(cats[0]!.note, 'kalt');
    assert.equal(cats[1]!.img, 'https://x.de/s.jpg');
    assert.equal(cats[1]!.note, undefined);
    assert.ok(menuText(cats).startsWith('# Vorspeisen | kalt | https://x.de/v.jpg\n'));
    assert.equal(menuData({ name: 'X', categories: [{ title: 'A', img: 'http://x.de/a.jpg', items: [{ name: 'B' }] }] })!.categories[0]!.img, undefined);
    const fold = renderMenu(menu({ categories: cats, sections: 'collapsed' }));
    assert.ok(fold.includes('<details class="cat card" name="cats"><summary><span class="ci"><img src="https://x.de/v.jpg"'));
    assert.ok(fold.includes('<details class="cat card" name="cats"><summary><h2 id="k3">Dessert</h2>'));
    const open = renderMenu(menu({ categories: cats }));
    assert.ok(open.includes('<section><span class="cban"><img src="https://x.de/v.jpg"'));
    assert.ok(!renderMenu(menu({ sections: 'collapsed' })).includes('cat card'));
  });

  test('leere Karte und Vorschau', () => {
    const html = renderMenu(menu({ categories: [] }, true));
    assert.ok(html.includes('wird gerade vorbereitet'));
    assert.ok(html.includes('role="status"'));
  });

  test('Gerichtfoto nur mit https-Adresse', () => {
    const html = renderMenu(menu({ categories: [{ title: 'A', items: [{ name: 'X', img: 'https://x.de/a.jpg' }, { name: 'Y', img: 'javascript:1' }] }] }));
    assert.ok(html.includes('src="https://x.de/a.jpg"'));
    assert.ok(!html.includes('javascript:1'));
  });

  test('noindex', () => {
    assert.ok(renderMenu(menu()).includes('noindex'));
  });
});

describe('demoMenu', () => {
  test('Beispielkarte ist gültig, mit Fotos auf der eigenen Domain', () => {
    const m = demoMenu('https://breisgau-digital.de');
    assert.equal(menuData(m.data)?.categories.length, m.data.categories.length);
    const html = renderMenu(m, 'https://breisgau-digital.de');
    assert.ok(html.includes('src="https://breisgau-digital.de/demo-menu/suppe.svg"'));
    assert.ok(html.includes('alle Gerichte und Preise sind erfunden'));
  });
});

describe('Übersetzungen', () => {
  const base = menuData({
    name: 'Test',
    translations: { en: '# Starters\nTomato soup | 99 | with basil' },
    categories: parseMenuText('# Vorspeisen\nTomatensuppe | 6,50 | mit Basilikum | https://x.de/s.jpg\nBrot | 2,00'),
  })!;

  test('Texte aus der Übersetzung, Preis und Foto vom Original', () => {
    const [cat] = localize(base, 'en');
    assert.equal(cat!.title, 'Starters');
    assert.equal(cat!.items[0]!.name, 'Tomato soup');
    assert.equal(cat!.items[0]!.price, '6,50');
    assert.equal(cat!.items[0]!.img, 'https://x.de/s.jpg');
  });

  test('fehlende Zeilen bleiben im Original', () => {
    assert.equal(localize(base, 'en')[0]!.items[1]!.name, 'Brot');
    assert.deepEqual(localize(base, 'tr'), base.categories);
  });

  test('?l= wählt nur angebotene Sprachen', () => {
    const menu: Menu = { slug: 'x', lang: 'de', theme: 'warm', preview: false, data: base };
    assert.match(renderMenu(menu, '', { lang: 'en' }), /Tomato soup/);
    assert.match(renderMenu(menu, '', { lang: 'tr' }), /Tomatensuppe/);
    assert.match(renderMenu(menu, '', { lang: '<script>' }), /Tomatensuppe/);
    assert.match(renderMenu(menu), /hreflang="en"/);
  });
});

describe('Bestellen am Tisch', () => {
  const data = menuData({
    name: 'Test',
    categories: parseMenuText('# A\nSuppe | 6,50\nSchäufele | 21,90 | mit Brägele\nWein | 0,2 l 4,80'),
  })!;
  const menu: Menu = { slug: 'x', lang: 'de', theme: 'warm', preview: false, data };

  test('Preise in Cent; unklare Preise ergeben keine Summe', () => {
    assert.equal(priceCents('21,90'), 2190);
    assert.equal(priceCents('7'), 700);
    assert.equal(priceCents('5,5 €'), 550);
    assert.equal(priceCents('ab 12'), null);
    assert.equal(priceCents('0,2 l 4,80'), null);
    assert.equal(priceCents(undefined), null);
  });

  test('gültige Bestellung: Preise von der Karte, nicht vom Gast', () => {
    const o = buildOrder(data, { items: [{ name: 'Suppe', qty: 2, price: '0,01' }, { name: 'Schäufele', qty: 1 }], note: ' ohne Zwiebeln ' })!;
    assert.deepEqual(o.lines, [{ name: 'Suppe', price: '6,50', qty: 2 }, { name: 'Schäufele', price: '21,90', qty: 1 }]);
    assert.equal(o.totalCents, 2 * 650 + 2190);
    assert.equal(o.note, 'ohne Zwiebeln');
    assert.equal(buildOrder(data, { items: [{ name: 'Wein', qty: 1 }] })!.totalCents, null);
  });

  test('abgelehnt: unbekanntes Gericht, doppelt, Menge, leer, zu viel', () => {
    assert.equal(buildOrder(data, { items: [{ name: 'Pizza', qty: 1 }] }), null);
    assert.equal(buildOrder(data, { items: [{ name: 'Suppe', qty: 1 }, { name: 'Suppe', qty: 1 }] }), null);
    for (const qty of [0, -1, 1.5, 21, '2', null]) assert.equal(buildOrder(data, { items: [{ name: 'Suppe', qty }] }), null);
    assert.equal(buildOrder(data, { items: [] }), null);
    assert.equal(buildOrder(data, {}), null);
    assert.equal(buildOrder(data, null), null);
    assert.equal(buildOrder(data, { items: [{ name: 'Suppe', qty: 20 }, { name: 'Schäufele', qty: 20 }, { name: 'Wein', qty: 20 }, { name: 'Suppe', qty: 1 }] }), null);
  });

  test('Gesamtmenge ist begrenzt', () => {
    assert.equal(buildOrder(data, { items: [{ name: 'Suppe', qty: 20 }, { name: 'Schäufele', qty: 20 }, { name: 'Wein', qty: 20 }] })!.lines.length, 3);
    assert.equal(buildOrder(data, { items: [{ name: 'Suppe', qty: 20 }, { name: 'Schäufele', qty: 20 }, { name: 'Wein', qty: 20 }, { name: 'X', qty: 1 }] }), null);
  });

  test('Bestell-Knöpfe nur mit Tischkürzel und nicht in der Vorschau', () => {
    assert.doesNotMatch(renderMenu(menu), /class="add"|menu-order/);
    const html = renderMenu(menu, '', { table: { label: '5', token: 'abc' } });
    assert.match(html, /class="add"/);
    assert.match(html, /menu-order/);
    assert.doesNotMatch(renderMenu({ ...menu, preview: true }, '', { table: { label: '5', token: 'abc' } }), /class="add"/);
  });

  test('Tischname und Kürzel werden maskiert', () => {
    const html = renderMenu(menu, '', { table: { label: '<img src=x onerror=1>', token: '</script><b>' } });
    assert.doesNotMatch(html, /<img src=x/);
    assert.doesNotMatch(html, /<\/script><b>/);
  });

  test('Tischkürzel sind lang und verschieden', () => {
    const a = newTableToken();
    assert.ok(a.length >= 20);
    assert.notEqual(a, newTableToken());
    assert.match(a, /^[A-Za-z0-9_-]+$/);
  });
});

describe('Ernährung und Allergene', () => {
  test('Angaben in eckigen Klammern', () => {
    assert.deepEqual(parseTags('[vegetarisch; Milch, Eier, Gluten]'), { diet: 'vegetarian', allergens: ['gluten', 'eier', 'milch'] });
    assert.deepEqual(parseTags('[vegan]'), { diet: 'vegan' });
    assert.deepEqual(parseTags('[keine]'), { allergens: [] });
    assert.deepEqual(parseTags('[vegan; vegetarisch]'), { diet: 'vegan' });
    assert.deepEqual(parseTags('[Erdnüsse, Schalenfrüchte, Unsinn]'), { allergens: ['erdnuesse', 'schalenfruechte'] });
    assert.deepEqual(parseTags('[]'), {});
  });

  test('Text → Karte → Text bleibt stabil, mit Foto', () => {
    const src = '# A\nSuppe | 5,00 | mit Brot | [vegetarisch; gluten] | https://x.de/s.jpg\nWasser | 2,00 | | [vegan; keine]\nNur Preis | 3,00\nOhne Preis | | | [milch]';
    const [cat] = parseMenuText(src);
    assert.deepEqual(cat!.items[0], { name: 'Suppe', price: '5,00', desc: 'mit Brot', img: 'https://x.de/s.jpg', diet: 'vegetarian', allergens: ['gluten'] });
    assert.deepEqual(cat!.items[1]!.allergens, []);
    assert.equal(cat!.items[2]!.allergens, undefined);
    assert.deepEqual(cat!.items[3]!.allergens, ['milch']);
    const again = parseMenuText(menuText([cat!]));
    assert.deepEqual(again[0], cat);
    assert.equal(tagsText({}), '');
  });

  test('menuData übernimmt nur bekannte Werte', () => {
    const data = menuData({ name: 'T', categories: [{ title: 'A', items: [{ name: 'X', diet: 'vegan', allergens: ['gluten', 'quatsch'] }, { name: 'Y', diet: 'bio' }] }] })!;
    assert.equal(data.categories[0]!.items[0]!.diet, 'vegan');
    assert.deepEqual(data.categories[0]!.items[0]!.allergens, ['gluten']);
    assert.equal(data.categories[0]!.items[1]!.diet, undefined);
    assert.equal(data.categories[0]!.items[1]!.allergens, undefined);
    assert.equal(ALLERGENS.length, 14);
  });

  test('Filterleiste nur, wenn Angaben da sind; Gerichte tragen ihre Angaben', () => {
    const plain = renderMenu({ slug: 'x', lang: 'de', theme: 'warm', preview: false, data: menuData({ name: 'T', categories: parseMenuText('# A\nX | 1') })! });
    assert.doesNotMatch(plain, /class="filters"|FILTER|data-f=/);
    const tagged = renderMenu({ slug: 'x', lang: 'de', theme: 'warm', preview: false, data: menuData({ name: 'T', categories: parseMenuText('# A\nX | 1 | | [vegan; keine]\nY | 2 | | [milch, gluten]\nZ | 3') })! });
    assert.match(tagged, /class="filters"/);
    assert.match(tagged, /data-f="vegan"/);
    assert.match(tagged, /data-d="vegan" data-a=""/);
    assert.match(tagged, /data-a="gluten milch"/);
    assert.match(tagged, /Enthält: Gluten, Milch/);
    assert.match(tagged, /value="gluten"/);
    // Z hat keine Angaben: kein data-a, damit der Filter es nie als „ohne Allergen" zeigt
    assert.ok(/<li><div class="txt"><div class="row"><span class="name">Z/.test(tagged));
  });

  test('nur Ernährung angegeben: keine Allergen-Auswahl', () => {
    const html = renderMenu({ slug: 'x', lang: 'de', theme: 'warm', preview: false, data: menuData({ name: 'T', categories: parseMenuText('# A\nX | 1 | | [vegan]') })! });
    assert.match(html, /data-f="vegetarian"/);
    assert.doesNotMatch(html, /class="al"/);
  });

  test('Demo-Karte zeigt die Filter', () => {
    const html = renderMenu(demoMenu('https://x.de'));
    assert.match(html, /class="filters"/);
    assert.match(html, /ohne Sulfite/);
  });
});

describe('Getränke und Rechts-nach-links', () => {
  const data = menuData({
    name: 'X',
    phone: '0761 2927151',
    steps: 'start:1; drinks:2',
    translations: { ar: '# Food\nSuppe\n\n# Drinks\nWasser' },
    categories: [{ title: 'Essen', items: [{ name: 'Suppe', price: '5,00' }] }, { title: 'Getränke', items: [{ name: 'Wasser', price: '3,00' }] }],
  })!;
  const m: Menu = { slug: 'x', lang: 'de', theme: 'orient', preview: false, data };
  test('Speisen und Getränke zeigen den Originalnamen unter der Übersetzung, fürs Personal', () => {
    const html = renderMenu({ ...m, data: { ...data, translations: { en: '# Food\nSoup | | x\n\n# Drinks\nWater' } } }, 'https://breisgaudigital.de', { lang: 'en' } as never);
    assert.ok(html.includes('<p class="orig" lang="de" dir="ltr">Wasser</p>'));
    assert.ok(html.includes('<p class="orig" lang="de" dir="ltr">Suppe</p>'));
    // Auch auf Arabisch (rechts nach links) und im Assistenten.
    const ar = renderMenu({ ...m, data: { ...data, translations: { ar: '# طعام\nشوربة\n\n# مشروبات\nماء' } } }, 'https://breisgaudigital.de', { lang: 'ar' } as never);
    assert.ok(ar.includes('<p class="orig" lang="de" dir="ltr">Suppe</p>'));
    assert.ok(ar.includes('<span class="wd" lang="de" dir="ltr">Suppe</span>'));
    // In der Hauptsprache steht nichts doppelt.
    assert.ok(!renderMenu(m, 'https://breisgaudigital.de').includes('class="orig"'));
  });
  test('Telefonnummer bleibt auf Arabisch in ihrer Reihenfolge', () => {
    const html = renderMenu(m, 'https://breisgaudigital.de', { lang: 'ar' } as never);
    assert.ok(html.includes('dir="rtl"'));
    assert.ok(html.includes('<bdi dir="ltr">0761 2927151</bdi>'));
  });
});

describe('Rubrik mit Zeitraum (Mittagsmenü)', () => {
  const at = (h: number, m: number) => new Date(Date.UTC(2026, 9, 27, h - 1, m)); // 27.10.2026: MEZ = UTC+1
  test('openAt: nur im Zeitraum, Berliner Zeit', () => {
    assert.equal(openAt('11:30-16:00', at(11, 29)), false);
    assert.equal(openAt('11:30-16:00', at(11, 30)), true);
    assert.equal(openAt('11:30-16:00', at(15, 59)), true);
    assert.equal(openAt('11:30-16:00', at(16, 0)), false);
    assert.equal(openAt('22:00-02:00', at(1, 0)), true);
    assert.equal(openAt(undefined, at(3, 0)), true);
  });
  test('hoursSpec nimmt nur echte Zeiträume', () => {
    assert.equal(hoursSpec('9:05 - 16:00'), '09:05-16:00');
    assert.equal(hoursSpec('25:00-16:00'), undefined);
    assert.equal(hoursSpec('mittags'), undefined);
  });
  test('Textformat: @Zeitraum an der Rubrik', () => {
    const cats = parseMenuText('# Mittag | 10,90 € | @11:30-16:00\nSalat | 10,90');
    assert.equal(cats[0]!.hours, '11:30-16:00');
    assert.equal(cats[0]!.note, '10,90 €');
    assert.equal(menuText(cats).split('\n')[0], '# Mittag | 10,90 € | @11:30-16:00');
  });
  test('Seite: Zeitraum am Titel, außerhalb versteckt, mit Skript zum Nachführen', () => {
    const data = menuData({ name: 'X', categories: [{ title: 'Mittag', hours: '11:30-16:00', items: [{ name: 'Salat' }] }, { title: 'Abend', items: [{ name: 'Suppe' }] }] })!;
    const m: Menu = { slug: 'x', lang: 'de', theme: 'orient', preview: false, data };
    const html = renderMenu(m, 'https://breisgaudigital.de');
    assert.ok(html.includes('<small class="hrs">Täglich 11:30–16:00</small>'));
    assert.ok(html.includes('data-hrs="11:30-16:00"'));
    assert.ok(html.includes('Europe/Berlin'));
    assert.ok(!renderMenu({ ...m, data: menuData({ name: 'X', categories: [{ title: 'Abend', items: [{ name: 'Suppe' }] }] })! }, 'https://breisgaudigital.de').includes('Europe/Berlin'));
  });
});

describe('Assistent: Salate, Getränkewahl, Konten, Euro', () => {
  const data = menuData({
    name: 'X',
    instagramUrl: 'https://www.instagram.com/divanfreiburg/',
    reviewUrl: 'https://www.google.com/search?q=x',
    steps: 'start:1; salad:2; main:3; soft:4; alc:5',
    translations: { en: ['# Starters', 'Soup', '', '# Salads', 'Green', '', '# Mains', 'Schnitzel', '', '# Soft', 'Water', '', '# Wine', 'Red wine'].join('\n') },
    categories: [
      { title: 'Vorspeisen', items: [{ name: 'Suppe', price: '5,00' }] },
      { title: 'Salate', items: [{ name: 'Grün', price: '4,50', img: 'https://x.de/g.jpg' }] },
      { title: 'Hauptgerichte', items: [{ name: 'Schnitzel', num: '12', price: '9,90' }] },
      { title: 'Alkoholfrei', items: [{ name: 'Wasser', price: '3,00' }] },
      { title: 'Wein', items: [{ name: 'Rotwein', price: '0,25 l 6,00' }] },
    ],
  })!;
  const m: Menu = { slug: 'x', lang: 'de', theme: 'orient', preview: false, data };
  const de = renderMenu(m, 'https://breisgaudigital.de');
  const en = renderMenu(m, 'https://breisgaudigital.de', { lang: 'en' } as never);

  test('eigene Schritte für Salate und für alkoholfrei/alkoholisch, davor die Frage', () => {
    for (const k of ['start', 'salad', 'main', 'pick', 'soft', 'alc', 'sum']) assert.ok(de.includes(`data-k="${k}"`), k);
    assert.ok(de.includes('data-t="Was möchten Sie trinken?"'));
    assert.ok(de.includes('class="wchoice" data-go="soft"') && de.includes('class="wchoice" data-go="alc"'));
    assert.ok(de.indexOf('data-k="pick"') < de.indexOf('data-k="soft"'));
  });
  test('ohne Getränkewahl, wenn es nur eine Getränkeart gibt', () => {
    assert.ok(!renderMenu({ ...m, data: { ...data, steps: 'start:1; soft:4' } }, 'https://breisgaudigital.de').includes('data-k="pick"'));
  });
  test('Listen im Assistenten starten zu, nur eine einzige Rubrik im Schritt ist offen; Gerichtfoto groß', () => {
    assert.equal((de.match(/<details class="wcat[^>]*\sopen/g) ?? []).length, 5); // jeder Schritt der Testkarte hat genau eine Rubrik
    const two = renderMenu({ ...m, data: { ...data, steps: 'start:1-2' } }, 'https://breisgaudigital.de');
    assert.ok(!/<details class="wcat[^>]*\sopen/.test(two));
    assert.ok(de.includes('class="wph"'));
  });
  test('Preise mit Euro-Zeichen, Sonderformen bleiben', () => {
    assert.equal(priceText('10,90'), '10,90 €');
    assert.equal(priceText('0,25 l 6,00'), '0,25 l 6,00');
    assert.equal(priceText('10,90 €'), '10,90 €');
    assert.ok(de.includes('<span class="price">9,90 €</span>') && de.includes('<span class="wp">9,90 €</span>'));
  });
  test('Auswahl-Seite trägt die deutschen Namen und Titel mit', () => {
    assert.ok(en.includes('data-tn="Green"') && en.includes('data-n="Grün"'));
    assert.ok(en.includes('<p class="wsub" lang="de" dir="ltr">Ihre Auswahl</p>'));
    assert.ok(en.includes('id="wshowde"'));
    assert.ok(!de.includes('id="wshowde"'));
    assert.ok(en.includes('data-td="Salate"'));
  });
  test('Instagram und Google-Bewertung unter dem Knopf und am Ende der Auswahl', () => {
    assert.equal(de.split('class="social"').length - 1, 2);
    assert.ok(de.indexOf('class="cta"') < de.indexOf('class="nav"'));
    assert.ok(de.includes('href="https://www.instagram.com/divanfreiburg/"') && de.includes('@divanfreiburg'));
    assert.ok(de.includes('href="https://www.google.com/search?q=x"'));
  });
});

describe('Getränkearten im Assistenten', () => {
  const cat = (title: string) => ({ title, items: [{ name: `${title} 1`, price: '4,00' }] });
  const data = menuData({
    name: 'X',
    steps: 'soft:1; beer:2; wine:3-4; spirits:5',
    categories: [cat('Softdrinks'), cat('Bier'), cat('Türkische Weine'), cat('Weine aus Baden'), cat('Aperitif')],
  })!;
  const m: Menu = { slug: 'x', lang: 'de', theme: 'orient', preview: false, data };
  test('Frage mit allen Arten, dann je ein Schritt; Bier, Wein und Spirituosen getrennt', () => {
    const html = renderMenu(m, 'https://breisgaudigital.de');
    assert.equal(html.split('class="wchoice"').length - 1, 4);
    for (const k of ['soft', 'beer', 'wine', 'spirits']) assert.ok(html.includes(`data-go="${k}"`) && html.includes(`data-k="${k}" data-dr="1"`), k);
    assert.ok(html.includes('data-t="Bier"') && html.includes('data-t="Wein"') && html.includes('data-t="Aperitif &amp; Spirituosen"'));
    assert.equal(html.split('data-k="wine" data-dr="1"')[1]!.split('data-k="spirits"')[0]!.split('<details class="wcat').length - 1, 2);
  });
});

describe('Getränkewahl überspringen', () => {
  test('auf der Frage gibt es „Weiter", das ohne Getränk zur Auswahl führt', () => {
    const html = renderMenu(menuFrom('soft:1; beer:2'), 'https://breisgaudigital.de');
    assert.ok(html.includes("return pickI>-1&&(dk[j]||j===pickI)?sumI:j+1}"));
    assert.ok(html.includes("$('wnext').hidden=last;"));
  });
});
function menuFrom(steps: string): Menu {
  const cat = (title: string) => ({ title, items: [{ name: `${title} 1`, price: '4,00' }] });
  return { slug: 'x', lang: 'de', theme: 'orient', preview: false, data: menuData({ name: 'X', steps, categories: [cat('Softdrinks'), cat('Bier')] })! };
}

describe('Nur Schritt für Schritt (stepsOnly)', () => {
  test('keine Liste auf der Seite, nur Knopf und Konten; ohne JavaScript die Liste im noscript', () => {
    const base = menuFrom('soft:1; beer:2');
    const on = renderMenu({ ...base, data: { ...base.data, stepsOnly: true } }, 'https://breisgaudigital.de');
    assert.ok(on.includes('class="cta only"'));
    const outside = on.replace(/<noscript>[\s\S]*?<\/noscript>/, '').replace(/<div id="wiz"[\s\S]*?<\/div>\s*<script type="application\/json" id="wc">/, '');
    assert.ok(!outside.includes('<section'), 'Liste steht nicht auf der Seite');
    assert.ok(on.includes('<noscript>') && on.split('<noscript>')[1]!.includes('<section'));
    assert.ok(!on.includes('class="filters"'));
    assert.ok(renderMenu(base, 'https://breisgaudigital.de').includes('<section'));
  });
  test('ohne Schritte hat stepsOnly keine Wirkung', () => {
    const base = menuFrom('');
    assert.ok(renderMenu({ ...base, data: { ...base.data, stepsOnly: true } }, 'https://breisgaudigital.de').includes('<section'));
  });
});

describe('Eingang (Theme orient)', () => {
  test('Palasttüren nur bei orient; Hinweis bei stepsOnly erst am Ende der Auswahl', () => {
    const base = menuFrom('soft:1; beer:2');
    const data = { ...base.data, stepsOnly: true, footnote: 'Es gilt die aktuelle Karte im Haus.' };
    const html = renderMenu({ ...base, data }, 'https://breisgaudigital.de');
    assert.ok(html.includes('<div class="intro" aria-hidden="true">') && html.includes('class="dust"'));
    assert.ok(html.includes("sessionStorage.getItem(k)"));
    assert.ok(html.includes("closest('.langs a')"), 'beim Sprachwechsel keine Türen');
    assert.ok(renderMenu({ ...base, data }, 'https://breisgaudigital.de', { view: 'full' }).includes('<div class="intro" aria-hidden="true">'), 'auch auf der ganzen Karte');
    const page = html.split('<div id="wiz"')[0]!;
    assert.ok(!page.includes('class="foot-note"'), 'nicht auf der Startseite');
    assert.ok(html.split('<div id="wiz"')[1]!.includes('<p class="foot-note">Es gilt die aktuelle Karte im Haus.</p>'));
    assert.ok(!renderMenu({ ...base, theme: 'warm' }, 'https://breisgaudigital.de').includes('class="intro"'));
  });
});

describe('Zwei Seiten: am Tisch und die ganze Karte', () => {
  const base = menuFrom('soft:1; beer:2');
  const data = { ...base.data, stepsOnly: true, phone: '0761 2927151', address: 'Bertoldstraße 54, 79098 Freiburg' };
  test('am Tisch: nur Assistent, kein Anrufen und keine Anfahrt', () => {
    const html = renderMenu({ ...base, data }, 'https://breisgaudigital.de');
    assert.ok(html.includes('id="wopen"'));
    assert.ok(!html.includes('class="actions"'));
  });
  test('ganze Karte (/karte): Liste von vorn bis hinten, kein Assistent, mit Anrufen und Anfahrt', () => {
    const html = renderMenu({ ...base, data }, 'https://breisgaudigital.de', { view: 'full' });
    assert.ok(!html.includes('id="wiz"') && !html.includes('id="wopen"'));
    assert.ok(html.includes('<section') && html.includes('class="nav"'));
    assert.ok(!html.includes('<noscript>'));
    assert.ok(html.includes('class="actions"') && html.includes('href="tel:07612927151"'));
  });
  test('fullOnly: /m/<slug> ist genau dieselbe Seite wie /m/<slug>/karte', () => {
    const only = menuData({ ...data, sections: 'collapsed', welcome: { de: 'Hallo\nWelt' }, fullOnly: true })!;
    assert.equal(only.fullOnly, true);
    const page = renderMenu({ ...base, data: only }, 'https://breisgaudigital.de');
    assert.equal(page, renderMenu({ ...base, data: only }, 'https://breisgaudigital.de', { view: 'full' }));
    assert.ok(!page.includes('id="wopen"') && !page.includes('<details class="cat') && !page.includes('class="welcome"'));
    assert.ok(page.includes('class="actions"'));
  });
  test('Zusatzstoffe: am Gericht in der Sprache des Gastes, im Textformat des Portals erhalten', () => {
    const cats = parseMenuText('# A\nX | 1 | | [milch; phosphat, konservierungsstoff]\nY | 2');
    assert.deepEqual(cats[0]!.items[0]!.additives, ['konservierungsstoff', 'phosphat']);
    assert.deepEqual(cats[0]!.items[0]!.allergens, ['milch']);
    assert.ok(!('additives' in cats[0]!.items[1]!));
    assert.deepEqual(parseMenuText(menuText(cats)), cats);
    const stored = menuData({ name: 'T', categories: [{ title: 'A', items: [{ name: 'X', additives: ['phosphat', 'unsinn', 'farbstoff'] }] }] })!;
    assert.deepEqual(stored.categories[0]!.items[0]!.additives, ['farbstoff', 'phosphat']);
    const tr = renderMenu({ slug: 'x', lang: 'de', theme: 'warm', preview: false, data: { ...stored, translations: { tr: '# A\nX' } } }, 'https://breisgaudigital.de', { lang: 'tr' });
    assert.ok(tr.includes('<p class="contains">Katkı maddeleri: renklendirici, fosfat</p>'));
    assert.ok(renderMenu({ slug: 'x', lang: 'de', theme: 'warm', preview: false, data: stored }).includes('Zusatzstoffe: mit Farbstoff, mit Phosphat'));
  });
  test('ganze Karte: Rubriken offen, auch wenn sie sonst zugeklappt sind', () => {
    const folded = { ...base, data: { ...data, stepsOnly: false, sections: 'collapsed' as const } };
    assert.ok(renderMenu(folded, 'https://breisgaudigital.de').includes('<details class="cat'));
    assert.ok(!renderMenu(folded, 'https://breisgaudigital.de', { view: 'full' }).includes('<details class="cat'));
  });
  test('allergenFilter false: Allergene am Gericht und Hinweis, aber kein Filter; gespeichert bleibt es', () => {
    const cats = [{ title: 'A', items: [{ name: 'X', allergens: ['gluten', 'milch'] }] }, { title: 'B', items: [{ name: 'Y' }] }];
    const stored = menuData({ name: 'T', allergenFilter: false, categories: cats })!;
    assert.equal(stored.allergenFilter, false);
    const html = renderMenu({ slug: 'x', lang: 'en', theme: 'orient', preview: false, data: stored }, 'https://breisgaudigital.de', { view: 'full' });
    assert.ok(html.includes('<p class="contains">Contains: Gluten, Milk</p>'));
    assert.ok(html.includes('A missing entry does not mean'));
    assert.ok(!html.includes('class="filters"'));
    const withFilter = renderMenu({ slug: 'x', lang: 'en', theme: 'orient', preview: false, data: menuData({ name: 'T', categories: cats })! }, 'https://breisgaudigital.de', { view: 'full' });
    assert.ok(withFilter.includes('class="filters"') && !withFilter.includes('A missing entry does not mean'));
  });
  test('Theme schmiede mit Logo: Schriftzug statt Namen, Siegel bleibt', () => {
    const logo = 'https://breisgau-digital.de/menu/sichelschmiede/schriftzug.webp';
    const html = renderMenu({ slug: 'x', lang: 'de', theme: 'schmiede', preview: false, data: menuData({ name: 'Sichelschmiede', logoUrl: logo, categories: [{ title: 'A', items: [{ name: 'X' }] }] })! });
    assert.ok(html.includes(`<h1 class="wmh"><img class="wm" src="${logo}" alt="Sichelschmiede" /></h1>`));
    assert.ok(html.includes(`<img class="sname wm" src="${logo}" alt="" />`));
    assert.ok(html.includes('class="seal"') && !html.includes('class="logo"'));
    const warm = renderMenu({ slug: 'x', lang: 'de', theme: 'warm', preview: false, data: menuData({ name: 'S', logoUrl: logo, categories: [{ title: 'A', items: [{ name: 'X' }] }] })! });
    assert.ok(warm.includes('class="logo"') && warm.includes('<h1>S</h1>'));
  });
  test('allergenCodes: Kürzel am Gericht, Erklärung am Ende nur mit den vorkommenden Kürzeln', () => {
    const cats = [{ title: 'A', items: [{ name: 'X', allergens: ['milch', 'gluten'], additives: ['phosphat', 'farbstoff'] }, { name: 'Y' }] }];
    const stored = menuData({ name: 'T', allergenCodes: true, allergenFilter: false, footnote: 'Fuß', categories: cats })!;
    assert.equal(stored.allergenCodes, true);
    const html = renderMenu({ slug: 'x', lang: 'de', theme: 'schmiede', preview: false, data: stored }, 'https://breisgaudigital.de', { view: 'full' });
    assert.ok(html.includes('<sup class="codes" dir="ltr">A, G · 1, 8</sup>'));
    assert.ok(!html.includes('<p class="contains">'));
    assert.ok(html.includes('<dt>A</dt><dd>Gluten</dd>') && html.includes('<dt>G</dt><dd>Milch</dd>') && !html.includes('<dt>C</dt>'));
    assert.ok(html.includes('<dt>1</dt><dd>mit Farbstoff</dd>') && html.includes('<dt>8</dt><dd>mit Phosphat</dd>'));
    assert.ok(html.indexOf('class="legend"') < html.indexOf('class="foot-note"'));
    assert.equal(html.split('Fehlt eine Angabe').length - 1, 1);
    const tr = renderMenu({ slug: 'x', lang: 'de', theme: 'schmiede', preview: false, data: { ...stored, translations: { tr: '# A\nX\nY' } } }, 'https://breisgaudigital.de', { view: 'full', lang: 'tr' });
    assert.ok(tr.includes('<dt>G</dt><dd>Süt</dd>') && tr.includes('<dt>1</dt><dd>renklendirici</dd>'));
    const none = renderMenu({ slug: 'x', lang: 'de', theme: 'schmiede', preview: false, data: menuData({ name: 'T', allergenCodes: true, categories: [{ title: 'A', items: [{ name: 'Y' }] }] })! });
    assert.ok(!none.includes('class="legend"'));
  });
  test('Kürzel der Hauskarte stehen wörtlich hinter dem Namen, auch übersetzt', () => {
    const d = menuData({ name: 'T', categories: [{ title: 'A', items: [{ name: 'X', marks: '2,9, A,L' }, { name: 'Y', marks: '<b>' }, { name: 'Z', marks: '3,A,M-T' }, { name: 'Q', marks: 'A--T' }] }] })!;
    assert.equal(d.categories[0]!.items[0]!.marks, '2, 9, A, L');
    assert.equal(d.categories[0]!.items[1]!.marks, undefined);
    assert.equal(d.categories[0]!.items[2]!.marks, '3, A, M-T');
    assert.equal(d.categories[0]!.items[3]!.marks, undefined);
    const html = renderMenu({ slug: 'x', lang: 'de', theme: 'schmiede', preview: false, data: { ...d, translations: { en: '# A\nX2\nY2' } } }, 'https://breisgaudigital.de', { view: 'full', lang: 'en' });
    assert.ok(html.includes('X2<sup class="codes" dir="ltr">2, 9, A, L</sup>'));
  });
  test('ganze Karte: Instagram und Google haben auch ohne Assistent ihre feste Größe', () => {
    const html = renderMenu({ ...base, data: { ...data, instagramUrl: 'https://www.instagram.com/x' } }, 'https://breisgaudigital.de', { view: 'full' });
    assert.ok(html.includes('class="social"') && html.includes('.social .ico{flex:0 0 auto;width:24px;height:24px}'));
  });
});

describe('Begrüßung und Mittagsmenü als erster Schritt', () => {
  const cat = (title: string, extra: object = {}) => ({ title, ...extra, items: [{ name: `${title} 1`, price: '4,00' }] });
  const data = menuData({
    name: 'X',
    stepsOnly: true,
    steps: 'lunch:1; start:2; soft:3',
    translations: { en: ['# Lunch', 'Lunch 1', '', '# Starters', 'Starter 1', '', '# Soft', 'Soft 1'].join('\n') },
    welcome: { de: 'Willkommen am Feuer.\nAm offenen Grill.', en: 'Welcome to the fire.\nAt the open grill.' },
    categories: [cat('Mittagsmenü', { hours: '00:00-23:59' }), cat('Vorspeisen'), cat('Softdrinks')],
  })!;
  const m: Menu = { slug: 'x', lang: 'de', theme: 'orient', preview: false, data };
  test('Begrüßung je Sprache über dem Knopf, nicht auf der ganzen Karte', () => {
    const de = renderMenu(m, 'https://breisgaudigital.de');
    assert.ok(de.includes('<p class="wel-h">Willkommen am Feuer.</p><p class="wel-t">Am offenen Grill.</p>'));
    assert.ok(de.indexOf('class="welcome"') < de.indexOf('class="cta only"'));
    assert.ok(renderMenu(m, 'https://breisgaudigital.de', { lang: 'en' } as never).includes('Welcome to the fire.'));
    assert.ok(!renderMenu(m, 'https://breisgaudigital.de', { view: 'full' }).includes('class="welcome"'));
  });
  test('Mittagsmenü ist der erste Schritt, solange es offen ist; sonst fällt der Schritt weg', () => {
    const open = renderMenu(m, 'https://breisgaudigital.de');
    assert.ok(open.includes('data-k="lunch"') && open.indexOf('data-k="lunch"') < open.indexOf('data-k="start"'));
    const closedData = { ...data, categories: data.categories.map((c, i) => (i === 0 ? { ...c, hours: openAt('00:00-00:01') ? '12:00-12:01' : '00:00-00:01' } : c)) };
    assert.ok(!renderMenu({ ...m, data: closedData }, 'https://breisgaudigital.de').includes('data-k="lunch"'));
  });
});

describe('Mittagsknopf und Logos', () => {
  const cat = (title: string, extra: object = {}) => ({ title, ...extra, items: [{ name: `${title} 1`, price: '4,00' }] });
  const mk = (hours: string) =>
    menuData({
      name: 'X',
      stepsOnly: true,
      instagramUrl: 'https://www.instagram.com/divanfreiburg/',
      reviewUrl: 'https://www.google.com/search?q=x',
      steps: 'lunch:1; start:2; soft:3',
      categories: [cat('Mittagsmenü', { hours }), cat('Vorspeisen'), cat('Softdrinks')],
    })!;
  const m = (hours: string): Menu => ({ slug: 'x', lang: 'de', theme: 'orient', preview: false, data: mk(hours) });
  test('Mittagsmenü als eigener Knopf unter „Menü", mit Zeitraum; Menü startet ohne Mittagsschritt', () => {
    const html = renderMenu(m('00:00-23:59'), 'https://breisgaudigital.de');
    assert.ok(html.indexOf('id="wopen"') < html.indexOf('id="wlunch"') && html.indexOf('id="wlunch"') < html.indexOf('class="social"'));
    assert.ok(html.includes('data-hrs="00:00-23:59"><span>Mittagsmenü</span><small dir="ltr">Täglich 00:00–23:59</small>'));
    assert.ok(html.includes("o.addEventListener('click',function(){openAt(s0)})"));
    assert.ok(html.includes('if(j===lunchI)return pickI>-1?pickI:sumI'));
  });
  test('außerhalb der Zeit kein Mittagsknopf', () => {
    const closed = openAt('00:00-00:01') ? '12:00-12:01' : '00:00-00:01';
    assert.ok(!renderMenu(m(closed), 'https://breisgaudigital.de').includes('id="wlunch"'));
  });
  test('Instagram- und Google-Logo in den Knöpfen', () => {
    const html = renderMenu(m('00:00-23:59'), 'https://breisgaudigital.de');
    assert.ok(html.includes('<svg class="ico" viewBox="0 0 24 24"'));
    assert.ok(html.includes('<i class="gwrap"><svg class="ico g"'));
  });
});

describe('publicMenu', () => {
  test('übernimmt Karte und Hinweis, lässt Assistent, Begrüßung und Links weg', () => {
    const d = menuData({
      name: 'Divan',
      phone: '0761 1',
      footnote: 'Allergene auf Nachfrage',
      reviewUrl: 'https://g.page/r/x',
      steps: 'main:1',
      welcome: { de: 'Hallo\nWillkommen' },
      allergenFilter: false,
      categories: [{ title: 'Grill', hours: '11:30-16:00', items: [{ num: '37', name: 'Adana', price: '16,90', diet: 'vegan', allergens: ['gluten'] }] }],
    })!;
    const p = publicMenu(d) as unknown as Record<string, unknown>;
    assert.equal(p['name'], 'Divan');
    assert.equal(p['footnote'], 'Allergene auf Nachfrage');
    assert.equal(p['allergenFilter'], false);
    for (const k of ['reviewUrl', 'steps', 'welcome', 'translations', 'instagramUrl']) assert.equal(k in p, false, k);
    assert.deepEqual(publicMenu(d).categories[0]!.items[0], { num: '37', name: 'Adana', price: '16,90', desc: undefined, img: undefined, diet: 'vegan', allergens: ['gluten'] });
    assert.equal(publicMenu(d).categories[0]!.hours, '11:30-16:00');
  });

  test('mit Sprache: Namen aus der Übersetzung, Preise und Allergene vom Original', () => {
    const d = menuData({ name: 'Divan', translations: { en: '# Grill\nAdana kebab | 16,90 | minced lamb skewer' }, categories: [{ title: 'Grill', items: [{ name: 'Adana', price: '16,90', allergens: ['milch'] }] }] })!;
    const it = publicMenu(d, 'en').categories[0]!.items[0]!;
    assert.equal(it.name, 'Adana kebab');
    assert.equal(it.desc, 'minced lamb skewer');
    assert.equal(it.price, '16,90');
    assert.deepEqual(it.allergens, ['milch']);
  });
});

describe('kleine Fotos für die QR-Karte', () => {
  test('Liste passt zu den Dateien (sonst: node scripts/menu-photo-variants.mjs)', () => {
    for (const [path, hash] of Object.entries(PHOTO_VARIANTS)) {
      const file = `public${path}`;
      assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10), hash, `${path} wurde ausgetauscht`);
      const dir = path.slice(0, path.lastIndexOf('/'));
      const name = path.slice(dir.length + 1).replace(/\.[^.]+$/, '');
      for (const w of PHOTO_WIDTHS) assert.ok(existsSync(`public${dir}/klein/${name}-${w}.webp`), `${name}-${w}.webp fehlt`);
    }
  });

  test('srcset nur für eigene, verkleinerte Fotos', () => {
    const [path, hash] = Object.entries(PHOTO_VARIANTS)[0]!;
    const set = photoSrcset(`https://breisgau-digital.de${path}?v=1`);
    assert.match(set, new RegExp(`klein/[^ ]+-480\\.webp\\?h=${hash} 480w, `));
    assert.match(set, / sizes="/);
    assert.equal(photoSrcset('https://example.com' + path), '');
    assert.equal(photoSrcset('https://breisgau-digital.de/menu/x/fotos/neu.jpg'), '');
  });
});
