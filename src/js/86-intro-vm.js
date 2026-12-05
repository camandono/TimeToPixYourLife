/* ================= INTRO „DAS LEERE GERÄT“ (v3.324, Story-Etappe S2 · Kapitel 0) =================
   Der allererste Start öffnet nicht das Spiel, sondern den Retro-PC „Consuetudo IA 13“ (docs/26-story-konzept.md, §3 Kapitel 0):
     1. Einschalten: weißer Punkt, BIOS-Zeilen (rpcBoot aus 69-retro-pc.js, Modus _rpc.intro).
     2. Konsole C:\PX>: „Keine VM gefunden“ – der PC legt selbst die PIXEL-VM an (Befehle werden Zeichen für Zeichen getippt).
     3. Im Röhrenschirm öffnet sich das Fenster PIXEL-VM: Pixel OS 0.9 wird installiert (Balken in Pixel-Stufen, Treiber-Sprüche), Neustart.
     4. „Pixel OS wurde installiert – JETZT STARTEN“: echter DOM-Knopf, pulsiert; die Konsole schweigt.
     5. B2: Die Kamera zoomt in den Röhrenschirm (ganzes #rpc skaliert um die Bildschirmmitte), Phosphor-Blitz, dann das bestehende
        Onboarding (welcome → obWelcome …).
   - Überspringen: Knopf „ÜBERSPRINGEN“ (Schritte 1–3 dauern zusammen ~12 s) springt direkt zu Schritt 4. Den Start drückt man immer selbst.
   - Bewegung reduzieren (rpcReduced): kein Punkt, keine Tipp-Animation, alle Zeilen sofort, Balken voll, kein Zoom – kurzes Ausblenden.
   - Android-Zurück ist gesperrt (appBack fragt introActive()), das X/AUS/DESKTOP des Retro-PCs ist ausgeblendet.
   - Vorrang: Das Intro liegt als Vollbild über der App (body.rpcopen → Rang „cover“), dahinter läuft nichts.
   - Bestehende Spielstände sehen es nie (S.saga.introDone, Migration v8). introStart({replay: true}) spielt es nur ab (DEV, später
     Wiedergabe am Retro-PC, S3) und ändert nichts am Spielstand.
   - Tests: tests/intro.test.js. Die übrigen Tests starten ohne Intro (window.PIXEL_NO_INTRO, gesetzt in tests/helpers/app.js). */
const INTRO_CMD = [
  ['C:\\PX> ', 'VM LIST'], ['', 'KEINE VIRTUELLE MASCHINE GEFUNDEN.'], ['', ''],
  ['C:\\PX> ', 'VM NEU PIXEL-VM'], ['', 'LEGE PIXEL-VM AN ........ OK'], ['', 'RAM 640K · 1 PIXEL-HERZ · 0 VIREN'], ['', ''],
  ['C:\\PX> ', 'VM START PIXEL-VM']
];
const INTRO_DRV = ['Treiber für Kuscheln …', 'Lade HUNGER.SYS …', 'Kalibriere Glücksgefühle …', 'Entpacke 16 Farben …', 'Installiere Schlafmodus …', 'Poliere Pixel …', 'Suche ein Ei … gefunden!'];
const INTRO_BOOT = ['PIXEL OS 0.9', 'STARTE LEBENSFUNKTIONEN ... OK', 'HERZSCHLAG ... OK', 'BEREIT.'];
const INTRO_MS = { char: 34, line: 240, cmdPause: 340, bar: 3600, reboot: 1200, zoom: 1150, flash: 160, reveal: 420 };
const _intro = { on: false, replay: false, phase: '', T: [], pct: 0 };

function introActive() { return !!_intro.on; }
function introNeeded() {
  if (typeof window !== 'undefined' && window.PIXEL_NO_INTRO) return false;
  return !!(S && !S.onboard && !S.pet && !(S.saga && S.saga.introDone));
}
/* v3.344 (Andi): beim allerersten Start flimmerte kurz der Pixel-Reiter durch, bevor der Retro-PC aufging. bootCore setzt darum
   body.introwait (App unsichtbar, dunkel), bis das Intro abhebt (introGo) oder endet. Sicherheitsnetz: nach 8 s ohne Retro-PC wieder sichtbar. */
function introWait(on) {
  if (typeof document === 'undefined' || !document.body) return; document.body.classList.toggle('introwait', !!on);
  if (on) setTimeout(() => { if (!document.getElementById('rpc') && !_intro.on) document.body.classList.remove('introwait'); }, 8000);
}
function introT(f, ms) { _intro.T.push(setTimeout(() => { if (_intro.on) { try { f(); } catch (e) { logErr('86i:step', e); } } }, ms)); }
function introClear() { _intro.T.forEach(clearTimeout); _intro.T = []; }
function introKey() { if (!rpcQuiet() && typeof RPC_KEYSETS !== 'undefined') RPC_KEYSETS[rpcKeysetId()].play('key', 1 + Math.floor(Math.random() * 3)); }

