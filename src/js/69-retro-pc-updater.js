/* ================= RETRO-PC: UPDATER + WIEDERGABE (v3.325, Story-Etappe S3 · B3) =================
   Pixel-Updates laufen jetzt am Retro-PC „Consuetudo IA 13“ statt im kleinen Gerät (docs/26-story-konzept.md, §3 Kapitel 1, §4 B3):
     Programm „Updater“ auf dem PX-OS-Desktop (rotes ! wenn ein Update fällig ist). Alle Wege zum Update führen hierher:
     Symbol im Zimmer (fwLcdTap), Knopf „Update“ unter UPDATE-FUNKTIONEN im Pixel-Reiter, Shop → Gerät, Rucksack (alle über fwModal).
   Ablauf (Logik, Preise, Schonfrist bleiben in 66-pixel-update.js):
     1. Code sammeln (Quests) + leere 5¼″-Diskette kaufen – wie bisher.
     2. Brennen (updBurn): Diskette rutscht ins Laufwerk A, das Pixelmonster hüpft über die Tastatur und tippt Programmcode
        (rpcMon mit eigener Liste), Balken in 20 Stufen, Laufwerk knattert, gebrannte Diskette kommt wieder heraus → fwBurnDone.
     3. Einlegen & Installieren (updInstall): Diskette ins Laufwerk B, im Schirm öffnet sich die PIXEL-VM mit dem Installer,
        das Pixelmonster schaut nervös zu, Neustart → fwInstallDone(true).
     4. Freischalt-Szene (nur beim ersten Mal, UPD_SCENES): Update 1 → die Röhre „schläft ein“, der Schoner-Text schwebt über den
        Schirm, dann „JETZT ANSEHEN“ (startet den echten Bildschirmschoner) oder „WEITER“.
   - Überspringen: Knopf „ÜBERSPRINGEN ›“ (alle Szenen > 5 s) und Android-Zurück (appBack → updSkip). Ergebnis ist dasselbe.
   - Während einer Szene sind X/DESKTOP/AUS ausgeblendet (#rpc.updbusy), damit nichts halb gebrannt liegen bleibt.
   - Bewegung reduzieren (rpcReduced): keine Diskettenfahrt, kein Hüpfen, kein Schweben – jede Szene springt sofort ans Ende.
   - Wiedergabe (Programm „Wiedergabe“): Kapitel 0 (Intro) und Kapitel 1 (ganze Update-Szene) nur ansehen – der Spielstand bleibt
     (_upd.replay: kein fwBurnDone/fwInstallDone, kein S.ui.saverShown). Gesperrte Kapitel zeigen „???“.
   - Vorrang: läuft im Vollbild-Retro-PC (body.rpcopen → Rang „cover“), dahinter ruht alles.
   - Tests: tests/updater.test.js. Diese Datei kommt beim Verkleben vor 69-retro-pc.js: oben keine Konstanten von dort benutzen. */
const UPD_MS = { insert: 900, burn: 7200, eject: 700, install: 5200, reboot: 1400, sleep: 1700, float: 5200 };
const UPD_CODE = ['LOAD PIXEL OS', 'COPY SCHONER.SYS', 'SET CHROM 100', 'POKE 53280,0', 'CALL TEXT.DREHEN', 'WENN MÜDE, DANN SCHONER', 'GOTO 10'];
const UPD_DRV = {
  1: ['Lade SCHONER.SYS …', 'Poliere Chrom …', 'Text lernt drehen …', 'Röhre wird müde …', 'Fast fertig …'],
  0: ['Kopiere Dateien …', 'Prüfe Pixel …', 'Ordne Bits …', 'Fast fertig …']
};
const UPD_SCENES = { upd_saver: updSaverScene, upd_pxy: updPxyScene, upd_dpx: updDpxScene, upd_finale: updFinaleScene };   // Freischalt-Szenen nach der Installation (STORY_STEPS[].scene)
const UPD_FAIL_MS = { stall: 1800, horse: 1300, error: 1600, port: 1700 };   // v3.326 Kapitel 2: 99 % → Holzpferd → Fehler → Port
const UPD_BUSY = ['insert', 'burn', 'eject', 'insert2', 'install', 'reboot', 'sleep', 'float', 'stall', 'horse', 'error', 'port', 'cd', 'tray', 'scan', 'spin', 'ready', 'riddle', 'answer'];
const _upd = { phase: '', T: [], n: 0, replay: false, chain: false, show: null, after: '' };

function updBusy() { return UPD_BUSY.includes(_upd.phase); }
function updTyping() { return _upd.phase === 'burn'; }
function updT(f, ms) { _upd.T.push(setTimeout(() => { if (rpcOn() && _upd.phase) { try { f(); } catch (e) { logErr('69u:step', e); } } }, ms)); }
function updClear() { _upd.T.forEach(clearTimeout); _upd.T = []; }
const updScr = () => document.getElementById('rpcscr');
const updSegs = n => '<i></i>'.repeat(n);

/* Updater öffnen (aus fwModal): Retro-PC an, nach dem Einschalten direkt das Programm; then läuft danach (z. B. Brennen) */
function updOpen(then) {
  if (typeof introActive === 'function' && introActive()) return null;
  if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal();
  if (rpcOn() && !_rpc.exiting) {
    if (_rpc.booting || !_rpc.power) { _rpc.after = { app: 'upd', then }; if (!_rpc.power) rpcBoot(); return document.getElementById('rpc'); }
    rpcGo('upd'); if (then) then(); return document.getElementById('rpc');
  }
  _rpc.after = { app: 'upd', then }; track('upd_open'); return rpcModal();
}
/* Szene läuft: Steuerknöpfe weg, Überspringen-Knopf in die Röhre */
function updBusyUi(on) {
  const el = document.getElementById('rpc'), gl = document.getElementById('rpcglass'); if (!el) return;
  el.classList.toggle('updbusy', !!on); const old = document.getElementById('updskip');
  if (!on) { if (old) old.remove(); return; }
  if (old || !gl) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'updskip'; b.textContent = 'ÜBERSPRINGEN ›';
  b.onclick = e => { e.stopPropagation(); sfx('sel'); updSkip(); }; gl.appendChild(b);
}
/* Diskette am Gehäuse: rein ins Laufwerk (a = Brenner, b = PIXEL-VM) oder heraus */
function updDisk(slot, dir, burned) {
  const base = document.querySelector('#rpc .rpcbase'), sl = base && base.querySelectorAll('.rpcslot')[slot === 'b' ? 1 : 0]; if (!sl) return;
  let d = sl.querySelector('.upddisk'); if (!d) { d = document.createElement('i'); d.className = 'upddisk'; d.setAttribute('aria-hidden', 'true'); sl.appendChild(d); }
  d.classList.toggle('burned', !!burned); d.classList.remove('in', 'out', 'gone'); void d.offsetWidth; d.classList.add(dir);
  if (dir === 'in') rpcPlay(.6, false, 1, () => { rpcNoise(0.02, 0.45, 0.35, 400); tone(160, 0.05, 'square', 0.45, sfxGain, 0.2, -40); });   // Klack, wenn sie einrastet
  else rpcPlay(.55, false, 1, () => { tone(500, 0.03, 'square', 0, sfxGain, 0.18, 200); rpcNoise(0.03, 0, 0.2, 900); });                     // Auswurf
}
function updSlot(slot, busy) { const sl = document.querySelectorAll('#rpc .rpcslot')[slot === 'b' ? 1 : 0]; if (sl) sl.classList.toggle('busy', !!busy); }
function updDiskGone() { document.querySelectorAll('#rpc .upddisk').forEach(d => d.remove()); document.querySelectorAll('#rpc .rpcslot.busy').forEach(s => s.classList.remove('busy')); }
const updRattle = () => rpcPlay(.45, false, 1, () => { for (let i = 0; i < 6; i++) { rpcNoise(0.012, i * 0.05, 0.12, 700); if (i % 3 === 0) tone(110, 0.03, 'square', i * 0.05, sfxGain, 0.08); } });

