/* ================= ZERSTÖRUNGS-PHYSIK (v3.270, Wunsch von Andi: „Physik noch tiefer und besser“) =================
   Vorher: Ein Bruchstück fiel als Kasten, blieb beim ersten Bodenkontakt in JEDER Schräglage stehen und merkte nie mehr etwas
   (Boden weg? Auflage zerschnitten? Stütze verschwunden? – egal, es schwebte weiter).
   Jetzt rechnet jedes Bruchstück als Starrkörper mit seiner echten Form (Polygon aus dem Schadensgedächtnis, 65-welt-zerstoerung-parts.js):
   - Schwerpunkt + Trägheit aus dem Polygon; Ecken (und Auflage-Kanten) stoßen auf Boden, Stehflächen, Elemente und andere liegende Stücke.
   - Aufprall mit Drehimpuls (Stück kippt über die Ecke), Reibung, Abprall nach Material, Wände links/rechts.
   - Es kommt erst zur Ruhe, wenn es stabil liegt (mindestens zwei Auflagepunkte, Schwerpunkt dazwischen) – sonst kippt oder rutscht es weiter.
   - Auflagen-Prüfung auch im Liegen (czRestCheck): wird die Stütze weggeschnitten, verschoben oder verschwindet das Stück darunter,
     fällt es wieder. Aus einem herausgeschnittenen Loch fällt es durch (Auflage = echte Restform des Elements).
   - Material (czMaterial): Kunststoff, Karte, Glas, Metall – Gewicht, Abprall, Reibung, Bruchgeschwindigkeit, Geräusch.
     Harte Aufschläge zerbrechen Glas und große Teile weiter; landen sie auf einem Element, wackelt es.
   Aufruf aus czWorld (65-welt-zerstoerung.js): czPiecePhys(C, p, dt, ts, liegende) je bewegtem Stück, czRestCheck je liegendem Stück. */
const CZ_G = 1500;
const CZ_MTL = {
  plastic: { rho: 1,   e: .32, mu: .55, brk: 620,  snd: 'crunch' },
  card:    { rho: .7,  e: .12, mu: .75, brk: 950,  snd: 'crunch' },
  glass:   { rho: 1.25, e: .18, mu: .4, brk: 360,  snd: 'crack'  },
  metal:   { rho: 2.2, e: .42, mu: .4,  brk: 1300, snd: 'clink'  }
};
/* Material eines Elements (aus Art/Klasse) */
function czMaterial(el) {
  try {
    if (!el || !el.matches) return 'plastic';
    if (el.matches('canvas,img,video,.glass')) return 'glass';
    if (el.matches('.coinbox')) return 'metal';
    if (el.matches('.panel,.qcard,.item,.shopit,.stcard,.gamecard,.banner,.catsec')) return 'card';
    return 'plastic';
  } catch (e) { logErr('czphys:mat', e); return 'plastic'; }
}
/* Form: Schwerpunkt (relativ zur Hüllenmitte), Trägheitsradius², Fläche. Neu berechnet, sobald sich das Polygon ändert (weiterer Schnitt). */
function czPhShape(p) {
  if (p._shP === p.poly && p._shp) return p._shp;
  const P = p.poly || czPolyRect(p.w, p.h), n = P.length; let A = 0, cx = 0, cy = 0;
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], cr = a.x * b.y - b.x * a.y; A += cr; cx += (a.x + b.x) * cr; cy += (a.y + b.y) * cr; }
  A /= 2; if (Math.abs(A) < 1e-3) { cx = p.w / 2; cy = p.h / 2; } else { cx /= 6 * A; cy /= 6 * A; }
  let r2 = 0; P.forEach(q => { r2 += (q.x - cx) * (q.x - cx) + (q.y - cy) * (q.y - cy); }); r2 = Math.max(16, r2 / n / 3);
  p._shP = p.poly; return (p._shp = { cx: cx - p.w / 2, cy: cy - p.h / 2, rg2: r2, area: Math.abs(A) });
}
/* Ecken in Bildschirm-Koordinaten (Drehung um die Hüllenmitte) + Umrandung – für liegende Stücke zwischengespeichert */
function czPhWorld(q) {
  if (q._wvOk && q._wv) return q._wv;
  const P = q.poly || czPolyRect(q.w, q.h), c = Math.cos(q.rot), s = Math.sin(q.rot), bx = q.x0 + q.w / 2 + q.x, by = q.y0 + q.h / 2 + q.y;
  const V = P.map(t => { const lx = t.x - q.w / 2, ly = t.y - q.h / 2; return { x: bx + c * lx - s * ly, y: by + s * lx + c * ly }; });
  let x1 = 1e9, x2 = -1e9; V.forEach(v => { if (v.x < x1) x1 = v.x; if (v.x > x2) x2 = v.x; });
  q._wv = { V, x1, x2 }; q._wvOk = !!q.rest; return q._wv;
}
/* Höhe der Oberkante (oben) bzw. Unterkante (unten) eines konvexen Polygons an Stelle x; null = außerhalb */
function czPhEdgeAt(V, x, top) {
  let best = null; const n = V.length;
  for (let i = 0; i < n; i++) { const a = V[i], b = V[(i + 1) % n]; if (a.x === b.x) continue; const lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x); if (x < lo || x > hi) continue;
    const y = a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); if (best == null || (top ? y < best : y > best)) best = y; }
  return best;
}
const czPhTop = (q, x) => { const W = czPhWorld(q); return x < W.x1 || x > W.x2 ? null : czPhEdgeAt(W.V, x, true); };
/* v3.293 (Andi: „die Trennung unten zu den Kassetten wird nicht beachtet, Teile bleiben hängen, obwohl der Bereich zerstört ist“): Die Tab-Leiste (#nav) ist selbst ein Ziel.
   Ist sie zerstört (czSolid false), ist sie kein Boden mehr – liegende Stücke werden freigegeben (czRestCheck) und fallen bis unter den Bildschirm (dort entfernt). */
