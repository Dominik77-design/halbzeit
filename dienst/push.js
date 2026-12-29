// Web Push nach RFC 8291 (Verschlüsselung) und RFC 8292 (Ausweis) sowie die Zeitrechnung in deutscher Zeit.
const te = new TextEncoder(), C = crypto.subtle;
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await C.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await C.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

export async function neueSchluessel() { const k = await C.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); return { jwk: await C.exportKey('jwk', k.privateKey), pub: b64(await C.exportKey('raw', k.publicKey)) }; }
export async function ausweis(v, aud, sub) {
  const k = await C.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), J = o => b64(te.encode(JSON.stringify(o)));
  const t = J({ typ: 'JWT', alg: 'ES256' }) + '.' + J({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub });
  return t + '.' + b64(await C.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(t)));
}
export async function verschluesseln(x, text) {
  const ua = un64(x.p256dh), auth = un64(x.auth), salt = crypto.getRandomValues(new Uint8Array(16)), P = { name: 'ECDH', namedCurve: 'P-256' };
  const eig = await C.generateKey(P, true, ['deriveBits']), pub = new Uint8Array(await C.exportKey('raw', eig.publicKey));
  const geheim = new Uint8Array(await C.deriveBits({ name: 'ECDH', public: await C.importKey('raw', ua, P, false, []) }, eig.privateKey, 256));
  const ikm = await hkdf(auth, geheim, cat(te.encode('WebPush: info\0'), ua, pub), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const c = new Uint8Array(await C.encrypt({ name: 'AES-GCM', iv }, await C.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, c);
}
const F = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const teile = t => Object.fromEntries(F.formatToParts(t).map(p => [p.type, p.value]));
export const heute = t => { const p = teile(t); return `${p.year}-${p.month}-${p.day}`; };
const versatz = t => { const p = teile(t); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000; };
export const zeitpunkt = (tag, uhr) => { const g = Date.parse(`${tag}T${uhr}:00Z`); return g - versatz(g - versatz(g)); };
// Nächste Erinnerung nach dem Zeitpunkt now, frühestens am Tag x.ab.
export function naechste(x, now) {
  const h = heute(now); let d = Date.parse((x.ab > h ? x.ab : h) + 'T12:00:00Z');
  for (; ; d += 864e5) { const date = new Date(d).toISOString().slice(0, 10), L = ['am', 'pm'].map(slot => ({ at: zeitpunkt(date, x[slot]), slot, date })).filter(n => n.at > now).sort((a, b) => a.at - b.at); if (L.length) return L[0]; }
}