/* ---------- Programm „Updater“ ---------- */
function updRender(scr) {
  if (updBusy()) return; scr = scr || updScr(); if (!scr) return;
  const F = fwState(), M = fwMedium(), n = F.due, total = STORY_STEPS.length, next = FW_STAGES[F.ver];
  const bar = (v, max) => { const k = Math.round(Math.min(1, v / Math.max(1, max)) * 10); return `<span class="updseg">${'<i class="on"></i>'.repeat(k)}${updSegs(10 - k)}</span>`; };
  const row = (ok, t, body) => `<div class="updrow${ok ? ' ok' : ''}"><b>${ok ? '[✓]' : '[ ]'} ${t}</b>${body}</div>`;
  const btn = (id, t, on = true, cls = '') => `<button type="button" class="updbtn ${cls}" data-upd="${id}"${on ? '' : ' disabled'}>${t}</button>`;
  let h = `<div class="updm"><span class="rhdr">PX> PIXEL-UPDATER</span><div class="updos">PIXEL OS ${fwOsTag(F.ver)} · PIXEL-VM</div>`;
  if (_upd.phase === 'done' && _upd.n) h += `<p class="updok">UPDATE ${_upd.n} INSTALLIERT · PIXEL OS ${fwOs(_upd.n)} ✓</p>${btn('exit', 'ZURÜCK ZUM PIXELMONSTER', true, 'pri')}`;
  else if (F.ver >= total) h += `<p class="updok">ALLE ${total} UPDATES INSTALLIERT.<br>PIXEL OS IST TOPAKTUELL ✓</p>`;
  else if (!n) h += `<p>KEIN UPDATE FÄLLIG.</p><p>NÄCHSTES BEI STUFE ${next} (${esc(STAGE_NAMES[next] || '')})${fwWaitDays(F.ver + 1) ? `, FRÜHESTENS IN ${fwWaitDays(F.ver + 1)} TAG${fwWaitDays(F.ver + 1) > 1 ? 'EN' : ''}` : ''}.</p><p>CODE IM VORRAT: ${F.code} ZEILEN</p><p class="updhint">Quests erledigen bringt Programmcode.</p>`;
  else {
    const need = FW_NEED[n - 1], price = FW_PRICE[n - 1];
    h += F.virusSince ? `<p class="updwarn">! VIRUS – DAS DISPLAY FLACKERT, BIS UPDATE ${n} DRAUF IST</p>` : `<p>UPDATE ${n} IST FÄLLIG. OHNE UPDATE KOMMT IN ${esc(fwFmt(fwLeft()).toUpperCase())} EIN VIRUS.${S.petPause ? ' (PAUSE: ZEIT RUHT)' : ''}</p>`;
    if (F.ready) h += row(true, 'CODE GEBRANNT', `<span>${esc(M.n.toUpperCase())} MIT UPDATE ${n} LIEGT BEREIT.</span>${btn('ins', 'EINLEGEN &amp; INSTALLIEREN', true, 'pri')}`);
    else {
      h += row(F.code >= need, `CODE ${Math.min(F.code, need)}/${need} ZEILEN`, `${bar(F.code, need)}<small class="updhint">Quests: leicht 1 · mittel 2 · schwer 3 · Gegner widerstanden 1 · Boss 5</small>`);
      h += row(F.blank, `LEERE ${esc(M.n.toUpperCase())}`, F.blank ? '<span>LIEGT BEREIT.</span>' : btn('buy', `KAUFEN · ${price} MÜNZEN`, S.coins >= price));
      h += row(false, 'BRENNEN', btn('burn', `${esc(String((S.pet && S.pet.name) || 'PIXELMONSTER').toUpperCase())} BRENNT DEN CODE`, F.code >= need && F.blank, 'pri'));
    }
  }
  if (F.ver < total && !(_upd.phase === 'done' && _upd.n)) { const st = STORY_STEPS[(n || F.ver + 1) - 1]; if (st && st.teaser) h += `<p class="updtease">&gt; UPDATE ${st.ver} SCHALTET FREI: ${esc(st.teaser)}<span class="rcur"></span></p>`; }
  scr.innerHTML = h + '</div>';
}
function updAct(a, n) {
  if (updBusy()) return; sfx('sel');
  if (a === 'buy') { fwBuy(); return updRender(); }
  if (a === 'burn') return fwBurn();
  if (a === 'ins') return fwInstall();
  if (a === 'exit') { const sh = _upd.show; _upd.show = null; _upd.phase = ''; rpcExit(); if (sh) setTimeout(sh, 520); return; }
  if (a === 'desk') { updEnd(); return rpcGo(_upd.after || 'upd'); }
  if (a === 'saver') { updEnd(); rpcExit(true); return setTimeout(() => { if (typeof saverStart === 'function') saverStart(); }, 160); }
  if (a === 'pxy') { updEnd(); rpcExit(true); return setTimeout(() => { if (typeof pxyModeSet !== 'function') return; S.ui.tab = 'pet'; pxyModeSet(true); }, 260); }   // v3.337: B5-Karte → PXY-Modus
  if (a === 'dpx') { updEnd(); rpcExit(true); return setTimeout(() => { if (typeof dpxOpen === 'function') dpxOpen(); }, 260); }   // v3.339: B10-Karte → 3DPX
  if (a === 'ausb') { updEnd(); rpcExit(true); return setTimeout(() => { if (S.dev && typeof walkDevGo === 'function') walkDevGo('ausbruch'); }, 260); }   // v3.340: Ausbruch bleibt DEV
  if (a === 'rep') return updReplay(+n);
  if (a === 'port') { updEnd(); rpcExit(true); return setTimeout(() => { if (typeof walkStart === 'function' && typeof portalOn === 'function' && portalOn()) walkStart(); }, 200); }
}
/* Szene beenden (Ende, X oder Ausschalten) */
function updEnd() {
  updClear(); if (_rpc.monTok && _upd.phase === 'burn') rpcMon(false); updBusyUi(false); updDiskGone();
  const gl = document.getElementById('rpcglass'); if (gl) gl.classList.remove('updsleep', 'updglitch'); _upd.phase = ''; _upd.chain = false;
}
function updStop() {   // rpcExit: laufende Szene sauber beenden; eine ausstehende Freischaltung (Fenster) danach zeigen
  const sh = _upd.show; _upd.show = null; if (_upd.phase) updEnd(); _upd.replay = false; if (sh) setTimeout(sh, 520);
}

