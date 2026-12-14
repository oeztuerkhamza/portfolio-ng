/**
 * Kleine WebP-Kopien der Gerichtfotos für die QR-Speisekarten (/m/<slug>/karte).
 *
 * Die Originale sind für die TV-Tafeln gemacht (1200–1536 px, 80–340 KB). Auf dem Handy
 * wird ein Foto nur 230–390 px breit gezeigt; die Karte bietet deshalb per srcset 480 px und
 * 960 px an (960 = doppelte Breite für scharfe Retina-Displays), WebP Qualität 82.
 * Die Originale bleiben unverändert und dienen TV und älteren Browsern.
 *
 * Kopien liegen neben dem Original unter klein/<name>-<breite>.webp. Die Liste mit
 * Prüfsumme je Original steht in src/server/photo-variants.ts; die Karte hängt sie als
 * ?h=… an, damit ein ausgetauschtes Foto nicht aus dem Cache kommt.
 *
 * Nach neuen oder ausgetauschten Fotos ausführen: node scripts/menu-photo-variants.mjs
 * (der Server-Test prüft, dass die Liste zu den Dateien passt).
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp from 'sharp';

export const FOLDERS = ['menu/freiburger-kebap/fotos', 'tv/palace/fotos'];
export const WIDTHS = [480, 960];
const QUALITY = 82;
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const PUBLIC = join(ROOT, 'public');

const entries = {};
for (const folder of FOLDERS) {
  const dir = join(PUBLIC, folder);
  const out = join(dir, 'klein');
  mkdirSync(out, { recursive: true });
  const keep = new Set();
  for (const file of readdirSync(dir).sort()) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
    const src = readFileSync(join(dir, file));
    const hash = createHash('sha256').update(src).digest('hex').slice(0, 10);
    const { name } = parse(file);
    for (const w of WIDTHS) {
      const target = join(out, `${name}-${w}.webp`);
      keep.add(`${name}-${w}.webp`);
      const meta = join(out, `${name}-${w}.src`);
      if (existsSync(target) && existsSync(meta) && readFileSync(meta, 'utf8') === hash) continue;
      await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 6, smartSubsample: true }).toFile(target);
      writeFileSync(meta, hash);
    }
    keep.add(`${name}-480.src`).add(`${name}-960.src`);
    entries[`/${folder}/${file}`] = hash;
  }
  for (const f of readdirSync(out)) if (!keep.has(f)) rmSync(join(out, f));
}

const lines = Object.entries(entries).map(([k, v]) => `  '${k}': '${v}',`);
writeFileSync(
  join(ROOT, 'src/server/photo-variants.ts'),
  `// Erzeugt von scripts/menu-photo-variants.mjs — nicht von Hand ändern.\n` +
    `// Pfad des Originals → Prüfsumme; Kopien unter <ordner>/klein/<name>-{${WIDTHS.join(',')}}.webp\n` +
    `export const PHOTO_WIDTHS = [${WIDTHS.join(', ')}] as const;\n` +
    `export const PHOTO_VARIANTS: Record<string, string> = {\n${lines.join('\n')}\n};\n`,
);
console.log(`${Object.keys(entries).length} Fotos, je ${WIDTHS.length} Größen`);
