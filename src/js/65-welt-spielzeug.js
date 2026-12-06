/* ================= SPIELZEUG DRAUSSEN (v3.229, v3.242 „rund & real“) =================
   Zugeworfenes Spielzeug (65-welt-extras: Spiel-Blase → Spielzeug → Pixelmonster fängt es) bleibt danach DRAUSSEN auf der Oberfläche
   liegen – wie Spielzeug im Zimmer (74-patches: toysOut), nur in der Außenwelt:
   - Physik wie das Pixelmonster, aber ohne Seil und Springen: Schwerkraft, Aufprall (Ball federt stark, anderes kaum), Rollen,
     vom Rand fallen, liegt auf Panels/Knöpfen/Gerät (gleiche Stehflächen WALK_SPOTS), scrollt mit; ändert sich die Seite (Reiter),
     fällt es auf die nächste Fläche darunter. Ganz unten ist die Tab-Leiste der Boden. Der Drachen schwebt an der Schnur.
   - Handy neigen (v3.234): Spielzeug auf einer Fläche rollt (Ball, schnell) oder rutscht (anderes, langsam) in Neigungsrichtung (`otTilt()` aus `_tilt`), rutscht vom Rand und bleibt an den Wänden. Das Pixelmonster ist davon unberührt (eigene Neigung); der Drachen schwebt.
   - Antippen: dieselbe Reaktion wie im Zimmer (TOYTAP, 79-toy-tap.js); den Ball kickst du weg. Das Antippen geht NICHT an die App darunter.
   - Draußen kickt das Pixelmonster den Ball manchmal von selbst weiter.
   - Höchstens 5 Stück (v3.230, vorher 3), nach 24 Std. räumt das Pixelmonster selbst auf. „AUFRÄUMEN“ am Gerät (gleicher Knopf wie im Zimmer) räumt beides auf.
   - Bei offenem Fenster ruht und verschwindet das Spielzeug kurz (wie das Zimmer hinter dem Fenster).
   v3.242 (Wunsch von Andi: „verhält sich beim Scrollen noch nicht ganz rund“, „erst pixelig, gefangen = real“):
   - Jedes Spielzeug hat eine EIGENE kleine Leinwand (.otoy). Liegt es auf etwas, das mitscrollt, hängt die Leinwand im Dokument
     (position:absolute) – der Browser verschiebt sie beim Scrollen im selben Bild wie den Inhalt → kein Nachziehen/Zittern mehr.
     In der Luft und auf festen Teilen (Tab-Leiste) ist sie fest am Bildschirm (position:fixed).
   - Landen prüft die echte, aktuelle Lage der Fläche (nicht die 350 ms alte Messung) → kein Durchfallen/Springen beim Scrollen.
   - Weggescrollt fällt es nicht mehr herunter, sondern bleibt auf seiner Fläche liegen (wie ein echtes Ding auf dem Tisch).
   - Ei-Rundung (walkSY/walkArcOf aus 65-welt-ausflug): auf dem Ei rollt der Ball die Rundung hinunter.
   - Ball dreht sich echt beim Rollen (Weg / Radius), staucht beim Aufprall, Spielzeuge schubsen sich gegenseitig.
   - REAL: Draußen gefangenes Spielzeug wird „echt“ gezeichnet (weich, Licht und Schatten, `otRealDraw`) – Übergang mit Funkeln.
     Beim Zuwerfen (Flug zum Pixelmonster) ist es noch pixelig. Stöße von außen (Zerstörung, Explosionen): `otImpulse(x, y, r, kraft)`.
   Spielstand: S.outToys = [{id, t, fx, fy}] (fx/fy = Anteil der Bildschirmbreite/-höhe zum Wiederfinden nach Neustart). Laufzeit nur in _ot. */
const OT_MAX = 5, OT_G = 1500;
const _ot = { cv: null, items: [], raf: 0, last: 0, scanT: 0, plats: [], tc: null, sup: 0 };
const outToys = () => { S.outToys = (Array.isArray(S.outToys) ? S.outToys : []).filter(t => ITEM[t.id] && now() - t.t < 24 * 36e5 && !(t.tmp && !czShopToyKeep()/* v3.360: t.tmp = aus dem Shop geworfen (C1), nur solange draußen + Shop-Reiter */)); return S.outToys; };
const outToysN = () => outToys().length;
const otK = () => clamp(Math.round(innerWidth / 130), 2, 3) * 1.45;
const OT_ROUND = ['ball', 'huepfball', 'kristallkugel', 'schneekugel', 'frisbee'];
/* v3.258 (Andi): Spielzeuge sind unterschiedlich schwer. 1 = Fußball. Leichtes fliegt beim Schwung/Stoß weiter und wird mehr herumgeschubst,
   Schweres rutscht kaum, springt weniger und schiebt Leichtes beim Zusammenstoß weg. Unbekannt = 1. */
const OT_MASS = { blasen: .3, drachen: .35, kartenspiel: .4, frisbee: .5, plueschgeist: .5, quietscheente: .5, leuchtstab: .5, kuscheldecke: .6, springseil: .6, jojo: .6,
  puzzle: .7, teddy: .8, huepfball: .8, kreisel: .8, ball: 1, miniufo: 1, zauberwuerfel: 1.1, malkasten: 1.2, springfeder: 1.2, spielfernrohr: 1.2, spielrakete: 1.3,
  dinofigur: 1.4, konsole: 1.6, skate: 1.6, schneekugel: 1.8, trommel: 1.8, xylophon: 1.8, kristallkugel: 2, blechroboter: 2, piano: 2.5 };