/* ---------- B3 Teil 1: Brennen ---------- */
function updBurnScene() { return !!updOpen(() => updBurn(false)); }
function updBurn(replay) {
  const scr = updScr(); if (!scr) return; updClear(); const F = fwState();
  _upd.replay = !!replay; _upd.n = replay ? _upd.n : F.due; _upd.phase = 'insert'; updBusyUi(true); track('upd_burn', { n: _upd.n, replay: replay ? 1 : 0 });
  scr.innerHTML = `<div class="updm"><span class="rhdr">PX> UPDATER · BRENNEN</span><div class="updmsg"><span class="updfl" aria-hidden="true"></span><p>LEERE DISKETTE<br>→ LAUFWERK A</p></div></div>`;
  if (rpcReduced()) return updBurnEnd();
  updDisk('a', 'in', false); updT(updBurnRun, UPD_MS.insert);
}
function updBurnRun() {
  const scr = updScr(); if (!scr) return; _upd.phase = 'burn'; const n = _upd.n;
  scr.innerHTML = `<div class="rcol updburn"><div class="rtop"><span class="rhdr">PX> BRENNE UPDATE ${n} AUF LAUFWERK A</span></div><div class="rtext"><pre id="rpctxt"></pre></div><div class="updprog"><span class="updseg big" id="updbar">${updSegs(20)}</span><b id="updpct">0 %</b></div></div>`;
  _rpc.lines = ['']; rpcTextRender(); rpcKbdShow(true); updSlot('a', true);
  rpcMon(true, { list: [...UPD_CODE, `SAVE UPDATE${n}.PX`], alive: () => _upd.phase === 'burn' && _rpc.app === 'upd' });
  const bar = document.getElementById('updbar'), pct = document.getElementById('updpct');
  for (let i = 1; i <= 20; i++) updT(() => { if (bar && bar.children[i - 1]) bar.children[i - 1].className = 'on'; if (pct) pct.textContent = i * 5 + ' %'; if (i % 2 === 0) updRattle(); }, i * UPD_MS.burn / 20);
  updT(updBurnEnd, UPD_MS.burn + 300);
}
function updBurnEnd() {
  updClear(); rpcMon(false); rpcKbdShow(false); updSlot('a', false); _upd.phase = 'eject';
  if (!_upd.replay) fwBurnDone();
  const scr = updScr(); if (scr) scr.innerHTML = `<div class="updm"><span class="rhdr">PX> UPDATER · BRENNEN</span><div class="updmsg"><span class="updfl burned" aria-hidden="true"></span><p class="updok">GEBRANNT ✓<br>UPDATE ${_upd.n} AUF DISKETTE</p></div></div>`;
  sfx('quest');
  const next = () => { updDiskGone(); updBusyUi(false); _upd.phase = ''; if (_upd.chain) return updInstall(true); updRender(); };
  if (rpcReduced()) return next();
  updDisk('a', 'out', true); updT(next, UPD_MS.eject + 600);
}

/* ---------- B3 Teil 2: Einlegen & Installieren ---------- */
function updInstallScene() { return !!updOpen(() => updInstall(false)); }
function updInstall(replay) {
  const scr = updScr(); if (!scr) return; updClear(); const F = fwState();
  _upd.replay = !!replay; _upd.n = replay ? _upd.n : F.ready; _upd.phase = 'insert2'; updBusyUi(true); track('upd_install', { n: _upd.n, replay: replay ? 1 : 0 }); if (!replay && typeof sagaLog === 'function') sagaLog('upd_start', { n: _upd.n });
  scr.innerHTML = `<div class="updm"><span class="rhdr">PX> UPDATER · INSTALLIEREN</span><div class="updmsg"><span class="updfl burned" aria-hidden="true"></span><p>UPDATE ${_upd.n}<br>→ LAUFWERK B (PIXEL-VM)</p></div></div>`;
  if (rpcReduced()) return updInstallEnd();
  updDisk('b', 'in', true); updT(updInstallRun, UPD_MS.insert);
}
function updInstallRun() {
  const scr = updScr(); if (!scr) return; _upd.phase = 'install'; const n = _upd.n, os = fwOs(n), drv = UPD_DRV[n] || UPD_DRV[0];
  scr.innerHTML = `<div class="updinst"><div class="ivm pop" id="updvm"><div class="ivmbar"><i></i><span>PIXEL-VM</span><b>▢</b></div><div class="ivmscr" id="updvms"><div class="ivset"><b>PIXEL OS ${os}<br>UPDATE ${n}</b><div class="ivbar" id="updibar">${updSegs(20)}</div><div class="ivpct" id="updipct">0 %</div><div class="ivdrv" id="updidrv"></div></div></div></div><div class="updpet" aria-hidden="true">${rpcPetHtml(34)}<i class="updsweat"></i></div></div>`;
  hydrate(scr); updSlot('b', true);
  rpcPlay(.4, true, 1, () => { tone(660, 0.06, 'square', 0, sfxGain, 0.12); tone(880, 0.08, 'square', 0.07, sfxGain, 0.12); });
  const bar = document.getElementById('updibar'), pct = document.getElementById('updipct'), dv = document.getElementById('updidrv');
  const fails = !!(STORY_STEPS[n - 1] && STORY_STEPS[n - 1].fails), steps = fails ? 19 : 20;   // v3.326: Update 2 bleibt bei 99 % hängen
  for (let i = 1; i <= steps; i++) updT(() => {
    if (bar.children[i - 1]) bar.children[i - 1].className = 'on'; pct.textContent = i * 5 + ' %';
    const d = drv[Math.min(drv.length - 1, Math.floor((i - 1) / 20 * drv.length))]; if (dv.textContent !== d) { dv.textContent = d; if (typeof introKey === 'function') introKey(); }
    if (i % 3 === 0) updRattle();
  }, 400 + i * UPD_MS.install / 20);
  if (fails) return updT(updStall, 400 + UPD_MS.install * 19 / 20 + 500);
  updT(updReboot, 400 + UPD_MS.install + 300);
}
function updReboot() {
  const vs = document.getElementById('updvms'); if (!vs) return updInstallEnd(); _upd.phase = 'reboot'; updSlot('b', false);
  vs.innerHTML = '<div class="ivboot" id="updboot"></div>'; const b = vs.querySelector('#updboot'), st = STORY_STEPS[_upd.n - 1];
  const L = [`PIXEL OS ${fwOs(_upd.n)}`, `UPDATE ${_upd.n} ... OK`, st && st.unlock === 'saver' ? 'SCHONER.SYS ... NEU' : 'DATEIEN ... OK', 'BEREIT.'];
  L.forEach((l, i) => updT(() => { b.insertAdjacentText('beforeend', l + '\n'); if (typeof introKey === 'function') introKey(); }, 200 + i * UPD_MS.reboot / L.length));
  updT(updInstallEnd, 200 + UPD_MS.reboot + 300);
}
function updInstallEnd() {
  { const st = STORY_STEPS[_upd.n - 1]; if (st && st.fails) return updPortEnd(); }   // v3.326: Kapitel 2 endet immer am Port (auch Überspringen / Kurzfassung)
  updClear(); updDiskGone(); updBusyUi(false); const n = _upd.n, replay = _upd.replay;
  const step = replay ? STORY_STEPS[n - 1] : fwInstallDone(true);
  _upd.phase = 'done';
  const sc = step && UPD_SCENES[step.scene];
  if (sc && sc(replay)) return;
  if (!replay && step && step.show && typeof globalThis[step.show] === 'function') _upd.show = globalThis[step.show];   // ohne eigene Szene: Fenster nach dem Verlassen
  if (replay) { _upd.phase = ''; return rpcGo('rep'); }
  updRender();
}
function updSkip() {
  if (!updBusy()) return false; track('upd_skip', { phase: _upd.phase });
  const p = _upd.phase;
  if (p === 'insert' || p === 'burn') { updClear(); updBurnEnd(); }
  else if (p === 'eject') { updClear(); updDiskGone(); updBusyUi(false); _upd.phase = ''; if (_upd.chain) updInstall(true); else updRender(); }
  else if (p === 'insert2' || p === 'install' || p === 'reboot') updInstallEnd();
  else if (p === 'sleep' || p === 'float') updSaverEnd();
  else if (p === 'cd' || p === 'tray') updPxyEnd();
  else if (p === 'scan' || p === 'spin') updDpxEnd();
  else if (p === 'ready' || p === 'riddle' || p === 'answer') updFinaleEnd();
  else if (p === 'stall' || p === 'horse' || p === 'error' || p === 'port') updPortEnd();
  return true;
}

