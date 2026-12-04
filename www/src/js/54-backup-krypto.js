/* ================= BACKUP-VERSCHLÜSSELUNG: Oberfläche (v3.255) =================
   Rechenkern: 37-krypto.js. Hier: Einrichten (Passwort + Wiederherstellungsschlüssel), Passwort ändern/vergessen,
   Ausschalten, Entsperren beim Wiederherstellen, alte Klartext-Dateien aufräumen.
   S.backupKey = Tresor aus kVaultCreate (nur öffentlicher Schlüssel + umhüllter privater Schlüssel, kein Geheimnis im Klartext).
   Ist er gesetzt, sind „Jetzt sichern“, Auto-Backup, Teilen und Backup-Code verschlüsselt (bkPayload in 54-backup-widget.js).
   Passwort und Schlüssel werden nie gespeichert oder geloggt; Eingabefelder werden nach Gebrauch geleert. */
const bkEncOn = () => !!(S && S.backupKey && S.backupKey.pub);
let _kFail = 0, _kWaitUntil = 0; // Fehlversuche beim Entsperren → wachsende Wartezeit (ab dem 3. Fehlversuch: 2, 4, 8 … max. 30 s)
const kWaitLeft = () => Math.max(0, Math.ceil((_kWaitUntil - Date.now()) / 1000));
function kFailed() { _kFail++; if (_kFail >= 3) _kWaitUntil = Date.now() + Math.min(30, 2 ** (_kFail - 2)) * 1000; }
const PW_LBL = ['zu kurz', 'schwach', 'okay', 'gut', 'stark'], PW_COL = ['#d23a4e', '#e8862a', '#d6b21c', '#58b84a', '#2f9e44'];
function pwMeterHTML(id) { return `<div class="pwmeter" id="${id}"><i></i><small>mind. ${K_PW_MIN} Zeichen – ein Satz aus mehreren Wörtern ist sicher und gut zu merken</small></div>`; }
function pwMeterBind(inp, meter) {
  const upd = () => { const v = inp.value, s = v ? kPwScore(v) : 0; const i = meter.querySelector('i'), sm = meter.querySelector('small');
    i.style.width = (v ? 12 + s * 22 : 0) + '%'; i.style.background = PW_COL[s];
    sm.textContent = !v ? `mind. ${K_PW_MIN} Zeichen – ein Satz aus mehreren Wörtern ist sicher und gut zu merken` : v.length < K_PW_MIN ? `Noch ${K_PW_MIN - v.length} Zeichen` : 'Stärke: ' + PW_LBL[s]; };
  inp.addEventListener('input', upd); upd();
}
const pwField = (id, label, ac = 'new-password') => `<div class="field"><label for="${id}">${label}</label><input type="password" id="${id}" autocomplete="${ac}" autocapitalize="off" spellcheck="false" style="width:100%"></div>`;
const clearPw = body => body.querySelectorAll('input[type=password],input[data-secret]').forEach(i => { i.value = ''; });
/** Panel im Backup-Bereich */
function bkCryptPanelHTML() {
  const nat = isNativeApp();
  if (!bkEncOn()) return `<div class="panel" style="margin:0 0 10px"><h3>VERSCHLÜSSELUNG</h3>
    <div class="bkstat bad"><b>🔓 Backups sind nicht verschlüsselt</b><small>Wer die Datei findet (z. B. im Ordner Dokumente oder in einer geteilten Mail), kann Tagebuch, Fotos und Finanzen lesen. Empfohlen: Passwort einrichten.</small></div>
    <button class="btn pri mt" id="kxsetup">🔐 Backups verschlüsseln</button></div>`;
  return `<div class="panel" style="margin:0 0 10px"><h3>VERSCHLÜSSELUNG</h3>
    <div class="bkstat"><b>🔐 Backups sind verschlüsselt</b><small>AES-256 · ohne dein Backup-Passwort oder den Wiederherstellungsschlüssel nicht lesbar. Das automatische Backup läuft trotzdem ohne Abfrage.</small></div>
    <div class="devgrid mt"><button class="btn" id="kxchange">🔑 Passwort ändern</button><button class="btn" id="kxforgot">🗝 Passwort vergessen</button>${nat ? '<button class="btn" id="kxpurge">🧹 Alte unverschlüsselte Dateien löschen</button>' : ''}<button class="btn sm" id="kxoff">Verschlüsselung ausschalten</button></div></div>`;
}
function bindBkCryptPanel(body, rerender) {
  const on = (id, f) => { const el = body.querySelector(id); if (el) el.onclick = f; };
  on('#kxsetup', () => bkSetupModal(rerender)); on('#kxchange', () => bkChangeModal(false, rerender)); on('#kxforgot', () => bkChangeModal(true, rerender));
  on('#kxpurge', () => bkPurgeModal(rerender)); on('#kxoff', () => bkOffModal(rerender));
}
/* ----- Einrichten ----- */
function bkSetupModal(done) {
  const body = openModal('Backup verschlüsseln', `<p>Deine Backups werden mit einem <b>Backup-Passwort</b> verschlüsselt. Du brauchst es nur, wenn du ein Backup <b>wiederherstellst</b> – z. B. auf einem neuen Handy.</p>
    ${pwField('kxp1', 'Backup-Passwort')}${pwMeterHTML('kxmeter')}${pwField('kxp2', 'Passwort wiederholen')}
    <p class="hint">Danach bekommst du einen <b>Wiederherstellungsschlüssel</b> für den Fall, dass du das Passwort vergisst. Ohne Passwort <b>und</b> Schlüssel sind verschlüsselte Backups für immer verloren – auch für uns.</p>
    <p class="hint" id="kxerr" style="color:#d23a4e"></p><button class="btn pri mt" id="kxgo">Weiter</button>`);
  readable(body); const p1 = $('#kxp1', body), p2 = $('#kxp2', body), err = $('#kxerr', body); pwMeterBind(p1, $('#kxmeter', body));
  $('#kxgo', body).onclick = async () => {
    const pw = p1.value; err.textContent = '';
    if (pw.length < K_PW_MIN) return (err.textContent = `Das Passwort braucht mindestens ${K_PW_MIN} Zeichen.`);
    if (kPwScore(pw) < 1) return (err.textContent = 'Das Passwort ist zu leicht zu erraten. Nimm z. B. einen kurzen Satz.');
    if (pw !== p2.value) return (err.textContent = 'Die beiden Passwörter sind nicht gleich.');
    const b = $('#kxgo', body); b.disabled = true; b.textContent = '⏳ Schlüssel wird erzeugt …';
    try { const {vault, recovery} = await kVaultCreate(pw); clearPw(body); bkRecoveryModal(vault, recovery, done); }
    catch (e) { logErr('krypto:setup', e); b.disabled = false; b.textContent = 'Weiter'; err.textContent = 'Das hat nicht geklappt: ' + (e && e.message || 'unbekannter Fehler'); }
  };
}
/* Wiederherstellungsschlüssel EINMAL zeigen; erst nach Bestätigung (letzte Vierergruppe abtippen) wird der Tresor aktiv */
function bkRecoveryModal(vault, recovery, done) {
  const last = recovery.slice(-4);
  const body = openModal('Wiederherstellungsschlüssel', `<p><b>Schreib diesen Schlüssel auf</b> (Papier, Passwort-Manager) und bewahre ihn getrennt vom Handy auf. Er wird <b>nur jetzt</b> angezeigt.</p>
    <div class="kxrk" id="kxrk">${esc(recovery)}</div>
    <div class="devgrid mt"><button class="btn" id="kxcopy">📋 Kopieren</button>${capP('Share') ? '<button class="btn" id="kxshare">📤 Teilen</button>' : ''}</div>
    <p class="hint">Damit kannst du ein neues Passwort setzen und jedes deiner verschlüsselten Backups öffnen. Wer ihn hat, kann deine Backups lesen – also gut verstecken.</p>
    <div class="field mt"><label for="kxlast">Zur Bestätigung: die letzten 4 Zeichen des Schlüssels</label><input type="text" id="kxlast" data-secret="1" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" style="width:100%;text-transform:uppercase"></div>
    <p class="hint" id="kxerr" style="color:#d23a4e"></p><button class="btn pri mt" id="kxok">Verschlüsselung einschalten</button>`);
  readable(body);
  $('#kxcopy', body).onclick = () => copyText(recovery, 'Schlüssel kopiert – jetzt an einem sicheren Ort einfügen und danach die Zwischenablage leeren.');
  const sh = $('#kxshare', body); if (sh) sh.onclick = async () => { try { await capP('Share').share({title: 'Pixel You – Wiederherstellungsschlüssel', text: 'Pixel You – Wiederherstellungsschlüssel für Backups:\n' + recovery}); } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast('Teilen klappt gerade nicht – bitte abschreiben.'); } };
  $('#kxok', body).onclick = () => {
    if (kRecoveryNorm($('#kxlast', body).value) !== kRecoveryNorm(last)) { $('#kxerr', body).textContent = 'Die 4 Zeichen passen nicht. Schau noch einmal auf den Schlüssel oben.'; return; }
    S.backupKey = vault; track('backup_enc', {on: 1}); saveNow(); clearPw(body);
    closeModal(); sfx('ok'); toast('🔐 Backups werden ab jetzt verschlüsselt.', 3500);
    if (isNativeApp()) setTimeout(() => autoBackup(true).then(() => bkPurgeOffer()), 600);
    if (typeof done === 'function') setTimeout(done, 50);
  };
}
/* ----- Passwort ändern / vergessen (mit Schlüssel) ----- */
function bkChangeModal(forgot, done) {
  const body = openModal(forgot ? 'Passwort vergessen' : 'Passwort ändern', `${forgot
    ? `<p>Gib deinen <b>Wiederherstellungsschlüssel</b> ein und lege ein neues Backup-Passwort fest.</p><div class="field"><label for="kxold">Wiederherstellungsschlüssel</label><input type="text" id="kxold" data-secret="1" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-…" style="width:100%;text-transform:uppercase"></div>`
    : pwField('kxold', 'Bisheriges Backup-Passwort', 'current-password')}
    ${pwField('kxp1', 'Neues Backup-Passwort')}${pwMeterHTML('kxmeter')}${pwField('kxp2', 'Neues Passwort wiederholen')}
    <p class="hint">Neue Backups nutzen das neue Passwort. Ältere Backup-Dateien öffnest du weiter mit dem Passwort, das beim Sichern galt – oder immer mit dem Wiederherstellungsschlüssel.</p>
    <p class="hint" id="kxerr" style="color:#d23a4e"></p><button class="btn pri mt" id="kxgo">Speichern</button>`);
  readable(body); const p1 = $('#kxp1', body), err = $('#kxerr', body); pwMeterBind(p1, $('#kxmeter', body));
  $('#kxgo', body).onclick = async () => {
    err.textContent = ''; if (kWaitLeft()) return (err.textContent = `Zu viele Fehlversuche – bitte ${kWaitLeft()} s warten.`);
    const old = $('#kxold', body).value, pw = p1.value;
    if (forgot && !kRecoveryValid(old)) return (err.textContent = 'Der Schlüssel hat 32 Zeichen (8 Gruppen à 4). Bitte prüfen.');
    if (pw.length < K_PW_MIN || kPwScore(pw) < 1) return (err.textContent = `Das neue Passwort braucht mindestens ${K_PW_MIN} Zeichen und darf nicht zu leicht sein.`);
    if (pw !== $('#kxp2', body).value) return (err.textContent = 'Die beiden neuen Passwörter sind nicht gleich.');
    const b = $('#kxgo', body); b.disabled = true; b.textContent = '⏳ Wird geprüft …';
    try { S.backupKey = await kVaultRepass(S.backupKey, forgot ? {rk: old} : {pw: old}, pw); _kFail = 0; clearPw(body); track('backup_enc', {repass: 1}); saveNow(); closeModal(); sfx('ok'); toast('🔑 Neues Backup-Passwort gespeichert.'); if (isNativeApp()) setTimeout(() => autoBackup(true), 600); if (typeof done === 'function') setTimeout(done, 50); }
    catch (e) { if (e && e.code === 'WRONG') kFailed(); else logErr('krypto:repass', e); b.disabled = false; b.textContent = 'Speichern'; err.textContent = (e && e.message || 'Fehler') + (kWaitLeft() ? ` – nächster Versuch in ${kWaitLeft()} s.` : '.'); }
  };
}
function bkOffModal(done) {
  const body = openModal('Verschlüsselung ausschalten', `<p>Neue Backups werden dann wieder <b>unverschlüsselt</b> gespeichert. Bereits verschlüsselte Dateien bleiben verschlüsselt.</p>${pwField('kxold', 'Backup-Passwort zur Bestätigung', 'current-password')}<p class="hint" id="kxerr" style="color:#d23a4e"></p><button class="btn mt" id="kxgo">Ausschalten</button>`);
  readable(body); const err = $('#kxerr', body);
  $('#kxgo', body).onclick = async () => {
    if (kWaitLeft()) return (err.textContent = `Bitte ${kWaitLeft()} s warten.`);
    try { const priv = await kVaultOpen(S.backupKey, {pw: $('#kxold', body).value}); priv.fill(0); _kFail = 0; clearPw(body); delete S.backupKey; track('backup_enc', {on: 0}); saveNow(); closeModal(); toast('Backups sind wieder unverschlüsselt.'); if (typeof done === 'function') setTimeout(done, 50); }
    catch (e) { if (e && e.code === 'WRONG') kFailed(); err.textContent = (e && e.message || 'Fehler') + (kWaitLeft() ? ` – nächster Versuch in ${kWaitLeft()} s.` : '.'); }
  };
}
/* ----- Entsperren beim Wiederherstellen: ok(klartext, tresor) ----- */
function bkUnlockModal(txt, label, ok) {
  const body = openModal('Backup entsperren', `<p>${esc(label || 'Dieses Backup')} ist <b>verschlüsselt</b>. Gib das Backup-Passwort ein, das beim Sichern galt.</p>
    ${pwField('kxpw', 'Backup-Passwort', 'current-password')}
    <details class="mt"><summary>Passwort vergessen? Mit Wiederherstellungsschlüssel öffnen</summary><div class="field mt"><input type="text" id="kxrkin" data-secret="1" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-…" style="width:100%;text-transform:uppercase"></div></details>
    <p class="hint" id="kxerr" style="color:#d23a4e"></p><button class="btn pri mt" id="kxgo">Entsperren</button>`);
  readable(body); const err = $('#kxerr', body);
  const go = async () => {
    err.textContent = ''; if (kWaitLeft()) return (err.textContent = `Zu viele Fehlversuche – bitte ${kWaitLeft()} s warten.`);
    const rk = $('#kxrkin', body).value.trim(), pw = $('#kxpw', body).value;
    if (!rk && !pw) return (err.textContent = 'Bitte Passwort eingeben.');
    if (rk && !kRecoveryValid(rk)) return (err.textContent = 'Der Schlüssel hat 32 Zeichen (8 Gruppen à 4). Bitte prüfen.');
    const b = $('#kxgo', body); b.disabled = true; b.textContent = '⏳ Wird entschlüsselt …';
    try { const plain = await kDecryptText(txt, rk ? {rk} : {pw}); _kFail = 0; clearPw(body); ok(plain, kVaultOfFile(txt)); }
    catch (e) { if (e && e.code === 'WRONG') kFailed(); else logErr('krypto:open', e && e.code || e); b.disabled = false; b.textContent = 'Entsperren'; err.textContent = (e && e.message || 'Fehler') + (kWaitLeft() ? ` – nächster Versuch in ${kWaitLeft()} s.` : ''); }
  };
  $('#kxgo', body).onclick = go; $('#kxpw', body).addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}
/** Gemeinsamer Weg für Datei und eingefügten Code: verschlüsselt → erst entsperren; dann wie bisher prüfen und nachfragen */
function bkOpenText(txt, label) {
  const ask = (d, enc, vault) => {
    const n = (d.habits || []).length, nm = d.pet && d.pet.name ? d.pet.name : 'kein Pixelmonster';
    const body = openModal('Backup wiederherstellen?', `${label ? `<p>Datei: <b>${esc(label)}</b></p>` : ''}<p>${n} Quests · Pixelmonster: <b>${esc(nm)}</b></p>${enc ? '<p class="hint">🔐 Verschlüsselt – erfolgreich entsperrt.</p>' : '<p class="hint">🔓 Dieses Backup ist <b>unverschlüsselt</b>. Nach dem Wiederherstellen kannst du die Verschlüsselung unter Einstellungen → Backup einrichten.</p>'}<p class="hint">Dein aktueller Stand wird dabei komplett ersetzt.</p><button class="btn pri mt" id="rbok">Ja, wiederherstellen</button><button class="btn mt" id="rbno">Abbrechen</button>`);
    readable(body);
    $('#rbok', body).onclick = () => { if (enc && vault && !(d.backupKey && d.backupKey.pub)) d.backupKey = vault; restoreBackup(d); };
    $('#rbno', body).onclick = closeModal;
  };
  try {
    if (kIsEncrypted(txt)) { kParseFile(txt); return bkUnlockModal(txt, label, (plain, vault) => { try { ask(parseBackup(plain), true, vault); } catch (e) { toast('Entschlüsselt, aber kein gültiges Backup: ' + esc(e.message)); } }); }
    ask(parseBackup(txt), false);
  } catch (e) { toast(e && e.message ? esc(e.message) : 'Diese Datei ist kein gültiges Backup.', 5000); }
}
/* ----- Alte Klartext-Dateien in Dokumente/PixelYou löschen (erst nach einem frischen verschlüsselten Backup) ----- */
async function bkPlainFiles() {
  const FS = capP('Filesystem'); if (!FS) return []; const out = [];
  for (const dir of ['DOCUMENTS', 'EXTERNAL']) {
    try { const r = await FS.readdir({path: BK_DIR, directory: dir}); const names = (r.files || []).map(f => typeof f === 'string' ? f : f.name).filter(n => /^pixelyou-backup-.*\.json$/.test(n));
      for (const n of names) { try { const f = await FS.readFile({path: `${BK_DIR}/${n}`, directory: dir, encoding: 'utf8'}); if (!kIsEncrypted(String(f.data || '').slice(0, 40))) out.push({dir, n}); } catch (e) { logErr('krypto:scan', e); } } }
    catch (e) { /* Ordner fehlt in diesem Speicherort – normal */ if (!/not exist|does not|no such/i.test(String(e && e.message))) logErr('krypto:readdir', e); }
  }
  return out;
}
async function bkPurgeOffer() { try { const L = await bkPlainFiles(); if (L.length) bkPurgeModal(null, L); } catch (e) { logErr('krypto:offer', e); } }
async function bkPurgeModal(done, list) {
  const L = list || await bkPlainFiles(); const B = bkCfg();
  if (!L.length) return toast('Es liegen keine unverschlüsselten Backup-Dateien mehr im Ordner.');
  const fresh = B.last && Date.now() - B.last < 10 * 6e4 && !B.err;
  const body = openModal('Alte Backups aufräumen', `<p>Im Ordner <b>Dokumente/PixelYou</b> liegen noch <b>${L.length}</b> unverschlüsselte Backup-${L.length === 1 ? 'Datei' : 'Dateien'}. Wer sie findet, kann alles lesen.</p>
    ${fresh ? '<p class="hint">✅ Ein aktuelles verschlüsseltes Backup ist gerade gespeichert worden.</p>' : '<p class="hint">⚠️ Vorher wird ein neues verschlüsseltes Backup gespeichert. Klappt das nicht, wird nichts gelöscht.</p>'}
    <button class="btn pri mt" id="kxdel">🧹 ${L.length} ${L.length === 1 ? 'Datei' : 'Dateien'} löschen</button><button class="btn mt" id="kxkeep">Behalten</button>`);
  readable(body); $('#kxkeep', body).onclick = closeModal;
  $('#kxdel', body).onclick = async () => {
    const FS = capP('Filesystem'); if (!FS || !bkEncOn()) return;
    const b = $('#kxdel', body); b.disabled = true; b.textContent = '⏳ …';
    try { if (!fresh) await writeBackupFile(); } catch (e) { b.disabled = false; b.textContent = 'Erneut versuchen'; return toast('Neues Backup ging nicht – es wurde nichts gelöscht.'); }
    let n = 0; for (const f of L) { try { await FS.deleteFile({path: `${BK_DIR}/${f.n}`, directory: f.dir}); n++; } catch (e) { logErr('krypto:del', e); } }
    track('backup_enc', {purged: n}); saveNow(); closeModal(); toast(`🧹 ${n} unverschlüsselte ${n === 1 ? 'Datei' : 'Dateien'} gelöscht.`); if (typeof done === 'function') done();
  };
}
