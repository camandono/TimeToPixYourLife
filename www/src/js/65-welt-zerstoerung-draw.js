/* ================= ZERSTÖRUNG: ZEICHNEN & BEBEN (v3.274 modular) =================
   Alles, was die Zerstörung auf die Ausflug-Leinwand malt (czDraw, Ebenen 'under'/'over'), Werkzeuge (Messer, Klinge, Eimer, Orb,
   Strahl, Blitz, Flamme, Ranken, Tornado), Materialseite/Glut an Schnittkanten, Laser-Spuren (#czburn), Glas-Sprünge (#czglass),
   Bruchstück-Schatten, Farbsauger-Filter und das Beben-System (czQuake*). */
/* ---------- Zeichnen: Materialseite an Schnittkanten, Glut, Tropfen, Rauch ---------- */
function czHeatCol(e) { // 0 = gerade geschnitten (weißglühend) … 1 = kalt (verkohlt)
  if (e < .15) return [255, 250, 220]; if (e < .4) return [255, 190 - (e - .15) * 300, 60]; if (e < .75) return [230 - (e - .4) * 300, 70 - (e - .4) * 120, 30]; return [60, 30, 22]; }
function czDepthDraw(C, c, ts, f, dt) {
  const parts = C.pieces.filter(p => p.cl.isConnected).map(czPartOfPiece); C.recs.forEach(r => { if (r.poly && r.poly.some(p => p.e)) { const T = czPartOfRec(r); if (T) parts.push(T); } });
  const D = CZ_DMG.depth;
  parts.forEach(T => {
    const P = T.poly; if (!P.some(p => p.e)) return; const F = czPartFrame(T), S = P.map(p => czToScreen(T, F, p)), ori = Math.sign(czPolyArea(P)) || 1, src = T.kind === 'src' ? T.el : T.ref.src;
    const mat = (T.kind === 'piece' ? T.ref.mat : (T.ref.mat || (T.ref.mat = czColorOf(src)))) || { h: 270, s: .3, l: .6 }, side = `hsl(${Math.round(mat.h)} ${Math.round(mat.s * 70)}% ${Math.round(Math.max(8, mat.l * 100 * .42))}%)`, rim = `hsl(${Math.round(mat.h)} ${Math.round(mat.s * 60)}% ${Math.round(Math.min(92, mat.l * 100 + 18))}%)`;
    c.save(); c.globalAlpha = f;
    for (let i = 0; i < P.length; i++) { const e = P[i].e; if (!e) continue; const a = S[i], b = S[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1], nx = ey * ori, ny = -ex * ori;   // Außennormale
      const age = (ts - e.t) / CZ_DMG.hotMs, vis = nx * D[0] + ny * D[1] > 0;
      if (vis) { c.fillStyle = side; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0] + D[0], b[1] + D[1]); c.lineTo(a[0] + D[0], a[1] + D[1]); c.closePath(); c.fill();   // Materialseite
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0] + D[0], a[1] + D[1]); c.lineTo(b[0] + D[0], b[1] + D[1]); c.stroke(); }
      c.strokeStyle = e.hot ? `rgba(40,20,14,.85)` : rim; c.lineWidth = e.hot ? 1.8 : 1.2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();   // Kante: verkohlt bzw. heller Grat
      if (e.hot && age < 1) { const [r, g, bb] = czHeatCol(age), al = 1 - age * .85; c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = `rgb(${r | 0},${g | 0},${bb | 0})`; c.shadowBlur = 10 * (1 - age);
        c.strokeStyle = `rgba(${r | 0},${g | 0},${bb | 0},${al.toFixed(2)})`; c.lineWidth = 2.6 - age * 1.4; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore();
        if (dt && age < .55 && Math.random() < .25) { const k = Math.random(), px = a[0] + ex * k, py = a[1] + ey * k; C.parts.push({ k: 'smoke', x: px, y: py, vx: czR(-6, 6), vy: czR(-36, -18), life: czR(.7, 1.3), r: czR(3, 6), c: 'rgba(80,74,90,' }); }
        if (dt && age < .4 && Math.random() < .12) { const lo = a[1] > b[1] ? a : b; C.parts.push({ k: 'spark', x: lo[0], y: lo[1], vx: czR(-10, 10), vy: czR(10, 40), g: 900, life: czR(.5, .9), r: 1.8, c: Math.random() < .5 ? '#ff8a00' : '#ffcf3f' }); } }   // geschmolzene Tropfen
    }
    c.restore();
  });
}
/* Schatten der Bruchstücke: in der Luft groß und weich, liegend klein und hart */
function czPieceShadow(p) { const k = p.rest ? 0 : 1; if (p._sh === k) return; p._sh = k; p.cl.style.filter = k ? 'drop-shadow(5px 12px 0 rgba(10,6,20,.26))' : 'drop-shadow(2px 4px 0 rgba(10,6,20,.42))';   /* v3.267: Schatten ohne Weichzeichner (Blur je Bruchstück war der größte Bremsklotz) */ }

/* ---------- Spuren hinter der App (#czburn) und Sprünge im Glas (#czglass) ---------- */
function czBurnCanvas() { let cv = document.getElementById('czburn'); const d = Math.min(2, devicePixelRatio || 1);
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'czburn'; document.body.appendChild(cv); }
  if (cv.width !== Math.round(innerWidth * d) || cv.height !== Math.round(innerHeight * d)) { cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return g; }
