// Halbzeit-Erinnerungen: verschickt morgens und abends eine Push-Nachricht. Gespeichert werden nur Push-Adresse, Uhrzeiten,
// Starttag und welche der heutigen Einheiten schon erledigt sind. Texte und Challenge-Tag kennt nur die App auf dem Gerät.
import { DurableObject } from 'cloudflare:workers';
import { b64, naechste, verschluesseln, neueSchluessel, ausweis, heute } from './push.js';

const APP = 'https://dominik77-design.github.io', SEITE = APP + '/halbzeit/', MAX = 20;
const PUSH = /^https:\/\/([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const ZEIT = /^([01]\d|2[0-3]):[0-5]\d$/, TAG = /^\d{4}-\d\d-\d\d$/;

export default {
  async fetch(req, env) {
    const u = new URL(req.url), cors = { 'Access-Control-Allow-Origin': APP, 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store' };
    const out = (s, j) => new Response(JSON.stringify(j), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET' && u.pathname === '/') return new Response('Die Erinnerungen für Halbzeit laufen.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    const w = env.WECKER.get(env.WECKER.idFromName('halbzeit'));
    if (req.method === 'GET' && u.pathname === '/schluessel') return out(200, { key: await w.schluessel() });
    if (req.method !== 'POST' || req.headers.get('Origin') !== APP) return out(403, { fehler: 'nicht erlaubt' });
    const t = await req.text(); if (t.length > 4000) return out(413, { fehler: 'zu groß' });
    let j; try { j = JSON.parse(t); } catch { } if (typeof j?.endpoint !== 'string' || j.endpoint.length > 1000 || !PUSH.test(j.endpoint)) return out(400, { fehler: 'Push-Adresse fehlt' });
    const r = u.pathname === '/abo' ? await w.abo(j) : u.pathname === '/stand' ? await w.stand(j) : u.pathname === '/test' ? await w.test(j.endpoint) : u.pathname === '/aus' ? await w.aus(j.endpoint) : { s: 404, fehler: 'unbekannt' };
    const { s = 200, ...rest } = r; return out(s, rest);
  }
};

export class Wecker extends DurableObject {
  async vapid() { let v = await this.ctx.storage.get('vapid'); if (!v) { v = await neueSchluessel(); await this.ctx.storage.put('vapid', v); } return v; }
  async schluessel() { return (await this.vapid()).pub; }
  async id(e) { return 'sub:' + b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e))); }
  async stellen() { const all = [...(await this.ctx.storage.list({ prefix: 'sub:' })).values()].map(x => x.next.at); if (all.length) await this.ctx.storage.setAlarm(Math.max(Date.now(), Math.min(...all))); else await this.ctx.storage.deleteAlarm(); }
  async abo(j) {
    if (!/^[\w-]{80,100}$/.test(j.p256dh || '') || !/^[\w-]{16,40}$/.test(j.auth || '') || !ZEIT.test(j.am) || !ZEIT.test(j.pm) || !TAG.test(j.ab)) return { s: 400, fehler: 'Angaben unvollständig' };
    const k = await this.id(j.endpoint), alt = await this.ctx.storage.get(k);
    if (!alt && (await this.ctx.storage.list({ prefix: 'sub:' })).size >= MAX) return { s: 429, fehler: 'voll' };
    const x = { endpoint: j.endpoint, p256dh: j.p256dh, auth: j.auth, am: j.am, pm: j.pm, ab: j.ab, mehr: [0, 1, 2, 3].includes(j.mehr) ? j.mehr : 0, von: ZEIT.test(j.von) ? j.von : '10:00', bis: ZEIT.test(j.bis) ? j.bis : '20:00', fertig: alt?.fertig || [], test: alt?.test || 0 };
    x.next = naechste(x, Date.now()); await this.ctx.storage.put(k, x); await this.stellen();
    return { ok: true, next: x.next.at };
  }
  async stand(j) {
    const k = await this.id(j.endpoint), x = await this.ctx.storage.get(k); if (!x) return { s: 404, fehler: 'nicht angemeldet' };
    if (!TAG.test(j.tag) || !Array.isArray(j.fertig)) return { s: 400, fehler: 'Angaben unvollständig' };
    x.fertig = ['am', 'pm'].filter(s => j.fertig.includes(s)).map(s => j.tag + s); await this.ctx.storage.put(k, x); return { ok: true };
  }
  async aus(e) { await this.ctx.storage.delete(await this.id(e)); await this.stellen(); return { ok: true }; }
  async test(e) {
    const k = await this.id(e), x = await this.ctx.storage.get(k); if (!x) return { s: 404, fehler: 'nicht angemeldet' };
    if (Date.now() - x.test < 5000) return { s: 429, fehler: 'zu schnell' };
    x.test = Date.now(); await this.ctx.storage.put(k, x); const s = await this.senden(x, { s: 'test', d: heute(Date.now()) });
    if (s === 404 || s === 410) await this.aus(e); return s >= 200 && s < 300 ? { ok: true } : { s: 502, fehler: 'Push-Dienst: ' + s };
  }
  async senden(x, inhalt) {
    try {
      const v = await this.vapid(), aud = new URL(x.endpoint).origin; let a = await this.ctx.storage.get('jwt:' + aud);
      if (!a || a.bis < Date.now()) { a = { t: await ausweis(v, aud, SEITE), bis: Date.now() + 6 * 36e5 }; await this.ctx.storage.put('jwt:' + aud, a); }
      const r = await fetch(x.endpoint, { method: 'POST', headers: { TTL: inhalt.s[0] === 'x' ? '2700' : '7200', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: `vapid t=${a.t}, k=${v.pub}` }, body: await verschluesseln(x, JSON.stringify(inhalt)) });
      await r.body?.cancel(); return r.status;
    } catch { return 0; }
  }
  async alarm() {
    const now = Date.now();
    for (const [k, x] of await this.ctx.storage.list({ prefix: 'sub:' })) {
      const n = x.next; if (n.at > now) continue;
      const due = n.due || n.at, weg = x.fertig.includes(n.date + n.slot) || now - due > (n.slot[0] === 'x' ? 30 : 90) * 6e4;
      // Erst weiterstellen, dann senden: lieber einmal keine Nachricht als zwei.
      x.next = naechste(x, Math.max(now, due)); await this.ctx.storage.put(k, x); if (weg) continue;
      const s = await this.senden(x, { s: n.slot, d: n.date });
      if (s === 404 || s === 410) await this.ctx.storage.delete(k);
      else if ((s === 0 || s === 429 || s >= 500) && (n.v || 0) < 3) {
        // Während des Sendens kann die App etwas geändert haben, deshalb frisch lesen.
        const y = await this.ctx.storage.get(k); if (y) { y.next = { ...n, due, v: (n.v || 0) + 1, at: now + 12e4 * ((n.v || 0) + 1) }; await this.ctx.storage.put(k, y); }
      }
    }
    await this.stellen();
  }
}
