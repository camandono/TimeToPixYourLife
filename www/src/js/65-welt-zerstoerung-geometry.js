/* ================= ZERSTÖRUNG: POLYGON-MATHEMATIK (v3.274 modular) =================
   Reine Rechnungen ohne DOM-Änderung: Polygone (Rechteck, Fläche, Teilen, CSS-clip-path), Lage im Bildschirm und Punkt-im-Polygon. */
const czPolyRect = (w, h) => [{ x: 0, y: 0, e: null }, { x: w, y: 0, e: null }, { x: w, y: h, e: null }, { x: 0, y: h, e: null }];
function czPolyArea(P) { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p.x * q.y - q.x * p.y; } return a / 2; }
/* Teilt ein konvexes Polygon an der Geraden durch A, B. Kanten an der Schnittlinie bekommen die Schnitt-Marke cut. */
function czPolySplit(P, A, B, cut) {
  const side = p => (B.x - A.x) * (p.y - A.y) - (B.y - A.y) * (p.x - A.x), L = [], R = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], sp = side(p), sq = side(q);
    if (sp >= 0) L.push(Object.assign({}, p)); if (sp <= 0) R.push(Object.assign({}, p));
    if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) { const t = sp / (sp - sq), I = { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, e: p.e, on: 1 }; L.push(Object.assign({}, I)); R.push(Object.assign({}, I)); }
  }
  const mark = Q => { for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length]; if (Math.abs(side(p)) < .01 && Math.abs(side(q)) < .01) p.e = cut; } Q.forEach(p => { delete p.on; }); return Q; };
  return [mark(L), mark(R)];
}
const czPolyCss = P => 'polygon(' + P.map(p => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',') + ')';
/* Lage im Bildschirm: Mitte der (gedrehten) Box = Mitte des Elements, dann drehen */
function czPartFrame(T) { const b = T.el.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, a: T.rot() || 0 }; }
function czToLocal(T, F, X, Y) { const dx = X - F.cx, dy = Y - F.cy, c = Math.cos(-F.a), s = Math.sin(-F.a); return { x: dx * c - dy * s + T.w / 2, y: dx * s + dy * c + T.h / 2 }; }
function czToScreen(T, F, p) { const dx = p.x - T.w / 2, dy = p.y - T.h / 2, c = Math.cos(F.a), s = Math.sin(F.a); return [F.cx + dx * c - dy * s, F.cy + dx * s + dy * c]; }
function czPointIn(P, q) { let s0 = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], s = Math.sign((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x)); if (!s) continue; if (!s0) s0 = s; else if (s !== s0) return false; } return true; }
