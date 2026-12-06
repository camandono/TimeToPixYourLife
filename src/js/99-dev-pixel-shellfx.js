/* ================= DEV: GEHÄUSE-FX-TOOLKIT (v3.156) =================
 * Wiederverwendbare Bausteine für Effekte, die AUSSEN auf der Konsole passieren (Gehäuse, Knöpfe, Fugen, Luft davor)
 * – bewusst NICHT im Pixelraster: weich, realistisch, mit Glühen (additiv), Funkenstrichen, Lichtbögen, Rauch.
 * Das LCD-Glas bleibt dabei frei (Oberflächen-Schicht = Gerät minus LCD); Pixelmon und Display zeichnet weiter das Pixel-FX-System.
 *
 * Aufbau:  shxStart(owner, hooks) → st   (eigene rAF-Schleife, ein Vollbild-Canvas, z-index 95, pointer-events none)
 *          Zeit t = Sekunden seit owner.t0 (owner = _pfx des Pixel-FX-Effekts) → Pixelmon-Pose und Gehäuse laufen im Takt.
 *          shxStop(st) räumt ALLES weg (Canvas, fliegende Knöpfe, Wackeln, versteckte Knöpfe) – im def.cleanup aufrufen.
 * hooks:   frame(st, g, t, dt)  Logik je Bild: spawnen, st.glow / st.hotGlow / st.shake setzen, Knopf steuern
 *          under(ctx, g, t)     eigene Zeichnung unter Rauch und Funken (z. B. Sockel + Feder)
 * Geometrie g (Viewport-Pixel, jedes Bild neu gemessen → scrollfest, folgt dem Wackeln):
 *          g.r Gerät · g.rad Rundungen · g.lcd Glasfläche · g.bz Rahmen · g.hot { btn0.., dpadU/D/L/R/C, grill, led, bzTL.. } · g.sc Skalierung
 * Ebenen:  1 Oberfläche (clip: Gerät ohne LCD): Glühen, Lichtbögen · 2 Luft: Sockel, Rauch, Sparks, Druckwelle, Blitzlicht.
 * Regeln:  Gerät/Knöpfe werden nur über inline-Styles verändert (translate / visibility) und garantiert zurückgesetzt.
 *          „Bewegung reduzieren“ (pfxReduced): kein Wackeln, weniger Teilchen, kein Stroboskop, schwächeres Blitzlicht. */
const SHX_Z = 95;
const SHX_MAX_SPARKS = 260, SHX_MAX_SMOKE = 48;