/* ---------- Freischalt-Szene Update 1: die Röhre schläft ein, der Schoner-Text schwebt ---------- */
function updSaverScene(replay) {
  if (!replay && S.ui && S.ui.saverShown) return false;
  const scr = updScr(), gl = document.getElementById('rpcglass'); if (!scr || !gl) return false;
  updClear(); _upd.phase = 'sleep'; updBusyUi(true); track('upd_scene', { id: 'saver', replay: replay ? 1 : 0 });
  const txt = esc((typeof saverCfg === 'function' && saverCfg().text) || 'Send Pix');
  scr.querySelectorAll('.updsv').forEach(x => x.remove());   // legt sich über den letzten Schirm (VM „BEREIT.“), der dann einschläft
  scr.insertAdjacentHTML('beforeend', `<div class="updsv"><span class="updzz" aria-hidden="true">z<small>z</small><small>z</small></span><span class="updsvt" id="updsvt">${txt}</span></div>`);
  if (rpcReduced()) { updSaverEnd(); return true; }
  gl.classList.add('updsleep'); rpcPlay(.5, true, 1, () => { tone(440, 0.35, 'triangle', 0, sfxGain, 0.12, -220); tone(330, 0.5, 'triangle', 0.35, sfxGain, 0.1, -160); });
  updT(() => { _upd.phase = 'float'; const sv = scr.querySelector('.updsv'); if (sv) sv.classList.add('float'); rpcPlay(.4, true, 1, () => [392, 523, 659].forEach((f, i) => tone(f, 0.5, 'sine', i * 0.4, sfxGain, 0.06))); }, UPD_MS.sleep);
  updT(updSaverEnd, UPD_MS.sleep + UPD_MS.float);
  scr.querySelector('.updsv').addEventListener('pointerdown', () => { if (_upd.phase === 'float') updSaverEnd(); });   // Antippen: gleich zum Ende
  return true;
}
function updSaverEnd() {
  updClear(); updBusyUi(false); _upd.phase = 'unlocked'; const replay = _upd.replay;
  if (!replay && S.ui) { S.ui.saverShown = 1; save(); }
  sfx('fanfare');
  const scr = updScr(); if (!scr) return; let sv = scr.querySelector('.updsv');
  if (!sv) { scr.innerHTML = '<div class="updsv"></div>'; sv = scr.querySelector('.updsv'); }
  sv.classList.add('float', 'end');
  const card = document.createElement('div'); card.className = 'updunl';
  card.innerHTML = `<b>✦ BILDSCHIRMSCHONER ✦</b><p>PIXEL OS 1.0 bringt einen 3D-Schoner mit: Dein Text dreht sich in Chrom über dem ganzen Handy.</p><button type="button" class="updbtn pri" data-upd="saver">JETZT ANSEHEN</button><button type="button" class="updbtn" data-upd="desk">WEITER</button>`;
  sv.appendChild(card); _upd.after = replay ? 'rep' : 'upd';
  const b = card.querySelector('[data-upd="saver"]'); try { b.focus({ preventScroll: true }); } catch (e) { logErr('69u:focus', e); }
}

/* ---------- B5 Kapitel 3 (v3.337): das Pixelmon baut ein CD-Laufwerk an den Retro-PC (PXY nutzt CDs als Reiter) ----------
   Nach der Installation von Update 3 (nur beim ersten Mal, S.saga.flags.cdScene; Wiedergabe jederzeit): Pixelmon steht am Gehäuse
   und schraubt (Funken, Klacken), ein drittes Laufwerk wächst in die Front, die Schublade fährt mit einer CD aus und wieder ein.
   ~3,8 s, ÜBERSPRINGEN wie alle Szenen. Danach Karte „PXY“ mit „PXY STARTEN“ (→ Modus, B6–B8) oder „WEITER“.
   Das Laufwerk bleibt danach immer am Gehäuse (rpcHtml, ab pxyUnlocked). */
