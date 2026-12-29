// Ersetzt die Claude-Umgebung: Speicher auf dem Gerät (IndexedDB, dazu die lokale Kopie der App), Sicherung und Offline-Betrieb.
// Die App selbst (app.js) bleibt dieselbe; sie sieht hier dieselbe Schnittstelle wie auf der Claude-Seite.
{
const KEY = 'fit1010', DAY = /^\d{4}-\d\d-\d\d$/, ROOT = 'data/users/ich/', DAYS = ROOT + 'lists/days/', PROF = ROOT + 'profile';
const wait = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const open = new Promise((ok, no) => {
  const r = indexedDB.open('halbzeit', 1); r.onupgradeneeded = () => r.result.createObjectStore('docs');
  r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; r.onerror = () => no(r.error);
});
const all = async () => { const s = (await open).transaction('docs').objectStore('docs'), [k, v] = await Promise.all([wait(s.getAllKeys()), wait(s.getAll())]); return k.map((x, i) => [x, v[i]]); };
const putAll = async rows => { const t = (await open).transaction('docs', 'readwrite'); rows.forEach(([k, v]) => t.objectStore('docs').put(v, k)); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); };
const local = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return { profile: c?.server?.profile || null, days: c?.server?.days || {}, patch: c?.patch || {} }; } catch { return { profile: null, days: {}, patch: {} }; } };
// Ist die Datenbank leer, die lokale Kopie aber nicht, wird sie daraus wiederhergestellt, damit der leere Stand nichts überschreibt.
const ready = (async () => { if ((await all()).length) return; const l = local(), rows = Object.entries(l.days).map(([d, x]) => [DAYS + d, { ...x, date: d }]); if (l.profile) rows.push([PROF, l.profile]); if (rows.length) await putAll(rows); })();
ready.catch(() => { });
const rows = async () => { await ready; return all(); };
const meta = { fromCache: false };
const doc = p => ({
  onSnapshot(n, err) { rows().then(r => { const v = r.find(([k]) => k === p)?.[1]; n({ id: p.split('/').pop(), exists: !!v, data: () => v, metadata: meta }); }).catch(e => err?.(e)); return () => { }; },
  async set(v) { await ready; await putAll([[p, JSON.parse(JSON.stringify(v))]]); }
});
const collection = p => { const c = { doc: i => doc(p + '/' + i), orderBy: () => c, limit: () => c, onSnapshot(n, err) { rows().then(r => n({ docs: r.filter(([k]) => k.startsWith(p + '/')).map(([k, v]) => ({ id: k.slice(p.length + 1), data: () => v })), metadata: meta })).catch(e => err?.(e)); return () => { }; } }; return c; };

async function save({ filename, data }) {
  const type = filename.endsWith('.json') ? 'application/json' : 'text/csv', f = new File([data], filename, { type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') throw { code: 'declined' }; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
window.claude = { use: async n => n === 'db' ? { doc, collection } : n === 'user' ? { id: async () => 'ich' } : n === 'downloads' ? { save } : null };

/* ---------- Sicherung ---------- */
const toast = t => { const e = document.getElementById('toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 3500); };
const obj = x => x && typeof x === 'object' && !Array.isArray(x);
// Aktueller Stand: Datenbank, darüber die lokale Kopie und noch nicht gespeicherte Felder.
let stand = { profile: null, days: {} };
const lesen = async () => { let p = null; const days = {}; try { (await rows()).forEach(([k, v]) => { if (k === PROF) p = v; else if (k.startsWith(DAYS)) days[k.slice(DAYS.length)] = v; }); } catch { }
  const l = local(); if (l.profile) p = { ...p, ...l.profile }; for (const d in l.days) days[d] = { ...days[d], ...l.days[d] };
  for (const k in l.patch) if (k === 'profile') p = { ...p, ...l.patch[k] }; else days[k] = { ...days[k], ...l.patch[k], date: k };
  return { profile: p, days }; };
async function sichern() {
  const s = stand = await lesen(), n = new Date(), tag = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  try { await save({ filename: `halbzeit-sicherung-${tag}.json`, data: JSON.stringify({ app: 'halbzeit', version: 1, erstellt: n.toISOString(), profile: s.profile, days: s.days }) }); } catch (e) { if (e?.code !== 'declined') toast('Sichern hat nicht geklappt'); }
}
// Fremder Text aus einer Datei darf kein HTML in die App bringen.
const sauber = x => typeof x === 'string' ? x.replace(/[<>"'&]/g, '') : Array.isArray(x) ? x.map(sauber) : obj(x) ? Object.fromEntries(Object.entries(x).filter(([k]) => /^[\w|:.-]{1,60}$/.test(k) && k !== '__proto__').map(([k, v]) => [k, sauber(v)])) : x;
async function laden(file) {
  let j; try { j = JSON.parse(await file.text()); } catch { }
  if (!obj(j) || j.app !== 'halbzeit' || !obj(j.days) || !(j.profile === null || obj(j.profile))) return toast('Das ist keine Halbzeit-Sicherung');
  const neu = Object.entries(j.days).filter(([d, x]) => DAY.test(d) && obj(x)).map(([d, x]) => [d, sauber(x)]), prof = j.profile && sauber(j.profile), s = await lesen();
  if (!neu.length && !prof) return toast('Die Sicherung ist leer');
  if ((s.profile || Object.keys(s.days).length) && !confirm(`Sicherung mit ${neu.length} ${neu.length === 1 ? 'Tag' : 'Tagen'} laden? Bei gleichen Tagen und im Profil gelten danach die Werte aus der Sicherung. Andere Tage bleiben.`)) return;
  const fill = x => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== null)), days = { ...s.days };
  neu.forEach(([d, x]) => { days[d] = { ...days[d], ...fill(x), date: d }; });
  const profile = prof ? { ...s.profile, ...fill(prof) } : s.profile;
  try {
    await putAll([...Object.entries(days).map(([d, x]) => [DAYS + d, x]), ...(profile ? [[PROF, profile]] : [])]);
    try { localStorage.setItem(KEY, JSON.stringify({ server: { profile, days }, patch: {} })); } catch { }
    location.reload();
  } catch { toast('Laden hat nicht geklappt, dein bisheriger Stand ist unverändert'); }
}
const pick = document.createElement('input'); pick.type = 'file'; pick.accept = '.json,application/json'; pick.hidden = true; pick.id = 'sicherung'; document.body.append(pick);
pick.addEventListener('change', () => { const f = pick.files[0]; if (f) laden(f); pick.value = ''; });
document.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; if (b.dataset.h === 'sichern') sichern(); else pick.click(); });

navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
}
