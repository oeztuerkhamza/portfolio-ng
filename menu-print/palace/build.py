# Palace – Druck-Speisekarte A4 quer (genau 297 × 210 mm, ohne Beschnitt, für den Bürodrucker; ein Blatt beidseitig), gleicher Aufbau wie die Freiburger-Karte:
# Seite 1: Logo, Adresse und Öffnungszeiten links oben, daneben Burger, Schawarma/Teller, Pide/Lahmacun/Box.
# Seite 2: Pizza | vegetarisch (hell) | vegan (grün). Je Seite drei Spalten.
# Daten: menu.json (Stand der Datenbank vom 13.12.2026). Fotos aus public/, Fotokreis wie auf den Bildschirmen.
#   python menu-print/palace/build.py  -> Palace-Speisekarte.pdf (A4) und je Seite eine eigene PDF
# Texte halten rundum mindestens 9 mm Abstand zum Rand, weil Drucker den Rand nicht bedrucken.
# Braucht Chrome, Pillow, segno und pypdf.
import html, json, math, os, pathlib, re, subprocess, tempfile
import segno
from PIL import Image, ImageColor
from pypdf import PdfReader, PdfWriter

here = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.join(here, '..', '..')
PHOTO = {'fk': os.path.join(REPO, 'public', 'menu', 'freiburger-kebap', 'fotos'), 'pl': os.path.join(REPO, 'public', 'tv', 'palace', 'fotos')}
IMG = os.path.join(here, 'img')
os.makedirs(IMG, exist_ok=True)

def read(*p): return open(os.path.join(*p), encoding='utf-8').read()
data = json.loads(read(here, 'menu.json'))
T = {c['title']: c for c in data['categories']}
url = lambda p: pathlib.Path(p).resolve().as_uri()
e = lambda s: html.escape(s, quote=False)

# Lage der Gerichte auf den Fotos, wie auf den Bildschirmen (src/server/tv-bbox.ts)
BBOX = {k: (float(a), float(b), float(c), float(d), col) for k, a, b, c, d, col in
        re.findall(r"'([\w-]+)': \[([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+), '(#\w+)'", read(REPO, 'src', 'server', 'tv-bbox.ts'))}

def circle(img):
    # quadratischer Ausschnitt um das Gericht, wie der Fotokreis auf den Bildschirmen
    kind, fname = img.split('/', 1)
    key = fname.rsplit('.', 1)[0]
    im = Image.open(os.path.join(PHOTO[kind], fname)).convert('RGB')
    iw, ih = im.size
    bb = BBOX.get(key)
    cx, cy, side, bg = iw / 2, ih / 2, min(iw, ih) * 0.9, (230, 220, 218)
    if bb:
        bw, bh = (bb[2] - bb[0]) * iw, (bb[3] - bb[1]) * ih
        cx, cy = (bb[0] + bb[2]) / 2 * iw, (bb[1] + bb[3]) / 2 * ih
        side = max(bw, bh) * 1.04 if max(bw, bh) / min(bw, bh) < 1.25 else math.hypot(bw, bh) * 0.92
        bg = ImageColor.getrgb(bb[4])
    if key in ('tv-lahmacun', 'tv-lahmacun-vegan'):  # auf dem Tisch fotografiert
        side = min(side, iw, ih)
        cx, cy = min(max(cx, side / 2), iw - side / 2), min(max(cy, side / 2), ih - side / 2)
    side = round(side)
    out = Image.new('RGB', (side, side), bg)
    out.paste(im, (round(side / 2 - cx), round(side / 2 - cy)))
    if side > 500: out = out.resize((500, 500), Image.LANCZOS)
    out.save(os.path.join(IMG, key + '.jpg'), quality=90)
    return f'img/{key}.jpg'

# V-Label wie auf der Freiburger-Karte (menu-screens/v-label), auf Wunsch des Inhabers 13.12.2026
VL = os.path.join(REPO, 'menu-screens', 'v-label')
def seal(d, cls='seal'):
    f = {'vegan': 'vegan-kreis', 'vegetarian': 'vegetarisch-kreis'}.get(d)
    if cls == 'tag': f = {'vegan': 'vegan', 'vegetarian': 'vegetarisch'}.get(d)
    return f'<img class="{cls}" src="{url(os.path.join(VL, f + ".png"))}">' if f else ''

VM = '<i class="vm">vegan möglich</i>'
VM_RE = re.compile(r',?\s*auch vegan möglich', re.I)

