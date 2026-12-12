import re, html, json, os
here = os.path.dirname(os.path.abspath(__file__))
h = open(os.path.join(here, 'page.html'), encoding='utf-8').read()

# --- parse live menu page ---------------------------------------------------
cats = []
for sec in re.findall(r'<section[^>]*>(.*?)</section>', h, re.S):
    title = html.unescape(re.search(r'<h2[^>]*>(.*?)</h2>', sec).group(1))
    note = re.search(r'<p class="note">(.*?)</p>', sec)
    note = html.unescape(note.group(1)) if note else ''
    items = []
    for li in re.findall(r'<li.*?</li>', sec, re.S):
        g = lambda p: (lambda m: html.unescape(m.group(1)) if m else '')(re.search(p, li, re.S))
        items.append(dict(name=re.sub(r'<.*','',g(r'class="name">(.*?)</span>\s*<span class="dots')) or g(r'class="name">([^<]*)'), price=g(r'class="price">(.*?)</span>').replace('\xa0', ' '),
                          desc=g(r'class="desc">(.*?)</p>'), img=g(r'<img class="dish" src="[^"]*/fotos/([^"?]+)')))
    cats.append(dict(title=title, note=note, items=items))

# photo overrides from today's migrations (not yet live in the DB)
for c in cats:
    for it in c['items']:
        if c['title'] == 'Vegetarische Wraps' and it['name'] == 'Falloumi': it['img'] = 'tv-wrap-falloumi.jpg'
        if c['title'] == 'Arabische Gerichte' and it['name'] == 'Schawarma Hähnchen-Wrap': it['img'] = 'tv-schawarma-wrap.jpg'
        if c['title'] == 'Arabische Gerichte' and it['name'] == 'Schawarma Hähnchen-Teller': it['img'] = 'tv-schawarma-teller.jpg'

byt = {c['title']: c for c in cats}
for c in cats:
    if c['title'] == 'Lahmacun': pass
print([ (c['title'], len(c['items'])) for c in cats])

FOTO = '../public/menu/freiburger-kebap/fotos/'
e = html.escape

def euro(p): return e(p.replace(' €', '').strip())

def section(c, cols=1, show_desc=True, vegan=False):
    its = c['items']
    rows = []
    dup = {}
    for it in its: dup[it['name']] = dup.get(it['name'], 0) + 1
    for it in its:
        d = it['desc'] if (show_desc and (dup[it['name']] > 1 or c['title'] in DESC_CATS)) else ''
        rows.append(f'<li><span class="n">{e(it["name"])}</span><i></i><b>{euro(it["price"])}</b>' + (f'<small>{e(d)}</small>' if d else '') + '</li>')
    note = f'<p class="note">{e(c["note"])}</p>' if c['note'] else ''
    cls = 'cat veg' if vegan else 'cat'
    return f'<section class="{cls}"><h2>{e(c["title"])}</h2>{note}<ul class="c{cols}">{"".join(rows)}</ul></section>'

DESC_CATS = {'Lahmacun', 'Veganer Lahmacun', 'Spezialitäten', 'Vegane Spezialitäten', 'Arabische Gerichte'}

def tiles(spec):
    out = []
    for title, name, price_override in spec:
        c = byt[title]; it = next(i for i in c['items'] if i['name'] == name)
        out.append(f'<figure><img src="{FOTO}{it["img"]}"><figcaption><span>{e(it["name"])}</span><b>{euro(it["price"])}</b></figcaption></figure>')
    return '<div class="tiles">' + ''.join(out) + '</div>'

T = lambda *a: [(x, y, None) for x, y in a]

ONE = {'Fleisch Wrap','Spezialitäten','Arabische Gerichte','Lahmacun','Veganer Lahmacun','Vegane Spezialitäten','Fleisch Teller'}
S = lambda t: section(byt[t], cols=1 if t in ONE else (3 if t=='Beilagen' else 2), vegan=('Vegan' in t or 'vegan' in t))
p1 = ('Fleisch &amp; Arabisch', tiles(T(('Fleisch Teller', 'Crispy Chicken Teller'), ('Spezialitäten', 'Faijta'), ('Spezialitäten', 'Zinger'))),
      [S(t) for t in ['Fleisch Wrap', 'Fleisch Teller', 'Box', 'Spezialitäten', 'Arabische Gerichte', 'Beilagen']])
p2 = ('Ofen &amp; Pizza', tiles(T(('Pide', 'Pide Käse'), ('Börek', 'Börek Käse'), ('Lahmacun', 'Lahmacun Teller'), ('Pizza', 'Margherita'))),
      [S(t) for t in ['Pide', 'Börek', 'Lahmacun', 'Gözleme', 'Pizza', 'Salat']])
p3 = ('Vegetarisch &amp; Vegan', tiles(T(('Vegetarische Teller', 'Vegi Teller'), ('Vegetarische Teller', 'Falafel Teller'), ('Freiburger Bowl', 'Freiburger Bowl · Falloumi'), ('Vegane Teller', 'Mix Vegan Teller'))),
      [S(t) for t in ['Vegetarische Wraps', 'Vegetarische Teller', 'Freiburger Bowl', 'Humus Bowl', 'Vegane Wraps', 'Vegane Teller', 'Veganer Lahmacun', 'Vegane Spezialitäten']])

def panel(n, head, tl, body, foot=''):
    return f'<div class="panel p{n}"><header><span class="k">{head}</span></header>{tl}<div class="flow">{body}</div>{foot}</div>'

footer = 'Alle Preise in Euro inkl. MwSt. · Allergene und Zusatzstoffe bitte beim Personal erfragen · Fotos sind Symbolbilder'
P1 = panel(1, p1[0], p1[1], ''.join(p1[2]))
P2 = panel(2, p2[0], p2[1], ''.join(p2[2]))
saucen = '<section class="cat"><h2>Saucen</h2><p class="note sc">' + ' · '.join(e(i['name']) for i in byt['Saucen']['items']) + '</p></section>'
P3 = panel(3, p3[0], p3[1], ''.join(p3[2]) + saucen, f'<footer>{footer}</footer>')

css = open(os.path.join(here, 'menu.css'), encoding='utf-8').read()
page = f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Freiburger Kebap – Speisekarte</title><style>{css}</style></head>
<body><div class="sheet">{P1}{P2}{P3}</div></body></html>'''
open(os.path.join(here, 'speisekarte.html'), 'w', encoding='utf-8').write(page)
print('ok', len(page))