const UPD_CD_MS = { build: 2200, tray: 1600 };
function updCdDrive() {
  let cd = document.querySelector('#rpc .rpccd'); if (cd) return cd;
  const s2 = document.querySelector('#rpc .rpcslot.s2'); if (!s2) return null;
  s2.insertAdjacentHTML('afterend', '<i class="rpccd" aria-hidden="true"><b><i></i></b></i>'); return document.querySelector('#rpc .rpccd');
}
function updPxyScene(replay) {
  const G = typeof sagaState === 'function' ? sagaState() : null;
  if (!replay && G && G.flags.cdScene) return false;
  const scr = updScr(), el = document.getElementById('rpc'); if (!scr || !el) return false;
  updClear(); _upd.phase = 'cd'; updBusyUi(true); track('upd_scene', { id: 'pxy', replay: replay ? 1 : 0 });
  const nm = esc(((S.pet && S.pet.name) || 'DEIN PIXELMON').toUpperCase());
  scr.innerHTML = `<div class="updm updcdm"><span class="rhdr">PX> HARDWARE · CD-LAUFWERK</span><p class="updcdtx">PXY BRAUCHT CDs.<br>${nm} BAUT EIN LAUFWERK AN …</p><div class="updcdbig" id="updcdbig"><div class="updcdbay"><b><i></i></b><s></s></div><div class="updcdpet">${rpcPetHtml(56)}<i class="updtool"></i><i class="updspark"></i></div></div></div>`;
  hydrate(scr);
  const cd = updCdDrive(), big = document.getElementById('updcdbig'); if (!cd || !big || rpcReduced()) { if (cd) cd.classList.remove('build', 'open'); return (updPxyEnd(), true); }
  cd.classList.remove('open'); cd.classList.add('build'); big.classList.add('build');
  const pet = big.querySelector('.updcdpet');
  for (let i = 0; i < 6; i++) updT(() => rpcPlay(.5, false, 1, () => { tone(180 + (i % 2) * 60, 0.05, 'square', 0, sfxGain, 0.14); rpcNoise(0.04, 0.4, 0.15, 2400); }), 150 + i * 330);
  updT(() => { _upd.phase = 'tray'; pet.classList.add('look'); cd.classList.remove('build'); cd.classList.add('open'); big.classList.remove('build'); big.classList.add('open');
    rpcPlay(.4, true, 1, () => { tone(520, 0.12, 'triangle', 0, sfxGain, 0.08, 160); tone(780, 0.2, 'sine', 0.25, sfxGain, 0.06); }); }, UPD_CD_MS.build);
  updT(() => { cd.classList.remove('open'); big.classList.remove('open'); }, UPD_CD_MS.build + UPD_CD_MS.tray - 500);
  updT(updPxyEnd, UPD_CD_MS.build + UPD_CD_MS.tray);
  return true;
}
function updPxyEnd() {
  updClear(); updBusyUi(false); _upd.phase = 'unlocked'; const replay = _upd.replay;
  const cd = document.querySelector('#rpc .rpccd'); if (cd) cd.classList.remove('build', 'open');
  if (!replay && typeof sagaState === 'function') { sagaState().flags.cdScene = now(); save(); }
  sfx('fanfare'); const scr = updScr(); if (!scr) return;
  const go = !replay && typeof pxyUnlocked === 'function' && pxyUnlocked();
  scr.innerHTML = `<div class="updsv end"><div class="updunl"><b>✦ PXY ✦</b><p>PIXEL OS 3.0 bringt die PXY: modernes Gerät, CDs als Reiter. Dort wird dein Pixelmon nicht krank.</p>${go ? '<button type="button" class="updbtn pri" data-upd="pxy">PXY STARTEN</button>' : ''}<button type="button" class="updbtn${go ? '' : ' pri'}" data-upd="desk">WEITER</button></div></div>`;
  _upd.after = replay ? 'rep' : 'upd';
  const b = scr.querySelector('.updbtn'); try { b.focus({ preventScroll: true }); } catch (e) { logErr('69u:focus', e); }
}

/* ---------- B10 Kapitel 4 (v3.339): Scan zu 3D – Laserraster läuft über das Pixelmon, Pixel werden zu Würfeln, dann dreht es sich ----------
   Nach der Installation von Update 4 (einmal, S.saga.flags.dpxScene; Wiedergabe jederzeit). Pixel-Ebene 96 × 96 im Schirm:
   1. Scan (2,4 s): Laserlinie von oben nach unten, darüber sind die Pixel schon kleine Würfel (Licht oben links, Schatten rechts unten).
   2. Drehung (2,8 s): die Figur wird zur Voxel-Figur (4 Würfel tief) und dreht sich einmal um sich selbst.
   Danach Karte „3DPX“ mit „3DPX ÖFFNEN“ (Viewer) oder „WEITER“. ÜBERSPRINGEN wie alle Szenen; Bewegung reduzieren: gleich die Karte. */
