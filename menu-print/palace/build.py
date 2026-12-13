"""Palace – Speisekarte zum Drucken: A4 quer, beidseitig, je Seite drei Spalten (Wickelfalz).

Daten aus menu.json (Stand der Datenbank vom 13.12.2026), Fotos aus public/.
Ausgabe: speisekarte.html; daraus druckt Edge/Chrome headless das PDF (siehe README-Zeile unten).
"""
import html, json, os

here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, 'menu.json'), encoding='utf-8'))
cat = {c['title']: c for c in data['categories']}
e = html.escape
ROOT = '../../public/'
PHOTO = {'fk': ROOT + 'menu/freiburger-kebap/fotos/', 'pl': ROOT + 'tv/palace/fotos/'}


def src(img):
    kind, name = img.split('/', 1)
    return PHOTO[kind] + name


def item(it):
    marks = f'<sup>{e(it["marks"])}</sup>' if it.get('marks') else ''
    diet = ''
    if it.get('diet') == 'vegan':
        diet = '<em class="vg">vegan</em>'
    elif it.get('diet') == 'vegetarian':
        diet = '<em class="vt">vegetarisch</em>'
    desc = f'<small>{e(it["desc"])}</small>' if it.get('desc') else ''
    return f'<li><span class="n">{e(it["name"])}{marks}{diet}</span><i></i><b>{e(it["price"])}</b>{desc}</li>'


def section(title, cols=1, head=None, diet_in_panel=False):
    c = cat[title]
    note = f'<p class="note">{e(c["note"])}</p>' if c.get('note') else ''
    if c.get('sauces'):
        chips = ''.join(f'<span class="sauce"><img src="{src(i["img"])}"><span>{e(i["name"])}</span></span>' for i in c['items'])
        return f'<section class="cat"><h2>{e(head or title)}</h2>{note}<div class="sauces">{chips}</div></section>'
    items = c['items']
    if diet_in_panel:
        items = [{k: v for k, v in it.items() if k != 'diet'} for it in items]
    rows = ''.join(item(it) for it in items)
    extra = f'<p class="extra">{e(c["extra"])}</p>' if c.get('extra') else ''
    return f'<section class="cat"><h2>{e(head or title)}</h2>{note}<ul class="c{cols}">{rows}</ul>{extra}</section>'


def tiles(*picks):
    out = []
    for title, name, caption in picks:
        it = next(i for i in cat[title]['items'] if i['name'] == name and i.get('img'))
        out.append(f'<figure><img src="{src(it["img"])}"><figcaption><span>{e(caption or name)}</span><b>{e(it["price"])} €</b></figcaption></figure>')
    return '<div class="tiles">' + ''.join(out) + '</div>'


LOGO = ROOT + 'tv/palace/logo.png'


def panel(cls, kicker, body, top=''):
    return f'<div class="panel {cls}"><header><img class="lg" src="{LOGO}"><span class="k">{kicker}</span></header>{top}<div class="flow">{body}</div></div>'


# --- Vorderseite: Pizza | Pide, Lahmacun, Box | Titel mit Burgern -------------------------
p1 = panel('dark', 'Pizza',
           section('Pizza'),
           tiles(('Pizza', 'Margherita', None), ('Pizza', 'Diavolo', None), ('Pizza', 'Sucuk', None)))
p2 = panel('dark', 'Pide · Lahmacun · Box',
           section('Pide') + section('Lahmacun') + section('Box', cols=1),
           tiles(('Pide', 'Pide Käse', None), ('Lahmacun', 'Lahmacun Teller', None), ('Pide', 'Pide Spinat', None)))
burger = cat['Smash Burger']
cover = f'''<div class="panel dark cover">
<div class="brand"><img src="{LOGO}"><p>Speisekarte</p></div>
<div class="flow">{section('Smash Burger')}
<div class="menu"><img src="{src(burger['img'])}"><p>{e(burger['menu'])}</p></div>
{section('Beilagen', cols=2)}{section('Saucen')}</div></div>'''

# --- Rückseite: Fleisch | Vegetarisch | Vegan -----------------------------------------------
p4 = panel('dark', 'Schawarma & Teller',
           section('Schawarma Gerichte') + section('Fleisch Teller') + section('Spezialitäten'),
           tiles(('Schawarma Gerichte', 'Schawarma-Hähnchen-Wrap', 'Schawarma-Wrap'), ('Fleisch Teller', 'Fajita-Teller', None), ('Spezialitäten', 'Zinger', None)))
p5 = panel('green', 'Vegetarisch',
           section('Vegetarische Wraps', diet_in_panel=True) + section('Vegetarische Teller', diet_in_panel=True)
           + section('Palace Bowl', diet_in_panel=True) + section('Humus Bowl', diet_in_panel=True) + section('Salate', cols=2),
           tiles(('Vegetarische Teller', 'Falloumi Teller', None), ('Vegetarische Wraps', 'Palace Vegi', None), ('Palace Bowl', 'Halloumi, Falafel, Falloumi, Crispy Vegan oder veganer Drehspieß', 'Palace Bowl')))
legend = ''.join(f'<p>{e(l)}</p>' for l in data['footnote'])
p6 = panel('green vegan', 'Vegan',
           section('Vegane Wraps', diet_in_panel=True) + section('Veganer Lahmacun', diet_in_panel=True)
           + section('Vegane Teller', diet_in_panel=True) + section('Vegane Spezialitäten', diet_in_panel=True)
           + section('Vegane Saucen', diet_in_panel=True) + f'<footer>{legend}</footer>',
           tiles(('Vegane Teller', 'Mix Vegan Teller', None), ('Vegane Wraps', 'Crispy Vegan', 'Crispy Vegan Wrap'), ('Vegane Spezialitäten', 'Zinger', 'Zinger vegan')))

css = open(os.path.join(here, 'menu.css'), encoding='utf-8').read()
page = f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Palace – Speisekarte</title><style>{css}</style></head>
<body><div class="sheet">{p1}{p2}{cover}</div><div class="sheet">{p4}{p5}{p6}</div></body></html>'''
open(os.path.join(here, 'speisekarte.html'), 'w', encoding='utf-8').write(page)
print('ok', len(page))
# PDF: msedge --headless --no-pdf-header-footer --print-to-pdf=Palace-Speisekarte.pdf speisekarte.html
