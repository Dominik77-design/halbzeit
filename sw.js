// Offline-Betrieb: alle Dateien liegen im Cache, eine neue Fassung gilt ab dem nächsten vollständigen Start.
const V = 'halbzeit-9428981a1dbe', FILES = ["app.js","eigenstaendig.js","erinnern.js","essen.js","explain.js","figures.js","fonts.css","fonts/archivo-latin-ext.woff2","fonts/archivo-latin.woff2","hase.jpg","icon-180.png","icon-192.png","icon-512.png","index.html","kopf.js","kultur.js","manifest.webmanifest","perle.jpg","plan.js","popkultur.js","sprueche.js","style.css","wanderer.jpg","welle.jpg","ziel.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('halbzeit-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});

/* ---------- Erinnerungen ---------- */
importScripts('sprueche.js');
// Stand der Challenge, den die App hinterlegt hat: { tag, run, offen, need }. Der Tag zählt nur, wenn nichts dazwischen fehlt.
const challenge = () => new Promise(ok => { try { const r = indexedDB.open('halbzeit-push', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onerror = () => ok(null); r.onsuccess = () => { const q = r.result.transaction('s').objectStore('s').get('stand'); q.onsuccess = () => { ok(q.result); r.result.close(); }; q.onerror = () => ok(null); }; setTimeout(() => ok(null), 1500); } catch { ok(null); } });
function tagNr(c, d) {
  if (!c || !c.need) return 0;
  const n = Math.round((Date.parse(d) - Date.parse(c.tag)) / 864e5), nr = n === 0 ? c.run + (c.offen ? 1 : 0) : n === 1 && !c.offen ? c.run + 1 : 0;
  return nr > 0 && nr <= c.need ? nr : 0;
}
self.addEventListener('push', e => e.waitUntil((async () => {
  let p = {}; try { p = e.data.json(); } catch { }
  const h = new Date(), test = p.s === 'test', slot = p.s === 'am' || p.s === 'pm' ? p.s : h.getHours() < 13 ? 'am' : 'pm', d = /^\d{4}-\d\d-\d\d$/.test(p.d) ? p.d : h.toISOString().slice(0, 10);
  const L = SPRUECHE[slot], i = test ? Math.floor(Math.random() * L.length) : Math.round((Date.parse(d) - Date.parse('2027-01-02')) / 864e5), [t, b] = L[((i % L.length) + L.length) % L.length];
  const c = await challenge(), nr = tagNr(c, d);
  // iOS verlangt zu jeder Push-Nachricht eine sichtbare Mitteilung.
  await self.registration.showNotification(t, { body: b + (nr ? `\nTag ${nr} von ${c.need}.` : ''), icon: 'icon-192.png', tag: test ? 'hz-test' : 'hz-' + slot, lang: 'de' });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0]; if (w) try { return await w.focus(); } catch { } return self.clients.openWindow('./index.html#heute'); })()); });