def same(c):
    d = c['items'][0].get('diet')
    return d if d and all(i.get('diet') == d for i in c['items']) else None

def head(title, c=None):
    d = same(c) if c else None
    if c and not d:  # in den Daten haben die veganen/vegetarischen Kategorien keine diet-Angabe
        d = 'vegan' if c['title'].startswith(('Vegan', 'Vegane')) else 'vegetarian' if c['title'].startswith('Vegetarisch') else None
    tag = seal(d, 'tag')
    return f'<div class="head"><h2>{title}</h2>{tag}</div>'

def note(c): return f'<p class="note">{e(c["note"])}</p>' if c.get('note') else ''

def pills(*texts): return ''.join(f'<span class="pill">{e(t)}</span>' for t in texts if t)

def row(it, c):
    desc = it.get('desc', '')
    vm = bool(VM_RE.search(desc)) or desc.strip().lower() == 'auch vegan möglich'
    desc = '' if desc.strip().lower() == 'auch vegan möglich' else VM_RE.sub('', desc).strip()
    marks = f'<sup>{e(it["marks"].replace(" ", ""))}</sup>' if it.get('marks') else ''
    diet = '' if same(c) else seal(it.get('diet'))
    return (f'<li><span class="n">{e(it["name"])}{marks}{diet}{VM if vm else ""}'
            f'{f"<small>{e(desc)}</small>" if desc else ""}</span><b>{it["price"]} €</b></li>')

def section(title, label=None, pics=()):
    # Fotos unter den Gerichten, nicht neben der Überschrift (Wunsch des Inhabers 14.12.2026)
    c = T[title]
    body = ''.join(row(i, c) for i in c['items'])
    pic = photos(*[(title, n) for n in pics]) if pics else ''
    return f'<section>{head(label or title, c)}{note(c)}<ul>{body}</ul>{pills(c.get("extra"))}{pic}</section>'

def bowl(title, pic=False):
    c = T[title]
    out = ''
    for it in c['items']:
        label = 'Mit Fleisch' if re.search(r'Chicken|Schawarma|Hähnchen|Steak', it['name']) else 'Vegetarisch &amp; vegan'
        out += f'<li><span class="n"><small class="gl">{label}</small>{e(it["name"])}</span><b>{it["price"]} €</b></li>'
    pics = photos((title, c['items'][0]['name'])) if pic else ''
    return f'<section>{head(title)}{pics}{note(c)}<ul>{out}</ul></section>'

def photos(*picks):
    out = ''
    for title, name in picks:
        it = next(i for i in T[title]['items'] if i['name'] == name and i.get('img'))
        out += f'<img src="{circle(it["img"])}">'
    return f'<div class="photos">{out}</div>'

def pizzafotos():
    # nur drei Pizzafotos, beschriftet (Wunsch des Inhabers 14.12.2026)
    its = [i for i in T['Pizza']['items'] if i.get('img') and i['name'] in ('Margherita', 'Spinat', 'Salami')]
    body = ''.join(f'<figure><img src="{circle(i["img"])}"><figcaption>{e(i["name"])}</figcaption></figure>' for i in its)
    return f'<div class="pgrid">{body}</div>'

def sauces():
    its = T['Saucen']['items'] + T['Vegane Saucen']['items']
    body = ''.join(f'<figure><img src="{url(os.path.join(PHOTO["fk"], i["img"].split("/", 1)[1]))}"><figcaption>{e(i["name"])}</figcaption></figure>' for i in its)
    return f'<section>{head("Saucen")}<p class="note">Je Sauce 1,00 €</p><div class="sauces">{body}</div></section>'

def burger():
    c = T['Smash Burger']
    body = ''.join(row(i, c) for i in c['items'])
    menu = f'<div class="menu"><img src="{url(os.path.join(PHOTO["pl"], c["img"].split("/", 1)[1]))}"><span class="pill">{e(c["menu"])}</span></div>'
    return f'<section>{head("Smash Burger", c)}{note(c)}<ul>{body}</ul>{menu}</section>'

def beilagen():
    c = T['Beilagen']
    body = ''.join(row(i, c) for i in c['items'])
    return f'<section class="klein">{head("Beilagen")}<ul class="two">{body}</ul></section>'

def col(body, cls=''): return f'<div class="col {cls}">{body}</div>'

