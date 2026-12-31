{
const $ = i => document.getElementById(i), V = $('view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = (n, d = 1) => (+n).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: d });
const int = n => Math.round(+n).toLocaleString('de-DE');
const parse = s => { s = String(s).trim().replace(/\s/g, ''); if (!s) return null; s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s; const n = Number(s); return Number.isFinite(n) ? n : NaN; };
const parseInt0 = s => parse(String(s).replace(/[.\s](?=\d{3}(\D|$))/g, ''));
// Schrittzahl aus getipptem oder eingefügtem Text, auch „8.432“, „8,432“, „8432,37“ oder „8432 Schritte“.
const stepsOf = s => {
  s = String(s).trim(); if (!s) return null;
  const m = s.match(/-?\d[\d.,\s\u00a0\u202f]*/); if (!m) return NaN;
  const t = m[0].replace(/[\s\u00a0\u202f]+$/, '').replace(/[.,]$/, ''), g = t.match(/^(\d{1,3}(?:[.,\s\u00a0\u202f]\d{3})+)(?:[.,]\d+)?$/), dec = Number((t.match(/^(\d+)(?:[.,]\d+)?$/) || [])[0]?.replace(',', '.') ?? NaN);
  const n = g ? Number(g[1].replace(/\D/g, '')) : dec;
  return Math.round(n > 100000 && dec < 100000 ? dec : n);
};
const LINK = location.href.split('#')[0] + '#schritte';
const today = () => iso(new Date()), fig = e => FIG.svg(e.fig, MUSC[e.slot][1]), watch = root => FIG.watch(root);
const loaded = id => /[DR]/.test(EX[id].eq || '');
const unit = id => HOLD.has(id) ? 's' : 'Wdh.', counts = e => e && e.slot !== 'mob';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const still = () => calm.matches && !FIG.force ? '<div class="warn mvw">Dein Gerät ist auf „Bewegung reduzieren“ gestellt, deshalb stehen die Figuren still. <button class="txt" data-a="move">Figuren bewegen</button></div>' : '';
const D = (s, o) => day(s).toLocaleDateString('de-DE', o), short = s => D(s, { day: 'numeric', month: 'numeric' });
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], TABS = { heute: 'Heute', plan: 'Plan', skills: 'Skills', verlauf: 'Verlauf', profil: 'Profil' };
const ICON = { heute: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', skills: 'M3 4h18M7 4v6M17 4v6M7 10l5 3 5-3M12 13v7', verlauf: 'M4 20V4M4 20h16M8 15l4-5 3 3 5-7', profil: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 4-7 8-7s7 2 8 7' };
const LVN = ['', 'Einstieg', 'Leicht', 'Mittel', 'Stark', 'Profi'];

/* ---------- Speicher: server = bestätigter Stand, patch = eigene, noch nicht bestätigte Felder ---------- */
const KEY = 'fit1010', DAYF = ['kg', 'steps', 'bikeMin', 'bikeKm', 'am', 'pm', 'easy', 'swaps', 'mix', 'walkMin', 'long', 'kopf', 'check', 'auto', 'prot', 'body', 'glas', 'frei', 'plank'];
let server = { profile: null, days: {} }, patch = {}, store = null, ready = { p: false, d: false }, mode = 'load', busy = {}, tries = {};
try { const c = JSON.parse(localStorage.getItem(KEY)); if (c) { server = c.server; patch = c.patch || {}; } } catch { }
try { POPDB = JSON.parse(localStorage.getItem(KEY + 'pop')) || {}; } catch { }
const mirror = () => { try { localStorage.setItem(KEY, JSON.stringify({ server, patch })); } catch { } };
const profile = () => { const p = { ...(server.profile || {}), ...(patch.profile || {}) }; return p.goal && WEEK[p.goal] && /^\d{4}-\d\d-\d\d$/.test(p.start) ? withDb(p) : null; };
// Hanteln, die gelten, solange im Profil keine eingetragen sind.
const KG0 = [5, 3, 1], withDb = p => { const db = Array.isArray(p.db) && p.db.length ? p.db : p.maxkg > 0 && p.maxkg !== 5 ? [+p.maxkg] : KG0; return { ...p, db: [...db], maxkg: Math.max(...db) }; };
const dbText = l => [...l].sort((a, b) => b - a).map(x => num(x, x % 1 ? 1 : 0)).join('; ');
const dbParse = t => String(t).split(/[;\/\s]+|,\s+/).map(x => x.replace(/kg|,$/gi, '').trim()).filter(Boolean).map(parse);
let cache = null;
const days = () => cache ||= (() => { const o = { ...server.days }; for (const k in patch) if (k !== 'profile') o[k] = { ...(o[k] || {}), ...patch[k] }; return o; })();
const dayOf = d => days()[d] || {};
function put(key, fields) { patch[key] = { ...(patch[key] || {}), ...fields }; cache = null; mirror(); push(key); ERINNERN.neu(); }
async function push(key) {
  if (!store || busy[key] || !patch[key]) return;
  if (key === 'profile' ? !ready.p : !ready.d) return;
  busy[key] = 1;
  const sent = { ...patch[key] }, isP = key === 'profile';
  const body = { ...((isP ? server.profile : server.days[key]) || {}), ...sent }; if (!isP) body.date = key;
  for (const k in body) if (body[k] === undefined) body[k] = null;
  try {
    await (isP ? store.profile : store.days.doc(key)).set(body);
    if (isP) server.profile = body; else server.days[key] = body;
    if (patch[key]) { for (const k in sent) if (JSON.stringify(patch[key][k]) === JSON.stringify(sent[k])) delete patch[key][k]; if (!Object.keys(patch[key]).length) delete patch[key]; }
    tries[key] = 0; cache = null; mirror(); setMode('ok');
  } catch (e) {
    tries[key] = (tries[key] || 0) + 1; setMode('fail');
    if (tries[key] < 6) setTimeout(() => push(key), 4000 * tries[key] + Math.random() * 1500);
    busy[key] = 0; return;
  }
  busy[key] = 0; if (patch[key]) push(key);
}
const NOTE = { local: 'Der Speicher antwortet gerade nicht. Schließe die App ganz und öffne sie neu. Bleibt der Hinweis, sichere deine Einträge im Profil.', fail: 'Der letzte Eintrag ist noch nicht im Speicher angekommen. Er liegt auf diesem Gerät und wird gleich noch einmal gespeichert.' };
function setMode(m) { if (mode === m) return; mode = m; const w = $('warn'); if (w) { w.hidden = !NOTE[m]; w.textContent = NOTE[m] || ''; } }
async function connect() {
  const slow = setTimeout(() => { if (!ready.p) { setMode('local'); draw(); } }, 10000);
  try {
    const [db, user] = await Promise.all([window.claude?.use('db') ?? null, window.claude?.use('user') ?? null]);
    const id = db && user ? await user.id() : null;
    if (!id) throw 0;
    store = { profile: db.doc(`data/users/${id}/profile`), days: db.collection(`data/users/${id}/lists/days`) };
    const dead = () => { store = null; setMode('local'); draw(); };
    store.profile.onSnapshot(s => {
      if (s.metadata.fromCache && !s.exists) return;
      server.profile = s.exists ? { ...s.data() } : null;
      if (!s.metadata.fromCache) { ready.p = true; clearTimeout(slow); if (mode !== 'fail') setMode('ok'); push('profile'); }
      mirror(); draw();
    }, dead);
    // Popkultur wird nur gelesen. Fehlt die Sammlung oder scheitert das Lesen, gilt popkultur.js.
    db.collection('popkultur').limit(1000).onSnapshot(s => {
      if (s.metadata.fromCache && !s.docs.length) return;
      POPDB = {}; s.docs.forEach(x => { if (/^\d{4}-\d\d-\d\d$/.test(x.id)) POPDB[x.id] = { ...x.data() }; });
      try { localStorage.setItem(KEY + 'pop', JSON.stringify(POPDB)); } catch { } if (!kp) draw();
    }, () => { });
    store.days.orderBy('date', 'desc').limit(1000).onSnapshot(s => {
      const o = s.metadata.fromCache ? { ...server.days } : {};
      s.docs.forEach(x => { if (/^\d{4}-\d\d-\d\d$/.test(x.id)) o[x.id] = { ...x.data() }; });
      server.days = o; cache = null;
      if (!s.metadata.fromCache && !ready.d) { ready.d = true; Object.keys(patch).forEach(k => k !== 'profile' && push(k)); }
      mirror(); draw();
    }, dead);
  } catch { clearTimeout(slow); setMode('local'); draw(); }
}

/* ---------- Zustand der Oberfläche ---------- */
try { FIG.force = localStorage.getItem('fit1010move') === '1'; } catch { }
let tab = 'heute', cur = today(), seen = today(), range = 30, sel = null, form = null, pl = null, wait = false, open = {}, timer = 0, sound = true, dl = null, toSteps = false;
try { sound = localStorage.getItem(KEY + 'sound') !== '0'; } catch { }
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); }
// Solange jemand tippt, wird nicht neu gezeichnet; das holt der Fokuswechsel nach.
function draw(force) {
  const a = document.activeElement;
  if (!force && a && V.contains(a) && a.matches('input')) { wait = true; return; }
  wait = false;
  const p = profile();
  if (!p && mode === 'load' && !ready.p) return;
  if (pl || ts || pk) return;
  // Ein offenes Formular bleibt stehen, damit ein eintreffender Speicherstand keine Auswahl verwirft.
  if (!force && $('pf') && (p ? tab === 'profil' && !!$('pf').dataset.p : true)) return;
  $('nav').hidden = !p;
  const keep = scrollY, id = a && V.contains(a) ? a.id : '';
  V.innerHTML = (`<p class="warn" id="warn" ${NOTE[mode] ? '' : 'hidden'}>${NOTE[mode] || ''}</p>`) + (p ? { heute: vHeute, plan: vPlan, skills: vSkills, verlauf: vVerlauf, profil: vProfil }[tab](p) : vStart());
  $('nav').innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-a="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>${n}</button>`).join('');
  if (p && tab === 'verlauf') chart(p);
  if (id && $(id)) $(id).focus({ preventScroll: true });
  scrollTo(0, keep); watch(V);
  if (toSteps && $('steps')) { toSteps = false; $('steps').scrollIntoView({ block: 'center' }); $('steps').focus({ preventScroll: true }); }
}
function showSteps() { flush(); toSteps = true; tile = 'mv'; tab = 'heute'; cur = today(); history.replaceState(null, '', '#heute'); draw(true); }
V.addEventListener('focusout', () => setTimeout(() => wait && draw(), 60));

/* ---------- Heute ---------- */
const lastKg = before => { const k = Object.keys(days()).filter(d => d < before && days()[d].kg > 0).sort().pop(); return k ? +days()[k].kg : null; };
const moved = d => d.steps > 0 || d.bikeMin > 0 || d.bikeKm > 0 || d.walkMin > 0;
const done4 = d => [d.kg > 0, !!d.am?.done, moved(d), !!d.pm?.done];
const FB = { leicht: 'zu leicht', passt: 'genau richtig', hart: 'zu hart' };
function kgNote(p) {
  const d = dayOf(cur), prev = lastKg(cur), out = [];
  if (d.kg > 0 && prev) { const x = Math.round((d.kg - prev) * 10) / 10; out.push(x ? `${x > 0 ? '+' : '−'}${num(Math.abs(x))} kg seit dem letzten Eintrag` : 'Unverändert seit dem letzten Eintrag'); }
  else if (prev) out.push(`Zuletzt ${num(prev)} kg`);
  if (p.target > 0 && (d.kg || prev)) { const r = Math.abs((d.kg || prev) - p.target); out.push(r < .05 ? 'Zielgewicht erreicht' : `noch ${num(r)} kg bis zum Ziel`); }
  return out.join(', ') || 'Am besten morgens vor dem Frühstück.';
}
const mvPct = (p, d) => Math.min(100, Math.max((d.steps || 0) / p.steps, ((+d.bikeMin || 0) + (+d.walkMin || 0)) / 30) * 100);
const mvNote = (p, d) => { if (!moved(d)) return `Tagesziel: ${int(p.steps)} Schritte oder 30 Minuten Rad oder zügiges Gehen`; return mvPct(p, d) >= 100 ? 'Tagesziel geschafft' : d.steps > 0 ? `Noch ${int(Math.max(0, p.steps - d.steps))} Schritte bis zum Tagesziel` : 'Eingetragen'; };
// Alle Übungen, die vor einem Tag schon in einer erledigten Einheit vorkamen.
const triedBefore = d => new Set(Object.keys(days()).filter(x => x < d).flatMap(x => ['am', 'pm'].flatMap(q => days()[x][q]?.done ? days()[x][q].ex || [] : [])).filter(i => EX[i]));
const setText = q => int(q.n) + (q.kg ? ` × ${num(q.kg, q.kg % 1 ? 1 : 0)} kg` : '');
function card(p, part) {
  const s = session(p, days(), cur, part), d = dayOf(cur), x = d[part], ok = x?.done, name = part === 'am' ? 'Morgen' : 'Abend';
  const list = ok && Array.isArray(x.ex) ? x.ex.map(i => EX[i]).filter(Boolean) : s.list, nm = ok && x.name ? x.name : ok && FOCUS[x.focus] && x.focus !== s.focus ? FOCUS[x.focus].name : s.name, tried = triedBefore(cur);
  const got = ok && x.sets?.length ? [...new Set(x.sets.map(q => q.e))].filter(i => EX[i]).map(i => `${EX[i].name} ${x.sets.filter(q => q.e === i).map(setText).join(' / ')}${HOLD.has(i) ? ' s' : ''}`).join(', ') : '';
  return `<section class="ses ${part}"><header><span>${name}, ${ok ? x.cb ? 5 : x.long ? 28 : 10 : s.total / 60} Minuten</span>${ok ? '<span class="done">Erledigt ✓</span>' : ''}</header>
  ${fig(list[0] || EX.marsch)}${!ok && s.surprise ? '<p class="tag">Überraschung</p>' : ''}<h2>${nm}</h2>
  <p>${ok ? (x.fb ? `Deine Rückmeldung: ${FB[x.fb] || ''}` : 'Eingetragen ohne Rückmeldung') + (got ? '. ' + got : '') : s.skill ? `Stufe ${s.skill.st + 1} von 6. Ziel: ${goalText(...PATHS[s.skill.k].st[s.skill.st])}` : s.txt}</p>
  <details data-d="${part}" ${open[part] ? 'open' : ''}><summary>Übungen ansehen</summary><ul class="exl">${list.map((e, i) => `<li>${fig(e)}<div><b>${e.name}</b>${ok ? '' : `${i < s.ncore ? '<i class="tag">Kern</i>' : ''}${tried.has(e.id) || !tried.size ? '' : '<i class="tag new">Neu</i>'}`}<small>${e.cue}</small><button class="txt" data-a="info" data-v="${e.id}" aria-label="${e.name}: So geht’s">So geht’s</button>${ok ? '' : `<button class="txt" data-a="swap" data-v="${part}" data-i="${i}" aria-label="${e.name} tauschen">Andere Übung</button>`}</div></li>`).join('')}</ul></details>
  ${ok ? `${x.focus !== 'mob' && (!x.log || x.log.length) ? `<button class="btn" data-a="edit" data-v="${part}">${got ? 'Werte ändern' : 'Werte eintragen'}</button>` : ''}<div class="row"><button class="txt" data-a="start" data-v="${part}">Noch einmal</button><button class="txt" data-a="undo" data-v="${part}">Eintrag zurücknehmen</button></div>`
      : `<button class="btn" data-a="start" data-v="${part}">Training starten</button><div class="row"><button class="txt" data-a="mark" data-v="${part}">Schon gemacht</button>${s.skill || s.focus === 'comeback' ? '' : `<button class="txt" data-a="mix" data-v="${part}">Überrasch mich</button>`}</div>${part === 'am' && (s.long || longOk(p, days(), cur)) ? `<div class="row"><button class="txt" data-a="long">${s.long ? 'Zurück zu 10 Minuten' : 'Heute lang trainieren, 28 Minuten'}</button></div>` : ''}`}</section>`;
}
const IOS = `<p>Ein Kurzbefehl liest deine Schritte aus Apple Health und kopiert sie. Einmal einrichten, das dauert ein paar Minuten:</p>
<ol><li>Öffne die App „Kurzbefehle“, tippe auf + und nenne den Kurzbefehl „Schritte“.</li>
<li>Füge die Aktion „Health-Messungen suchen“ hinzu. Wähle als Typ „Schritte“, als Filter „Startdatum ist heute“ und unter „Gruppieren nach“ den Tag. Das verhindert, dass iPhone und Apple Watch doppelt zählen.</li>
<li>Füge „Statistik berechnen“ hinzu und wähle „Summe“.</li>
<li>Füge „In Zwischenablage kopieren“ hinzu.</li>
<li>Starte den Kurzbefehl einmal und erlaube den Zugriff auf Health. Lege ihn dann über „Teilen“ auf den Home-Bildschirm.</li></ol>
<p><b>Jeden Tag:</b> Kurzbefehl antippen, Halbzeit öffnen, hier ins Feld „Schritte“ tippen, „Einsetzen“ wählen. Der alte Wert wird ersetzt und sofort gespeichert.</p>
<p>Am besten abends. Für einen vergangenen Tag blätterst du oben zurück und nutzt eine Kopie des Kurzbefehls mit „Startdatum ist gestern“.</p>
<p class="mut">Die Namen der Aktionen können je nach iOS-Version leicht abweichen.</p>`;
/* Übersicht: oben der nächste Schritt, darunter Kacheln. Ein Tipp öffnet die ausführliche Karte (tile). */
let tile = null, top0 = 0;
const hm = () => new Date().getHours(), CARDS = { kg: kgCard, am: p => card(p, 'am') + coachCard(p), pm: p => card(p, 'pm') + coachCard(p), mv: mvCard, plank: plankCard, prot: protCard, kopf: kopfCard, chk: p => checkCard(p) + coachCard(p), chal: chalCard };
const vHeute = p => tile && CARDS[tile] ? detail(p) || (tile = null, overview(p)) : overview(p);
function detail(p) { const h = CARDS[tile](p); return h && `<div class="dtop"><button data-a="untile">‹ Übersicht</button><span class="mut">${cur === today() ? 'Heute' : D(cur, { weekday: 'short', day: 'numeric', month: 'long' })}</span></div>${tile === 'am' || tile === 'pm' ? still() : ''}<div class="one" data-k="${tile}" ${tile === 'chal' ? 'id="chal"' : ''}>${h}</div>`; }
const coachCard = p => `<div class="coach"><p>${coach(p)}</p><button data-a="adapt">Tag anpassen</button></div>`;
function kgCard(p) { const d = dayOf(cur); return `<section class="card kg"><h2><label for="kg">Gewicht</label></h2><div class="kgrow"><button data-a="kg" data-v="-0.1" aria-label="100 Gramm weniger">−</button><div class="unit" style="flex:1"><input type="text" id="kg" inputmode="decimal" autocomplete="off" value="${d.kg > 0 ? num(d.kg) : ''}" placeholder="${lastKg(cur) ? num(lastKg(cur)) : '0,0'}"><span>kg</span></div><button data-a="kg" data-v="0.1" aria-label="100 Gramm mehr">+</button></div><p class="mut" id="kgn" style="margin-top:8px">${kgNote(p)}</p></section>`; }
function mvCard(p) { const d = dayOf(cur); return `<section class="card mv"><h2>Bewegung</h2><div class="f3"><div class="w"><label class="t" for="steps">Schritte</label><input type="text" id="steps" inputmode="numeric" autocomplete="off" value="${d.steps > 0 ? int(d.steps) : ''}" placeholder="0"></div>
  <details class="w ios" data-d="ios" ${open.ios ? 'open' : ''}><summary>Schritte vom iPhone holen</summary>${IOS}</details>
  <div><label class="t" for="bikeMin">Fahrrad</label><div class="unit"><input type="text" id="bikeMin" inputmode="numeric" autocomplete="off" value="${d.bikeMin > 0 ? int(d.bikeMin) : ''}" placeholder="0"><span>Min.</span></div></div><div><label class="t" for="bikeKm">Strecke</label><div class="unit"><input type="text" id="bikeKm" inputmode="decimal" autocomplete="off" value="${d.bikeKm > 0 ? num(d.bikeKm) : ''}" placeholder="0"><span>km</span></div></div><div class="w"><label class="t" for="walkMin">Zügig gegangen, Atem etwas schneller</label><div class="unit"><input type="text" id="walkMin" inputmode="numeric" autocomplete="off" value="${d.walkMin > 0 ? int(d.walkMin) : ''}" placeholder="0"><span>Min.</span></div></div></div>
  <div class="bar"><i id="mvb" style="width:${mvPct(p, d)}%"></i></div><p class="mut" id="mvn">${mvNote(p, d)}</p></section>`; }
