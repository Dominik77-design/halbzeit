// Erinnerungen: An- und Abmeldung beim Versanddienst. Dorthin gehen nur Push-Adresse, Uhrzeiten, Starttag und welche Einheit heute erledigt ist.
const ERINNERN = (() => {
  const BAU = '', KEY = 'halbzeit-push', $ = i => document.getElementById(i);
  let H = null, busy = false, msg = '', entwurf = '', timer = 0, last = '';
  const get = () => { try { return { on: false, am: '06:15', pm: '17:30', ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { on: false, am: '06:15', pm: '17:30' }; } };
  const url = () => get().url || BAU; // Die Adresse gibt man in der App ein, sie steht nicht im Quelltext.
  const set = o => { try { localStorage.setItem(KEY, JSON.stringify({ ...get(), ...o })); } catch { } };
  const geht = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function ruf(p, body) {
    const c = new AbortController(), to = setTimeout(() => c.abort(), 15000);
    try { const r = await fetch(url() + p, body ? { method: 'POST', signal: c.signal, keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { signal: c.signal }); const j = await r.json(); if (!r.ok) throw Object.assign(Error(j.fehler || r.status), { status: r.status }); return j; } finally { clearTimeout(to); }
  }
  const sub = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();
  async function anmelden() {
    const { key } = await ruf('/schluessel'), reg = await navigator.serviceWorker.ready, o = get(); let s = await reg.pushManager.getSubscription();
    const alt = s?.options?.applicationServerKey; if (s && alt && String(new Uint8Array(alt)) !== String(un64(key))) { await s.unsubscribe(); s = null; }
    s ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: un64(key) });
    const j = s.toJSON(), st = H.profile()?.start || H.today();
    await ruf('/abo', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, am: o.am, pm: o.pm, ab: st > H.today() ? st : H.today() });
    last = ''; await stand();
  }
  // Challenge-Tag bleibt auf dem Gerät (für den Text), nur „heute erledigt“ geht an den Dienst.
  const merken = v => new Promise(ok => { try { const r = indexedDB.open('halbzeit-push', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onerror = () => ok(); r.onsuccess = () => { const t = r.result.transaction('s', 'readwrite'); t.objectStore('s').put(v, 'stand'); t.oncomplete = t.onerror = t.onabort = () => { r.result.close(); ok(); }; }; } catch { ok(); } });
  async function stand() {
    const p = H?.profile(); if (!p || !get().on) return;
    const t = H.today(), days = H.days(), c = challenge(p, days, t), offen = chalOpen(days[t]);
    await merken({ tag: t, need: c.wait || c.fin ? 0 : c.need, run: c.run, offen: offen.length > 0 });
    const fertig = [!offen.includes('Morgentraining') && 'am', !offen.includes('Abendtraining') && 'pm'].filter(Boolean), sig = t + fertig; if (sig === last) return;
    const s = await sub(); if (!s) return; await ruf('/stand', { endpoint: s.endpoint, tag: t, fertig }); last = sig;
  }
  const neu = () => { if (!url() || !H) return; clearTimeout(timer); timer = setTimeout(() => stand().catch(() => { }), 400); };
  const text = e => e.name === 'NotAllowedError' ? 'Mitteilungen sind für Halbzeit nicht erlaubt. Erlaube sie in den iPhone-Einstellungen unter „Mitteilungen“, „Halbzeit“.' : navigator.onLine ? `Das hat nicht geklappt. Versuch es gleich noch einmal.${e.message ? ' (' + e.message + ')' : ''}` : 'Dafür brauchst du kurz Internet.';
  async function tun(f, gut) { if (busy) return; busy = true; msg = 'Einen Moment …'; zeigen(); try { await f(); msg = gut; } catch (e) { msg = text(e); } busy = false; zeigen(); }
  const zeigen = () => { const e = $('erin'); if (e) e.innerHTML = innen(); };
  function innen() {
    const o = get();
    if (!geht()) return '<h2>Erinnerungen</h2><p style="max-width:66ch;margin-top:6px">Das geht nur in der App auf dem Home-Bildschirm, nicht im Browser. Auf dem iPhone brauchst du mindestens iOS 16.4.</p>';
    if (!url()) return `<h2>Erinnerungen</h2><p style="max-width:66ch;margin:6px 0 10px">Morgens und abends ein charmanter Schubs aufs iPhone. Füge dafür einmal die Adresse deines Versanddienstes ein. Sie bleibt nur auf diesem Gerät.</p>
    <label class="t" for="purl">Adresse</label><input type="text" id="purl" inputmode="url" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="endet auf workers.dev" style="max-width:420px" value="${H.esc(entwurf)}"><p class="${busy ? 'mut' : 'err'}" id="pmsg" role="status" style="min-height:22px;margin-top:8px">${H.esc(msg)}</p><div class="act"><button type="button" class="ghost" data-r="verbinden" ${busy ? 'disabled' : ''}>Verbinden</button></div>`;
    return `<h2>Erinnerungen</h2><p style="max-width:66ch;margin:6px 0 10px">Morgens und abends ein charmanter Schubs aufs iPhone. Ist die Einheit schon erledigt, bleibt es still.</p>
    <div class="f3" style="max-width:420px"><div><label class="t" for="pam">Morgens</label><input type="time" id="pam" value="${o.am}"></div><div><label class="t" for="ppm">Abends</label><input type="time" id="ppm" value="${o.pm}"></div></div>
    <p class="mut" id="pmsg" role="status" style="min-height:22px;margin-top:8px">${H.esc(msg || (o.on ? 'Erinnerungen sind an.' : ''))}</p>
    <div class="act">${o.on ? `<button type="button" class="ghost" data-r="test" ${busy ? 'disabled' : ''}>Testnachricht</button><button type="button" class="ghost" data-r="aus" ${busy ? 'disabled' : ''}>Ausschalten</button>` : `<button type="button" class="ghost" data-r="an" ${busy ? 'disabled' : ''}>Einschalten</button>`}</div>
    <p class="mut" style="max-width:66ch;margin-top:10px">Uhrzeiten gelten in deutscher Zeit. Der Versanddienst kennt nur die Push-Adresse deines iPhones, die Uhrzeiten, deinen Starttag und welche Einheit heute schon erledigt ist.</p>`;
  }
  const profil = h => { H = h; return `<section class="sec" id="erin">${innen()}</section>`; };
  const ACT = {
    verbinden() {
      entwurf = $('purl').value.trim(); const m = entwurf.match(/^(?:https:\/\/)?((?:[a-z0-9-]+\.)+workers\.dev)\/?$/i);
      if (!m) { msg = 'Die Adresse muss auf workers.dev enden.'; return zeigen(); }
      tun(async () => { set({ url: 'https://' + m[1].toLowerCase() }); try { const { key } = await ruf('/schluessel'); if (un64(key).length !== 65) throw Error('unerwartete Antwort'); } catch (e) { set({ url: '' }); throw e; } }, 'Verbunden. Tippe jetzt auf „Einschalten“.');
    },
    an() {
      // Die Erlaubnis muss direkt aus dem Fingertipp heraus angefragt werden.
      const frage = Notification.requestPermission();
      tun(async () => { if (await frage !== 'granted') throw Object.assign(Error(), { name: 'NotAllowedError' }); set({ on: true }); try { await anmelden(); } catch (e) { set({ on: false }); throw e; } }, 'Erinnerungen sind an.');
    },
    aus() { tun(async () => { const s = await sub(); if (s) { await ruf('/aus', { endpoint: s.endpoint }); await s.unsubscribe(); } set({ on: false }); }, 'Erinnerungen sind aus.'); },
    test() { tun(async () => { let s = await sub(); if (!s) { await anmelden(); s = await sub(); } try { await ruf('/test', { endpoint: s.endpoint }); } catch (e) { if (e.status !== 404) throw e; await anmelden(); await ruf('/test', { endpoint: (await sub()).endpoint }); } }, 'Unterwegs. Sie sollte gleich erscheinen.'); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) ACT[b.dataset.r](); });
  document.addEventListener('change', e => { const k = { pam: 'am', ppm: 'pm' }[e.target.id]; if (!k || !/^\d\d:\d\d$/.test(e.target.value)) return; set({ [k]: e.target.value }); if (get().on) tun(anmelden, `Gespeichert: ${get().am} und ${get().pm} Uhr.`); });
  // Bei jedem Start und jeder Rückkehr abgleichen, damit eine erneuerte Push-Adresse oder ein verpasster Stand nachkommt.
  const start = h => { H = h; if (url() && geht() && get().on && Notification.permission === 'granted') anmelden().catch(() => { }); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) neu(); }); addEventListener('online', () => { if (H) start(H); });
  return { profil, neu, start };
})();
