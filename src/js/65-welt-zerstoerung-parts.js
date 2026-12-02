/* ================= ZERSTÖRUNG: TEILE & SCHNITTE (Schadensgedächtnis) (v3.274 modular) =================
   Vorher: Ein Schnitt machte eine flache Kopie mit gerader Kante, der Riss war eine aufgemalte Linie, und danach wusste das
   Programm nichts mehr über das Teil. Jetzt hat jedes getroffene Stück eine AKTE:
   - Form: konvexes Polygon in eigenen Koordinaten (0…w, 0…h); jede Kante weiß, ob sie Original-Rand oder SCHNITT ist
     (mit Zeitpunkt und ob heiß – Laser – oder kalt – Messer).
   - Teile: das Original (behält den größeren Rest, clip-path) und Bruchstücke (Kopie in einer Hülle: Hülle bewegt sich und
     wirft einen Schatten, die Kopie darin ist auf ihre Form zugeschnitten). Jedes Bruchstück ist wieder ein Ziel und kann
     erneut zerschnitten oder zertrümmert werden.
   - Tiefe: An jeder Schnittkante wird eine Materialseite gezeichnet (dunklere Eigenfarbe, schräg nach unten-rechts wie Licht
     von links oben), heiße Kanten glühen weiß → orange → rot → verkohlt, tropfen und rauchen.
   - Ketten: Explosionen zertrümmern schon beschädigte Teile (czShatter), Messer/Laser schneiden auch Bruchstücke.
   Laser-Spur auf dem Hintergrund liegt HINTER der App (#czburn), Sprünge im Displayglas nur am Aufschlagpunkt (#czglass).
   Alles verschwindet beim Zurückspulen: Bruchstücke fliegen zurück an ihren Platz (gleiche Hüllen-Geometrie wie das Original).
   v3.274: czSlice/czShatter fragen das Material (czMatCfg): Glas springt weiter, Metall sprüht Funken und bricht in weniger Stücke,
   Pappe franst aus. Polygone liegen in -geometry.js, Zeichnen der Kanten in -draw.js. */
/* ---------- Teile: Original-Element oder Bruchstück ---------- */
/* Ein „Teil“ = { el (Knoten mit transform), clip (Knoten mit clip-path), w, h, rot(), poly, kind, ref } */
function czPartOfRec(r) {
  const el = r.el; if (!el.isConnected) return null; const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return null;
  if (!r.poly) r.poly = czPolyRect(w, h); return { el, clip: el, w, h, rot: () => r.rot, poly: r.poly, kind: 'src', ref: r, set(P) { r.poly = P; el.style.clipPath = czPolyCss(P); return true; } };
}
/* Noch unberührtes Element: die Akte (czRec) entsteht erst beim ersten Schnitt */
function czPartOfEl(el) { const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return null;
  return { el, clip: el, w, h, rot: () => 0, poly: czPolyRect(w, h), kind: 'src', ref: null, set(P) { const r = czRec(el); if (!r) return false; r.poly = P; el.style.clipPath = czPolyCss(P); this.ref = r; return true; } }; }
function czPartOfPiece(p) { return { el: p.cl, clip: p.inner || p.cl, w: p.w, h: p.h, rot: () => p.rot, poly: p.poly, kind: 'piece', ref: p, set(P) { p.poly = P; (p.inner || p.cl).style.clipPath = czPolyCss(P); return true; } }; }
/* Alle Teile, die man treffen kann: Bruchstücke + Elemente (zerschnittene mit ihrer Restform) */
function czParts(C, opt = {}) {
  const L = C.pieces.filter(p => !p.gone && p.cl.isConnected).map(czPartOfPiece);
  const els = (typeof czTargets === 'function' ? czTargets({ free: false, noDevice: !!opt.noDevice }) : []).concat([...C.recs.keys()]).filter((el, i, a) => a.indexOf(el) === i);
  els.forEach(el => { const r = C.recs.get(el); if (r && (r.mode === 'drop' || r.mode === 'hinge')) return; const T = r ? czPartOfRec(r) : czPartOfEl(el); if (T) L.push(T); });
  return L;
}
const czDamaged = T => T.kind === 'piece' || T.poly.some(p => p.e) || !!(T.ref && T.ref.burn > .35);