// Der nächste Schritt: erst das Pflichtprogramm, dann Plank.
function nextStep(p) {
  const d = dayOf(cur), t = today(), o = chalOpen(d), back = waiting(since(p, days(), cur), cur);
  if (!(d.kg > 0)) return 'kg'; if (back && !trained(d)) return cur === t && hm() >= 14 ? 'pm' : 'am';
  if (o.includes('Morgentraining')) return 'am'; if (o.includes('Abendtraining')) return 'pm';
  const c = plank(p, days(), cur); return cur === t && !c.wait && !c.done && !c.fin && !(p.limits || '').includes('s') ? 'plank' : 'done';
}
function hero(p) {
  const d = dayOf(cur), s = nextStep(p), t = cur === today();
  if (s === 'kg') return `<section class="nxs nkg"><p>${t ? 'Als Nächstes' : 'Fehlt noch'}</p><h2><label for="kg0">Gewicht eintragen</label></h2><div class="kgrow"><button data-a="kg0" data-v="-0.1" aria-label="100 Gramm weniger">−</button><div class="unit" style="flex:1"><input type="text" id="kg0" inputmode="decimal" autocomplete="off" placeholder="${lastKg(cur) ? num(lastKg(cur)) : '0,0'}"><span>kg</span></div><button data-a="kg0" data-v="0.1" aria-label="100 Gramm mehr">+</button></div><p class="err" id="kg0n" role="alert"></p><button class="btn" data-a="kgsave">Eintragen</button></section>`;
  if (s === 'done') { const c = challenge(p, days(), today()); return `<section class="nxs ndone"><p>${t ? 'Für heute' : 'Dieser Tag'}</p><h2>Alles geschafft ✓</h2><p>${t && c.run && !c.fin ? `Tag ${c.run} von ${c.need} steht. ` : ''}${t ? 'Jetzt ist Erholung dran.' : ''}</p></section>`; }
  if (s === 'plank') { const c = plank(p, days(), cur); return `<section class="nxs npm"><div><p>Pflicht geschafft ✓</p><h2>Plank</h2><p>${plankName(c)}. ${plankMin(c)}.</p></div>${fig(EX[c.e])}<button class="btn" data-a="plank">${c.test ? 'Test starten' : 'Plank starten'}</button></section>`; }
  const x = session(p, days(), cur, s), later = s === 'pm' && t && hm() < 15 && !!d.am?.done;
  return `<section class="nxs n${s}"><div><p>${!t ? 'Fehlt noch' : later ? 'Heute Abend' : 'Als Nächstes'}, ${x.total / 60} Minuten</p><h2>${x.name.replace('Skill: ', '')}</h2>${x.surprise ? '<p class="tag">Überraschung</p>' : ''}${x.focus === 'comeback' ? '<p>Schön, dass du wieder da bist. Das reicht für heute.</p>' : d.easy ? '<p>Heute leichter</p>' : ''}</div>${fig(x.list[0] || EX.marsch)}<button class="btn" data-a="start" data-v="${s}">${s === 'am' ? 'Morgentraining' : 'Abendtraining'} starten</button><button class="txt" data-a="tile" data-v="${s}">Übungen und Optionen</button></section>`;
}
const kach = (k, n, b, s, ok, pct) => `<button class="tile ${ok ? 'ok' : ''}" data-a="tile" data-v="${k}"><span>${n}<i>${ok ? '✓' : ''}</i></span><b>${b}</b>${pct == null ? '' : `<u class="tb" aria-hidden="true"><u style="width:${Math.round(Math.max(0, Math.min(1, pct)) * 100)}%"></u></u>`}<small>${s}</small></button>`;
function overview(p) {
  const d = dayOf(cur), t = today(), now = cur === t, c = challenge(p, days(), t), b = birthday(p, t), wk = programWeek(p, cur), chOn = !c.fin, u = q => { const x = d[q], s = session(p, days(), cur, q); return kach(q, q === 'am' ? 'Morgen' : 'Abend', (x?.done ? x.name || FOCUS[x.focus]?.name || s.name : s.name).replace('Skill: ', ''), x?.done ? 'erledigt' : isBack(d) ? 'freiwillig' : `${s.total / 60} Minuten`, !!x?.done); };
  const pc = plank(p, days(), cur), plk = plankCard(p) && !(p.limits || '').includes('s'), gl = +d.glas || 0, gz = glasses(p, d), kh = p.kopf === false || !now ? null : kopfHeute(since(p, days(), cur), cur), kq = kh ? kh.due.length + (kh.recite ? 1 : 0) : 0, k = d.check || {};
  const mvT = d.steps > 0 ? `${int(d.steps)} Schritte` : d.bikeMin > 0 ? `${int(d.bikeMin)} Min. Rad` : d.walkMin > 0 ? `${int(d.walkMin)} Min. Gehen` : d.bikeKm > 0 ? `${num(d.bikeKm)} km Rad` : 'Noch nichts';
  const due = !now ? '' : testDue() ? ['test', 'Einstufungstest', 'Etwa 8 Minuten'] : lastTest() !== t && bodyDue() ? ['body', 'Körper-Check', 'Etwa 3 Minuten'] : '', pm0 = add(t.slice(0, 8) + '01', -1).slice(0, 7), bil = now && +t.slice(8) <= 5 && Object.keys(days()).some(x => x.startsWith(pm0) && trained(days()[x]));
  return `<div class="top"><button data-a="day" data-v="-1" aria-label="Vorheriger Tag">‹</button><div><h1>${now ? 'Heute' : cur === add(t, -1) ? 'Gestern' : D(cur, { weekday: 'long' })}</h1><p class="mut">${D(cur, { weekday: now ? 'short' : undefined, day: 'numeric', month: 'long' })}${now && t < p.start ? `. Start am ${D(p.start, { day: 'numeric', month: 'long' })}` : now && b?.left && b.left <= 366 ? '' : `. Woche ${wk}`}${now && t >= p.start && b?.left && b.left <= 366 ? `. Noch ${int(b.left)} Tage bis ${b.age}` : ''}</p></div><button data-a="day" data-v="1" aria-label="Nächster Tag" ${cur >= t ? 'disabled' : ''}>›</button></div>
  ${now && chOn ? `<button class="cbar" data-a="tile" data-v="chal"><span><b>${c.need} Tage am Stück</b><em>${c.wait ? `Start ${c.wait === 1 ? 'morgen' : 'am ' + LD(c.from)}` : c.late ? 'Gestern fehlt etwas' : `${c.run} von ${c.need}`}</em></span><span class="c21" aria-hidden="true">${[...Array(c.need)].map((_, i) => `<i class="${i < c.run ? 'on' : i === c.run && !c.wait && c.today.length ? 'nx' : ''}"></i>`).join('')}</span></button>` : now ? chalCard(p) : ''}
  ${now && b && !b.left ? `<button class="due bday" data-a="tab" data-v="verlauf"><span><b>${b.age}. Alles Gute!</b><small>${b.age === 50 ? 'Halbzeit. ' : ''}Schau dir an, was du seit dem Start geschafft hast.</small></span><i>›</i></button>` : ''}${hero(p)}
  ${due ? `<button class="due" data-a="${due[0]}"><span><b>Heute fällig: ${due[1]}</b><small>${due[2]}</small></span><i>›</i></button>` : ''}${bil ? `<button class="due" data-a="monat" data-v="${pm0}"><span><b>So lief dein ${MON(pm0)}</b><small>Monatsbilanz ansehen</small></span><i>›</i></button>` : ''}
  <h3 class="th">${now ? 'Das zählt heute' : 'Das zählt'}</h3><div class="tiles3">${kach('kg', 'Gewicht', d.kg > 0 ? num(d.kg) + ' kg' : 'Offen', d.kg > 0 ? 'eingetragen' : lastKg(cur) ? `zuletzt ${num(lastKg(cur))}` : 'am Morgen', d.kg > 0)}${u('am')}${u('pm')}</div>
  <h3 class="th">Freiwillig</h3><div class="tiles2">
  ${plk && pc.wait ? kach('plank', 'Plank', 'Start am ' + short(p.start), `${pc.n} Tage`, false) : plk ? kach('plank', 'Plank', pc.done ? 'Geschafft' : pc.test ? 'Test' : `${pc.sets.length} × ${pc.sets[0]} s`, `Tag ${pc.i} von ${pc.n}`, pc.done, pc.count / pc.n) : ''}
  ${kach('mv', 'Bewegung', mvT, mvPct(p, d) >= 100 ? 'Tagesziel geschafft' : `Ziel ${int(p.steps)} Schritte`, mvPct(p, d) >= 100, mvPct(p, d) / 100)}
  ${p.tag === false ? '' : kach('prot', 'Essen und Trinken', `${gl} von ${gz} Gläsern`, [d.prot ? 'Eiweiß ✓' : 'Eiweiß offen', d.frei && 'kein Alkohol ✓'].filter(Boolean).join(', '), gl >= gz && !!d.prot, gl / gz)}
  ${kh && kopfCard(p) ? kach('kopf', 'Kopf-Minuten', kq ? `${kq} ${kq === 1 ? 'Wiederholung' : 'Wiederholungen'}` : kh.open ? kh.poem ? 'Neues Gedicht' : 'Neues lernen' : 'Gelernt', kh.pop && kh.open ? kh.pop.t : kh.open ? 'am Abend' : 'für heute fertig', !kh.open && !kq) : ''}
  ${p.tag === false ? kach('chk', 'Tag anpassen', d.easy ? 'Heute leichter' : 'Müde oder Muskelkater?', 'Training ändern', false) : kach('chk', 'Schlaf und Energie', k.s ? `${SL[k.s]} Std.` : 'Wie geht es dir?', k.e ? `Energie: ${EN[k.e]}` : 'Training anpassen', !!(k.s && k.e))}
  </div>`;
}
/* ---------- Start-Challenge ---------- */
const CHW = [['Ankommen', 'Trainiere möglichst immer zur gleichen Zeit und leg die Hanteln am Abend vorher bereit.'], ['Dranbleiben', 'Häng das Training an etwas, das du ohnehin tust, zum Beispiel ans Zähneputzen.'], ['Dein Rhythmus', 'Überleg dir jetzt, welche Zeiten nach der Challenge bleiben sollen.']];
const LD = x => D(x, { day: 'numeric', month: 'long' }), und = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a.at(-1) : a[0];
const chalOn = (p, c = challenge(p, days(), today())) => !c.wait && !c.fin;
function chalCard(p) {
  const t = today(); if (cur !== t) return '';
  const c = challenge(p, days(), t), n = c.need;
  if (c.fin) return diff(c.fin, t) > 7 ? '' : `<section class="chal fin1"><h2>${n} Tage am Stück geschafft!</h2><p>Vom ${LD(c.a)} bis ${LD(c.fin)}, ohne einen Tag auszulassen. Stark.</p><button class="btn" data-a="chal">Auswertung ansehen</button></section>`;
  const did = !c.wait && !c.today.length, k = Math.min(CHW.length - 1, Math.floor((did ? c.run - 1 : c.run) / 7)), goal = Math.min(n, (k + 1) * 7), left = n - c.run, mark = did && c.run % 7 === 0;
  const say = c.wait ? `Start ${c.wait === 1 ? 'morgen' : `am ${LD(c.from)}`}. Ohne Aussetzer bist du am ${LD(c.end)} fertig.`
    : did ? `${mark ? `Etappe ${c.run / 7} geschafft.` : `Tag ${c.run} geschafft.`} Noch ${left} ${left === 1 ? 'Tag' : 'Tage'}, Ziel am ${LD(c.end)}.`
    : `Heute fehlt noch: ${und(waiting(since(p, days(), t), t) ? [...c.today.filter(x => x === 'Gewicht'), 'die kurze Einheit'] : c.today)}.`;
  const re = !c.wait && !c.run && !c.late && c.best ? `<p>${did ? '' : 'Neuer Anlauf. '}Dein längster Lauf bisher: ${c.best} ${c.best === 1 ? 'Tag' : 'Tage'}. Neues Ziel: ${LD(c.end)}.</p>` : '';
  const late = c.late ? `<p>Gestern fehlt: ${und(c.late)}. Hast du es gemacht, trag es nach, dann zählt der Tag mit. Sonst beginnt heute ein neuer Anlauf.</p><button class="txt" data-a="day" data-v="-1">Gestern nachtragen</button>` : '';
  return `<section class="chal"><header><h2>${n} Tage am Stück</h2><b>${c.run} von ${n}</b></header>
  <div class="c21" role="img" aria-label="${c.run} von ${n} Tagen geschafft">${[...Array(n)].map((_, i) => `<i class="${i < c.run ? 'on' : i === c.run && !c.wait && !did ? 'nx' : ''}"></i>`).join('')}</div>
  <p>${say}</p>${late}${re}
  <details data-d="chal" ${open.chal ? 'open' : ''}><summary>Etappe ${k + 1}: ${CHW[k][0]}, bis Tag ${goal}</summary><p>${CHW[k][1]}</p>
  <p><b>Ein Tag zählt</b> mit Gewicht, Morgentraining und Abendtraining. Leichtere Einheiten über „Tag anpassen“ zählen voll. An einem Comeback-Tag reicht die kurze Einheit.</p>
  <p><b>Ein Tag ausgelassen?</b> Dann beginnt der Zähler am nächsten Tag neu.${diff(c.from, t) < 7 ? ' Passiert das in der ersten Woche, schaffst du die ' + n + ' Tage trotzdem noch innerhalb von vier Wochen.' : ''}</p>
  <p><b>Krank oder Schmerzen?</b> Mach Pause, auch wenn der Zähler dann neu beginnt. Bei Fieber, Schmerzen in der Brust oder Schwindel trainierst du nicht. Hält etwas an, frag eine Ärztin oder einen Arzt.</p></details></section>`;
}
function chalEnd() {
  const p = profile(), c = challenge(p, days(), today()); if (!c.fin) return;
  const s = chalSum(days(), c), kg = Math.round(s.kg * 10) / 10, d66 = add(c.a, 65), row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
  flush(); back = null; resume = false; $('info').innerHTML = `<div class="sheet mb"><div class="ptop"><h1>${c.need} Tage am Stück</h1><button data-a="iclose">Fertig</button></div><p>Vom ${LD(c.a)} bis ${LD(c.fin)}${c.breaks ? `, im ${c.breaks + 1}. Anlauf` : ', gleich im ersten Anlauf'}.</p>
  <dl>${row('Einheiten', int(s.units))}${row('Trainingszeit', `${int(s.min)} Minuten`)}${row('Verschiedene Übungen', int(s.ex))}${s.easy ? row('Davon leichtere Tage', int(s.easy)) : ''}${row('Gewicht', kg ? `${kg > 0 ? '+' : '−'}${num(Math.abs(kg))} kg` : 'unverändert')}</dl><p class="mut">Beim Gewicht vergleicht die App den Schnitt der ersten und der letzten fünf Tage.</p>
  <h2>So geht es weiter</h2><p>Der Anfang steht. Bis sich etwas von selbst anfühlt, dauert es oft länger: In einer <a href="https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit">Studie</a> waren es im Schnitt 66 Tage.${today() < d66 ? ` Dein Tag 66 wäre der ${LD(d66)}.` : ''}</p><p>Ab jetzt darfst du wieder einen Tag auslassen. In der Studie hat ein einzelner verpasster Tag kaum geschadet, und deine normale Serie bleibt dabei bestehen.</p><button class="btn" data-a="chalgo" style="margin-top:14px">${stages(p, today()) ? 'Zu deinen Etappen' : 'Zum Verlauf'}</button></div>`;
  $('info').hidden = false; $('info').scrollTop = 0; V.inert = true; document.body.style.overflow = 'hidden'; $('info').querySelector('button').focus();
}
const chalLine = p => { const c = challenge(p, days(), today()); return c.fin ? `<button class="rline" data-a="chal"><span>Challenge geschafft</span><b>${c.need} Tage am Stück, ${short(c.a)} bis ${short(c.fin)}</b></button>` : ''; };
/* ---------- Plank-Challenge ---------- */
let pk = null, pt = 0;
const plankName = c => c.test ? c.old ? 'Test: So lange wie möglich' : 'Starttest: So lange wie möglich' : c.side ? `${EX[c.e].name}, je Seite ${c.sets[0]} Sekunden` : `${c.sets.length} × ${c.sets[0]} Sekunden`;
const plankMin = c => c.test ? 'Etwa 3 Minuten' : `Etwa ${Math.max(2, Math.ceil((c.sets.reduce((a, b) => a + b, 0) + (c.sets.length - 1) * (c.side ? 10 : PLANK.rest) + 10) / 60))} Minuten`;
const mmss = s => s < 60 ? `${s} Sekunden` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} Minuten`;
function plankCard(p) {
  const c = plank(p, days(), cur), x = dayOf(cur).plank, over = c.fin && !c.done;
  if (over && (cur < c.fin || diff(c.fin, today()) > 7) || c.wait && cur !== today()) return '';
  const head = `<header><h2>Plank-Challenge</h2><b>${Math.min(c.count, c.n)} von ${c.n}</b></header><div class="c21 c30" role="img" aria-label="${Math.min(c.count, c.n)} von ${c.n} Plank-Tagen geschafft">${[...Array(c.n)].map((_, i) => `<i class="${i < c.count ? 'on' : i === c.count && !c.wait && !c.done ? 'nx' : ''}"></i>`).join('')}</div>`;
  if (c.fin && (over || cur === c.fin)) return `<section class="card plk" id="plk">${head}<p><b>Geschafft!</b> ${plankGain(c)}</p><button class="btn" data-a="plankend">Auswertung ansehen</button></section>`;
  const left = c.n - c.count, how = `<details data-d="plk" ${open.plk ? 'open' : ''}><summary>So läuft die Challenge</summary><p>Am ersten Tag misst du, wie lange du sauber hältst. Daraus rechnet die App deine Sätze für die nächsten Tage. Alle zehn Tage testest du neu, dazwischen gibt es leichte Tage, manchmal mit Seitstütz.</p><p>Lässt du einen Tag aus, geht es beim nächsten Mal einfach weiter. Die Challenge „21 Tage am Stück“ zählt getrennt.</p><p>Atme ruhig weiter und press nicht. Setz ab, wenn die Hüfte durchhängt oder es im unteren Rücken zieht. Hast du hohen Blutdruck oder Herzprobleme, klär lange Halteübungen vorher ärztlich ab.</p><button class="txt" data-a="info" data-v="${c.done && EX[x.e] ? x.e : c.e}">So geht’s</button></details>`;
  if (c.wait) return `<section class="card plk" id="plk">${head}<p>Start ${c.wait === 1 ? 'morgen' : `am ${LD(p.start)}`} mit einem kurzen Test. ${c.n} Plank-Tage, frühestens fertig am ${LD(add(p.start, c.n - 1))}.</p>${how}</section>`;
  if ((p.limits || '').includes('s')) return `<section class="card plk" id="plk">${head}<p>Pausiert, weil du im Profil die Schultern schonst.</p></section>`;
  if (c.done) return `<section class="card plk" id="plk">${head}<p><b>Tag ${c.i} geschafft ✓</b> ${x.t ? `Du hast ${mmss(x.s[0])} gehalten.` : `${x.s.map(int).join(' + ')} Sekunden${x.e !== 'plank' && EX[x.e] ? ` ${EX[x.e].name}` : ''}.`} Noch ${left} ${left === 1 ? 'Tag' : 'Tage'}.</p><button class="txt" data-a="plankundo">Eintrag zurücknehmen</button>${how}</section>`;
  return `<section class="card plk" id="plk">${head}<p><b>Tag ${c.i}. ${plankName(c)}</b><br>${plankMin(c)}. ${c.test ? c.old ? `Zuletzt ${mmss(c.old)}.` : 'Danach passen die Zeiten genau zu dir.' : c.light ? 'Heute leichter, damit sich dein Rumpf erholt.' : 'Am besten direkt nach dem Abendtraining, dann bist du warm.'}</p><button class="btn" data-a="plank">${c.test ? 'Test starten' : 'Plank starten'}</button><button class="txt" data-a="plankmark">${c.test ? 'Zeit selbst eintragen' : 'Schon gemacht'}</button>${how}</section>`;
}
const plankGain = c => { const a = c.tests[0]?.s, b = Math.max(0, ...c.tests.slice(1).map(x => x.s)); return a && b > a ? `Von ${mmss(a)} auf ${mmss(b)}.` : `${c.n} Plank-Tage, dein Bestwert sind ${mmss(Math.max(a || 0, b))}.`; };
function plankOpen(manual) {
  flush(); try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { }
  const p = profile(), c = plank(p, days(), cur); if (c.done || c.wait) return;
  if (manual === true && !c.test) { plankSave(c, c.sets, cur); draw(true); return toast('Eingetragen'); }
  pk = { c, d: cur, i: 0, got: [], ph: manual === true ? 'val' : 'ready', t0: 0 }; $('player').hidden = false; document.body.style.overflow = 'hidden'; plankPaint();
}
const plankSave = (c, s, d) => put(d, { plank: { s, g: c.test ? null : c.sets[0], e: c.e, t: c.test } });
function plankPaint() {
  const { c, i, ph } = pk, P = $('player'), n = c.sets.length, side = c.side ? i ? 'Zweite Seite' : 'Erste Seite' : `Satz ${i + 1} von ${n}`; P.className = 'pm-c test';
  if (ph === 'val') P.innerHTML = `<div class="fin"><h1>Deine Zeit</h1><p>${pk.got.length ? 'Stimmt die Zeit? Zieh ab, was du zum Tippen gebraucht hast.' : 'Wie lange hast du sauber gehalten?'}</p><label class="tin" for="pval"><span>Sekunden</span><input type="text" inputmode="numeric" id="pval" autocomplete="off" value="${pk.got[0] || ''}"></label><p class="err" id="perr" role="alert"></p><button class="big main" data-a="planksave">Speichern</button><button class="big" data-a="plankquit">Verwerfen</button></div>`;
  else if (ph === 'end') P.innerHTML = `<div class="fin"><h1>Plank geschafft</h1><p>${pk.got.map(int).join(' + ')} Sekunden, zusammen ${mmss(pk.got.reduce((a, b) => a + b, 0))}.</p><p>${pk.got.some(x => x < c.sets[0] * .8) ? 'Das war schwer. Die nächsten Tage werden etwas kürzer.' : `Tag ${c.i} von ${c.n} ist drin.`}</p><button class="big main" data-a="plankquit">Fertig</button></div>`;
  else P.innerHTML = `<div class="ptop"><button data-a="plankquit">Abbrechen</button><b style="white-space:nowrap">${c.test ? 'Test' : side}</b><button data-a="sound" aria-pressed="${sound}">${sound ? 'Ton an' : 'Ton aus'}</button></div>${still()}${fig(EX[c.e])}<div class="ptxt"><h1>${ph === 'rest' ? c.side ? 'Seite wechseln' : 'Pause' : EX[c.e].name}</h1><p id="psay" role="status">${ph === 'ready' ? c.test ? 'Halte, solange die Linie sauber bleibt. Leg das Handy so hin, dass du es siehst.' : EX[c.e].cue.replace(' Nach der Hälfte: Seite wechseln.', '') : ph === 'rest' ? `Gleich noch einmal ${c.sets[0]} Sekunden.` : ph === 'pre' ? 'Geh in Position.' : 'Ruhig weiteratmen.'}</p></div><div class="clock ${ph === 'pre' || ph === 'rest' ? 'pre' : ''}" id="pclock">${ph === 'ready' ? c.test ? 0 : c.sets[i] : ''}</div><button class="big main" data-a="${ph === 'ready' ? 'plankrun' : ph === 'hold' ? 'plankstop' : ph === 'rest' ? 'plankskip' : 'plankback'}">${ph === 'ready' ? 'Los' : ph === 'hold' ? 'Absetzen' : ph === 'rest' ? 'Pause überspringen' : 'Zurück'}</button>`;
  watch(P); if (ph === 'val' || ph === 'end') P.querySelector('input,button').focus(); else plankTick(true);
}
function plankPhase(ph) { pk.ph = ph; pk.t0 = performance.now(); pk.was = null; clearInterval(pt); if (ph === 'ready' || ph === 'val' || ph === 'end') awake(false); else { if (ph === 'pre') awake(true); pt = setInterval(plankTick, 100); } plankPaint(); }
function plankTick(first) {
  if (!pk || !['pre', 'hold', 'rest'].includes(pk.ph)) return;
  const { c, i, ph } = pk, x = (performance.now() - pk.t0) / 1000, len = ph === 'pre' ? 5 : ph === 'rest' ? c.side ? 10 : PLANK.rest : c.sets[i], up = ph === 'hold' && c.test, n = up ? Math.floor(x) : Math.max(0, Math.ceil(len - x)), e = $('pclock');
  if (e && n !== pk.was) { e.textContent = n; if (first !== true && !up && n <= 3 && n > 0) beep(660); if (ph === 'hold' && !up && len >= 20 && n === Math.floor(len / 2)) { $('psay').textContent = 'Halbzeit!'; beep(880, .2); } if (up && n && n % 30 === 0) { $('psay').textContent = `${n} Sekunden. Linie prüfen, weiteratmen.`; beep(880, .2); } pk.was = n; }
  if (x < len) return;
  beep(990, .5); if (ph === 'hold') plankStop(len); else plankPhase('hold');
}
function plankStop(v) {
  if (pk?.ph !== 'hold') return;
  const { c } = pk, s = typeof v === 'number' ? v : Math.min(c.sets[pk.i], Math.floor((performance.now() - pk.t0) / 1000));
  if (s < 1) return plankPhase('ready');
  pk.got[pk.i] = s; if (c.test) return plankPhase('val');
  if (++pk.i < c.sets.length) return plankPhase('rest');
  plankSave(c, pk.got, pk.d); plankPhase('end');
}
function plankValue() { const n = parseInt0($('pval').value); if (!(n >= 1 && n <= 600)) { $('perr').textContent = 'Bitte eine Zahl zwischen 1 und 600 eintragen.'; return; } pk.got = [Math.round(n)]; plankSave(pk.c, pk.got, pk.d); plankClose(); toast('Test gespeichert'); }
function plankClose() { tile = null; clearInterval(pt); awake(false); pk = null; $('player').hidden = true; $('player').innerHTML = ''; document.body.style.overflow = ''; draw(true); }
function plankEnd() {
  const c = plank(profile(), days(), today()); flush(); back = null; resume = false; const top = Math.max(1, ...c.tests.map(x => x.s));
  $('info').innerHTML = `<div class="sheet mb"><div class="ptop"><h1>Plank-Challenge</h1><button data-a="iclose">Fertig</button></div><p>${c.fin ? plankGain(c) : `${c.count} von ${c.n} Plank-Tagen geschafft.`}</p><h2>Deine Tests</h2><div class="bl">${c.tests.map(x => `<div class="lv plv"><span>${short(x.d)}</span><div class="bar"><i style="width:${x.s / top * 100}%"></i></div><span>${int(x.s)} s</span></div>`).join('')}</div><dl><div><dt>Insgesamt gehalten</dt><dd>${mmss(c.total)}</dd></div></dl>${c.fin ? '<h2>So geht es weiter</h2><p>Länger als zwei Minuten am Stück musst du nicht halten. Mehr bringt dir jetzt eine schwerere Variante, zum Beispiel der Stütz mit Schultertippen oder der L-Sit unter „Skills“.</p>' : ''}</div>`;
  $('info').hidden = false; $('info').scrollTop = 0; V.inert = true; document.body.style.overflow = 'hidden'; $('info').querySelector('button').focus();
}
const plankHist = p => { const c = plank(p, days(), today()); return c.count ? `<button class="rline" data-a="plankend"><span>Plank-Challenge</span><b>${Math.min(c.count, c.n)} von ${c.n} Tagen, Bestwert ${Math.max(0, ...c.tests.map(x => x.s))} s</b></button>` : ''; };
/* ---------- Schlaf, Energie, Eiweiß: freiwillig, je ein Tipp ---------- */
const SL = ['', 'unter 5', '5 bis 6', '6 bis 7', '7 oder mehr'], EN = ['', 'leer', 'geht so', 'gut'];
function checkCard(p) {
  if (p.tag === false) return '';
  const c = dayOf(cur).check || {}, full = c.s && c.e;
  if (full && !open.chk) return `<div class="chk one"><p>Schlaf: ${SL[c.s]} Stunden. Energie: ${EN[c.e]}.</p><button class="txt" data-a="chkedit">Ändern</button></div>`;
  const row = (k, n, L, u) => `<div class="chr" role="group" aria-label="${n}"><b>${n}</b><div class="seg">${L.slice(1).map((x, i) => `<button data-a="chk" data-v="${k}" data-i="${i + 1}" aria-pressed="${c[k] === i + 1}">${x}</button>`).join('')}</div></div>`;
  return `<section class="chk" aria-label="Schlaf und Energie">${row('s', 'Schlaf in Stunden', SL)}${row('e', 'Energie', EN)}</section>`;
}
function chkSet(k, v) {
  const d = dayOf(cur), c = { ...(d.check || {}), [k]: d.check?.[k] === v ? null : v }, o = { check: c }, bad = tired(c);
  // Nur heute und nur, solange nichts von Hand gewählt wurde.
  if (cur === today() && d.auto !== false && !(d.am?.done && d.pm?.done)) { if (bad && !d.easy) Object.assign(o, { easy: true, auto: true, swaps: null }); else if (!bad && d.easy && d.auto) Object.assign(o, { easy: false, auto: null, swaps: null }); }
  if (c.s && c.e) open.chk = false; put(cur, o); draw(true); if (o.easy) toast('Das Training ist heute leichter'); else if (o.easy === false) toast('Wieder normales Training');
  (V.querySelector(`[data-a=chk][data-v=${k}][data-i="${v}"]`) || V.querySelector('[data-a=chkedit]'))?.focus({ preventScroll: true });
}
const HZ = { put, dayOf, cur: () => cur, draw: f => draw(f), flush: () => flush(), toast, esc, int, parse, profile, days, today };
function protCard(p) {
  if (p.tag === false) return '';
  const on = !!dayOf(cur).prot, kg = dayOf(cur).kg || lastKg(cur), g = kg ? Math.round(kg * 1.2 / 15) * 5 : 30;
  const d = dayOf(cur), n = +d.glas || 0, z = glasses(p, d), base = glasses(p, {}), S = since(p, days(), cur), free = Object.keys(S).filter(x => x <= cur && S[x].frei).length;
  return `<section class="card prot"><h2>Essen und Trinken</h2><div class="wat"><button data-a="glas" data-v="-1" aria-label="Ein Glas weniger" ${n ? '' : 'disabled'}>−</button><div role="status"><b>${n} von ${z} Gläsern</b><small>${num(n / 4, n % 2 ? 2 : 1)} von ${num(z / 4, z % 2 ? 2 : 1)} Litern</small></div><button data-a="glas" data-v="1" class="main" aria-label="Ein Glas mehr">+ 1 Glas</button></div>
  <div class="gls" aria-hidden="true">${[...Array(Math.max(z, Math.min(n, 24)))].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>${z > base ? `<p class="mut">Heute ${z - base} ${z - base === 1 ? 'Glas' : 'Gläser'} mehr, weil du dich viel bewegt hast.</p>` : ''}
  ${ESSEN.karte(HZ, d, g * 3)}<button class="tick" data-a="prot" aria-pressed="${on}">Drei Mahlzeiten mit genug Eiweiß</button>
  <button class="tick" data-a="frei" aria-pressed="${!!d.frei}">Kein Alkohol</button>${free ? `<p class="mut">${free === 1 ? 'Ein alkoholfreier Tag' : `${free} alkoholfreie Tage`}${cur >= p.start ? ' seit dem Start' : ''}</p>` : ''}
  <details data-d="wat" ${open.wat ? 'open' : ''}><summary>Was zählt als Wasser?</summary><p>Ein Glas sind 250 ml. Wasser und ungesüßter Tee sind am besten, auch Kaffee zählt mit. Verteile es über den Tag. Dein Tagesziel änderst du im Profil.</p><p class="mut">Die DGE nennt für Erwachsene rund 1,5 Liter am Tag und bei Sport 0,5 bis 1 Liter mehr pro Stunde (<a href="https://www.hspv.nrw.de/fileadmin/News/PDF-Dateien/DGE_Flyer_Wasser_Trinken.pdf">Faltblatt</a>). Sollst du wegen Herz oder Nieren weniger trinken, gilt die Menge deiner Ärztin oder deines Arztes.</p></details>
  <details data-d="prot" ${open.prot ? 'open' : ''}><summary>Wie viel Eiweiß ist genug?</summary><p>Etwa ${g} g pro Mahlzeit${kg ? `, bei ${num(kg)} kg Körpergewicht` : ''}. Ungefähr so viel steckt in:</p><ul><li>250 g Magerquark</li><li>150 g Fisch oder Fleisch</li><li>200 g Tofu</li><li>einem großen Teller Linsen (250 g gekocht) mit zwei Scheiben Vollkornbrot</li></ul><p class="mut">Gerechnet mit 1,2 g je Kilogramm Körpergewicht und Tag. Für Erwachsene unter 65 empfiehlt die DGE mindestens 0,8 g, für ambitionierten Sport nennen Fachgesellschaften 1,2 bis 2,0 g (<a href="https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Protein-2021.pdf">DGE</a>). Mit einer Nierenerkrankung kläre die Menge vorher ärztlich ab.</p></details></section>`;
}
/* ---------- Countdown, Etappen, Monatsbilanz ---------- */
const MON = ym => D(ym + '-01', { month: 'long' });
function countdown(p) {
  const t = today(), s = stages(p, t), L = x => D(x, { day: 'numeric', month: 'long' });
  if (!s) return '<section class="cd"><h2>Countdown</h2><p>Trag im Profil deinen Geburtstag ein, dann bekommst du bis dahin Etappen mit Zielen.</p><button class="btn" data-a="tab" data-v="profil">Zum Profil</button></section>';
  const row = g => `<li class="${g.ok ? 'ok' : ''}"><div><b>${g.name}${g.goal ? `: ${g.goal}` : ''}</b><small>${g.need === 'test' ? 'Das Ziel folgt aus deinem ersten Einstufungstest.' : g.need ? 'Das Ziel folgt aus deinem ersten Körper-Check.' : `${g.ok ? 'Geschafft. ' : ''}Stand: ${g.val}`}</small></div>${g.need ? '' : `<div class="bar"><i style="width:${Math.max(0, Math.min(1, g.pct || 0)) * 100}%"></i></div>`}</li>`;
  return `<section class="cd"><h2>${s.left ? `Noch ${int(s.left)} ${s.left === 1 ? 'Tag' : 'Tage'} bis ${s.age}` : `Heute wirst du ${s.age}. Alles Gute!`}</h2>
  ${s.list.length ? `<div class="cdb" style="grid-template-columns:repeat(${s.list.length},1fr)" aria-hidden="true">${s.list.map(x => `<i><u style="width:${Math.max(0, Math.min(1, (diff(x.a, t) + (s.left ? 0 : 1)) / Math.max(1, diff(x.a, x.b)))) * 100}%"></u></i>`).join('')}</div>` : ''}
  ${s.list.map((x, i) => { const G = i <= s.now ? goals(p, days(), s, i, t) : null, h = `Etappe ${i + 1}, ${i === s.now && t < x.a ? `ab ${L(x.a)}` : `bis ${L(x.b)}`}`; return i === s.now ? `<h3>${h}</h3><ul class="gl">${G.map(row).join('')}</ul>` : G ? `<details data-d="et${i}" ${open['et' + i] ? 'open' : ''}><summary>${h}: ${G.filter(g => g.ok).length} von ${G.length} Zielen geschafft</summary><ul class="gl">${G.map(row).join('')}</ul></details>` : `<p class="fut2"><b>${h}</b> Die Ziele rechnet die App am ${L(x.a)} aus deinem Stand.</p>`; }).join('')}
  <p class="mut">So bleiben die Ziele erreichbar: Jede Etappe geht einen Schritt über deinen Stand an ihrem Beginn hinaus. Beim Taillenumfang gilt weniger als die halbe Körpergröße als günstig (<a href="https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity">NICE</a>).</p>
  <button class="ghost" data-a="body">Körper-Check machen</button></section>`;
}
let mon = null;
function monat(p) {
  const t = today(), M = [...new Set(Object.keys(days()).filter(d => d <= t && (done4(dayOf(d)).some(Boolean) || dayOf(d).check || dayOf(d).prot || dayOf(d).glas || dayOf(d).frei || dayOf(d).body)).map(d => d.slice(0, 7)))].sort(); if (!M.length) return '';
  const ym = M.includes(mon) ? mon : M.at(-1), i = M.indexOf(ym), r = month(p, days(), ym, t), sg = (v, u, k = 1) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${num(Math.abs(v), k)}${u}`, cmp = (x, u, k = 0) => `${num(x.v, x.v % 1 ? 1 : 0)}${u}${x.o != null && x.o !== x.v ? ` <small>vorher ${num(x.o, x.o % 1 ? 1 : 0)}${u}</small>` : ''}`;
  const R = [['Einheiten', `${r.units} <small>an ${r.td} ${r.td === 1 ? 'Tag' : 'Tagen'}</small>`], r.pid && [EX[r.pid].name, cmp(r.pull, HOLD.has(r.pid) ? ' s' : '')], r.liege && ['Liegestütze', cmp(r.liege, '')], r.kg != null && ['Gewicht', sg(r.kg, ' kg')], r.waist && ['Taille', cmp(r.waist, ' cm')], ['Ausdauer pro Woche', `${int(r.cardio)} Min.`], r.steps && ['Schritte pro Tag', int(r.steps)],
    r.sleep && ['Nächte ab 7 Stunden', `${r.good} <small>von ${r.sleep}</small>`], r.energy && ['Energie', EN[Math.round(r.energy)]], r.prot && ['Tage mit genug Eiweiß', r.prot], r.free && ['Tage ohne Alkohol', r.free], r.water && ['Wasser pro Tag', `${num(r.water)} l`], r.balance && ['Einbeinstand, Augen zu', cmp(r.balance, ' s')], r.reach && ['Finger bis Boden', cmp(r.reach, ' cm')]].filter(Boolean);
  return `<section class="sec mb" id="mb"><div class="top"><button data-a="monat" data-v="${M[i - 1] || ''}" aria-label="Vorheriger Monat" ${i ? '' : 'disabled'}>‹</button><div><h2>Bilanz ${MON(ym)}</h2>${ym === t.slice(0, 7) ? '<p class="mut">Zwischenstand, der Monat läuft noch</p>' : ''}</div><button data-a="monat" data-v="${M[i + 1] || ''}" aria-label="Nächster Monat" ${i < M.length - 1 ? '' : 'disabled'}>›</button></div>
  <dl>${R.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${r.next ? `<p class="nx"><b>${ym === t.slice(0, 7) ? 'Darauf kommt es jetzt an:' : 'Schwerpunkt danach:'}</b> ${r.next}</p>` : ''}</section>`;
}
const AD = [['easy', 'Müde, bitte leichter'], ['quiet', 'Leise, ohne Sprünge'], ['nogear', 'Ohne Stange und Hanteln'], ['push', 'Muskelkater: Brust, Schultern'], ['pull', 'Muskelkater: Rücken, Arme'], ['legs', 'Muskelkater: Beine']];
const adOn = (d, k) => k === 'easy' ? !!d.easy : k === 'quiet' || k === 'nogear' ? !!d.adapt?.[k] : (d.adapt?.sore || '').includes(k);
// Kurze Ansage des Coachs: was heute dran ist und warum.
function coach(p) {
  const d = dayOf(cur), a = AD.filter(([k]) => adOn(d, k)), am = session(p, days(), cur, 'am'), pm = session(p, days(), cur, 'pm'), prev = Object.keys(days()).filter(x => x < cur && ['am', 'pm'].some(q => days()[x][q]?.fb)).sort().pop(), y = prev && (days()[prev].pm?.fb || days()[prev].am?.fb);
  if (d.am?.done && d.pm?.done) return 'Beide Einheiten geschafft. Jetzt ist Erholung dran.';
  if ([am, pm].some(x => x.focus === 'comeback')) return `Schön, dass du wieder da bist. ${am.focus === 'comeback' && pm.focus === 'comeback' ? 'Fünf leichte Minuten reichen heute, morgens oder abends.' : 'Fünf leichte Minuten reichen heute.'} ${chalOn(p) ? '' : streak(since(p, days(), cur), cur) > 1 ? 'Deine Serie bleibt, und der Tag zählt doppelt.' : 'Der Tag zählt doppelt für deine Serie.'}`;
  if (d.am?.cb || d.pm?.cb) return `Comeback geschafft.${chalOn(p) ? '' : ' Der Tag zählt doppelt.'} Wenn du noch Lust hast, wartet eine ruhige Einheit.`;
  if (d.easy && d.auto && a.length === 1) return `${d.check?.s < 3 ? 'Kurze Nacht' : 'Wenig Energie'}. Das Training ist heute leichter. Ändern kannst du das unter „Tag anpassen“.`;
  if (a.length) return `Angepasst für heute: ${a.map(x => x[1].replace(', bitte leichter', '')).join(', ')}.`;
  const why = y === 'hart' ? 'Zuletzt war es zu hart, deshalb nehme ich etwas Tempo raus.' : y === 'leicht' ? 'Zuletzt war es zu leicht, deshalb ziehe ich an.' : pm.surprise ? 'Heute Abend wartet eine Überraschung.' : am.light ? 'Leichtere Woche: weniger Belastung, damit du stärker zurückkommst.' : pm.skill ? `Heute Abend arbeitest du am Skill ${PATHS[pm.skill.k].name}.` : 'Saubere Technik geht vor Tempo.';
  return `Heute: ${am.name}, abends ${pm.name.replace('Skill: ', 'Skill ')}. ${pm.skill && why.includes('Skill') ? 'Halte dir morgens Reserven frei.' : why}`;
}
const LIM = { kg: [30, 300, 'Bitte ein Gewicht zwischen 30 und 300 kg eingeben.', 'kgn'], steps: [0, 100000, 'Bitte höchstens 100.000 Schritte eingeben.', 'mvn'], bikeMin: [0, 1440, 'Bitte Minuten zwischen 0 und 1.440 eingeben.', 'mvn'], walkMin: [0, 1440, 'Bitte Minuten zwischen 0 und 1.440 eingeben.', 'mvn'], bikeKm: [0, 500, 'Bitte Kilometer zwischen 0 und 500 eingeben.', 'mvn'] };
let deb = {};
function saveField(id, date) {
  clearTimeout(deb[id]); deb[id] = 0; const e = $(id); if (!e || date !== cur) return;
  const [lo, hi, msg, note] = LIM[id], v = id === 'kg' || id === 'bikeKm' ? parse(e.value) : id === 'steps' ? stepsOf(e.value) : parseInt0(e.value), n = $(note), p = profile();
  const bad = v !== null && !(v >= lo && v <= hi); n.className = bad ? 'err' : 'mut';
  if (bad) { n.textContent = msg; return; }
  const val = v === null || (id !== 'kg' && v === 0) ? null : Math.round(v * 10) / 10;
  if ((dayOf(date)[id] ?? null) !== val) put(date, { [id]: val });
  if ($('kgn')) $('kgn').textContent = kgNote(p); if ($('mvn')) { $('mvn').textContent = mvNote(p, dayOf(date)); $('mvb').style.width = mvPct(p, dayOf(date)) + '%'; }
}
V.addEventListener('input', e => { const i = e.target.id; if (LIM[i]) { clearTimeout(deb[i]); const d = cur; deb[i] = setTimeout(() => saveField(i, d), 900); } if (e.target.form?.id === 'pf') form = read(); });
V.addEventListener('change', e => { if (LIM[e.target.id]) saveField(e.target.id, cur); });
// Eingefügte Schritte ersetzen den alten Wert ganz und werden sofort gespeichert.
V.addEventListener('paste', e => {
  if (e.target.id !== 'steps') return;
  e.preventDefault(); const n = stepsOf(e.clipboardData?.getData('text') || '');
  if (!(n > 0 && n <= 100000)) { $('mvn').className = 'err'; $('mvn').textContent = n === 0 ? 'Der Kurzbefehl hat 0 Schritte geliefert. Prüfe in den iPhone-Einstellungen, ob „Kurzbefehle“ deine Schritte in Health lesen darf.' : 'In der Zwischenablage ist keine Schrittzahl. Starte zuerst den Kurzbefehl.'; return; }
  e.target.value = int(n); saveField('steps', cur); toast(`${int(n)} Schritte gespeichert`);
});
const flush = () => Object.keys(deb).forEach(i => deb[i] && saveField(i, cur));

