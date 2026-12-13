/*
 * Service Worker der TV-Menütafeln (/tv/<slug>/<n>, src/server/tv.ts).
 *
 * Damit ein Fernseher auch nach einem Neustart ohne Internet weiterläuft:
 *   - die Tafel selbst: erst Netz, sonst die zuletzt geladene Fassung;
 *   - Bilder, Videos, Blätter: erst Speicher, sonst Netz. Ihre Adressen
 *     ändern sich mit jedem Upload, eine gespeicherte Datei veraltet nie.
 * /api/* geht immer ans Netz: der Stempel muss echt sein.
 */
const CACHE = 'tv-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || Response.error())),
    );
    return;
  }

  // Teilanfragen (Range) nicht anfassen: die Tafel lädt Videos ganz per fetch().
  if (req.headers.has('range')) return;
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok || res.type === 'opaque') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