const otMass = q => OT_MASS[q.id] || 1;   // rollen wie Kugeln
function otBot() { const n = document.getElementById('nav'); return n ? n.getBoundingClientRect().top : innerHeight; }
function otScan(ts, force) {
  if (!force && ts - _ot.scanT < 350) return; _ot.scanT = ts; const top = ((document.getElementById('topbar') || {}).offsetHeight || 48) + 4, bot = otBot(), L = [];
  const sels = (typeof WALK_SPOTS !== 'undefined' ? WALK_SPOTS.map(x => x[0]) : ['#view .panel', '#view .btn', '.device']).filter(s => s !== '#nav');
  sels.forEach(sel => document.querySelectorAll(sel).forEach((el, i) => { if (el.closest('#mod')) return; const r = taktRect(el); if (r.width >= 24 && r.top >= top && r.top < bot - 4 && r.right > 0 && r.left < innerWidth) L.push({ key: sel + '#' + i, el, x1: Math.max(0, r.left), x2: Math.min(innerWidth, r.right), y: r.top }); }));
  // Zerstörung: ruhende Bruchstücke als zusätzliche Stehflächen (v3.270)
  if (typeof _cz !== 'undefined' && _cz && _cz.pieces) {
    let pi = 0;
    _cz.pieces.forEach(p => {
      if (!p.rest || !p.cl || !p.cl.isConnected) return;
      const b = p.cl.getBoundingClientRect();
      if (b.width >= 16 && b.top >= top && b.top < bot - 4 && b.right > 0 && b.left < innerWidth) {
        L.push({ key: 'czpiece#' + pi++, el: p.cl, x1: Math.max(0, b.left + 4), x2: Math.min(innerWidth, b.right - 4), y: b.top + 3 });
      }
    });
  }
  _ot.plats = L;
}
// Fläche mit aktueller Lage (jedes Bild frisch gemessen). Ei: begehbarer Bogen (arc) wie beim Pixelmonster.
function otPlatNow(q) {
  if (!q) return null; if (q.key === 'boden') return { key: 'boden', x1: 0, x2: innerWidth, y: otBot(), fixed: 1 };
  if (!q.el || !q.el.isConnected) return null; const r = taktRect(q.el); /* v3.243: gemeinsame Messung pro Bild */ if (!r.width) return null;
  const arc = typeof walkArcOf === 'function' ? walkArcOf(q.el, r) : null;
  return { key: q.key, el: q.el, arc, x1: Math.max(0, arc ? arc.cx - arc.rx * .62 : r.left), x2: Math.min(innerWidth, arc ? arc.cx + arc.rx * .62 : r.right), y: r.top, fixed: otFixedEl(q.el) };
}
function otSY(P, x) { return P && P.arc && typeof walkSY === 'function' ? walkSY(P, x) : P ? P.y : 0; }
function otSlope(P, x) { if (!P || !P.arc) return 0; const h = 2; return (otSY(P, x + h) - otSY(P, x - h)) / (2 * h); }   // >0 = fällt nach rechts ab
// Liegt das Element in einem festen Teil (Tab-Leiste, Kopfleiste, Meldungen, Fenster)? Dann scrollt es nicht mit. Ergebnis je Element gemerkt.
const _otFix = new WeakMap();
function otFixedEl(el) {
  if (!el) return 1; if (_otFix.has(el)) return _otFix.get(el); let f = 0;
  try { for (let e = el; e && e !== document.body; e = e.parentElement) { if (getComputedStyle(e).position === 'fixed') { f = 1; break; } } } catch (er) { logErr('ot:fix', er); }
  _otFix.set(el, f); return f;
}
function otMake(t, x, y, vx, vy) { return { id: t.id, x, y, vx: vx || 0, vy: vy || 0, plat: null, ph: Math.random() * 6, img: null, tap: null, spin: 0, rot: 0, sq: 0, real: true, realT0: t.fresh ? performance.now() : -9e9, cv: null }; }
function outToyAdd(id, x, y, vx = 0, vy = -260) {
  let L = outToys().filter(t => t.id !== id); _ot.items.filter(q => q.id === id).forEach(otDrop); _ot.items = _ot.items.filter(q => q.id !== id);
  L.push({ id, t: now(), fx: x / innerWidth, fy: y / innerHeight });
  while (L.length > OT_MAX) { const old = L.shift(); const q = _ot.items.find(z => z.id === old.id); if (q && typeof walkPuff === 'function' && _wk && _wk.o) walkPuff(_wk.o, q.x, q.y - 10, 8, ['#ffffff', '#c9b8e8']); _ot.items.filter(z => z.id === old.id).forEach(otDrop); _ot.items = _ot.items.filter(z => z.id !== old.id); }
  S.outToys = L; _ot.items.push(otMake({ id, fresh: 1 }, x, y, vx, vy)); save(); otEnsure(); try { toyBtnSync(); } catch (e) { logErr('ot:btn', e); }
}
function otDrop(q) { if (q && q.cv) { q.cv.remove(); q.cv = null; } }
function outToysClear() { const n = outToysN(); _ot.items.forEach(q => { for (let i = 0; i < 6; i++) _otPuff.push({ x: q.x, y: q.y - 10, vx: (Math.random() - .5) * 120, vy: -Math.random() * 90, life: .5, c: i % 2 ? '#ffffff' : '#c9b8e8' }); otDrop(q); }); S.outToys = []; _ot.items = []; return n; }
const _otPuff = [];
function otEnsure() {
  const L = outToys(); if (!L.length && !_otPuff.length) { if (_ot.cv) { taktDel('toys'); _ot.cv.remove(); _ot.cv = null; } _ot.items.forEach(otDrop); _ot.items = []; return; }
  L.forEach(t => { if (!_ot.items.some(q => q.id === t.id)) _ot.items.push(otMake(t, (t.fx || .5) * innerWidth, Math.min((t.fy || .3) * innerHeight, otBot() - 40), 0, 0)); });
  _ot.items.filter(q => !L.some(t => t.id === q.id)).forEach(otDrop); _ot.items = _ot.items.filter(q => L.some(t => t.id === q.id));
  if (!_ot.cv) { const cv = document.createElement('canvas'); cv.id = 'otcv'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv); _ot.cv = cv; _ot.last = performance.now(); otScan(_ot.last, true); taktAdd('toys', otFrame); }   // v3.243: zentraler Takt
}
function otLand(q, yPrev) { // Fläche unter dem Spielzeug, die es in diesem Schritt erreicht hat – mit FRISCH gemessener Lage (v3.242)
  const bot = otBot(); let best = null;
  _ot.plats.forEach(p0 => { if (q.x < p0.x1 - 30 || q.x > p0.x2 + 30) return; const p = otPlatNow(p0); if (!p || q.x < p.x1 - 2 || q.x > p.x2 + 2) return; const sy = otSY(p, q.x);
    if (sy >= yPrev - 1 && sy <= q.y + 1 && (!best || sy < best.sy)) best = Object.assign(p, { sy }); });
  if (best) return best; if (q.y >= bot) return { key: 'boden', x1: 0, x2: innerWidth, y: bot, fixed: 1, sy: bot }; return null;
}
// v3.234: Handy neigen → Spielzeug draußen rollt (Ball) oder rutscht (anderes) nach links/rechts. -1…1, 0 = flach gehalten; nur Spielzeug, nicht das Pixelmonster
function otTilt() { return (typeof _tilt !== 'undefined' && now() - _tilt.t < 1500 && Math.abs(_tilt.g) > 8) ? Math.sign(_tilt.g) * Math.min(1, (Math.abs(_tilt.g) - 8) / 30) : 0; }
function otHW(q) { return (OT_ROUND.includes(q.id) ? 5 : 5.5) * otK(); }
function otStep(q, dt, ts) {
  const ball = OT_ROUND.includes(q.id), kite = q.id === 'drachen', hw = otHW(q);
  q.sq *= Math.pow(.0005, dt);   // Stauchung klingt ab
  if (kite) { const base = otPlatNow(q.plat) || { y: Math.min(q.y + 90, otBot()) }; q.x += Math.sin(ts / 1700 + q.ph) * 18 * dt + q.vx * dt; q.vx *= Math.pow(.2, dt); q.y += ((base.y - 80 + Math.sin(ts / 900 + q.ph) * 8) - q.y) * Math.min(1, dt * 2); q.x = clamp(q.x, hw, innerWidth - hw); q.rot = Math.sin(ts / 700 + q.ph) * .18 + q.vx * .002; if (!q.plat) { const L = otLand({ x: q.x, y: q.y + 80 }, q.y); if (L) q.plat = L; } return; }
  const [mx0, my0] = typeof motionAcc === 'function' ? motionAcc(1.2) : [0, 0], MS = (ball ? 230 : 170) / otMass(q), mx = -mx0 * MS, my = -my0 * MS;   // v3.258: Schwung des Handys (träge: gegen die Bewegung)
  let P2 = q.plat ? otPlatNow(q.plat) : null;
  if (P2 && (q.x < P2.x1 - 1 || q.x > P2.x2 + 1)) P2 = null;   // vom Rand gerollt / Fläche weg (v3.242: weggescrollt bleibt es liegen)
  if (P2 && q.vy >= 0) {
    q.y = otSY(P2, q.x); q.plat = P2; q.vy = 0; const sl = otSlope(P2, q.x); if (sl) q.vx += sl * OT_G * (ball ? .55 : .12) * dt;   // Ei-Rundung: rollt hinunter
    q.vx += otTilt() * (ball ? 560 : 700) / Math.sqrt(otMass(q)) * dt + mx * dt; if (my < 0) q.vy = my * dt * 4;   /* Ruck: rutscht/rollt, beim Abbremsen nach oben hebt es ab */ q.vx *= Math.pow(ball ? .55 : .02, dt); if (Math.abs(q.vx) < 4 && Math.abs(sl) < .05) q.vx = 0; q.x += q.vx * dt;
    q.rot += ball ? q.vx * dt / hw : 0; q.spin += q.vx * dt * .08;   // Ball dreht sich wie echt (Weg / Radius)
  } else {
    q.plat = null; const y0 = q.y; q.vy += OT_G * dt + my * dt; q.vx += mx * dt; q.vx *= Math.pow(.85, dt); q.x += q.vx * dt; q.y += q.vy * dt; q.spin += q.vx * dt * .05; q.rot += (ball ? q.vx / hw : q.vx * .004) * dt;
    if (q.vy > 0) { const L = otLand(q, y0); if (L) { q.y = L.sy; const imp = q.vy;
      if (imp > 260 && (ball || imp > 700 * Math.sqrt(otMass(q)))) { q.vy = -imp * (ball ? .58 : .22) / Math.sqrt(otMass(q)); q.vx *= ball ? .85 : .5; q.sq = Math.min(1, imp / 1100); if (ball && typeof walkSnd === 'function' && q.vy < -200) walkSnd('boing'); }
      else { q.vy = 0; q.plat = L; q.sq = Math.min(.6, imp / 1400); }
      // Wumms: Partikel bei Aufprall
      if (imp > 150 && typeof walkPuff === 'function' && _wk && _wk.o) walkPuff(_wk.o, q.x, q.y - 5 * otK(), Math.min(8, Math.round(imp / 100)), ['#ffffff', '#ffe14f', '#5ce1e6', '#c9b8e8']);
      // Squash-Effekt stärker
      q.sq = Math.max(q.sq, Math.min(1.2, imp / 800));
    } }
  }
  { const [wl, wr] = typeof screenWalls === 'function' ? screenWalls(q.y, hw) : [hw, innerWidth - hw]; if (q.x < wl) { q.x = wl; q.vx = Math.abs(q.vx) * .6; } if (q.x > wr) { q.x = wr; q.vx = -Math.abs(q.vx) * .6; } }   /* v3.257: runde Bildschirmecken */
  if (q.y < -2000) { q.y = -2000; q.vy = Math.abs(q.vy) * .3; }
  if (!ball && q.plat) q.rot *= Math.pow(.002, dt);   // liegt: richtet sich auf
  const o = typeof _wk !== 'undefined' && _wk && _wk.o; // draußen: Pixelmonster läuft gegen den Ball → Kick
  if (ball && o && !o.hidden && o.plat && q.plat && Math.abs(q.vx) < 20 && Math.abs(o.x - q.x) < (o.m || 12) + hw && Math.abs(o.y - q.y) < 6 && Math.random() < .03) { q.vx = (q.x >= o.x ? 1 : -1) * (180 + Math.random() * 160) / otMass(q); q.vy = (-280 - Math.random() * 160) / Math.sqrt(otMass(q)); q.plat = null; if (typeof walkSnd === 'function') walkSnd('boing'); }
}
/* Spielzeuge stoßen sich gegenseitig an. v3.275 (Andi: „physikalisch richtig?“): echte 2D-Prüfung statt nur nebeneinander –
   - gleiche Höhe: auseinanderschieben, elastischer Stoß mit Gewicht (wie bisher, v3.258)
   - eins fällt auf ein anderes: es landet OBEN drauf (Abprall je nach Art: Ball springt, Teddy plumpst), liegt es nur mit der Kante auf,
     rutscht es seitlich herunter; das untere bekommt einen kleinen Stoß nach unten (Stauchung)
   Höhe eines Spielzeugs: otTH (passt zur Trefferfläche otHit). Der Drachen fliegt und stößt nichts. */
