/* ================= AUTO-BACKUP & HANDY-WIDGET ================= */
const capP = n => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[n];
const isNativeApp = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const BK_DIR = 'PixelYou';
const fmtDateTime = t => { const d = new Date(t); return deDate(fmtD(d)) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function bkCfg() { const B = S.backup || (S.backup = {}); for (const [k, v] of Object.entries({auto: 'weekly', last: 0, keep: 6, file: '', err: '', where: ''})) if (B[k] === undefined) B[k] = v; return B; }
function backupText() { return JSON.stringify({app: 'pixelyou', v: 2, at: now(), data: S}); }
/** Inhalt für Datei/Teilen/Code: mit eingerichtetem Backup-Passwort verschlüsselt (37-krypto.js, v3.255), sonst wie bisher Klartext-JSON */
async function bkPayload() { const t = backupText(); return bkEncOn() ? kEncryptText(S.backupKey, t) : t; }
const BK_MAX_CHARS = 150e6; // v3.255: Obergrenze für eingelesene Backups (Schutz vor Speicher-Absturz bei falscher Datei)
function validateBackupShape(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('Kein Pixel-You-Backup');
  if (!Array.isArray(d.habits)) throw new Error('Kein Pixel-You-Backup');
  if (!d.habits.every(h => h && typeof h === 'object')) throw new Error('Backup beschädigt (Quests)');
  if (!d.habits.every(h => !Array.isArray(h) && (h.name === undefined || typeof h.name === 'string') && (h.id === undefined || typeof h.id === 'string' || typeof h.id === 'number'))) throw new Error('Backup beschädigt (Quests)');
  for (const k of ['events', 'photos']) if (Array.isArray(d[k]) && !d[k].every(x => x && typeof x === 'object' && !Array.isArray(x))) throw new Error('Backup beschädigt (' + k + ')');
  if (d.pet && (typeof d.pet.st !== 'object' || d.pet.st === null)) throw new Error('Backup beschädigt (pet)');
  const obj = k => d[k] === undefined || d[k] === null || (typeof d[k] === 'object' && !Array.isArray(d[k]));
  const arr = k => d[k] === undefined || Array.isArray(d[k]);
  for (const k of ['settings', 'stats', 'inv', 'owned', 'pet']) if (!obj(k)) throw new Error('Backup beschädigt (' + k + ')');
  for (const k of ['hotel', 'graves', 'events', 'photos', 'rewards', 'foes']) if (!arr(k)) throw new Error('Backup beschädigt (' + k + ')');
  if (d.coins !== undefined && !Number.isFinite(+d.coins)) throw new Error('Backup beschädigt (coins)');
  if (d.schema !== undefined && +d.schema > SCHEMA_V) throw new Error('Das Backup stammt aus einer neueren App-Version. Bitte zuerst die App aktualisieren.');
  return d;
}
function parseBackup(txt) {
  txt = (txt || '').trim(); if (!txt) throw new Error('Leeres Backup'); let d;
  if (kIsEncrypted(txt)) throw new Error('Dieses Backup ist verschlüsselt – zum Öffnen wird das Backup-Passwort gebraucht.');
  if (txt.length > BK_MAX_CHARS) throw new Error('Backup ist zu groß (über ' + Math.round(BK_MAX_CHARS / 1e6) + ' MB)');
  if (txt[0] === '{') { d = safeParse(txt); if (d && d.app === 'pixelyou' && d.data) d = d.data; }
  else { try { d = safeParse(decodeURIComponent(escape(atob(txt.replace(/\s+/g, ''))))); } catch (e) { throw new Error('Kein Pixel-You-Backup (Text nicht lesbar)'); } }
  return validateBackupShape(d);
}
/* Wiederherstellen mit Netz: Vorher wird der aktuelle Stand unter KEY+'_prerestore' gesichert. Klappt etwas nicht,
   geht die App auf den alten Stand zurück, statt halb überschrieben zu bleiben. */
function restoreBackup(d) {
  const old = S; let snap = null;
  toast('♻️ Wird wiederhergestellt …', 30000);
  try { snap = localStorage.getItem(KEY); if (snap) localStorage.setItem(KEY + '_prerestore', snap); } catch (e) { logErr('restore:snapshot', e); }
  try {
    S = Object.assign(defaultState(), d); _savedEv = -1; _savedPh = ''; _evDirty = true; saveNow(); load();
    if (LOAD_NOTE) throw new Error('Backup war nach dem Speichern nicht lesbar');
    closeModal(); boot(); toast('✅ Backup wiederhergestellt!');
  } catch (e) {
    logErr('restoreBackup', e); LOAD_NOTE = '';
    S = old; _savedEv = -1; _savedPh = ''; _evDirty = true; try { if (snap) localStorage.setItem(KEY, snap); } catch (x) { logErr('54:35', x); } saveNow();
    try { renderTop(); renderView(); } catch (x) { logErr('54:36', x); }
    toast('Wiederherstellen fehlgeschlagen – dein bisheriger Stand ist unverändert.');
  }
}
const bkName = () => { const d = new Date(); return `pixelyou-backup-${fmtD(d)}_${pad(d.getHours())}${pad(d.getMinutes())}.json`; };
let _bkBusy = false;
async function writeBackupFile() {
  const FS = capP('Filesystem'); if (!FS) throw new Error('Nur in der Handy-App möglich');
  const name = bkName(), B = bkCfg(); let data; try { data = await bkPayload(); } catch (e) { logErr('backup:enc', e); B.err = 'Verschlüsselung fehlgeschlagen'; throw new Error(B.err); }
  for (const dir of ['DOCUMENTS', 'EXTERNAL']) {
    try {
      await FS.writeFile({path: `${BK_DIR}/${name}`, data, directory: dir, encoding: 'utf8', recursive: true});
      B.where = dir === 'DOCUMENTS' ? 'Dokumente/PixelYou' : 'App-Ordner (Android/data)'; B.file = name; B.err = ''; B.last = now();
      try { // alte Backups aufräumen, nur die neuesten behalten
        const r = await FS.readdir({path: BK_DIR, directory: dir}); const files = (r.files || []).map(f => typeof f === 'string' ? f : f.name).filter(n => /^pixelyou-backup-.*\.json$/.test(n)).sort();
        for (const old of files.slice(0, Math.max(0, files.length - B.keep))) await FS.deleteFile({path: `${BK_DIR}/${old}`, directory: dir}).catch(() => {});
      } catch (e) { logErr('54:52', e); }
      return {dir, name};
    } catch (e) { B.err = (e && e.message) || String(e); }
  }
  throw new Error(B.err || 'Speichern fehlgeschlagen');
}
async function autoBackup(force) {
  const B = bkCfg(); if (!isNativeApp() || !capP('Filesystem') || _bkBusy || inDevProfile()) return;
  const every = B.auto === 'daily' ? 1 : B.auto === 'weekly' ? 7 : 0;
  if (!force && (!every || now() - (B.last || 0) < every * 864e5 - 36e5)) return;
  _bkBusy = true;
  if (force) toast('💾 Backup läuft …', 30000);
  try { await writeBackupFile(); track('backup', {auto: force ? 0 : 1}); saveNow(); if (force) toast(`✅ Backup gespeichert in <b>${B.where}</b>`); }
  catch (e) { saveNow(); if (force) toast('❌ Backup fehlgeschlagen: ' + esc(e.message), 6000); }
  _bkBusy = false;
}
async function shareBackup() {
  const FS = capP('Filesystem'), SH = capP('Share'); let txt;
  try { txt = await bkPayload(); } catch (e) { logErr('share:enc', e); return toast('Backup konnte nicht verschlüsselt werden – es wurde nichts geteilt.'); }
  if (FS && SH) {
    try { const name = bkName(); await FS.writeFile({path: name, data: txt, directory: 'CACHE', encoding: 'utf8'}); const {uri} = await FS.getUri({path: name, directory: 'CACHE'});
      await SH.share({title: 'Pixel You Backup', text: 'Pixel You Backup ' + deDate(dkey()), files: [uri], dialogTitle: 'Backup sichern in …'}); track('backup', {share: 1}); return;
    } catch (e) { if (/cancel/i.test((e && e.message) || '')) return; toast('Teilen klappt gerade nicht – Code wird kopiert.'); }
  }
  const code = bkEncOn() ? txt : btoa(unescape(encodeURIComponent(JSON.stringify(S)))); // verschlüsselt: der verschlüsselte Text ist der Code
  try { await navigator.clipboard.writeText(code); toast(bkEncOn() ? '🔐 Verschlüsselter Backup-Code kopiert – irgendwo einfügen & aufheben.' : 'Backup-Code kopiert – irgendwo einfügen & aufheben.'); } catch (e) { toast('Kopieren nicht möglich.'); }
}
function pickBackupFile() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain,*/*';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; if (f.size > BK_MAX_CHARS * 1.1) return toast('Diese Datei ist viel zu groß für ein Pixel-You-Backup.'); const r = new FileReader();
    r.onload = () => bkOpenText(String(r.result || ''), f.name); r.onerror = () => toast('Die Datei ließ sich nicht lesen.');
    r.readAsText(f); };
  inp.click();
}
/* Gerettete Daten: ein unlesbarer Spielstand bzw. der Stand vor einer Wiederherstellung (siehe load()/restoreBackup()) */
function rescuedText() { try { return localStorage.getItem(KEY + '_corrupt') || localStorage.getItem(KEY + '_prerestore') || ''; } catch (e) { return ''; } }
function hasRescued() { try { return !!(localStorage.getItem(KEY + '_corrupt') || localStorage.getItem(KEY + '_prerestore')); } catch (e) { return false; } }
async function copyText(txt, okMsg) { try { await navigator.clipboard.writeText(txt); toast(okMsg); } catch (e) { toast('Kopieren nicht möglich.'); } }
/* Anzeige „Speicher & Sicherung“: sagt in einem Satz, ob alles sicher liegt, und darunter warum */
const agoTxt = t => { if (!t) return 'noch nie'; const m = Math.max(0, Math.round((now() - t) / 6e4)); return m < 2 ? 'gerade eben' : m < 90 ? `vor ${m} Min.` : m < 2880 ? `vor ${Math.round(m / 60)} Std.` : `vor ${Math.round(m / 1440)} Tagen`; };
function storagePanelHTML() { return `<div class="panel" style="margin:0 0 10px"><h3>SPEICHER &amp; SICHERUNG</h3><div id="stinfo"><small class="muted">wird geprüft …</small></div></div>`; }
function storageInfoHTML(r) {
  const nat = isNativeApp(), warns = [], rows = [], MB = x => (x / 1048576).toFixed(x > 1.05e8 ? 0 : 1).replace('.', ',') + ' MB';
  if (r.mode === 'idb') rows.push('✅ Fotos und Verlauf liegen in der großen Ablage (IndexedDB)');
  else if (r.mode === 'hold') { warns.push('Fotos/Verlauf konnten nicht geladen werden und werden deshalb nicht überschrieben – App neu starten'); rows.push('⚠️ Ablage gerade nicht lesbar'); }
  else if (r.idbOk) rows.push('ℹ️ Wird beim Start in die große Ablage umgezogen (klappt das nicht, bleibt alles unverändert)');
  else { warns.push('Dieses Gerät hat nur den kleinen Browser-Speicher (ca. 5 MB)'); rows.push('⚠️ Kleiner Browser-Speicher (ca. 5 MB)'); }
  rows.push(`📦 ${r.events.toLocaleString('de-DE')} Ereignisse · ${r.photos} Fotos (${r.photoMB.toFixed(1).replace('.', ',')} MB)` + (r.quota ? ` · App belegt ${MB(r.usage)} von ${MB(r.quota)}` : ''));
  const last = Math.max(r.prevCore, r.prevExtra); rows.push(`🔁 Automatische Kopie in der App: ${agoTxt(last)}` + (r.mode === 'idb' && !r.prevExtra ? ' (Fotos/Verlauf: folgt gleich)' : ''));
  if (nat) { const old = !r.file || now() - r.file > 10 * 864e5; rows.push(`${old ? '⚠️' : '✅'} Backup-Datei auf dem Handy: ${agoTxt(r.file)}`); if (old) warns.push('Die letzte Backup-Datei ist älter als 10 Tage'); }
  else rows.push('ℹ️ Backup-Dateien legt nur die Handy-App automatisch an – hier bitte unten „Backup-Code kopieren“ nutzen');
  if (r.persisted === true) rows.push('🔒 Das System löscht den App-Speicher nicht von selbst');
  else if (r.persisted === false) rows.push('ℹ️ Das System dürfte den Speicher bei Platzmangel aufräumen – ein Backup ist deshalb wichtig');
  return `<div class="bkstat ${warns.length ? 'bad' : ''}"><b>${warns.length ? '⚠️ Bitte kurz prüfen' : '✅ Alles sicher abgelegt'}</b>${warns.length ? `<small>${warns.map(esc).join('<br>')}${nat ? '<br>Unten auf „Jetzt sichern“ tippen.' : ''}</small>` : ''}</div><small>${rows.map(esc).join('<br>')}</small>`;
}
async function fillStorageInfo(body) {
  const el = body.querySelector('#stinfo'); if (!el) return;
  try { const r = await storageReport(); if (el.isConnected) el.innerHTML = storageInfoHTML(r); } catch (e) { logErr('54:storage', e); if (el.isConnected) el.innerHTML = '<small class="muted">Anzeige gerade nicht möglich.</small>'; }
}
function backupPanelHTML() {
  const B = bkCfg(); const nat = isNativeApp(); const last = B.last ? new Date(B.last) : null;
  const lastTxt = last ? `${deDate(fmtD(last))}, ${pad(last.getHours())}:${pad(last.getMinutes())} Uhr` : 'noch nie';
  return storagePanelHTML() + bkCryptPanelHTML() + `<div class="panel" style="margin:0 0 10px"><h3>BACKUP</h3>
    <div class="bkstat ${B.err && nat ? 'bad' : ''}"><b>${nat ? (B.auto === 'off' ? '⏸ Auto-Backup aus' : '✅ Auto-Backup aktiv') : 'ℹ️ Auto-Backup nur in der Handy-App'}</b>
      <small>Letztes Backup: ${lastTxt}${B.where ? ' · ' + esc(B.where) : ''}${B.err && nat ? '<br>Problem: ' + esc(B.err) : ''}</small></div>
    ${nat ? `<div class="field"><label>Automatisch sichern</label><div class="optrow">${[['daily', 'Täglich'], ['weekly', 'Wöchentlich'], ['off', 'Aus']].map(([v, n]) => `<button data-bka="${v}" class="opt ${B.auto === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <p class="hint">Die Dateien landen im Handy-Ordner <b>Dokumente/PixelYou</b> und bleiben auch erhalten, wenn die App gelöscht wird${bkEncOn() ? ' – verschlüsselt' : ' – <b>unverschlüsselt</b> (siehe Verschlüsselung)'}. Die ${B.keep} neuesten werden behalten.</p>` : ''}
    <div class="devgrid">${nat ? '<button class="btn pri" id="bknow">💾 Jetzt sichern</button>' : ''}<button class="btn" id="bkshare">${nat ? '📤 Teilen (Drive, Mail…)' : '📋 Backup-Code kopieren'}</button><button class="btn" id="bkfile">📂 Aus Datei laden</button><button class="btn" id="simp">⌨️ Code einfügen</button></div>
    <div class="devgrid mt"><button class="btn sm" id="errlog">🪲 Fehlerprotokoll kopieren</button>${hasRescued() ? '<button class="btn sm" id="rescued">🛟 Geretteten Stand kopieren</button>' : ''}</div>
    <div id="bk"></div></div>
    <div class="panel" style="margin:0 0 10px"><h3>SICHERUNGS-VERSIONEN</h3>
      <div id="rotCore"><small class="muted">Lädt …</small></div>
      <div id="rotExtra"><small class="muted">Lädt …</small></div>
    </div>`;
}
function bindBackupPanel(body, rerender) {
  fillStorageInfo(body); bindBkCryptPanel(body, rerender);
  body.querySelectorAll('[data-bka]').forEach(b => b.onclick = () => { bkCfg().auto = b.dataset.bka; save(); rerender(); if (b.dataset.bka !== 'off') autoBackup(); });
  const on2 = (id, f) => { const el = body.querySelector(id); if (el) el.onclick = f; };
  on2('#bknow', async () => { await autoBackup(true); rerender(); });
  on2('#bkshare', shareBackup); on2('#bkfile', pickBackupFile);
  on2('#errlog', () => copyText(errLogText(), 'Fehlerprotokoll kopiert – schick es mir bei Problemen.'));
  on2('#rescued', () => copyText(rescuedText(), 'Geretteter Stand kopiert – an einen sicheren Ort einfügen.'));
  on2('#simp', () => { $('#bk').innerHTML = `<textarea rows="4" id="bkin" placeholder="Backup-Code oder Datei-Inhalt hier einfügen"></textarea><button class="btn pri mt" id="bkgo">Wiederherstellen</button>`; $('#bkgo').onclick = () => bkOpenText($('#bkin').value, ''); });

  // Rotations-Backups laden und anzeigen
  fillRotationInfo(body);
}
async function fillRotationInfo(body) {
  const coreEl = body.querySelector('#rotCore');
  const extraEl = body.querySelector('#rotExtra');
  if (!coreEl || !extraEl) return;

  // Core (localStorage) Rotation
  try {
    const coreRotation = listPrevBackups ? listPrevBackups() : [];
    if (coreRotation.length) {
      coreEl.innerHTML = '<b>📦 Kern-Daten (localStorage)</b><small class="muted">Die letzten 5 automatischen Sicherungen des Spielstands</small>' +
        coreRotation.map((b, i) => `<div class="rotitem"><span>${i === 0 ? '⭐ ' : ''}${esc(fmtDateTime(b.at))}</span><button class="btn sm" data-rotcore="${i}">Laden</button></div>`).join('');
      coreEl.querySelectorAll('[data-rotcore]').forEach(btn => {
        btn.onclick = async () => {
          const idx = +btn.dataset.rotcore;
          const data = loadPrevBackup ? loadPrevBackup(idx) : null;
          if (data) {
            if (confirm('Kern-Daten aus dieser Sicherung wiederherstellen? Der aktuelle Stand wird vorher gesichert.')) {
              restoreBackup(data);
            }
          } else toast('Sicherung konnte nicht geladen werden.');
        };
      });
    } else {
      coreEl.innerHTML = '<b>📦 Kern-Daten (localStorage)</b><small class="muted">Noch keine automatischen Sicherungen vorhanden.</small>';
    }
  } catch (e) {
    logErr('rotCore', e);
    coreEl.innerHTML = '<b>📦 Kern-Daten (localStorage)</b><small class="muted">Fehler beim Laden.</small>';
  }

  // Extra (IndexedDB) Rotation
  try {
    if (typeof listExtraBackups === 'function') {
      const extraRotation = await listExtraBackups();
      if (extraRotation.length) {
        extraEl.innerHTML = '<b>🗄️ Fotos & Verlauf (IndexedDB)</b><small class="muted">Die letzten 5 automatischen Sicherungen von Ereignissen und Fotos</small>' +
          extraRotation.map((b, i) => `<div class="rotitem"><span>${i === 0 ? '⭐ ' : ''}${esc(fmtDateTime(b.at))} · ${b.suffix === '_ev' ? 'Ereignisse' : 'Fotos'} (${b.data.length} Einträge)</span><button class="btn sm" data-rotextra="${i}">Laden</button></div>`).join('');
        extraEl.querySelectorAll('[data-rotextra]').forEach(btn => {
          btn.onclick = async () => {
            const idx = +btn.dataset.rotextra;
            const backup = await loadExtraBackup(idx);
            if (backup && backup.data) {
              if (confirm(`${backup.suffix === '_ev' ? 'Ereignisse' : 'Fotos'} aus dieser Sicherung wiederherstellen?`)) {
                const key = KEY + backup.suffix;
                await idbPut(key, backup.data);
                saveNow();
                toast(`${backup.suffix === '_ev' ? 'Ereignisse' : 'Fotos'} wiederhergestellt.`);
                rerender();
              }
            } else toast('Sicherung konnte nicht geladen werden.');
          };
        });
      } else {
        extraEl.innerHTML = '<b>🗄️ Fotos & Verlauf (IndexedDB)</b><small class="muted">Noch keine automatischen Sicherungen vorhanden (läuft erst nach Änderungen, max. alle 30 Min.).</small>';
      }
    } else {
      extraEl.innerHTML = '<b>🗄️ Fotos & Verlauf (IndexedDB)</b><small class="muted">IndexedDB nicht verfügbar.</small>';
    }
  } catch (e) {
    logErr('rotExtra', e);
    extraEl.innerHTML = '<b>🗄️ Fotos & Verlauf (IndexedDB)</b><small class="muted">Fehler beim Laden.</small>';
  }
}

/* ----- Widget auf dem Startbildschirm ----- */
let _pw = null;
function pwPlugin() { if (_pw) return _pw; let r = null; try { if (isNativeApp()) { r = capP('PixelWidget') || null; if (!r && window.Capacitor && window.Capacitor.registerPlugin) r = window.Capacitor.registerPlugin('PixelWidget'); } } catch (e) { logErr('54:114', e); } if (r) _pw = r; return r || false; }
let _wImgKey = '', _wImg = '', _wT = 0, _wLast = '';
// ---- Widget-Grafiken im 90er-Pixelstil (werden als Bilder ans Android-Widget geschickt) ----
const PF3 = {A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
  '0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',' ':'000000000000000','!':'010010010000010','+':'000010111010000','-':'000000111000000','/':'001001010100100',':':'000010000010000','%':'101001010100101','.':'000000000000010','?':'110001010000010','*':'000101010101000'};
function pxText(c, str, x, y, col, sh) { let cx = x; for (const ch of String(str).toUpperCase()) { const g = PF3[ch] || PF3['?']; for (let k = 0; k < 15; k++) if (g[k] === '1') { if (sh) { c.fillStyle = sh; c.fillRect(cx + k % 3 + 1, y + (k / 3 | 0) + 1, 1, 1); } c.fillStyle = col; c.fillRect(cx + k % 3, y + (k / 3 | 0), 1, 1); } cx += 4; } return cx; }
const pxW = str => String(str).length * 4 - 1;
function pxCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
function pxOut(c, sc) { const [o, x] = pxCanvas(c.width * sc, c.height * sc); x.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/png').split(',')[1]; }
function lcdSnapshot() { // Standbild vom Display: Hintergrund, Deko, Pixelmonster
  const p = S.pet;
  const [l, lx] = pxCanvas(W, H); const night = p && (p.sleeping || p.lightOff) && !p.dead;
  try {
    drawBG(lx, S.settings.bg || 'bg_zimmer', 0, night); if (typeof drawDeco === 'function') drawDeco(lx, 0, night);
    if (p && !p.dead && p.stage > 0) { const g = speciesGeo(p.stage, p.line); const md = p.sick ? 'sad' : night ? 'sleep' : ({chomp: 'hungry', yawn: 'tired'}[petMood(p)] || petMood(p)); drawPetCached(lx, p.line, p.stage, {mood: md, shiny: p.shiny, blink: night, frame: 0, squash: 0, armsUp: !night && md === 'happy', step: false, look: p.look}, p.equip, 40, GROUND - g.bottom);
      if (typeof isBirthday === 'function' && isBirthday(p)) drawPartyHat(lx, 40, GROUND - g.bottom + g.top, 0, false);
      if (night) [[56, 14, 'Z'], [61, 9, 'Z']].forEach(([a, b, t]) => pxText(lx, t, a, b, '#ffffff'));
      if (p.sick) drawSkull(lx, 40 + g.rx + 4, GROUND - g.bottom + g.top - 1); }
    else if (p && p.stage === 0) { const src = monsterThumb(p.line, 0, false, 30, 'happy'); lx.drawImage(src, 40 - src.width / 2, GROUND - src.height); }
    else if (p && p.dead) { lx.fillStyle = 'rgba(10,6,30,.55)'; lx.fillRect(0, 0, W, H); pxText(lx, 'R.I.P.', 28, 26, '#ffffff', '#000'); }
  } catch (e) { lx.fillStyle = '#9bbc0f'; lx.fillRect(0, 0, W, H); }
  return l;
}
function widgetLcdImg() { // echte Mini-Szene: Hintergrund + Pixelmonster + Deko in einem Pixel-Rahmen
  const p = S.pet; const [c, x] = pxCanvas(88, 72);
  const sh = ITEM[S.settings.shell] || {cols: ['#c9a8ff', '#9b6bff', '#5a2fb0']}; const cols = S.tint && S.tint[S.settings.shell] ? [shade(S.tint[S.settings.shell], .5), S.tint[S.settings.shell], shade(S.tint[S.settings.shell], -.35)] : sh.cols;
  x.fillStyle = '#0e0820'; x.fillRect(0, 0, 88, 72); x.fillStyle = cols[1]; x.fillRect(1, 1, 86, 70); x.fillStyle = cols[0]; x.fillRect(1, 1, 86, 2); x.fillRect(1, 1, 2, 70); x.fillStyle = cols[2]; x.fillRect(1, 69, 86, 2); x.fillRect(85, 1, 2, 70);
  x.fillStyle = '#1b1040'; [[0, 0], [87, 0], [0, 71], [87, 71]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));
  x.fillStyle = '#0e0820'; x.fillRect(3, 3, 82, 66);
  const l = lcdSnapshot();
  x.drawImage(l, 4, 4); return pxOut(c, 3);
}
function widgetHudImg() { // Level, XP-Regenbogen-Balken, 4 Bedürfnis-Balken, Münzen, Serie
  const p = S.pet; const [c, x] = pxCanvas(44, 34);
  const bar = (y, ico, v, col) => { ico(x, 0, y); x.fillStyle = '#0e0820'; x.fillRect(7, y, 37, 4); const n = Math.round(clamp(v, 0, 100) / 100 * 9); for (let i = 0; i < 9; i++) { x.fillStyle = i < n ? (v < 25 ? '#ff4d6d' : v < 50 ? '#ffcf3f' : col) : '#2e2450'; x.fillRect(8 + i * 4, y + 1, 3, 2); } };
  const icn = (rows, col) => (c2, a, b) => rows.forEach((r, j) => [...r].forEach((v, k) => { const cc = v === '1' ? col : {o: '#ff8a3d', w: '#ffffff', p: '#ff5ca8', y: '#ffe14f', c: '#5ce1e6', d: '#c98a00', r: '#ff4d6d', k: '#1a1030'}[v]; if (cc) { c2.fillStyle = cc; c2.fillRect(a + k, b + j, 1, 1); } }));
  const lv = p && !p.dead ? p.stage : 0;
  pxText(x, 'XP', 0, 1, '#ff8fc7');
  const xp0 = STAGE_XP[lv] || 0, xp1 = STAGE_XP[lv + 1] || xp0 + 1, pr = p && lv > 0 && lv < 10 ? clamp((p.xp - xp0) / (xp1 - xp0), 0, 1) : lv >= 10 ? 1 : p && p.stage === 0 ? clamp(1 - (p.hatchAt - now()) / (HATCH_MS || 1), 0, 1) : 0;
  x.fillStyle = '#0e0820'; x.fillRect(9, 1, 35, 5); const rb = ['#ff4d6d', '#ff9f3f', '#ffe14f', '#58d26b', '#5ce1e6', '#9b6bff']; for (let i = 0; i < Math.round(33 * pr); i++) { x.fillStyle = rb[Math.floor(i / 4) % 6]; x.fillRect(10 + i, 2, 1, 3); }
  const st = p && p.st || {}; const alive = p && !p.dead && p.stage > 0;
  bar(9, icn(['.ooo.', 'ooooo', 'wwwww', '.www.'], 0), alive ? st.hunger : 0, '#58d26b');
  bar(14, icn(['.p.p.', 'ppppp', '.ppp.', '..p..'], 0), alive ? st.fun : 0, '#58d26b');
  bar(19, icn(['..yyy', '.yyy.', 'yyyy.', '..y..'], 0), alive ? st.energy : 0, '#58d26b');
  bar(24, icn(['..c..', '.ccc.', 'ccccc', '.ccc.'], 0), alive ? st.hygiene : 0, '#58d26b');
  icn(['.yy.', 'ydyy', 'ydyy', '.yy.'], 0)(x, 0, 29);
  let cx = pxText(x, Math.min(99999, S.coins | 0) + 'M', 6, 29, '#ffe14f');
  const best = Math.max(0, ...S.habits.filter(h => !h.archived).map(h => { try { return streakOf(h); } catch (e) { return 0; } }));
  if (best > 0) { const fx = Math.max(cx + 2, 44 - pxW(best) - 5); icn(['.r..', '.rr.', 'royr', '.oo.'], 0)(x, fx, 29); pxText(x, Math.min(999, best), fx + 5, 29, '#ffffff'); }
  return pxOut(c, 4);
}
function widgetBgImg() { // 90er Memphis-Muster mit Sternen
  const [c, x] = pxCanvas(120, 60); x.fillStyle = '#1b1040'; x.fillRect(0, 0, 120, 60);
  for (let y = 0; y < 60; y += 2) for (let i = (y / 2) % 2; i < 120; i += 4) { x.fillStyle = '#21144d'; x.fillRect(i, y, 1, 1); }
  const rnd = (n => () => (n = (n * 9301 + 49297) % 233280) / 233280)(7);
  const cols = ['#ff5ca8', '#5ce1e6', '#ffe14f', '#58d26b', '#9b6bff'];
  for (let k = 0; k < 14; k++) { const a = rnd() * 116 | 0, b = rnd() * 56 | 0, col = cols[k % 5]; x.globalAlpha = .45; x.fillStyle = col;
    const t = k % 4; if (t === 0) for (let i = 0; i < 8; i++) x.fillRect(a + i, b + (i % 4 < 2 ? i % 2 : 1 - i % 2), 1, 1);
    else if (t === 1) { x.fillRect(a, b, 3, 1); x.fillRect(a + 1, b - 1, 1, 3); }
    else if (t === 2) for (let i = 0; i < 4; i++) x.fillRect(a + i, b + 3 - i, 1, 1), x.fillRect(a + 4 + i, b + i, 1, 1);
    else { x.fillRect(a, b, 2, 2); } }
  x.globalAlpha = 1; for (let k = 0; k < 18; k++) { x.fillStyle = k % 3 ? '#ffffff' : '#ffe14f'; x.globalAlpha = .35 + rnd() * .5; x.fillRect(rnd() * 120 | 0, rnd() * 60 | 0, 1, 1); }
  x.globalAlpha = 1; return pxOut(c, 3);
}
let _wBg = '';
function widgetPetImg() {
  const p = S.pet; if (!p) return '';
  const key = [p.id, p.line, p.stage, p.shiny, p.dead, p.sick, p.sleeping, p.lightOff, ({chomp: 'hungry', yawn: 'tired'}[petMood(p)] || petMood(p)), JSON.stringify(p.equip), JSON.stringify(p.look), S.settings.bg, S.settings.shell, JSON.stringify(S.deco || {}), JSON.stringify(S.decoPos || {}), dkey()].join('|'); if (key === _wImgKey) return _wImg;
  try { _wImg = widgetLcdImg(); _wImgKey = key; } catch (e) { _wImg = ''; }
  return _wImg;
}
const W_TIPS = ['PRESS START!', 'SAVE GAME... OK!', 'BLAST PROCESSING!', 'INSERT COIN', 'LEVEL UP INCOMING', 'HIGH SCORE MODUS', 'POWER UP!', 'CHEAT: DRANBLEIBEN', 'WORLD 1-1', 'TOTALLY RADICAL!'];
function widgetData() {
  const p = S.pet; const today = dkey(); const days = {};
  for (let i = 0; i < 3; i++) { const k = kAdd(today, i);
    const list = S.habits.filter(h => h.type !== 'once' ? isSched(h, k) : (!h.doneDate && !(h.snooze && h.snooze > k) && (!h.due || h.due <= k || i === 0)) || h.doneDate === k);
    days[k] = list.map((h, j) => ({id: h.id, n: S.settings.wPrivate ? 'Quest ' + (j + 1) : h.name, col: (CAT[h.cat] || {}).col || '#ffcf3f', done: i === 0 && doneOn(h, k)})).sort((a, b) => a.done - b.done); }
  let sub = 'Kein Pixelmonster';
  if (p) sub = p.dead ? '† ruht in Frieden' : p.stage === 0 ? 'Ei · schlüpft bald' : `${STAGE_NAMES[p.stage] || ''} · Stufe ${p.stage}${p.sleeping ? ' · 💤' : ''}${S.petPause ? ' · ⏸' : ''}`;
  const nd = p && p.stage > 0 && !p.dead ? needs(p).length : 0;
  const todays = days[today] || []; const openN = todays.filter(q => !q.done).length; const doneN = todays.length - openN;
  const moodTxt = p && p.stage > 0 && !p.dead ? ({happy: 'HAPPY', idle: 'ENTSPANNT', hungry: 'HUNGRIG', chomp: 'HUNGRIG', tired: 'MÜDE', yawn: 'MÜDE', sad: 'TRAURIG', sick: 'KRANK', sleep: 'SCHLÄFT'}[petMood(p)] || '') : '';
  const tip = p && p.stage > 0 && !p.dead && (p.sleeping || p.lightOff) ? '☾ PSST... ES SCHLÄFT' : todays.length && !openN ? '★ PERFECT! ALLES ERLEDIGT ★' : todays.length ? `▶ ${doneN}/${todays.length} QUESTS · ${W_TIPS[(new Date().getHours() + todays.length) % W_TIPS.length]}` : '▶ ' + W_TIPS[new Date().getHours() % W_TIPS.length];
  return {name: p ? (p.name || 'Ei') : 'Pixel You', sub: sub + (moodTxt ? ' · ' + moodTxt : ''), tip, lv: p && !p.dead ? p.stage : 0, hud: '', bg: '', need: nd ? `${nd} ${nd === 1 ? 'Bedürfnis' : 'Bedürfnisse'}!` : '', coins: S.coins, dayStart: S.settings.dayStart || 0, days, at: now()};
}
function widgetSync(now_) {
  const PW = pwPlugin(); if (!PW || inDevProfile()) return; clearTimeout(_wT);
  const go = () => { let d; try { d = widgetData(); } catch (e) { window._wErr = 'Daten: ' + e.message; return; }
    const simple = !!S.settings.wSimple; let img = '', hud = '';
    if (!simple) { try { img = widgetPetImg(); } catch (e) { window._wErr = 'Bild: ' + e.message; } try { hud = widgetHudImg(); } catch (e) { window._wErr = 'Statusbild: ' + e.message; } try { if (!_wBg) _wBg = widgetBgImg(); } catch (e) { _wBg = ''; } }
    const sig = JSON.stringify(d.days) + d.name + d.sub + d.need + d.coins + simple; const key = sig + _wImgKey + hud.length + hud.slice(-40); if (key === _wLast) return; _wLast = key;
    PW.update({data: JSON.stringify(d), img, hud, bg: simple ? '' : _wBg, simple}).then(() => { window._wOk = Date.now(); }).catch(e => { window._wErr = 'Brücke: ' + (e && e.message || e); _wLast = ''; }); };
  if (now_) go(); else _wT = setTimeout(go, 1500);
}
async function widgetPending() {
  const PW = pwPlugin(); if (!PW) return;
  try { const r = await PW.takePending(); const items = (r && r.items) || []; if (!items.length) return; const k = dkey(); let n = 0;
    for (const it of items) { const h = S.habits.find(x => x.id === it.id); if (!h) continue; const d = it.d || k;
      if (d === k) { if (doneOn(h, k)) continue; h.log = h.log || {}; if (h.type === 'once') { if (h.doneDate) continue; h.doneDate = k; } else h.log[k] = h.type === 'count' ? (h.target || 1) : 1; grantHabit(h); n++; }
      else if (h.type !== 'once' && !doneOn(h, d)) { h.log = h.log || {}; h.log[d] = h.type === 'count' ? (h.target || 1) : 1; S.events.push({t: fromKey(d).getTime() + 22 * 36e5, d, k: 'quest', hid: h.id, name: h.name, cat: h.cat, rank: h.rank, xp: 0, coins: 0, widget: 1}); n++; } }
    if (n) { track('widget', {n}); save(); renderTop(); renderNav(); renderView(); setTimeout(() => toast(`📱 Widget: <b>${n}</b> ${n === 1 ? 'Quest' : 'Quests'} abgehakt!`), 600); }
    _wLast = ''; widgetSync(true);
  } catch (e) { logErr('54:216', e); }
}
async function widgetAdd() {
  const manual = () => openModal('Widget hinzufügen', `<p>So holst du dir das Widget auf den Startbildschirm:</p><ol class="hint" style="font-size:15px;line-height:1.6"><li>Lange auf eine freie Stelle des Startbildschirms drücken</li><li><b>Widgets</b> antippen (bei Xiaomi unten in der Leiste)</li><li><b>Pixel You</b> suchen, gedrückt halten und aufs Display ziehen</li></ol><p class="muted">Taucht Pixel You dort nicht auf, ist noch eine alte App-Version installiert: neue APK installieren und das Handy einmal neu starten.</p>`);
  if (!isNativeApp()) return openModal('Widget hinzufügen', `<p>Das Widget gibt es nur in der installierten Android-App (APK), nicht hier im Browser.</p><p class="muted">In der App: Einstellungen → Handy-Widget → „Widget hinzufügen“.</p>`);
  const PW = pwPlugin(); if (!PW) return manual();
  try { const r = await PW.requestPin(); if (r && r.ok) toast('Bestätige jetzt das Widget auf dem Startbildschirm.'); else throw 0; }
  catch (e) { manual(); }
}
// Hooks: nach jedem Speichern das Widget aktualisieren, beim Öffnen abgehakte Widget-Quests übernehmen
{ const _sn = saveNow; saveNow = function () { _sn(); widgetSync(); }; }
setTimeout(() => { widgetPending(); widgetSync(true); autoBackup(); }, 2500);
setInterval(() => { if (!document.hidden) widgetSync(); }, 10 * 60000); // regelmäßig nachziehen (z. B. neuer Tag, Bedürfnisse)
document.addEventListener('visibilitychange', () => { if (document.hidden) { widgetSync(true); try { autoBackup(); } catch (e) { logErr('54:229', e); } } else { widgetPending(); autoBackup(); } });
try { const CA2 = capP('App'); if (CA2) { CA2.addListener('pause', () => widgetSync(true)); CA2.addListener('resume', () => { widgetPending(); autoBackup(); }); } } catch (e) { logErr('54:230', e); }