function czNavGone() { if (typeof _cz === 'undefined' || !_cz || typeof document === 'undefined' || typeof czSolid !== 'function') return false;   // Schutz: die Physik-Tests laden diese Datei allein in einer VM (ohne _cz/document/czSolid)
  const C = _cz, n = document.getElementById('nav'); if (!n) return false; const r = C.recs.get(n); return !!r && !czSolid(n); }
const czFloorY = () => czNavGone() ? innerHeight + 600 : otBotY();
/* Oberkante eines Elements an Stelle x – bei zerschnittenen Elementen die echte Restform (Loch = null → Stück fällt durch) */
function czPhElTop(C, q, x) {
  const sf = czSurf(q, x); if (!sf) return null; const r = C.recs.get(q.el); if (!r || !r.poly || q.arc) return sf.y;
  const b = taktRect(q.el), w = q.el.offsetWidth || b.width, h = q.el.offsetHeight || b.height, a = r.rot || 0, cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  if (Math.abs(a) < .06) { const lx = x - (cx - w / 2), P = r.poly.map(t => ({ x: t.x, y: t.y })), ty = czPhEdgeAt(P, lx, true); return ty == null ? null : cy - h / 2 + ty; }
  return czPointIn(r.poly, czToLocal({ w, h }, { cx, cy, a }, x, sf.y + 3)) ? sf.y : null;
}
/* Nächste Fläche unter/auf Höhe lo an Stelle x (kleinstes y ≥ lo): Boden, Stehflächen, liegende Stücke → {y, el} oder null */
function czPhFind(C, p, others, x, lo) {
  let best = Infinity, el = null; const fl = czFloorY(); if (fl >= lo) best = fl;
  (p.plats || []).forEach(q => { let y; if (q.el) { if (!q.el.isConnected) return; y = czPhElTop(C, q, x); if (y == null) return; } else { if (x < q.x1 || x > q.x2) return; y = q.y; } if (y >= lo && y < best) { best = y; el = q.el || null; } });
  for (const o of others) { if (o === p || o.gone) continue; const y = czPhTop(o, x); if (y != null && y >= lo && y < best) { best = y; el = o.cl; } }
  return best === Infinity ? null : { y: best, el };
}
/* Enden der Stehflächen (Kanten von Elementen): ein Stück kann auf einer Kante balancieren, ohne dass eine Ecke von ihm aufliegt */
function czPhEnds(C, p, n) {
  if (p._endN === n && p._ends) return p._ends; const L = [];
  (p.plats || []).forEach(q => { if (!q.el || q.arc || !q.el.isConnected) return; const r = C.recs.get(q.el); if (r && r.poly) return; const b = taktRect(q.el); if (!b.width) return; L.push({ x: b.left, y: b.top, el: q.el }, { x: b.right, y: b.top, el: q.el }); });
  p._endN = n; return (p._ends = L);
}
/* ---------- Bewegtes Stück: ein Schritt ---------- */
function czPiecePhys(C, p, dt, ts, others) {
  const S = czPhShape(p), mk = p.mtl || (p.mtl = czMaterial(p.src)), mt = CZ_MTL[mk] || CZ_MTL.plastic;
  if (!p._ph) { p._ph = 1; p.m = (p.m || 1) * mt.rho; p.liveT = 0; p.sleepT = 0; }
  const P = p.poly || czPolyRect(p.w, p.h), N = P.length, bx = p.x0 + p.w / 2, by = p.y0 + p.h / 2, fr = _takt.n;
  const rl = P.map(t => { const lx = t.x - p.w / 2 - S.cx, ly = t.y - p.h / 2 - S.cy; return { x: lx, y: ly }; });   // Ecken relativ zum Schwerpunkt (lokal)
  let c = Math.cos(p.rot), s = Math.sin(p.rot), X = bx + p.x + c * S.cx - s * S.cy, Y = by + p.y + s * S.cx + c * S.cy, A = p.rot, vx = p.vx, vy = p.vy, vr = p.vr;
  const sub = dt > .026 ? 2 : 1, h = dt / sub; let impact = 0, impEl = null, touching = [], touchN = 0;
  for (let st = 0; st < sub; st++) {
    c = Math.cos(A); s = Math.sin(A);
    const V0 = rl.map(r => ({ x: X + c * r.x - s * r.y, y: Y + s * r.x + c * r.y }));
    vy += CZ_G * h; vx *= Math.pow(.8, h); vr *= Math.pow(.9, h); X += vx * h; Y += vy * h; A += vr * h;
    c = Math.cos(A); s = Math.sin(A);
    let V1 = rl.map(r => ({ x: X + c * r.x - s * r.y, y: Y + s * r.x + c * r.y }));
    // Wände links/rechts
    let mn = 1e9, mx = -1e9; V1.forEach(v => { if (v.x < mn) mn = v.x; if (v.x > mx) mx = v.x; });
    if (mn < 2) { X += 2 - mn; if (vx < 0) vx = -vx * .4; V1 = V1.map(v => ({ x: v.x + 2 - mn, y: v.y })); }
    else if (mx > innerWidth - 2) { X -= mx - (innerWidth - 2); if (vx > 0) vx = -vx * .4; V1 = V1.map(v => ({ x: v.x - (mx - (innerWidth - 2)), y: v.y })); }
    // Kontakte: Ecken + Auflage-Kanten
    const K = []; let maxPen = -1e9;
    for (let i = 0; i < N; i++) { const f = czPhFind(C, p, others, V1[i].x, V0[i].y - 2); if (f && f.y <= V1[i].y + .01) { const pen = V1[i].y - f.y; K.push({ rx: V1[i].x - X, ry: V1[i].y - Y, pen, el: f.el, x: V1[i].x }); if (pen > maxPen) maxPen = pen; } }
    czPhEnds(C, p, fr).forEach(e => { if (e.x < mn || e.x > mx) return; const b1 = czPhEdgeAt(V1, e.x, false), b0 = czPhEdgeAt(V0, e.x, false); if (b1 == null || b0 == null) return;
      if (e.y >= b0 - 2 && e.y <= b1 + .01) { const pen = b1 - e.y; K.push({ rx: e.x - X, ry: b1 - Y, pen, el: e.el, x: e.x }); if (pen > maxPen) maxPen = pen; } });
    touching = [];
    if (K.length) {
      if (maxPen > 0) { Y -= maxPen; K.forEach(k => { k.pen -= maxPen; }); }
      K.forEach(k => { if (k.pen >= -2) touching.push(k); });
      for (let it = 0; it < 3; it++) touching.forEach(k => {
        const vn = vy + vr * k.rx; if (vn > 0) { const e = vn > 260 ? mt.e : 0, den = 1 + k.rx * k.rx / S.rg2, j = -(1 + e) * vn / den; vy += j; vr += k.rx * j / S.rg2; if (it === 0 && vn > impact) { impact = vn; impEl = k.el; } }
        const vt = vx - vr * k.ry, jn = Math.abs(vy) > 1 ? 0 : 0; void jn;
        const lim = mt.mu * Math.max(40, Math.abs(Math.min(0, -vn)) + 80), jt = clamp(-vt / (1 + k.ry * k.ry / S.rg2), -lim, lim); vx += jt; vr += -k.ry * jt / S.rg2; });
      touchN = touching.length;
    }
  }
  // zurückschreiben (Hülle dreht um ihre Mitte)
  c = Math.cos(A); s = Math.sin(A); p.x = X - (c * S.cx - s * S.cy) - bx; p.y = Y - (s * S.cx + c * S.cy) - by; p.rot = A; p.vx = vx; p.vy = vy; p.vr = vr; p._wvOk = false; p._wv = null;
  p.cl.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(3)}rad)`;
  if (Y - (p.w + p.h) > innerHeight + 50) { p.gone = 1; p.cl.remove(); return false; }
  // Aufprall: Geräusch, Staub, Element wackelt, harter Aufschlag bricht das Stück
  if (impact > 220) {
    walkSnd(mt.snd); czDust(C, X, Y + 10, Math.min(8, 2 + Math.round(impact / 200)));
    const rr = impEl && C.recs.get(impEl); if (rr) { rr.shake = Math.max(rr.shake, Math.min(.7, impact / 1500)); if (rr.mode === 'spring') rr.vy += Math.min(120, impact * .05); }
    if (impact > mt.brk && S.area > CZ_DMG.minArea * 2.4 && ts - (p.brkAt || 0) > 900 && C.pieces.length < CZ_DMG.pieceMax - 2 && Math.random() < .75) {
      p.brkAt = ts; const n = mk === 'glass' ? 2 : 1, base = Math.random() * Math.PI;
      for (let i = 0; i < n; i++) { const a = base + i * 1.05, dx = Math.cos(a) * 400, dy = Math.sin(a) * 400; czSlice(C, czPartOfPiece(p), X - dx, Y - dy, X + dx, Y + dy, false, .5); }
      walkSnd('crack', true); p.sleepT = 0; return true;
    }
  }
  // Ruhe: nur wenn langsam UND stabil (≥ 2 Auflagepunkte, Schwerpunkt dazwischen) – sonst kippt/rutscht es weiter
  p.liveT += dt;
  let stable = false; if (touchN >= 2) { let a = 1e9, b = -1e9; touching.forEach(k => { if (k.x < a) a = k.x; if (k.x > b) b = k.x; }); stable = b - a > 2 && X > a && X < b; }
  const slow = Math.abs(p.vx) < 18 && Math.abs(p.vy) < 45 && Math.abs(p.vr) < .45;
  p.sleepT = slow && stable ? p.sleepT + dt : 0;
  if (p.sleepT > .3 || p.liveT > 7) { p.vx = 0; p.vy = 0; p.vr = 0; p.rest = 1; p.restAt = ts; p._wvOk = false; p._wv = null; p.liveT = 0; p.sleepT = 0; }
  return true;
}
/* ---------- Liegendes Stück: liegt es noch? (alle ~0,25 s) – true = losgelassen, fällt jetzt weiter ---------- */
function czRestCheck(C, p, dt, ts, others) {
  if (p.frozen || p.dissolve) return false;
  p._rcT = (p._rcT || 0) - dt; if (p._rcT > 0) return false; p._rcT = .22 + Math.random() * .1;
  const W = czPhWorld(p), S = czPhShape(p), fr = _takt.n; let sunk = 0; const T = [];
  W.V.forEach(v => { const f = czPhFind(C, p, others, v.x, v.y - 40); if (!f) return; const gap = f.y - v.y; if (gap < -6 && gap > -40) sunk = Math.max(sunk, -gap); if (gap >= -6 && gap <= 4) T.push(v.x); });
  czPhEnds(C, p, fr).forEach(e => { if (e.x < W.x1 || e.x > W.x2) return; const b = czPhEdgeAt(W.V, e.x, false); if (b != null && e.y - b >= -6 && e.y - b <= 4) T.push(e.x); });
  if (sunk > 0 && T.length) { p.y -= sunk; p._wvOk = false; p._wv = null; p.cl.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(3)}rad)`; return false; }   // Element darunter ist hochgefedert: Stück mitnehmen
  let ok = false;
  if (T.length >= 2) { const a = Math.min(...T), b = Math.max(...T), cx = p.x0 + p.w / 2 + p.x + Math.cos(p.rot) * S.cx - Math.sin(p.rot) * S.cy; ok = b - a > 2 && cx > a - 1 && cx < b + 1; }
  if (ok) return false;
  p.rest = 0; p.vx = czR(-12, 12); p.vy = 0; p.vr = czR(-.3, .3); p.sleepT = 0; p.liveT = 0; p._wvOk = false; p._wv = null; return true;   // Stütze weg → kippt/fällt
}