function otTH(q) { return 11 * otK(); }
function otCollide() {
  const L = _ot.items; L.forEach(q => { q.onToy = null; }); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (a.id === 'drachen' || b.id === 'drachen') continue; const d = b.x - a.x, need = otHW(a) + otHW(b) - 2;
    if (Math.abs(d) >= need) continue;
    const dy = b.y - a.y;
    if (Math.abs(dy) <= 6) {   // nebeneinander
      const push = (need - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); a.x -= push; b.x += push;
      const ma = otMass(a), mb = otMass(b), va = a.vx, vb = b.vx; a.vx = ((ma - mb) * va + 2 * mb * vb) / (ma + mb) * .8; b.vx = ((mb - ma) * vb + 2 * ma * va) / (ma + mb) * .8;   // v3.258: elastischer Stoß mit Gewicht
      continue;
    }
    const up = dy < 0 ? b : a, lo = dy < 0 ? a : b, top = lo.y - otTH(lo);
    if (up.y <= top || up.y - otTH(up) >= lo.y) continue;            // berühren sich nicht
    if (up.vy < 0 && up.y < top + otTH(lo) * .5) continue;            // fliegt gerade nach oben weg
    up.y = top; up.plat = null;
    const imp = up.vy, ball = OT_ROUND.includes(up.id);
    if (imp > 260) { up.vy = -imp * (ball ? .5 : .15) / Math.sqrt(otMass(up)); up.sq = Math.min(1, imp / 1100); lo.sq = Math.max(lo.sq, Math.min(.5, imp * otMass(up) / 2200)); if (ball && typeof walkSnd === 'function' && up.vy < -200) walkSnd('boing'); }
    else { up.vy = 0; up.vx *= Math.pow(.02, 1 / 60); up.rot *= .9; }   // liegt oben auf: bremst wie auf einer Fläche
    const off = (up.x - lo.x) / need;                                     // −1…1: wie weit von der Mitte
    if (Math.abs(off) > .55 || ball) up.vx += Math.sign(off || (Math.random() - .5)) * (ball ? 90 : 60) * Math.abs(off || .3);   // Kante / rund → rutscht oder rollt herunter
    up.onToy = lo.id;
  }
  otPetBump();
}
/* v3.275: Spielzeug und Pixelmonster – das Pixelmonster ist ein festes Hindernis (es wird nie weggeschoben und immer VOR dem Spielzeug
   gezeichnet: walkcv z-index 30 > Spielzeug 29). Fällt Spielzeug auf den Kopf, prallt es ab und kullert zur Seite; läuft das Pixelmonster
   gegen liegendes Spielzeug, wird es ein Stück mitgeschoben (der Ball-Kick in otStep bleibt). */
