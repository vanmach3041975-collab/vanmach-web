'use strict';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        if ('caches' in self) {
          const keys = await caches.keys();
          await Promise.all(
            keys
              .filter((k) => k.indexOf('flutter') !== -1)
              .map((k) => caches.delete(k)),
          );
        }
      } catch (_) {}
      try {
        await self.registration.unregister();
      } catch (_) {}
    })(),
  );
});
