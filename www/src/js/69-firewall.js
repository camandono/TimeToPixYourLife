/* ================= FIREWALL (v3.238, Prototyp) =================
   Wunsch von Andi: Schlägt das Entsperren von Tagebuch, Finanzen oder Fotoalbum fehl (zweimal falsch), macht die Frontkamera
   heimlich ein Foto. Die Fotos stehen in „Mehr → App → Firewall“ (neben dem Retro-PC), dahinter liegt wieder die Geräte-Sperre.
   Ablauf:  bioVerify() (63-lock-finance-weather-misc.js, maxAttempts 2) lehnt ab → firewallFail(was, fehler) → firewallCapture()
            → Eintrag in S.firewall.log (neuester zuerst, höchstens FIREWALL_CFG.max) → save().
   Kein Foto, wenn: Firewall aus · Abbruch durch den Nutzer · letzter Alarm < cooldownMs her. Ohne Kamera-Freigabe (S.perm.cam)
   wird nur ein Eintrag ohne Bild gespeichert – die App fragt NIE selbst nach der Kamera (der Eindringling würde das Fenster sehen).
   Der Besitzer erfährt von neuen Alarmen erst nach erfolgreichem Entsperren (firewallOwnerNote) – kein Hinweis für den Eindringling.
   Daten: S.firewall = { on, log: [{ id, t, what, kind: 'fail' | 'test', cam: 'ok' | 'noperm' | 'fail', img, seen }] }.
   Im Browser gibt es keine Geräte-Sperre → dort nur der „Test-Alarm“-Knopf. Test: tests/firewall.test.js */
const FIREWALL_CFG = { max: 20, size: 320, quality: 0.72, warmMs: 900, camTimeoutMs: 5000, cooldownMs: 20000, noteEveryMs: 60000 };
const _fwl = { busy: false, last: 0, unl: 0, noted: 0 };

function firewallState() {
  const f = S.firewall = S.firewall && typeof S.firewall === 'object' ? S.firewall : {};
  if (typeof f.on !== 'boolean') f.on = true;
  if (!Array.isArray(f.log)) f.log = [];
  return f;
}
const firewallOn = () => firewallState().on !== false;
const firewallNewCount = () => firewallState().log.filter(e => e && !e.seen).length;
/* Der Nutzer hat den Dialog selbst geschlossen? Dann war es kein Fehlversuch. Fehlercodes des Plugins sind unsicher → nur nach dem Text gehen. */
function firewallIsCancel(e) { const m = String(e && (e.message || e.errorMessage) || e || '').toLowerCase(); return /cancel|dismiss|abbr|abgebrochen|user_cancel|negative/.test(m); }
function firewallPush(e) { const f = firewallState(); f.log.unshift(e); while (f.log.length > FIREWALL_CFG.max) f.log.pop(); return e; }

