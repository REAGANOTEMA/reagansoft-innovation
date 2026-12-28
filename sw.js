/**
 * Reagansoft Innovation service worker (production-safe).
 * - Never caches API/auth/admin responses.
 * - Network-first for navigation.
 * - Cache-first for static assets only.
 */
const CACHE_NAME = 'rsi-app-v4';
const STATIC_EXT = /\.(?:css|js|mjs|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|map|webmanifest)$/i;

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  const isApi = path.includes('/api/') || path.includes('/admin/') || path.includes('/client/') || path.includes('/portal/') || path.includes('/console/');
  if (isApi) return; // never cache private/dynamic API responses

  // Navigation: network-first, fallback to cached shell or offline page.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE_NAME);
        cache.put(req, fresh.clone());
        return fresh;
      } catch (_) {
        const cached = await caches.match(req);
        if (cached) return cached;
        const shell = await caches.match('./index.php') || await caches.match('./');
        if (shell) return shell;
        return new Response('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title></head><body style="font-family:system-ui;padding:2rem;line-height:1.5"><h2>You are offline</h2><p>Reagansoft Innovation could not reach the network. Please reconnect and try again.</p></body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 });
      }
    })());
    return;
  }

  // Static assets: cache-first.
  if (STATIC_EXT.test(path)) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, fresh.clone());
        }
        return fresh;
      } catch (_) {
        return cached || Response.error();
      }
    })());
  }
});