/* Start: Retro-PC im Intro-Modus öffnen (ohne X/AUS/DESKTOP), BIOS läuft wie immer, danach introRun */
function introStart(opts = {}) {
  if (_intro.on) return; _intro.on = true; _intro.replay = !!opts.replay; _intro.phase = 'bios'; _intro.pct = 0;
  if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal();
  _rpc.intro = true; _rpc.phos = 'g';
  const el = rpcModal(); el.classList.add('intro');
  const sk = document.createElement('button'); sk.type = 'button'; sk.id = 'introskip'; sk.textContent = 'ÜBERSPRINGEN ›'; sk.onclick = e => { e.stopPropagation(); sfx('sel'); introSkip(); };
  el.querySelector('#rpcglass').appendChild(sk);
  track('intro_start', { replay: _intro.replay ? 1 : 0 });
}
/* nach dem BIOS (rpcBootDone): Konsole → VM → Installation → Neustart → Fertig-Fenster */
function introRun() {
  const scr = document.getElementById('rpcscr'); if (!scr || !_intro.on) return; introClear(); _intro.phase = 'console';
  scr.innerHTML = `<div class="icon" id="introcon"><span class="rhdr">PX-OS 1.0 · CONSUETUDO IA 13</span>\n\n</div>`;
  const con = scr.querySelector('#introcon');
  if (rpcReduced()) { con.insertAdjacentText('beforeend', INTRO_CMD.map(c => c[0] + c[1]).join('\n')); return introVm(true); }
  let t = 200;
  INTRO_CMD.forEach(([pre, txt]) => {
    if (pre) { // Befehl: Prompt erscheint, dann wird getippt
      introT(() => con.insertAdjacentText('beforeend', pre), t); t += INTRO_MS.cmdPause;
      [...txt].forEach(ch => { introT(() => { con.insertAdjacentText('beforeend', ch); introKey(); }, t); t += INTRO_MS.char; });
      introT(() => { con.insertAdjacentText('beforeend', '\n'); if (!rpcQuiet() && typeof RPC_KEYSETS !== 'undefined') RPC_KEYSETS[rpcKeysetId()].play('enter', 3); }, t); t += INTRO_MS.cmdPause;
    } else { introT(() => con.insertAdjacentText('beforeend', txt + '\n'), t); t += INTRO_MS.line; }
  });
  introT(() => introVm(false), t + 300);
}
/* VM-Fenster mit Installer. done = sofort fertig (Bewegung reduzieren / Überspringen) */
function introVm(done) {
  const scr = document.getElementById('rpcscr'); if (!scr || !_intro.on) return; introClear(); _intro.phase = 'install';
  let vm = scr.querySelector('#introvm');
  if (!vm) { vm = document.createElement('div'); vm.id = 'introvm'; vm.className = 'ivm' + (done ? '' : ' pop');
    vm.innerHTML = `<div class="ivmbar"><i></i><span>PIXEL-VM</span><b>▢</b></div><div class="ivmscr" id="introvms"></div>`; scr.appendChild(vm); }
  const vs = vm.querySelector('#introvms');
  if (done) return introReady();
  vs.innerHTML = `<div class="ivset"><b>PIXEL OS 0.9<br>SETUP</b><div class="ivbar" id="introbar">${'<i></i>'.repeat(20)}</div><div class="ivpct" id="intropct">0 %</div><div class="ivdrv" id="introdrv"></div></div>`;
  rpcPlay(.4, true, 1, () => { tone(660, 0.06, 'square', 0, sfxGain, 0.12); tone(880, 0.08, 'square', 0.07, sfxGain, 0.12); });
  const steps = 20, bar = vs.querySelector('#introbar'), pct = vs.querySelector('#intropct'), drv = vs.querySelector('#introdrv');
  for (let i = 1; i <= steps; i++) introT(() => {   // Balken in 20 festen Stufen (Pixel-Raster, kein weiches Gleiten)
    _intro.pct = i * 5; if (bar.children[i - 1]) bar.children[i - 1].className = 'on'; pct.textContent = _intro.pct + ' %';
    const d = INTRO_DRV[Math.min(INTRO_DRV.length - 1, Math.floor((i - 1) / steps * INTRO_DRV.length))]; if (drv.textContent !== d) { drv.textContent = d; introKey(); }
    if (!rpcQuiet() && i % 4 === 0) rpcNoise(0.03, 0, 0.05, 1800);   // Laufwerk knattert leise
  }, 500 + i * INTRO_MS.bar / steps);
  introT(introReboot, 500 + INTRO_MS.bar + 500);
}
function introReboot() {
  const vs = document.getElementById('introvms'); if (!vs) return; introClear(); _intro.phase = 'reboot';
  vs.innerHTML = '<div class="ivboot" id="introboot"></div>'; const b = vs.querySelector('#introboot');
  INTRO_BOOT.forEach((l, i) => introT(() => { b.insertAdjacentText('beforeend', l + '\n'); introKey(); }, 220 + i * INTRO_MS.reboot / INTRO_BOOT.length));
  introT(introReady, 220 + INTRO_MS.reboot + 300);
}
/* Schritt 4: Fertig-Fenster mit „JETZT STARTEN“ (pulsiert, Konsole schweigt) */
function introReady() {
  const vs = document.getElementById('introvms'); if (!vs || !_intro.on) return; introClear(); _intro.phase = 'ready'; _intro.pct = 100;
  const sk = document.getElementById('introskip'); if (sk) sk.remove();
  vs.innerHTML = `<div class="ivok"><canvas class="ivegg" width="40" height="40" data-spr="egg" data-c="#f6f1ff|#ffcf3f|#c9b8e8" aria-hidden="true"></canvas><div class="ivok1">PIXEL OS</div><p>Pixel OS wurde installiert.</p><button type="button" id="introgo" class="ivgo">JETZT STARTEN</button></div>`;
  const go = vs.querySelector('#introgo'); go.onclick = () => { try { audio(); } catch (e) { logErr('86i:audio', e); } introGo(); };   // Knopf zuerst – er muss immer gehen
  try { hydrate(vs); go.focus({ preventScroll: true }); } catch (e) { logErr('86i:ready', e); }
  rpcPlay(.6, false, 1, () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', i * 0.1, sfxGain, 0.1)));
}
function introSkip() { if (!_intro.on || _intro.phase === 'ready' || _intro.phase === 'zoom') return; if (_rpc.booting) { _rpc.booting = false; (_rpc.bootT || []).forEach(clearTimeout); _rpc.bootT = []; const gl = document.getElementById('rpcglass'); if (gl) gl.classList.add('on'); }
  track('intro_skip', { phase: _intro.phase }); const scr = document.getElementById('rpcscr'); if (scr && !scr.querySelector('#introcon')) scr.innerHTML = `<div class="icon" id="introcon"><span class="rhdr">PX-OS 1.0 · CONSUETUDO IA 13</span>\n\n${esc(INTRO_CMD.map(c => c[0] + c[1]).join('\n'))}</div>`; introVm(true); }
/* B2: Zoom in den Röhrenschirm, Phosphor-Blitz, dann ins Spiel */
function introGo() {
  if (!_intro.on || _intro.phase === 'zoom') return; _intro.phase = 'zoom'; introClear(); introWait(false);
  const el = document.getElementById('rpc'), gl = document.getElementById('rpcglass'); if (!el || !gl) return introFinish();
  sfx('sel'); rpcPlay(.5, false, 1, () => { tone(180, 0.5, 'sawtooth', 0, sfxGain, 0.05, 900); rpcNoise(0.25, 0.25, 0.08, 3000); });
  if (rpcReduced()) { el.classList.add('ifade'); return introT(introFinish, 260); }   // kurze Fassung: nur ausblenden
  const r = gl.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const s = Math.max(vw / Math.max(1, r.width), vh / Math.max(1, r.height)) * 1.35;   // der Schirm füllt am Ende das ganze Handy
  el.style.transformOrigin = `${cx}px ${cy}px`; el.style.setProperty('--izs', s.toFixed(3)); el.style.setProperty('--izx', ((vw / 2 - cx)).toFixed(1) + 'px'); el.style.setProperty('--izy', ((vh / 2 - cy)).toFixed(1) + 'px');
  el.classList.add('izoom');
  /* Phosphor-Blitz als eigene Schicht über allem (nicht im skalierten #rpc): blendet auf, darunter wird der Retro-PC entfernt,
     dann blendet die Schicht ab und gibt das Spiel frei – kein Überblenden von Text über die App */
  introT(() => { const f = document.createElement('div'); f.id = 'introflash'; document.body.appendChild(f); requestAnimationFrame(() => f.classList.add('on')); }, INTRO_MS.zoom - 90);
  introT(() => { introFinish(); const f = document.getElementById('introflash'); if (f) { f.classList.add('off'); setTimeout(() => f.remove(), INTRO_MS.reveal + 60); } }, INTRO_MS.zoom + INTRO_MS.flash);
}
function introFinish() {
  const replay = _intro.replay; introClear(); introWait(false); _intro.on = false; _intro.phase = ''; _rpc.intro = false;
  const el = document.getElementById('rpc'); if (el) { el.classList.remove('intro'); }
  if (typeof rpcExit === 'function') rpcExit(true);
  if (replay) return;
  const G = sagaState(); G.introDone = true; G.chapter = Math.max(G.chapter || 0, 0); sagaLog('intro'); track('intro_done'); save();
  if (typeof welcome === 'function') setTimeout(welcome, 120);   // weiter mit dem bestehenden Onboarding (Willkommen → Ei …)
}
