/* ================= GERÄTEFORM: Ei und Konsole richtig treffen (v3.257, Wunsch von Andi) =================
   Viele Außen-Animationen nahmen nur das Rechteck eines Elements (getBoundingClientRect) – beim runden Ei lagen Ranken,
   Flammen, Flecken usw. dann in der leeren Ecke neben dem Gehäuse (dort, wo die Konsole ihre Ecken hat).
   formOf(el) liest die echte Form aus den CSS-Eckenradien (auch %/elliptisch wie beim Ei; shxRadii) und liefert:
     r        – Rechteck (Viewport)          cons – true bei der Konsole
     inside(x, y, pad)  – liegt der Punkt in der Form (pad = Abstand zum Rand nach innen)?
     project(x, y, pad) – nächster Punkt in der Form (zum Platzieren von Flecken, Funken …)
     topY(x) / botY(x)  – Ober-/Unterkante der Form an der Stelle x (Flammen, Wasser, Pfützen)
     outline.len, outline.at(s) → [x, y, nx, ny] – Weg entlang des Randes (im Uhrzeigersinn ab links unten), n = Normale nach außen
   Fixpunkte (anchors): top/bottom/left/right Mitte und tl/tr/br/bl auf der echten Rundung – für Effekte, die „am Gehäuse“ ansetzen. */
function formRadii(el, w, h) {
  if (typeof shxRadii === 'function') return shxRadii(el, w, h);
  return [0, 1, 2, 3].map(() => ({ x: 0, y: 0 }));
}
function formOf(el) {
  if (!el || !el.isConnected) return null; const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return null;
  const sc = r.width / (el.offsetWidth || r.width) || 1, R0 = formRadii(el, el.offsetWidth || r.width, el.offsetHeight || r.height).map(q => ({ x: q.x * sc, y: q.y * sc }));
  const L = r.left, T = r.top, Rt = r.right, B = r.bottom, R = R0;
  const ell = (cx, cy, rx, ry, x, y) => rx <= 0 || ry <= 0 ? true : ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const corner = (x, y) => { // welche Ecke ist zuständig (Zentrum + Radien) – null = gerader Bereich
    if (x < L + R[0].x && y < T + R[0].y) return [L + R[0].x, T + R[0].y, R[0].x, R[0].y];
    if (x > Rt - R[1].x && y < T + R[1].y) return [Rt - R[1].x, T + R[1].y, R[1].x, R[1].y];
    if (x > Rt - R[2].x && y > B - R[2].y) return [Rt - R[2].x, B - R[2].y, R[2].x, R[2].y];
    if (x < L + R[3].x && y > B - R[3].y) return [L + R[3].x, B - R[3].y, R[3].x, R[3].y];
    return null;
  };
  const inside = (x, y, pad = 0) => { if (x < L + pad || x > Rt - pad || y < T + pad || y > B - pad) return false; const c = corner(x, y); return !c || ell(c[0], c[1], Math.max(1, c[2] - pad), Math.max(1, c[3] - pad), x, y); };
  const project = (x, y, pad = 0) => {
    x = clamp(x, L + pad, Rt - pad); y = clamp(y, T + pad, B - pad); const c = corner(x, y); if (!c) return [x, y];
    const rx = Math.max(1, c[2] - pad), ry = Math.max(1, c[3] - pad); if (ell(c[0], c[1], rx, ry, x, y)) return [x, y];
    const a = Math.atan2((y - c[1]) / ry, (x - c[0]) / rx); return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry];
  };
  const edgeY = (x, top) => { x = clamp(x, L, Rt); const k = top ? [0, 1] : [3, 2], cL = R[k[0]], cR = R[k[1]];
    let dx = 0, ry = 0, rx = 1; if (x < L + cL.x) { dx = L + cL.x - x; rx = cL.x; ry = cL.y; } else if (x > Rt - cR.x) { dx = x - (Rt - cR.x); rx = cR.x; ry = cR.y; } else return top ? T : B;
    const off = ry * (1 - Math.sqrt(Math.max(0, 1 - (dx / Math.max(1, rx)) ** 2))); return top ? T + off : B - off; };
  // Rand als Polygon (Ecken als Ellipsenbögen) – für Ranken & Co.
  const pts = [], arc = (cx, cy, rx, ry, a0, a1) => { for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } };
  pts.push([L, B - R[3].y]); arc(L + R[0].x, T + R[0].y, R[0].x, R[0].y, Math.PI, Math.PI * 1.5); arc(Rt - R[1].x, T + R[1].y, R[1].x, R[1].y, Math.PI * 1.5, Math.PI * 2);
  arc(Rt - R[2].x, B - R[2].y, R[2].x, R[2].y, 0, Math.PI * .5); arc(L + R[3].x, B - R[3].y, R[3].x, R[3].y, Math.PI * .5, Math.PI);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1] || 1;
  const at = s => { s = ((s % len) + len) % len; let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const a = pts[i - 1], b = pts[i], seg = (cum[i] - cum[i - 1]) || 1, f = (s - cum[i - 1]) / seg;
    const dx = (b[0] - a[0]) / seg, dy = (b[1] - a[1]) / seg; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, dy, -dx]; };
  const k = 1 - Math.SQRT1_2;
  return { el, r, cons: el.classList.contains('console'), R, inside, project, topY: x => edgeY(x, true), botY: x => edgeY(x, false), outline: { len, at },
    anchors: { top: [L + r.width / 2, edgeY(L + r.width / 2, true)], bottom: [L + r.width / 2, edgeY(L + r.width / 2, false)], left: [L, T + r.height / 2], right: [Rt, T + r.height / 2],
      tl: [L + R[0].x * k, T + R[0].y * k], tr: [Rt - R[1].x * k, T + R[1].y * k], br: [Rt - R[2].x * k, B - R[2].y * k], bl: [L + R[3].x * k, B - R[3].y * k] } };
}
/* Seiten des Geräts auf einer Höhe y (für Abseilen/Seitliches): linke und rechte Kante der echten Form. */
function formSideX(F, y) { if (!F) return null; const r = F.r; let lo = r.left, hi = r.right; for (let i = 0; i < 24 && !F.inside(lo + 1, y); i++) lo += r.width / 48; for (let i = 0; i < 24 && !F.inside(hi - 1, y); i++) hi -= r.width / 48; return [lo, hi]; }