# --- Kopf links oben: Logo, Öffnungszeiten, Telefon, Adresse, QR-Code (nur hier) -------
# QR zur Online-Karte wie auf dem Tischaufsteller (palace-qr-seite-anthrazit-85x55.pdf)
segno.make('https://breisgau-digital.de/m/palace', error='m').save(os.path.join(IMG, 'qr.svg'), scale=10, border=2, dark='#111', light='#fff')
# Logo fürs weiße Papier: die weiße Schrift „PALACE FOOD“ wird dunkel
logo = Image.open(os.path.join(REPO, 'public', 'tv', 'palace', 'logo.png')).convert('RGBA')
logo.putdata([(28, 26, 24, a) if min(r, g, bl) > 200 else (r, g, bl, a) for r, g, bl, a in logo.getdata()])
logo.save(os.path.join(IMG, 'logo-druck.png'))
BRAND = f'''<header>
<img class="logo" src="{url(os.path.join(IMG, 'logo-druck.png'))}">
<div class="info">
<p><em>Öffnungszeiten</em>Mo – Sa 11:00 – 22:00 Uhr<br>So 12:00 – 22:00 Uhr</p>
<p class="tel">0761 48999614</p>
</div>
<figure class="qr"><img src="img/qr.svg"><figcaption>Speisekarte online</figcaption></figure>
<p class="adr">Breisacher Str. 145 · 79110 Freiburg im Breisgau</p>
</header>'''

AL = 'A Weizen · C Gerste · G Krebstiere · H Eier · I Fisch · J Erdnüsse · K Soja · L Milch/Laktose · M-T Schalenfrüchte · U Sesam · V Sellerie · W Senf · X Sulfite · Y Lupinen · Z Weichtiere'
ZU = '1 Farbstoff · 2 Konservierungsstoff · 3 Geschmacksverstärker · 4 Antioxidationsmittel · 5 Phosphat · 6 Süßungsmittel · 7 Phenylalaninquelle · 8 geschwärzt · 9 geschwefelt · 10 gewachst · 11 koffeinhaltig · 12 chininhaltig · 13 Taurin'
em = lambda s: ' · '.join(re.sub(r'^(\S+)', r'<em>\1</em>', x) for x in s.split(' · '))
LEGEND = (f'<footer><p><b>Allergene</b> {em(AL)} &nbsp; <b>Zusatzstoffe</b> {em(ZU)}</p>'
          f'<p>{seal("vegan")} vegan &nbsp; {seal("vegetarian")} vegetarisch &nbsp; {VM} auf Wunsch vegan &nbsp;·&nbsp; '
          'Alle Preise in Euro inkl. MwSt. Ohne Angabe heißt nicht frei davon – bei Allergien bitte das Personal fragen. Fotos sind Beispielfotos.</p></footer>')

# --- Seiten ------------------------------------------------------------------
page1 = ''.join([
    col(BRAND + burger() + beilagen() + sauces()),
    col(section('Schawarma Gerichte', pics=('Schawarma-Hähnchen-Wrap', 'Hähnchen-Sandwich')) +
        section('Fleisch Teller', pics=('Fajita-Teller', 'Crispy-Chicken-Teller')) + section('Spezialitäten', pics=('Zinger', 'Crispy Chicken'))),
    col(section('Pide', pics=('Pide Käse', 'Pide Spinat')) + section('Lahmacun', pics=('Lahmacun Teller', 'Lahmacun')) + section('Box')),
])
pizza = T['Pizza']
half = 14
pcol = lambda its: '<ul>' + ''.join(row(i, pizza) for i in its) + '</ul>'
page2 = ''.join([
    col(f'<section class="pizza">{head("Pizza")}{note(pizza)}<div class="two">{pcol(pizza["items"][:half])}{pcol(pizza["items"][half:])}</div>'
        f'<div>{pills(*pizza["extra"].split(" · "))}</div></section>' + pizzafotos(), 'pz'),
    col(section('Vegetarische Wraps', pics=('Falloumi', 'Palace Vegi')) +
        section('Vegetarische Teller', pics=('Falafel Teller', 'Veggie Teller')) + bowl('Palace Bowl') + bowl('Humus Bowl') + section('Salate'), 'light'),
    col(section('Vegane Wraps', pics=('Crispy Vegan', 'Falafel Vegan')) + section('Vegane Teller', pics=('Mix Vegan Teller', 'Crispy Vegan Teller')) +
        section('Vegane Spezialitäten', label='Vegan Spezial', pics=('Zinger',)) + section('Veganer Lahmacun', label='Vegan Lahmacun', pics=('Lahmacun',)), 'green'),
])

