const CACHE_NAME = 'vanmach-static-v3';
const HASHED_ASSET_PATTERN = /\.[a-f0-9]{8,}\.(?:js|mjs|wasm|css|otf|ttf|woff2|webp|png|jpg|jpeg|json)$/i;
const STALE_WHILE_REVALIDATE_PATTERN = /\.(?:webp|png|jpg|jpeg|svg|otf|ttf|woff2)$/i;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k.startsWith('vanmach-'))
          .map((k) => caches.delete(k)),
      ),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/__/') ||
    url.pathname === '/' ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/flutter_bootstrap.js') ||
    url.pathname.endsWith('/pwa-sw.js') ||
    url.pathname.endsWith('/flutter_service_worker.js')
  ) {
    return;
  }

  // Immutable content-hashed assets: cache-first forever
  if (HASHED_ASSET_PATTERN.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const res = await fetch(req);
        if (res && res.status === 200 && res.type === 'basic') {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      }),
    );
    return;
  }

  // Unhashed fonts, icons, WebP covers, and /canvaskit/* runtime:
  // instant cache hit + silent background refresh on next load
  const swr =
    STALE_WHILE_REVALIDATE_PATTERN.test(url.pathname) ||
    url.pathname.startsWith('/canvaskit/');
  if (!swr) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req);
      const networkPromise = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            cache.put(req, res.clone()).catch(() => {});
          }
          return res;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }
      const fresh = await networkPromise;
      return fresh || Response.error();
    }),
  );
});