/* ---------- Rahmen des Handy-Displays (v3.257): runde Bildschirmecken + Kamera-/Statusleiste ----------
   Die echte Eckenrundung verrät Android der WebView nicht; wir schätzen sie aus der Bildschirmgröße (≈ 10 % der kurzen Seite,
   18–46 px) und lesen die sicheren Ränder (env(safe-area-inset-*)). screenWalls(y, m) = erlaubter x-Bereich auf Höhe y
   für etwas mit halber Breite m – an den Ecken rückt die Wand nach innen. Genutzt von Pixelmonster (Wurf/Hochnehmen) und Spielzeug. */
const _scr = { t: 0, v: null };
/* v3.289: Echte Werte vom Handy (PixelUi.getScreenInfo, braucht die neue APK): Radius der runden Ecken und Kamera-Ausschnitt.
   Ohne Plugin (Browser, alte APK) bleibt alles wie bisher: Schätzung + env(safe-area-inset-*). Neu gelesen wird bei jeder Größenänderung. */
let _scrNat = null, _scrNatKey = '', _scrNatBusy = false;
function screenNativeRefresh() {
  try {
    const key = innerWidth + 'x' + innerHeight; if (_scrNatBusy || key === _scrNatKey) return;
    const P = typeof isNativeApp === 'function' && isNativeApp() && typeof capP === 'function' && capP('PixelUi'); if (!P || !P.getScreenInfo) { _scrNatKey = key; return; }
    _scrNatBusy = true; _scrNatKey = key;
    P.getScreenInfo().then(r => { _scrNat = r && r.ok ? r : null; _scr.v = null; }).catch(e => { _scrNat = null; logErr('39:screenInfo', e); }).then(() => { _scrNatBusy = false; });
  } catch (e) { logErr('39:screenNative', e); }
}
function screenFrame() {
  const t = typeof performance !== 'undefined' ? performance.now() : 0; if (_scr.v && t - _scr.t < 3000 && _scr.v.w === innerWidth && _scr.v.h === innerHeight) return _scr.v;
  screenNativeRefresh();
  let ins = [0, 0, 0, 0];
  try { const d = document.createElement('div'); d.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(d); const cs = getComputedStyle(d); ins = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].map(k => parseFloat(cs[k]) || 0); d.remove(); } catch (e) { logErr('scr:inset', e); }
  let R = clamp(Math.round(Math.min(innerWidth, innerHeight) * .1), 18, 46), real = false;
  const N = _scrNat; if (N) { if (N.corners && N.corners.max > 0) { R = clamp(Math.round(N.corners.max), 8, 80); real = true; }
    if (N.cutout) ins = [Math.max(ins[0], N.cutout.top || 0), Math.max(ins[1], N.cutout.right || 0), Math.max(ins[2], N.cutout.bottom || 0), Math.max(ins[3], N.cutout.left || 0)]; }
  _scr.t = t; _scr.v = { w: innerWidth, h: innerHeight, R, real, top: ins[0], right: innerWidth - ins[1], bottom: innerHeight - ins[2], left: ins[3] }; return _scr.v;
}
function screenWalls(y, m = 0) {
  const F = screenFrame(); let lo = F.left + m, hi = F.right - m; const dy = Math.max(F.R - y, y - (F.h - F.R));
  if (dy > 0) { const d = Math.min(F.R, dy), inset = F.R - Math.sqrt(Math.max(0, F.R * F.R - d * d)); lo += inset; hi -= inset; }
  return [lo, hi];
}

