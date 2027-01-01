#!/usr/bin/env node
/**
 * SEO-Prüfung der gebauten Website: `npm run build && npm run seo:check`.
 *
 * Findet, was eine Textänderung unbemerkt kaputt macht: eine Seite in der
 * Sitemap, die fehlt oder `noindex` trägt, doppelte Titel, einseitige
 * hreflang-Verweise, tote interne Links, ungültiges JSON-LD und Seiten, die in
 * llms.txt fehlen. Fehler beenden mit 1, Warnungen nicht.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.join('dist', 'breisgau-digital', 'browser');
const ORIGIN = 'https://breisgau-digital.de';
/** Liefert der Server, nicht der Build: Kundenkarten, API, Portale. */
const SERVER_ROUTES = ['/m/', '/api/', '/r/'];
/** Nur deutsche Seiten, die in llms.txt stehen müssen. */
const IN_LLMS = /^\/de\/(ratgeber\/|webdesign\/|[a-z-]+-freiburg$)/;
const TITLE_MAX = 65;
const DESC_MAX = 175;

const errors = [];
const warnings = [];
const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const attrs = (tag) =>
  Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], decode(m[2])]));
const toPath = (url) => decodeURI(new URL(url, ORIGIN).pathname).replace(/\/$/, '') || '/';

function fileFor(p) {
  const base = path.join(DIST, p);
  return [base, `${base}.html`, path.join(base, 'index.html')].find(
    (f) => fs.existsSync(f) && fs.statSync(f).isFile(),
  );
}

const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
const pages = new Map();

for (const url of urls) {
  const p = toPath(url);
  const file = fileFor(p);
  if (!file) {
    errors.push(`${p}: in the sitemap but not built`);
    continue;
  }
  const html = fs.readFileSync(file, 'utf8');
  const tags = (name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map((m) => attrs(m[0]));
  const metas = tags('meta');
  const links = tags('link');
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = metas.find((m) => m.name === 'description')?.content ?? '';
  const canonical = links.find((l) => l.rel === 'canonical')?.href;
  const hreflang = links.filter((l) => l.rel === 'alternate' && l.hreflang);
  pages.set(p, { title, description, hreflang });

  if (!title) errors.push(`${p}: no title`);
  else if ([...title].length > TITLE_MAX) warnings.push(`${p}: title has ${[...title].length} characters`);
  if (!description) errors.push(`${p}: no description`);
  else if ([...description].length > DESC_MAX) warnings.push(`${p}: description has ${[...description].length} characters`);
  if (metas.some((m) => m.name === 'robots' && /noindex/.test(m.content))) errors.push(`${p}: noindex but in the sitemap`);
  if (!canonical || toPath(canonical) !== p) errors.push(`${p}: canonical is ${canonical}`);
  const h1 = (html.match(/<h1\b/g) ?? []).length;
  if (h1 !== 1) errors.push(`${p}: ${h1} h1 elements`);

  const ld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)];
  if (ld.length === 0) errors.push(`${p}: no JSON-LD`);
  for (const [, json] of ld) {
    try {
      JSON.parse(json);
    } catch {
      errors.push(`${p}: invalid JSON-LD`);
    }
  }
  for (const a of tags('a')) {
    if (!a.href?.startsWith('/') || SERVER_ROUTES.some((r) => a.href.startsWith(r))) continue;
    if (!fileFor(toPath(a.href))) errors.push(`${p}: dead link ${a.href}`);
  }
}

for (const field of ['title', 'description']) {
  const seen = new Map();
  for (const [p, page] of pages) {
    if (seen.has(page[field])) errors.push(`${p}: same ${field} as ${seen.get(page[field])}`);
    else seen.set(page[field], p);
  }
}
for (const [p, page] of pages) {
  for (const { href } of page.hreflang) {
    const back = pages.get(toPath(href));
    if (!back) errors.push(`${p}: hreflang to ${href}, which is not in the sitemap`);
    else if (!back.hreflang.some((l) => toPath(l.href) === p)) errors.push(`${p}: ${href} does not link back`);
  }
}

const llms = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8');
for (const p of pages.keys()) {
  if (IN_LLMS.test(p) && !llms.includes(`${ORIGIN}${p})`)) errors.push(`${p}: missing in llms.txt`);
}
for (const [, url] of llms.matchAll(/\((https:\/\/breisgau-digital\.de[^)]*)\)/g)) {
  if (!pages.has(toPath(url))) errors.push(`llms.txt: ${url} is not in the sitemap`);
}
if (/\{preis:/.test(llms)) errors.push('llms.txt: price placeholder not replaced');

for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
console.log(`${pages.size} pages, ${errors.length} errors, ${warnings.length} warnings`);
process.exitCode = errors.length ? 1 : 0;