# Pinselstrich aus menu-screens/board.html, damit die Überschriften wie auf dem Fernseher aussehen
board = read(REPO, 'menu-screens', 'board.html')
brush = board[board.index('const brush = (color, seed) => {'):board.index('const brushColor')]
FIT = '<script>const MIN=0.92;' + brush + '''
document.querySelectorAll('h2').forEach((h,i)=>h.style.backgroundImage=brush(h.closest('.light,.green')?'#3dcc3d':'#ffb300',30+i));
const res=[];
document.querySelectorAll('.sheet').forEach(sh=>{
  const cols=[...sh.querySelectorAll('.col')];
  const need=c=>[...c.children].reduce((a,x)=>a+x.offsetHeight,0);
  const room=c=>c.clientHeight-parseFloat(getComputedStyle(c).paddingTop)-parseFloat(getComputedStyle(c).paddingBottom);
  const fits=c=>need(c)<=room(c)-4&&c.scrollWidth<=c.clientWidth+1;
  const ok=()=>cols.every(fits);
  const fit=()=>{let s=1.5;for(;s>0.5;s-=0.01){sh.style.setProperty('--s',s.toFixed(2));if(ok())break;}return s;};
  // Schrift soll groß bleiben: reicht der Platz nicht, fällt in der engsten Spalte die unterste Fotoreihe weg
  let s=fit(), gone=0, out=[];
  while(s<MIN){
    sh.style.setProperty('--s',MIN);
    const c=cols.find(c=>!fits(c)&&c.querySelector('section>.photos')), ph=c&&[...c.querySelectorAll('section>.photos')].pop();
    if(ph)ph.__sec=ph.parentNode;
    if(!ph){s=fit();break;}
    out.push(ph);ph.remove();gone++;s=fit();
  }
  // weggefallene Fotoreihen wieder einsetzen, wo bei dieser Schriftgröße doch Platz ist
  sh.style.setProperty('--s',s.toFixed(2));
  out.reverse().forEach(ph=>{const sec=ph.__sec;sec.appendChild(ph);gone--;if(!ok()){ph.remove();gone++;}});
  // die Pizzaspalte hat mit drei Fotos Platz übrig: dort die Schrift weiter vergrößern
  sh.querySelectorAll('.pz').forEach(c=>{let t=s;for(;t<2.2;t+=0.01){c.style.setProperty('--s',(t+0.01).toFixed(2));if(!fits(c)){c.style.setProperty('--s',t.toFixed(2));break;}}res.push('Pizza '+getComputedStyle(c).getPropertyValue('--s'));});
  res.push(s.toFixed(2)+'/'+ok()+'/ohne '+gone+' Fotoreihen/'+cols.map(c=>Math.round((room(c)-need(c))*25.4/96)).join(','));
});
document.body.dataset.res=res.join(' ');
</script>'''

page = f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Palace – Speisekarte</title><style>{read(here, 'menu.css')}</style></head>
<body><div class="sheet p1"><div class="cols">{page1}</div>{LEGEND}</div><div class="sheet p2"><div class="cols">{page2}</div></div>{FIT}</body></html>'''

out_html = os.path.join(here, 'speisekarte.html')
out_pdf = os.path.join(here, 'Palace-Speisekarte.pdf')
open(out_html, 'w', encoding='utf-8').write(page)
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    base = [CHROME, '--headless', '--disable-gpu', f'--user-data-dir={prof}', '--virtual-time-budget=10000', '--allow-file-access-from-files']
    dom = subprocess.run(base + ['--dump-dom', url(out_html)], capture_output=True, timeout=200).stdout.decode('utf-8', 'replace')
    print('Schrift-Faktor/passt/frei(mm) je Seite:', re.search(r'data-res="([^"]*)"', dom).group(1))
    pathlib.Path(out_pdf).unlink(missing_ok=True)
    subprocess.run(base + ['--no-pdf-header-footer', f'--print-to-pdf={out_pdf}', url(out_html)], capture_output=True, timeout=200)
    if not os.path.exists(out_pdf): raise SystemExit('PDF wurde nicht erzeugt')
w = PdfWriter(clone_from=PdfReader(out_pdf))
for n, p in enumerate(w.pages, 1):  # je Seite auch als eigene Datei
    one = PdfWriter()
    one.add_page(p)
    one.write(out_pdf.replace('.pdf', f'-Seite-{n}.pdf'))
print('ok', len(w.pages), 'Seiten,', round(float(w.pages[0].mediabox.width) * 25.4 / 72, 1), 'x', round(float(w.pages[0].mediabox.height) * 25.4 / 72, 1), 'mm')