/* ---------- Schwung des Handys (v3.258, Wunsch von Andi) ----------
   devicemotion liefert die Beschleunigung des Handys (m/s², ohne Schwerkraft; fehlt sie, wird die Schwerkraft herausgefiltert).
   motionAcc(min) = Beschleunigung in Bildschirm-Richtung [x rechts, y unten], erst ab min (Ruhezone gegen Zittern), sonst [0, 0].
   Dinge auf dem Bildschirm reagieren träge – also GEGEN die Bewegung: Handy nach rechts → Spielzeug rutscht nach links,
   Ruck nach oben → drückt nach unten, Abbremsen → fliegt hoch. Querformat wird über screen.orientation.angle gedreht. */
const _mot = { ax: 0, ay: 0, m: 0, t: 0, g: null };
if (typeof window !== 'undefined') window.addEventListener('devicemotion', e => { try {
  let x, y; const a = e.acceleration;
  if (a && a.x != null) { x = a.x; y = a.y; }
  else { const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; _mot.g = _mot.g ? [_mot.g[0] * .92 + g.x * .08, _mot.g[1] * .92 + g.y * .08] : [g.x, g.y]; x = g.x - _mot.g[0]; y = g.y - _mot.g[1]; }
  const ang = ((screen.orientation && screen.orientation.angle) || 0) * Math.PI / 180, c = Math.cos(ang), s = Math.sin(ang);
  const sx = x * c + y * s, sy = -(-x * s + y * c);   // Gerät (x rechts, y oben) → Bildschirm (x rechts, y unten)
  _mot.ax = _mot.ax * .4 + sx * .6; _mot.ay = _mot.ay * .4 + sy * .6; _mot.m = Math.hypot(_mot.ax, _mot.ay); _mot.t = performance.now();
} catch (er) { logErr('mot', er); } });
function motionAcc(min) { if (performance.now() - _mot.t > 250 || _mot.m < min) return [0, 0]; const k = (_mot.m - min) / _mot.m; return [_mot.ax * k, _mot.ay * k]; }
