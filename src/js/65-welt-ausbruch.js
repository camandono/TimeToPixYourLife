/* ================= AUSBRUCH IN DIE ECHTE WELT (v3.308, Wunsch von Andi) – nur Entwicklermodus =================
   Das Magische Tor wurde schon durchquert, das Pixelmonster ist draußen. Jetzt der nächste Schritt: Es springt (erst nach oben,
   dann auf DICH zu, immer größer) gegen das echte Glas des Handys. Erster Aufprall: kleine Risse, es prallt benommen zurück.
   Zweiter Anlauf: das Glas zerspringt, Scherben fliegen dir entgegen, ein Loch entsteht. Das Pixelmonster rutscht durchs Loch
   und kommt als 3D-FIGUR heraus (dieselben Bauteile wie 3DPX: `_dpx.drv.buildPixelmonDriver`, Farben `DPX_COL`) – nach der
   durchgehenden 2D-Welt endlich in der echten Menschenwelt. Es bleibt AUSB.stay Sekunden, dreht sich, zieht sich zurück,
   das Loch schließt sich, die Risse heilen, die Pixel-Figur ist wieder da.
   - Start: DEV-Pult → Reiter „Draußen“ → „Ausbruch in die echte Welt (3D)“ (`walkDevRun` → `walkAusbruchStart`). Ist das Tor zu,
     öffnet `walkDevGo` es erst. Ohne Entwicklermodus passiert nichts.
   - Ebenen (alle pointer-events: none, die App bleibt bedienbar): Rück-Leinwand (Loch, Pixel-Sprite, Risse) · WebGL-Leinwand
     (3D-Figur, durchsichtig) · Vorder-Leinwand (Scherben, Funken, Blitze). Dazu ein kleiner ■-Knopf oben rechts (Esc geht auch).
   - Die 2D-Figur draußen ist währenddessen unsichtbar (`o.hidden`) und wird danach per `walkPoof` zurückgesetzt. Endet der
     Ausflug (Tor zu, Zeit um), räumt die Animation sofort auf.
   - Zeiten (Sekunden) stehen in AUSB; die Verweildauer der 3D-Figur ist AUSB.stay. */
const AUSB = { crouch: .6, hit1: 1.45, rec1: 2.25, crouch2: 2.85, hit2: 3.4, brk: 3.75, shrink: 4.3, emerge: 4.55, emergeDur: 1.4, stay: 7, leaveDur: .85, closeDur: .8 };
let _ausb = null;

const ausbE3 = u => 1 - Math.pow(1 - u, 3);
const ausbI3 = u => u * u * u;
const ausbIO = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const ausbLerp = (x, y, u) => x + (y - x) * u;
function ausbRng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function ausbBuzz(p) { if (typeof quietBuzz === 'function') quietBuzz(p); }

/* ---------- Start ---------- */
function walkAusbruchStart(o, ts) {
  if (_ausb) return true;
  if (!S.dev) { toast('Nur im Entwicklermodus.'); return false; }
  const w = _wk, p = S.pet;
  if (!w || w.phase !== 'out' || !w.o || w.o !== o) { toast('Das Pixelmonster muss erst draußen sein.'); return false; }
  if (!p || p.stage < 1) { toast('Dafür braucht es ein geschlüpftes Pixelmonster.'); return false; }
  const a = _ausb = { o, p, raf: 0, ended: false, hid: false };
  dpxLoad().then(T => { if (_ausb === a && !a.ended) ausbBegin(a, T); }).catch(e => { logErr('ausb:3d', e); toast('3D konnte nicht geladen werden.'); ausbEnd(a, 'err'); });
  return true;
}

