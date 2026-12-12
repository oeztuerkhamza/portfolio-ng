# Wo liegt das Gericht im Foto? Schreibt bbox.js: je Foto [x0, y0, x1, y1, Hintergrundfarbe] (normiert), damit das TV-Bild darauf zoomen kann.
import glob, json, os
import numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image
out = {}
for p in sorted(glob.glob('../public/menu/freiburger-kebap/fotos/*.jpg')):
    name = os.path.basename(p)[:-4]
    full = Image.open(p).convert('RGB')
    a = np.asarray(full).astype(float); h, w, _ = a.shape
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    if border.std(axis=0).mean() > 22: continue  # Tischfoto: mittig füllen
    bg = np.median(border, axis=0)
    m = np.abs(a - bg).max(axis=2) > 46
    m = ndi.binary_opening(m, iterations=2)
    m = ndi.binary_closing(m, iterations=6)
    lab, n = ndi.label(m)
    if n == 0: continue
    sizes = ndi.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 0.12 * sizes.max()])
    ys, xs = np.where(m)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    if name.startswith(('tv-pizza', 'tv-lahmacun')) and 'teller' not in name:  # rund auf Holzbrett: auf den Fladen selbst zoomen
        g = cv2.GaussianBlur(cv2.cvtColor(np.asarray(full), cv2.COLOR_RGB2GRAY), (9, 9), 2)
        cs = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1.2, minDist=50, param1=110, param2=40, minRadius=int(h * 0.28), maxRadius=int(h * 0.5))
        if cs is not None:
            cx, cy, r = [float(v) for v in cs[0][0]]
            if r < 0.33 * h: r *= 1.15  # nur die Belag-Kreisfläche erkannt: Kruste dazu
            x0, x1, y0, y1 = cx - r, cx + r, cy - r, cy + r
            print(name, 'Kreis', int(cx), int(cy), int(r))
        else: print(name, 'KEIN Kreis')
    out[name] = [round(x0 / w, 3), round(y0 / h, 3), round(x1 / w, 3), round(y1 / h, 3), '#%02x%02x%02x' % tuple(int(c) for c in bg)]
open('bbox.js', 'w').write('window.BBOX = ' + json.dumps(out) + ';\n')
print(len(out), 'Fotos')