/* ---------- Kopf-Minuten ---------- */
let kp = null;
const KLEV = ['Lesen', 'Lücken', 'Anfänge', 'Auswendig'], KHINT = ['Lies laut, zweimal. Neue Zeilen sind markiert.', 'Sprich laut und ergänze die Lücken. Tippen zeigt das Wort.', 'Nur noch die Anfangsbuchstaben helfen dir.', 'Alles weg. Sag es auf und tippe nur, wenn du hängst.'];
const mixed = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function kopfCard(p) {
  if (p.kopf === false || cur !== today()) return '';
  const h = kopfHeute(since(profile(), days(), cur), cur), qs = h.due.length + (h.recite ? 1 : 0), sun = wd(cur) === 6;
  const eve = [h.poem && `${h.poem.from ? 'neue Zeilen aus' : 'ein neues Gedicht:'} „${h.poem.g.t}“`, h.piece && `${STUECK[h.piece.id].b}: ${h.piece.t}`, h.pop && `Popkultur: ${h.pop.t}`, h.week.length && `Wochenrunde mit ${h.week.length} ${h.week.length === 1 ? 'Frage' : 'Fragen'}`].filter(Boolean).join(', dazu ');
  if (!qs && !h.open && !h.did) return '';
  return `<section class="card kopf"><h2>Kopf-Minuten</h2>
  ${qs ? `<p><b>Wiederholen.</b> ${[h.recite && 'Gedicht aufsagen', h.due.length && `${h.due.length} ${h.due.length === 1 ? 'Frage' : 'Fragen'}`].filter(Boolean).join(' und ')}. Am besten morgens, zum Beispiel beim Aufwärmen.</p><button class="${h.open ? 'ghost' : 'btn'}" data-a="kopf" data-v="am">Wiederholen</button>` : ''}
  ${h.open ? `<p><b>Abends, etwa ${[h.poem, h.piece || h.week.length, h.pop].filter(Boolean).length > 1 ? [h.poem, h.piece || h.week.length, h.pop].filter(Boolean).length + ' Minuten' : 'eine Minute'}.</b> ${eve[0].toUpperCase() + eve.slice(1)}.</p><button class="btn" data-a="kopf" data-v="pm">${sun && h.week.length ? 'Wochenrunde starten' : 'Neues lernen'}</button>` : h.did ? '<p>Für heute gelernt ✓ Morgen fragt dich die App danach.</p>' : ''}
  <p class="mut">Freiwillig. Auslassen hat keine Nachteile, es geht einfach am nächsten Tag weiter.</p></section>`;
}
function kopfStart(v) {
  flush(); back = null; resume = false; const h = kopfHeute(since(profile(), days(), cur), cur), st = [];
  if (v === 'am') { if (h.recite) st.push({ t: 'poem', g: h.recite.g, from: h.recite.to, to: h.recite.to, lev: 2, say: 1 }); h.due.forEach(id => st.push(GED[id] ? { t: 'poem', g: GED[id], from: GED[id].l.length, to: GED[id].l.length, lev: 3, rate: 1 } : { t: 'q', id })); }
  else { if (h.poem) st.push({ t: 'poem', g: h.poem.g, from: h.poem.from, to: h.poem.to, lev: 0, neu: 1 }); if (h.piece) st.push({ t: 'piece', id: h.piece.id }); if (h.pop) st.push({ t: 'piece', id: h.pop.id }); mixed(h.week).forEach(id => st.push({ t: 'q', id, w: 1 })); }
  if (!st.length) return; kp = { st, i: 0, ok: 0, n: 0 }; V.inert = true; document.body.style.overflow = 'hidden'; $('info').hidden = false; kopfPaint();
}
const kopfPut = o => { const k = dayOf(cur).kopf || {}; put(cur, { kopf: { ...k, ...o, z: { ...(k.z || {}), ...(o.z || {}) }, q: { ...(k.q || {}), ...(o.q || {}) } } }); };
function kopfPaint() {
  const s = kp.st[kp.i], I = $('info'); let h = '', name = 'Kopf-Minuten';
  if (!s) h = `<div class="kend"><h2>${kp.n ? `${kp.ok} von ${kp.n} gewusst` : 'Geschafft'}</h2><p>${kp.n ? kp.ok === kp.n ? 'Diese Fragen kommen jetzt in größerem Abstand wieder.' : 'Was dir gefehlt hat, kommt morgen noch einmal.' : 'Morgen fragt dich die App danach.'}</p><button class="btn" data-a="iclose">Fertig</button></div>`;
  else if (s.t === 'poem') {
    let n = 0; const all = s.to >= s.g.l.length; name = s.neu ? 'Gedicht der Woche' : 'Aufsagen';
    h = `<div class="poem"><h2>${s.g.t}</h2><p>${s.g.a}</p><div class="verse">${s.g.l.slice(0, s.to).map((z, i) => `<div class="${s.g.abs?.includes(i) ? 'abs' : ''}"><span class="${s.neu && i >= s.from && !s.lev ? 'new' : ''}">${z.split(' ').map(x => { n++; return s.lev > 1 || (s.lev === 1 && n % 3 === 0) ? `<button data-a="kw" data-v="${esc(x)}" class="${s.lev === 2 ? 'ini' : ''}" aria-label="Wort zeigen">${s.lev === 2 ? esc(x[0]) + '…' : esc(x)}</button>` : esc(x); }).join(' ')}</span></div>`).join('')}</div><p>${KHINT[s.lev]}</p><div class="klev">${KLEV.map((x, i) => `<button data-a="klev" data-v="${i}" aria-pressed="${i === s.lev}">${x}</button>`).join('')}</div></div>
    ${s.rate ? '<div class="two2"><button class="ghost" data-a="krate" data-v="0">Noch nicht sicher</button><button class="btn" data-a="krate" data-v="1">Konnte ich</button></div>' : `<button class="btn" data-a="knext">${s.neu ? all ? 'Gelernt, das ganze Gedicht steht' : 'Gelernt' : 'Aufgesagt'}</button>`}<p class="mut">Text: ${s.g.src.map(([q, u]) => `<a href="${u}">${q}</a>`).join(', ')}</p>`;
  } else {
    const k = stueck(s.id); name = s.w ? 'Wochenrunde' : k.pop ? 'Popkultur' : k.b;
    const img = k.bild ? `<img src="${k.bild}" alt="${esc(k.alt)}">` : '';
    h = s.t === 'piece' ? `${img}<h2>${k.t}</h2><p class="mut">${k.pop ? [k.b + (k.neu && k.b ? ', neu' : ''), k.s].filter(Boolean).join('. ') : k.s}</p><p class="kx">${k.x}</p>${k.ton ? '<button class="ghost" data-a="kton">Motiv anhören</button>' : ''}<button class="btn" data-a="knext">Gemerkt</button>${k.src ? `<p class="mut"><a href="${k.src}">Quelle</a></p>` : ''}`
      : `<p class="mut">Frage ${kp.st.slice(0, kp.i + 1).filter(x => x.t === 'q').length} von ${kp.st.filter(x => x.t === 'q').length}</p>${img.replace("<img", `<img class="sm"`)}<p class="kq">${k.q}</p><div class="kopt">${(s.o ||= mixed([k.a, ...k.o])).map((o, i) => `<button data-a="kans" data-v="${i}" ${s.pick != null ? 'disabled' : ''} class="${s.pick != null && o === k.a ? 'ok' : s.pick === i ? 'no' : ''}">${o}</button>`).join('')}</div><p role="status" class="ksay">${s.pick == null ? '' : s.o[s.pick] === k.a ? 'Richtig.' : `Richtig ist: ${k.a}.`}</p>${s.pick != null ? '<button class="btn" data-a="knext">Weiter</button>' : ''}`;
  }
  I.innerHTML = `<div class="sheet ksh"><div class="ptop"><h1>${name}</h1><button data-a="iclose">${s ? 'Schließen' : 'Fertig'}</button></div>${h}</div>`; I.scrollTop = 0;
  (s?.pick != null ? I.querySelector('[data-a=knext]') : I.querySelector('[data-a=iclose]')).focus({ preventScroll: true });
}
function kopfAnswer(id, r) { kp.n++; kp.ok += r; if (!(id in (dayOf(cur).kopf?.q || {}))) kopfPut({ q: { [id]: r } }); }
function kopfNext() {
  const s = kp.st[kp.i];
  if (s.neu) kopfPut({ z: { [s.g.id]: s.to } }); if (s.say) kopfPut({ r: 1 }); if (s.t === 'piece') kopfPut(s.id.startsWith('pop-') ? { p: s.id } : { k: s.id }); if (s.w && kp.i === kp.st.length - 1) kopfPut({ w: 1 });
  kp.i++; kopfPaint();
}
function motiv() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .05; [[392, 0, .16], [392, .2, .16], [392, .4, .16], [311.13, .6, 1.3]].forEach(([f, s, l]) => [1, 2, 3].forEach(k => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k / 2; o.type = 'triangle'; g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(.16 / k, t + s + .02); g.gain.setValueAtTime(.16 / k, t + s + l * .7); g.gain.linearRampToValueAtTime(0, t + s + l); o.connect(g).connect(ac.destination); o.start(t + s); o.stop(t + s + l); })); } catch { } }