function czBurnDraw(C, ts, f) {
  if (!C.burns || !C.burns.length) { const cv = document.getElementById('czburn'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); return; }
  const g = czBurnCanvas(); g.clearRect(0, 0, innerWidth, innerHeight);
  C.burns.forEach(B => { const age = (ts - B.t0) / 3000, n = Math.max(4, Math.round(Math.hypot(B.x1 - B.x0, B.y1 - B.y0) / 12)); g.save(); g.globalAlpha = f; g.lineCap = 'round';
    const path = () => { g.beginPath(); for (let i = 0; i <= n; i++) { const e = i / n, j = Math.sin(i * 2.3 + B.seed) * 1.5; g.lineTo(B.x0 + (B.x1 - B.x0) * e + j, B.y0 + (B.y1 - B.y0) * e + j); } };
    path(); g.strokeStyle = 'rgba(20,10,6,.55)'; g.lineWidth = 9; g.stroke(); path(); g.strokeStyle = 'rgba(10,4,2,.9)'; g.lineWidth = 3; g.stroke();
    if (age < 1) { const [r, gg, b] = czHeatCol(age); path(); g.globalCompositeOperation = 'lighter'; g.shadowColor = `rgb(${r | 0},${gg | 0},${b | 0})`; g.shadowBlur = 14 * (1 - age); g.strokeStyle = `rgba(${r | 0},${gg | 0},${b | 0},${(1 - age).toFixed(2)})`; g.lineWidth = 2.5; g.stroke(); }
    g.restore(); });
}
/* Sprung im Displayglas: sternförmig mit Ringen, nur am harten Aufschlag */
function czStarDraw(g, Sx, ts, f) {
  const age = Math.min(1, (ts - Sx.t0) / 260); g.save(); g.globalAlpha = f * .9; g.lineCap = 'round';
  for (let i = 0; i < Sx.n; i++) { const a = Sx.seed + i * Math.PI * 2 / Sx.n + Math.sin(i * 7.1) * .25, L = Sx.r * (.55 + ((i * 37) % 10) / 22) * age; g.beginPath(); g.moveTo(Sx.x, Sx.y);
    for (let k = 1; k <= 4; k++) { const e = k / 4; g.lineTo(Sx.x + Math.cos(a + Math.sin(k * 3 + i) * .08) * L * e, Sx.y + Math.sin(a + Math.sin(k * 3 + i) * .08) * L * e); }
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = 'rgba(20,20,30,.5)'; g.lineWidth = .8; g.stroke(); }
  [.35, .7].forEach(k => { g.beginPath(); for (let i = 0; i <= Sx.n; i++) { const a = Sx.seed + i * Math.PI * 2 / Sx.n, rr = Sx.r * k * age * (.85 + ((i * 13) % 5) / 20); g.lineTo(Sx.x + Math.cos(a) * rr, Sx.y + Math.sin(a) * rr); } g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.stroke(); });
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(Sx.x, Sx.y, 4, 0, Math.PI * 2); g.fill(); g.restore();
}
/* v3.257 Klinge: Griff + glühende Energieklinge (weißer Kern, farbiger Schein) */
function czBlade(c, x, y, ang, L, t) { if (L < 2) return; c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = '#5a5a6a'; c.fillRect(-3, -2.5, 10, 5); c.fillStyle = '#c0c0d8'; c.fillRect(-1, -3, 2, 6);
  c.globalCompositeOperation = 'lighter'; const fl = 1 + Math.sin(t * 60) * .08; c.strokeStyle = 'rgba(92,240,255,.35)'; c.lineCap = 'round'; c.lineWidth = 11 * fl; c.beginPath(); c.moveTo(8, 0); c.lineTo(8 + L, 0); c.stroke();
  c.strokeStyle = 'rgba(92,240,255,.75)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.stroke(); c.restore(); }
/* v3.258/v3.259 Displayglas: Sprünge nur am harten Aufschlag (Sterne), auf eigener fester Leinwand über App und Trümmern, aber
   HINTER dem Pixelmonster (z-index 26 < walkcv 30) – sie scrollen und beben nicht mit. Laser-Spuren liegen hinter der App (#czburn). */
function czGlassDraw(C, ts, f, dt) {
  czBurnDraw(C, ts, f);
  const has = C.stars.length; let cv = document.getElementById('czglass'); if (!has) { if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); return; }
  const d = Math.min(2, devicePixelRatio || 1); if (!cv) { cv = document.createElement('canvas'); cv.id = 'czglass'; document.body.appendChild(cv); }
  if (cv.width !== Math.round(innerWidth * d) || cv.height !== Math.round(innerHeight * d)) { cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); }
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(d, 0, 0, d, 0, 0);
  C.stars.forEach(Sx => czStarDraw(g, Sx, ts, f)); void dt;
}
/* ========================================================================
   SCREEN SHAKE SYSTEM v2 – Multi-Layer, Directional, Rotational, Game Juice
   ========================================================================
   Inspired by: Juice it! (Martin Jonasson), Game Juice tutorials, Screenshake patterns
   - High-freq micro-shake (60-80Hz): "Rütteln", Knochen-Gefühl
   - Low-freq macro-shake (8-12Hz): "Schwingen", Masse-Gefühl
   - Rotational shake (±0.3-0.8°): "Wumms", Drehmoment
   - Directional bias: Explosionszentrum → außen
   - Impact Flash: 1-2 Frames white additive blend
   - Exponential decay: fühlt sich natürlich an (nicht linear)
======================================================================== */
let _czShakeState = {
  amp: 0,           // aktuelle Amplitude (0-1)
  dirX: 0, dirY: 0, // Richtungsbias (Impact-Zentrum → außen)
  rot: 0,           // rotatorische Komponente
  t0: 0,            // Startzeit
  flash: null,      // {x, y, t0, dur, intensity}
  flashEl: null     // Element für gezielten Flash
};

function czQuakeInit(amp, dirX = 0, dirY = 0, rot = 0) {
  _czShakeState.amp = Math.min(1.5, _czShakeState.amp + amp); // additiv, gecappt
  _czShakeState.dirX = dirX;
  _czShakeState.dirY = dirY;
  _czShakeState.rot = Math.max(_czShakeState.rot, Math.abs(rot));
  _czShakeState.t0 = performance.now();
}

function czQuakeFlash(x, y, intensity = 1, dur = 60, el = null) {
  _czShakeState.flash = { x, y, t0: performance.now(), dur, intensity };
  _czShakeState.flashEl = el;
  // Auch auf Element direkt: 1 Frame brightness(3)
  if (el && el.style) {
    el.style.filter = 'brightness(3) saturate(0)';
    requestAnimationFrame(() => { if (el.style) el.style.filter = ''; });
  }
}