/* ---------- Geometrie ---------- */
function shxRadii(el, w, h) { // CSS-Eckenradien (auch %/elliptisch, wie das Ei-Gehäuse) → [{x,y}] tl,tr,br,bl
  const cs = getComputedStyle(el), keys = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
  const one = (v, base) => { const n = parseFloat(v) || 0; return /%/.test(v) ? n * base / 100 : n; };
  const R = keys.map(k => { const p = String(cs[k] || '0').trim().split(/\s+/); return { x: one(p[0], w), y: one(p[1] || p[0], h) }; });
  const f = Math.min(1, w / Math.max(1, R[0].x + R[1].x), w / Math.max(1, R[3].x + R[2].x), h / Math.max(1, R[0].y + R[3].y), h / Math.max(1, R[1].y + R[2].y));
  return R.map(r => ({ x: r.x * f, y: r.y * f }));
}
function shxRR(ctx, x, y, w, h, R) { // gerundetes Rechteck mit elliptischen Ecken als Pfad (ohne beginPath)
  const m = v => Math.max(0, v);
  ctx.moveTo(x + R[0].x, y); ctx.lineTo(x + w - R[1].x, y);
  ctx.ellipse(x + w - R[1].x, y + R[1].y, m(R[1].x), m(R[1].y), 0, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - R[2].y);
  ctx.ellipse(x + w - R[2].x, y + h - R[2].y, m(R[2].x), m(R[2].y), 0, 0, Math.PI / 2);
  ctx.lineTo(x + R[3].x, y + h);
  ctx.ellipse(x + R[3].x, y + h - R[3].y, m(R[3].x), m(R[3].y), 0, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + R[0].y);
  ctx.ellipse(x + R[0].x, y + R[0].y, m(R[0].x), m(R[0].y), 0, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}
function shxMeasure() {
  const dv = document.querySelector('#view .device'); if (!dv) return null;
  const r = dv.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return null;
  const g = { dv, r, sc: r.width / (dv.offsetWidth || r.width) || 1, cons: dv.classList.contains('console'), rad: shxRadii(dv, r.width, r.height), hot: {}, btnEls: [], lcd: null, bz: null };
  const box = document.querySelector('#lcdslot');
  if (box && box.isConnected) { const l = devLcdInnerRect(box); g.lcd = { left: l.left, top: l.top, width: l.width, height: l.height, rad: l.radii.map(v => ({ x: v, y: v })) }; }
  const bz = dv.querySelector('.bezel');
  if (bz) {
    const b = bz.getBoundingClientRect(); g.bz = { left: b.left, top: b.top, width: b.width, height: b.height, rad: shxRadii(bz, b.width, b.height) };
    const i = 7 * g.sc, R = g.bz.rad, k = 1 - Math.SQRT1_2; // v3.160: Ecken liegen auf der echten Rundung (Ei: große elliptische Radien), nicht in der leeren Rechteck-Ecke
    Object.assign(g.hot, { bzTL: [b.left + R[0].x * k + i, b.top + R[0].y * k + i], bzTR: [b.right - R[1].x * k - i, b.top + R[1].y * k + i], bzBR: [b.right - R[2].x * k - i, b.bottom - R[2].y * k - i], bzBL: [b.left + R[3].x * k + i, b.bottom - R[3].y * k - i], bzT: [b.left + b.width / 2, b.top + i], bzB: [b.left + b.width / 2, b.bottom - i], bzL: [b.left + i, b.top + b.height / 2], bzR: [b.right - i, b.top + b.height / 2] });
  }
  [...dv.querySelectorAll('.dbtn')].filter(b => getComputedStyle(b).display !== 'none').forEach((b, i) => { const q = b.getBoundingClientRect(); g.btnEls.push(b); g.hot['btn' + i] = [q.left + q.width / 2, q.top + q.height / 2]; });
  const dp = dv.querySelector('.dpad');
  if (dp && getComputedStyle(dp).display !== 'none') { const q = dp.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2; Object.assign(g.hot, { dpadC: [cx, cy], dpadU: [cx, q.top + 4 * g.sc], dpadD: [cx, q.bottom - 4 * g.sc], dpadL: [q.left + 4 * g.sc, cy], dpadR: [q.right - 4 * g.sc, cy] }); }
  const gr = dv.querySelector('.grill'); if (gr && getComputedStyle(gr).display !== 'none') { const q = gr.getBoundingClientRect(); g.hot.grill = [q.left + q.width / 2, q.top + q.height / 2]; }
  const led = dv.querySelector('.ledrow .led'); if (led) { const q = led.getBoundingClientRect(); if (q.width > 0 && q.height > 0) g.hot.led = [q.left + q.width / 2, q.top + q.height / 2]; } // v3.160: beim Ei ist die LED ausgeblendet → Rechteck 0,0 (der Wurm lief in die Bildschirmecke)
  return g;
}
function shxInside(g, x, y, pad = 0) { // v3.160: Punkt in die gerundete Gehäuseform holen (Ei = große elliptische Ecken) – pad = Abstand zum Rand in Viewport-Pixeln
  const r = g.r, R = g.rad, L = r.left + pad, T = r.top + pad, Rt = r.right - pad, B = r.bottom - pad;
  x = Math.max(L, Math.min(Rt, x)); y = Math.max(T, Math.min(B, y));
  const C = [[r.left + R[0].x, r.top + R[0].y, R[0]], [r.right - R[1].x, r.top + R[1].y, R[1]], [r.right - R[2].x, r.bottom - R[2].y, R[2]], [r.left + R[3].x, r.bottom - R[3].y, R[3]]];
  for (let i = 0; i < 4; i++) {
    const [cx, cy, rr] = C[i], sx = i === 0 || i === 3 ? -1 : 1, sy = i < 2 ? -1 : 1;
    if ((x - cx) * sx <= 0 || (y - cy) * sy <= 0) continue; // nicht in diesem Eckbereich
    const ax = Math.max(1, rr.x - pad), ay = Math.max(1, rr.y - pad), dx = (x - cx) / ax, dy = (y - cy) / ay, d = Math.hypot(dx, dy);
    if (d > 1) { x = cx + dx / d * ax; y = cy + dy / d * ay; }
  }
  return [x, y];
}
function shxClipSurface(ctx, g) { // Gerät MINUS Glasfläche: Gehäuse-Zeug darf nie aufs Display
  ctx.beginPath(); shxRR(ctx, g.r.left, g.r.top, g.r.width, g.r.height, g.rad);
  if (g.lcd) shxRR(ctx, g.lcd.left, g.lcd.top, g.lcd.width, g.lcd.height, g.lcd.rad);
  ctx.clip('evenodd');
}
function shxClipLcd(ctx, g, inside) { // inside = nur Glasfläche · sonst alles außer Glasfläche
  ctx.beginPath(); if (!inside) ctx.rect(-20, -20, innerWidth + 40, innerHeight + 40);
  if (g.lcd) shxRR(ctx, g.lcd.left, g.lcd.top, g.lcd.width, g.lcd.height, g.lcd.rad);
  ctx.clip('evenodd');
}

/* ---------- Farben ---------- */
const SHX_HEAT = [[0, 255, 252, 232], [.22, 255, 226, 140], [.5, 255, 150, 50], [.78, 214, 70, 22], [1, 120, 30, 12]]; // glühend → erkaltet
function shxHeat(k) {
  k = Math.max(0, Math.min(1, k)); let i = 1; while (i < SHX_HEAT.length - 1 && k > SHX_HEAT[i][0]) i++;
  const a = SHX_HEAT[i - 1], b = SHX_HEAT[i], u = (k - a[0]) / (b[0] - a[0] || 1);
  return [Math.round(a[1] + (b[1] - a[1]) * u), Math.round(a[2] + (b[2] - a[2]) * u), Math.round(a[3] + (b[3] - a[3]) * u)];
}
const shxRgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

/* ---------- Zeichen-Bausteine ---------- */
function shxGlow(ctx, x, y, r, col, a) { // weiches additives Leuchten
  if (a <= 0.004 || r <= 0.5) return;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, shxRgba(col, a)); gr.addColorStop(.35, shxRgba(col, a * .42)); gr.addColorStop(1, shxRgba(col, 0));
  ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function shxBoltPts(rnd, x0, y0, x1, y1, rough, depth = 5) { // Mittelpunktverschiebung → zackiger Lichtbogen
  let pts = [[x0, y0], [x1, y1]];
  for (let d = 0; d < depth; d++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, off = (rnd() - .5) * rough * len / Math.pow(1.6, d) * 1.5;
      out.push([(a[0] + b[0]) / 2 - dy / len * off, (a[1] + b[1]) / 2 + dx / len * off], b);
    }
    pts = out;
  }
  return pts;
}
function shxBolt(ctx, seed, x0, y0, x1, y1, o = {}) { // Lichtbogen: breites Glühen + heller Kern + (optional) Abzweigungen
  const rnd = pfxRng(seed), w = o.w || 1.6, col = o.col || [120, 190, 255], rough = o.rough == null ? .32 : o.rough, a = o.a == null ? 1 : o.a;
  const pts = shxBoltPts(rnd, x0, y0, x1, y1, rough), path = pp => { ctx.beginPath(); pp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
  const branches = [];
  if (o.branch !== 0 && (o.depth || 0) < 1) for (let i = 4; i < pts.length - 4; i += 6 + Math.floor(rnd() * 8)) if (rnd() < (o.branch == null ? .5 : o.branch)) {
    const ang = Math.atan2(y1 - y0, x1 - x0) + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .7), len = Math.hypot(x1 - x0, y1 - y0) * (.16 + rnd() * .16);
    branches.push([pts[i], ang, len]);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  [[w * 6, .09, col], [w * 2.8, .28, col], [w * 1.2, .9, [215, 238, 255]], [w * .5, 1, [255, 255, 255]]].forEach(([lw, al, c]) => { path(pts); ctx.lineWidth = lw; ctx.strokeStyle = shxRgba(c, al * a); ctx.stroke(); });
  ctx.restore();
  branches.forEach(([p, ang, len], i) => shxBolt(ctx, seed * 7 + i + 1, p[0], p[1], p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len, { w: w * .6, col, rough: rough * 1.2, a: a * .8, depth: 1, branch: 0 }));
}
function shxSocket(ctx, x, y, r, depth = 1) { // leere Knopf-Fassung: dunkle Mulde mit Rand und Innenschatten
  ctx.save();
  const rim = ctx.createRadialGradient(x, y, r * .7, x, y, r * 1.22); rim.addColorStop(0, 'rgba(0,0,0,.55)'); rim.addColorStop(.7, 'rgba(0,0,0,.28)'); rim.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(x, y, r * 1.22, 0, Math.PI * 2); ctx.fill();
  const hole = ctx.createRadialGradient(x - r * .25, y - r * .3, r * .1, x, y, r);
  hole.addColorStop(0, `rgba(30,26,30,${.9 * depth})`); hole.addColorStop(1, `rgba(4,3,5,${.97 * depth})`);
  ctx.fillStyle = hole; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = Math.max(1, r * .06); ctx.beginPath(); ctx.arc(x, y, r, Math.PI * .1, Math.PI * .9); ctx.stroke(); // Lichtkante unten
  ctx.restore();
}
function shxSpring(ctx, x, y, w, h, turns = 6) { // Druckfeder (Spirale seitlich gesehen) von y (Fuß) nach oben
  ctx.save(); ctx.lineCap = 'round';
  const seg = turns * 2, pts = []; for (let i = 0; i <= seg; i++) pts.push([x + (i % 2 ? w / 2 : -w / 2), y - h * i / seg]);
  const draw = (lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
  draw(Math.max(2, w * .16), '#2b2b30'); draw(Math.max(1.2, w * .11), '#9aa0aa'); draw(Math.max(.6, w * .04), '#e6ecf4');
  ctx.restore();
}

/* v3.346 (Andi): Feder, die aus der Fassung zum Betrachter herausragt – von vorn gesehen als Spirale (Schraubenlinie in leichter
   Schrägsicht), nicht als seitlich liegende Zickzack-Feder. x/y = Mitte der Fassung, r = Windungsradius, ext = wie weit sie heraussteht (px). */
function shxSpringFront(ctx, x, y, r, ext, turns = 5) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const N = turns * 28, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = u * turns * Math.PI * 2, rr = r * (1 - .18 * u);
    pts.push([x + Math.cos(a) * rr - ext * .35 * u, y + Math.sin(a) * rr * .62 - ext * u]); }   // Achse zeigt schräg nach oben-vorn (Schrägsicht)
  const draw = (lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
  draw(Math.max(2, r * .2), '#2b2b30'); draw(Math.max(1.2, r * .13), '#9aa0aa'); draw(Math.max(.6, r * .05), '#e6ecf4');
  ctx.restore();
}

/* ---------- Teilchen ---------- */
function shxSparks(st, x, y, n, o = {}) {
  if (!st || st.dead) return; const k = pfxReduced() ? .45 : 1, cnt = Math.max(1, Math.round(n * k)), r = st.rnd;
  for (let i = 0; i < cnt && st.sp.length < SHX_MAX_SPARKS; i++) {
    const ang = (o.ang == null ? -Math.PI / 2 : o.ang) + (r() - .5) * (o.spread == null ? Math.PI * 2 : o.spread), sp = (o.speed ? o.speed[0] + r() * (o.speed[1] - o.speed[0]) : 160 + r() * 360) * st.g.sc;
    const life = o.life ? o.life[0] + r() * (o.life[1] - o.life[0]) : .4 + r() * .6;
    st.sp.push({ x: x + (r() - .5) * (o.jit || 0), y: y + (r() - .5) * (o.jit || 0), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: (o.gravity == null ? 1300 : o.gravity) * st.g.sc, drag: o.drag == null ? .6 : o.drag, life, age: 0, size: (o.size ? o.size[0] + r() * (o.size[1] - o.size[0]) : 1 + r() * 1.4) * Math.max(.8, st.g.sc), hot: o.hot == null ? 0 : o.hot, floor: o.floor });
  }
}
function shxSmoke(st, x, y, o = {}) {
  if (!st || st.dead || st.sm.length >= SHX_MAX_SMOKE) return; const r = st.rnd, sc = st.g.sc;
  st.sm.push({ x, y, vx: ((o.vx == null ? 0 : o.vx) + (r() - .5) * 26) * sc, vy: -(o.up || 34 + r() * 34) * sc, r: (o.r || 9 + r() * 7) * sc, grow: (o.grow || 18 + r() * 14) * sc, age: 0, life: o.life || 1.6 + r() * 1.3, a: o.a == null ? .5 : o.a, tone: o.tone == null ? 70 + Math.floor(r() * 26) : o.tone, ph: r() * 6.28 });
}
function shxRing(st, x, y, o = {}) { st.rings.push({ x, y, t0: st.t, dur: o.dur || .5, r1: (o.r || 240) * st.g.sc, w: o.w || 3, a: o.a == null ? .55 : o.a }); }
function shxFlash(st, x, y, o = {}) { st.flashes.push({ x, y, t0: st.t, dur: o.dur || .22, r: (o.r || 230) * st.g.sc, a: (o.a == null ? .9 : o.a) * (pfxReduced() ? .3 : 1), col: o.col || [190, 220, 255] }); }
function shxArc(st, a, b, o = {}) { // Lichtbogen auf der Oberfläche zwischen zwei Messpunkten (g.hot-Schlüssel) – b = null → springt ins Freie
  st.arcs.push(Object.assign({ a, b, t0: st.t, dur: .18 + st.rnd() * .22, seed: Math.floor(st.rnd() * 1e6), w: 1.5, out: null }, o));
}
function shxShake(st, amp) { st.shake = pfxReduced() ? 0 : amp; }

/* ---------- Knopf, der aus dem Gerät springt (echtes Aussehen des Knopfes als fliegende Kopie) ---------- */
function shxPopLaunch(st, g, idx, o = {}) { // idx = Nummer unter den sichtbaren Knöpfen (g.btnEls)
  const b = g.btnEls[idx]; if (!b || st.pop) return null;
  const cs = getComputedStyle(b), q = b.getBoundingClientRect(), el = document.createElement('div');
  ['width', 'height', 'background', 'boxShadow', 'border', 'borderRadius', 'color', 'fontFamily', 'fontSize', 'fontWeight'].forEach(k => { el.style[k] = cs[k]; });
  el.style.cssText += ';position:fixed;left:0;top:0;margin:0;display:flex;align-items:center;justify-content:center;box-sizing:border-box;pointer-events:none;will-change:transform;z-index:' + (SHX_Z + 1);
  el.className = 'shxpop'; const sp = [...b.children].find(s => getComputedStyle(s).display !== 'none'); el.textContent = (sp ? sp.textContent : b.textContent).trim();
  document.body.appendChild(el); b.style.visibility = 'hidden';
  const dir = o.dir || ((q.left + q.width / 2) > innerWidth / 2 ? -1 : 1), sc = g.sc;
  st.pop = { el, idx, size: Math.max(q.width, q.height) / sc, x: q.left + q.width / 2, y: q.top + q.height / 2, vx: dir * (o.vx || 115 + st.rnd() * 60) * sc, vy: -(o.vy || 880 + st.rnd() * 120) * sc, rot: 0, spin: dir * (o.spin || 9 + st.rnd() * 5), state: 'fly', bounces: 0, rest: 0, dir, from: null, t0: 0, dur: .7 };
  return st.pop;
}
function shxPopHome(st, g) { const q = g.hot['btn' + st.pop.idx]; return q ? { x: q[0], y: q[1] } : { x: st.pop.x, y: st.pop.y }; }
function shxPopReturn(st, dur = .7) { const p = st.pop; if (!p || p.state === 'back') return; p.state = 'back'; p.from = { x: p.x, y: p.y, rot: p.rot }; p.t0 = st.t; p.dur = dur; }
function shxPopStep(st, g, dt) {
  const p = st.pop; if (!p) return; const sc = g.sc, floor = Math.min(innerHeight - 22, g.r.bottom + 68 * sc); p.floor = floor;
  if (p.state === 'fly') {
    p.vy += 1800 * sc * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
    if (p.x < 14) { p.x = 14; p.vx = Math.abs(p.vx) * .5; } if (p.x > innerWidth - 14) { p.x = innerWidth - 14; p.vx = -Math.abs(p.vx) * .5; }
    if (p.y > floor && p.vy > 0) {
      p.y = floor; p.bounces++; if (st.hooks.bounce) st.hooks.bounce(st, p, Math.abs(p.vy) / sc);
      p.vy = -p.vy * .42; p.vx *= .72; p.spin *= .62;
      if (Math.abs(p.vy) < 110 * sc) { p.vy = 0; p.vx = 0; p.state = 'rest'; p.rest = st.t; }
    }
  } else if (p.state === 'rest') {
    p.spin *= Math.pow(.02, dt); p.rot += p.spin * dt;
  } else if (p.state === 'back') {
    const u = Math.min(1, (st.t - p.t0) / p.dur), e = u * u * (3 - 2 * u) * .35 + u * u * u * .65, h = shxPopHome(st, g), lift = Math.sin(Math.PI * u) * 110 * sc;
    p.x = p.from.x + (h.x - p.from.x) * e; p.y = p.from.y + (h.y - p.from.y) * e - lift; p.rot = p.from.rot * (1 - e); p.vx = 0; p.vy = 0;
    if (u >= 1) { shxPopFinish(st); if (st.hooks.snap) st.hooks.snap(st, h); }
  }
  if (st.pop) {
    const h = Math.max(0, (floor - p.y) / sc), z = 1 + Math.min(.45, h / 700) + (p.state === 'back' ? .0 : 0), flat = p.state === 'rest' ? .86 : 1;
    p.el.style.transform = `translate(${(p.x - p.size * sc / 2).toFixed(1)}px,${(p.y - p.size * sc / 2).toFixed(1)}px) rotate(${p.rot.toFixed(3)}rad) scale(${(sc * z).toFixed(3)},${(sc * z * flat).toFixed(3)})`;
  }
}
function shxPopFinish(st) { const p = st.pop; if (!p) return; if (p.el.parentNode) p.el.remove(); const b = document.querySelectorAll('#view .device .dbtn'); if (b.length) b.forEach(x => { x.style.visibility = ''; }); st.pop = null; }

/* ---------- Schleife ---------- */
function shxApplyShake(st) {
  const dv = document.querySelector('#view .device'); if (st.shEl && st.shEl !== dv) { st.shEl.style.translate = ''; st.shEl = null; }
  if (!dv) return; const a = st.shake || 0, t = st.t;
  if (a > .01) { dv.style.translate = `${((Math.sin(t * 71) + Math.sin(t * 43 + 1.3) * .7) * a * .6).toFixed(2)}px ${((Math.sin(t * 59 + .4) + Math.sin(t * 97) * .5) * a * .6).toFixed(2)}px`; st.shEl = dv; }
  else if (st.shEl) { dv.style.translate = ''; st.shEl = null; }
}
function shxStart(owner, hooks) {
  const cv = document.createElement('canvas'); cv.className = 'shxov';
  cv.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:${SHX_Z}`; document.body.appendChild(cv);
  const st = { owner, hooks: hooks || {}, cv, ctx: cv.getContext('2d'), rnd: pfxRng(Math.floor(owner.t0) % 100000 + 11), sp: [], sm: [], rings: [], flashes: [], arcs: [], glow: 0, hotGlow: {}, shake: 0, shEl: null, pop: null, t: 0, last: performance.now(), raf: 0, dead: false, g: { sc: 1 } };
  st.raf = requestAnimationFrame(() => shxLoop(st));
  return st;
}
function shxLoop(st) {
  if (st.dead) return;
  if (_pfx !== st.owner) return shxStop(st);
  const nw = performance.now(), dt = Math.min(.05, Math.max(0, (nw - st.last) / 1000)); st.last = nw; st.t = (nw - st.owner.t0) / 1000;
  try { shxFrame(st, dt); } catch (e) { logErr('shx:frame', e); shxStop(st); if (_pfx === st.owner) pfxEnd('error'); return; }
  st.raf = requestAnimationFrame(() => shxLoop(st));
}
function shxFit(st) {
  const d = Math.min(st.dprMax || 2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; // v3.185: dprMax optional kleiner (Wurm: 1,5)
  if (st.cv.width !== Math.round(w * d) || st.cv.height !== Math.round(h * d)) { st.cv.width = Math.round(w * d); st.cv.height = Math.round(h * d); st.cv.style.width = w + 'px'; st.cv.style.height = h + 'px'; }
  st.ctx.setTransform(d, 0, 0, d, 0, 0);
}
function shxFrame(st, dt) {
  const ctx = st.ctx, t = st.t;
  shxApplyShake(st); shxFit(st); ctx.clearRect(0, 0, innerWidth, innerHeight);
  const g = st.measureMs && st.g && st.t - (st.gT || 0) < st.measureMs / 1000 ? st.g : shxMeasure(); if (!g) return; if (g !== st.g) st.gT = st.t; st.g = g; // v3.185: optional seltener messen (measureMs)
  if (st.pop) { const hid = g.btnEls[st.pop.idx]; if (hid) hid.style.visibility = 'hidden'; } // Ansicht wurde neu gebaut → Knopf bleibt weg
  if (st.hooks.frame) st.hooks.frame(st, g, t, dt);
  // --- Teilchen bewegen
  st.sp = st.sp.filter(p => { p.age += dt; if (p.age >= p.life) return false; const d = Math.pow(p.drag, dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -.32; p.vx *= .7; } return true; });
  st.sm = st.sm.filter(s => { s.age += dt; if (s.age >= s.life) return false; s.x += (s.vx + Math.sin(t * 1.7 + s.ph) * 9 * g.sc) * dt; s.y += s.vy * dt; s.vy *= Math.pow(.62, dt); s.r += s.grow * dt; return true; });
  shxPopStep(st, g, dt);
  // --- 1 Oberfläche (Gerät ohne LCD)
  ctx.save(); shxClipSurface(ctx, g); ctx.globalCompositeOperation = 'lighter';
  if (st.glow > .005) shxDrawGlow(ctx, g, st.glow, t);
  Object.keys(st.hotGlow).forEach(k => { const h = g.hot[k], v = st.hotGlow[k]; if (h && v > .01) shxGlow(ctx, h[0], h[1], 34 * g.sc, [150, 205, 255], v * .55); });
  st.arcs = st.arcs.filter(a => t - a.t0 < a.dur);
  st.arcs.forEach(a => {
    const p0 = g.hot[a.a]; if (!p0) return; let p1 = a.b && g.hot[a.b]; if (!p1 && a.out) p1 = [p0[0] + a.out[0] * g.sc, p0[1] + a.out[1] * g.sc]; if (!p1) return;
    const u = (t - a.t0) / a.dur, env = u > .7 ? (1 - u) / .3 : 1, seed = a.seed + Math.floor(t * 26); // ~26 Hz Flackern
    shxBolt(ctx, seed, p0[0], p0[1], p1[0], p1[1], { w: a.w * g.sc, a: env });
    shxGlow(ctx, p0[0], p0[1], 16 * g.sc, [170, 215, 255], .45 * env); shxGlow(ctx, p1[0], p1[1], 16 * g.sc, [170, 215, 255], .45 * env);
  });
  ctx.restore();
  // --- 2 Luft
  if (st.hooks.under) { ctx.save(); st.hooks.under(ctx, g, t); ctx.restore(); }
  const drawSmoke = mul => st.sm.forEach(s => { const k = s.age / s.life, a = s.a * mul * Math.min(1, s.age / .18) * Math.pow(1 - k, 1.4), c = `${s.tone},${s.tone},${s.tone + 6}`; const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r); gr.addColorStop(0, `rgba(${c},${a.toFixed(3)})`); gr.addColorStop(.55, `rgba(${c},${(a * .55).toFixed(3)})`); gr.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gr; ctx.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); });
  ctx.save(); shxClipLcd(ctx, g, false); drawSmoke(1); ctx.restore(); ctx.save(); shxClipLcd(ctx, g, true); drawSmoke(.22); ctx.restore(); // vor dem Glas nur ein Hauch: das Pixelmon bleibt zu sehen
  const p = st.pop; if (p && p.floor != null) { const h = Math.max(0, (p.floor - p.y) / g.sc), al = Math.max(0, .34 - h / 900), sx = p.size * g.sc * (.6 + h / 600); ctx.save(); ctx.fillStyle = `rgba(0,0,0,${al.toFixed(3)})`; ctx.beginPath(); ctx.ellipse(p.x, p.floor + p.size * g.sc * .46, sx * .62, sx * .2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  st.sp.forEach(q => { const k = q.age / q.life, c = shxHeat(q.hot + k * (1 - q.hot)), a = Math.pow(1 - k, 1.6); ctx.strokeStyle = shxRgba(c, a); ctx.lineWidth = Math.max(.7, q.size * (1 - .55 * k)); ctx.beginPath(); ctx.moveTo(q.x - q.vx * .03, q.y - q.vy * .03); ctx.lineTo(q.x, q.y); ctx.stroke(); if (q.size > 1.5 && k < .55) shxGlow(ctx, q.x, q.y, q.size * 3.2, c, a * .35); });
  st.rings = st.rings.filter(r => t - r.t0 < r.dur); st.rings.forEach(r => { const u = (t - r.t0) / r.dur, e = 1 - Math.pow(1 - u, 3); ctx.strokeStyle = shxRgba([180, 215, 255], r.a * (1 - u)); ctx.lineWidth = Math.max(.8, r.w * (1 - u) * g.sc); ctx.beginPath(); ctx.arc(r.x, r.y, r.r1 * e, 0, Math.PI * 2); ctx.stroke(); });
  ctx.restore();
  st.flashes = st.flashes.filter(f => t - f.t0 < f.dur);
  st.flashes.forEach(f => { const u = (t - f.t0) / f.dur, a = f.a * Math.pow(1 - u, 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.save(); shxClipLcd(ctx, g, false); shxGlow(ctx, f.x, f.y, f.r, f.col, a); ctx.restore(); ctx.save(); shxClipLcd(ctx, g, true); shxGlow(ctx, f.x, f.y, f.r, f.col, a * .3); ctx.restore(); ctx.restore(); }); // aufs Glas nur schwach (das LCD leuchtet selbst)
}
function shxDrawGlow(ctx, g, I, t) { // Licht, das aus Fugen und Rahmen austritt (blau-weiß, flackert leicht)
  const fl = .86 + .14 * Math.sin(t * 47) * Math.sin(t * 13 + 1), a = I * fl;
  const trace = (r, inset) => { ctx.beginPath(); shxRR(ctx, r.left + inset, r.top + inset, r.width - inset * 2, r.height - inset * 2, r.rad.map(c => ({ x: Math.max(0, c.x - inset), y: Math.max(0, c.y - inset) }))); };
  if (g.bz) [[16, .07, [90, 160, 255]], [7, .2, [120, 190, 255]], [2.4, .55, [200, 232, 255]]].forEach(([w, al, c]) => { trace(g.bz, 0); ctx.strokeStyle = shxRgba(c, al * a); ctx.lineWidth = w * g.sc; ctx.stroke(); });
  trace({ left: g.r.left, top: g.r.top, width: g.r.width, height: g.r.height, rad: g.rad }, 2 * g.sc); ctx.strokeStyle = shxRgba([110, 180, 255], .22 * a); ctx.lineWidth = 3 * g.sc; ctx.stroke(); // Gehäusenaht
}
function shxStop(st) {
  if (!st || st.dead) return; st.dead = true; cancelAnimationFrame(st.raf);
  if (st.pop) shxPopFinish(st);
  if (st.cv.parentNode) st.cv.remove();
  const dv = document.querySelector('#view .device'); if (dv) dv.style.translate = ''; if (st.shEl) st.shEl.style.translate = '';
  document.querySelectorAll('.shxov,.shxpop').forEach(n => n.remove());
  document.querySelectorAll('#view .device .dbtn').forEach(b => { b.style.visibility = ''; });
}