/* ---------- Plan ---------- */
function vPlan(p) {
  const t = today(), ref = t < p.start ? p.start : t, mon = add(ref, -wd(ref)), wk = programWeek(p, ref);
  sel ||= { d: ref, part: 'am' }; const s = session(p, days(), sel.d, sel.part, { plan: sel.d > t }), all = triedBefore('9').size, nc = Object.values(EX).filter(e => allowed(p, e)).length;
  return `<h1>Deine Woche ${wk}</h1><p class="mut" style="margin-top:6px;max-width:66ch">Ziel: ${GOAL[p.goal]}. Zug, Druck und Beine kommen je zweimal, dazu Skill-Abende. Zwei Grundübungen je Bereich bleiben vier Wochen gleich, damit du Fortschritt siehst. Der Rest wechselt jedes Mal, und einmal pro Woche tauscht die App einen Abend gegen eine Überraschung. Welchen, erfährst du erst am Tag selbst. Jede vierte Woche ist leichter.${care(p) ? ' Du startest mit einem längeren Gelenk-Warm-up, und schwere Zugtage haben Abstand.' : ''} Deine Rückmeldung nach jeder Einheit bestimmt, wie schwer die nächste wird.</p>
  <div class="week">${WD.map((w, i) => { const d = add(mon, i); return `<div class="wday ${d === t ? 'now' : ''}"><b>${w}<small>${short(d)}</small></b>${['am', 'pm'].map(q => `<button class="${q}-c" data-a="sel" data-v="${d}" data-p="${q}" aria-pressed="${sel.d === d && sel.part === q}"><i>${q === 'am' ? 'Morgen' : 'Abend'}${dayOf(d)[q]?.done ? ' ✓' : ''}</i>${d > t ? focusName(eff(p, dayOf(d)), d, q) : session(p, days(), d, q).name}</button>`).join('')}</div>`; }).join('')}</div>
  <section class="sec" id="selx"><h2>${D(sel.d, { weekday: 'long' })} ${sel.part === 'am' ? 'Morgen' : 'Abend'}: ${s.name}</h2><p class="mut">${s.seg.filter(x => x.k === 'warm').length * 30} Sekunden Aufwärmen, ${s.seg.filter(x => x.k === 'cool').length * 30} Sekunden Ausklang. ${s.txt}</p>
  <ul class="exl" style="margin-top:8px">${s.list.map((e, i) => `<li>${fig(e)}<div><b>${e.name}</b>${i < s.ncore ? '<i class="tag">Kern</i>' : ''}<small>${e.eq ? EQ[e.eq] + '. ' : ''}${e.cue}</small><button class="txt" data-a="info" data-v="${e.id}" aria-label="${e.name}: So geht’s">So geht’s</button></div></li>`).join('')}</ul></section>
  <section class="sec" style="max-width:66ch"><details data-d="gym" ${open.gym ? 'open' : ''}><summary><h2>Statt Fitnessstudio</h2></summary>
  <p><b>Das deckt dein Plan ab:</b> alle großen Muskelgruppen, Rumpf, Beweglichkeit und Ausdauer. Unter „Verlauf“ siehst du jede Woche, wie viele Sätze jede Muskelgruppe bekommt.</p>
  <p><b>So bleibt es schwer genug:</b> erst mehr Wiederholungen, dann die nächste Hantel. Ist deine schwerste erreicht, senkst du langsamer, hältst unten und wechselst danach auf schwerere Varianten, bei den Beinen meist einbeinig. Im Profil stehen deine Hanteln, und die App schlägt nur diese Gewichte vor. Sind sie leicht, wählt die App Übungen, die ohne viel Gewicht fordern. Mit einem gepackten Rucksack kommst du noch weiter, einschalten kannst du ihn im Profil.</p>
  <p><b>Mehr Aufbau:</b> Zweimal pro Woche kannst du morgens „Heute lang trainieren“ wählen. Das dauert 28 Minuten, der Abend wird dann ruhig oder bleibt Skill-Training. Starten kannst du auch am Abend.</p>
  <p><b>Das kann er nicht ersetzen:</b> sehr schwere Lasten wie an Langhantel und Beinpresse. Muskeln wachsen auch mit leichteren Gewichten, wenn die Sätze anstrengend genug sind. Für maximale Kraft sind schwere Gewichte im Vorteil (<a href="https://pubmed.ncbi.nlm.nih.gov/33433148/">Auswertung</a>).</p>
  <p class="mut">Die Marken bei 5 und 10 Sätzen folgen der Einteilung einer <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5684266">Auswertung zum Wochenumfang</a>. 150 Minuten Ausdauer sind die Untergrenze der <a href="https://www.aerzteblatt.de/news/who-gibt-neue-aktivitaetsempfehlungen-heraus-fuer-die-gesundheit-zaehlt-jede-bewegung-35fe8935-43d0-4130-b000-ae2f7994608e">WHO-Empfehlung</a>.</p></details></section>
  <section class="sec"><details data-d="lib" ${open.lib ? 'open' : ''}><summary><h2>Alle ${Object.keys(EX).length} Übungen</h2></summary><p class="mut">${all} davon hast du schon gemacht. ${nc} passen zu deinen Angaben.</p>${Object.entries({ ...GNAME, mob: 'Beweglichkeit' }).map(([g, n]) => `<h3 style="margin:18px 0 8px">${n}</h3><div class="lib">${Object.values(EX).filter(e => GROUP[e.slot] === g).sort((a, b) => a.lvl - b.lvl).map(e => `<button data-a="info" data-v="${e.id}">${fig(e)}<b>${e.name}</b><small>${g === 'mob' ? '' : LVN[e.lvl] + '. '}${e.eq ? EQ[e.eq] : 'Ohne Gerät'}${allowed(p, e) ? '' : '. Für dich ausgeblendet'}</small></button>`).join('')}</div>`).join('')}</details></section>`;
}

