/* ================= PXY-KONSOLE (v3.296, Wunsch von Andi) =================
   Vorbereitung für ein späteres Update: Auf der PXY laufen später Jump-and-Run- und Kart-Spiele mit eigener, größerer Grafik.
   Heute gibt es die Konsole selbst – Gehäuse, Tasten, Display mit Platzhalter-Bild und Glas, das beim Neigen das Licht spiegelt.
   - Knopf „PXY“ im Bereich UPDATE-FUNKTIONEN neben dem Schoner (updFnList in 43-view-pet.js). Immer sichtbar (pxyUnlocked).
   - Eigene Vollbild-Ansicht (#pxy am <body>, wie Schoner/Retro-PC) – Ei und Konsole auf dem Pixel-Reiter bleiben unberührt.
     body.pxyopen → screenCovered() (39-vorrang.js): hinter der PXY läuft nichts. Schließen: HOME, Zurück-Taste (appBack), Esc.
   - Querformat: In der Handy-App wird die Drehung beim Öffnen auf Querformat gesperrt (pxyLock), beim Schließen gilt wieder die
     eigene Einstellung (applyOrient). Klappt das Sperren nicht (Browser), dreht sich das Gehäuse im Hochformat um 90° (_pxy.rot).
   - DISPLAY: feste Zeichenfläche 480 × 272 (Breitbild 30:17) – nie aus der Bildschirmgröße (Regel wie Arena, docs/02).
     Spiele zeichnen entweder direkt in 480 × 272 (feine Grafik, Hintergründe) oder in die Pixel-Ebene 240 × 136, die pxyPresent()
     ganzzahlig 2× hochzieht. pxyFit() wählt die Gehäusegröße so, dass das Display eine ganze Zahl Gerätepixel je Pixel bekommt.
   - TASTEN: EIN Eingabe-Modell für Touch, Tastatur und Bluetooth-Gamepad (pxyKey/pxyDown/pxyAxis/pxyOnInput). Belegung PXY_KEYS,
     Doku: docs/21-pxy-konsole.md. Steuerkreuz mit Diagonalen (pxyDpadDir), Analog-Nub (pxyNubAxis).
   - SPIELE: pxyRegisterGame(id, {name, start, frame, key, stop}) und pxyRun(id). Ohne Spiel steht das Platzhalter-Bild „PXY“ da –
     dann läuft KEINE Schleife (Akku).
   - GLAS: Lichtreflex folgt der Neigung (deviceorientation), geglättet, schwach (PXY_CFG.glareMin/Max), nur per transform/opacity.
     Sensor nur, solange die PXY offen und sichtbar ist. Bei „Animationen entfernen“ (pfxReduced) oder Schalter aus
     (S.settings.pxyGlare === false, Einstellungen → Gerät) steht der Reflex still. */
const PXY_CFG = {
  lcdW: 480, lcdH: 272,          // Display-Zeichenfläche (fest)
  gameW: 240, gameH: 136,        // Pixel-Ebene für Spiele (2× auf das Display)
  baseW: 700, baseH: 304,        // Gehäuse in Entwurfs-Einheiten (CSS-px bei Maßstab 1)
  lcdCss: 384,                   // Display-Breite im Entwurf (Höhe = 384 · 272/480)
  tilt: 22,                      // Grad Neigung für vollen Reflex-Ausschlag
  smooth: .14,                   // Glättung je Bild (0..1, kleiner = träger)
  recenter: .004,                // Ruhelage wandert langsam mit (man hält das Handy anders → Reflex beruhigt sich)
  eps: .002,                     // darunter wird nicht mehr nachgezeichnet
  glareMin: .05, glareMax: .16,  // Deckkraft des Reflexes (dezent)
  shiftX: 26, shiftY: 18,        // Weg des Reflexes in % der Displaygröße
  nubR: 30, dead: .16            // Analog-Nub: Weg in Entwurfs-px, Totzone
};
/* Tasten: id → [Beschriftung, Bedeutung für Spiele] – die Belegung gilt für alle späteren PXY-Spiele (docs/21-pxy-konsole.md) */
const PXY_KEYS = {
  up: ['▲', 'Hoch · Springen'], down: ['▼', 'Runter · Ducken'], left: ['◀', 'Links'], right: ['▶', 'Rechts'],
  cross: ['✕', 'Springen / Bestätigen / Gas'], circle: ['○', 'Zurück / Abbrechen / Bremse'], square: ['□', 'Angriff / Item benutzen'], triangle: ['△', 'Menü / Item wechseln'],
  l: ['L', 'Links wechseln / Drift'], r: ['R', 'Rechts wechseln / Drift'],
  select: ['SELECT', 'Ansicht / Karte'], start: ['START', 'Pause'], home: ['HOME', 'PXY schließen']
};
/* Standard-Gamepad (Gamepad-API, „standard mapping“): Knopf-Nummer → Taste */
const PXY_PAD = { 0: 'cross', 1: 'circle', 2: 'square', 3: 'triangle', 4: 'l', 5: 'r', 6: 'l', 7: 'r', 8: 'select', 9: 'start', 12: 'up', 13: 'down', 14: 'left', 15: 'right', 16: 'home' };
/* Tastatur (Bluetooth-Tastatur, Entwicklung am PC) */
const PXY_KBD = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right',
  k: 'cross', Enter: 'cross', l: 'circle', j: 'square', i: 'triangle', q: 'l', e: 'r', Shift: 'select', ' ': 'start', Escape: 'home' };
const PXY_GAMES = {};
const _pxy = { down: new Set(), ax: 0, ay: 0, pax: 0, pay: 0, subs: [], game: null, gameId: '', loop: 0, last: 0, rot: false, k: 1,
  tilt: { x: 0, y: 0, tx: 0, ty: 0, bx: null, by: null, raf: 0 }, gp: { raf: 0, prev: {} }, off: [], off2: null };

function pxyUnlocked() { return typeof storyUnlocked === 'function' && storyUnlocked('pxy'); }   // v3.323: Update 3 (Story-Tabelle, 66-saga.js); wer die PXY schon kannte, behält sie
function pxyActive() { return typeof document !== 'undefined' && !!document.getElementById('pxy'); }
function pxyGlareOn() { const s = (typeof S !== 'undefined' && S && S.settings) || {}; return s.pxyGlare !== false && !(typeof pfxReduced === 'function' && pfxReduced()); }