/* Schneidet ein Teil an der Bildschirm-Geraden (X1,Y1)–(X2,Y2). Das Teil behält die größere Hälfte, die andere wird ein Bruchstück
   (fliegt von der Schnittlinie weg). hot = Laser (glühende Kante). Gibt das neue Bruchstück zurück oder null. */
function czSlice(C, T, X1, Y1, X2, Y2, hot, push = 1) {
  if (C.pieces.length >= CZ_DMG.pieceMax) return null; const F = czPartFrame(T), A = czToLocal(T, F, X1, Y1), B = czToLocal(T, F, X2, Y2);
  const cut = { t: performance.now(), hot: !!hot }, [P1, P2] = czPolySplit(T.poly, A, B, cut), a1 = Math.abs(czPolyArea(P1)), a2 = Math.abs(czPolyArea(P2));
  if (P1.length < 3 || P2.length < 3 || a1 < CZ_DMG.minArea || a2 < CZ_DMG.minArea) return null;
  const keep = a1 >= a2 ? P1 : P2, off = a1 >= a2 ? P2 : P1; if (T.set(keep) === false) return null;
  const src = T.kind === 'src' ? T.el : T.ref.src;
  const x0 = T.kind === 'src' ? F.cx - T.w / 2 : T.ref.x0, y0 = T.kind === 'src' ? F.cy - T.h / 2 : T.ref.y0;
  const wrap = document.createElement('div'), inner = T.kind === 'src' ? czDeepClone(T.el) : (T.ref.inner || T.ref.cl).cloneNode(true);
  Object.assign(wrap.style, { position: 'fixed', left: x0 + 'px', top: y0 + 'px', width: T.w + 'px', height: T.h + 'px', margin: '0', pointerEvents: 'none', transformOrigin: '50% 50%', filter: 'drop-shadow(3px 6px 4px rgba(10,6,20,.45))' });
  Object.assign(inner.style, { position: 'absolute', left: '0', top: '0', width: T.w + 'px', height: T.h + 'px', margin: '0', transform: 'none', transition: 'none', animation: 'none', boxSizing: 'border-box', clipPath: czPolyCss(off) });
  wrap.appendChild(inner); czLayer().appendChild(wrap);
  // Schwung: weg von der Schnittlinie (Normale), dazu ein Dreh; schwere (große) Stücke langsamer
  const cxo = off.reduce((s, p) => s + p.x, 0) / off.length, cyo = off.reduce((s, p) => s + p.y, 0) / off.length, cxk = keep.reduce((s, p) => s + p.x, 0) / keep.length, cyk = keep.reduce((s, p) => s + p.y, 0) / keep.length;
  const ang = F.a, nx0 = cxo - cxk, ny0 = cyo - cyk, nl = Math.hypot(nx0, ny0) || 1, nx = (nx0 * Math.cos(ang) - ny0 * Math.sin(ang)) / nl, ny = (nx0 * Math.sin(ang) + ny0 * Math.cos(ang)) / nl;
  const m = clamp(Math.sqrt(Math.abs(czPolyArea(off))) / 60, .4, 2.4), sp = czR(90, 170) * push / m;
  const par = T.kind === 'piece' ? T.ref : null;
  const p = { src, cl: wrap, inner, x0, y0, w: T.w, h: T.h, x: par ? par.x : 0, y: par ? par.y : 0, rot: par ? par.rot : 0, poly: off, vx: (par ? par.vx : 0) + nx * sp, vy: (par ? par.vy : 0) + ny * sp - 70 / m, vr: czR(-1.2, 1.2) / m + (par ? par.vr : 0),
    m, srcClip0: (C.recs.get(src) && C.recs.get(src).orig.clipPath) || '', plats: par ? par.plats : czPlatsFor(src), mat: czColorOf(src) };
  if (par) par.rest = 0;   // getroffenes Bruchstück kommt wieder in Bewegung
  wrap.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(3)}rad)`;
  C.pieces.push(p); czMatOnCut(C, T, F, off, cut, src); return p;
}
/* v3.274 Material-Reaktion auf einen Schnitt (Werte: CZ_MAT in -config.js): Funken/Glitzer und Fasern entlang der Schnittkante,
   Glas springt (kalter Schnitt) mit etwas Glück ein zweites Mal quer durch die Schnittmitte. Ketten sind begrenzt (C._crack). */
function czMatOnCut(C, T, F, off, cut, src) {
  const M = czMatCfg(src, C.actId), i = off.findIndex(q => q.e === cut); if (i < 0) return;
  const [ax, ay] = czToScreen(T, F, off[i]), [bx, by] = czToScreen(T, F, off[(i + 1) % off.length]), L = Math.hypot(bx - ax, by - ay) || 1;
  for (let k = 0; k < M.spark; k++) { const e = Math.random(), sp = czR(80, 240), a = Math.atan2(by - ay, bx - ax) + (Math.random() < .5 ? -1 : 1) * Math.PI / 2 + czR(-.6, .6);
    C.parts.push({ k: 'spark', x: ax + (bx - ax) * e, y: ay + (by - ay) * e, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 900, life: czR(.25, .55), r: czR(1.2, 2.2), c: pick(M.sparkCol) }); }
  for (let k = 0; k < M.fray; k++) { const e = Math.random(); C.parts.push({ k: 'dust', x: ax + (bx - ax) * e, y: ay + (by - ay) * e, vx: czR(-50, 50), vy: czR(-70, -10), g: 300, life: czR(.4, .8), r: czR(1.2, 2.4), c: pick(M.frayCol || ['#d8d0c4']) }); }
  if (cut.hot || !M.crack || C._crack || Math.random() >= M.crack || C.pieces.length >= CZ_DMG.pieceMax - 1 || L < 24) return;
  const mx = (ax + bx) / 2, my = (ay + by) / 2, a = Math.atan2(by - ay, bx - ax) + Math.PI / 2 + czR(-.5, .5), dx = Math.cos(a) * 400, dy = Math.sin(a) * 400;
  C._crack = 1; try { if (czSlice(C, T, mx - dx, my - dy, mx + dx, my + dy, false, .6) && typeof walkSnd === 'function') walkSnd('crack', true); } finally { C._crack = 0; }
}
/* Zertrümmern: mehrere Schnitte durch einen Punkt, Teile fliegen auseinander (für Explosionen auf schon Beschädigtes).
   v3.288: actId bestimmt das Shatter-Pattern (bombe=radial, laser=clean cuts, wirbel=spiral, splitter=chaotic, freeze=crystalline, etc.) */
function czShatter(C, T, X, Y, n = 3, pow = 1.6, actId = C.actId) {
  const mat = czMatCfg(T.kind === 'src' ? T.el : T.ref.src, actId);
  n = Math.max(1, Math.round(n * mat.shatterK));
  let made = 0; const base = Math.random() * Math.PI; const crack0 = C._crack; C._crack = 1;

  // Pattern-spezifische Schnitt-Anzahl und Winkel
  let cuts = n, angleOffset = 0, spiral = false, jitter = .25;
  switch (actId) {
    case 'bombe': case 'mini_bombe': cuts = n + 1; break;           // radial, mehr Schnitte
    case 'laser': cuts = Math.max(2, n - 1); angleOffset = Math.PI / 2; break; // saubere Kreuz-Schnitte
    case 'wirbel': cuts = n + 2; spiral = true; jitter = .4; break; // spiralförmig
    case 'splitter': cuts = n + 3; jitter = .6; break;              // chaotisch viele
    case 'freeze': cuts = n + 1; angleOffset = Math.PI / 4; break;  // kristallin (45°)
    case 'plasma': cuts = n + 2; jitter = .35; break;               // unregelmäßig
    case 'bomber': cuts = n; jitter = .3; break;                    // Bomben aus der Luft
    case 'energie': cuts = Math.max(2, n - 1); break;               // gerader Strahl
    case 'blitz': cuts = n + 1; jitter = .5; break;                 // verzweigt
    default: break;
  }

  for (let i = 0; i < cuts; i++) {
    let a = base + i * Math.PI / cuts + czR(-jitter, jitter);
    if (spiral) a += i * .8; // Spiral-Versatz
    a += angleOffset;
    const dx = Math.cos(a) * 400, dy = Math.sin(a) * 400;
    const Ts = [T].concat(C.pieces.filter(p => p.src === (T.kind === 'src' ? T.el : T.ref.src)).slice(-4).map(czPartOfPiece));
    for (const U of Ts) { const F = czPartFrame(U), L = czToLocal(U, F, X, Y); if (!czPointIn(U.poly, L)) continue; if (czSlice(C, U, X - dx, Y - dy, X + dx, Y + dy, false, pow)) made++; }
  }
  C._crack = crack0; return made;
}

/* v3.288: Action-spezifische Partikel bei Schnitten */
function czMatOnCut(C, T, F, off, cut, src) {
  const M = czMatCfg(src, C.actId), i = off.findIndex(q => q.e === cut); if (i < 0) return;
  const [ax, ay] = czToScreen(T, F, off[i]), [bx, by] = czToScreen(T, F, off[(i + 1) % off.length]), L = Math.hypot(bx - ax, by - ay) || 1;

  // Base spark/fray from material
  for (let k = 0; k < M.spark; k++) { const e = Math.random(), sp = czR(80, 240), a = Math.atan2(by - ay, bx - ax) + (Math.random() < .5 ? -1 : 1) * Math.PI / 2 + czR(-.6, .6);
    C.parts.push({ k: 'spark', x: ax + (bx - ax) * e, y: ay + (by - ay) * e, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 900, life: czR(.25, .55), r: czR(1.2, 2.2), c: pick(M.sparkCol) }); }
  for (let k = 0; k < M.fray; k++) { const e = Math.random(); C.parts.push({ k: 'dust', x: ax + (bx - ax) * e, y: ay + (by - ay) * e, vx: czR(-50, 50), vy: czR(-70, -10), g: 300, life: czR(.4, .8), r: czR(1.2, 2.4), c: pick(M.frayCol || ['#d8d0c4']) }); }

  // Action-spezifische Extra-Partikel
  const act = C.actId;
  if (act === 'laser' || act === 'plasma') {
    // Laser/Plasma: glühende Linie entlang der Schnittkante
    for (let k = 0; k < 4; k++) { const e = k / 3; C.parts.push({ k: 'glow', x: ax + (bx - ax) * e, y: ay + (by - ay) * e, vx: czR(-10, 10), vy: czR(-10, 10) - 30, g: 0, life: czR(.6, 1.2), r: czR(2, 5), c: act === 'laser' ? '#ff4400' : '#ff00ff' }); }
  } else if (act === 'freeze') {
    // Freeze: Eis-Kristalle
    for (let k = 0; k < 3; k++) { const e = Math.random(); C.parts.push({ k: 'ice', x: ax + (bx - ax) * e, y: ay + (by - ay) * e, vx: czR(-20, 20), vy: czR(-40, -5), g: 100, life: czR(.8, 1.5), r: czR(2, 4), c: pick(['#a0e0ff', '#c0f0ff', '#ffffff']) }); }
  } else if (act === 'splitter' || act === 'bombe' || act === 'mini_bombe') {
    // Explosionen: extra Funken & Rauch
    for (let k = 0; k < 3; k++) { C.parts.push({ k: 'smoke', x: (ax + bx) / 2 + czR(-10, 10), y: (ay + by) / 2 + czR(-10, 10), vx: czR(-20, 20), vy: czR(-30, -5), life: czR(.5, 1), r: czR(4, 8), c: 'rgba(60,50,40,' }); }
  } else if (act === 'wirbel') {
    // Wirbel: spiralförmige Partikel
    for (let k = 0; k < 3; k++) { const a = k * 2.1; C.parts.push({ k: 'dust', x: (ax + bx) / 2, y: (ay + by) / 2, vx: Math.cos(a) * czR(30, 80), vy: Math.sin(a) * czR(30, 80) - 20, g: 50, life: czR(.5, 1), r: czR(2, 4), c: '#c9b8e8' }); }
  }

  // Glas-Riss-Chance (nur bei kalten Schnitten)
  if (cut.hot || !M.crack || C._crack || Math.random() >= M.crack || C.pieces.length >= CZ_DMG.pieceMax - 1 || L < 24) return;
  const mx = (ax + bx) / 2, my = (ay + by) / 2, a = Math.atan2(by - ay, bx - ax) + Math.PI / 2 + czR(-.5, .5), dx = Math.cos(a) * 400, dy = Math.sin(a) * 400;
  C._crack = 1; try { if (czSlice(C, T, mx - dx, my - dy, mx + dx, my + dy, false, .6) && typeof walkSnd === 'function') walkSnd('crack', true); } finally { C._crack = 0; }
}
/* v3.257 Senkrechter Schnitt – v3.259 über das Schadensgedächtnis */
function czCutV(C, el, f) { const T = czPartFor(C, el); if (!T) return false; f = clamp(f, .12, .88); const F = czPartFrame(T), [x1, y1] = czToScreen(T, F, { x: T.w * (f + czR(-.04, .04)), y: -20 }), [x2, y2] = czToScreen(T, F, { x: T.w * (f + czR(-.04, .04)), y: T.h + 20 });
  const p = czSlice(C, T, x1, y1, x2, y2, false); if (p) czDust(C, (x1 + x2) / 2, (y1 + y2) / 2, 6); return !!p; }
/* v3.259: Schnitte laufen über das Schadensgedächtnis (siehe oben) – echte Form, Materialseite, Schatten,
   und das Ziel darf auch ein Bruchstück sein (dessen Hülle p.cl). a/b = Höhe links/rechts (0…1) bzw. f = Breite (senkrecht). */
function czPartFor(C, el) { const p = C.pieces.find(q => q.cl === el); if (p) return czPartOfPiece(p); const r = C.recs.get(el); return r ? czPartOfRec(r) : czPartOfEl(el); }
function czCut(C, el, a, b) { const T = czPartFor(C, el); if (!T) return false; const F = czPartFrame(T), [x1, y1] = czToScreen(T, F, { x: -20, y: T.h * a }), [x2, y2] = czToScreen(T, F, { x: T.w + 20, y: T.h * b });
  const p = czSlice(C, T, x1, y1, x2, y2, false); if (p) czDust(C, (x1 + x2) / 2, (y1 + y2) / 2, 8); return !!p; }

/* ---------- v3.276 Echte Oberkante eines Elements (Wunsch von Andi: Wasser/Feuer/Eis sollen der SCHRÄGE folgen) ----------
   czTopAt(C, el, x) → y der oberen Kante an der Bildschirm-Stelle x – mit Drehung (r.rot) und Schnittform (r.poly), sonst die normale
   Oberkante (Ei-/Konsolen-Rundung über czForm). null = an dieser Stelle ist nichts (Loch, weggeschnitten, außerhalb).
   czTopSpan(C, el) → { x1, x2 } waagerechte Ausdehnung der Oberkante (für Pfützen, Flammen, Raureif). */
function czPolyTopAt(S, x) { let best = null; for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length]; const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x < lo || x > hi || hi - lo < 1e-6) continue; const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if (best == null || y < best) best = y; } return best; }
function czTopShape(C, el) {
  const r = C && C.recs ? C.recs.get(el) : null;
  if (!r || (!r.poly && Math.abs(r.rot || 0) < .01)) return null;   // gerade und ungeschnitten: normale Oberkante reicht
  const T = czPartOfRec(r); if (!T) return null; const F = czPartFrame(T);
  return T.poly.map(p => czToScreen(T, F, p));
}
function czTopAt(C, el, x) {
  if (!el || !el.isConnected) return null;
  const S = czTopShape(C, el); if (S) return czPolyTopAt(S, x);
  const R = taktRect(el); if (x < R.left || x > R.right) return null; const Fm = czForm(el); return Fm ? Fm.topY(x) : R.top;
}
function czTopSpan(C, el) {
  if (!el || !el.isConnected) return null; const S = czTopShape(C, el);
  if (S) { const xs = S.map(p => p[0]); return { x1: Math.min(...xs), x2: Math.max(...xs) }; }
  const R = taktRect(el); return { x1: R.left, x2: R.right };
}