function otPetBump() {
  const o = typeof _wk !== 'undefined' && _wk && _wk.phase === 'out' && _wk.o; if (!o || o.hidden || o.modal || o.st === 'portal' || o.st === 'chaos') return;
  const pw = (o.m || 12) * .8, head = o.y - (o.hh || 30) * 1.05;
  _ot.items.forEach(q => {
    if (q.id === 'drachen') return; const hw = otHW(q), dx = q.x - o.x;
    if (Math.abs(dx) >= pw + hw || q.y <= head || q.y - otTH(q) >= o.y) return;
    let s = Math.sign(dx || (Math.random() - .5)); const [wl, wr] = typeof screenWalls === 'function' ? screenWalls(q.y, hw) : [hw, innerWidth - hw];
    if (o.x + s * (pw + hw) > wr - 2) s = -1; else if (o.x + s * (pw + hw) < wl + 2) s = 1;   // am Bildschirmrand: zur freien Seite
    if (q.vy > 0 && q.y - head < otTH(q) * .8) {   // von oben auf den Kopf
      q.y = head; q.vy = -Math.max(120, q.vy * .35) / Math.sqrt(otMass(q)); q.vx = s * Math.max(Math.abs(q.vx), 110 + Math.random() * 60); q.x += s * 3; q.plat = null; q.sq = .5;
      if (typeof walkSnd === 'function') walkSnd('boing');
    } else {                                        // seitlich: heraus schieben
      q.x = o.x + s * (pw + hw); if (Math.sign(q.vx) !== s || Math.abs(q.vx) < 40) q.vx = s * Math.max(40, Math.abs(q.vx) * .5);
    }
  });
}
/* v3.242: Stoß von außen (Explosion, Energiewelle, Zerstörung) – alles im Umkreis r fliegt weg */
function otImpulse(x, y, r, power = 900) {
  _ot.items.forEach(q => { const dx = q.x - x, dy = (q.y - 8) - y, d = Math.hypot(dx, dy); if (d > r) return; const f = (1 - d / r) * power / otMass(q);
    q.vx += (dx / (d || 1)) * f; q.vy = Math.min(q.vy, -Math.abs(f) * .7 - 120); q.plat = null; q.sq = .4; });
}
function otRemember() { const L = outToys(); _ot.items.forEach(q => { const t = L.find(z => z.id === q.id); if (t) { t.fx = q.x / innerWidth; t.fy = clamp(q.y, 0, innerHeight) / innerHeight; } }); }
const OT_SPAN = 96;   // v3.305: Kantenlänge der Spielzeug-Leinwand in Pixel-Einheiten (vorher 30 → Rakete/Frisbee wurden bei der Antipp-Animation abgeschnitten)
function otDrawPixel(c, q, B) { // pixelige Fassung (wie im Zimmer) – mittig in die Leinwand
  const it = ITEM[q.id]; if (!it) return; const S2 = OT_SPAN, tc = _ot.tc || (_ot.tc = Object.assign(document.createElement('canvas'), { width: S2, height: S2 })), x2 = tc.getContext('2d');
  x2.imageSmoothingEnabled = false; x2.clearRect(0, 0, S2, S2); const old = LCD_MODE; LCD_MODE = false;
  const tp = typeof toyTapPose === 'function' ? toyTapPose(q) : { dx: 0, dy: 0, flip: null }, cols = (S.tint && S.tint[q.id]) ? [S.tint[q.id], ...it.c.slice(1)] : it.c, f = FRAME;
  const bx = S2 / 2 - 5 + (tp.dx || 0), by = S2 / 2 - 5 + (tp.dy || 0), flip = tp.flip != null ? tp.flip : q.id === 'kreisel' ? Math.floor(f / 3) % 2 === 1 : q.vx < 0;   // Bild (10×10) mittig
  drawSpr(x2, it.spr, bx, by, cols, 1, flip);
  if (q.id === 'blasen') for (let j = 0; j < 4; j++) { const yy = S2 / 2 - 7 - ((f * .6 + j * 11 + q.ph * 9) % 28), xx = bx + 5 + Math.round(Math.sin(f / 9 + j) * 5); if (yy > 13) { P(x2, xx, yy, '#bff4ff'); P(x2, xx + 1, yy, '#bff4ff'); P(x2, xx, yy - 1, '#ffffff'); } }
  if (typeof toyTapFx === 'function') toyTapFx(x2, tp, bx, by, { w: S2, h: S2 });
  LCD_MODE = old; c.imageSmoothingEnabled = false; c.drawImage(tc, 0, 0, S2, S2, -B / 2, -B / 2, B, B);
}
function otFrame(ts) {
  if (!_ot.cv) return taktDel('toys'); const cv = _ot.cv, c = cv.getContext('2d');
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  const dt = Math.min(.04, (ts - _ot.last) / 1000); _ot.last = ts; c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
  const hide = !!document.querySelector('#mod .sheet') || document.hidden;
  _ot.items.forEach(q => { if (q.cv) q.cv.style.display = hide || (q.brk && ts < q.brk) ? 'none' : ''; });   // v3.360 (C2): q.brk = kurz kaputt, kommt dann heil zurück
  if (hide) return;   // Fenster offen: Spielzeug ruht unsichtbar
  try { otScan(ts, false); _ot.items.forEach(q => otStep(q, dt, ts)); otCollide(); _ot.items.forEach(q => otPlace(q, ts, c)); if (Math.floor(ts / 2000) !== _ot.memT) { _ot.memT = Math.floor(ts / 2000); otRemember(); czShopToySweep(); } } catch (e) { logErr('ot:frame', e); }
  for (let i = _otPuff.length - 1; i >= 0; i--) { const z = _otPuff[i]; z.life -= dt; if (z.life <= 0) { _otPuff.splice(i, 1); continue; } z.x += z.vx * dt; z.y += z.vy * dt; c.globalAlpha = Math.min(1, z.life * 2); c.fillStyle = z.c; c.fillRect(Math.round(z.x), Math.round(z.y), 3, 3); } c.globalAlpha = 1;
  if (!_ot.items.length && !_otPuff.length) otEnsure();
}
/* Eigene Leinwand je Spielzeug zeichnen und hinstellen. Liegt es auf mitscrollendem Inhalt → im Dokument verankert (absolute). */
function otPlace(q, ts, c) {
  const k = otK(), B = Math.round(OT_SPAN * k), dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!q.cv || !q.cv.isConnected) { const e = document.createElement('canvas'); e.className = 'otoy'; e.width = Math.round(B * dpr); e.height = Math.round(B * dpr); e.style.width = B + 'px'; e.style.height = B + 'px'; document.body.appendChild(e); q.cv = e; }
  const cv = q.cv, x = cv.getContext('2d'); if (cv.width !== Math.round(B * dpr)) { cv.width = cv.height = Math.round(B * dpr); cv.style.width = cv.style.height = B + 'px'; }
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(dpr, 0, 0, dpr, B / 2 * dpr, B / 2 * dpr);
  const cy = q.y - 5 * k, onDoc = !!(q.plat && !q.plat.fixed && q.vy >= 0);
  if (q.plat) { x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(0, 5 * k, 4.5 * k * (1 + q.sq * .4), 1.4 * k, 0, 0, Math.PI * 2); x.fill(); }   // weicher Schatten
  const sq = q.sq || 0; x.save(); x.translate(0, 5 * k); x.scale(1 + sq * .35, 1 - sq * .3); x.translate(0, -5 * k);
  const e = (performance.now() - q.realT0) / 450;
  if (!q.real || e < 1) { x.save(); x.globalAlpha = q.real ? Math.max(0, 1 - e) : 1; x.rotate(OT_ROUND.includes(q.id) ? Math.round(q.rot * 4) / 4 : 0); otDrawPixel(x, q, B); x.restore(); }
  if (q.real) { x.save(); x.globalAlpha = Math.min(1, Math.max(0, e)); const tp = typeof toyTapPose === 'function' ? toyTapPose(q) : { dx: 0, dy: 0 }; x.translate((tp.dx || 0) * k, (tp.dy || 0) * k); otRealDraw(x, q.id, 0, 0, 5.2 * k, q.rot, ts, q); x.restore();
    if (e < 1.4 && e > 0) { x.save(); x.globalAlpha = Math.max(0, 1 - e / 1.4); x.strokeStyle = '#ffffff'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 6 * k * (.6 + e * .6), 0, Math.PI * 2); x.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + e * 3, rr = 8 * k * (.5 + e * .5); x.fillStyle = i % 2 ? '#ffe14f' : '#ffffff'; x.fillRect(Math.cos(a) * rr - 1.5, Math.sin(a) * rr - 1.5, 3, 3); } x.restore(); } }
  x.restore();
  const sx = onDoc ? window.scrollX : 0, sy = onDoc ? window.scrollY : 0; cv.style.position = onDoc ? 'absolute' : 'fixed';
  cv.style.transform = `translate3d(${(q.x - B / 2 + sx).toFixed(1)}px,${(cy - B / 2 + sy).toFixed(1)}px,0)`;
  if (q.id === 'drachen' && q.plat) { const p2 = otPlatNow(q.plat); if (p2) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo(q.x + 20, (q.y + p2.y) / 2 + 20, q.x - 10, p2.y); c.stroke(); } }
}