/* ---------- reine Rechenbausteine (getestet ohne Browser, tests/pxy-konsole.test.js) ---------- */
const pxyClamp = (v, a, b) => v < a ? a : v > b ? b : v;
/* Steuerkreuz: Abstand vom Mittelpunkt → gedrückte Richtungen (Diagonale in einem 45°-Fenster, wie ein echtes Kreuz) */
function pxyDpadDir(dx, dy, dead = 6) {
  if (Math.hypot(dx, dy) < dead) return [];
  const a = Math.atan2(dy, dx) * 180 / Math.PI, out = [], near = (c) => Math.abs(((a - c + 540) % 360) - 180) <= 67.5;
  if (near(0)) out.push('right'); if (near(180)) out.push('left'); if (near(90)) out.push('down'); if (near(-90)) out.push('up');
  return out;
}
/* Analog-Nub: Weg in px → Achsen −1..1 (mit Totzone, auf den Kreis begrenzt) */
function pxyNubAxis(dx, dy, r = PXY_CFG.nubR, dead = PXY_CFG.dead) {
  const m = Math.hypot(dx, dy) / r; if (!(m >= dead)) return { x: 0, y: 0 };
  const k = (Math.min(1, m) - dead) / (1 - dead), a = Math.atan2(dy, dx);
  return { x: +(Math.cos(a) * k).toFixed(3), y: +(Math.sin(a) * k).toFixed(3) };
}
/* Neigung (deviceorientation beta/gamma) je nach Bildschirm-Drehung auf Bildschirm-Achsen umrechnen; rot = Gehäuse per CSS gedreht */
function pxyTiltMap(beta, gamma, angle = 0, rot = false) {
  const b = +beta || 0, g = +gamma || 0, a = ((Math.round((+angle || 0) / 90) * 90) % 360 + 360) % 360;
  let x = g, y = b;
  if (a === 90) { x = b; y = -g; } else if (a === 180) { x = -g; y = -b; } else if (a === 270) { x = -b; y = g; }
  return rot ? { x: y, y: -x } : { x, y };
}
/* Glättung: ein Schritt Richtung Ziel */
function pxyLowPass(cur, target, k = PXY_CFG.smooth) { return cur + (target - cur) * k; }
/* Reflex aus der relativen Neigung (−1..1): Verschiebung in % und Deckkraft */
function pxyGlareCss(x, y) {
  const cx = pxyClamp(x, -1, 1), cy = pxyClamp(y, -1, 1), m = Math.min(1, Math.hypot(cx, cy));
  return { tx: +(cx * PXY_CFG.shiftX).toFixed(2), ty: +(cy * PXY_CFG.shiftY).toFixed(2), op: +(PXY_CFG.glareMin + (PXY_CFG.glareMax - PXY_CFG.glareMin) * m).toFixed(3) };
}
/* Gehäuse-Maßstab: passt in (w, h); Display bekommt eine ganze Zahl Gerätepixel je Pixel der Pixel-Ebene (240 breit) */
function pxyScale(w, h, dpr = 1) {
  const C = PXY_CFG, k0 = Math.min(w / C.baseW, h / C.baseH) * .96; if (!(k0 > 0)) return { k: 1, n: 0 };
  const dev = C.lcdCss * k0 * dpr, n = Math.floor(dev / C.gameW);
  if (n < 1) return { k: +k0.toFixed(4), n: 0 };
  return { k: +(n * C.gameW / dpr / C.lcdCss).toFixed(4), n };
}

/* ---------- Eingabe-Modell ---------- */
function pxyDown(k) { return _pxy.down.has(k); }
function pxyAxis() {   // Nub/Gamepad-Stick, sonst Steuerkreuz
  let x = _pxy.ax || _pxy.pax, y = _pxy.ay || _pxy.pay;
  if (!x && !y) { x = (pxyDown('right') ? 1 : 0) - (pxyDown('left') ? 1 : 0); y = (pxyDown('down') ? 1 : 0) - (pxyDown('up') ? 1 : 0); }
  return { x, y };
}
function pxyOnInput(fn) { _pxy.subs.push(fn); return () => { _pxy.subs = _pxy.subs.filter(f => f !== fn); }; }
function pxyClick(k, down) {
  if (!down) return;
  try {
    const s = S.settings || {};
    if (s.keyClick !== false && s.sound && !s.mute && !(typeof soundQuiet === 'function' && soundQuiet()) && typeof audio === 'function' && audio()) tone(k === 'home' ? 900 : 1700, .018, 'square', 0, sfxGain, .05);
    if (s.vib && navigator.vibrate) navigator.vibrate(6);
  } catch (e) { logErr('pxy:click', e); }
}
function pxyKey(k, down, src = 'touch') {
  if (!PXY_KEYS[k]) return;
  if (down === _pxy.down.has(k)) return;
  if (down) _pxy.down.add(k); else _pxy.down.delete(k);
  if (typeof document !== 'undefined' && document.querySelectorAll) document.querySelectorAll(`#pxy [data-k="${k}"], #pxy [data-kv="${k}"]`).forEach(b => b.classList.toggle('dn', down));   // v3.299: Schultern = Optik (data-kv) + Tastfläche
  if (src !== 'pad') pxyClick(k, down);
  if (['up', 'down', 'left', 'right'].includes(k)) pxyDpadTilt();
  for (const f of _pxy.subs.slice()) { try { f(k, down, src); } catch (e) { logErr('pxy:sub', e); } }
  const G = _pxy.game; if (G && G.key) { try { G.key(k, down, pxyApi()); } catch (e) { logErr('pxy:gkey', e); } }
  if (k === 'home' && !down) { if (G) pxyStopGame(); else pxyClose(); }   // v3.299: HOME im Spiel = zurück zum Startbildschirm
  else if (!G && typeof pxyHomeKey === 'function') pxyHomeKey(k, down);    // v3.299: ohne Spiel bedienen die Tasten den Startbildschirm
  else if (k === 'start' && down && !G) pxyWallpaper(true);
}
/* Steuerkreuz ist EIN Teil und kippt leicht in die gedrückte Richtung (wie ein echtes Kreuz auf seiner Wippe) */
function pxyDpadTilt() {
  const w = typeof document !== 'undefined' && document.querySelector('#pxy .pdw'); if (!w) return;
  const rx = (pxyDown('up') ? 9 : 0) - (pxyDown('down') ? 9 : 0), ry = (pxyDown('right') ? 9 : 0) - (pxyDown('left') ? 9 : 0);
  w.style.transform = rx || ry ? `perspective(220px) rotateX(${rx}deg) rotateY(${ry}deg)` : '';
}
function pxyReleaseAll() { [..._pxy.down].forEach(k => pxyKey(k, false, 'reset')); _pxy.ax = _pxy.ay = _pxy.pax = _pxy.pay = 0; }

