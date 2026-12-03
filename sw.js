// Service worker for the 2027 production calendar PWA.
// Pattern follows codepo8/github-page-pwa (manifest + precache + fetch
// handler), with a network-first strategy so content updates are picked up
// on the next load instead of being pinned to a stale cache:
//   - install: precache the app shell for offline use, then skipWaiting()
//              so the new worker takes over immediately on update
//   - fetch:   same-origin GETs go network-first, updating the cache as we
//              go; on failure fall back to the cache (offline)
//   - activate: drop caches from previous versions, claim clients
// Bump VERSION on each deploy so old caches are cleaned up.

const APP_PREFIX = 'cal2027_';
const VERSION = 'v3';
const CACHE_NAME = APP_PREFIX + VERSION;

// Relative URLs resolve against this script's location, so the same worker
// works at / (localhost) and /2027cal/ (GitHub Pages).
const URLS = [
  './',
  './index.html',
  './css/styles.css',
  './js/calendar.js',
  './favicon.svg',
  './manifest.webmanifest',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/icon-maskable-512.png',
  './img/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(APP_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  // Let cross-origin requests (none expected) go straight to the network.
  if (!request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Keep a fresh copy for offline use.
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) =>
          cached ||
          (request.mode === 'navigate'
            ? caches.match('./index.html')
            : Response.error())
        )
      )
  );
});
