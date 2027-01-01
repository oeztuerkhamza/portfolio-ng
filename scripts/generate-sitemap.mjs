// Generates sitemap.xml from the prerendered output.
// Walks dist/breisgau-digital/browser for index.html files and maps each to a URL,
// so the sitemap always reflects exactly what was rendered.
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ORIGIN = 'https://breisgau-digital.de';
const BROWSER_DIR = join('dist', 'breisgau-digital', 'browser');

if (!existsSync(BROWSER_DIR)) {
  console.error(`[sitemap] ${BROWSER_DIR} not found — run the build first.`);
  process.exit(1);
}

/** Recursively collect every directory that contains an index.html. */
function collect(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) collect(full, acc);
    else if (entry === 'index.html') acc.push(dir);
  }
  return acc;
}

// Priority/frequency hints. Paths carry the locale prefix (/de/…); the part
// after it decides the weight.
function meta(path) {
  if (path === '/') return { priority: '1.0', freq: 'weekly' };
  const page = path.replace(/^\/(de|en|tr)(?=\/|$)/, '') || '/';
  if (page === '/') return { priority: '0.9', freq: 'weekly' };
  if (['/leistungen', '/gastronomie', '/digitale-speisekarte', '/digitale-einladung', '/bewertungskarten', '/smart-home', '/wartung', '/digitale-visitenkarte', '/geschenkkarte'].includes(page)) {
    return { priority: '0.9', freq: 'monthly' };
  }
  // Produktseiten der Bewertungskarten: echte Kaufseiten, kein Beiwerk.
  if (page.startsWith('/bewertungskarten/')) return { priority: '0.8', freq: 'monthly' };
  if (['/seo-freiburg', '/webentwicklung-freiburg', '/online-shop-erstellen-freiburg', '/website-relaunch-freiburg'].includes(page)) return { priority: '0.9', freq: 'monthly' };
  if (page.startsWith('/webdesign/')) return { priority: '0.8', freq: 'monthly' };
  if (page === '/ratgeber' || page.startsWith('/ratgeber/')) return { priority: '0.8', freq: 'monthly' };
  if (page === '/projects') return { priority: '0.7', freq: 'monthly' };
  if (page.startsWith('/projects/')) return { priority: '0.6', freq: 'monthly' };
  if (page === '/contact' || page === '/ueber-uns') return { priority: '0.7', freq: 'yearly' };
  return { priority: '0.5', freq: 'yearly' };
}

// Kein <lastmod>: das Baudatum auf jeder Adresse ist kein echtes Änderungsdatum,
// und Google verwirft die Angabe, sobald sie nicht stimmt.
const urls = collect(BROWSER_DIR)
  .map((dir) => {
    const rel = relative(BROWSER_DIR, dir).split(sep).join('/');
    return rel === '' ? '/' : `/${rel}`;
  })
  // Drop 404/error helper folders if any slip in.
  .filter((p) => !p.includes('404'))
  // Admin- und Kundenportal, Bestellstrecke, Kartengestalter und die eigene digitale
  // Visitenkarte (/hamza) gehören nicht in den Suchindex — die Seiten tragen
  // `noindex`, und was noindex ist, darf nicht in der Sitemap stehen.
  .filter((p) => !/^\/admin|^\/kunde(\/|$)|^\/hamza(\/|$)|^\/einladung\/|\/bestellen(\/|$)|\/karte-gestalten(\/|$)/.test(p))
  // Rechtstexte gibt es nur auf Deutsch; /en und /tr zeigen denselben Text
  // und tragen den Canonical auf die deutsche Seite.
  .filter((p) => !/^\/(en|tr)\/(agb|datenschutz|impressum|versand|widerruf)$/.test(p))
  .sort();

const body = urls
  .map((path) => {
    const { priority, freq } = meta(path);
    return `  <url>
    <loc>${ORIGIN}${path === '/' ? '/' : path}</loc>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  })
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

writeFileSync(join(BROWSER_DIR, 'sitemap.xml'), xml);
console.log(`[sitemap] wrote ${urls.length} URLs to ${join(BROWSER_DIR, 'sitemap.xml')}`);

// Preise in llms.txt kommen aus dem Katalog wie überall sonst: {preis:web.from}.
const catalog = JSON.parse(readFileSync(join('src', 'app', 'core', 'data', 'catalog.json'), 'utf8'));
const llmsPath = join(BROWSER_DIR, 'llms.txt');
writeFileSync(
  llmsPath,
  readFileSync(llmsPath, 'utf8').replace(/\{preis:([\w.]+)\}/g, (_, key) => {
    if (typeof catalog[key] !== 'number') throw new Error(`[llms] Preis fehlt im Katalog: ${key}`);
    return `${catalog[key].toLocaleString('de-DE')} €`;
  }),
);