/* Ein Bild von der Frontkamera: unsichtbares Video, kurz warmlaufen lassen (sonst schwarz), quadratisch zuschneiden, JPEG. null = ging nicht. */
async function firewallShot() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
  let stream = null, v = null;
  try {
    stream = await Promise.race([navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false }),
      new Promise((_, no) => setTimeout(() => no(new Error('Kamera-Zeitüberschreitung')), FIREWALL_CFG.camTimeoutMs))]);
    v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = stream;
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; document.body.appendChild(v);
    await v.play(); await new Promise(r => setTimeout(r, FIREWALL_CFG.warmMs));
    if (!(v.videoWidth > 0)) return null;
    const n = FIREWALL_CFG.size, s = Math.min(v.videoWidth, v.videoHeight), cv = document.createElement('canvas'); cv.width = cv.height = n;
    cv.getContext('2d').drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, n, n);
    return cv.toDataURL('image/jpeg', FIREWALL_CFG.quality);
  } catch (e) { logErr('firewall:shot', e); return null; }
  finally { try { if (stream) stream.getTracks().forEach(t => t.stop()); if (v) v.remove(); } catch (e) { logErr('firewall:stop', e); } }
}
async function firewallCapture(what, kind) {
  const e = { id: now().toString(36), t: now(), what, kind: kind || 'fail', cam: 'noperm', img: '', seen: kind === 'test' };
  _fwl.busy = true; _fwl.last = now();
  try { if (S.perm && S.perm.cam === 'ok') { e.img = (await firewallShot()) || ''; e.cam = e.img ? 'ok' : 'fail'; } }
  catch (er) { e.cam = 'fail'; logErr('firewall:capture', er); }
  finally { _fwl.busy = false; }
  firewallPush(e); try { if (typeof track === 'function') track('firewall_alarm', { kind: e.kind, cam: e.cam }); } catch (er) { logErr('firewall:track', er); }
  save(); return e;
}
/* Aufruf aus den catch-Zweigen der Sperren (63, 84). Läuft im Hintergrund, blockiert nichts. */
function firewallFail(what, err) {
  try {
    if (!firewallOn() || firewallIsCancel(err) || _fwl.busy || now() - _fwl.last < FIREWALL_CFG.cooldownMs) return false;
    firewallCapture(what, 'fail').catch(e => logErr('firewall:fail', e)); return true;
  } catch (e) { logErr('firewall:fail', e); return false; }
}
/* Nach erfolgreichem Entsperren: neue Alarme melden (höchstens einmal pro Minute) */
function firewallOwnerNote() {
  try { const n = firewallNewCount(); if (!n || now() - _fwl.noted < FIREWALL_CFG.noteEveryMs) return; _fwl.noted = now();
    setTimeout(() => toast(`🛡️ Firewall: ${n} ${n === 1 ? 'neuer Alarm' : 'neue Alarme'} – ansehen unter Mehr → Firewall`, 6000), 900); } catch (e) { logErr('firewall:note', e); }
}
/* Die Firewall selbst liegt hinter der Geräte-Sperre (sonst könnte der Eindringling die Fotos löschen). true = darf sofort öffnen. */
function firewallOk(fn) {
  if (now() < _fwl.unl) { _fwl.unl = now() + 5 * 60000; return true; }
  if (!(isNativeApp() && !!bioPlugin() && _bioAvail !== false)) return true;
  (async () => { if (_bioAvail === null) await bioCheck(); if (_bioAvail === false) { fn(); return; }
    try { await bioVerify('Firewall öffnen'); _fwl.unl = now() + 5 * 60000; sfx('ok'); firewallOwnerNote(); fn(); }
    catch (e) { firewallFail('Firewall', e); toast('🔒 Die Firewall bleibt verschlossen.'); } })();
  return false;
}
const firewallWhen = t => new Date(t).toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function firewallModal() {
  if (!firewallOk(() => firewallModal())) return;
  const f = firewallState(), cam = !!(S.perm && S.perm.cam === 'ok'), locked = isNativeApp() && !!bioPlugin() && _bioAvail !== false;
  const camNote = { ok: '', noperm: 'Keine Kamera-Freigabe – nur Eintrag', fail: 'Kamera ging nicht – nur Eintrag' };
  const rows = f.log.map((e, i) => `<button class="fwrow${e.seen ? '' : ' new'}" data-fwl="${i}">${e.img ? `<img src="${e.img}" alt="">` : `<span class="fwnoimg">${e.cam === 'noperm' ? '🚫' : '❓'}</span>`}<span class="grow"><b>${esc(e.what)}${e.kind === 'test' ? ' (Test)' : ''}</b><small>${firewallWhen(e.t)}${camNote[e.cam] ? '<br>' + camNote[e.cam] : ''}</small></span>${e.seen ? '' : '<em class="fwnew">NEU</em>'}</button>`).join('');
  const body = openModal('Firewall', `<div class="panel" style="margin:0 0 10px"><div class="fwhead"><span class="fwshield">${ic('firewall', ['#e0573a', '#ff9a1f', '#ffd23f'], 40)}</span><div><b>${f.on ? 'Firewall ist aktiv' : 'Firewall ist aus'}</b><small>Bei einem Fehlversuch an Tagebuch, Finanzen oder Fotoalbum (zweimal falsch) macht die Frontkamera heimlich ein Foto.</small></div></div>
      <div class="item"><span class="grow">Firewall einschalten<br><small class="muted">Fotos und Einträge bleiben auf diesem Gerät (sie sind Teil deines Spielstands).</small></span><button class="chk ${f.on ? 'on' : ''}" id="fwltog">${f.on ? '✓' : ''}</button></div>
      ${cam ? '' : '<div class="item"><span class="grow">📷 Kamera-Freigabe fehlt<br><small class="muted">Ohne sie gibt es nur Einträge, keine Fotos. Die App fragt beim Alarm nie selbst nach.</small></span><button class="btn sm pri" id="fwlcam">Erlauben</button></div>'}
      ${locked ? '' : '<p class="hint">Hier ist keine Fingerabdruck-/Geräte-Sperre aktiv (Browser oder nicht eingerichtet) – echte Alarme gibt es nur in der Handy-App mit eingerichteter Sperre.</p>'}
      <button class="btn" id="fwltest" style="width:100%;margin-top:6px">🧪 Test-Alarm (Foto jetzt machen)</button></div>
    <h4 class="sub">ALARME (${f.log.length})</h4>${rows || '<p class="muted">Noch nichts passiert – gut so. 🛡️</p>'}
    ${f.log.length ? btnRow('<button class="btn bad sm" id="fwlclr">Alle löschen</button>') : ''}`); readable(body);
  const unseen = f.log.some(e => !e.seen); f.log.forEach(e => { e.seen = true; }); if (unseen) save();
  $('#fwltog', body).onclick = () => { f.on = !f.on; sfx('sel'); save(); firewallModal(); };
  { const b = $('#fwlcam', body); if (b) b.onclick = async () => { b.disabled = true; b.textContent = '…'; const ok = await permRequest('cam'); sfx(ok ? 'ok' : 'no'); firewallModal(); }; }
  $('#fwltest', body).onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = '📸 …'; const r = await firewallCapture('Test-Alarm', 'test'); sfx(r.cam === 'ok' ? 'ok' : 'no'); firewallModal(); };
  { const c = $('#fwlclr', body); if (c) c.onclick = e => { const tb = e.currentTarget; if (!tb.dataset.sure) return sureBox(tb, 'Alle Firewall-Einträge samt Fotos endgültig löschen?', 'Ja, alles löschen'); f.log = []; save(); firewallModal(); }; }
  body.querySelectorAll('[data-fwl]').forEach(b => b.onclick = () => firewallDetail(+b.dataset.fwl));
}
function firewallDetail(i) {
  const f = firewallState(), e = f.log[i]; if (!e) return firewallModal();
  const bb = openModal('Alarm', `<div class="center">${e.img ? `<img src="${e.img}" class="photo big" alt="">` : `<div class="fwnoimg big">${e.cam === 'noperm' ? '🚫' : '❓'}</div>`}<p><b>${esc(e.what)}${e.kind === 'test' ? ' (Test)' : ''}</b><br><span class="muted">${firewallWhen(e.t)}</span>${e.img ? '' : '<br><span class="muted">Kein Foto – ' + (e.cam === 'noperm' ? 'Kamera war nicht freigegeben.' : 'die Kamera lieferte kein Bild.') + '</span>'}</p>${btnRow('<button class="btn" id="fwlback">Zurück</button><button class="btn bad" id="fwldel">Löschen</button>')}</div>`);
  $('#fwlback', bb).onclick = firewallModal;
  $('#fwldel', bb).onclick = ev => { const tb = ev.currentTarget; if (!tb.dataset.sure) return sureBox(tb, 'Diesen Eintrag endgültig löschen?', 'Ja, löschen'); f.log.splice(i, 1); save(); firewallModal(); };
}