/* ---------- Display ---------- */
function pxyCtx() { const c = document.getElementById('pxycv'); return c ? c.getContext('2d') : null; }
let _pxyLow = null;
function pxyGameCtx() {   // Pixel-Ebene 240 × 136
  if (!_pxyLow) { _pxyLow = document.createElement('canvas'); _pxyLow.width = PXY_CFG.gameW; _pxyLow.height = PXY_CFG.gameH; }
  const c = _pxyLow.getContext('2d'); c.imageSmoothingEnabled = false; return c;
}
function pxyPresent() { const c = pxyCtx(); if (!c || !_pxyLow) return; c.imageSmoothingEnabled = false; c.drawImage(_pxyLow, 0, 0, PXY_CFG.lcdW, PXY_CFG.lcdH); }
function pxyApi() {   /* v3.299: einmal je Spiel gebaut; Zusatz-Teile (mount, petFace, rivals, store, reward …) aus 67-pxy-spiele.js */
  if (_pxy.api && _pxy.api.id === _pxy.gameId) return _pxy.api;
  const A = { W: PXY_CFG.lcdW, H: PXY_CFG.lcdH, gameW: PXY_CFG.gameW, gameH: PXY_CFG.gameH, get ctx() { return pxyCtx(); }, get low() { return pxyGameCtx(); }, present: pxyPresent, down: pxyDown, axis: pxyAxis, onInput: pxyOnInput };
  if (typeof pxyApiExtra === 'function') Object.assign(A, pxyApiExtra(_pxy.gameId));
  A.id = _pxy.gameId; _pxy.api = A; return A;
}
/* Platzhalter-Hintergrund: ruhiger Farbverlauf mit Lichtbändern und „PXY“ – wird nur einmal gezeichnet (keine Schleife) */
function pxyWallpaperBg(c) {   // v3.299: Hintergrund allein (auch für den Startbildschirm)
  const W = PXY_CFG.lcdW, H = PXY_CFG.lcdH; c.imageSmoothingEnabled = true;
  const g = c.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, '#0a1238'); g.addColorStop(.55, '#1f3f9e'); g.addColorStop(1, '#4f8fe8');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const wave = (y0, amp, len, ph, a, w) => { c.beginPath(); for (let x = -10; x <= W + 10; x += 6) { const y = y0 + Math.sin(x / len + ph) * amp + Math.sin(x / (len * .43) + ph * 1.7) * amp * .3; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = w; c.stroke(); };
  for (let i = 0; i < 7; i++) wave(150 + i * 5, 26 - i, 70 + i * 6, i * .35, .05 + (i === 3 ? .12 : 0), i === 3 ? 2 : 1.2);
  const r = c.createRadialGradient(W * .78, H * .12, 4, W * .78, H * .12, 180); r.addColorStop(0, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
}
function pxyWallpaper(flash) {
  const c = pxyCtx(); if (!c) return; const W = PXY_CFG.lcdW, H = PXY_CFG.lcdH; pxyWallpaperBg(c);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '48px "Press Start 2P", monospace'; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText('PXY', W / 2 + 3, H / 2 - 14 + 4);
  c.fillStyle = flash ? '#ffffff' : '#eef4ff'; c.shadowColor = flash ? 'rgba(160,210,255,.95)' : 'rgba(120,180,255,.6)'; c.shadowBlur = flash ? 22 : 10; c.fillText('PXY', W / 2, H / 2 - 14); c.shadowBlur = 0;
  c.font = '9px "Press Start 2P", monospace'; c.fillStyle = 'rgba(230,240,255,.85)'; c.fillText('PIXEL YOU · SPIELE FOLGEN', W / 2, H / 2 + 30);
  if (flash) setTimeout(() => { if (pxyActive() && !_pxy.game) pxyIdle(); }, 260);
}
/* Leerlauf-Bild: Startbildschirm mit den Spielen (67-pxy-spiele.js), sonst das Platzhalter-Bild */
function pxyIdle() { if (typeof pxyHomeDraw === 'function') pxyHomeDraw(); else pxyWallpaper(false); }

/* ---------- Spiele (Schnittstelle für später, z. B. Kart) ---------- */
function pxyRegisterGame(id, def) { if (!id || !def || typeof def.frame !== 'function') return false; PXY_GAMES[id] = def; return true; }
function pxyLoop(t) {
  if (!_pxy.game || !pxyActive()) { _pxy.loop = 0; return; }
  const dt = Math.min(.05, Math.max(0, (t - (_pxy.last || t)) / 1000)); _pxy.last = t;
  if (!document.hidden) { try { _pxy.game.frame(dt, pxyApi()); } catch (e) { logErr('pxy:frame', e); return pxyStopGame(); } }
  _pxy.loop = requestAnimationFrame(pxyLoop);
}
function pxyRun(id) {
  const G = PXY_GAMES[id]; if (!G || !pxyActive()) return false; pxyStopGame();
  _pxy.game = G; _pxy.gameId = id; _pxy.last = 0;
  { const e = document.getElementById('pxy'), m = typeof PXY_GAME_LIST !== 'undefined' && PXY_GAME_LIST.find(g => g.id === id); if (e) e.classList.toggle('stick', !!(m && m.stick)); }   // v3.304: Vollbild-Analogstick statt Steuerkreuz (Spiel-Eintrag stick: true)
  try { if (G.start) G.start(pxyApi()); } catch (e) { logErr('pxy:start', e); _pxy.game = null; return false; }
  _pxy.loop = requestAnimationFrame(pxyLoop); return true;
}
function pxyStopGame() {
  if (_pxy.loop) cancelAnimationFrame(_pxy.loop); _pxy.loop = 0;
  const G = _pxy.game; _pxy.game = null; _pxy.gameId = '';
  { const e = document.getElementById('pxy'); if (e && e.classList.contains('stick')) { e.classList.remove('stick'); ['up', 'down', 'left', 'right'].forEach(k => pxyKey(k, false)); _pxy.ax = _pxy.ay = 0; e.querySelectorAll('.pxystk').forEach(n => { n.style.transform = ''; }); } }
  if (G && G.stop) { try { G.stop(pxyApi()); } catch (e) { logErr('pxy:stop', e); } }
  if (typeof pxyUnmountAll === 'function') pxyUnmountAll(); _pxy.api = null;
  if (pxyActive()) pxyIdle();
}

/* ---------- Glas: Reflex folgt der Neigung ---------- */
function pxyGlareApply(x, y) {
  const el = document.querySelector('#pxy .pxyglare'); if (!el) return; const g = pxyGlareCss(x, y);
  el.style.transform = `translate3d(${g.tx}%,${g.ty}%,0)`; el.style.opacity = g.op;
}
function pxyTiltStep() {
  const T = _pxy.tilt; T.raf = 0;
  T.x = pxyLowPass(T.x, T.tx); T.y = pxyLowPass(T.y, T.ty); pxyGlareApply(T.x, T.y);
  if (Math.abs(T.tx - T.x) > PXY_CFG.eps || Math.abs(T.ty - T.y) > PXY_CFG.eps) T.raf = requestAnimationFrame(pxyTiltStep);
}
function pxyOnOrient(e) {
  if (e.beta == null || e.gamma == null) return;
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0, m = pxyTiltMap(e.beta, e.gamma, ang, _pxy.rot), T = _pxy.tilt;
  if (T.bx == null) { T.bx = m.x; T.by = m.y; }
  T.bx = pxyLowPass(T.bx, m.x, PXY_CFG.recenter); T.by = pxyLowPass(T.by, m.y, PXY_CFG.recenter);
  T.tx = pxyClamp((m.x - T.bx) / PXY_CFG.tilt, -1, 1); T.ty = pxyClamp((m.y - T.by) / PXY_CFG.tilt, -1, 1);
  if (!T.raf && (Math.abs(T.tx - T.x) > PXY_CFG.eps || Math.abs(T.ty - T.y) > PXY_CFG.eps)) T.raf = requestAnimationFrame(pxyTiltStep);
}
function pxyTiltStart() {
  const el = document.getElementById('pxy'); if (!el) return; pxyTiltStop();
  const on = pxyGlareOn() && typeof window.DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function';
  el.classList.toggle('still', !on); pxyGlareApply(0, 0); if (!on || document.hidden) return;
  window.addEventListener('deviceorientation', pxyOnOrient);
}
function pxyTiltStop() {
  const T = _pxy.tilt; window.removeEventListener('deviceorientation', pxyOnOrient);
  if (T.raf) cancelAnimationFrame(T.raf); T.raf = 0; T.bx = T.by = null; T.x = T.y = T.tx = T.ty = 0;
}

/* ---------- Bluetooth-Gamepad (nur abfragen, solange eines verbunden ist) ---------- */
function pxyGpPoll() {
  const G = _pxy.gp; G.raf = 0; if (!pxyActive()) return;
  const pads = (navigator.getGamepads && [...navigator.getGamepads()].filter(Boolean)) || []; if (!pads.length) { pxyKeyPadReset(); return; }
  const p = pads[0], now2 = {};
  for (const n in PXY_PAD) { const b = p.buttons[n]; if (b && b.pressed) now2[PXY_PAD[n]] = true; }
  for (const k of Object.keys(PXY_KEYS)) { const d = !!now2[k]; if (d !== !!G.prev[k]) pxyKey(k, d, 'pad'); }
  G.prev = now2;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0; _pxy.pax = Math.abs(ax) > PXY_CFG.dead ? ax : 0; _pxy.pay = Math.abs(ay) > PXY_CFG.dead ? ay : 0;
  G.raf = requestAnimationFrame(pxyGpPoll);
}
function pxyKeyPadReset() { const G = _pxy.gp; Object.keys(G.prev).forEach(k => pxyKey(k, false, 'pad')); G.prev = {}; _pxy.pax = _pxy.pay = 0; }
function pxyGpStart() { const G = _pxy.gp; if (G.raf || !navigator.getGamepads) return; const any = [...navigator.getGamepads()].some(Boolean); if (any) G.raf = requestAnimationFrame(pxyGpPoll); }
function pxyGpStop() { const G = _pxy.gp; if (G.raf) cancelAnimationFrame(G.raf); G.raf = 0; G.prev = {}; }

/* ---------- Gehäuse ---------- */
function pxyHtml() {
  const B = (k, cls, inner = '') => `<button type="button" class="${cls}" data-k="${k}" aria-label="${esc(PXY_KEYS[k][0])} – ${esc(PXY_KEYS[k][1])}">${inner}</button>`;
  const C = PXY_CFG, lh = Math.round(C.lcdCss * C.lcdH / C.lcdW);
  return `<div class="pxydev" style="width:${C.baseW}px;height:${C.baseH}px">
    <i class="pxysh l" data-kv="l" aria-hidden="true"><span>L</span></i><i class="pxysh r" data-kv="r" aria-hidden="true"><span>R</span></i>
    <div class="pxyshell">
      <i class="pxygrip l"></i><i class="pxygrip r"></i>
      <div class="pxyleft">
        <div class="pxydpad" data-dpad="1" role="group" aria-label="Steuerkreuz"><div class="pdw"><i class="pdx"></i>${['up', 'right', 'down', 'left'].map(k => `<i class="pd ${k}" data-k="${k}" aria-hidden="true">${PXY_KEYS[k][0]}</i>`).join('')}<i class="pdc"></i></div></div>
        <div class="pxynub" data-nub="1" role="group" aria-label="Analog-Nub"><i class="pxynubk"></i></div>
        <i class="pxyspk l"></i>
      </div>
      <div class="pxymid">
        <div class="pxybezel"><div class="pxyscr" style="width:${C.lcdCss}px;height:${lh}px"><canvas id="pxycv" width="${C.lcdW}" height="${C.lcdH}" aria-label="PXY-Display"></canvas><i class="pxygloss"></i><i class="pxyglare"></i></div></div>
        <div class="pxyrow">${B('home', 'pxysys home', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9.5 10 3.5l7 6M5 8.5V16h3.6v-4.2h2.8V16H15V8.5"/></svg>')}<span class="pxylogo">PXY</span>${B('select', 'pxysys', '<span>SELECT</span>')}${B('start', 'pxysys', '<span>START</span>')}</div>
      </div>
      <div class="pxyright">
        <div class="pxyface">${B('triangle', 'pf tri', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5 17 16H3z"/></svg>')}${B('circle', 'pf cir', '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.2"/></svg>')}${B('cross', 'pf crs', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5 15.5 15.5M15.5 4.5 4.5 15.5"/></svg>')}${B('square', 'pf sqr', '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.2" y="4.2" width="11.6" height="11.6"/></svg>')}</div>
        <i class="pxyled" title="Strom"></i><i class="pxyspk r"></i>
      </div>
    </div>
    ${B('l', 'pxyshhit l')}${B('r', 'pxyshhit r')}
    <div class="pxyov">${[['up', '▲'], ['left', '◀'], ['right', '▶'], ['down', '▼'], ['cross', '✕'], ['square', '□'], ['triangle', '△'], ['select', 'SELECT'], ['start', 'START']].map(([k, t]) => B(k, 'pxyob ' + k, esc(t))).join('')}<div class="pxyob pxyst" data-k="stick" role="group" aria-label="Analog-Stick"><i class="pxystk"></i></div></div>
  </div>
  <button type="button" class="pxyfs" data-fs="1" aria-label="Vollbild" aria-pressed="false" title="Vollbild"><svg class="fsin" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5"/></svg><svg class="fsout" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 3v4.5H3M17 7.5h-4.5V3M12.5 17v-4.5H17M3 12.5h4.5V17"/></svg></button><button type="button" class="pxyfs mv" data-mv="1" aria-label="Tasten verschieben" aria-pressed="false" title="Tasten verschieben"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5v15M2.5 10h15M10 2.5 7.5 5M10 2.5 12.5 5M10 17.5 7.5 15M10 17.5 12.5 15M2.5 10 5 7.5M2.5 10 5 12.5M17.5 10 15 7.5M17.5 10 15 12.5"/></svg></button><button type="button" class="pxyfs rs" data-rs="1" aria-label="Tasten zurücksetzen" title="Tasten zurücksetzen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10a6 6 0 1 0 2-4.5M4 3.5v3h3"/></svg></button>
  <div class="pxyedp" role="group" aria-label="Tasten anpassen"><span class="pxyedt" data-edt>ALLE</span><label>Größe<input type="range" min="60" max="180" step="5" value="100" data-sz aria-label="Größe der Taste"></label><label>Sichtbar<input type="range" min="30" max="100" step="5" value="100" data-op aria-label="Sichtbarkeit der Tasten"></label><button type="button" class="pxyedall" data-all="1">ALLE</button></div>`;
}
/* v3.300: Vollbild-Tasten verschieb- und skalierbar – je Taste { x, y (Mitte als Bruchteil 0..1 des Displays), s (Größe 0,6..1,8) }, dazu S.pxy.padOp (Sichtbarkeit 0,3..1);
   gespeichert in S.pxy (wird bei Bedarf angelegt, kein Schema-Sprung, wie S.pxy.games) */
function pxyPadClamp(fx, fy) { const c = v => Math.min(.96, Math.max(.04, +v || 0)); return [+c(fx).toFixed(4), +c(fy).toFixed(4)]; }
function pxyPadScale(v) { return +Math.min(1.8, Math.max(.6, +v || 1)).toFixed(2); }
function pxyPadOpacity(v) { return +Math.min(1, Math.max(.3, +v || 1)).toFixed(2); }
function pxyPadPlace(b, fx, fy) { b.style.left = (fx * 100).toFixed(2) + '%'; b.style.top = (fy * 100).toFixed(2) + '%'; b.style.right = 'auto'; b.style.bottom = 'auto'; b.style.transform = 'translate(-50%,-50%)'; }
function pxyPadGet(k) { const p = typeof S !== 'undefined' && S && S.pxy && S.pxy.pad; return (p && p[k] && typeof p[k] === 'object') ? p[k] : {}; }
function pxyPadSet(k, patch) {
  try { if (typeof pxyState !== 'function') return; const st = pxyState(); st.pad = st.pad && typeof st.pad === 'object' ? st.pad : {}; st.pad[k] = Object.assign({}, st.pad[k], patch); if (typeof save === 'function') save(); } catch (e) { logErr('pxy:padsave', e); }
}
function pxyPadApply(el) {
  el.querySelectorAll('.pxyob').forEach(b => {
    const e = pxyPadGet(b.dataset.k);
    if (e.x != null && e.y != null) { const q = pxyPadClamp(e.x, e.y); pxyPadPlace(b, q[0], q[1]); }
    if (e.s != null) b.style.scale = String(pxyPadScale(e.s));
  });
  const ov = el.querySelector('.pxyov'), op = typeof S !== 'undefined' && S && S.pxy && S.pxy.padOp; if (ov) ov.style.opacity = op ? String(pxyPadOpacity(op)) : '';
}
function pxyPadReset(el) {
  el.querySelectorAll('.pxyob').forEach(b => { b.style.left = b.style.top = b.style.right = b.style.bottom = b.style.transform = b.style.scale = ''; });
  const ov = el.querySelector('.pxyov'); if (ov) ov.style.opacity = '';
  try { if (typeof pxyState === 'function') { const st = pxyState(); delete st.pad; delete st.padOp; if (typeof save === 'function') save(); } } catch (e) { logErr('pxy:padreset', e); }
  pxyPadSel(el, '');
}
/* Auswahl im Bearbeiten-Modus: Größe gilt für die gewählte Taste, ohne Auswahl für alle */
function pxyPadSel(el, k) {
  el._pxySel = k || ''; el.querySelectorAll('.pxyob').forEach(b => b.classList.toggle('sel', !!k && b.dataset.k === k));
  const lab = el.querySelector('[data-edt]'), sz = el.querySelector('[data-sz]'), op = el.querySelector('[data-op]');
  if (lab) lab.textContent = k ? (PXY_KEYS[k] ? PXY_KEYS[k][0] : 'STICK') : 'ALLE';
  if (sz) sz.value = String(Math.round((k ? pxyPadScale(pxyPadGet(k).s) : pxyPadScale(pxyPadGet('cross').s)) * 100));
  if (op) op.value = String(Math.round(pxyPadOpacity(typeof S !== 'undefined' && S && S.pxy && S.pxy.padOp) * 100));
}
function pxyEdit(on) {
  const el = document.getElementById('pxy'); if (!el) return; if (on === undefined) on = !el.classList.contains('edit');
  el.classList.toggle('edit', !!on); const b = el.querySelector('[data-mv]'); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false'); pxyReleaseAll(); pxyPadSel(el, '');
}
/* v3.300: Vollbild – nur das Display füllt den Bildschirm, Pixel der Pixel-Ebene ganzzahlig (sonst so groß wie möglich) */
function pxyScaleFull(w, h, dpr = 1) {
  const C = PXY_CFG, lh = Math.round(C.lcdCss * C.lcdH / C.lcdW); if (!(w > 0 && h > 0)) return { k: 1, n: 0 };
  const n = Math.floor(Math.min(w * dpr / C.gameW, h * dpr / C.gameH));
  if (n < 1) return { k: +Math.min(w / C.lcdCss, h / lh).toFixed(4), n: 0 };
  return { k: +(n * C.gameW / dpr / C.lcdCss).toFixed(4), n };
}
/* v3.306: Wechsel Vollbild ↔ Normal ohne Flackern: Gehäuse kurz unsichtbar (#pxy.swap), bis die Fenstergröße sich beruhigt hat, dann einmal sauber neu anpassen */
function pxySwap() {
  const el = document.getElementById('pxy'); if (!el) return; el.classList.add('swap'); clearTimeout(_pxy.swapT);
  _pxy.swapT = setTimeout(() => { const e2 = document.getElementById('pxy'); if (!e2) return; pxyFit(); requestAnimationFrame(() => requestAnimationFrame(() => { const e3 = document.getElementById('pxy'); if (e3) e3.classList.remove('swap'); })); }, 220);
}
function pxyFull(on) {
  const el = document.getElementById('pxy'); if (!el) return;
  if (on === undefined) on = !el.classList.contains('full');
  el.classList.toggle('full', !!on); if (!on) el.classList.remove('edit');
  const b = el.querySelector('[data-fs]'); if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Vollbild beenden' : 'Vollbild'); b.title = on ? 'Vollbild beenden' : 'Vollbild'; }
  pxyReleaseAll(); pxySwap(); pxyFit();
  try {   // Browser/PC: zusätzlich echtes Vollbild (in der App sind die Android-Leisten schon aus)
    if (on && !document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(e => logErr('pxy:fs', e));
    else if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(e => logErr('pxy:fs', e));
  } catch (e) { logErr('pxy:fs', e); }
}
/* Größe/Drehung: im Hochformat ohne Querformat-Sperre wird das Gehäuse gedreht; Display ganzzahlig (pxyScale) */
function pxyFit() {
  const el = document.getElementById('pxy'); if (!el) return; const d = el.querySelector('.pxydev'); if (!d) return;
  const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight; _pxy.rot = h > w * 1.05;
  const dpr = window.devicePixelRatio || 1;
  const sc = el.classList.contains('full') ? pxyScaleFull(_pxy.rot ? h : w, _pxy.rot ? w : h, dpr) : pxyScale(_pxy.rot ? h : w, _pxy.rot ? w : h, dpr); _pxy.k = sc.k;
  d.style.transform = `translate(-50%,-50%)${_pxy.rot ? ' rotate(90deg)' : ''} scale(${sc.k})`; el.classList.toggle('rot', _pxy.rot);
}
/* Bildschirm-Weg (Finger) → Weg im Gehäuse (gedreht und skaliert) */
function pxyLocal(dx, dy) { const k = _pxy.k || 1; return _pxy.rot ? { x: dy / k, y: -dx / k } : { x: dx / k, y: dy / k }; }
function pxyBind(el) {
  // v3.301: Finger-Anzeige – jede erkannte Berührung bekommt einen Leuchtring, oben zählen Punkte die Finger (man sieht, wie viele gleichzeitig ankommen)
  { const fd = new Map(), fg = document.createElement('div'); fg.className = 'pxyfg'; el.appendChild(fg);
    const cnt = () => { fg.textContent = '●'.repeat(fd.size); };
    const mv = e => { const d = fd.get(e.pointerId); if (d) { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; } };
    const rm = e => { const d = fd.get(e.pointerId); if (d) { d.remove(); fd.delete(e.pointerId); cnt(); } };
    el.addEventListener('pointerdown', e => { const d = document.createElement('i'); d.className = 'pxyfd'; el.appendChild(d); fd.set(e.pointerId, d); mv(e); cnt(); }, true);
    el.addEventListener('pointermove', mv, true); ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, rm, true)); }
  const fs = el.querySelector('[data-fs]');   // v3.300: Vollbild-Knopf oben links
  const mv = el.querySelector('[data-mv]'), rs = el.querySelector('[data-rs]'), ov = el.querySelector('.pxyov');
  [mv, rs].forEach(x => { if (x) ['pointerdown', 'pointerup'].forEach(n => x.addEventListener(n, e => e.stopPropagation())); });
  if (mv) mv.addEventListener('click', e => { e.preventDefault(); pxyEdit(); });
  if (rs) rs.addEventListener('click', e => { e.preventDefault(); pxyPadReset(el); });
  const sz = el.querySelector('[data-sz]'), op = el.querySelector('[data-op]'), all = el.querySelector('[data-all]');
  [sz, op, all].forEach(x => { if (x) ['pointerdown', 'pointerup'].forEach(n => x.addEventListener(n, e => e.stopPropagation())); });
  if (sz) sz.addEventListener('input', () => {
    const v = pxyPadScale(+sz.value / 100), k = el._pxySel;
    (k ? [k] : [...el.querySelectorAll('.pxyob')].map(b => b.dataset.k)).forEach(kk => { pxyPadSet(kk, { s: v }); const b = el.querySelector('.pxyob.' + kk); if (b) b.style.scale = String(v); });
  });
  if (op) op.addEventListener('input', () => { const v = pxyPadOpacity(+op.value / 100); if (ov) ov.style.opacity = String(v); try { if (typeof pxyState === 'function') { pxyState().padOp = v; if (typeof save === 'function') save(); } } catch (x) { logErr('pxy:padop', x); } });
  if (all) all.addEventListener('click', e => { e.preventDefault(); pxyPadSel(el, ''); });
  if (ov) {   // Verschieben: nur im Bearbeiten-Modus; die Erfassungs-Phase fängt den Tipp ab, bevor die Taste ihn als Eingabe zählt
    let dr = null; const C = PXY_CFG, lh = Math.round(C.lcdCss * C.lcdH / C.lcdW);
    const pt = e => { const r = ov.getBoundingClientRect(); return pxyLocal(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); };
    ov.addEventListener('pointerdown', e => {
      const b = e.target.closest && e.target.closest('.pxyob'); if (!b || !el.classList.contains('edit')) return;
      e.preventDefault(); e.stopPropagation(); pxyPadSel(el, b.dataset.k); const q = pt(e), br = b.getBoundingClientRect(), r = ov.getBoundingClientRect(), c = pxyLocal(br.left + br.width / 2 - (r.left + r.width / 2), br.top + br.height / 2 - (r.top + r.height / 2));
      dr = { b, pid: e.pointerId, gx: q.x, gy: q.y, fx: c.x / C.lcdCss + .5, fy: c.y / lh + .5, nx: null, ny: null }; try { b.setPointerCapture(e.pointerId); } catch (x) { logErr('pxy:pcap', x); }
    }, true);
    ov.addEventListener('pointermove', e => { if (!dr || e.pointerId !== dr.pid) return; const q = pt(e), p = pxyPadClamp(dr.fx + (q.x - dr.gx) / C.lcdCss, dr.fy + (q.y - dr.gy) / lh); dr.nx = p[0]; dr.ny = p[1]; pxyPadPlace(dr.b, p[0], p[1]); });
    ['pointerup', 'pointercancel'].forEach(n => ov.addEventListener(n, e => {
      if (!dr || e.pointerId !== dr.pid) return; const d = dr; dr = null;
      if (d.nx == null) return;
      pxyPadSet(d.b.dataset.k, { x: d.nx, y: d.ny });
    }));
    pxyPadApply(el);
  }
  if (fs) { ['pointerdown', 'pointerup'].forEach(n => fs.addEventListener(n, e => e.stopPropagation())); fs.addEventListener('click', e => { e.preventDefault(); pxyFull(); if (typeof sfx === 'function') sfx('sel'); }); }
  // Einzeltasten: jede Taste hält ihren Finger selbst (mehrere Finger gleichzeitig möglich)
  el.querySelectorAll('button[data-k]').forEach(b => {
    const k = b.dataset.k, up = e => { if (e && e.pointerId != null && b._pid !== e.pointerId) return; b._pid = null; pxyKey(k, false); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); b._pid = e.pointerId; try { b.setPointerCapture(e.pointerId); } catch (x) { logErr('pxy:cap', x); } pxyKey(k, true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, up));
    b.addEventListener('click', e => e.preventDefault());
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  // Steuerkreuz: ein Finger, Richtung nach Winkel (Daumen kann rollen, Diagonalen gehen)
  const dp = el.querySelector('[data-dpad]');
  if (dp) {
    let pid = null; const set = L => ['up', 'down', 'left', 'right'].forEach(k => pxyKey(k, L.includes(k)));
    const at = e => { const r = dp.getBoundingClientRect(), q = pxyLocal(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); set(pxyDpadDir(q.x, q.y, 7)); };
    dp.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; try { dp.setPointerCapture(pid); } catch (x) { logErr('pxy:dcap', x); } at(e); });
    dp.addEventListener('pointermove', e => { if (e.pointerId === pid) at(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => dp.addEventListener(n, e => { if (e.pointerId !== pid) return; pid = null; set([]); }));
  }
  // v3.299: Tippen ins Display (Startbildschirm: Kachel wählen/starten)
  const cv = el.querySelector('#pxycv');
  if (cv) cv.addEventListener('pointerdown', e => {
    if (_pxy.game || typeof pxyHomeTap !== 'function') return; const r = cv.getBoundingClientRect(), C = PXY_CFG, lh = C.lcdCss * C.lcdH / C.lcdW;
    const q = pxyLocal(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); pxyHomeTap((q.x / C.lcdCss + .5) * C.lcdW, (q.y / lh + .5) * C.lcdH);
  });
  // v3.304: Analog-Stick im Vollbild (nur Spiele mit stick: true): Achsen wie der Nub (pxyAxis), dazu ab halbem Ausschlag die Richtungstasten (Menüs, ▼ = Bremse)
  /* v3.306: Stick/Nub lösen immer auch Richtungstasten aus (wie ein zweites Steuerkreuz) – gedrückt/losgelassen wird nur, was dieser Stick selbst gesetzt hat */
  const mkDirs = () => { let cur = []; return L => { ['up', 'down', 'left', 'right'].forEach(k => { const on = L.includes(k), was = cur.includes(k); if (on !== was) pxyKey(k, on); }); cur = L.slice(); }; };
  const st = el.querySelector('.pxyst'), sk = st && st.querySelector('.pxystk');
  if (st) {
    let pid = null;
    const dirs = mkDirs();
    const mv = e => {
      const r = st.getBoundingClientRect(), c = pxyLocal(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)), h = pxyLocal(r.width / 2, 0), rad = Math.hypot(h.x, h.y) * .85;
      const a = pxyNubAxis(c.x, c.y, rad, .1); _pxy.ax = a.x; _pxy.ay = a.y; dirs(pxyDpadDir(c.x, c.y, rad * .5));
      const t = st.offsetWidth * .3; sk.style.transform = a.x || a.y ? `translate(${(a.x * t).toFixed(1)}px,${(a.y * t).toFixed(1)}px)` : '';
    };
    st.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; try { st.setPointerCapture(pid); } catch (x) { logErr('pxy:scap', x); } st.classList.add('dn'); mv(e); });
    st.addEventListener('pointermove', e => { if (e.pointerId === pid) mv(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => st.addEventListener(n, e => { if (e.pointerId !== pid) return; pid = null; _pxy.ax = _pxy.ay = 0; dirs([]); sk.style.transform = ''; st.classList.remove('dn'); }));
    st.addEventListener('contextmenu', e => e.preventDefault());
  }
  // Analog-Nub
  const nb = el.querySelector('[data-nub]'), kn = nb && nb.querySelector('.pxynubk');
  if (nb) {
    let pid = null, ox = 0, oy = 0; const ndirs = mkDirs();
    const mv = e => { const q = pxyLocal(e.clientX - ox, e.clientY - oy), a = pxyNubAxis(q.x, q.y); _pxy.ax = a.x; _pxy.ay = a.y; ndirs(pxyDpadDir(q.x, q.y, PXY_CFG.nubR * .5));
      const m = Math.min(1, Math.hypot(q.x, q.y) / PXY_CFG.nubR) * PXY_CFG.nubR * .45, ang = Math.atan2(q.y, q.x); kn.style.transform = Math.hypot(q.x, q.y) > 1 ? `translate(${(Math.cos(ang) * m).toFixed(1)}px,${(Math.sin(ang) * m).toFixed(1)}px)` : ''; };
    nb.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; ox = e.clientX; oy = e.clientY; try { nb.setPointerCapture(pid); } catch (x) { logErr('pxy:ncap', x); } nb.classList.add('dn'); });
    nb.addEventListener('pointermove', e => { if (e.pointerId === pid) mv(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => nb.addEventListener(n, e => { if (e.pointerId !== pid) return; pid = null; _pxy.ax = _pxy.ay = 0; ndirs([]); kn.style.transform = ''; nb.classList.remove('dn'); }));
  }
}
function pxyLock(on) {
  try {
    const SO = typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.ScreenOrientation;
    if (on) { if (SO) SO.lock({ orientation: 'landscape' }).catch(e => logErr('pxy:lock', e)); return; }
    if (typeof applyOrient === 'function') applyOrient();
  } catch (e) { logErr('pxy:lock', e); }
}
function pxyOpen() {
  if (!pxyUnlocked()) return; if (pxyActive()) return;
  if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal();
  if (typeof simulate === 'function') simulate();   // v3.343: Zeit bis jetzt normal rechnen, danach hält alles an, solange gespielt wird
  track('pxy_open'); document.body.classList.add('pxyopen');
  if (typeof rpcQuietBehind === 'function') rpcQuietBehind();
  if (typeof saverSysBars === 'function') saverSysBars(true);
  pxyLock(true);
  const el = document.createElement('div'); el.id = 'pxy'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'PXY-Konsole');
  el.innerHTML = pxyHtml(); document.body.appendChild(el); pxyBind(el); pxyFit(); pxyIdle();
  if (document.fonts && document.fonts.load) document.fonts.load('48px "Press Start 2P"').then(() => { if (pxyActive() && !_pxy.game) pxyIdle(); }).catch(e => logErr('pxy:font', e));
  pxyTiltStart(); pxyGpStart();
  const on = (t, n, f, o) => { t.addEventListener(n, f, o); _pxy.off.push(() => t.removeEventListener(n, f, o)); };
  on(window, 'resize', () => { pxyFit(); const e = document.getElementById('pxy'); if (e && e.classList.contains('swap')) pxySwap(); });
  on(document, 'fullscreenchange', () => { if (!document.fullscreenElement) { const e2 = document.getElementById('pxy'); if (e2 && e2.classList.contains('full')) pxyFull(false); } });
  on(window, 'gamepadconnected', () => pxyGpStart());
  on(document, 'visibilitychange', () => { if (document.hidden) { pxyTiltStop(); pxyReleaseAll(); } else pxyTiltStart(); });
  on(document, 'keydown', e => { const k = PXY_KBD[e.key] || PXY_KBD[(e.key || '').toLowerCase()]; if (!k || e.ctrlKey || e.metaKey || e.altKey || document.getElementById('mod') || (e.target && e.target.tagName === 'INPUT')) return; e.preventDefault(); if (!e.repeat) pxyKey(k, true, 'kbd'); });
  on(document, 'keyup', e => { const k = PXY_KBD[e.key] || PXY_KBD[(e.key || '').toLowerCase()]; if (k) pxyKey(k, false, 'kbd'); });
  if (typeof sfx === 'function') sfx('sel');
}
function pxyClose() {
  const el = document.getElementById('pxy'); if (!el) return;
  pxyStopGame(); pxyTiltStop(); pxyGpStop(); _pxy.off.splice(0).forEach(f => { try { f(); } catch (e) { logErr('pxy:off', e); } });
  _pxy.down.clear(); _pxy.ax = _pxy.ay = _pxy.pax = _pxy.pay = 0;
  try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(e => logErr('pxy:fs', e)); } catch (e) { logErr('pxy:fs', e); }
  clearTimeout(_pxy.swapT); el.remove(); document.body.classList.remove('pxyopen');
  if (window.pyResize && window.pyResize.debounced) window.pyResize.debounced();   // v3.306: Größe/Drehung nach dem Schließen nachholen
  if (typeof saverSysBars === 'function') saverSysBars(false);
  pxyLock(false);
}