/* Haupt-Update: wird pro Frame aufgerufen (aus czWorld) */
function czQuakeUpdate(cv, dt, ts) {
  const S = _czShakeState;
  if (S.amp <= 0.005 && !S.flash) {
    // Cleanup: translate zurücksetzen
    const L = [cv, document.getElementById('view'), document.getElementById('topbar'), document.getElementById('nav'), document.getElementById('czlayer')];
    if (!cv && _wk && _wk.o) L.push(_wk.o.cv);
    L.forEach(el => { if (el && el.style.translate) el.style.translate = ''; });
    return '';
  }

  const age = (ts - S.t0) / 1000;
  // Exponential decay (besser als linear!)
  const decay = Math.exp(-age * 3.5); // half-life ~200ms
  const amp = S.amp * decay;

  if (amp < 0.005) { S.amp = 0; S.rot = 0; }

  // Multi-layer Shake Frequencies
  const HF = 75;  // High freq: 75 Hz (micro-jitter)
  const LF = 10;  // Low freq: 10 Hz (macro-sway)
  const t = ts / 1000;

  // Base shake
  const baseX = Math.sin(t * HF * 2 * Math.PI) * amp;
  const baseY = Math.cos(t * HF * 2 * Math.PI * 0.7) * amp;

  // Low freq sway (mass feeling)
  const swayX = Math.sin(t * LF * 2 * Math.PI + 1.3) * amp * 0.6;
  const swayY = Math.cos(t * LF * 2 * Math.PI * 0.9 + 0.7) * amp * 0.6;

  // Directional bias (impact center → outward)
  const dirBias = Math.min(1, age * 3); // baut sich kurz auf, dann decay
  const dirX = S.dirX * amp * 1.5 * dirBias;
  const dirY = S.dirY * amp * 1.5 * dirBias;

  // Rotation (in deg, small!)
  const rotDeg = (Math.sin(t * 55 * 2 * Math.PI) * S.rot * decay * 0.5).toFixed(3);

  const tx = (baseX + swayX + dirX).toFixed(1);
  const ty = (baseY + swayY + dirY).toFixed(1);
  const translate = `${tx}px ${ty}px`;

  const L = [cv, document.getElementById('view'), document.getElementById('topbar'), document.getElementById('nav'), document.getElementById('czlayer')];
  if (!cv && _wk && _wk.o) L.push(_wk.o.cv);
  L.forEach(el => { if (el && el.style.translate !== translate) el.style.translate = translate; });

  // Rotation auf view & czlayer (nicht auf topbar/nav - sieht komisch aus)
  [document.getElementById('view'), document.getElementById('czlayer'), cv].forEach(el => {
    if (el && el.style) {
      const r = `rotate(${rotDeg}deg)`;
      if (el.style.rotate !== r) el.style.rotate = r;
    }
  });

  // Impact Flash Rendering (additive, expanding ring)
  if (S.flash) {
    const f = S.flash;
    const flashAge = (ts - f.t0) / f.dur;
    if (flashAge > 1) { S.flash = null; S.flashEl = null; }
  }

  return translate;
}

/* Legacy-Kompatibilität: alte czQuake(cv, v) Aufrufe */
function czQuake(cv, v) {
  if (v) { // v ist translate string wie "1.2px -0.8px"
    const L = [cv, document.getElementById('view'), document.getElementById('topbar'), document.getElementById('nav'), document.getElementById('czlayer')];
    if (!cv && _wk && _wk.o) L.push(_wk.o.cv);
    L.forEach(el => { if (el && el.style.translate !== v) el.style.translate = v; });
  }
}
/* v3.257 Tornado-Trichter um das Pixelmonster */
function czWhirlDraw(c, W, ts) { if (!W || W.s <= 0) return; c.save(); c.globalAlpha = .55 * W.s; c.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const k = i / 8, yy = W.y - k * 120 * W.s, rx = (12 + k * 46) * W.s, ph = ts / 120 + i * .9; c.strokeStyle = i % 2 ? 'rgba(216,208,196,.9)' : 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(W.x + Math.sin(ph * .3) * 6 * k, yy, rx, rx * .22, 0, ph % 6.28, ph % 6.28 + 4.2); c.stroke(); }
  c.restore(); }
/* v3.257 Farbsauger: Filter, der das Pixelmonster in der geschluckten Farbe einfärbt (beim Zurückspulen blasst es aus) */
function czPetFilter() { const C = _cz; if (!C || !C.petCol) return ''; const P = C.petCol, a = P.a * (C.fade == null ? 1 : C.fade); if (a < .03) return '';
  return `sepia(${a.toFixed(2)}) saturate(${(1 + a * (1 + P.s * 3)).toFixed(2)}) hue-rotate(${Math.round((P.h - 40) * a)}deg)`; }
/* ---------- Zeichnen (auf die Ausflug-Leinwand, aus walkDraw) ---------- */
/* v3.257 (Andi): Zwei Ebenen. layer 'under' wird VOR dem Pixelmonster gezeichnet (Ruß, Graffiti, Ranken, Wasserfilm – Dinge,
   die auf Flächen liegen; läuft es darüber, steht es davor), 'over' danach (Feuer, Rauch, Funken, Tropfen, Strahlen, Werkzeuge,
   Abdunkeln – das darf das Pixelmonster überdecken). 'all' = beides (alte Aufrufe). Zeitschritt dt nur einmal je Bild ('under'). */
