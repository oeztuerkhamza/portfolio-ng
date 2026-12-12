# Hintergrund für die grünen Bildschirme: Ausschnitte aus den eigenen Fotos (Rucola, Tomaten, Gurke, Petersilie), weich überblendet und unscharf
import sys
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageOps
F = sys.argv[1]; OUT = sys.argv[2]
W, H = 2112, 1188  # etwas größer als 1920x1080, damit das Bild langsam zoomen kann
def crop(name, box):
    return Image.open(f'{F}/{name}.jpg').convert('RGB').crop(box)
# Grundfläche: Rucola mit Tomaten
base = crop('humus-bowl-halloumi', (260, 140, 640, 354)).resize((W, H), Image.LANCZOS)
def blend(img, box, x0, y0, w, h, feather):
    tile = crop(img, box).resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
    d.ellipse((feather, feather, w - feather, h - feather), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(feather / 2))
    base.paste(tile, (x0, y0), m)
blend('humus-bowl-falafel', (420, 120, 760, 311), -300, -260, 1400, 788, 160)   # Rucola oben links
blend('salat-tonno', (260, 440, 560, 609), -200, 620, 1100, 619, 150)          # Gurke unten links
blend('salat-tonno', (380, 60, 620, 195), 1250, 720, 1000, 563, 150)           # Petersilie unten rechts
img = base.filter(ImageFilter.GaussianBlur(14))
img = ImageEnhance.Color(img).enhance(1.1)
img = ImageOps.mirror(img)  # Rucola nach rechts: links liegt das weiße Feld mit der Liste darüber
img.save(OUT, quality=88)
img.resize((960, 540)).save(OUT.replace('.jpg', '-preview.jpg'), quality=85)