/* ---------- Skills ---------- */
const WK = n => n === 1 ? '1 Woche' : n + ' Wochen';
function roadText(p, r) {
  const u = HOLD.has(r.id) ? 's' : r.goal === 1 ? 'Wiederholung' : 'Wiederholungen', e = EX[r.id].name;
  return { confirm: `Ziel erreicht${need(p) > 1 ? `, an ${r.hit} von ${need(p)} Tagen` : ''}. Schaffst du es noch einmal an einem anderen Tag, kommt die nächste Stufe.`,
    data: `Für eine Schätzung brauche ich Werte von mindestens drei Tagen über zwei Wochen, bisher ${r.days === 1 ? 'ist es ein Tag' : `sind es ${r.days} Tage`}. Trag nach jedem Satz ${e} deine Werte ein.`,
    flat: 'Deine Werte steigen gerade nicht messbar. Mach die Sätze sauberer, schlaf genug und lass ein bis zwei Wiederholungen in Reserve.',
    far: 'Du wirst langsam besser. Bei diesem Tempo dauert es noch mehr als ein halbes Jahr, das wird mit jedem Eintrag genauer.',
    est: r.state === 'est' ? `Bei deinem jetzigen Tempo (plus ${num(r.rate)} ${HOLD.has(r.id) ? 'Sekunden' : 'Wiederholungen'} pro Woche) schaffst du das in etwa ${r.from} bis ${WK(r.to)}, also zwischen ${D(add(today(), r.from * 7), { day: 'numeric', month: 'long' })} und ${D(add(today(), r.to * 7), { day: 'numeric', month: 'long' })}.` : '' }[r.state];
}
function road(p) {
  if (!usable(p, 'pull')) return '';
  const r = roadmap(p, days(), 'pull', today()), st = PATHS.pull.st, b = bests(days());
  if (r.done) return '<section class="road"><h2>Klimmzug-Fahrplan</h2><p>Alle sechs Stufen geschafft. Ab jetzt sammelst du Wiederholungen oder nimmst einen neuen Skill in den Fokus.</p></section>';
  const when = i => st.slice(i).flatMap(([e, n]) => Object.entries(b[e]?.by || {}).filter(x => x[1] >= n).map(x => x[0])).sort()[0];
  return `<section class="road"><h2>Klimmzug-Fahrplan</h2><div class="now">${fig(EX[r.id])}<div><b>Nächster Schritt: ${goalText(r.id, r.goal)}</b><p>${EX[r.id].name}. ${r.best ? `Dein Bestwert: ${int(r.best)} ${unit(r.id).replace('.', '')}.` : 'Noch kein Wert.'}</p><div class="bar"><i style="width:${Math.min(100, r.best / r.goal * 100)}%"></i></div></div></div><p>${roadText(p, r)}</p>
  <ol>${st.map(([e, n], i) => `<li class="${i < r.s ? 'd' : i === r.s ? 'c' : ''}"><b>${EX[e].name}</b><small>${goalText(e, n)}${i < r.s ? when(i) ? `, geschafft am ${short(when(i))}` : ', übersprungen' : i === r.s ? ', hier bist du' : ''}</small></li>`).join('')}</ol>${r.state === 'est' ? '<p class="mut">Die Schätzung nutzt nur deine Einträge der letzten acht Wochen. Fortschritt verläuft selten gleichmäßig.</p>' : ''}</section>`;
}
function vSkills(p) {
  const b = bests(days()), foc = skillsOf(p), ks = Object.keys(PATHS).sort((x, y) => (foc.includes(y) - foc.includes(x)));
  return `<h1>Skills</h1><p class="mut" style="margin:6px 0 16px;max-width:66ch">Bis zu zwei Pfade stehen im Fokus. Skill-Abende sind Dienstag und Samstag${care(p) ? ', Zug- und Bein-Skills immer am Samstag' : ''}. ${care(p) ? 'Erreichst du das Ziel an zwei verschiedenen Tagen, geht es in die nächste Stufe. So kommen Sehnen und Gelenke mit.' : 'Erreichst du das Ziel in einem Satz, geht es in die nächste Stufe.'}</p>${road(p)}<div class="skills">${ks.map(k => {
    const P = PATHS[k], ok = usable(p, k), s = stageOf(p, k, b), c = Math.min(5, s), [id, n] = P.st[c], best = b[id]?.n, on = foc.includes(k);
    return `<section class="skill ${on ? 'on' : ''}"><header><h2>${P.name}</h2>${ok ? `<button data-a="focus" data-v="${k}" aria-pressed="${on}">${on ? 'Im Fokus' : 'In den Fokus'}</button>` : ''}</header>${fig(EX[id])}
    <div class="seg6">${P.st.map((_, i) => `<i class="${i < s ? 'd' : i === s ? 'c' : ''}"></i>`).join('')}</div>
    ${ok ? `<p><b>${s > 5 ? 'Pfad geschafft' : `Stufe ${c + 1}: ${EX[id].name}`}</b><br>Ziel: ${goalText(id, n)}. ${best ? `Bestwert: ${int(best)} ${unit(id)}${need(p) > 1 && s < 6 && hits(b, P.st[c]) ? `, Ziel an ${hits(b, P.st[c])} von ${need(p)} Tagen erreicht` : ''}` : 'Noch kein Wert'}</p>` : '<p>Pausiert, weil du im Profil Schultern, Rücken, Knie oder Handgelenke schonst.</p>'}
    <details data-d="s-${k}" ${open['s-' + k] ? 'open' : ''}><summary>Alle Stufen</summary><ol>${P.st.map(([e, g], i) => `<li class="${i < s ? 'd' : i === s ? 'c' : ''}"><div><b>${EX[e].name}</b><small>${goalText(e, g)}${i < s ? ', geschafft oder übersprungen' : ''}</small></div><button class="txt" data-a="info" data-v="${e}" aria-label="${EX[e].name}: So geht’s">So geht’s</button>${ok && i !== s && !P.st.slice(i).some(([x, y]) => hits(b, [x, y]) >= need(p)) ? `<button class="txt" data-a="stage" data-v="${k}" data-i="${i}">Hier einsteigen</button>` : ''}</li>`).join('')}</ol></details></section>`;
  }).join('')}</div><p class="mut" style="margin-top:16px;max-width:66ch">Prüfe vor jedem Training, ob die Stange fest sitzt. Die Zielwerte sind Richtwerte, angelehnt an übliche Calisthenics-Progressionen. Saubere Technik zählt mehr als die Zahl.</p>`;
}

/* ---------- Einstufungstest ---------- */
const TEST = [
  ['klimmzug', 'Aus dem gestreckten Arm, Kinn über die Stange. Schaffst du keinen, trag 0 ein.'],
  ['aktivhang', 'Schulterblätter nach unten, Arme gestreckt. Stopp die Zeit, wenn du loslässt.'],
  ['liege', 'So viele saubere Liegestütze am Stück wie möglich. Die Körperlinie bleibt gerade.'],
  ['hollow', 'Unterer Rücken am Boden. Stopp die Zeit, wenn er abhebt.'],
  ['kniebeuge', 'So viele Kniebeugen wie möglich in 60 Sekunden.', 60]
];
const lastTest = () => Object.keys(days()).filter(d => days()[d].test && d <= today()).sort().pop();
function testDue() { const l = lastTest(); return !l ? 'Etwa 8 Minuten. Danach passen Übungen und Stufen genau zu dir. Mach ihn ausgeruht und aufgewärmt.' : diff(l, today()) >= 28 ? `Der letzte ist ${diff(l, today())} Tage her. Miss deinen Fortschritt.` : ''; }
// Körper-Check: Balance, Beweglichkeit, Taille. Hat keinen Einfluss auf die Trainingsstufen.
const BODY = {
  balance: { name: 'Einbeinstand, Augen zu', fig: { fig: 'oneleg', slot: 'calf' }, hold: true, unit: 'Sekunden', max: 300, txt: 'Barfuß in einen Türrahmen stellen, die Hände knapp vor dem Rahmen. Ein Bein anheben, Augen schließen. Stopp, sobald du dich festhältst oder der Fuß aufsetzt. Teste beide Beine und trag die kürzere Zeit ein. Bei Schwindel überspringen.' },
  reach: { name: 'Finger zum Boden', fig: { fig: 'toetouch', slot: 'hinge' }, unit: 'Zentimeter', max: 80, txt: 'Beine gestreckt, langsam nach vorn beugen, nicht wippen. Miss den Abstand von den Fingerspitzen zum Boden. Berührst du ihn, trag 0 ein.' },
  waist: { name: 'Taillenumfang', unit: 'Zentimeter', min: 40, max: 200, txt: 'Leg das Maßband in der Mitte zwischen unterster Rippe und Beckenkamm an, knapp über dem Bauchnabel. Atme normal aus und miss dann.' }
};
const TI = id => BODY[id] || { name: EX[id].name, fig: EX[id], hold: HOLD.has(id), unit: HOLD.has(id) ? 'Sekunden' : 'Wiederholungen', max: 600 };
const lastBody = (k, before = '9') => Object.keys(days()).filter(d => d < before && d <= today() && (k ? days()[d].body?.[k] != null : days()[d].body)).sort().pop();
function bodyDue() { const l = lastBody(); return !l ? 'Etwa 3 Minuten: Balance, Beweglichkeit und Taille. Leg ein Maßband bereit.' : diff(l, today()) >= 28 ? `Der letzte ist ${diff(l, today())} Tage her. Drei Werte, etwa 3 Minuten.` : ''; }
function bodyEnd() {
  const v = ts.v; put(today(), { body: { ...(dayOf(today()).body || {}), ...v } });
  const P = $('player'), row = ([k, n]) => { const o = lastBody(k, today()), w = o ? n - days()[o].body[k] : 0, u = k === 'balance' ? ' s' : ' cm', good = k === 'balance' ? w > 0 : w < 0; return `<li><span>${BODY[k].name}<small>${!o ? 'dein Startwert' : !w ? 'wie beim letzten Mal' : `${w > 0 ? '+' : '−'}${num(Math.abs(w), w % 1 ? 1 : 0)}${u} seit ${short(o)}${good ? ', besser' : ''}`}</small></span><b>${num(n, n % 1 ? 1 : 0)}${u}</b></li>`; };
  P.innerHTML = `<div class="fin"><h1>Körper-Check</h1><ul class="best">${Object.entries(v).map(row).join('')}</ul>${'balance' in v ? '<p>Zum Vergleich: Mit geschlossenen Augen lagen in einer <a href="https://geriatrictoolkit.missouri.edu/balance/Normative_Values_for_the_Unipedal_Stance_Test_Springer-JGPT.pdf">Untersuchung</a> 40- bis 49-Jährige im Schnitt bei 13 Sekunden, 50- bis 59-Jährige bei 8. Gezählt wurde dort der beste von drei Versuchen auf einem Bein.</p>' : ''}<p>Der nächste Check ist in vier Wochen dran.</p><button class="big main" data-a="tquit">Fertig</button></div>`; P.querySelector('button').focus();
}
let ts = null, tt = 0;
function testStart(_, body) { flush(); try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { } const p = profile(); ts = { body: !!body, l: body ? Object.entries(BODY).filter(([k]) => !(k === 'reach' && (p.limits || '').includes('b'))).map(([k, x]) => [k, x.txt]) : TEST.filter(([id]) => allowed(p, EX[id])), i: 0, v: {}, t0: 0 }; if (!ts.l.length) { ts = null; return toast('Mit deinen Angaben ist kein Test nötig'); } $('player').hidden = false; document.body.style.overflow = 'hidden'; testPaint(); }
function testPaint() {
  const [id, txt, lim] = ts.l[ts.i], P = $('player'), e = TI(id), h = e.hold, old = ts.body ? days()[lastBody(id)]?.body[id] : days()[lastTest()]?.test?.[id]; P.className = 'pm-c test';
  P.innerHTML = `<div class="ptop"><button data-a="tquit">Abbrechen</button><b style="white-space:nowrap">${ts.i + 1} von ${ts.l.length}</b><button data-a="tskip">Überspringen</button></div>${still()}${e.fig ? fig(e.fig) : ''}<div class="ptxt"><h1>${e.name}</h1><p>${txt}${care(profile()) && !lim && !ts.body ? ' Hör auf, sobald die Technik nachlässt.' : ''}</p></div>
  ${h || lim ? `<div class="clock" id="tclock">${lim || 0}</div><button class="big" id="tgo" data-a="tgo">Start</button>` : ''}
  <label class="tin" for="tval"><span>${e.unit}${old != null ? `, letzter ${ts.body ? 'Check' : 'Test'} ${num(old, old % 1 ? 1 : 0)}` : ''}</span><input type="text" inputmode="${ts.body && !h ? 'decimal' : 'numeric'}" id="tval" autocomplete="off"></label><p class="err" id="terr" role="alert"></p><button class="big main" data-a="tnext">${ts.i === ts.l.length - 1 ? ts.body ? 'Speichern' : 'Test auswerten' : 'Weiter'}</button>`;
  watch(P);
}
function testGo() {
  const [id, , lim] = ts.l[ts.i], B = $('tgo');
  if (ts.t0) { clearInterval(tt); if (!lim) $('tval').value = Math.floor((performance.now() - ts.t0) / 1000); ts.t0 = 0; B.textContent = 'Neu starten'; awake(false); return; }
  ts.t0 = performance.now() + 3000; B.textContent = 'Stopp'; awake(true); let was = null;
  tt = setInterval(() => { const x = (performance.now() - ts.t0) / 1000, c = $('tclock'); if (!c) return clearInterval(tt); const n = x < 0 ? Math.ceil(-x) : lim ? Math.max(0, Math.ceil(lim - x)) : Math.floor(x); if (n !== was) { if (x < 0) beep(660); else if (was !== null && was <= 1 && x < 1) beep(990, .4); was = n; c.textContent = n; c.classList.toggle('pre', x < 0); } if (lim && x >= lim) { clearInterval(tt); ts.t0 = 0; beep(990, .6); B.textContent = 'Neu starten'; $('tval').focus(); } }, 100);
}
function testNext(skip) {
  const id = ts.l[ts.i][0];
  if (skip !== true) { const e = TI(id), n = ts.body ? parse($('tval').value) : parseInt0($('tval').value), lo = e.min || 0; if (n === null || !(n >= lo && n <= e.max)) { $('terr').textContent = `Bitte eine Zahl zwischen ${lo} und ${e.max} eintragen oder überspringen.`; return; } ts.v[id] = ts.body ? Math.round(n * 10) / 10 : Math.round(n); }
  clearInterval(tt); ts.t0 = 0; if (++ts.i < ts.l.length) return testPaint();
  const v = ts.v; if (!Object.keys(v).length) return testEnd();
  if (ts.body) return bodyEnd();
  const step = (n, a) => 1 + a.filter(x => n >= x).length, u = {};
  if ('klimmzug' in v) u.pull = v.klimmzug ? step(v.klimmzug, [1, 1, 4, 9]) : (v.aktivhang || 0) >= 20 ? 2 : 1;
  if ('liege' in v) u.push = step(v.liege, [1, 6, 16, 31]);
  if ('hollow' in v) u.core = step(v.hollow, [10, 25, 40, 60]);
  if ('kniebeuge' in v) u.legs = step(v.kniebeuge, [20, 30, 40, 50]);
  put(today(), { test: v }); if (Object.keys(u).length) put('profile', { ...u, baseFrom: today() });
  const P = $('player'); P.innerHTML = `<div class="fin"><h1>Dein Niveau</h1><div class="res">${Object.entries(u).map(([k, n]) => `<div class="lv"><span>${GNAME[k]}</span><div class="bar"><i style="width:${n * 20}%"></i></div><span>${LVN[n]}</span></div>`).join('')}</div><p>Dein Programm ist angepasst. Den nächsten Test machst du in vier Wochen.</p><button class="big main" data-a="tquit">Fertig</button></div>`; P.querySelector('button').focus();
}
function testEnd() { clearInterval(tt); awake(false); ts = null; $('player').hidden = true; $('player').innerHTML = ''; document.body.style.overflow = ''; draw(true); }

