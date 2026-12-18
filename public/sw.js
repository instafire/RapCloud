const CACHE = 'rapr-v2';
const PRECACHE = ['/', '/index.html', '/assets/manifest.json', '/assets/icon-192.png', '/assets/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  // Drop caches from older worker versions, then take control.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.url.startsWith(self.location.origin) && !e.request.url.includes('/api/')) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
  }
});
