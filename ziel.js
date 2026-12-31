// Countdown bis zum Geburtstag, Etappenziele und Monatsbilanz. Alles wird aus Profil und Tageseinträgen berechnet.
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./plan.js'));
const YMD = /^\d{4}-\d\d-\d\d$/;
// Schlaf: 1 unter 5, 2 = 5 bis 6, 3 = 6 bis 7, 4 = ab 7 Stunden. Energie: 1 leer, 2 geht so, 3 gut.
const tired = c => !!c && (c.s === 1 || c.e === 1 || (c.s === 2 && c.e === 2));
const cardioMin = x => (+x?.bikeMin || 0) + (+x?.walkMin || 0) + ['am', 'pm'].reduce((n, q) => n + (x?.[q]?.done && /^(cardio|extra)$/.test(x[q].focus) ? 10 : 0), 0);
// Gläser zu 250 ml. Je halbe Stunde Ausdauer kommt ein Glas dazu, höchstens vier.
const glasses = (p, x) => Math.max(1, Math.round((p.water > 0 ? +p.water : 1.5) * 4)) + Math.min(4, Math.floor(cardioMin(x) / 30));
function birthday(p, t) {
  if (!YMD.test(p.bday || '')) return null;
  const at = y => add(`${y}-${p.bday.slice(5)}`, 0); let y = +t.slice(0, 4); if (at(y) < t) y++;
  return { date: at(y), prev: at(y - 1), age: y - +p.bday.slice(0, 4), left: diff(t, at(y)) };
}
// Die Zeit vom Programmstart (oder letzten Geburtstag) bis zum Geburtstag, geteilt in bis zu drei Etappen.
function stages(p, t) {
  const b = birthday(p, t); if (!b) return null;
  const S = p.start > b.prev ? p.start : b.prev, L = diff(S, b.date); if (L < 14) return { ...b, list: [], now: -1 };
  const n = L >= 150 ? 3 : L >= 80 ? 2 : 1, cut = i => add(S, Math.round(L * i / n));
  const list = [...Array(n)].map((_, i) => ({ a: cut(i), b: i === n - 1 ? b.date : add(cut(i + 1), -1) }));
  return { ...b, list, now: Math.max(0, list.findIndex(x => t <= x.b)) };
}
// Ausgangswert ist der Stand vor der Etappe, sonst der erste Tag mit Werten in der Etappe.
function goals(p, days, st, i, t) {
  const { a, b } = st.list[i], end = t < b ? t : b, B = bests(days), out = [];
  const by = id => Object.entries(B[id]?.by || {}), top = (id, to) => Math.max(0, ...by(id).filter(x => x[0] <= to).map(x => x[1]));
  const cutOf = ids => { const D = ids.flatMap(id => by(id).map(x => x[0])).concat(Object.keys(days).filter(d => days[d].test && ids.some(id => id in days[d].test))).sort(); return D.some(d => d < a) ? add(a, -1) : D.find(d => d <= end) || null; };
  if (allowed(p, EX.klimmzug) && allowed(p, EX.negativzug)) {
    const c = cutOf(['klimmzug', 'negativzug', 'aktivhang']) || '0', k = top('klimmzug', c), n = top('negativzug', c), h = top('aktivhang', c);
    const [id, g] = k ? ['klimmzug', k + Math.max(2, Math.round(k * .3))] : n >= 5 ? ['klimmzug', 1] : n || h >= 20 || (c === '0' && +p.pull >= 2) ? ['negativzug', 5] : ['aktivhang', 30];
    const more = id !== 'klimmzug' && top('klimmzug', end), v = more ? g : top(id, end); out.push({ k: 'pull', name: id === 'aktivhang' ? 'Hängen' : 'Klimmzug', goal: g === 1 ? 'dein erster Klimmzug' : id === 'aktivhang' ? `${g} Sekunden aktiv hängen` : id === 'klimmzug' ? `${g} Klimmzüge am Stück` : `${g} negative Klimmzüge am Stück`, val: more ? `sogar ${more === 1 ? 'ein ganzer Klimmzug' : more + ' ganze Klimmzüge'}` : v ? `${v}${id === 'aktivhang' ? ' s' : ''}` : 'noch kein Wert', pct: v / g, ok: v >= g });
  }
  if (allowed(p, EX.liege)) {
    const c = cutOf(['liege']), n = c && top('liege', c), v = top('liege', end), g = n + Math.max(2, Math.round(n * .2));
    out.push(c ? { k: 'push', name: 'Liegestütze', goal: `${g} am Stück`, val: v ? String(v) : 'noch keiner', pct: v / g, ok: v >= g } : { k: 'push', name: 'Liegestütze', need: 'test' });
  }
  const W = Object.keys(days).filter(d => d <= end && days[d].body?.waist > 0).sort(), w0 = W.filter(d => d < a).pop() || W[0];
  if (!w0) out.push({ k: 'waist', name: 'Taille', need: 'body' });
  else {
    const x = +days[w0].body.waist, v = +days[W.at(-1)].body.waist, half = p.height > 0 ? p.height / 2 : 0, down = half && x > half, g = down ? Math.round(Math.max(half, x - 2) * 2) / 2 : half || x;
    out.push({ k: 'waist', name: 'Taille', goal: down ? `höchstens ${de(g)} cm` : half ? `unter ${de(g)} cm bleiben` : `bei höchstens ${de(g)} cm bleiben`, val: `${de(v)} cm`, pct: down ? (x - v) / (x - g) : v <= g ? 1 : 0, ok: v <= g });
  }
  const g = Math.round((+p.cardio || 150) * (st.list.length > 1 ? .6 + .4 * i / (st.list.length - 1) : 1) / 5) * 5, n = Math.min(28, Math.max(7, diff(a, end) + 1)); let s = 0;
  for (let j = 0; j < n; j++) s += cardioMin(days[add(end, -j)]);
  const v = Math.round(s / n * 7); out.push({ k: 'cardio', name: 'Ausdauer', goal: `${g} Minuten pro Woche`, val: `${v} Min. im Schnitt`, pct: v / g, ok: v >= g });
  return out;
}
const de = n => String(Math.round(n * 10) / 10).replace('.', ',');
// Zusammenfassung eines Monats (JJJJ-MM) mit einem Schwerpunkt für die Zeit danach.
function month(p, days, ym, t) {
  const D = Object.keys(days).filter(d => d.startsWith(ym) && d <= t).sort(), X = D.map(d => days[d]), m = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const first = ym + '-01', next = (() => { const [y, k] = ym.split('-').map(Number); return k === 12 ? `${y + 1}-01-01` : `${y}-${String(k + 1).padStart(2, '0')}-01`; })(), last = add(next, -1) < t ? add(next, -1) : t, from = p.start > first && p.start <= last ? p.start : first, len = diff(from, last) + 1;
  const units = X.reduce((n, x) => n + !!x.am?.done + !!x.pm?.done, 0), td = X.filter(trained).length, kg = D.filter(d => days[d].kg > 0), B = bests(days);
  const lift = id => { const e = Object.entries(B[id]?.by || {}), v = e.filter(x => x[0].startsWith(ym)).map(x => x[1]), o = e.filter(x => x[0] < first).map(x => x[1]); return v.length ? { v: Math.max(...v), o: o.length ? Math.max(...o) : null } : null; };
  const body = k => { const e = Object.keys(days).filter(d => d <= last && days[d].body?.[k] != null).sort(), v = e.filter(d => d >= first).pop(), o = e.filter(d => d < first).pop() || (e[0] !== v ? e[0] : null); return v ? { v: +days[v].body[k], o: o ? +days[o].body[k] : null } : null; };
  const pid = ['klimmzug', 'negativzug', 'aktivhang'].find(i => lift(i)), sl = X.map(x => x.check?.s).filter(Boolean), en = X.map(x => x.check?.e).filter(Boolean), st = X.map(x => +x.steps).filter(x => x > 0);
  const r = { ym, len, units, td, weeks: len / 7, kg: kg.length > 1 && diff(kg[0], kg.at(-1)) >= 10 ? m(kg.slice(-5).map(d => +days[d].kg)) - m(kg.slice(0, 5).map(d => +days[d].kg)) : null, steps: m(st), cardio: X.reduce((n, x) => n + cardioMin(x), 0) / Math.max(1, len / 7), pid, pull: pid && lift(pid), liege: lift('liege'), sleep: sl.length, good: sl.filter(x => x === 4).length, energy: m(en), prot: X.filter(x => x.prot).length, free: X.filter(x => x.frei).length, water: m(X.map(x => x.glas / 4).filter(x => x > 0)), balance: body('balance'), reach: body('reach'), waist: body('waist') };
  const c = +p.cardio || 150;
  r.next = len < 10 ? '' : td / r.weeks < 4 ? 'Vier Trainingstage pro Woche. Eine einzige Einheit am Tag zählt schon.' : sl.length >= 7 && r.good / sl.length < .5 ? 'Früher ins Bett. Weniger als die Hälfte deiner Nächte hatte sieben Stunden.' : r.cardio < c * .8 ? `Mehr Ausdauer. Bis ${c} Minuten fehlen dir im Schnitt ${Math.round(c - r.cardio)} pro Woche.` : p.tag !== false && r.prot > 0 && r.prot / len < .5 ? 'Öfter genug Eiweiß, am einfachsten schon beim Frühstück.' : 'Genau so weitermachen.';
  return r;
}
// Start-Challenge ab dem Programmstart: need geschaffte Tage am Stück.
// Ein Tag zählt mit Gewicht und beiden Einheiten, am Comeback-Tag reicht eine. Leichte Tage zählen voll. Nichts wird extra gespeichert.
const CHAL = { need: 21 };
const chalOpen = x => [!(x?.kg > 0) && 'Gewicht', ...(isBack(x) ? [] : [!x?.am?.done && 'Morgentraining', !x?.pm?.done && 'Abendtraining'])].filter(Boolean);
function challenge(p, days, t) {
  const from = p.start, need = CHAL.need, out = { need, from, run: 0, best: 0, breaks: 0, fin: null };
  if (t < from) return { ...out, wait: diff(t, from), end: add(from, need - 1) };
  let lost = 0;
  for (let d = from; d <= t; d = add(d, 1)) {
    if (!chalOpen(days[d]).length) { out.run++; out.best = Math.max(out.best, out.run); if (out.run === need) { out.fin = d; break; } }
    else if (d < t) { lost = out.run; if (out.run) out.breaks++; out.run = 0; }
  }
  const y = add(t, -1), open = chalOpen(days[t]);
  // Fehlt gestern etwas, lässt sich der Tag noch nachtragen.
  const late = !out.fin && y >= from && chalOpen(days[y]).length && (lost || days[y]?.kg > 0 || trained(days[y])) ? chalOpen(days[y]) : null;
  return { ...out, late, today: open, a: out.fin && add(out.fin, 1 - need), end: out.fin || add(t, need - out.run - (open.length ? 1 : 0)) };
}
// Auswertung der geschafften Tage.
function chalSum(days, c) {
  const X = [...Array(c.need)].map((_, i) => days[add(c.a, i)] || {}), U = X.flatMap(x => [x.am, x.pm]).filter(u => u?.done), m = a => a.reduce((x, y) => x + +y.kg, 0) / a.length;
  return { units: U.length, min: U.reduce((n, u) => n + (u.cb ? 5 : u.long ? 28 : 10), 0), ex: new Set(U.flatMap(u => u.ex || [])).size, easy: X.filter(x => x.easy).length, kg: m(X.slice(-5)) - m(X.slice(0, 5)) };
}
// Plank-Challenge ab dem Programmstart: PLANK.n Plank-Tage, nicht zwingend am Stück. Tag 1, 11, 21 und der letzte sind Tests, dazwischen folgt alles aus dem letzten Test.
// Tagesfeld plank: { s: gehaltene Sekunden je Satz, g: Ziel je Satz, e: Übung, t: true beim Test }.
const PLANK = { n: 30, max: 120, test: 180, rest: 45 };
const PLF = [.5, .6, .65, .5, .7, .75, .5, .8, .5];
const planked = x => Array.isArray(x?.plank?.s) && x.plank.s.length > 0;
function plank(p, days, date) {
  const all = Object.keys(days).filter(d => d >= p.start && planked(days[d])).sort(), L = all.filter(d => d < date), T = all.filter(d => days[d].plank.t), i = L.length + 1;
  const base = { n: PLANK.n, i, count: all.length, tests: T.map(d => ({ d, s: days[d].plank.s[0] })), total: all.reduce((a, d) => a + days[d].plank.s.reduce((x, y) => x + y, 0), 0), wait: date < p.start ? diff(date, p.start) : 0, done: planked(days[date]), fin: all[PLANK.n - 1] || null };
  const last = L.filter(d => days[d].plank.t).pop(), M = last && days[last].plank.s[0];
  if (!M || i % 10 === 1 || i === PLANK.n) return { ...base, test: true, sets: [PLANK.test], e: 'plank', old: M || null };
  const since = L.filter(d => d > last), j = since.length, next = (i + 1) % 10 === 1 || i + 1 === PLANK.n, easy = !!days[date]?.easy;
  // Klappt ein Satz deutlich nicht, werden die nächsten Tage bis zum Test etwas kürzer.
  const miss = since.filter(d => days[d].plank.s.some(x => x < days[d].plank.g * .8)).length, f = next || easy ? .5 : PLF[Math.min(j, PLF.length - 1)], light = f === .5;
  const side = light && !easy && !next && j > 0, r = (x, top) => Math.min(top, Math.max(5, Math.round(x / 5) * 5)), g = side ? r(M * .35, 45) : r(M * f * .9 ** miss, PLANK.max);
  return { ...base, test: false, light, side, e: !side ? 'plank' : M >= 60 ? 'seitstuetz' : 'seitknie', sets: Array(light ? 2 : 3).fill(g), old: M };
}
if (typeof module !== 'undefined') module.exports = { PLANK, plank, planked, CHAL, challenge, chalOpen, chalSum, glasses, tired, cardioMin, birthday, stages, goals, month };