/* ---------- Verlauf ---------- */
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const mean7 = d => avg([...Array(7)].map((_, i) => dayOf(add(d, -i)).kg).filter(x => x > 0).map(Number));
function cols(id, key, color, goal, unit) {
  const t = today(), L = [...Array(14)].map((_, i) => add(t, i - 13)), v = L.map(d => +dayOf(d)[key] || 0), max = Math.max(goal * 1.15, ...v);
  return `<div class="cols" style="--c:${color}"><span class="goal" style="bottom:${goal / max * 100}%"></span>${L.map((d, i) => `<button data-a="col" data-v="${id}" data-t="${D(d, { weekday: 'short', day: 'numeric', month: 'numeric' })}: ${v[i] ? int(v[i]) + ' ' + unit : 'kein Eintrag'}" aria-label="${short(d)} ${int(v[i])} ${unit}"><i style="height:${v[i] / max * 100}%"></i></button>`).join('')}</div><div class="axis"><span>${short(L[0])}</span><span>Ziel ${int(goal)}</span><span>heute</span></div><p class="tip mut" id="${id}">Tippe auf einen Tag für den Wert.</p>`;
}
// Abzeichen werden immer aus den Einträgen berechnet, nichts davon wird extra gespeichert.
function badges(p) {
  const a = days(), K = Object.keys(a).sort(), n = K.reduce((x, d) => x + !!a[d].am?.done + !!a[d].pm?.done, 0), b = bests(a), full = K.filter(d => a[d].am?.done && a[d].pm?.done).length;
  let run = 0, top = 0, prev = ''; K.filter(d => trained(a[d])).forEach(d => { run = prev && add(prev, 1) === d ? run + 1 : 1; top = Math.max(top, run); prev = d; });
  const st = K.reduce((x, d) => x + (+a[d].steps || 0), 0);
  const L = [['Erste Einheit', n, 1], ['10 + 10 an einem Tag', full, 1], ['7 Tage in Folge', top, 7], ['Challenge, 21 Tage komplett', challenge(p, a, today()).best, CHAL.need], ['Plank-Challenge', Math.min(PLANK.n, plank(p, a, today()).count), PLANK.n], ['30 Tage in Folge', top, 30], ['Comeback geschafft', K.filter(d => isBack(a[d])).length, 1], ['50 verschiedene Übungen', triedBefore('9').size, 50], ['Erstes Gedicht auswendig', Object.keys(kopfStand(since(p, a, today()), today()).fin).length, 1], ['25 Einheiten', n, 25], ['100 Einheiten', n, 100], ['Erster Klimmzug', b.klimmzug?.n || 0, 1], ['10 Klimmzüge am Stück', b.klimmzug?.n || 0, 10], ['L-Sit, 10 Sekunden', b.lsit?.n || 0, 10], ['Freier Handstand', b.handstand?.n || 0, 5], ['Erster Pistol Squat', b.pistol?.n || 0, 1], ['100.000 Schritte', st, 100000]];
  return `<section class="sec"><h2>Abzeichen</h2><p class="mut" style="margin-bottom:10px">${L.filter(x => x[1] >= x[2]).length} von ${L.length} erreicht</p><div class="badges">${L.map(([t, v, g]) => `<div class="${v >= g ? 'on' : ''}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l15.6 9v18L20 38 4.4 29V11z"/>${v >= g ? '<path class="tick" d="M12.5 20.5l5 5 10-11"/>' : ''}</svg><b>${t}</b><small>${v >= g ? 'Erreicht' : `${int(v)} von ${int(g)}`}</small></div>`).join('')}</div></section>`;
}
function bestList() {
  const b = Object.entries(bests(days())).sort((x, y) => y[1].d.localeCompare(x[1].d)), T = Object.keys(days()).filter(d => days()[d].test).sort().slice(-4);
  return `<div class="two sec"><section><h2 style="margin-bottom:6px">Bestwerte</h2>${b.length ? `<ul class="best">${b.slice(0, 14).map(([id, x]) => `<li><span>${EX[id].name}<small>${short(x.d)}</small></span><b>${int(x.n)} ${unit(id)}${x.kg ? ` × ${num(x.kg, x.kg % 1 ? 1 : 0)} kg` : ''}</b></li>`).join('')}</ul>` : '<p class="card">Trag nach einer Einheit deine Wiederholungen oder Haltezeiten ein, dann stehen hier deine Bestwerte.</p>'}</section>
  <section><h2 style="margin-bottom:6px">Einstufungstests</h2>${T.length ? `<table><thead><tr><th></th>${T.map(d => `<th>${short(d)}</th>`).join('')}</tr></thead><tbody>${TEST.map(([id]) => `<tr><th>${EX[id].name}</th>${T.map(d => `<td>${days()[d].test[id] != null ? int(days()[d].test[id]) + (HOLD.has(id) ? ' s' : '') : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="card">Noch kein Test.</p>'}<button class="ghost" data-a="test" style="margin-top:12px">Test ${T.length ? 'wiederholen' : 'starten'}</button></section></div>`;
}
const half = n => num(n, n % 1 ? 1 : 0);
function bilanz(p) {
  const t = today(), mon = add(t, -wd(t)), b = balance(p, days(), mon, t), goal = +p.cardio || 150, low = b.rows.filter(r => r.done + r.plan < 5), pct = n => Math.min(100, n / 14 * 100);
  let tip = 'Mit den geplanten Einheiten kommt jede Muskelgruppe auf mindestens 5 Sätze.';
  if (low.length) {
    const f = [...new Set(low.map(r => MGFOCUS[r.g]).filter(Boolean))], next = [...Array(7 - wd(t))].map((_, i) => add(t, i)).find(d => f.includes(focusOf(eff(p, dayOf(d)), d, 'am')) && !dayOf(d).am?.done && longOk(p, days(), d));
    tip = `Unter 5 Sätzen: ${low.map(r => r.name).join(', ')}. ${next ? `Eine lange Einheit am ${next === t ? 'heutigen Tag' : D(next, { weekday: 'long' })} gleicht das am ehesten aus.` : programWeek(p, t) % 4 === 0 ? 'In der leichteren Woche ist das so gewollt.' : 'Nächste Woche hilft eine lange Einheit.'}`;
  }
  return `<section class="sec bil"><h2>Wochenbilanz</h2><p class="mut">Sätze je Muskelgruppe seit Montag. Hell ist erledigt, dunkler noch geplant. Mithelfende Muskeln zählen halb.</p><div class="bl"><div class="sc" aria-hidden="true"><span></span><div><i style="left:${pct(5)}%">5</i><i style="left:${pct(10)}%">10</i></div><span></span></div>${b.rows.map(r => `<div class="br"><span>${r.name}</span><div class="tr"><i style="width:${pct(r.done)}%"></i><u style="width:${Math.min(100 - pct(r.done), pct(r.plan))}%"></u><s style="left:${pct(5)}%"></s><s style="left:${pct(10)}%"></s></div><b aria-label="${half(r.done)} erledigt, ${half(r.plan)} geplant">${half(r.done)}<small> von ${half(r.done + r.plan)}</small></b></div>`).join('')}</div><p>${tip}</p>
  <h3>Ausdauer</h3><p><b>${int(b.cardio)} von ${int(goal)} Minuten.</b> Gezählt werden Rad, zügiges Gehen und Ausdauer-Einheiten. Dein Schrittziel hast du an ${b.stepDays} ${b.stepDays === 1 ? 'Tag' : 'Tagen'} erreicht.</p><div class="bar"><i style="width:${Math.min(100, b.cardio / goal * 100)}%"></i></div></section>`;
}
function vVerlauf(p) {
  const t = today(), all = days(), mon = add(t, -wd(t)), wk = [...Array(7)].map((_, i) => add(mon, i)).filter(d => d <= t);
  const u = wk.reduce((n, d) => n + !!dayOf(d).am?.done + !!dayOf(d).pm?.done, 0), st = [...Array(7)].map((_, i) => dayOf(add(t, -i)).steps).filter(x => x > 0).map(Number), bike = wk.reduce((n, d) => n + (+dayOf(d).bikeMin || 0), 0);
  const L = levels(p, all, add(t, 1)), first = add(mon, -28), keys = Object.keys(all).filter(d => done4(all[d]).some(Boolean) || planked(all[d])).sort().reverse();
  const w = Object.keys(all).filter(d => all[d].kg > 0).length;
  return `<h1>Verlauf</h1>${countdown(p)}<div class="tiles"><div class="card"><b>${u}</b>von 14 Einheiten diese Woche</div><div class="card"><b>${streak(since(p, all, t), t)}</b>Trainingstage in deiner Serie</div><div class="card"><b>${st.length ? int(avg(st)) : '–'}</b>Schritte im Schnitt, 7 Tage</div><div class="card"><b>${int(bike)}</b>Radminuten diese Woche</div></div>
  ${chalLine(p)}${plankHist(p)}${bilanz(p)}${monat(p)}
  <section class="sec"><h2>Gewicht</h2>${w ? `<div class="seg">${[[30, '30 Tage'], [90, '90 Tage'], [365, '1 Jahr']].map(([v, n]) => `<button data-a="range" data-v="${v}" aria-pressed="${range === v}">${n}</button>`).join('')}</div><p class="tip" id="wtip"></p><svg id="wchart" role="img" aria-label="Gewichtsverlauf"></svg><p class="mut">Punkte sind einzelne Tage, die Linie ist der Schnitt der letzten 7 Tage. Tagesschwankungen von ein bis zwei Kilo sind normal.</p>` : '<p class="card">Trage unter „Heute“ dein erstes Gewicht ein, dann erscheint hier deine Kurve.</p>'}</section>
  <div class="two sec"><section class="card"><h2 style="margin-bottom:10px">Schritte</h2>${cols('ct', 'steps', 'var(--coral)', p.steps, 'Schritte')}</section><section class="card"><h2 style="margin-bottom:10px">Fahrrad</h2>${cols('cb', 'bikeMin', 'var(--blue)', 30, 'Minuten')}</section></div>
  <div class="two sec"><section><h2 style="margin-bottom:10px">Training, 5 Wochen</h2><div class="cal">${WD.map(x => `<span>${x}</span>`).join('')}${[...Array(35)].map((_, i) => { const d = add(first, i), x = dayOf(d); return `<div class="${d > t ? 'fut' : ''}" title="${short(d)}: Morgen ${x.am?.done ? 'ja' : 'nein'}, Abend ${x.pm?.done ? 'ja' : 'nein'}">${day(d).getDate()}<s><u class="${x.am?.done ? 'a' : ''}"></u><u class="${x.pm?.done ? 'p' : ''}"></u></s></div>`; }).join('')}</div><p class="mut" style="margin-top:6px">Links der Morgen, rechts der Abend.</p></section>
  <section><h2 style="margin-bottom:10px">Deine Stufen</h2>${Object.entries(GNAME).map(([k, n]) => `<div class="lv"><span>${n}</span><div class="bar"><i style="width:${L[k] / 5 * 100}%"></i></div><span>${LVN[Math.floor(L[k])]}</span></div>`).join('')}<p class="mut" style="margin-top:6px">„Zu leicht“ hebt eine Stufe an, „zu hart“ senkt sie.</p></section></div>
  ${badges(p)}${bestList()}
  <section class="sec"><details data-d="log" ${open.log ? 'open' : ''}><summary><h2>Alle Einträge</h2></summary>${keys.length ? `<ul class="log">${keys.slice(0, 120).map(d => { const x = all[d]; return `<li><button data-a="goto" data-v="${d}"><b>${D(d, { weekday: 'short', day: 'numeric', month: 'numeric' })}</b>${[x.kg > 0 && num(x.kg) + ' kg', x.steps > 0 && int(x.steps) + ' Schritte', x.bikeMin > 0 && int(x.bikeMin) + ' Min. Rad', x.bikeKm > 0 && num(x.bikeKm) + ' km', x.walkMin > 0 && int(x.walkMin) + ' Min. zügig gegangen', x.am?.done && 'Morgen ✓', x.pm?.done && 'Abend ✓', planked(x) && 'Plank ✓', (x.kopf?.z || x.kopf?.k || x.kopf?.w || x.kopf?.q) && 'Kopf ✓'].filter(Boolean).join(', ')}</button></li>`; }).join('')}</ul>` : '<p class="mut">Noch keine Einträge.</p>'}</details>${dl && keys.length ? '<button class="ghost" data-a="csv" style="margin-top:10px">Als Tabelle (CSV) sichern</button>' : ''}</section>`;
}
function chart(p) {
  const s = $('wchart'); if (!s) return;
  const t = today(), from = add(t, 1 - range), pts = Object.keys(days()).filter(d => d >= from && d <= t && days()[d].kg > 0).sort().map(d => ({ d, v: +days()[d].kg, m: mean7(d) })), tip = $('wtip');
  if (!pts.length) { s.innerHTML = ''; tip.textContent = 'Kein Gewicht in diesem Zeitraum.'; return; }
  const W = s.clientWidth || 340, H = 250, l = 38, r = 14, tp = 12, b = 26, x0 = pts[0].d, span = Math.max(6, diff(x0, t));
  const vs = pts.flatMap(q => [q.v, q.m]); if (p.target > 0) vs.push(+p.target);
  let lo = Math.floor(Math.min(...vs) - .5), hi = Math.ceil(Math.max(...vs) + .5), step = [1, 2, 5, 10, 20, 50].find(k => (hi - lo) / k <= 5) || 50; lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const X = d => l + diff(x0, d) / span * (W - l - r), Y = v => tp + (hi - v) / (hi - lo) * (H - tp - b);
  let g = ''; for (let v = lo; v <= hi; v += step) g += `<path d="M${l} ${Y(v)}H${W - r}" stroke="var(--line)"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  if (p.target > 0) g += `<path d="M${l} ${Y(p.target)}H${W - r}" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="v" x="${W - r}" y="${Y(p.target) - 6}" text-anchor="end">Ziel ${num(p.target)}</text>`;
  g += `<text x="${l}" y="${H - 6}">${short(x0)}</text><text x="${W - r}" y="${H - 6}" text-anchor="end">${short(add(x0, span))}</text>`;
  g += pts.map(q => `<circle cx="${X(q.d)}" cy="${Y(q.v)}" r="4" fill="var(--coral)" opacity="${range > 90 ? .3 : .6}"/>`).join('') + `<polyline points="${pts.map(q => X(q.d) + ',' + Y(q.m)).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  s.innerHTML = g + '<g id="cross"></g>';
  const show = q => { tip.textContent = `${D(q.d, { day: 'numeric', month: 'long' })}: ${num(q.v)} kg, 7-Tage-Schnitt ${num(q.m)} kg`; $('cross').innerHTML = `<path d="M${X(q.d)} ${tp}V${H - b}" stroke="var(--mut)"/><circle cx="${X(q.d)}" cy="${Y(q.m)}" r="5.5" fill="var(--blue)" stroke="var(--bg)" stroke-width="2"/>`; };
  show(pts.at(-1));
  s.onpointermove = s.onpointerdown = e => { const x = e.clientX - s.getBoundingClientRect().left; show(pts.reduce((a, q) => Math.abs(X(q.d) - x) < Math.abs(X(a.d) - x) ? q : a)); };
}

/* ---------- Angaben (Start und Profil) ---------- */
const Q = {
  goal: ['Was ist dein Ziel?', [['abnehmen', 'Abnehmen'], ['muskel', 'Muskeln aufbauen'], ['fit', 'Fitter werden']]],
  exp: ['Wie trainiert bist du?', [['1', 'Einstieg oder lange Pause'], ['2', 'Ab und zu aktiv'], ['3', 'Regelmäßig im Training']]],
  push: ['Wie viele Liegestütze schaffst du am Stück?', [['1', 'Keine'], ['2', '1 bis 5'], ['3', '6 bis 15'], ['4', '16 bis 30'], ['5', 'Mehr als 30']]],
  pull: ['Wie viele Klimmzüge schaffst du am Stück?', [['1', 'Keinen, Hängen ist schwer'], ['2', 'Keinen, Hängen klappt'], ['3', '1 bis 3'], ['4', '4 bis 8'], ['5', 'Mehr als 8']]]
};
const first = () => { const y = new Date().getFullYear(), m = new Date().getMonth(); return m === 11 ? `${y + 1}-01-02` : today(); };
function fields(p) {
  const chip = (t, n, v, l, c) => `<label><input type="${t}" name="${n}" id="${n}-${v}" value="${v}" ${c ? 'checked' : ''}><span>${l}</span></label>`;
  return Object.entries(Q).map(([k, [q, o]]) => `<fieldset><legend>${q}</legend><div class="chips">${o.map(([v, l]) => chip('radio', k, v, l, String(p[k]) === v)).join('')}</div></fieldset>`).join('') +
    `<fieldset><legend>Was sollen wir schonen?</legend><div class="chips">${[['k', 'Knie'], ['b', 'Unterer Rücken'], ['s', 'Schultern'], ['w', 'Handgelenke']].map(([v, l]) => chip('checkbox', 'limits', v, l, (p.limits || '').includes(v))).join('')}</div></fieldset>
  <fieldset><legend>Sprünge im Training?</legend><div class="chips">${chip('radio', 'jump', '0', 'Ohne Sprünge', p.jump === '0')}${chip('radio', 'jump', '1', 'Mit Sprüngen', p.jump === '1')}</div></fieldset>
  <fieldset><legend>Rucksack als Zusatzgewicht?</legend><p class="mut" style="margin:0 0 8px;max-width:66ch">Freiwillig. Ein Rucksack mit Büchern oder Wasserflaschen macht Rudern, Kniebeugen und Kreuzheben schwerer, als es leichte Hanteln können. Fang mit 5 bis 10 kg an.</p><div class="chips">${chip('radio', 'pack', '0', 'Ohne Rucksack', p.pack !== '1')}${chip('radio', 'pack', '1', 'Mit Rucksack', p.pack === '1')}</div></fieldset>
  <fieldset><legend>Deine Werte</legend><div class="f3"><div><label class="t" for="fkg">Gewicht heute (kg)</label><input type="text" inputmode="decimal" id="fkg" autocomplete="off" value="${esc(p.fkg ?? '')}"></div><div><label class="t" for="ftarget">Zielgewicht (kg)</label><input type="text" inputmode="decimal" id="ftarget" autocomplete="off" value="${esc(p.ftarget ?? '')}" placeholder="freiwillig"></div><div><label class="t" for="fheight">Größe (cm)</label><input type="text" inputmode="numeric" id="fheight" autocomplete="off" value="${esc(p.fheight ?? '')}" placeholder="freiwillig"></div><div><label class="t" for="fsteps">Schritte pro Tag</label><input type="text" inputmode="numeric" id="fsteps" autocomplete="off" value="${esc(p.fsteps ?? '7.000')}"></div><div><label class="t" for="fmax">Kurzhanteln (kg je Stück)</label><input type="text" id="fmax" autocomplete="off" value="${esc(p.fmax ?? dbText(KG0))}"></div><div><label class="t" for="fcardio">Ausdauer pro Woche (Min.)</label><input type="text" inputmode="numeric" id="fcardio" autocomplete="off" value="${esc(p.fcardio ?? '150')}"></div><div><label class="t" for="fwater">Wasser pro Tag (Liter)</label><input type="text" inputmode="decimal" id="fwater" autocomplete="off" value="${esc(p.fwater ?? '1,5')}"></div><div><label class="t" for="fbday">Geburtstag${p.born > 0 && !p.fbday ? ` (bisher nur ${p.born})` : ''}</label><input type="date" id="fbday" value="${esc(p.fbday ?? '')}"></div><div><label class="t" for="fstart">Programmstart</label><input type="date" id="fstart" value="${esc(p.start)}"></div></div></fieldset>`;
}
const read = () => { const f = $('pf'), r = n => f.querySelector(`[name=${n}]:checked`)?.value || ''; return { goal: r('goal'), exp: r('exp'), push: r('push'), pull: r('pull'), limits: [...f.querySelectorAll('[name=limits]:checked')].map(e => e.value).join(''), jump: r('jump'), pack: r('pack'), fbday: $('fbday').value, fwater: $('fwater').value, born: +$('pf').dataset.born || null, fkg: $('fkg').value, ftarget: $('ftarget').value, fheight: $('fheight').value, fsteps: $('fsteps').value, fmax: $('fmax').value, fcardio: $('fcardio').value, start: $('fstart').value }; };
const toForm = p => ({ ...p, pack: p.pack === true ? '1' : '0', fkg: dayOf(today()).kg > 0 ? num(dayOf(today()).kg) : '', ftarget: p.target > 0 ? num(p.target) : '', fheight: p.height > 0 ? p.height : '', fbday: p.bday || '', fwater: num(p.water > 0 ? p.water : 1.5, p.water > 0 && p.water * 10 % 1 ? 2 : 1), jump: p.jumps === true ? '1' : p.quiet || p.jumps === false ? '0' : '', fsteps: int(p.steps), fmax: dbText(p.db), fcardio: int(p.cardio || 150) });
const CARETXT = '<p class="mut" style="max-width:66ch">Bei Herz-Kreislauf-Erkrankungen, akuten Schmerzen, nach einer Operation oder in der Schwangerschaft sprich vor dem Start mit deiner Ärztin oder deinem Arzt. Das gilt auch, wenn du lange nicht trainiert hast. Brich ab, wenn dir schwindlig wird oder etwas sticht.</p>';
const vStart = () => `<section class="hero"><div><p class="brand">Halbzeit</p><h1>10 Minuten morgens, 10 abends</h1><p style="margin-top:8px;font-size:17px">Calisthenics für zu Hause: Klimmzug, L-Sit, Handstand und mehr, Stufe für Stufe. Ein paar kurze Fragen, dann steht dein Programm.</p></div><div class="duo"><div>${fig(EX.lsit)}</div><div>${fig(EX.klimmzug)}</div></div></section><form id="pf" novalidate>${fields(form || { start: first() })}${CARETXT}<p class="err" id="ferr" role="alert"></p><div class="act"><button class="btn">Programm erstellen</button><button type="button" class="ghost" data-h="laden">Sicherung laden</button></div></form>`;
const vProfil = p => `<h1>Profil</h1><p class="mut" style="margin:6px 0 20px">Änderungen gelten ab der nächsten Einheit.</p><form id="pf" data-p="1" data-born="${p.born || ''}" novalidate>${fields(form || toForm(p))}<p class="err" id="ferr" role="alert"></p><div class="act"><button class="btn">Speichern</button></div></form><section class="sec"><h2>Kopf-Minuten</h2><p style="max-width:66ch;margin:6px 0 10px">Abends ein paar Gedichtzeilen, ein Stück Kultur und Popkultur passend zum Datum, am nächsten Morgen kurze Fragen dazu. Was du weißt, kommt in wachsenden Abständen wieder. Gedichte und Kultur reichen zurzeit für vier Wochen, Popkultur bis Ende Februar 2027.</p><button class="ghost" data-a="kopfon">${p.kopf === false ? 'Einschalten' : 'Ausschalten'}</button></section><section class="sec"><h2>Schlaf, Essen und Trinken</h2><p style="max-width:66ch;margin:6px 0 10px">Ein paar Tipps am Tag, alles freiwillig. Nach weniger als fünf Stunden Schlaf oder mit leerem Akku wird das Training leichter. Für Erwachsene bis 64 werden <a href="https://www.thensf.org/sleep-duration">sieben bis neun Stunden</a> empfohlen.</p><button class="ghost" data-a="tagon">${p.tag === false ? 'Einschalten' : 'Ausschalten'}</button></section>${ERINNERN.profil(HZ)}${ESSEN.profil(HZ)}<section class="sec">${CARETXT}<p class="mut" style="margin-top:12px;max-width:66ch">Das Schrittziel von 7.000 folgt einer Auswertung von 57 Studien (<a href="https://www.aerzteblatt.de/news/schon-7000-schritte-am-tag-sind-gut-fur-die-gesundheit">Ärzteblatt</a>).</p></section><section class="sec"><h2>Sicherung</h2><p style="max-width:66ch;margin:6px 0 10px">Deine Einträge liegen nur auf diesem Gerät. Löschst du die App, sind sie weg. Sichere sie deshalb ab und zu als Datei, zum Beispiel in iCloud Drive.</p><div class="act"><button type="button" class="ghost" data-h="sichern">Sicherung speichern</button><button type="button" class="ghost" data-h="laden">Sicherung laden</button></div></section>`;
V.addEventListener('submit', e => {
  e.preventDefault(); const f = read(), old = profile(), er = m => { $('ferr').textContent = m; };
  form = f;
  const miss = Object.keys(Q).find(k => !f[k]); if (miss) { er(`Bitte beantworte noch: ${Q[miss][0]}`); $(miss + '-' + Q[miss][1][0][0]).focus(); return; }
  const kg = parse(f.fkg), tg = parse(f.ftarget), h = parseInt0(f.fheight), st = parseInt0(f.fsteps);
  const inR = (v, a, b) => v === null || (v >= a && v <= b);
  if (!old && kg === null) { $('fkg').focus(); return er('Bitte trage dein heutiges Gewicht ein.'); }
  if (!inR(kg, 30, 300)) { $('fkg').focus(); return er(LIM.kg[2]); }
  if (!inR(tg, 30, 300)) { $('ftarget').focus(); return er('Bitte ein Zielgewicht zwischen 30 und 300 kg eingeben.'); }
  if (!inR(h, 120, 230)) { $('fheight').focus(); return er('Bitte die Größe in Zentimetern eingeben, zum Beispiel 178.'); }
  if (h && tg && tg < 18.5 * (h / 100) ** 2) { $('ftarget').focus(); return er(`Dieses Zielgewicht läge für deine Größe im Untergewicht. Bitte wähle mindestens ${num(Math.ceil(185 * (h / 100) ** 2) / 10)} kg.`); }
  const Y = new Date().getFullYear(), bday = /^\d{4}-\d\d-\d\d$/.test(f.fbday) ? f.fbday : null, born = bday ? +bday.slice(0, 4) : old?.bday ? null : old?.born ?? null;
  if (bday && !(born >= Y - 100 && born <= Y - 14)) { $('fbday').focus(); return er('Bitte prüfe das Jahr in deinem Geburtstag.'); }
  const wa = parse(f.fwater);
  if (wa === null || !(wa >= .5 && wa <= 5)) { $('fwater').focus(); return er('Bitte ein Trinkziel zwischen 0,5 und 5 Litern eingeben.'); }
  if (st === null || !(st >= 1000 && st <= 50000)) { $('fsteps').focus(); return er('Bitte ein Schrittziel zwischen 1.000 und 50.000 eingeben.'); }
  const mx = dbParse(f.fmax), ca = parseInt0(f.fcardio);
  if (!mx.length || mx.length > 12 || mx.some(x => !(x >= .5 && x <= 100))) { $('fmax').focus(); return er('Bitte deine Hanteln mit Strichpunkt getrennt eingeben, zum Beispiel 5; 3; 1.'); }
  if (ca === null || !(ca >= 10 && ca <= 1500)) { $('fcardio').focus(); return er('Bitte ein Ausdauerziel zwischen 10 und 1.500 Minuten eingeben.'); }
  if (!/^\d{4}-\d\d-\d\d$/.test(f.start)) { $('fstart').focus(); return er('Bitte ein Startdatum wählen.'); }
  const same = old && ['exp', 'push', 'pull'].every(k => String(old[k]) === f[k]);
  put('profile', { goal: f.goal, exp: +f.exp, push: +f.push, pull: +f.pull, limits: f.limits, quiet: f.jump === '0', jumps: f.jump === '1' ? true : f.jump === '0' ? false : null, bday, born, water: wa, target: tg, height: h, steps: Math.round(st), db: [...new Set(mx)], maxkg: Math.max(...mx), pack: f.pack === '1', cardio: Math.round(ca), start: f.start, baseFrom: same ? old.baseFrom || today() : today() });
  if (kg !== null) put(today(), { kg: Math.round(kg * 10) / 10 });
  form = null; sel = null; document.activeElement?.blur(); tab = 'heute'; cur = today(); history.replaceState(null, '', '#heute'); draw(true); scrollTo(0, 0); toast(old ? 'Gespeichert' : 'Dein Programm steht');
});

/* ---------- Geführtes Training ---------- */
let ac = null, lock = null;
function beep(f, len = .12) { if (!sound || !ac) return; try { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + len); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + len); } catch { } }
const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { } };
function start(part) {
  flush(); try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { }
  const s = session(profile(), days(), cur, part);
  pl = { date: cur, part, focus: s.focus, seg: s.seg.map(x => ({ ...x, e: x.e?.id })), ex: s.list.map(e => e.id), name: s.name, cb: s.focus === 'comeback', long: s.long, soft: s.light || s.easy, n: {}, kg: {}, last: 0, i: 0, left: s.seg[0].t * 1000, run: true, end: false, ask: false };
  $('player').hidden = false; document.body.style.overflow = 'hidden'; paint(); go();
}
function go() { clearInterval(timer); pl.last = performance.now(); timer = setInterval(tick, 200); awake(true); }
// Der zuletzt beendete Satz lässt sich in der Pause eintragen.
const lastSet = () => { const k = pl.seg[pl.i].k; if (k !== 'rest' && !(k === 'cool' && pl.seg[pl.i - 1]?.k === 'rest')) return -1; for (let i = pl.i; i >= 0; i--) if (pl.seg[i].k === 'work') return pl.seg[i].log && counts(EX[pl.seg[i].e]) ? i : -1; return -1; };
const goalOf = g => target(profile(), days(), pl.date, g.e, g.round, g.t, pl.soft);
const kgOf = id => pl.kg[id] ?? lastSets(days(), id, pl.date)?.sets.at(-1).kg ?? (EX[id].eq === 'D' ? startKg(profile(), id) : EX[id].eq === 'R' ? 5 : 0), kgT = n => n ? num(n, n % 1 ? 1 : 0) : '–';
function logBox() {
  const i = lastSet(); if (i < 0) return '';
  const id = pl.seg[i].e, t = goalOf(pl.seg[i]), v = pl.n[i];
  return `<div class="log1"><span>${EX[id].name}${perSide(EX[id]) ? ', je Seite' : ''}</span><button id="lm" data-a="cnt" data-v="-1" aria-label="Weniger">−</button><b id="lv">${v ?? '–'}<small> ${unit(id)}</small></b><button id="lp" data-a="cnt" data-v="1" aria-label="Mehr">+</button><small>${t.n ? `Vorgabe war ${int(t.n)} ${unit(id)}` : 'Wie viel hast du geschafft?'}</small></div>${loaded(id) ? `<div class="log1 kgl"><span>${EX[id].eq === 'R' ? 'Gewicht im Rucksack' : 'Gewicht je Hantel'}</span><button id="km" data-a="pkg" data-v="-0.5" aria-label="Weniger Gewicht">−</button><b id="kv">${kgT(kgOf(id))}<small> kg</small></b><button id="kp" data-a="pkg" data-v="0.5" aria-label="Mehr Gewicht">+</button></div>` : ''}`;
}
const halved = e => e && EX[e].cue.includes('ach der Hälfte') || e === 'armkreis';
function tick() {
  if (!pl || !pl.run || pl.end) return;
  const now = performance.now(), was = pl.left, g = pl.seg[pl.i]; pl.left -= now - pl.last; pl.last = now;
  const a = Math.ceil(was / 1000), b = Math.ceil(pl.left / 1000);
  if (a !== b && b > 0 && b <= 3) beep(660);
  if (g.k === 'work' && halved(g.e) && was > g.t * 500 && pl.left <= g.t * 500) { beep(880, .3); if ($('pcue')) $('pcue').textContent = EX[g.e].cue.includes('Richtung wechseln') ? 'Jetzt die Richtung wechseln' : 'Jetzt die Seite wechseln'; }
  if (pl.left <= 0) { const over = pl.left; step(1); if (!pl.end) pl.left += over; return; }
  clock();
}
function step(n) {
  const i = pl.i + n;
  if (i >= pl.seg.length) return finish();
  pl.i = Math.max(0, i); pl.left = pl.seg[pl.i].t * 1000; pl.last = performance.now(); beep(pl.seg[pl.i].k === 'rest' ? 440 : 990, .35); paint();
}
function clock() {
  const s = Math.max(0, Math.ceil(pl.left / 1000)), c = $('pclock'); if (!c) return;
  if (c.textContent !== String(s)) { c.textContent = s; const tot = Math.ceil(pl.seg.slice(pl.i + 1).reduce((a, x) => a + x.t, 0) + pl.left / 1000); $('ptot').textContent = `noch ${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')}`; }
  $('pseg').style.width = (1 - pl.left / 1000 / pl.seg[pl.i].t) * 100 + '%';
}
function paint() {
  const P = $('player'), g = pl.seg[pl.i];
  P.className = pl.part + '-c' + (!pl.end && g.k === 'rest' ? ' rest' : '') + (!pl.end && lastSet() >= 0 ? ' logr' : '');
  if (pl.end) {
    const b = bests(days(), pl.date), ids = [...new Set(pl.rows.map(x => x.e))], old = id => b[id] ? `, Bestwert ${setText(b[id])}` : '';
    P.innerHTML = `<div class="fin"><h1>${pl.edit ? 'Deine Werte' : (pl.part === 'am' ? 'Morgentraining' : 'Abendtraining') + ' geschafft'}</h1>${ids.length ? `<div class="sets">${ids.map(id => `<div class="${pl.rows.filter(x => x.e === id).length > 2 ? 'wd' : ''}"><b>${EX[id].name}</b><small>${unit(id)}${perSide(EX[id]) ? ' je Seite' : ''}${old(id)}</small><span>${loaded(id) ? `<label class="kgi"><input type="text" inputmode="decimal" id="kg-${id}" data-k="${id}" autocomplete="off" aria-label="${EX[id].name}, Gewicht in Kilogramm" value="${kgOf(id) ? num(kgOf(id), kgOf(id) % 1 ? 1 : 0) : ''}" placeholder="–"> kg</label>` : ''}${pl.rows.map((x, i) => x.e === id ? `<input type="text" inputmode="numeric" id="row-${i}" data-r="${i}" autocomplete="off" aria-label="${EX[id].name}, Satz ${x.r}" value="${x.n || ''}" placeholder="–">` : '').join('')}</span></div>`).join('')}</div><p id="rerr" role="alert">Trag ein, was du geschafft hast. Leere Felder zählen nicht.${ids.some(i => loaded(i)) ? ' Bei Hanteln gilt das Gewicht je Hantel.' : ''}</p>` : ''}<h2>Wie war es?</h2><div class="fb three">${Object.entries(FB).map(([k, n]) => `<button data-a="fb" data-v="${k}" ${pl.fb === k ? 'aria-pressed="true"' : ''}>${n[0].toUpperCase() + n.slice(1)}</button>`).join('')}</div><div><button class="txt" data-a="fb" data-v="">Ohne Rückmeldung speichern</button></div></div>`;
    P.scrollTop = 0; P.querySelector('.fb button').focus({ preventScroll: true }); return;
  }
  if (pl.ask) {
    P.innerHTML = `<div class="fin"><h1>Training beenden?</h1><div class="fb"><button data-a="resume">Weitertrainieren</button><button data-a="early">Als erledigt eintragen</button><button data-a="quit">Beenden, nichts eintragen</button></div></div>`;
    P.querySelector('button').focus(); return;
  }
  const nx = pl.seg.slice(pl.i + 1).find(x => x.e), e = EX[g.e || nx?.e] || EX.marsch, foc = document.activeElement?.id;
  const lab = { warm: 'Aufwärmen', cool: 'Ausklang', rest: 'Pause', work: `${g.core ? 'Kern, ' : ''}${g.lab}` }[g.k], up = g.k === 'work' ? g : g.k === 'rest' && nx?.k === 'work' ? nx : null, goal = up?.log && counts(EX[up.e]) ? goalOf(up).text : '';
  P.innerHTML = `<div class="ptop"><button id="px" data-a="ask">Beenden</button><b id="ptot"></b><button id="ps" data-a="sound" aria-pressed="${sound}">${sound ? 'Ton an' : 'Ton aus'}</button></div>
  <div class="segs">${pl.seg.map((x, i) => `<i style="flex:${x.t}"><b ${i === pl.i ? 'id="pseg"' : ''} style="width:${i < pl.i ? 100 : 0}%"></b></i>`).join('')}</div>
  ${still()}${fig(e)}<div class="ptxt"><b>${lab}</b><h1>${g.k === 'rest' ? 'Gleich: ' : ''}${e.name}</h1>${goal ? `<p class="goal1">${goal}</p>` : ''}${logBox() || `<p id="pcue">${e.cue}</p>`}${lastSet() < 0 ? `<button class="txt" id="pi" data-a="info" data-v="${e.id}">So geht’s</button>` : ''}</div><div class="clock" id="pclock"></div>
  <div class="pbtn"><button id="pb" data-a="back" aria-label="Zurück">Zurück</button><button id="pp" class="main" data-a="pause">${pl.run ? 'Pause' : 'Weiter'}</button><button id="pn" data-a="next">Vor</button></div>`;
  watch(P); clock(); ($(foc) || $('pp')).focus({ preventScroll: true });
}
function record(fb) {
  const sets = pl.rows.filter(x => x.n > 0).map(({ e, r, n, t, m }) => { const kg = loaded(e) ? kgOf(e) : 0, g = t ? target(profile(), days(), pl.date, e, r, t, pl.soft) : { m }, tm = g.up ? kg > g.kg ? 0 : g.alt : g.m; return { e, r, n, ...(kg > 0 ? { kg } : {}), ...(tm ? { m: tm } : {}) }; });
  put(pl.date, { [pl.part]: { done: true, at: pl.at || new Date().toISOString(), focus: pl.focus, ex: pl.ex, fb: fb || null, sets, log: [...new Set(pl.rows.map(x => x.e + '|' + x.r))], ...(pl.name ? { name: pl.name } : {}), ...(pl.cb ? { cb: true } : {}), ...(pl.long ? { long: true } : {}), ...(pl.work ? { work: pl.work } : {}) } });
}
function finish() {
  clearInterval(timer); pl.end = true; pl.run = false; pl.ask = false;
  pl.rows = pl.seg.map((g, i) => ({ g, i })).filter(({ g }) => g.k === 'work' && g.log && counts(EX[g.e])).map(({ g, i }) => ({ e: g.e, r: g.round, n: pl.n[i] || 0, t: g.t }));
  pl.work = countSets(pl.seg.slice(0, pl.early ? pl.i : pl.seg.length));
  record(); awake(false); paint();
}
// Werte einer erledigten Einheit nachtragen oder ändern.
function edit(part) {
  flush(); const x = dayOf(cur)[part]; if (!x) return; const n = x.focus === 'skill' ? 4 : 2, val = (e, r) => +(x.sets || []).find(q => q.e === e && q.r === r)?.n || 0;
  const slots = Array.isArray(x.log) ? x.log.map(q => q.split('|')).map(([e, r]) => [e, +r]) : [...Array(n)].flatMap((_, r) => (x.ex || []).map(e => [e, r + 1]));
  pl = { date: cur, part, focus: x.focus, ex: x.ex || [], at: x.at, fb: x.fb, name: x.name, cb: x.cb, long: x.long, work: x.work, edit: true, end: true, run: false, seg: [], n: {}, kg: Object.fromEntries((x.sets || []).filter(q => q.kg).map(q => [q.e, +q.kg])), rows: slots.filter(([e]) => counts(EX[e])).map(([e, r]) => ({ e, r, n: val(e, r), m: (x.sets || []).find(q => q.e === e && q.r === r)?.m })) };
  $('player').hidden = false; document.body.style.overflow = 'hidden'; paint();
}
function readRows() { document.querySelectorAll('[data-r]').forEach(e => { const n = parseInt0(e.value); pl.rows[+e.dataset.r].n = n > 0 && n <= 600 ? Math.round(n) : 0; }); document.querySelectorAll('[data-k]').forEach(e => { const n = parse(e.value); pl.kg[e.dataset.k] = n > 0 && n <= 100 ? Math.round(n * 10) / 10 : 0; }); }
function close() { tile = null; clearInterval(timer); awake(false); pl = null; $('player').hidden = true; $('player').innerHTML = ''; document.body.style.overflow = ''; draw(true); }
function pause(on) { pl.run = !on; pl.last = performance.now(); awake(!on); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { flush(); if (pl && pl.run) { pause(true); if (!pl.ask) paint(); } if (pk?.ph === 'hold') plankStop(); else if (pk?.ph === 'pre') plankPhase('ready'); }
  else { Object.keys(patch).forEach(k => { tries[k] = 0; push(k); }); if (seen !== today()) { if (cur === seen) cur = today(); seen = today(); draw(); } }
});
addEventListener('online', () => Object.keys(patch).forEach(k => { tries[k] = 0; push(k); }));
setInterval(() => { if (seen !== today() && !pl && !ts && !pk) { if (cur === seen) cur = today(); seen = today(); draw(); } }, 30000);

