# Schneidet die V-Label-Zeichen (Lizenz laut Wirt vorhanden) aus einem Bild mit weißem Hintergrund aus.
# Weiß wird durchsichtig (die Zeichen selbst enthalten kein Weiß). Ergebnis je Zeichen:
#   vegan.png / vegetarisch.png       ganzes Zeichen mit Schriftzug
#   vegan-kreis.png / vegetarisch-kreis.png   nur der Kreis, für kleine Stellen neben den Gerichten
# Aufruf: python v-label/ausschneiden.py <bild.png> v-label
import sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
W, H = im.size
px = im.load()
for y in range(H):
    for x in range(W):
        r, g, b, a = px[x, y]
        if a == 0:
            continue
        al = 1 - min(r, g, b) / 255  # Anteil der Farbe vor Weiß
        if al <= 0.02:
            px[x, y] = (0, 0, 0, 0)
            continue
        f = lambda c: max(0, min(255, round((c - (1 - al) * 255) / al)))
        px[x, y] = (f(r), f(g), f(b), round(al * a))

A = im.getchannel('A').load()
def runs(flags, gap=1):
    r, s = [], None
    for i, v in enumerate(flags):
        if v and s is None: s = i
        if not v and s is not None: r.append([s, i - 1]); s = None
    if s is not None: r.append([s, len(flags) - 1])
    return r

logos = [r for r in runs([any(A[x, y] > 40 for y in range(H)) for x in range(W)]) if r[1] - r[0] > 50]
assert len(logos) == 2, logos
for (x0, x1), name in zip(logos, ['vegan', 'vegetarisch']):
    rows = runs([any(A[x, y] > 40 for x in range(x0, x1 + 1)) for y in range(H)])
    im.crop((x0, rows[0][0], x1 + 1, rows[-1][1] + 1)).save(f'{out}/{name}.png')
    if name == 'vegan':
        # oben der gelbe Kreis, darunter abgesetzt das Feld „VEGAN"
        y0, y1 = rows[0]
        im.crop((x0, y0, x1 + 1, y1 + 1)).save(f'{out}/vegan-kreis.png')
    else:
        # im grünen Feld: gelber Ring oben, Schrift „VEGETARISCH" unten
        yellow = lambda p: p[3] > 200 and p[0] > 200 and p[1] > 180 and p[2] < 80
        yr = runs([any(yellow(px[x, y]) for x in range(x0, x1 + 1)) for y in range(rows[0][0], rows[-1][1] + 1)])
        ring = yr[0]
        cy0, cy1 = rows[0][0] + ring[0], rows[0][0] + ring[1]
        xs = [x for x in range(x0, x1 + 1) if any(yellow(px[x, y]) for y in range(cy0, cy1 + 1))]
        cx0, cx1 = min(xs), max(xs)
        m = 8  # grüner Rand um den Ring
        box = (cx0 - m, cy0 - m, cx1 + 1 + m, cy1 + 1 + m)
        disc = im.crop(box)
        mask = Image.new('L', (disc.width * 4, disc.height * 4), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, mask.width - 1, mask.height - 1), fill=255)
        mask = mask.resize(disc.size, Image.LANCZOS)
        disc.putalpha(Image.composite(disc.getchannel('A'), Image.new('L', disc.size, 0), mask))
        disc.save(f'{out}/vegetarisch-kreis.png')
print('ok')