function ausbBegin(a, T) {
  const o = a.o, p = a.p, w = _wk;
  if (!w || w.o !== o || w.phase !== 'out') return ausbEnd(a, 'walk');
  const vw = a.vw = innerWidth, vh = a.vh = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  const mk = (id, z) => { const c = document.createElement('canvas'); c.id = id; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${z}`; document.body.appendChild(c); return c; };
  a.cvB = mk('ausbB', 9000); a.c3 = mk('ausb3d', 9001); a.cvF = mk('ausbF', 9002);
  [a.cvB, a.cvF].forEach(c => { c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr); });
  a.bctx = a.cvB.getContext('2d'); a.fctx = a.cvF.getContext('2d'); a.bctx.setTransform(dpr, 0, 0, dpr, 0, 0); a.fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  /* 3D-Szene (wie im 3DPX-Viewer, aber mit durchsichtigem Hintergrund) */
  const key = DPX_COL[p.line] ? p.line : 'glut', col = DPX_COL[key], D = _dpx.drv;
  a.col = col;
  try {
    const r = a.r = new T.WebGLRenderer({ canvas: a.c3, antialias: true, alpha: true }); r.setClearColor(0x000000, 0); r.setPixelRatio(dpr); r.setSize(vw, vh, false);
    const sc = a.sc = new T.Scene(), cam = a.cam = new T.PerspectiveCamera(32, vw / vh, .05, 80), piv = a.piv = new T.Group(); sc.add(piv);
    sc.add(new T.HemisphereLight(0xffffff, 0x554477, 1.5));
    const d1 = new T.DirectionalLight(0xffffff, 2.2); d1.position.set(1.5, 2.5, 3); sc.add(d1);
    const d2 = new T.DirectionalLight(0x88aaff, .9); d2.position.set(-3, 1, -3); sc.add(d2);
    const m = a.model = D.buildPixelmonDriver(key, D.paletteFromHex(col[0], col[1], col[2]), { stage: clamp(Math.round(p.stage || 6), 1, 10) });
    const b = new T.Box3().setFromObject(m), sz = a.sz = b.getSize(new T.Vector3()); m.position.sub(b.getCenter(new T.Vector3()));
    piv.add(m); piv.visible = false; a.bones = ausbBones(m);
    const fin = Math.min(.46, .8 * vw * sz.y / (vh * Math.max(.01, sz.x))), tn = Math.tan(16 * Math.PI / 180);
    a.dist = sz.y / (fin * 2 * tn); a.upp = 2 * a.dist * tn / vh; cam.position.set(0, 0, a.dist); cam.lookAt(0, 0, 0);
  } catch (e) { logErr('ausb:gl', e); toast('3D konnte nicht gestartet werden.'); return ausbEnd(a, 'err'); }
  /* Pixel-Sprite der 2D-Figur (Kopie der letzten Pose) und Startpunkt */
  const img = a.img = document.createElement('canvas'); img.width = W; img.height = H; img.getContext('2d').drawImage(o.off, 0, 0);
  const k = o.k || 3, SPY = 36;   // Sprite-Mittelpunkt (40, 36); Füße = Zeile GROUND
  a.s0 = { cx: o.x, cy: o.y - (GROUND - SPY) * k, ks: k };
  a.hole = { x: vw / 2, y: vh * .4 }; a.fin = { x: vw / 2, y: vh * .52 }; a.holeR = Math.min(vw, vh) * .42;
  a.ksHit1 = vh * .5 / H; a.ksHit2 = a.ksHit1 * 1.22; a.rec = { x: vw * .5, y: vh * .66, ks: a.ksHit1 * .42 };
  a.rnd = ausbRng(4242); a.holePoly = ausbHolePoly(a.rnd, a.holeR);
  const T0 = AUSB, tl = a.T = Object.assign({}, T0); tl.settle = tl.emerge + tl.emergeDur; tl.leave0 = tl.settle + tl.stay; tl.leave1 = tl.leave0 + tl.leaveDur; tl.close0 = tl.leave1 + .1; tl.end = tl.close0 + tl.closeDur;
  /* ■-Knopf und Esc */
  const btn = a.btn = document.createElement('button'); btn.type = 'button'; btn.textContent = '■'; btn.setAttribute('aria-label', 'Animation beenden');
  btn.style.cssText = 'position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:9003;width:38px;height:38px;border-radius:8px;border:1px solid rgba(255,255,255,.5);background:rgba(0,0,0,.55);color:#fff;font:16px/1 monospace;pointer-events:auto';
  btn.onclick = () => ausbEnd(a, 'stop'); document.body.appendChild(btn);
  a.onKey = e => { if (e.key === 'Escape') ausbEnd(a, 'esc'); }; document.addEventListener('keydown', a.onKey);
  o.hidden = true; a.hid = true; sfx('boing');
  a.t0 = a.last = performance.now(); a.raf = requestAnimationFrame(ausbFrame);
}

function ausbEnd(a, why) {
  if (!a || a.ended) return; a.ended = true;
  if (a.raf) cancelAnimationFrame(a.raf);
  document.removeEventListener('keydown', a.onKey);
  try { if (a.model) dpxFree(a.model); if (a.r) { a.r.dispose(); a.r.forceContextLoss(); } } catch (e) { logErr('ausb:free', e); }
  [a.cvB, a.c3, a.cvF, a.btn].forEach(el => { if (el) el.remove(); });
  if (_ausb === a) _ausb = null;
  const w = _wk, o = a.o;
  if (a.hid && w && w.o === o) { o.hidden = false; try { walkPoof(o, o.plat); } catch (e) { logErr('ausb:poof', e); } }
  if (why === 'done' && S.pet) toast(`🏠 ${walkSay('ist wieder in der Pixelwelt – das Glas ist heil.')}`, 3200);
}

function ausbFrame(ts) {
  const a = _ausb; if (!a || a.ended) return;
  a.raf = requestAnimationFrame(ausbFrame);
  try {
    const gap = ts - a.last; a.last = ts; if (gap > 250) a.t0 += gap - 16;   // App im Hintergrund: Zeit steht still
    const w = _wk; if (!w || w.o !== a.o || w.phase !== 'out') return ausbEnd(a, 'walk');
    if (Math.abs(innerWidth - a.vw) > 80 || Math.abs(innerHeight - a.vh) > 120) return ausbEnd(a, 'resize');
    a.o.hidden = true;
    const t = (ts - a.t0) / 1000; if (t >= a.T.end) return ausbEnd(a, 'done');
    ausbDraw(a, t);
  } catch (e) { logErr('ausb:frame', e); ausbEnd(a, 'err'); }
}

/* ---------- Risse, Loch, Scherben, Funken (Geometrie einmal erzeugen) ---------- */
function ausbCracks(cx, cy, reach, rnd) {
  const n = 9 + Math.floor(rnd() * 4), a0 = rnd() * 6.2832, lines = [], rays = [];
  for (let i = 0; i < n; i++) {
    let ang = a0 + i * 6.2832 / n + (rnd() - .5) * .35, d = 0, x = cx, y = cy; const pts = [[x, y, 0]], L = reach * (.55 + rnd() * .45);
    while (d < L) {
      const st = 14 + rnd() * 26; ang += (rnd() - .5) * .38; x += Math.cos(ang) * st; y += Math.sin(ang) * st; d += st; pts.push([x, y, d]);
      if (rnd() < .22 && d > 30) {   // Seitenriss
        let bx = x, by = y, ba = ang + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .5), bd = d; const bl = bd + 20 + rnd() * L * .25, bp = [[x, y, d]];
        while (bd < bl) { const s2 = 10 + rnd() * 18; ba += (rnd() - .5) * .5; bx += Math.cos(ba) * s2; by += Math.sin(ba) * s2; bd += s2; bp.push([bx, by, bd]); }
        lines.push(bp);
      }
    }
    lines.push(pts); rays.push(pts);
  }
  const rings = 3 + Math.floor(rnd() * 2);
  for (let j = 1; j <= rings; j++) {   // Ring-Risse verbinden benachbarte Strahlen
    const rr = reach * j / (rings + .6), ring = [];
    rays.forEach(pts => { const q = pts.find(pt => pt[2] >= rr); if (q) ring.push([q[0] + (rnd() - .5) * 6, q[1] + (rnd() - .5) * 6, rr]); });
    for (let i = 0; i < ring.length; i++) { const A = ring[i], B = ring[(i + 1) % ring.length]; if (rnd() < .2) continue; lines.push([A, [(A[0] + B[0]) / 2 + (rnd() - .5) * 8, (A[1] + B[1]) / 2 + (rnd() - .5) * 8, rr], B]); }
  }
  return lines;
}
function ausbDrawCracks(c, lines, R, alpha) {
  if (!lines || R <= 0 || alpha <= 0) return;
  c.save(); c.globalAlpha = alpha; c.lineCap = 'round'; c.lineJoin = 'round';
  [['rgba(0,0,0,.5)', 3.2, 0], ['rgba(255,255,255,.9)', 1.3, .8]].forEach(([col, wd, off]) => {
    c.strokeStyle = col; c.lineWidth = wd; c.beginPath();
    lines.forEach(pts => {
      let on = false;
      for (let k = 0; k < pts.length; k++) {
        const q = pts[k];
        if (q[2] > R) { if (on && k > 0) { const pr = pts[k - 1], f = (R - pr[2]) / (q[2] - pr[2]); if (f > 0) c.lineTo(pr[0] + off + (q[0] - pr[0]) * f, pr[1] + off + (q[1] - pr[1]) * f); } break; }
        if (!on) { c.moveTo(q[0] + off, q[1] + off); on = true; } else c.lineTo(q[0] + off, q[1] + off);
      }
    });
    c.stroke();
  });
  c.restore();
}
function ausbHolePoly(rnd, R) {
  const n = 16, v = [];
  for (let i = 0; i < n; i++) { const ang = i * 6.2832 / n + (rnd() - .5) * .25, rr = R * (i % 2 ? .62 + rnd() * .2 : .92 + rnd() * .3); v.push([Math.cos(ang) * rr, Math.sin(ang) * rr]); }
  return v;
}
function ausbHole(c, a, u, t) {
  if (u <= 0) return;
  const v = a.holePoly, x0 = a.hole.x, y0 = a.hole.y, R = a.holeR;
  const path = () => { c.beginPath(); v.forEach((q, i) => { const x = x0 + q[0] * u, y = y0 + q[1] * u; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); };
  c.save(); path();
  const g = c.createRadialGradient(x0, y0, 0, x0, y0, R * 1.25 * u + 1); g.addColorStop(0, '#04020a'); g.addColorStop(.6, '#120a22'); g.addColorStop(1, '#40306a');
  c.fillStyle = g; c.fill(); c.clip();
  c.globalAlpha = .12 * u; c.fillStyle = '#ffe6a8';   // warmes Licht der echten Welt
  for (let i = 0; i < 7; i++) { const an = t * .35 + i * .8976, wd = .16; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(an - wd) * R * 1.6, y0 + Math.sin(an - wd) * R * 1.6); c.lineTo(x0 + Math.cos(an + wd) * R * 1.6, y0 + Math.sin(an + wd) * R * 1.6); c.closePath(); c.fill(); }
  c.restore();
  c.save(); path(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,236,190,.95)'; c.lineWidth = 2.5; c.stroke(); c.restore();
}
function ausbShards(a) {
  const r = a.rnd, out = [];
  for (let i = 0; i < 24; i++) {
    const ang = r() * 6.2832, rad = a.holeR * (.2 + r() * .95), sz = 16 + r() * 34;
    out.push({ x: a.hole.x + Math.cos(ang) * rad, y: a.hole.y + Math.sin(ang) * rad, dx: Math.cos(ang), dy: Math.sin(ang), spd: 90 + r() * 330, rot: r() * 6.28, vr: (r() - .5) * 9, pts: [[0, -sz], [sz * (.5 + r() * .5), sz * (.4 + r() * .5)], [-sz * (.4 + r() * .6), sz * (.3 + r() * .5)]] });
  }
  return out;
}
function ausbSparks(a) {
  const r = a.rnd, cols = ['#ffffff', a.col[0], a.col[1], a.col[2], '#ffe14f'], out = [];
  for (let i = 0; i < 40; i++) { const ang = r() * 6.2832, sp = 80 + r() * 300; out.push({ vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, life: .7 + r() * .7, c: cols[i % cols.length], sz: 4 + Math.floor(r() * 4) }); }
  return out;
}

/* ---------- Leben in der 3D-Figur: Körperteile per Name bewegen (arm-left/right, foot-left/right, head, eye-left/right, wing-*, tail, ear) ---------- */
function ausbBones(m) {
  const B = { arms: [], feet: [], wings: [], tails: [], eyes: [], ears: [], head: null }, sv = (o, side) => ({ o, r: o.rotation.clone(), p: o.position.clone(), s: o.scale.clone(), side: side || 0 });
  m.traverse(o => {
    const n = o.name || '';
    if (n === 'head') B.head = sv(o);
    else if (n === 'arm-left' || n === 'arm-right') B.arms.push(sv(o, n === 'arm-left' ? 1 : -1));
    else if (n === 'foot-left' || n === 'foot-right') B.feet.push(sv(o, n === 'foot-left' ? 1 : -1));
    else if (n === 'wing-left' || n === 'wing-right') B.wings.push(sv(o, n === 'wing-left' ? 1 : -1));
    else if (n === 'eye-left' || n === 'eye-right') B.eyes.push(sv(o));
    else if (n === 'ear') B.ears.push(sv(o, B.ears.length % 2 ? -1 : 1));
    else if (n === 'tail') B.tails.push(sv(o));
  });
  return B;
}
/* Liefert { sq: Quetschen/Strecken des Körpers, hop: Hüpfhöhe in Pixel } und stellt die Körperteile für Zeit t ein. */
function ausbLife(a, t) {
  const T = a.T, B = a.bones, vh = a.vh; if (!B) return { sq: 0, hop: 0 };
  const win = (t0, t1) => Math.sin(Math.PI * clamp((t - t0) / (t1 - t0), 0, 1));
  const emerging = t < T.settle, em = emerging ? 1 - ausbIO(clamp((t - T.emerge - .7) / .7, 0, 1)) : 0;   // wildes Zappeln beim Herauskommen, klingt ab
  const wv = Math.max(win(T.settle + .4, T.settle + 2.6), win(T.leave0 - 1.8, T.leave0 + .3)), ca = t - T.settle;   // Winken: Hallo und Tschüss
  B.arms.forEach(b => {
    let x = b.r.x + Math.sin(t * 2.3 + b.side) * .06, z = b.r.z + b.side * .05 * Math.sin(t * 2.1);
    x += em * Math.sin(t * 13 + b.side) * .5; z += b.side * em * (1.3 + Math.sin(t * 16 + b.side * 2) * .8);
    if (b.side > 0 && wv > 0) { x = ausbLerp(x, -.15, wv); z = ausbLerp(z, b.r.z + 1.9 + Math.sin(t * 14) * .35, wv); }
    b.o.rotation.set(x, b.r.y, z);
  });
  B.feet.forEach(b => { const k = Math.max(0, Math.sin(t * (emerging ? 12 : 4) + (b.side > 0 ? 0 : Math.PI))) * (.04 * em + .008); b.o.position.set(b.p.x, b.p.y + k, b.p.z + k * .6); });
  if (B.head) { const h = B.head, nod = win(T.settle + .4, T.settle + 2.6) * Math.sin(t * 7) * .12; h.o.rotation.set(h.r.x + Math.sin(t * 2.1) * .08 + nod + em * Math.sin(t * 9) * .15, h.r.y + Math.sin(t * 1.1) * .45 * (1 - em * .6), h.r.z + Math.sin(t * 1.7) * .07 + em * Math.sin(t * 8) * .12); }
  const bl = (t % 2.7) < .13 ? 1 : 0, wide = em * .18;   // Blinzeln, beim Herauskommen große Augen
  B.eyes.forEach(b => b.o.scale.set(b.s.x * (1 + wide), b.s.y * (1 + wide) * (1 - .9 * bl), b.s.z));
  B.wings.forEach(b => { b.o.rotation.set(b.r.x, b.r.y, b.r.z + b.side * Math.sin(t * 18) * .5 * (em + .1)); });
  B.tails.forEach(b => { b.o.rotation.set(b.r.x, b.r.y + Math.sin(t * 7) * .5 * (.45 + em), b.r.z); });
  B.ears.forEach(b => { b.o.rotation.set(b.r.x, b.r.y, b.r.z + b.side * Math.sin(t * 3 + 1) * .12); });
  /* Körper: Strecken beim Herausschießen, federndes Landen, Atmen, kleine Hüpfer */
  let sq = -.1 * (emerging ? (1 - ausbE3(clamp((t - T.emerge) / T.emergeDur, 0, 1))) : 0) + .02 * Math.sin(t * 2.6), hop = 0;
  if (ca >= 0) sq += .18 * Math.exp(-6 * ca) * Math.cos(24 * ca);
  if (ca > 2.9 && t < T.leave0) { const hu = ((ca - 2.9) % 2.6) / .55; if (hu < 1) { hop = Math.sin(Math.PI * hu) * vh * .035; sq -= .04 * Math.sin(Math.PI * hu); } }
  return { sq, hop };
}

/* ---------- Pose der Pixel-Figur (reine Funktion der Zeit) ---------- */
function ausbPose(a, t) {
  const T = a.T, s0 = a.s0, h = a.hole, k1 = a.ksHit1, k2 = a.ksHit2, r1 = a.rec, vh = a.vh;
  if (t < T.crouch) { const u = ausbE3(clamp(t / T.crouch, 0, 1)); return { cx: s0.cx, cy: s0.cy, ks: s0.ks, sq: .32 * u, foot: 1, rot: 0, al: 1 }; }
  if (t < T.hit1) {
    const u = (t - T.crouch) / (T.hit1 - T.crouch), e = Math.pow(u, 1.7);
    return { cx: ausbLerp(s0.cx, h.x, e), cy: ausbLerp(s0.cy, h.y, e) - Math.sin(Math.PI * u) * vh * .15, ks: s0.ks * Math.pow(k1 / s0.ks, e), sq: ausbLerp(.32, -.12, Math.min(1, u * 3)), foot: 0, rot: 0, al: 1, jump: 1 };
  }
  if (t < T.rec1) {
    const u = (t - T.hit1) / (T.rec1 - T.hit1), eo = ausbE3(u);
    return { cx: ausbLerp(h.x, r1.x, eo), cy: ausbLerp(h.y, r1.y, eo) - Math.sin(Math.PI * u) * vh * .03, ks: ausbLerp(k1, r1.ks, eo), sq: .3 * (1 - Math.min(1, u * 3)), foot: 0, rot: Math.sin(u * 14) * .1 * (1 - u), al: 1, dazed: 1 };
  }
  if (t < T.crouch2) { const u = (t - T.rec1) / (T.crouch2 - T.rec1); return { cx: r1.x + Math.sin(t * 70) * 2 * u, cy: r1.y, ks: r1.ks, sq: .32 * ausbE3(u), foot: 1, rot: 0, al: 1, dazed: t < T.rec1 + .4 ? 1 : 0 }; }
  if (t < T.hit2) {
    const u = (t - T.crouch2) / (T.hit2 - T.crouch2), e = Math.pow(u, 1.5);
    return { cx: ausbLerp(r1.x, h.x, e), cy: ausbLerp(r1.y, h.y, e) - Math.sin(Math.PI * u) * vh * .07, ks: r1.ks * Math.pow(k2 / r1.ks, e), sq: ausbLerp(.32, -.14, Math.min(1, u * 3)), foot: 0, rot: 0, al: 1, jump: 1 };
  }
  if (t < T.brk) { const u = (t - T.hit2) / (T.brk - T.hit2); return { cx: h.x, cy: h.y, ks: k2 * (1 + .025 * Math.sin(u * 20)), sq: .3 * (1 - u) + .05, foot: 0, rot: 0, al: 1 }; }
  if (t < T.shrink) { const u = (t - T.brk) / (T.shrink - T.brk), e = ausbIO(u); return { cx: h.x, cy: h.y + u * a.vh * .01, ks: k2 * (1 - e) + k2 * .03 * (1 - u), sq: 0, foot: 0, rot: u * 3.1, al: 1 - u * .3 }; }
  return null;
}
function ausbSprite(c, img, ps) {
  const dy = ps.foot ? ps.sq * (GROUND - 36) * ps.ks : 0;
  c.save(); c.globalAlpha = ps.al; c.translate(ps.cx, ps.cy + dy); if (ps.rot) c.rotate(ps.rot); c.scale(1 + ps.sq, 1 - ps.sq); c.imageSmoothingEnabled = false;
  c.drawImage(img, -40 * ps.ks, -36 * ps.ks, W * ps.ks, H * ps.ks); c.restore();
}

/* ---------- Ein Bild ---------- */
function ausbDraw(a, t) {
  const T = a.T, vw = a.vw, vh = a.vh, bc = a.bctx, fc = a.fctx, hl = a.hole, name = (S.pet && S.pet.name) || 'Dein Pixelmonster';
  bc.clearRect(0, 0, vw, vh); fc.clearRect(0, 0, vw, vh);
  if (!a.e1 && t >= T.hit1) { a.e1 = 1; a.crk1 = ausbCracks(hl.x, hl.y, Math.min(vw, vh) * .3, ausbRng(11)); sfx('crack'); ausbBuzz(30); }
  if (!a.e2 && t >= T.hit2) { a.e2 = 1; a.crk2 = ausbCracks(hl.x, hl.y, Math.hypot(vw, vh) * .62, ausbRng(23)); sfx('shatter'); ausbBuzz([40, 30, 90]); }
  if (!a.e3 && t >= T.brk) { a.e3 = 1; a.shards = ausbShards(a); }
  if (!a.e4 && t >= T.emerge) { a.e4 = 1; a.spk = ausbSparks(a); sfx('evolve'); ausbBuzz(50); toast(`🌍 ${esc(name)}: „Endlich – die echte Welt!“`, 3200); }
  if (!a.e5 && t >= T.leave0) { a.e5 = 1; sfx('swoosh'); }
  const closeU = ausbIO(clamp((t - T.close0) / (T.end - T.close0), 0, 1)), fade = 1 - closeU, holeU = ausbE3(clamp((t - T.brk) / .6, 0, 1)) * (1 - closeU);
  /* Rück-Leinwand: Loch → Sprite (Schweif) → Risse (das Glas liegt davor) */
  ausbHole(bc, a, holeU, t);
  const ps = ausbPose(a, t);
  if (ps) {
    if (ps.jump) for (let k = 3; k >= 1; k--) { const pk = ausbPose(a, t - .035 * k); if (pk) { pk.al = .22 / k; ausbSprite(bc, a.img, pk); } }
    ausbSprite(bc, a.img, ps);
    if (ps.dazed) for (let i = 0; i < 4; i++) { const an = t * 6 + i * 1.5708, sx = ps.cx + Math.cos(an) * ps.ks * 14, sy = ps.cy - ps.ks * 26 + Math.sin(an) * ps.ks * 4, z = Math.max(3, Math.round(ps.ks * 1.1)); fc.fillStyle = '#1a1030'; fc.fillRect(sx - z - 1, sy - 1, z * 2 + 2, z + 2); fc.fillRect(sx - 1, sy - z - 1, z + 2, z * 2 + 2); fc.fillStyle = '#ffe14f'; fc.fillRect(sx - z, sy, z * 2, z); fc.fillRect(sx, sy - z, z, z * 2); }
  }
  if (a.crk1) { const f = clamp((t - T.hit1) / .35, 0, 1); ausbDrawCracks(bc, a.crk1, Math.min(vw, vh) * .3 * ausbE3(f) + 1, fade); }
  if (a.crk2) {
    const reach = Math.hypot(vw, vh) * .62, f = clamp((t - T.hit2) / .5, 0, 1), R = reach * ausbE3(f) + 1;
    const hz = bc.createRadialGradient(hl.x, hl.y, 0, hl.x, hl.y, reach * .5); hz.addColorStop(0, 'rgba(255,255,255,.12)'); hz.addColorStop(1, 'rgba(255,255,255,0)'); bc.save(); bc.globalAlpha = fade * f; bc.fillStyle = hz; bc.fillRect(0, 0, vw, vh); bc.restore();
    ausbDrawCracks(bc, a.crk2, R, fade);
  }
  /* 3D-Figur */
  const piv = a.piv, sz = a.sz;
  if (t >= T.emerge && t < T.leave1) {
    let s, px, py, z, yaw, pit;
    const stayYaw = tt => Math.sin((tt - T.settle) * .9) * .5 + ausbIO(clamp((tt - T.settle - .3) / 1.3, 0, 1)) * 6.2832;
    if (t < T.settle) { const q = ausbE3(clamp((t - T.emerge) / T.emergeDur, 0, 1)); s = ausbLerp(.04, 1, q) * (1 + .08 * Math.sin(q * Math.PI)); px = ausbLerp(hl.x, a.fin.x, q); py = ausbLerp(hl.y, a.fin.y, q); z = ausbLerp(-3.2 * sz.y, 0, q); yaw = -(1 - q) * Math.PI * 3; pit = .12 * (1 - q) + .06; }
    else if (t < T.leave0) { s = 1 + .025 * Math.sin(t * 2.2); px = a.fin.x; py = a.fin.y + Math.sin(t * 1.8) * 6; z = 0; yaw = stayYaw(t); pit = .08; }
    else { const q = ausbI3(clamp((t - T.leave0) / (T.leave1 - T.leave0), 0, 1)); s = ausbLerp(1, .04, q); px = ausbLerp(a.fin.x, hl.x, q); py = ausbLerp(a.fin.y, hl.y, q); z = ausbLerp(0, -3.2 * sz.y, q); yaw = stayYaw(T.leave0) + q * 6.2832; pit = .08; }
    const lf = ausbLife(a, t); py -= lf.hop;
    piv.visible = true; piv.scale.set(s * (1 + lf.sq * .6), s * (1 - lf.sq), s * (1 + lf.sq * .6)); piv.position.set((px - vw / 2) * a.upp, -(py - vh / 2) * a.upp, z); piv.rotation.set(pit, yaw, 0);
  } else piv.visible = false;
  a.r.render(a.sc, a.cam);
  /* Vorder-Leinwand: Scherben, Funken, Ring, Blitze */
  if (a.shards) {
    const age = t - T.brk;
    if (age >= 0 && age < 1.6) a.shards.forEach(sh => {
      const dist = sh.spd * age * (1 + age), x = sh.x + sh.dx * dist, y = sh.y + sh.dy * dist + age * age * 260, sc = 1 + age * 2.4;
      fc.save(); fc.globalAlpha = clamp(1 - age / 1.6, 0, 1); fc.translate(x, y); fc.rotate(sh.rot + sh.vr * age); fc.scale(sc, sc);
      fc.beginPath(); sh.pts.forEach((q, i) => { if (i) fc.lineTo(q[0], q[1]); else fc.moveTo(q[0], q[1]); }); fc.closePath();
      fc.fillStyle = 'rgba(200,230,255,.30)'; fc.fill(); fc.strokeStyle = 'rgba(255,255,255,.9)'; fc.lineWidth = 1.5 / sc; fc.stroke(); fc.restore();
    });
  }
  if (a.spk) {
    const age = t - T.emerge;
    if (age >= 0) {
      a.spk.forEach(sp => { if (age > sp.life) return; fc.globalAlpha = clamp(1 - age / sp.life, 0, 1); fc.fillStyle = sp.c; fc.fillRect(Math.round(hl.x + sp.vx * age), Math.round(hl.y + sp.vy * age + 140 * age * age), sp.sz, sp.sz); });
      fc.globalAlpha = 1;
      if (age < .9) { fc.save(); fc.globalAlpha = (1 - age / .9) * .7; fc.strokeStyle = '#ffffff'; fc.lineWidth = 6 * (1 - age / .9) + 1; fc.beginPath(); fc.arc(hl.x, hl.y, age * vw * 1.1, 0, 6.2832); fc.stroke(); fc.restore(); }
    }
  }
  const fl = (t0, dur, mx) => t >= t0 && t < t0 + dur ? mx * (1 - (t - t0) / dur) : 0, fa = Math.max(fl(T.hit1, .22, .5), fl(T.hit2, .45, .95), fl(T.emerge, .3, .5));
  if (fa > 0) { fc.fillStyle = `rgba(255,255,255,${fa.toFixed(3)})`; fc.fillRect(0, 0, vw, vh); }
}