let _czFireSp = null;
function czFireSprite() { if (_czFireSp) return _czFireSp; const cv = document.createElement('canvas'); cv.width = cv.height = 48; const k = cv.getContext('2d'), g = k.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(.4, 'rgba(255,170,40,.78)'); g.addColorStop(1, 'rgba(255,60,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 48, 48); return (_czFireSp = cv); }
function czDraw(c, o, ts, b, x, y, ps, layer = 'all') {
  const C = _cz; if (!C) return; const f = C.fade == null ? 1 : C.fade;
  let dt; if (layer === 'over') dt = C._dt || 0; else { dt = Math.min(.05, (ts - C.last) / 1000); C.last = ts; C._dt = dt; }
  c.save(); c.imageSmoothingEnabled = true;
  if (layer !== 'over') {
  C.scorch.forEach(s => { /* v3.267: Brandfleck einmal in ein kleines Bild zeichnen, danach nur noch drawImage (vorher: Farbverlauf + 7 Risse pro Fleck und Bild) */
    if (!s._cv) { const R2 = Math.ceil(s.r * 2.4), cv = document.createElement('canvas'); cv.width = cv.height = R2 * 2; const k = cv.getContext('2d'), g = k.createRadialGradient(R2, R2, 2, R2, R2, s.r); g.addColorStop(0, 'rgba(20,12,10,.9)'); g.addColorStop(.6, 'rgba(40,25,15,.55)'); g.addColorStop(1, 'rgba(40,25,15,0)'); k.fillStyle = g; k.beginPath(); k.arc(R2, R2, s.r, 0, Math.PI * 2); k.fill();
      k.strokeStyle = 'rgba(15,10,8,.7)'; k.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const a = s.seed + i * .9, L = s.r * (1 + (i % 3) * .35); k.beginPath(); k.moveTo(R2 + Math.cos(a) * s.r * .3, R2 + Math.sin(a) * s.r * .3); k.lineTo(R2 + Math.cos(a + .2) * L * .7, R2 + Math.sin(a + .2) * L * .7); k.lineTo(R2 + Math.cos(a) * L, R2 + Math.sin(a) * L); k.stroke(); } s._cv = cv; s._R2 = R2; }
    c.globalAlpha = .75 * f; c.drawImage(s._cv, s.x - s._R2, s.y - s._R2); c.globalAlpha = 1; });
  C.tags.forEach(tg => { if (!tg.el.isConnected) return; const R = taktRect(tg.el), e = Math.min(1, (ts - tg.t0) / 1800); c.save(); c.globalAlpha = .85 * f; c.translate(R.left + R.width / 2, R.top + R.height / 2); c.rotate(tg.rot); c.font = `900 ${Math.round(Math.min(34, R.height * .5))}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const full = c.measureText(tg.txt).width; c.beginPath(); c.rect(-full / 2 - 4, -40, (full + 8) * e, 80); c.clip(); c.lineWidth = 5; c.strokeStyle = 'rgba(26,16,48,.6)'; c.strokeText(tg.txt, 0, 0); c.fillStyle = tg.col; c.shadowColor = tg.col; c.shadowBlur = 6; c.fillText(tg.txt, 0, 0); c.restore(); });
  C.vines.forEach(v => czVine(c, v, ts, f));
  czDepthDraw(C, c, ts, f, dt);   // v3.259: Materialseite, Glut, Tropfen an Schnittkanten
  czGlassDraw(C, ts, f, dt);   // v3.258: Laserschwert-Risse liegen im „Displayglas“ (eigene feste Ebene, wackelt nicht mit)
  if (C.bg && C.bg.length) { const v = document.getElementById('view'); if (v) { const R = v.getBoundingClientRect(); C.bg.forEach(m => { const x = R.left + m.u * R.width, y = R.top + m.dy, gr = Math.min(1, (ts - m.t0) / 400);   // v3.276: Ruß und Risse auf der hintersten Ebene
    c.save(); c.globalAlpha = f * gr;
    if (m.kind === 'soot') { const g = c.createRadialGradient(x, y, 0, x, y, m.r); g.addColorStop(0, 'rgba(20,12,16,.75)'); g.addColorStop(.6, 'rgba(30,20,24,.35)'); g.addColorStop(1, 'rgba(30,20,24,0)'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = m.r * (.75 + .25 * Math.sin(m.seed + i * 2.3)); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .8); } c.fill(); }
    else { c.lineCap = 'round'; for (let i = 0; i < m.n; i++) { let a = m.seed + i * Math.PI * 2 / m.n, px = x, py = y; const L = m.r * (.5 + .5 * Math.abs(Math.sin(m.seed * 1.7 + i))) * gr; c.beginPath(); c.moveTo(px, py); for (let k = 1; k <= 5; k++) { a += Math.sin(m.seed + i * 3 + k) * .35; px += Math.cos(a) * L / 5; py += Math.sin(a) * L / 5; c.lineTo(px, py); } c.strokeStyle = 'rgba(15,8,12,.8)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .8; c.stroke(); } }
    c.restore(); }); } }
  C.puddles.forEach(p => { // v3.276: Wasserfilm auf der ECHTEN Oberkante (auch schräg), Rinnsal an der Ablaufkante – Bewegung in czPuddleStep
    const sp = czTopSpan(C, p.el); if (!sp) return; const sw = Math.max(1, sp.x2 - sp.x1), half = Math.min(p.w / 2, sw / 2), cx = sp.x1 + p.u * sw, th = 1.2 + p.vol * 2.4, n = Math.max(4, Math.round(half / 3));
    const yAt = x => czTopAt(C, p.el, x), al = Math.min(1, p.vol * 1.8) * f; if (al < .02) return;
    const top = [], bot = []; for (let i = 0; i <= n; i++) { const x = cx - half + 2 * half * i / n, y = yAt(x); if (y == null) continue; const e = 1 - Math.pow((i / n) * 2 - 1, 2); top.push([x, y - th * Math.sqrt(Math.max(0, e)) - .5]); bot.push([x, y + 1]); }
    if (top.length < 2) return;
    c.save(); c.globalAlpha = al; const yl = top[0][1], yr = top[top.length - 1][1], g = c.createLinearGradient(0, Math.min(yl, yr) - th - 2, 0, Math.max(yl, yr) + 2); g.addColorStop(0, 'rgba(190,235,255,.95)'); g.addColorStop(1, 'rgba(70,150,230,.8)'); c.fillStyle = g;
    c.beginPath(); top.forEach(([x, y]) => c.lineTo(x, y)); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); c.fill();   // gewölbte Oberfläche (Meniskus), folgt der Schräge
    const mid = top[Math.floor(top.length / 2)]; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(mid[0] - half * .4, mid[1] + th * .2, half * .3, 1);   // Lichtreflex
    if (p.drain) { const ex = p.drain < 0 ? sp.x1 : sp.x2, ey = yAt(ex - p.drain * 2); if (ey != null) { const L = 6 + p.vol * 22, w = Math.max(1, p.vol * 3); c.strokeStyle = 'rgba(120,200,255,.75)'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex, ey); for (let k = 1; k <= 4; k++) c.lineTo(ex + p.drain * (1 + k * .6) + Math.sin(ts / 90 + k) * .8, ey + L * k / 4); c.stroke(); } }   // Rinnsal über die Kante
    c.restore(); });
  }
  if (layer === 'under') { c.restore(); return; }
  czIceDraw(c, C, ts, f);   // v3.276
  czWhirlDraw(c, C.whirl, ts);   // v3.257
  if (C.light > .01) { c.fillStyle = `rgba(10,14,40,${(C.light * .55).toFixed(3)})`; c.fillRect(0, 0, c.canvas.width, c.canvas.height); }
  C.fires.forEach(F => { if (F.out || !F.rec.el.isConnected) return;   /* v3.276 (Andi: „nicht so linienartig gleichmäßig“): Feuer breitet sich vom Zündpunkt aus,
       brennt in 2–4 flackernden Glutnestern unterschiedlich hoch, dazwischen Lücken mit Glut; folgt der echten (auch schrägen) Oberkante */
    const sp = czTopSpan(C, F.rec.el); if (!sp) return; const sw = Math.max(1, sp.x2 - sp.x1), el = F.rec.el;
    if (F.L == null) { F.u0 = .5; F.L = .46; F.R = .54; F.hs = [{ u: .3, ph: 0, fr: 1, amp: .8 }, { u: .7, ph: 2, fr: 1.3, amp: .7 }]; }   // ältere Feuer (vor v3.276)
    const fdt = Math.min(.05, (ts - (F._ts || ts)) / 1000); F._ts = ts; const grow = fdt * (.10 + Math.random() * .12) * (F.hp > 6 ? 1.2 : .8); F.L = Math.max(0, F.L - grow * (.6 + Math.random())); F.R = Math.min(1, F.R + grow * (.6 + Math.random()));
    F.hs.forEach(h => { h.u = clamp(h.u + Math.sin(ts / 900 * h.fr + h.ph) * fdt * .05, 0, 1); });
    const heat = u => { if (u < F.L || u > F.R) return 0; let s = .12 + .1 * Math.sin(u * 37 + ts / 170); F.hs.forEach(h => { const d = (u - h.u) / .16; s += h.amp * (.55 + .45 * Math.sin(ts / (110 * h.fr) + h.ph) * Math.sin(ts / 47 + h.ph * 3)) * Math.exp(-d * d); }); const edge = Math.min(u - F.L, F.R - u); return clamp(s * Math.min(1, edge * 12 + .25), 0, 1.4); };
    let okp = () => true; if (F.rec.poly) { try { const T2 = czPartOfRec(F.rec), F2 = czPartFrame(T2); okp = (x, y) => czPointIn(T2.poly, czToLocal(T2, F2, x, y)); } catch (e) { okp = () => true; } }   // v3.266: keine Flammen in weggeschnittenen Teilen
    const tries = Math.min(7, Math.ceil(sw * (F.R - F.L) / 28)) + 1, grown = .7 + Math.min(1, F.age / 3) * .5;
    for (let i = 0; i < tries; i++) { const u = czR(F.L, F.R), x = sp.x1 + u * sw, y = czTopAt(C, el, x); if (y == null || !okp(x, y + 8)) continue; const h = heat(u);
      if (Math.random() < h) C.parts.push({ k: 'fire', x: x + czR(-3, 3), y: y + czR(0, 5), vx: czR(-14, 14), vy: -czR(50, 90) * (.6 + h), g: -40, life: czR(.3, .55) * (.7 + h * .6), r: czR(3, 7) * (.55 + h * .8) * grown, c: '' });
      else if (Math.random() < .25) C.parts.push({ k: 'spark', x, y: y + czR(-1, 2), vx: czR(-6, 6), vy: czR(-25, -5), g: 0, life: czR(.4, .9), r: czR(1, 1.8), c: pick(['#ff6a00', '#ff3d00', '#ffb000']) }); }   // Glut in den Lücken
    if (Math.random() < .3) { const u = czR(F.L, F.R), sx2 = sp.x1 + u * sw, y = czTopAt(C, el, sx2); if (y != null) C.parts.push({ k: 'smoke', x: sx2, y: y - 14 - heat(u) * 14, vx: czR(-10, 10), vy: czR(-50, -30), life: 1.6, r: czR(5, 12), c: 'rgba(60,55,70,' }); }
    if (Math.random() < .2) { const hs = pick(F.hs), kx = sp.x1 + clamp(hs.u, F.L, F.R) * sw, y = czTopAt(C, el, kx); if (y != null) C.parts.push({ k: 'spark', x: kx, y, vx: czR(-40, 40), vy: czR(-200, -90), g: 120, life: .9, r: 1.3, c: '#ffcf3f' }); } });
  // Partikel
  C.parts.forEach(q => { if (q.home) { q.x += (q.tx - q.x) * Math.min(1, dt * 7); q.y += (q.ty - q.y) * Math.min(1, dt * 7); }
    const al = Math.min(1, q.life * 2.2) * f;
    if (q.k === 'char') { c.save(); c.globalAlpha = f; c.font = q.font; c.fillStyle = q.c; c.textBaseline = 'alphabetic'; c.fillText(q.ch, q.x, q.y); c.restore(); }   // v3.276 Buchstabensalat
    else if (q.k === 'fire') { const life = Math.min(1, q.life * 1.6); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, .9 * life * f); c.drawImage(czFireSprite(), q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }   /* v3.267: vorgezeichnetes Feuer-Bild statt Farbverlauf je Partikel */
    else if (q.k === 'smoke') { c.fillStyle = q.c + (Math.min(.45, q.life * .35) * f).toFixed(3) + ')'; c.beginPath(); c.arc(q.x, q.y, Math.max(.5, q.r * (1.8 - q.life * .4)), 0, Math.PI * 2); c.fill(); }
    else if (q.k === 'glow') { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = q.c; c.globalAlpha = al * .35; c.beginPath(); c.arc(q.x, q.y, q.r * 1.9, 0, Math.PI * 2); c.fill(); c.globalAlpha = al; c.beginPath(); c.arc(q.x, q.y, q.r, 0, Math.PI * 2); c.fill(); c.restore(); }   /* v3.267: kein shadowBlur (sehr teuer) – Hof per zweitem Kreis */
    else if (q.k === 'screw') { c.save(); c.globalAlpha = al; c.translate(q.x, q.y); c.rotate(q.life * 12); c.fillStyle = '#c0c0d8'; c.fillRect(-1.5, -4, 3, 8); c.fillRect(-3, -4, 6, 2); c.restore(); }
    else if (q.k === 'puddle') { c.save(); c.globalAlpha = al * .7; c.fillStyle = q.c; c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * .35, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    else if (q.k === 'foam') { c.save(); c.globalAlpha = al * .8; c.fillStyle = q.c + (Math.min(.6, q.life * .8) * f).toFixed(3) + ')'; c.beginPath(); c.arc(q.x, q.y, Math.max(.5, q.r * (1 + (1 - q.life) * .5)), 0, Math.PI * 2); c.fill(); c.restore(); }
    else { c.globalAlpha = al; c.fillStyle = q.c; c.beginPath(); c.arc(q.x, q.y, q.r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; } });
  C.drops.forEach(d => { c.fillStyle = 'rgba(150,215,255,.95)'; c.beginPath(); c.ellipse(d.x, d.y, 1.8, 3, Math.atan2(d.vx, d.vy) * -1, 0, Math.PI * 2); c.fill(); });
  if (C.beam) czBeam(c, C.beam, ts);
  if (C.bolts && C.bolts.length) { let px = x, py = y - o.hh; C.bolts.forEach(el => { const R = el.getBoundingClientRect(), qx = R.left + R.width / 2, qy = R.top + R.height / 2; czBolt(c, px, py, qx, qy); px = qx; py = qy; }); }
  if (C.flash) { const e = Math.max(0, (ts - C.flash.t0) / 450);   /* v3.274: t0 kann aus performance.now() stammen und minimal NACH dem Bild-Zeitstempel liegen → nie negativer Radius */ if (e > 1) C.flash = null; else { const F = C.flash; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(F.x, F.y, 0, F.x, F.y, F.R * (.4 + e)); g.addColorStop(0, `rgba(255,255,240,${1 - e})`); g.addColorStop(.4, `rgba(255,200,80,${.8 * (1 - e)})`); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(F.x, F.y, F.R * (.4 + e), 0, Math.PI * 2); c.fill(); c.restore();
    c.save(); c.globalAlpha = 1 - e; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(F.x, F.y, F.R * (.3 + e * 1.1), 0, Math.PI * 2); c.stroke(); c.restore(); } }
  if (C.tint && ts - C.tint.t0 < 4000) { const e = (ts - C.tint.t0) / 4000; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * (1 - e); const g = c.createRadialGradient(x, y - o.hh / 2, 2, x, y - o.hh / 2, o.hh * 1.2); g.addColorStop(0, C.tint.col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - o.hh * 1.3, y - o.hh * 1.8, o.hh * 2.6, o.hh * 2.6); c.restore(); }
  const A = C.cur; if (A && !(o.cz && o.cz.mv) && CZ_DO[A.id].draw) { try { CZ_DO[A.id].draw(c, C, A, o, (ts - A.t0) / 1000, x, y); } catch (e) { logErr('cz:draw:' + A.id, e); } }
  if (C.restore) czRewindFx(c, C, ts);
  else if (!C.mini && ts > C.hintT) { const on = Math.floor(ts / 700) % 2 === 0 || ts - C.hintT < 1500; if (on) { const t = 'TIPPEN = ALLES WIEDER HEIL', yy = otBotY() + 4;   /* v3.259 (Andi): weiter unten – auf der Kante zur Tab-Leiste statt über dem Inhalt */ c.font = '700 12px system-ui, sans-serif'; c.textAlign = 'center'; const w = c.measureText(t).width + 20; c.fillStyle = 'rgba(26,16,48,.82)'; c.fillRect(innerWidth / 2 - w / 2, yy - 13, w, 22); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.strokeRect(innerWidth / 2 - w / 2, yy - 13, w, 22); c.fillStyle = '#ffffff'; c.fillText(t, innerWidth / 2, yy + 2); } }
  c.restore();
  // NEUES SHAKE SYSTEM: Multi-Layer, Directional, Rotational
// Statt einfacher C.shake Decay: czQuakeUpdate mit exp. Decay, HF+LF, Rotation, Directional
czQuakeUpdate(c.canvas, dt, ts);   // v3.270: neues Shake-System mit Game Juice
}
function czRewindFx(c, C, ts) { const e = (ts - C.restore.t0) / CZ_CFG.restoreMs; c.save(); c.globalAlpha = .35 * Math.sin(Math.min(1, e) * Math.PI); c.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const yy = ((ts / 3 + i * 157) % innerHeight); c.fillRect(0, yy, innerWidth, 2 + (i % 2) * 3); } c.restore();
  c.save(); c.globalAlpha = Math.sin(Math.min(1, e) * Math.PI); c.fillStyle = '#ffffff'; const cx = innerWidth / 2, cy = innerHeight * .42; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(cx - k * 26 + 10, cy - 18); c.lineTo(cx - k * 26 - 16, cy); c.lineTo(cx - k * 26 + 10, cy + 18); c.fill(); } c.restore(); }
function czKnife(c, x, y, ang, L) { c.save(); c.translate(x, y); c.rotate(ang); const g = c.createLinearGradient(0, -L * .12, 0, L * .12); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#c9d3e0'); g.addColorStop(1, '#7a8696');
  c.fillStyle = '#3a2a22'; c.fillRect(-L * .45, -L * .08, L * .45, L * .16); c.fillStyle = '#c0c0d8'; c.fillRect(-L * .05, -L * .12, L * .07, L * .24);
  c.fillStyle = g; c.beginPath(); c.moveTo(L * .02, -L * .1); c.lineTo(L, -L * .02); c.quadraticCurveTo(L * .7, L * .12, L * .02, L * .1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(26,16,48,.6)'; c.lineWidth = 1; c.stroke(); c.restore(); }
function czOrb(c, x, y, r, t) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(160,235,255,.95)'); g.addColorStop(.6, 'rgba(60,140,255,.45)'); g.addColorStop(1, 'rgba(40,80,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(200,245,255,.9)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.1; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + .4) * r * 1.8, y + Math.sin(a + .7) * r * 1.8); c.stroke(); } c.restore(); }
function czBeam(c, B, ts) { const x2 = B.dir > 0 ? innerWidth - 6 : 6,   /* v3.278: Welle endet an der Wand (dort explodiert sie) */ w = Math.max(1, B.w); c.save(); c.globalCompositeOperation = 'lighter';
  [[w * 2.6, 'rgba(40,90,255,.28)'], [w * 1.6, 'rgba(80,170,255,.55)'], [w, 'rgba(170,240,255,.9)'], [w * .45, 'rgba(255,255,255,1)']].forEach(([ww, col]) => { c.strokeStyle = col; c.lineWidth = ww + Math.sin(ts / 25) * ww * .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(B.x, B.y); c.lineTo(x2, B.y + Math.sin(ts / 60) * 2); c.stroke(); });
  czOrb(c, B.x, B.y, w * .9, ts / 1000); for (let i = 0; i < 6; i++) { const xx = B.x + B.dir * ((ts * 1.4 + i * 90) % innerWidth); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(xx, B.y + Math.sin(ts / 30 + i) * w * .8, 6, 2); } c.restore(); }
function czBolt(c, x1, y1, x2, y2) { c.save(); c.globalCompositeOperation = 'lighter'; [[5, 'rgba(255,230,80,.45)'], [2, '#fffbe0']].forEach(([lw, col]) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1); const n = 7; for (let i = 1; i < n; i++) { const e = i / n; c.lineTo(x1 + (x2 - x1) * e + czR(-12, 12), y1 + (y2 - y1) * e + czR(-12, 12)); } c.lineTo(x2, y2); c.stroke(); }); c.restore(); }
function czFlame(c, x, y, r, a) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y - r * .3, r * 1.6); g.addColorStop(0, `rgba(255,255,220,${a})`); g.addColorStop(.4, `rgba(255,180,40,${a * .8})`); g.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y - r * .4, r, r * 1.6, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
function czBucket(c, x, y, tilt, s) { c.save(); c.translate(x, y); c.rotate(tilt); const g = c.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, '#7f8fa8'); g.addColorStop(.4, '#dbe5f2'); g.addColorStop(1, '#5d6b82'); c.fillStyle = g; c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, -s); c.lineTo(s * .75, s); c.lineTo(-s * .75, s); c.closePath(); c.fill();
  c.fillStyle = '#5ab8ff'; c.beginPath(); c.ellipse(0, -s, s, s * .25, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#4a5468'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -s, s * 1.05, Math.PI, 2 * Math.PI); c.stroke(); c.restore(); }
/* v3.276 (Andi: „Pflanzen sollen irgendwann zurückwachsen und verschwinden“): Lebenszyklus einer Ranke –
   wachsen (CZ_VINE.grow) → stehen und blühen (CZ_VINE.stand) → welken: Blätter werden braun und fallen ab, die Ranke zieht sich
   zurück (CZ_VINE.wilt) → weg (czVineStep entfernt sie). */
const CZ_VINE = { grow: 3000, stand: 5000, wilt: 3000 };
const czVineEnd = () => CZ_VINE.grow + CZ_VINE.stand + CZ_VINE.wilt;
function czMix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function czVineStep(C, dt, ts) {
  C.vines = C.vines.filter(v => { const age = ts - v.t0, w = (age - CZ_VINE.grow - CZ_VINE.stand) / CZ_VINE.wilt; if (!v.rec.el.isConnected || age > czVineEnd()) return false;
    if (w > 0 && w < .8 && Math.random() < dt * 6) { const R = v.rec.el.getBoundingClientRect(); C.parts.push({ k: 'dust', x: czR(R.left, R.right), y: czR(R.top - 6, R.top + R.height * .5), vx: czR(-30, 30), vy: czR(-20, 10), g: 140, dr: .4, life: czR(.9, 1.6), r: czR(2, 3.5), c: pick(['#a0782a', '#8a5a2b', '#c9a03a', '#6b8f2a']) }); }   // welke Blätter fallen
    return true; });
}
function czVine(c, v, ts, f) { // Ranken kriechen am RAND des Elements entlang (Efeu): unten an einer Ecke los, die Seite hoch, über die Oberkante; Blätter und Blüten
  const el = v.rec.el; if (!el.isConnected) return; const age = ts - v.t0, wl = clamp((age - CZ_VINE.grow - CZ_VINE.stand) / CZ_VINE.wilt, 0, 1);
  const R = el.getBoundingClientRect(), e = Math.min(1, age / CZ_VINE.grow) * (1 - Math.pow(wl, 1.6)), Fm = czForm(el), per = Fm ? Fm.outline.len : 2 * (R.width + R.height);   /* v3.257: Ei-Rand statt Rechteck; v3.276: welkt und zieht sich zurück */
  if (e <= .01) return;
  const at = Fm ? Fm.outline.at : s2 => { s2 = ((s2 % per) + per) % per; if (s2 < R.height) return [R.left, R.bottom - s2, -1, 0]; s2 -= R.height; if (s2 < R.width) return [R.left + s2, R.top, 0, -1]; s2 -= R.width; if (s2 < R.height) return [R.right, R.top + s2, 1, 0]; s2 -= R.height; return [R.right - s2, R.bottom, 0, 1]; };
  const brown = Math.min(1, wl * 1.6);
  c.save(); c.globalAlpha = f * (1 - Math.max(0, wl - .7) / .3 * .6); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let k = 0; k < v.n; k++) { const start = (v.seed * 37 + k * per / v.n) % per, len = per * (.28 + ((v.seed * (k + 3)) % 1) * .25) * e, st = Math.max(6, len / 40); let px = 0, py = 0;
    c.strokeStyle = czMix(k % 2 ? '#2f9e44' : '#3c8f3a', '#7a5a2a', brown); c.lineWidth = 2.6 - brown * .8; c.beginPath();
    for (let s2 = 0, i = 0; s2 <= len; s2 += st, i++) { const [x, y, nx, ny] = at(start + s2), w = Math.sin(s2 * .09 + v.seed + k) * 5 * (1 - brown * .4); px = x + nx * (w + 2); py = y + ny * (w + 2); if (!i) c.moveTo(px, py); else c.lineTo(px, py); }
    c.stroke();
    for (let s2 = st * 2, li = 0; s2 <= len; s2 += st * 3, li++) { if (brown > 0 && ((li * 7 + k * 3 + Math.floor(v.seed)) % 10) / 10 < brown * .9) continue;   // welke Blätter sind schon abgefallen
      const [x, y, nx, ny] = at(start + s2), w = Math.sin(s2 * .09 + v.seed + k) * 5, side = Math.floor(s2 / st) % 2 ? 1 : -1; c.save(); c.translate(x + nx * (w + 2), y + ny * (w + 2)); c.rotate(Math.atan2(ny, nx) + side * (.9 + brown * .6) + Math.sin(ts / 700 + s2) * .12);
      c.fillStyle = czMix(side > 0 ? '#58d26b' : '#3fb950', '#b08a3a', brown); c.beginPath(); c.ellipse(6, 0, 6.5 * (1 - brown * .3), 3.2 * (1 - brown * .4), 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(20,80,30,.5)'; c.lineWidth = .8; c.beginPath(); c.moveTo(1, 0); c.lineTo(11, 0); c.stroke(); c.restore(); }
    if (age >= CZ_VINE.grow && wl < .35) { const bl = 1 - wl / .35; c.save(); c.globalAlpha *= bl; c.fillStyle = k % 2 ? '#ff8fc7' : '#ffe14f'; for (let j = 0; j < 5; j++) { const a2 = j * 1.256 + ts / 2000; c.beginPath(); c.arc(px + Math.cos(a2) * 3, py + Math.sin(a2) * 3, 2.4 * bl, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(px, py, 1.8 * bl, 0, Math.PI * 2); c.fill(); c.restore(); }   // Blüte verblüht
  } c.restore(); }

/* ---------- v3.276 EIS (Andi: „Eiskristalle unterschiedlich groß, nicht immer gleiche Bausteine“) ----------
   Jeder Kristall ist ein Einzelstück: Größe 3–24 px (viele kleine, wenige große), drei Wuchsformen – Plättchen (Sechseck mit Facetten),
   Schneeflocke (sechs Arme mit Seitenästen, Zahl/Länge zufällig) und Nadel-Büschel (3–5 ungleich lange Spitzen nach außen).
   Kristalle wachsen sichtbar heran, Raureif sitzt auf der ECHTEN Oberkante gefrorener Elemente (czTopAt, auch schräg) und wandert mit,
   beim Zerspringen fliegen sie weg, danach tauen sie ab (schrumpfen, werden durchsichtig, tropfen). Lebenszeit in C.ice. */
const CZ_ICE = { max: 180, life: [4.5, 7], melt: 1.6 };
function czIceAdd(C, at, o = {}) {
  if (!C.ice) C.ice = []; if (C.ice.length >= CZ_ICE.max) C.ice.shift();
  const r = o.r || 3 + 21 * Math.pow(Math.random(), 2.2), k = o.kind || (r > 12 ? pick(['flake', 'flake', 'plate', 'needle']) : pick(['plate', 'needle', 'flake', 'plate']));
  const cr = Object.assign({ r, kind: k, rot: Math.random() * Math.PI, t0: performance.now(), life: czR(...CZ_ICE.life), seed: Math.random() * 1000, vx: 0, vy: 0, vr: 0, free: false,
    arms: 6, br: 1 + Math.floor(Math.random() * 3), spikes: 3 + Math.floor(Math.random() * 3), tint: Math.random() }, at);
  C.ice.push(cr); return cr;
}
/* Raureif auf einem Element: Kristalle entlang der Oberkante (Nadeln/Plättchen nach oben) und ein paar kleine auf der Fläche */
function czIceFrost(C, el) {
  const sp = czTopSpan(C, el); if (!sp) return; const w = sp.x2 - sp.x1, n = clamp(Math.round(w / 12), 3, 16), R = taktRect(el);
  for (let i = 0; i < n; i++) { const u = (i + Math.random() * .8) / n; czIceAdd(C, { el, u, edge: true }, { r: 3 + 13 * Math.pow(Math.random(), 1.8), kind: Math.random() < .55 ? 'needle' : pick(['plate', 'flake']) }); }
  for (let i = 0; i < Math.min(6, Math.round(w * R.height / 3000)); i++) czIceAdd(C, { el, u: Math.random(), v: czR(.2, .9) }, { r: czR(2, 7), kind: pick(['plate', 'flake']) });
}
function czIceStep(C, dt) {
  if (!C.ice || !C.ice.length) return; const now = performance.now();
  C.ice = C.ice.filter(cr => { const age = (now - cr.t0) / 1000; if (age > cr.life) return false;
    if (cr.el && !cr.free && (!cr.el.isConnected)) { cr.free = true; }
    if (cr.free) { cr.vy += 900 * dt; cr.x += cr.vx * dt; cr.y += cr.vy * dt; cr.rot += cr.vr * dt; if (cr.y > innerHeight + 30) return false; }
    if (age > cr.life - CZ_ICE.melt && Math.random() < dt * .8 * (cr.r / 10)) { const p = czIcePos(C, cr); if (p) C.parts.push({ k: 'drop', x: p[0], y: p[1] + cr.r * .5, vx: 0, vy: 30, g: 900, life: .5, r: 1.2, c: '#bfeeff' }); }   // taut → tropft
    return true; });
}
/* Kristalle eines Elements lösen sich (Zerspringen): fliegen mit Schwung weg und fallen */
function czIceBurst(C, el, x, y) {
  (C.ice || []).forEach(cr => { if (cr.el !== el || cr.free) return; const p = czIcePos(C, cr); if (!p) return; cr.free = true; cr.x = p[0]; cr.y = p[1]; const a = Math.atan2(cr.y - y, cr.x - x) + czR(-.5, .5), v = czR(120, 360) / Math.sqrt(cr.r / 6 + .5); cr.vx = Math.cos(a) * v; cr.vy = Math.sin(a) * v - 160; cr.vr = czR(-8, 8); cr.life = Math.min(cr.life, (performance.now() - cr.t0) / 1000 + czR(1.2, 2.2)); });
}
function czIcePos(C, cr) {
  if (cr.free || !cr.el) return [cr.x, cr.y];
  const sp = czTopSpan(C, cr.el); if (!sp) return null; const x = sp.x1 + cr.u * (sp.x2 - sp.x1);
  if (cr.edge) { const y = czTopAt(C, cr.el, x); return y == null ? null : [x, y]; }
  const R = taktRect(cr.el); return [x, R.top + (cr.v || .5) * R.height];
}
function czIceDraw(c, C, ts, f) {
  if (!C.ice || !C.ice.length) return; const now = performance.now();
  C.ice.forEach(cr => {
    const p = czIcePos(C, cr); if (!p) return; const age = (now - cr.t0) / 1000, grow = Math.min(1, age * 1000 / (180 + cr.r * 28)), melt = clamp((cr.life - age) / CZ_ICE.melt, 0, 1);
    const s = cr.r * (grow < 1 ? 1 - Math.pow(1 - grow, 3) : 1) * (.55 + .45 * melt), al = f * melt * (.75 + .25 * Math.sin(ts / 260 + cr.seed));
    if (s < .6 || al < .03) return;
    const blue = cr.tint < .5 ? '170,240,255' : '205,250,255';
    c.save(); c.translate(p[0], p[1]); c.rotate(cr.kind === 'needle' && cr.edge && !cr.free ? 0 : cr.rot); c.globalAlpha = al; c.lineCap = 'round'; c.lineJoin = 'round';
    if (cr.kind === 'plate') {   // Sechseck-Plättchen mit Facetten und Glanzkante
      c.fillStyle = `rgba(${blue},.55)`; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(.8, s / 8);
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(Math.cos(a) * s, Math.sin(a) * s); } c.closePath(); c.fill(); c.stroke();
      if (s > 5) { c.strokeStyle = 'rgba(120,200,240,.6)'; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(Math.cos(a) * s * .55, Math.sin(a) * s * .55); c.lineTo(-Math.cos(a) * s * .55, -Math.sin(a) * s * .55); } c.stroke(); }
    } else if (cr.kind === 'flake') {   // Schneeflocke: Arme mit Seitenästen, Länge je Arm leicht verschieden
      c.strokeStyle = `rgba(${blue},.95)`; c.lineWidth = Math.max(.9, s / 9); c.beginPath();
      for (let i = 0; i < cr.arms; i++) { const a = i * Math.PI * 2 / cr.arms, L = s * (.82 + .18 * Math.sin(cr.seed + i * 1.7)), ca = Math.cos(a), sa = Math.sin(a);
        c.moveTo(0, 0); c.lineTo(ca * L, sa * L);
        for (let b = 1; b <= cr.br; b++) { const d = L * (b / (cr.br + 1)), bl = L * .38 * (1 - b / (cr.br + 2)); [-1, 1].forEach(sg => { const ba = a + sg * .75; c.moveTo(ca * d, sa * d); c.lineTo(ca * d + Math.cos(ba) * bl, sa * d + Math.sin(ba) * bl); }); } }
      c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(0, 0, Math.max(.8, s * .14), 0, Math.PI * 2); c.fill();
    } else {   // Nadel-Büschel: ungleich lange Spitzen, am Rand nach oben/außen
      const up = cr.edge && !cr.free; c.fillStyle = `rgba(${blue},.8)`; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .7;
      for (let i = 0; i < cr.spikes; i++) { const spread = up ? Math.PI * .7 : Math.PI * 2, a = (up ? -Math.PI / 2 - spread / 2 : 0) + spread * (i + .5) / cr.spikes + Math.sin(cr.seed + i) * .15, L = s * (.55 + .45 * Math.abs(Math.sin(cr.seed * 1.3 + i * 2.1))), wb = Math.max(.8, s * .12);
        const ca = Math.cos(a), sa = Math.sin(a), nx = -sa * wb, ny = ca * wb; c.beginPath(); c.moveTo(nx, ny); c.lineTo(ca * L, sa * L); c.lineTo(-nx, -ny); c.closePath(); c.fill(); c.stroke(); }
    }
    c.restore();
  });
}