/* ---------- Erklärung einer Übung ---------- */
let back = null, resume = false;
function info(id, from) {
  const e = EX[id], h = HOW[id]; if (!e || !h) return;
  back = from; resume = !!(pl && pl.run && !pl.end); if (resume) { pause(true); paint(); }
  $('info').innerHTML = `<div class="sheet"><div class="ptop"><h1>${e.name}</h1><button data-a="iclose">Schließen</button></div>${still()}<div class="stage">${fig(e)}</div>
  <p class="mut"><b class="dot"></b>${MUSC[e.slot][0]}. ${e.slot === 'mob' ? '' : `Niveau ${LVN[e.lvl]}. `} ${e.eq ? EQ[e.eq] : 'Ohne Gerät'}</p>
  <h2>So geht’s</h2><ol>${h.steps.map(x => `<li>${x}</li>`).join('')}</ol><h2>Häufiger Fehler</h2><p>${h.wrong}</p><h2>Leichter</h2><p>${h.easy}</p></div>`;
  $('info').hidden = false; $('info').scrollTop = 0; $('player').inert = true; V.inert = true; document.body.style.overflow = 'hidden'; watch($('info')); $('info').querySelector('[data-a=iclose]').focus({ preventScroll: true });
}
function iclose() {
  if ($('info').hidden) return; kp = null;
  $('info').hidden = true; $('info').innerHTML = ''; $('player').inert = false; V.inert = false;
  if (pl) { if (resume) { pause(false); paint(); } } else { document.body.style.overflow = ''; if (!back) draw(true); }
  const t = back?.isConnected ? back : $('pi'); t?.focus({ preventScroll: true }); back = null; resume = false;
}
/* ---------- Bedienung ---------- */
const ACT = {
  tile(v) { flush(); top0 = scrollY; tile = v; if (v === 'chk') open.chk = true; draw(true); scrollTo(0, 0); $('view').querySelector('[data-a=untile]')?.focus({ preventScroll: true }); },
  untile() { flush(); const v = tile; tile = null; draw(true); scrollTo(0, top0); V.querySelector(`.tile[data-v=${v}],.cbar[data-v=${v}]`)?.focus({ preventScroll: true }); },
  kg0(v) { const e = $('kg0'), b = parse(e.value) ?? lastKg(cur); if (b >= 30 && b <= 300) e.value = num(e.value.trim() ? clamp(b + +v, 30, 300) : b + +v); else e.focus(); },
  kgsave() { const n = parse($('kg0').value); if (!(n >= 30 && n <= 300)) { $('kg0n').textContent = n === null ? 'Bitte trag dein Gewicht ein.' : LIM.kg[2]; $('kg0').focus(); return; } put(cur, { kg: Math.round(n * 10) / 10 }); document.activeElement?.blur(); draw(true); toast('Gewicht eingetragen'); },
  tab(v) { flush(); tile = null; form = null; tab = v; if (v === 'heute') cur = today(); history.replaceState(null, '', '#' + v); draw(true); scrollTo(0, 0); },
  day(v) { flush(); tile = null; const n = add(cur, +v); if (n <= today()) cur = n; draw(true); },
  goto(v) { tab = 'heute'; cur = v; history.replaceState(null, '', '#heute'); draw(true); scrollTo(0, 0); },
  kg(v) { const typed = parse($('kg').value), b = typed ?? lastKg(cur); if (!(b >= 30 && b <= 300)) { $('kg').focus(); return; } $('kg').value = num(typed === null ? b : clamp(b + +v, 30, 300)); saveField('kg', cur); },
  adapt() { flush(); back = null; resume = false; const d = dayOf(cur); $('info').innerHTML = `<div class="sheet"><div class="ptop"><h1>Tag anpassen</h1><button data-a="iclose">Fertig</button></div><p>Gilt nur für diesen Tag. Übungen und Belastung werden sofort neu gewählt.</p><div class="opts">${AD.map(([k, n]) => `<button data-a="ad" data-v="${k}" aria-pressed="${adOn(d, k)}">${n}</button>`).join('')}</div></div>`; $('info').hidden = false; V.inert = true; document.body.style.overflow = 'hidden'; $('info').querySelector('button').focus(); },
  ad(v, b) {
    const d = dayOf(cur), a = { ...(d.adapt || {}) }, on = !adOn(d, v);
    if (v === 'easy') put(cur, { easy: on, auto: false, swaps: null });
    else { if (v === 'quiet' || v === 'nogear') a[v] = on; else a.sore = ['push', 'pull', 'legs'].filter(k => k === v ? on : adOn(d, k)).join(','); put(cur, { adapt: a, swaps: null }); }
    b.setAttribute('aria-pressed', on);
  },
  chk(v, b) { flush(); chkSet(v, +b.dataset.i); }, chkedit() { flush(); open.chk = true; draw(true); V.querySelector('[data-a=chk]')?.focus({ preventScroll: true }); },
  prot() { flush(); put(cur, { prot: dayOf(cur).prot ? null : true }); draw(true); V.querySelector('[data-a=prot]').focus({ preventScroll: true }); },
  glas(v) { flush(); const d = dayOf(cur), o = +d.glas || 0, n = clamp(o + +v, 0, 24), z = glasses(profile(), d); if (n === o) return; put(cur, { glas: n || null }); draw(true); (V.querySelector(`[data-a=glas][data-v="${v}"]:not(:disabled)`) || V.querySelector('[data-a=glas].main')).focus({ preventScroll: true }); if (o < z && n >= z) toast('Trinkziel geschafft'); },
  frei() { flush(); put(cur, { frei: dayOf(cur).frei ? null : true }); draw(true); V.querySelector('[data-a=frei]').focus({ preventScroll: true }); },
  tagon() { const on = profile().tag === false; put('profile', { tag: on }); draw(true); toast(on ? 'Abfragen an' : 'Abfragen aus'); },
  monat(v) { flush(); mon = v; const away = tab !== 'verlauf'; if (away) { tab = 'verlauf'; history.replaceState(null, '', '#verlauf'); } draw(true); if (away) $('mb')?.scrollIntoView({ block: 'start' }); },
  body() { testStart(null, true); },
  swap(v, b) { flush(); const e = nextSwap(profile(), days(), cur, v, +b.dataset.i); put(cur, { swaps: { ...(dayOf(cur).swaps || {}), [v + b.dataset.i]: e.id } }); open[v] = true; draw(true); V.querySelector(`[data-a=swap][data-v=${v}][data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true }); },
  start, mark(v) { flush(); tile = null; const s = session(profile(), days(), cur, v); put(cur, { [v]: { done: true, at: new Date().toISOString(), focus: s.focus, ex: s.list.map(e => e.id), name: s.name, log: [...new Set(s.seg.filter(g => g.log && counts(g.e)).map(g => g.e.id + '|' + g.round))], ...(s.focus === 'comeback' ? { cb: true } : {}), ...(s.long ? { long: true } : {}), work: s.sets, fb: null } }); draw(true); toast('Eingetragen'); },
  chal: chalEnd,
  chalgo() { iclose(); ACT.tab('verlauf'); },
  plank: plankOpen, plankmark() { plankOpen(true); }, plankrun() { plankPhase('pre'); }, plankback() { plankPhase('ready'); }, plankstop: plankStop, plankskip() { plankPhase('pre'); }, planksave: plankValue, plankquit: plankClose, plankend: plankEnd,
  plankundo() { flush(); put(cur, { plank: null }); draw(true); toast('Eintrag zurückgenommen'); },
  undo(v) { flush(); put(cur, { [v]: null }); draw(true); toast('Eintrag zurückgenommen'); },
  sel(v, b) { sel = { d: v, part: b.dataset.p }; draw(true); $('selx').scrollIntoView({ block: 'nearest' }); },
  range(v) { range = +v; draw(true); },
  col(v, b) { $(v).textContent = b.dataset.t; b.parentElement.querySelectorAll('[aria-pressed]').forEach(x => x.removeAttribute('aria-pressed')); b.setAttribute('aria-pressed', 'true'); },
  async link() { try { await navigator.clipboard.writeText(LINK); toast('Link kopiert'); } catch { toast('Bitte den Link der App aus der Adresszeile kopieren'); } },
  async csv() {
    const c = x => x == null ? '' : String(x).replace('.', ','), K = Object.keys(days()).sort();
    const data = '\ufeffDatum;Gewicht kg;Schritte;Rad Min.;Rad km;Gehen Min.;Morgen;Abend;Schlaf Std.;Energie;Eiweiß;Kein Alkohol;Wasser l;Taille cm;Plank s;Einbeinstand s;Finger bis Boden cm;Kalorien;Eiweiß g\n' + K.map(d => { const x = days()[d]; return [d, c(x.kg), c(x.steps), c(x.bikeMin), c(x.bikeKm), c(x.walkMin), x.am?.done ? 'ja' : '', x.pm?.done ? 'ja' : '', SL[x.check?.s] || '', EN[x.check?.e] || '', x.prot ? 'ja' : '', x.frei ? 'ja' : '', c(x.glas ? x.glas / 4 : null), c(x.body?.waist), planked(x) ? x.plank.s.join(' + ') : '', c(x.body?.balance), c(x.body?.reach), ESSEN.sum(x).n ? ESSEN.sum(x).k : '', ESSEN.sum(x).n ? ESSEN.sum(x).p : ''].join(';'); }).join('\n');
    try { await dl.save({ filename: `halbzeit-${today()}.csv`, data }); } catch (e) { if (e?.code !== 'declined') toast('Speichern hat hier nicht geklappt'); }
  },
  pause() { pause(pl.run); paint(); }, next() { step(1); }, back() { step(pl.left < pl.seg[pl.i].t * 1000 - 2500 ? 0 : -1); },
  sound() { sound = !sound; try { localStorage.setItem(KEY + 'sound', sound ? '1' : '0'); } catch { } if (pk) { const b = $('player').querySelector('[data-a=sound]'); b.textContent = sound ? 'Ton an' : 'Ton aus'; b.setAttribute('aria-pressed', sound); } else paint(); },
  ask() { pause(true); pl.ask = true; paint(); }, resume() { pl.ask = false; pause(false); paint(); }, early() { pl.early = true; finish(); }, quit() { close(); },
  kopf: kopfStart, knext: kopfNext, kton: motiv, kw(v, b) { b.replaceWith(v); }, klev(v) { kp.st[kp.i].lev = +v; kopfPaint(); }, krate(v) { kopfAnswer(kp.st[kp.i].g.id, +v); kp.i++; kopfPaint(); },
  kans(v) { const s = kp.st[kp.i]; s.pick = +v; kopfAnswer(s.id, s.o[s.pick] === stueck(s.id).a ? 1 : 0); kopfPaint(); },
  kopfon() { const on = profile().kopf === false; put('profile', { kopf: on }); draw(true); toast(on ? 'Kopf-Minuten an' : 'Kopf-Minuten aus'); },
  info, iclose, move() { FIG.force = true; try { localStorage.setItem('fit1010move', '1'); } catch { } const i = $('info').hidden ? null : $('info').querySelector('h1').textContent; if (i) $('info').querySelector('.stage').innerHTML = fig(Object.values(EX).find(e => e.name === i)); document.querySelectorAll('.mvw').forEach(e => e.remove()); if (pl) paint(); else if (ts) testPaint(); else if (pk) plankPaint(); else draw(true); },
  edit, test() { testStart(); }, tgo: testGo, tnext: testNext, tskip() { testNext(true); }, tquit() { testEnd(); },
  cnt(v) { const i = lastSet(), g = pl.seg[i], h = HOLD.has(g.e), l = goalOf(g).n; pl.n[i] = pl.n[i] == null ? l || (h ? 10 : 5) : clamp(pl.n[i] + v * (h ? 5 : 1), 0, 600); $('lv').innerHTML = `${pl.n[i]}<small> ${unit(g.e)}</small>`; },
  pkg(v) { const id = pl.seg[lastSet()].e, w = EX[id].eq === 'D' ? [0, ...dbs(profile())] : null; pl.kg[id] = w ? (v > 0 ? w.find(x => x > kgOf(id)) ?? w.at(-1) : w.filter(x => x < kgOf(id)).at(-1) ?? 0) : clamp(Math.round((kgOf(id) + +v * (kgOf(id) >= 10 ? 2 : 1)) * 10) / 10, 0, 100); $('kv').innerHTML = `${kgT(pl.kg[id])}<small> kg</small>`; },
  long() { flush(); const on = !dayOf(cur).long?.am; put(cur, { long: { am: on }, swaps: null }); draw(true); V.querySelector('[data-a=long]')?.focus({ preventScroll: true }); toast(on ? 'Lange Einheit gewählt' : 'Wieder 10 Minuten'); },
  mix(v) { flush(); const d = dayOf(cur), sw = Object.fromEntries(Object.entries(d.swaps || {}).filter(([k]) => !k.startsWith(v))); put(cur, { mix: { ...(d.mix || {}), [v]: (+(d.mix || {})[v] || 0) + 1 }, swaps: sw }); open[v] = true; draw(true); V.querySelector(`[data-a=mix][data-v=${v}]`)?.focus({ preventScroll: true }); toast('Neu gemischt'); },
  focus(v) { const p = profile(), c = skillsOf(p); put('profile', { skills: c.includes(v) ? (c.length > 1 ? c.filter(k => k !== v) : c) : [...c, v].slice(-2) }); draw(true); toast(skillsOf(profile()).map(k => PATHS[k].name).join(' und ') + ' im Fokus'); },
  stage(v, b) { put('profile', { stage: { ...(profile().stage || {}), [v]: +b.dataset.i + 1 } }); open['s-' + v] = true; draw(true); toast('Stufe gesetzt'); },
  fb(v) {
    readRows(); const b = bests(days(), pl.date), best = pl.rows.filter(x => x.n > 0 && b[x.e] && better(x.n, loaded(x.e) ? kgOf(x.e) : 0, b[x.e])).map(x => EX[x.e].name), old = pl.fb;
    record(v || old); close(); toast(best.length ? `Neuer Bestwert: ${best[0]}` : 'Training gespeichert');
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a](b.dataset.v, b); });
document.addEventListener('toggle', e => { if (e.target.dataset?.d) open[e.target.dataset.d] = e.target.open; }, true);
document.addEventListener('keydown', e => {
  if (!$('info').hidden) { if (e.key === 'Escape') iclose(); if (e.key === 'Tab') { const f = [...$('info').querySelectorAll('button:not(:disabled),a')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } return; }
  if (!pl && !ts && !pk) return;
  if (pl && e.key === 'Escape' && !pl.end && !pl.ask) ACT.ask();
  if (e.key === 'Tab') { const f = [...$('player').querySelectorAll('button,input')], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); } }
});
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'schritte' && !pl && !pk) return showSteps(); if (TABS[h] && h !== tab) ACT.tab(h); });
let rw = 0; const ro = new ResizeObserver(() => { if (innerWidth !== rw) { rw = innerWidth; const p = profile(); if (p && tab === 'verlauf') chart(p); } }); ro.observe(V);

const boot = s => {
  const h = location.hash.slice(1); if (TABS[h]) tab = h; if (h === 'schritte') { toSteps = true; history.replaceState(null, '', '#heute'); }
  if (s?.tab) { tab = s.tab; cur = s.cur; form = s.form; if (s.pl && EX[s.pl.ex?.[0]]) { pl = s.pl; pl.run = false; pl.last = performance.now(); if (pl.end) pl = null; } }
  if (pl && !pl.end) { $('player').hidden = false; document.body.style.overflow = 'hidden'; paint(); go(); awake(false); }
  draw(); connect(); ERINNERN.start(HZ); window.claude?.use('downloads').then(x => { dl = x; if (x && tab === 'verlauf') draw(); }).catch(() => { });
};
window.claude?.hot?.snapshot(() => { flush(); return { tab, cur, form, pl }; });
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
