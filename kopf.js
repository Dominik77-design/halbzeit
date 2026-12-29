// Kopf-Minuten: Was ist heute dran? Alles wird aus den Tageseinträgen berechnet, Inhalte stehen in kultur.js.
// Tagesfeld kopf: { z: { Gedicht: gelernte Zeilen }, k: neues Kulturstück, q: { Kürzel: 1 gewusst, 0 nicht gewusst }, w: 1 Wochenrunde, p: gelesene Popkultur 'pop-' + Datum }
const STUECK = Object.fromEntries(KULTUR.flat().map((k, i) => [k.id, { ...k, b: BEREICHE[i % 6] }]));
const GED = Object.fromEntries(GEDICHTE.map(g => [g.id, g]));
// Popkultur je Datum: zuerst aus der Sammlung popkultur der Datenbank, sonst aus popkultur.js. Werte aus der Datenbank sind fremder Text und werden hier maskiert.
let POPDB = {};
const popEsc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
function popVon(d) {
  const txt = v => typeof v === 'string' && v.trim().length > 0 && v.length < 2000;
  for (const r of [POPDB[d], typeof POPKULTUR === 'undefined' ? null : POPKULTUR[d]]) {
    if (!r || !txt(r.t) || !txt(r.x)) continue;
    const frage = txt(r.q) && txt(r.a) && Array.isArray(r.o) && r.o.length > 0 && r.o.every(txt), e = popEsc;
    return { id: 'pop-' + d, pop: 1, b: txt(r.b) ? e(r.b) : '', t: e(r.t), s: txt(r.s) ? e(r.s) : '', x: e(r.x), src: /^https:\/\/[^\s]+$/.test(r.src || '') ? e(r.src) : '', neu: !!r.neu || !frage, ...(frage && { q: e(r.q), a: e(r.a), o: r.o.slice(0, 5).map(e) }) };
  }
  return null;
}
const stueck = id => STUECK[id] || (/^pop-\d{4}-\d\d-\d\d$/.test(id) ? popVon(id.slice(4)) : null);
function kopfStand(days, date) {
  const it = {}, z = {}, fin = {}; let answered = 0;
  Object.keys(days).filter(d => d <= date && days[d].kopf).sort().forEach(d => {
    const x = days[d].kopf;
    if (STUECK[x.k]) it[x.k] ||= { st: 0, next: add(d, 1), seen: d };
    // Neuheiten veralten und kommen deshalb nicht in die Wiederholung.
    if (x.p && stueck(x.p)?.neu === false) it[x.p] ||= { st: 0, next: add(d, 1), seen: d };
    Object.entries(x.z || {}).forEach(([id, n]) => { if (!GED[id]) return; z[id] = Math.max(z[id] || 0, n); if (z[id] >= GED[id].l.length && !fin[id]) { fin[id] = d; it[id] = { st: 0, next: add(d, 1), seen: d }; } });
    Object.entries(x.q || {}).forEach(([id, r]) => {
      const i = it[id]; if (!i || i.seen === d) return;
      if (d === date) answered++;
      // Zu früh gewusst ändert nichts, nicht gewusst setzt immer zurück.
      if (!r) { i.st = 0; i.next = add(d, 1); } else if (i.next <= d) { i.st = weiter(i.st, true); i.next = add(d, ABSTAND[i.st]); }
    });
  });
  return { it, z, fin, answered };
}
function kopfHeute(days, date) {
  const S = kopfStand(days, date), x = days[date]?.kopf || {}, mon = add(date, -wd(date)), sun = wd(date) === 6;
  // Höchstens drei Fragen am Tag, die am längsten fälligen zuerst.
  const alle = Object.keys(S.it).filter(id => S.it[id].next <= date && !(id in (x.q || {}))).sort((a, b) => S.it[a].next.localeCompare(S.it[b].next)), frei = Math.max(0, 3 - (x.w ? 3 : S.answered));
  // Popkultur nimmt davon höchstens einen Platz, solange noch Gedichte und Kulturstücke warten.
  const isPop = id => id.startsWith('pop-'), p1 = alle.find(isPop), rest = alle.filter(id => !isPop(id)), popDone = Object.keys(x.q || {}).some(isPop);
  const due = (rest.length < frei ? alle : [...rest.slice(0, p1 && !popDone ? frei - 1 : frei), ...(p1 && !popDone ? [p1] : [])]).slice(0, frei);
  // Ein Gedicht pro Woche: Das nächste beginnt frühestens am Montag nach dem letzten.
  const run = GEDICHTE.find(g => S.z[g.id] > 0 && !S.fin[g.id]), last = Object.values(S.fin).sort().pop(), g = run || (!last || last < mon ? GEDICHTE.find(y => !S.z[y.id]) : null);
  const from = g ? S.z[g.id] || 0 : 0, k = sun || x.k ? null : KULTUR.map(w => w[wd(date)]).find(y => !S.it[y.id]);
  const week = sun && !x.w ? Object.keys(S.it).filter(id => STUECK[id] && S.it[id].seen >= mon && S.it[id].seen < date) : [];
  const pop = x.p ? null : popVon(date);
  const poem = !sun && g && !Object.keys(x.z || {}).length ? { g, from, to: Math.min(g.l.length, from + portion(g)) } : null;
  return { due, recite: run && !x.r && !x.z?.[run.id] ? { g: run, to: S.z[run.id] } : null, poem, piece: k || null, pop, week, did: !!(x.k || x.w || x.p || Object.keys(x.z || {}).length), learned: Object.keys(S.fin).length, open: !!(poem || k || pop || week.length) };
}
