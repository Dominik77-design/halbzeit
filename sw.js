// Offline-Betrieb: alle Dateien liegen im Cache, eine neue Fassung gilt ab dem nächsten vollständigen Start.
const V = 'halbzeit-ec554bc321d9', FILES = ["app.js","eigenstaendig.js","erinnern.js","essen.js","explain.js","figures.js","fonts.css","fonts/archivo-latin-ext.woff2","fonts/archivo-latin.woff2","hase.jpg","icon-180.png","icon-192.png","icon-512.png","index.html","kopf.js","kultur.js","manifest.webmanifest","perle.jpg","plan.js","popkultur.js","sprueche.js","style.css","wanderer.jpg","welle.jpg","ziel.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('halbzeit-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});

/* ---------- Erinnerungen ---------- */
importScripts('sprueche.js');
// Was die App auf dem Gerät hinterlegt: stand = { tag, run, offen, need, bday, am, pm, glas, ziel, plank }, lauf = zuletzt genutzte Themen.
const speicher = f => new Promise(ok => { setTimeout(() => ok(null), 1500); try { const r = indexedDB.open('halbzeit-push', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onerror = () => ok(null); r.onsuccess = () => { try { const t = r.result.transaction('s', 'readwrite'), q = f(t.objectStore('s')); t.oncomplete = () => { ok(q.result); r.result.close(); }; t.onerror = t.onabort = () => { ok(null); r.result.close(); }; } catch { ok(null); } }; } catch { ok(null); } });
const tage = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// Der Challenge-Tag zählt nur, wenn nichts dazwischen fehlt.
function tagNr(c, d) { if (!c || !c.need) return 0; const n = tage(c.tag, d), nr = n === 0 ? c.run + (c.offen ? 1 : 0) : n === 1 && !c.offen ? c.run + 1 : 0; return nr > 0 && nr <= c.need ? nr : 0; }
function geburtstag(b, d) {
  if (!/^\d{4}-\d\d-\d\d$/.test(b || '')) return null; const am = j => { const x = j + b.slice(4); return Number.isNaN(Date.parse(x)) || new Date(x).toISOString().slice(0, 10) !== x ? j + '-03-01' : x; };
  let j = +d.slice(0, 4); if (am(j) < d) j++; return { n: tage(d, am(j)), alter: j - +b.slice(0, 4) };
}
// Überraschung zwischendurch: ein Thema, das gerade passt und zuletzt nicht dran war.
async function zwischen(c, d, std) {
  const neu = c && c.tag === d ? c : null, g = geburtstag(c?.bday, d), nr = tagNr(c, d), T = ['lob', 'strecken', 'bewegung'];
  if (!neu) T.push('wasser'); else if (neu.glas != null) T.push(neu.glas >= neu.ziel ? 'wasserfertig' : 'wasser', ...(neu.glas < neu.ziel ? ['wasser'] : []));
  if (neu?.am) T.push('morgenfertig'); else if (std < 15) T.push('morgen', 'morgen');
  if (nr) T.push('challenge'); if (neu?.plank === false) T.push('plank');
  if (g) { if (!g.n) T.splice(0, T.length, 'jubel'); else T.push('geburtstag', 'geburtstag'); }
  const l = await speicher(s => s.get('lauf')) || { zuletzt: [], z: {} }, frei = T.filter(t => !l.zuletzt.includes(t)), P = frei.length ? frei : T, t = P[Math.floor(Math.random() * P.length)], L = ZWISCHENDURCH[t];
  const i = ((l.z[t] ?? Math.floor(Math.random() * L.length) - 1) + 1) % L.length;
  await speicher(s => s.put({ zuletzt: [t, ...l.zuletzt].slice(0, 3), z: { ...l.z, [t]: i } }, 'lauf'));
  const W = { n: g?.n, tage: g?.n === 1 ? 'Tag' : 'Tage', tage_dativ: g?.n === 1 ? 'Tag' : 'Tagen', alter: g?.alter, nr, need: c?.need }, f = s => s.replace(/\{(\w+)\}/g, (_, k) => W[k]);
  return [f(L[i][0]), f(L[i][1]) + (t === 'wasser' && neu && neu.glas > 0 ? `\nBisher ${neu.glas} von ${neu.ziel} Gläsern.` : '')];
}
self.addEventListener('push', e => e.waitUntil((async () => {
  let p = {}; try { p = e.data.json(); } catch { }
  const h = new Date(), test = p.s === 'test', slot = p.s === 'am' || p.s === 'pm' ? p.s : h.getHours() < 13 ? 'am' : 'pm', d = /^\d{4}-\d\d-\d\d$/.test(p.d) ? p.d : h.toISOString().slice(0, 10);
  let t = 'Halbzeit', b = 'Zehn Minuten für dich?';
  // iOS verlangt zu jeder Push-Nachricht eine sichtbare Mitteilung, deshalb bleibt bei einem Fehler der Standardtext.
  try {
    const c = await speicher(s => s.get('stand'));
    if (/^x\d$/.test(p.s) || test && Math.random() < .5) [t, b] = await zwischen(c, d, h.getHours());
    else { const L = SPRUECHE[slot], i = test ? Math.floor(Math.random() * L.length) : tage('2027-01-02', d), nr = tagNr(c, d); [t, b] = L[((i % L.length) + L.length) % L.length]; if (nr) b += `\nTag ${nr} von ${c.need}.`; }
  } catch { }
  // Ältere Nachrichten räumen das Feld. Jede hat ein eigenes Kennzeichen, sonst würde sie eine alte still ersetzen.
  try { (await self.registration.getNotifications()).forEach(n => n.close()); } catch { }
  await self.registration.showNotification(t, { body: b, icon: 'icon-192.png', tag: `hz-${p.s || slot}-${test ? Date.now() : d}`, lang: 'de' });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0]; if (w) try { return await w.focus(); } catch { } return self.clients.openWindow('./index.html#heute'); })()); });