/* ---------- v3.242 REAL: Spielzeug „echt“ gezeichnet (weich, Licht von links oben, Glanz, Schatten) ----------
   otRealDraw(c, id, x, y, r, rot, ts, q?) – r = Radius in px. Eigene Zeichnungen für die runden/bewegten Spielzeuge,
   alle anderen: geglättete Fassung der Pixel-Figur mit Licht und Glanz (otRealGeneric, je Spielzeug zwischengespeichert). */
function otCol(id, i, fb) { const it = ITEM[id]; const c = it && it.c ? it.c.slice() : []; if (S.tint && S.tint[id]) c[0] = S.tint[id]; return c[i] || fb; }
function otShade(c, x, y, r, col, hi = 'rgba(255,255,255,.85)') { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); g.addColorStop(0, hi); g.addColorStop(.25, col); g.addColorStop(1, otDark(col, .45)); return g; }
function otDark(hex, f) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return 'rgba(0,0,0,.6)'; const n = parseInt(m[1], 16), r = (n >> 16) * (1 - f), g = ((n >> 8) & 255) * (1 - f), b = (n & 255) * (1 - f); return `rgb(${r | 0},${g | 0},${b | 0})`; }
function otGloss(c, x, y, r) { const g = c.createRadialGradient(x - r * .4, y - r * .45, 0, x - r * .4, y - r * .45, r * .55); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
const OT_REAL = {
  ball(c, r, rot, ts, id) { /* v3.257: Fußball (nur noch für umgefärbte Bälle – sonst Grafik aus OT_ART); Flicken in Wunschfarbe, drehen sich mit */
    const pc = otCol(id, 0, '#1a1030'); c.fillStyle = otShade(c, 0, 0, r, '#f4f4f8'); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.clip(); c.rotate(rot); c.fillStyle = pc;
    const pent = (cx, cy, s, a0) => { c.beginPath(); for (let k = 0; k < 5; k++) { const a = a0 + k * Math.PI * 2 / 5; c.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); } c.closePath(); c.fill(); };
    pent(0, 0, r * .36, -Math.PI / 2); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; pent(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, r * .34, a + Math.PI / 5); }
    c.restore(); c.strokeStyle = '#1a1030'; c.lineWidth = Math.max(1, r * .08); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); otGloss(c, 0, 0, r); },
  huepfball(c, r, rot, ts, id) { const R2 = r * 1.15, o = otCol(id, 0, '#ff6b3d'), y2 = otCol(id, 1, '#ffcf3f');
    c.fillStyle = otShade(c, 0, 0, R2, o); c.beginPath(); c.arc(0, 0, R2, 0, Math.PI * 2); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, R2, 0, Math.PI * 2); c.clip(); c.rotate(rot); c.strokeStyle = y2; c.lineWidth = R2 * .28; c.beginPath(); c.arc(0, 0, R2 * .62, 0, Math.PI * 2); c.stroke(); c.restore();
    c.fillStyle = otShade(c, -R2 * .35, -R2 * 1.02, R2 * .26, o); c.beginPath(); c.arc(-R2 * .35, -R2 * .98, R2 * .24, 0, Math.PI * 2); c.arc(R2 * .35, -R2 * .98, R2 * .24, 0, Math.PI * 2); c.fill(); otGloss(c, 0, 0, R2); },
  kristallkugel(c, r, rot, ts, id) { const g = otCol(id, 0, '#a98cff'), w = otCol(id, 1, '#5e3a1e'); c.fillStyle = otShade(c, 0, r * .9, r * .7, w); c.fillRect(-r * .7, r * .55, r * 1.4, r * .5);
    const gl = c.createRadialGradient(0, 0, r * .1, 0, 0, r); gl.addColorStop(0, 'rgba(255,255,255,.9)'); gl.addColorStop(.35, g); gl.addColorStop(1, otDark(g, .55)); c.fillStyle = gl; c.beginPath(); c.arc(0, -r * .1, r * .85, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 5; i++) { const a = ts / 900 + i * 1.3; c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(Math.cos(a) * r * .4, -r * .1 + Math.sin(a * 1.3) * r * .35, r * .06, 0, Math.PI * 2); c.fill(); } otGloss(c, 0, -r * .1, r * .85); },
  schneekugel(c, r, rot, ts, id) { const w = otCol(id, 2, '#c98a4a'); c.fillStyle = otShade(c, 0, r * .9, r * .7, w); c.fillRect(-r * .75, r * .5, r * 1.5, r * .55);
    c.fillStyle = 'rgba(190,232,255,.55)'; c.beginPath(); c.arc(0, -r * .1, r * .85, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, r * .45, r * .7, r * .18, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3fb950'; c.beginPath(); c.moveTo(0, -r * .5); c.lineTo(r * .3, r * .35); c.lineTo(-r * .3, r * .35); c.fill();
    for (let i = 0; i < 9; i++) { const yy = ((ts / 1600 + i * .37) % 1) * r * 1.4 - r * .8, xx = Math.sin(ts / 700 + i * 2) * r * .55; if (Math.hypot(xx, yy + r * .1) < r * .8) { c.fillStyle = '#ffffff'; c.fillRect(xx - 1, yy - 1, 2.2, 2.2); } } otGloss(c, 0, -r * .1, r * .85); },
  frisbee(c, r, rot, ts, id) { const a = otCol(id, 0, '#ff5ca8'), b = otCol(id, 1, '#ffcf3f'), t = Math.sin(rot * .5) * .25 + .45;
    c.fillStyle = otDark(a, .35); c.beginPath(); c.ellipse(0, r * .12, r * 1.3, r * t + r * .1, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = otShade(c, 0, 0, r * 1.3, a); c.beginPath(); c.ellipse(0, 0, r * 1.3, r * t, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = b; c.lineWidth = r * .14; c.beginPath(); c.ellipse(0, 0, r * .8, r * t * .6, 0, 0, Math.PI * 2); c.stroke(); otGloss(c, 0, 0, r * .9); },
  kreisel(c, r, rot, ts, id) { const a = otCol(id, 0, '#ffcf3f'), b = otCol(id, 1, '#ff5ca8'), ph = ts / 60;
    c.fillStyle = '#5a4a3a'; c.fillRect(-r * .08, -r * 1.2, r * .16, r * .5); c.save(); c.beginPath(); c.moveTo(-r, -r * .5); c.quadraticCurveTo(0, -r * .9, r, -r * .5); c.lineTo(0, r); c.closePath(); c.clip();
    c.fillStyle = a; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = b; for (let i = -3; i < 4; i++) { const xx = ((i * r * .5 + ph) % (r * 3)) - r * 1.5; c.fillRect(xx, -r, r * .25, 2 * r); }
    const sh = c.createLinearGradient(-r, 0, r, 0); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(.4, 'rgba(255,255,255,.35)'); sh.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); },
  blasen(c, r, rot, ts, id, q) { const ph = (q && q.ph) || 0; for (let i = 0; i < 4; i++) { const tt = ((ts / 2200 + i * .25 + ph) % 1), yy = r - tt * r * 3.2, xx = Math.sin(ts / 600 + i * 2 + ph) * r * .6, rr = r * (.28 + (i % 2) * .14) * (1 - tt * .3);
      c.save(); c.globalAlpha = Math.min(1, (1 - tt) * 2); const g = c.createRadialGradient(xx - rr * .3, yy - rr * .3, rr * .1, xx, yy, rr); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(.7, `hsla(${(ts / 20 + i * 70) % 360},90%,75%,.25)`); g.addColorStop(1, 'rgba(255,255,255,.75)');
      c.fillStyle = g; c.beginPath(); c.arc(xx, yy, rr, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(xx - rr * .4, yy - rr * .4, rr * .15, 0, Math.PI * 2); c.fill(); c.restore(); }
    c.fillStyle = otShade(c, 0, r * .4, r * .45, otCol(id, 0, '#7ae0ff')); c.fillRect(-r * .25, r * .1, r * .5, r * .8); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -r * .05, r * .3, 0, Math.PI * 2); c.stroke(); },
  drachen(c, r, rot, ts, id) { const a = otCol(id, 0, '#ff5ca8'), b = otCol(id, 1, '#ffcf3f'), d = otCol(id, 2, '#3fa9ff'); c.save(); c.rotate(rot);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, r * 1.3); for (let i = 1; i <= 6; i++) c.lineTo(Math.sin(ts / 260 + i) * r * .35, r * 1.3 + i * r * .32); c.stroke();
    [[a, -1, -1], [b, 1, -1], [d, -1, 1], [a, 1, 1]].forEach(([col, sx, sy]) => { c.fillStyle = sy < 0 ? col : otDark(col, .2); c.beginPath(); c.moveTo(0, 0); c.lineTo(sx * r, sy < 0 ? -r * .2 : -r * .2); c.lineTo(0, sy < 0 ? -r * 1.2 : r * 1.3); c.closePath(); c.fill(); });
    c.strokeStyle = 'rgba(26,16,48,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -r * 1.2); c.lineTo(0, r * 1.3); c.moveTo(-r, -r * .2); c.lineTo(r, -r * .2); c.stroke();
    for (let i = 0; i < 3; i++) { c.fillStyle = [a, b, d][i]; const yy = r * 1.3 + (i + 1) * r * .5; c.beginPath(); c.ellipse(Math.sin(ts / 260 + i * 2) * r * .3, yy, r * .18, r * .09, .6, 0, Math.PI * 2); c.fill(); } c.restore(); },
  zauberwuerfel(c, r, rot, ts, id) { const cols = [otCol(id, 0, '#ff3d3d'), otCol(id, 1, '#3fa9ff'), otCol(id, 2, '#ffcf3f'), '#3fb950', '#ffffff', '#ff8a00'], s = r * .95; c.save(); c.rotate(rot * .3);
    const face = (pts, ci, dk) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const P0 = (u, v) => [pts[0][0] + (pts[1][0] - pts[0][0]) * u + (pts[2][0] - pts[0][0]) * v, pts[0][1] + (pts[1][1] - pts[0][1]) * u + (pts[2][1] - pts[0][1]) * v];
      const a = P0(i / 3 + .03, j / 3 + .03), b = P0((i + 1) / 3 - .03, j / 3 + .03), d = P0((i + 1) / 3 - .03, (j + 1) / 3 - .03), e = P0(i / 3 + .03, (j + 1) / 3 - .03); c.fillStyle = otDark(cols[(ci + i + j * 2) % 6], dk); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.fill(); } };
    c.fillStyle = '#1a1030'; c.beginPath(); c.moveTo(0, -s); c.lineTo(s, -s * .5); c.lineTo(s, s * .5); c.lineTo(0, s); c.lineTo(-s, s * .5); c.lineTo(-s, -s * .5); c.fill();
    face([[0, -s], [s, -s * .5], [-s, -s * .5]], 0, 0); face([[-s, -s * .5], [0, 0], [-s, s * .5]], 2, .15); face([[0, 0], [s, -s * .5], [0, s]], 4, .3); c.restore(); },
  quietscheente(c, r, rot, ts, id) { const y = otCol(id, 0, '#ffe14f'), o = otCol(id, 1, '#ff8a00'); c.save(); c.rotate(Math.sin(ts / 500) * .08);
    c.fillStyle = otShade(c, 0, r * .25, r * 1.05, y); c.beginPath(); c.ellipse(0, r * .3, r * 1.05, r * .7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = otShade(c, -r * .35, -r * .45, r * .55, y); c.beginPath(); c.arc(-r * .35, -r * .4, r * .55, 0, Math.PI * 2); c.fill();
    c.fillStyle = o; c.beginPath(); c.ellipse(-r * .95, -r * .3, r * .32, r * .14, -.15, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1a1030'; c.beginPath(); c.arc(-r * .5, -r * .55, r * .09, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .53, -r * .58, r * .03, 0, Math.PI * 2); c.fill();
    c.fillStyle = otDark(y, .12); c.beginPath(); c.ellipse(r * .25, r * .2, r * .45, r * .25, -.4, 0, Math.PI * 2); c.fill(); c.restore(); },
  teddy(c, r, rot, ts, id) { const b = otCol(id, 0, '#c98a4a'), sh = (x, y, rr) => { c.fillStyle = otShade(c, x, y, rr, b); c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill(); };
    sh(-r * .55, -r * .95, r * .3); sh(r * .55, -r * .95, r * .3); sh(0, r * .35, r * .75); sh(-r * .6, r * .85, r * .28); sh(r * .6, r * .85, r * .28); sh(0, -r * .5, r * .6);
    c.fillStyle = '#f0d2a8'; c.beginPath(); c.ellipse(0, -r * .35, r * .26, r * .2, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1a1030'; [[-.22, -.62], [.22, -.62]].forEach(([x, y]) => { c.beginPath(); c.arc(x * r, y * r, r * .07, 0, Math.PI * 2); c.fill(); }); c.beginPath(); c.arc(0, -r * .42, r * .08, 0, Math.PI * 2); c.fill(); }
};
const _otGen = new Map();
function otRealGeneric(id) { // geglättete Pixel-Figur mit Licht – einmal je Spielzeug/Farbe erzeugt
  const it = ITEM[id]; if (!it) return null; const key = id + '|' + ((S.tint && S.tint[id]) || ''); if (_otGen.has(key)) return _otGen.get(key);
  const a = Object.assign(document.createElement('canvas'), { width: 30, height: 30 }), ax = a.getContext('2d'); ax.imageSmoothingEnabled = false; const old = LCD_MODE; LCD_MODE = false;
  try { drawSpr(ax, it.spr, 10, 10, (S.tint && S.tint[id]) ? [S.tint[id], ...it.c.slice(1)] : it.c, 1, false); } catch (e) { logErr('ot:gen', e); } LCD_MODE = old;
  const big = Object.assign(document.createElement('canvas'), { width: 120, height: 120 }), bx = big.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(a, 0, 0, 120, 120);   // ×4 scharf
  const out = Object.assign(document.createElement('canvas'), { width: 120, height: 120 }), ox = out.getContext('2d'); ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = 'high';
  try { ox.filter = 'blur(2.2px)'; } catch (e) { logErr('ot:blur', e); } ox.drawImage(big, 0, 0); ox.filter = 'none';
  const d = ox.getImageData(0, 0, 120, 120), px = d.data; for (let i = 3; i < px.length; i += 4) px[i] = px[i] > 110 ? 255 : 0;   // weiche, aber klare Kante (Schwellwert)
  ox.putImageData(d, 0, 0); ox.globalCompositeOperation = 'source-atop';
  const g = ox.createRadialGradient(46, 46, 4, 60, 60, 64); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); ox.fillStyle = g; ox.fillRect(0, 0, 120, 120);
  ox.globalCompositeOperation = 'source-over'; _otGen.set(key, out); return out;
}
/* v3.257: Spielzeug-Grafiken (OT_ART, 65-welt-spielzeug-art.js) – einmal geladen, auf das Motiv zugeschnitten und klein
   vorgerechnet (kein SVG-Neuzeichnen pro Bild). null, solange noch lädt oder wenn das Spielzeug umgefärbt ist. */
const _otArt = new Map(), OT_ART_PX = 128;
function otArt(id) {
  if (typeof OT_ART === 'undefined' || !OT_ART[id] || (S.tint && S.tint[id])) return null;
  const have = _otArt.get(id); if (have) return have.ready ? have : null;
  const e = { ready: false, cv: null, w: 0, h: 0 }; _otArt.set(id, e); const im = new Image();
  im.onload = () => { try {
    const big = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), bx = big.getContext('2d'); bx.drawImage(im, 0, 0, 256, 256);
    const d = bx.getImageData(0, 0, 256, 256).data; let x1 = 256, y1 = 256, x2 = -1, y2 = -1;
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) if (d[(y * 256 + x) * 4 + 3] > 12) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
    if (x2 < 0) return; const w = x2 - x1 + 1, h = y2 - y1 + 1, k = OT_ART_PX / Math.max(w, h);
    e.cv = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }); const ex = e.cv.getContext('2d'); ex.imageSmoothingQuality = 'high';
    ex.drawImage(big, x1, y1, w, h, 0, 0, e.cv.width, e.cv.height); e.w = e.cv.width / OT_ART_PX; e.h = e.cv.height / OT_ART_PX; e.ready = true;
  } catch (err) { logErr('ot:art:' + id, err); } };
  im.onerror = () => logErr('ot:art:load', id); im.src = OT_ART[id]; return null;
}
/* Zeichnet die Grafik: Größe wie die gezeichnete Fassung (~2,5 r), unten bündig auf der Stehfläche (y + r); Kugeln drehen sich beim Rollen. */
function otArtDraw(c, a, id, r, rot, q) {
  const S2 = r * 2.5, w = a.w * S2, h = a.h * S2;
  if (OT_ROUND.includes(id)) { c.translate(0, r - h / 2); c.rotate(rot); c.drawImage(a.cv, -w / 2, -h / 2, w, h); return; }
  if (!(q && q.plat)) c.rotate(rot * .15); c.drawImage(a.cv, -w / 2, r - h, w, h);
}
function otRealDraw(c, id, x, y, r, rot = 0, ts = performance.now(), q = null) {
  c.save(); c.translate(x, y); c.imageSmoothingEnabled = true;
  const art = otArt(id); if (art) { try { otArtDraw(c, art, id, r, rot, q); } catch (e) { logErr('ot:artdraw:' + id, e); } c.restore(); return; }
  try { const f = OT_REAL[id]; if (f) f(c, r, rot, ts, id, q); else { const g = otRealGeneric(id); if (g) { c.rotate(q && q.plat ? 0 : rot * .15); c.drawImage(g, -r * 2.2, -r * 2.2, r * 4.4, r * 4.4); } } } catch (e) { logErr('ot:real:' + id, e); }
  c.restore();
}
/* Antippen: wie im Zimmer (TOYTAP) – der Tipp geht nicht an die App darunter */
function otHit(cx, cy) { const k = otK(); return _ot.items.slice().reverse().find(q => Math.abs(cx - q.x) < 7 * k && cy > q.y - 13 * k && cy < q.y + 3); }
document.addEventListener('pointerdown', e => {
  if (!_ot.cv || !_ot.items.length || document.querySelector('#mod .sheet')) return; if (typeof _cz !== 'undefined' && _cz) return;   // v3.242: Zerstörung läuft – Tipp gehört dem Aufräumen
  const q = otHit(e.clientX, e.clientY); if (!q) return;
  e.preventDefault(); e.stopPropagation(); _ot.sup = performance.now();
  if (q.id === 'ball' || q.id === 'huepfball') { q.vx = (e.clientX < q.x ? 1 : -1) * (220 + Math.random() * 180); q.vy = -480 - Math.random() * 160; q.plat = null; q.sq = .3; if (typeof toyTapPlay !== 'function' || !toyTapPlay(q.id, q)) sfx('jump'); }
  else if (q.id === 'drachen') { q.vx += (Math.random() - .5) * 220; if (typeof toyTapPlay === 'function') toyTapPlay('drachen', q); }
  else { if (!(typeof toyTapPlay === 'function' && toyTapPlay(q.id, q))) { q.vy = -260; q.plat = null; sfx('sel'); } }
  const p = S.pet; if (p && !p.dead) { if (p.toyTapDay !== dkey()) { p.toyTapDay = dkey(); p.toyTapN = 0; } if (p.toyTapN++ < 10) p.st.fun = clamp(p.st.fun + 1, 0, 100); S.stats.toyTaps = (S.stats.toyTaps || 0) + 1; }
}, { capture: true });
document.addEventListener('click', e => { if (_ot.sup > 0 && performance.now() - _ot.sup < 450) { e.preventDefault(); e.stopPropagation(); _ot.sup = 0; } }, { capture: true });
setInterval(() => { try { if (S && (outToysN() || _ot.cv)) otEnsure(); } catch (e) { logErr('ot:ensure', e); } }, 1000);
FAQ.push(['Was passiert mit Spielzeug, das ich draußen zuwerfe?', 'Ist dein Pixelmonster draußen (Magischer Port), tippst du auf die schwebende Spiel-Blase und wirfst ihm ein Spielzeug zu. Fängt es das Spielzeug, wird es „echt“ – weich gezeichnet mit Licht und Schatten. Danach bleibt das Spielzeug draußen auf der App liegen – bis zu 5 Stück: Es fällt, rollt (auf dem Ei die Rundung hinunter) und federt, scrollt mit und fällt beim Reiterwechsel auf die nächste Fläche. Antippen lässt es reagieren wie im Zimmer, den Ball kickst du weg. „AUFRÄUMEN“ am Gerät räumt drinnen und draußen auf; sonst räumt dein Pixelmonster nach einem Tag selbst auf.']);