const UPD_DPX_MS = { scan: 2400, spin: 2800 }, UPD_DPX_N = 96;
const _updDpx = { raf: 0, px: null, t0: 0 };
function updDpxPixels() {
  const p = S.pet, n = 44; let cv = null;
  try { cv = p && !p.dead && p.stage > 0 && typeof monsterThumb === 'function' ? monsterThumb(p.line, p.stage, p.shiny, n, 'happy', p.equip, p.look) : null; } catch (e) { logErr('69u:dpxspr', e); }
  const ctx = cv && cv.getContext && cv.getContext('2d'), L = [];
  if (ctx) { try { const d = ctx.getImageData(0, 0, n, n).data; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; if (d[i + 3] > 60) L.push({ x: x - n / 2, y: y - n / 2, r: d[i], g: d[i + 1], b: d[i + 2] }); } } catch (e) { logErr('69u:dpxpx', e); } }
  if (!L.length) for (let y = -8; y < 8; y++) for (let x = -8; x < 8; x++) if (x * x + y * y < 56) L.push({ x, y, r: 155, g: 107, b: 255 });
  return L;
}
const updShade = (q, k) => `rgb(${Math.min(255, q.r * k) | 0},${Math.min(255, q.g * k) | 0},${Math.min(255, q.b * k) | 0})`;
function updDpxDraw(c, t) {
  const N = UPD_DPX_N, cx = N / 2 - 1, cy = N / 2 - 2, P = _updDpx.px || [];
  c.fillStyle = '#020803'; c.fillRect(0, 0, N, N);
  c.fillStyle = 'rgba(63,220,106,.14)'; for (let i = 0; i < N; i += 8) { c.fillRect(i, 0, 1, N); c.fillRect(0, i, N, 1); }   // Scanner-Raster
  if (t < UPD_DPX_MS.scan) {
    const ly = -24 + (t / UPD_DPX_MS.scan) * 52;   // Laser in Figur-Koordinaten (Pixel des Sprites)
    for (const q of P) { const X = Math.round(cx + q.x * 2), Y = Math.round(cy + q.y * 2);
      if (q.y < ly) { c.fillStyle = updShade(q, 1); c.fillRect(X, Y, 2, 2); c.fillStyle = updShade(q, 1.3); c.fillRect(X, Y, 1, 1); c.fillStyle = updShade(q, .5); c.fillRect(X + 1, Y + 1, 1, 1); }   // Würfel: Licht oben links, Schatten unten rechts
      else { c.fillStyle = updShade(q, 1); c.fillRect(X, Y, 2, 2); } }
    const Y = Math.round(cy + ly * 2); c.fillStyle = 'rgba(255,60,60,.35)'; c.fillRect(0, Y - 2, N, 5); c.fillStyle = '#ff5a5a'; c.fillRect(0, Y, N, 1); c.fillStyle = '#fff'; c.fillRect(Math.round((t / 90) % N), Y, 3, 1);
    return;
  }
  const a = ((t - UPD_DPX_MS.scan) / UPD_DPX_MS.spin) * Math.PI * 2, co = Math.cos(a), si = Math.sin(a), V = [];
  for (const q of P) for (let z = -2; z < 2; z++) V.push({ X: (q.x * co - (z + .5) * si) * 2, D: q.x * si + (z + .5) * co, y: q.y * 2, q, z });
  V.sort((u, v) => v.D - u.D);
  const w = Math.max(1, Math.ceil(Math.abs(co) * 2.2));
  for (const v of V) { const X = Math.round(cx + v.X), Yy = Math.round(cy + v.y), side = Math.abs(co) < .45; c.fillStyle = updShade(v.q, side ? .62 : (co > 0 ? 1.05 : .8) - (v.z === -2 || v.z === 1 ? .12 : 0)); c.fillRect(X, Yy, w, 2); }
  c.fillStyle = 'rgba(63,220,106,.5)'; const sh = Math.round(30 * (.6 + .4 * Math.abs(co))); c.fillRect(Math.round(cx - sh), Math.round(cy + 44), sh * 2, 1);   // Boden-Schatten
}
function updDpxScene(replay) {
  const G = typeof sagaState === 'function' ? sagaState() : null;
  if (!replay && G && G.flags.dpxScene) return false;
  const scr = updScr(); if (!scr) return false;
  updClear(); _upd.phase = 'scan'; updBusyUi(true); track('upd_scene', { id: 'dpx', replay: replay ? 1 : 0 });
  const nm = esc(((S.pet && S.pet.name) || 'DEIN PIXELMON').toUpperCase());
  scr.innerHTML = `<div class="updm updcdm"><span class="rhdr">PX> SCANNER · 3D</span><p class="updcdtx" id="upddpxt">SCANNE ${nm} …</p><div class="upddpx"><canvas width="${UPD_DPX_N}" height="${UPD_DPX_N}" id="upddpxcv" aria-hidden="true"></canvas></div></div>`;
  const cv = document.getElementById('upddpxcv'), c = cv && cv.getContext && cv.getContext('2d');
  if (!c || rpcReduced()) return (updDpxEnd(), true);
  c.imageSmoothingEnabled = false; _updDpx.px = updDpxPixels(); _updDpx.t0 = performance.now();
  rpcPlay(.4, true, 1, () => tone(220, UPD_DPX_MS.scan / 1000, 'sine', 0, sfxGain, 0.05, 440));
  const step = now2 => { if (!cv.isConnected || !['scan', 'spin'].includes(_upd.phase)) return; const t = now2 - _updDpx.t0; updDpxDraw(c, Math.min(t, UPD_DPX_MS.scan + UPD_DPX_MS.spin)); _updDpx.raf = requestAnimationFrame(step); };
  _updDpx.raf = requestAnimationFrame(step);
  updT(() => { _upd.phase = 'spin'; const tx = document.getElementById('upddpxt'); if (tx) tx.textContent = 'PIXEL → WÜRFEL … 3D!'; rpcPlay(.4, true, 1, () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', i * 0.1, sfxGain, 0.06))); }, UPD_DPX_MS.scan);
  updT(updDpxEnd, UPD_DPX_MS.scan + UPD_DPX_MS.spin + 200);
  return true;
}
function updDpxEnd() {
  updClear(); cancelAnimationFrame(_updDpx.raf); _updDpx.raf = 0; _updDpx.px = null; updBusyUi(false); _upd.phase = 'unlocked'; const replay = _upd.replay;
  if (!replay && typeof sagaState === 'function') { const G = sagaState(); if (!G.flags.dpxScene && typeof sagaLog === 'function') sagaLog('dpx'); G.flags.dpxScene = now(); save(); }
  sfx('fanfare'); const scr = updScr(); if (!scr) return;
  const go = !replay && typeof storyUnlocked === 'function' && storyUnlocked('dpx');
  scr.innerHTML = `<div class="updsv end"><div class="updunl"><b>✦ 3DPX ✦</b><p>PIXEL OS 4.0 bringt 3DPX: Dein Pixelmon und alle Linien als 3D-Figuren zum Drehen.</p>${go ? '<button type="button" class="updbtn pri" data-upd="dpx">3DPX ÖFFNEN</button>' : ''}<button type="button" class="updbtn${go ? '' : ' pri'}" data-upd="desk">WEITER</button></div></div>`;
  _upd.after = replay ? 'rep' : 'upd';
  const b = scr.querySelector('.updbtn'); try { b.focus({ preventScroll: true }); } catch (e) { logErr('69u:focus', e); }
}

/* ---------- Kapitel 5 „Der Port öffnet sich“ (v3.340, S7): Finale-Szene nach Update 5 ----------
   PIXEL OS 5.0 meldet „ALLE SYSTEME BEREIT“, das Holzpferd trabt herein und stellt freundlich ein Rätsel, verrät die Antwort,
   trabt wieder hinaus; hinter dem Pixelmon leuchtet der Port, Pixel steigen auf (Vorgeschmack, kein Ausbruch).
   ~6,6 s, ÜBERSPRINGEN; Bewegung reduzieren: gleich die Karte. Einmal (S.saga.flags.finaleScene), Logbuch „finale“.
   Der Ausbruch selbst bleibt Entwicklermodus: nur mit S.dev zeigt die Karte „AUSBRUCH (DEV)“ (walkDevGo('ausbruch')). */
const UPD_FIN_MS = { ready: 1100, riddle: 3200, answer: 2300 };
const UPD_RIDDLE = { q: 'RÄTSEL! ES HAT EINEN PORT, ABER KEINEN HAFEN. ES PASST IN DEINE TASCHE – UND EIN GANZES ZUHAUSE PASST HINEIN. WAS IST ES?', a: '… DEIN HANDY! DA WOHNT IHR. BIS BALD, ADMIN.' };
function updFinaleScene(replay) {
  const G = typeof sagaState === 'function' ? sagaState() : null;
  if (!replay && G && G.flags.finaleScene) return false;
  const scr = updScr(); if (!scr) return false;
  updClear(); _upd.phase = 'ready'; updBusyUi(true); track('upd_scene', { id: 'finale', replay: replay ? 1 : 0 });
  scr.innerHTML = `<div class="updm updfin"><span class="rhdr">PX> PIXEL OS 5.0</span><p class="updcdtx">ALLE SYSTEME BEREIT.</p><div class="updfinst"><div class="updport fin" aria-hidden="true"><canvas width="32" height="32"></canvas></div><div class="updfinpet" aria-hidden="true">${rpcPetHtml(56)}</div><img class="updfinh" alt="" src="${typeof trojanIcon === 'function' ? trojanIcon(4) : ''}"><div class="updfinsay" id="updfinsay" role="status"></div><i class="updfinpx" aria-hidden="true"></i></div></div>`;
  hydrate(scr);
  if (rpcReduced()) return (updFinaleEnd(), true);
  rpcPlay(.4, true, 1, () => [523, 659, 784].forEach((f, i) => tone(f, 0.2, 'sine', i * 0.15, sfxGain, 0.06)));
  const st = scr.querySelector('.updfinst'), say = document.getElementById('updfinsay');
  updT(() => { _upd.phase = 'riddle'; st.classList.add('horse'); say.textContent = 'HOLZPFERD.EXE: ' + UPD_RIDDLE.q; say.classList.add('on');
    rpcPlay(.5, false, 1, () => [392, 523, 659].forEach((f, i) => tone(f, 0.06, 'square', i * 0.08, sfxGain, 0.1))); }, UPD_FIN_MS.ready);
  updT(() => { _upd.phase = 'answer'; say.textContent = 'HOLZPFERD.EXE: ' + UPD_RIDDLE.a; st.classList.add('away', 'glow');
    updPortAnim(st.querySelector('.updport canvas'), UPD_FIN_MS.answer);
    rpcPlay(.5, true, 1, () => [330, 440, 554, 659, 880].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.12, sfxGain, 0.08))); }, UPD_FIN_MS.ready + UPD_FIN_MS.riddle);
  updT(updFinaleEnd, UPD_FIN_MS.ready + UPD_FIN_MS.riddle + UPD_FIN_MS.answer);
  return true;
}
function updFinaleEnd() {
  updClear(); updBusyUi(false); _upd.phase = 'unlocked'; const replay = _upd.replay;
  if (!replay && typeof sagaState === 'function') { const G = sagaState(); if (!G.flags.finaleScene && typeof sagaLog === 'function') sagaLog('finale'); G.flags.finaleScene = now(); save(); }
  sfx('fanfare'); const scr = updScr(); if (!scr) return;
  const dev = !!S.dev && typeof walkDevGo === 'function';
  scr.innerHTML = `<div class="updsv end"><div class="updunl"><b>✦ PIXEL OS 5.0 ✦</b><p>Kapitel 5 geschafft: Schoner, Port, PXY und 3DPX laufen. Der Port leuchtet weiter … was wohl dahinter wartet?</p><button type="button" class="updbtn pri" data-upd="desk">WEITER</button>${dev ? '<button type="button" class="updbtn" data-upd="ausb">AUSBRUCH (DEV)</button>' : ''}</div></div>`;
  _upd.after = replay ? 'rep' : 'upd';
  const b = scr.querySelector('.updbtn'); try { b.focus({ preventScroll: true }); } catch (e) { logErr('69u:focus', e); }
}

/* ---------- B4 Kapitel 2 „Das Update, das keins war“ (v3.326): 99 % → Holzpferd springt heraus → Fehler → Magischer Port ---------- */
function updStall() {
  const vs = document.getElementById('updvms'), gl = document.getElementById('rpcglass'); if (!vs) return updPortEnd(); _upd.phase = 'stall';
  const pct = document.getElementById('updipct'), dv = document.getElementById('updidrv'), bar = document.getElementById('updibar');
  if (pct) pct.textContent = '99 %'; if (dv) { dv.innerHTML = 'UNBEKANNTES PAKET:<br>HOLZPFERD.EXE'; dv.classList.add('updred'); }
  if (bar && bar.children[19]) bar.children[19].className = 'tw';   // letzter Block zuckt
  if (gl) gl.classList.add('updglitch'); const pet = document.querySelector('#rpc .updpet'); if (pet) pet.classList.add('scared');
  rpcPlay(.55, false, 1, () => { for (let i = 0; i < 10; i++) { rpcNoise(0.02, i * 0.09, 0.16, 500 + (i % 3) * 400); if (i % 2) tone(90 + i * 7, 0.05, 'square', i * 0.09, sfxGain, 0.1); } });
  updT(updHorse, UPD_FAIL_MS.stall);
}
function updHorse() {   // Holzpferd springt aus Laufwerk B in die VM und verschwindet im System
  _upd.phase = 'horse'; const el = document.getElementById('rpc'), sl = document.querySelectorAll('#rpc .rpcslot')[1], vm = document.getElementById('updvm');
  document.querySelectorAll('#rpc .upddisk').forEach(d => { d.classList.remove('in'); void d.offsetWidth; d.classList.add('out'); });   // Diskette springt auf
  if (el && sl && vm) {
    const er = el.getBoundingClientRect(), a = sl.getBoundingClientRect(), b = vm.getBoundingClientRect(), h = document.createElement('img');
    h.className = 'updhorse'; h.alt = ''; h.src = trojanIcon(4); h.style.left = (a.left - er.left + 4) + 'px'; h.style.top = (a.top - er.top - 40) + 'px';
    h.style.setProperty('--hx', Math.round(b.left + b.width / 2 - a.left - 32) + 'px'); h.style.setProperty('--hy', Math.round(b.top + b.height / 2 - a.top + 20) + 'px');
    el.appendChild(h); setTimeout(() => h.remove(), UPD_FAIL_MS.horse + 80);
  }
  rpcPlay(.6, false, 1, () => { [392, 523, 659, 523, 784].forEach((f, i) => tone(f, 0.07, 'square', i * 0.08, sfxGain, 0.12)); rpcNoise(0.08, 0.5, 0.2, 1200); });   // frecher Sprung (Wiehern in Pixeltönen)
  updT(updError, UPD_FAIL_MS.horse);
}
function updError() {
  _upd.phase = 'error'; const vs = document.getElementById('updvms'), gl = document.getElementById('rpcglass'); if (gl) gl.classList.remove('updglitch');
  updDiskGone();
  if (!_upd.replay) { fwInstallDone(true); if (S.ui) S.ui.portalShown = 1; save(); }   // Update zählt als erledigt (ver 2), Port + Trojaner (sagaOnInstall)
  if (vs) vs.innerHTML = `<div class="iverr"><b>FEHLER 0x02</b><p>UPDATE ${_upd.n} WURDE NICHT INSTALLIERT.</p><p>UNBEKANNTES PAKET IM SYSTEM.</p></div>`;
  rpcPlay(.5, false, 1, () => { tone(220, 0.18, 'square', 0, sfxGain, 0.14); tone(165, 0.3, 'square', 0.2, sfxGain, 0.14); });
  updT(updPort, UPD_FAIL_MS.error);
}
function updPort() {   // Port öffnet sich im Schirm (gleicher Wirbel wie im Zimmer, walkPortalDraw)
  _upd.phase = 'port'; const scr = updScr(); if (!scr) return; const vm = document.getElementById('updvm'); if (vm) vm.remove();
  const pet = document.querySelector('#rpc .updpet'); if (pet) { pet.classList.remove('scared'); pet.classList.add('curious'); }
  const box = document.createElement('div'); box.className = 'updport'; box.innerHTML = '<canvas width="32" height="32" aria-hidden="true"></canvas>'; scr.appendChild(box);
  updPortAnim(box.firstChild, UPD_FAIL_MS.port);
  rpcPlay(.5, true, 1, () => [330, 440, 554, 659, 880].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.12, sfxGain, 0.08)));
  updT(updPortEnd, UPD_FAIL_MS.port);
}
function updPortAnim(cv, ms) {
  const c = cv && cv.getContext && cv.getContext('2d'); if (!c || typeof walkPortalDraw !== 'function') return; const t0 = performance.now();
  const loop = () => { if (!cv.isConnected) return; c.imageSmoothingEnabled = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 32, 32); c.translate(-(PORTAL_POS.cx - 16), -(PORTAL_POS.cy - 16));
    try { const t = (performance.now() - t0) / 1000; walkPortalDraw(c, rpcReduced() ? 1 : clamp(t * 1000 / Math.max(1, ms * .8), 0, 1), t); } catch (e) { logErr('69u:port', e); return; } if (!rpcReduced()) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
function updPortEnd() {
  updClear(); updBusyUi(false); updDiskGone(); const gl = document.getElementById('rpcglass'); if (gl) gl.classList.remove('updglitch');
  if (!_upd.replay && fwState().ready) { fwInstallDone(true); if (S.ui) S.ui.portalShown = 1; save(); }   // beim Überspringen vor dem Fehler
  _upd.phase = 'unlocked'; const scr = updScr(); if (!scr) return; sfx('fanfare');
  scr.querySelectorAll('#updvm, .updunl, .updm').forEach(x => x.remove());
  let box = scr.querySelector('.updport'); if (!box) { box = document.createElement('div'); box.className = 'updport'; box.innerHTML = '<canvas width="32" height="32" aria-hidden="true"></canvas>'; scr.appendChild(box); updPortAnim(box.firstChild, 1); }
  box.classList.add('end'); const pet = document.querySelector('#rpc .updpet'); if (pet) { pet.classList.remove('scared'); pet.classList.add('curious'); }
  const card = document.createElement('div'); card.className = 'updunl port';
  card.innerHTML = `<b>✦ MAGISCHER PORT ✦</b><p>Update ${_upd.n} ist schiefgegangen: Ein frecher Trojaner ist eingezogen. Er hat einen Port nach draußen geöffnet – und der bleibt offen.</p><small>PIXEL OS ${fwOs(_upd.n)} · BESCHÄDIGT</small><button type="button" class="updbtn pri" data-upd="port">PORT AUSPROBIEREN</button><button type="button" class="updbtn" data-upd="desk">WEITER</button>`;
  scr.appendChild(card); _upd.after = _upd.replay ? 'rep' : 'upd';
  try { card.querySelector('[data-upd="port"]').focus({ preventScroll: true }); } catch (e) { logErr('69u:focus2', e); }
}

/* ---------- Programm „Wiedergabe“: Story-Szenen nochmal ansehen (Spielstand bleibt) ---------- */
const REP_CHAPTERS = [{ n: 0, t: 'DAS LEERE GERÄT', ok: () => true }, ...STORY_STEPS.map(s => ({ n: s.ver, t: s.name.toUpperCase(), ok: () => !!(S.dev || (S.fw && S.fw.ver >= s.ver)), scene: s.scene }))];
function repHasScene(c) { const st = STORY_STEPS[c.n - 1]; return c.n === 0 || !!UPD_SCENES[c.scene] || !!(st && st.fails); }
function repRender(scr) {
  scr = scr || updScr(); if (!scr) return;
  const L = REP_CHAPTERS.map(c => { const open = c.ok(), has = repHasScene(c);
    if (!open) return `<div class="reprow off">KAPITEL ${c.n} · ???</div>`;
    return has ? `<button type="button" class="reprow" data-upd="rep" data-n="${c.n}">▶ KAPITEL ${c.n} · ${esc(c.t)}</button>` : `<div class="reprow off">KAPITEL ${c.n} · ${esc(c.t)} <small>(SZENE FOLGT)</small></div>`; }).join('');
  scr.innerHTML = `<div class="updm"><span class="rhdr">PX> WIEDERGABE</span><p class="updhint">Szenen nochmal ansehen – dein Spielstand bleibt, wie er ist.</p>${L}</div>`;
}
function updReplay(n) {
  if (n === 0) { rpcExit(true); if (typeof introStart === 'function') introStart({ replay: true }); return; }
  const c = REP_CHAPTERS.find(x => x.n === n); if (!c || !c.ok() || !repHasScene(c)) return;
  _upd.n = n; _upd.chain = true; _rpc.app = 'upd'; rpcBar(); updBurn(true);
}

/* DEV-Pult (Retro-PC): Szenen einzeln als Wiedergabe */
function updDev(a) {
  const go = f => { if (!rpcOn()) { _rpc.after = { app: 'upd', then: f }; rpcModal(); } else { rpcSkipBoot(); rpcGo('upd'); f(); } };
  if (a === 'updburn') go(() => { _upd.n = Math.max(1, fwState().due || 1); updBurn(true); });
  else if (a === 'updins') go(() => { _upd.n = Math.max(1, fwState().due || fwState().ver || 1); updInstall(true); });
  else if (a === 'updsaver') go(() => { _upd.n = 1; _upd.replay = true; updSaverScene(true); });
  else if (a === 'updtrojan') go(() => { _upd.n = 2; _upd.replay = true; updInstall(true); });
  else if (a === 'updpxy') go(() => { _upd.n = 3; _upd.replay = true; updPxyScene(true); });   // v3.337 B5
  else if (a === 'upddpx') go(() => { _upd.n = 4; _upd.replay = true; updDpxScene(true); });   // v3.339 B10
  else if (a === 'updfinale') go(() => { _upd.n = 5; _upd.replay = true; updFinaleScene(true); });   // v3.340 Finale
  else if (a === 'updopen') updOpen();
  return true;
}
