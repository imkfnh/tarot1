// 1. XXXXX = your repo name, e.g. 'energy-calculator-v1'.
//    Each repo needs its own name here so the caches don't mix.
//    If a page ever looks stuck on an old version, change v1 to v2.
const CACHE_NAME = 'tarot1-v1';

// 2. XXXXX = every file your page needs to work offline, with ./ in front.
//    Keep './', './index.html', './manifest.json' and the icon as they are.
//    Add one line per extra file (a separate .css, .js, .txt, or image file).
//    If everything is inside index.html, delete the XXXXX line.
//    The icon name must match your file exactly (icon.png vs icon.PNG).
const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
];

// Everything below stays the same in every repo.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Online: get the newest version (and save a copy).
// Offline: use the saved copy.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && (response.ok || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
