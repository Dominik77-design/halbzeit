// Offline-Betrieb: alle Dateien liegen im Cache, eine neue Fassung gilt ab dem nächsten vollständigen Start.
const V = 'halbzeit-5687cd978085', FILES = ["app.js","eigenstaendig.js","essen.js","explain.js","figures.js","fonts.css","fonts/archivo-latin-ext.woff2","fonts/archivo-latin.woff2","hase.jpg","icon-180.png","icon-192.png","icon-512.png","index.html","kopf.js","kultur.js","manifest.webmanifest","perle.jpg","plan.js","popkultur.js","style.css","wanderer.jpg","welle.jpg","ziel.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('halbzeit-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
