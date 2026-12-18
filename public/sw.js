const CACHE = 'rapr-v3';
const PRECACHE = ['/', '/index.html', '/assets/manifest.json', '/assets/icon-192.png', '/assets/icon-512.png', '/assets/vendor/tailwind.css', '/assets/vendor/js/hammer.min.js', '/assets/vendor/fontawesome/css/all.min.css', '/assets/vendor/fonts/montserrat.css'];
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
