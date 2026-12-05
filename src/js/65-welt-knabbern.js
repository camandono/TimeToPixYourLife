/* ================= KNABBERN, KRÜMEL & TRAMPOLIN (v3.241) =================
   Das Pixelmonster ist DRAUSSEN (Magischer Port, 65-welt-ausflug.js) und geht jetzt auch an die Dinge heran, die es dort erkennt:
     nibble    – knabbert die Ecke eines Knopfes / einer Karte an (drei Bisse). Der Biss ist ECHT zu sehen: ein Zahnabdruck, durch den man
                 den Hintergrund sieht. Nur Optik – der Knopf bleibt unverändert und voll klickbar (die Maske schluckt keine Berührung).
                 Aus dem Biss fallen Krümel (echte Physik: Schwerkraft, Aufprall, liegen auf Flächen, rollen über die Kante, scrollen mit).
                 Nach ~30 s wächst der Biss wieder zu (kleiner Funkel), spätestens wenn die Tür zugeht. Bei Hunger knabbert es öfter.
     trampolin – auf Gummi-Knöpfen (WALK_MATS.gummi) hüpft es immer höher; der Knopf gibt bei jeder Landung nach.
   Aufbau: Beide sind Einträge in WALK_EXTRA (65-welt-extras.js: start/pose/draw, Abstand gap, Abbruch räumt auf). Bisse hängen am Element
   (el._wb), nicht im Spielstand – wird die Seite neu gezeichnet, ist der Knopf wieder ganz. Krümel gehören zur Figur-Leinwand (o.cr).
   Zähler: S.stats.nibbles / S.stats.tramps (nur für Erfolge). Doku: docs/12-welt-ausflug.md „Knabbern, Krümel & Materialien“. */
const WALK_NIB = { gapMs: 75000, chomps: 3, healMin: 24000, healMax: 36000, healMs: 900, maxBitten: 6, crumbMax: 40, crumbLife: 9, ext: 14 };
// Knabbergut: nur Knöpfe, Chips, Karten und Kacheln – keine Gerätteile (#nav, .device) und nichts in Fenstern
const WALK_NIB_SEL = 'button, .btn, .bigbtn, .chip, .pill, .qq, .qhbtn, .qpjbtn, .mt, .qcard, .shopit, .stcard, .gamecard, .foecard, .foetile, .cathead, .item';
const WALK_NIB_T = [.95, 2.15, 3.35];   // Zeitpunkte der Bisse (s)
const WALK_NIB_SAY = ['Knusper!', 'Mampf, mampf!', 'Nur mal probieren …', 'Schmeckt nach Pixel!', 'Mmmh, Knopf!', 'Knack! Ups.', 'Nur ein Bissen, ehrlich.', 'Schmeckt ein bisschen nach Plastik.', 'Ich teste die Knusprigkeit.', 'Mmh, Rand mit Geschmack.', 'Das war der leckerste Knopf heute.'];
const _wBit = []; let _wBitIv = 0;       // angeknabberte Elemente (Laufzeit) und der Takt, der sie wieder zuwachsen lässt

/* ---------- Bissspuren als Maske ---------- */
function walkBiteCircles(R, side, i) { // Biss i (0–2) frisst sich an der Oberkante entlang: überlappende Kreise = gezackte Zahnkante
  const d = side < 0 ? 1 : -1, off = [0, 1.15, 2.2][i] * R, r = [.85, .75, .6][i] * R, dy = [0, -.12, .06][i] * R;
  return { x: d * off, y: dy, r };
}
function walkBiteMask(el) {
  const B = el._wb; if (!B) return; const st = el.style, E = WALK_NIB.ext, k = B.heal0 ? 1 - clamp((performance.now() - B.heal0) / WALK_NIB.healMs, 0, 1) : 1;
  const L = B.list.filter(c => c.r * k > .4).map(c => `radial-gradient(circle at ${(c.x + E).toFixed(1)}px ${(c.y + E).toFixed(1)}px, transparent ${(c.r * k).toFixed(1)}px, #000 ${(c.r * k + .7).toFixed(1)}px)`);
  if (!L.length) return walkBiteMaskOff(el);
  // Die Maske ragt rundherum um E px über den Rand hinaus (mask-clip: no-clip) – so bleiben harter Schatten und Rand des Knopfes sichtbar
  const sz = `calc(100% + ${2 * E}px) calc(100% + ${2 * E}px)`, pos = `-${E}px -${E}px`, img = L.join(',');
  st.maskImage = st.webkitMaskImage = img; st.maskComposite = 'intersect'; st.webkitMaskComposite = 'source-in'; st.maskRepeat = st.webkitMaskRepeat = 'no-repeat';
  st.maskSize = st.webkitMaskSize = sz; st.maskPosition = st.webkitMaskPosition = pos; st.maskClip = 'no-clip';
}
function walkBiteMaskOff(el) { const st = el.style; ['maskImage', 'webkitMaskImage', 'maskComposite', 'webkitMaskComposite', 'maskRepeat', 'webkitMaskRepeat', 'maskSize', 'webkitMaskSize', 'maskPosition', 'webkitMaskPosition', 'maskClip'].forEach(k => { st[k] = ''; }); }
function walkBiteTick() {
  const ts = performance.now(), o = _wk && _wk.o;
  for (let i = _wBit.length - 1; i >= 0; i--) {
    const el = _wBit[i], B = el._wb;
    if (!B || !el.isConnected) { _wBit.splice(i, 1); if (B) delete el._wb; continue; }   // Seite wurde neu gezeichnet → Element ist ohnehin neu
    if (!B.heal0 && ts >= B.healAt) B.heal0 = ts;
    if (!B.heal0) continue;
    if (ts - B.heal0 >= WALK_NIB.healMs) { // zugewachsen: Maske weg, kleiner Funkel
      const r = el.getBoundingClientRect(); if (o && r.top > 0) walkPuff(o, r.left + (B.sides[0] < 0 ? 6 : r.width - 6), r.top + 4, 6, ['#ffffff', '#ffe14f', '#ff8fc7']);
      walkBiteMaskOff(el); delete el._wb; _wBit.splice(i, 1); continue;
    }
    walkBiteMask(el);
  }
  if (!_wBit.length && _wBitIv) { clearInterval(_wBitIv); _wBitIv = 0; }
}
function walkBitesHealAll() { const ts = performance.now(); _wBit.forEach(el => { if (el._wb && !el._wb.heal0) el._wb.heal0 = ts; }); }
const walkBiteCount = () => _wBit.length;
function walkBiteAdd(el, side, i, R) { // Biss i an die Ecke (side −1 links / +1 rechts) – gibt den Mittelpunkt im Bildschirm zurück
  const r = el.getBoundingClientRect(), B = el._wb || (el._wb = { list: [], sides: [], healAt: 0, heal0: 0 }), c = walkBiteCircles(R, side, i);
  const cx = (side < 0 ? 1 : r.width - 1) + c.x, cy = 1 + c.y; B.list.push({ x: cx, y: cy, r: c.r }); if (!B.sides.includes(side)) B.sides.push(side);
  B.healAt = performance.now() + WALK_NIB.healMin + Math.random() * (WALK_NIB.healMax - WALK_NIB.healMin); B.heal0 = 0;
  if (!_wBit.includes(el)) _wBit.push(el); if (!_wBitIv) _wBitIv = setInterval(() => { try { walkBiteTick(); } catch (e) { logErr('65k:bite', e); } }, 110);
  walkBiteMask(el); return { x: r.left + cx, y: r.top + cy };
}
function walkNibR(el) { const r = el.getBoundingClientRect(); return clamp(Math.round(Math.min(r.height, r.width) * .3), 6, 12); }
// Darf an diesem Stehpunkt geknabbert werden? Nur Knabbergut, genug Platz, nicht schon völlig angeknabbert, nicht zu viele auf einmal
function walkNibOk(o, q) {
  const el = q && q.el; if (!el || !el.matches || !el.isConnected || q.key === 'fenster') return false;
  if (!el.matches(WALK_NIB_SEL) || el.closest('#nav, .device, #mod')) return false;
  const r = el.getBoundingClientRect(); if (r.width < 44 || r.height < 24) return false;
  const B = el._wb; if (B && B.sides.length >= 2) return false; if (!B && walkBiteCount() >= WALK_NIB.maxBitten) return false;
  return true;
}
// Liegt der Biss frei von Eingaben/Abhak-Knöpfen (Tabu)? Der Biss reicht ~3·R an der Oberkante entlang und R nach unten.
function walkNibClear(o, r, side, R) {
  const x1 = side < 0 ? r.left - 2 : r.right - 3.2 * R, x2 = side < 0 ? r.left + 3.2 * R : r.right + 2, y1 = r.top - 3, y2 = r.top + 2 * R;
  return !o.tabu.some(t => x1 < t.x2 && x2 > t.x1 && y1 < t.y2 && y2 > t.y1);
}
function walkCrumbCols(el) {
  const cs = getComputedStyle(el), bg = cs.backgroundColor, bd = cs.borderTopColor, none = c => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
  return [none(bg) ? '#e8c88a' : bg, none(bd) ? '#1a1030' : bd, '#ffffff'];
}

/* ---------- Krümel mit echter Physik (gehören zur Figur-Leinwand: o.cr) ---------- */
function walkCrumbBurst(o, x, y, side, cols, n) {
  o.cr = o.cr || [];
  for (let i = 0; i < n; i++) o.cr.push({ x, y, vx: side * (25 + Math.random() * 120) * (Math.random() < .25 ? -.4 : 1), vy: -(110 + Math.random() * 210), c: cols[i % cols.length], s: Math.random() < .3 ? 2 : 1, bn: 0, rest: 0, el: null, age: 0, life: WALK_NIB.crumbLife + Math.random() * 3 });
  if (o.cr.length > WALK_NIB.crumbMax) o.cr.splice(0, o.cr.length - WALK_NIB.crumbMax);
}
function walkCrumbTick(o, dt, ts) {
  const L = o.cr; if (!L || !L.length) return;
  for (let i = L.length - 1; i >= 0; i--) {
    const q = L[i]; q.age += dt; if (q.age > q.life) { L.splice(i, 1); continue; }
    let P = q.el && q.el.isConnected ? q.el.getBoundingClientRect() : null;                  // liegt auf einem Element → es scrollt mit
    if (P && (q.x < P.left - 1 || q.x > P.right + 1 || P.top < 0 || P.top > innerHeight)) { P = null; q.el = null; q.rest = 0; }   // über die Kante gerollt / Fläche weg → fällt weiter
    if (q.rest && P) { q.y = P.top; q.x += q.vx * dt; q.vx *= Math.pow(.03, dt); if (Math.abs(q.vx) < 3) q.vx = 0; continue; }
    q.rest = 0; q.el = null; const y0 = q.y; q.vy += 1000 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.x < 2) { q.x = 2; q.vx = Math.abs(q.vx) * .5; } else if (q.x > innerWidth - 2) { q.x = innerWidth - 2; q.vx = -Math.abs(q.vx) * .5; }
    if (q.vy > 0) { const h = o.plats.find(p => q.x >= p.x1 - 1 && q.x <= p.x2 + 1 && p.y >= y0 - 1 && p.y <= q.y + 1);
      if (h) { q.y = h.y; if (q.vy > 150 && q.bn < 2) { q.bn++; q.vy *= -(h.mat === 'gummi' ? .6 : .36); q.vx *= .7; } else { q.vy = 0; q.rest = 1; q.el = h.el; q.vx *= .5; } } }
    if (q.y > innerHeight + 20) L.splice(i, 1);
  }
}
function walkCrumbDraw(c, o, ts, b) {
  const L = o.cr; if (!L || !L.length) return; const u = Math.max(2, Math.round(b * .9));
  L.forEach(q => { const al = clamp((q.life - q.age) / 1.5, 0, 1), s = u * q.s, x = Math.round(q.x - s / 2), y = Math.round(q.y - s);
    c.globalAlpha = al; c.fillStyle = '#1a1030'; c.fillRect(x - 1, y - 1, s + 2, s + 2); c.fillStyle = q.c; c.fillRect(x, y, s, s); });
  c.globalAlpha = 1;
}

/* ---------- Knabbern ---------- */
function walkChomp(o, Z, i, x, y, ps) { // Biss i: Zahnabdruck, Krümel, Knack
  const el = Z.el; if (!el || !el.isConnected) return;
  const at = walkBiteAdd(el, Z.side, i, Z.R), cols = walkCrumbCols(el);
  walkCrumbBurst(o, at.x, at.y, Z.side, cols, 5 + i * 2); walkPuff(o, at.x, at.y, 4, cols); walkSnd('crunch', true);
  if (i === Z.n - 1) { S.stats.nibbles = (S.stats.nibbles || 0) + 1; if (typeof checkAch === 'function') checkAch(); }
}
WALK_EXTRA.nibble = { w: 6, dur: 5.6, gap: WALK_NIB.gapMs,
  start(o, ts) {
    const pl = o.plat; if (!pl || o.modal) return false; let q = walkNibOk(o, pl) ? pl : null;
    if (!q) { // etwas Knabbergutes in der Nähe suchen und hinhüpfen
      q = o.plats.filter(x => x.key !== pl.key && walkNibOk(o, x) && walkSpot(o, x, x.w / 2) != null && Math.hypot(x.x1 + x.w / 2 - o.x, x.y - o.y) < 340).sort((a, b) => Math.hypot(a.x1 + a.w / 2 - o.x, a.y - o.y) - Math.hypot(b.x1 + b.w / 2 - o.x, b.y - o.y))[0];
      if (!q) return false; walkJump(o, q, ts); o.afterExtra = 'nibble'; return 'moving';
    }
    const el = q.el, r = el.getBoundingClientRect(), R = walkNibR(el), used = (el._wb && el._wb.sides) || [], pref = o.off0 < q.w / 2 ? -1 : 1;
    for (const side of [pref, -pref]) {
      if (used.includes(side) || !walkNibClear(o, r, side, R)) continue;
      const lo = Math.min(o.m * .6, q.w / 2), hi = Math.max(q.w - o.m * .6, q.w / 2), spot = walkSpot(o, q, side < 0 ? lo : hi);
      if (spot == null || Math.abs(spot - (side < 0 ? lo : hi)) > 12) continue;                  // dort steht etwas im Weg
      if (Math.abs(o.off0 - spot) > 6) { if (!walkPathOk(o, q, o.off0, spot)) continue; o.tx = spot; o.afterExtra = 'nibble'; return 'moving'; }
      return { el, side, R, n: WALK_NIB.chomps, done: 0, say: sayPick('nib', WALK_NIB_SAY) };
    }
    return false;
  },
  pose(o, t, a) {
    const Z = a.S, T = WALK_NIB_T, last = T[Z.n - 1];
    if (t < .85) return { turn: Z.side, mood: 'idle', squash: t > .45 ? 1 : 0, bub: t > .2 ? 'q' : null };                       // schnuppert
    for (let i = 0; i < Z.n; i++) if (t >= T[i] && t < T[i] + .3) return { turn: Z.side, mood: 'chomp', squash: 1, dy: Math.round(o.k * .8), dx: Math.round(Z.side * o.k * .7) };   // Biss
    if (t < last + 1.05) return { turn: Z.side, mood: Math.floor(t * 5) % 2 ? 'chomp' : 'happy', squash: 1, dy: Math.round(o.k * .5), step: Math.floor(t * 5) % 2 === 0 };  // kaut
    const e = t - last - 1.05; return { turn: 0, mood: 'happy', armsUp: e > .2 && e < .8 && Math.floor(e * 6) % 2 === 0, dy: e > .1 && e < .9 ? -Math.round(Math.abs(Math.sin(e * Math.PI * 1.5)) * 3 * o.k) : 0, bub: e > .2 ? 'heart' : null };   // schluckt, freut sich
  },
  draw(c, o, t, ts, b, x, y, ps) {
    const Z = o.act.S; for (let i = Z.done; i < Z.n; i++) if (t >= WALK_NIB_T[i]) { Z.done = i + 1; walkChomp(o, Z, i, x, y, ps); }
    if (t > 1.1 && t < 2.7 && typeof raBubble === 'function') raBubble(c, x + 10, walkAnc(o, S.pet, x, y, ps).top - 6 * o.k, Z.say, o.k, 1);
  } };

/* ---------- Trampolin auf Gummi ---------- */
function walkPressOk(o) { return !(o.act && o.act.n === 'trampolin' && o.act.S && o.act.S.air); }   // in der Luft drückt es den Knopf nicht
WALK_EXTRA.trampolin = { w: 5, dur: 5.4, gap: 60000,
  start(o, ts) {
    const pl = o.plat; if (!pl || o.modal) return false; const ok = x => x.mat === 'gummi' && x.w >= 40 && x.typ !== 'versteck';
    if (ok(pl)) return { n: 4 + Math.floor(Math.random() * 2), air: false, last: -1 };
    const q = o.plats.filter(x => x.key !== pl.key && ok(x) && walkSpot(o, x, x.w / 2) != null && Math.hypot(x.x1 + x.w / 2 - o.x, x.y - o.y) < 320).sort((a, b) => Math.hypot(a.x1 + a.w / 2 - o.x, a.y - o.y) - Math.hypot(b.x1 + b.w / 2 - o.x, b.y - o.y))[0];
    if (!q) return false; walkJump(o, q, ts); o.afterExtra = 'trampolin'; return 'moving';
  },
  pose(o, t, a) {
    const Z = a.S, T0 = .35, P = .6, n = t < T0 ? -1 : Math.floor((t - T0) / P), u = n < 0 ? 0 : ((t - T0) % P) / P;
    if (n < 0 || n >= Z.n) { Z.air = false; return { mood: n < 0 ? 'happy' : 'happy', squash: n < 0 ? 1 : 0, armsUp: n >= Z.n && Math.floor(t * 5) % 2 === 0, bub: n >= Z.n ? 'heart' : null }; }
    const h = 4 * u * (1 - u) * o.k * (4 + n * 3); Z.air = h > 1.2;
    return { mood: 'happy', armsUp: Z.air, squash: u < .12 || u > .9 ? 1 : 0, dy: -Math.round(h), turn: 0 };
  },
  draw(c, o, t, ts, b, x, y, ps) {
    const Z = o.act.S, n = t < .35 ? -1 : Math.floor((t - .35) / .6);
    if (n > Z.last && n < Z.n) { Z.last = n; if (o.plat && o.plat.el) walkBoing(o.plat.el, 'walkboing'); walkSnd('boing', true); if (n === Z.n - 1) { S.stats.tramps = (S.stats.tramps || 0) + 1; if (typeof checkAch === 'function') checkAch(); } }
  } };

/* ---------- Anmeldung: Auswahl, DEV-Pult „Draußen“, Erfolge, Hilfe ---------- */
WALK_ACTS.nibble = { w: WALK_EXTRA.nibble.w, dur: WALK_EXTRA.nibble.dur, typ: ['sockel', 'boden'], minW: 44 };
WALK_ACTS.trampolin = { w: WALK_EXTRA.trampolin.w, dur: WALK_EXTRA.trampolin.dur, typ: ['sockel', 'boden'] };
Object.assign(WALK_DEV_NAMES, { nibble: ['🦷', 'Knabbern (Bissspur + Krümel)'], trampolin: ['🤸', 'Trampolin (Gummi-Knöpfe)'] });
ACHIEVEMENTS.push(['nibble1', 'Knusper, knusper', 'Dein Pixelmonster hat draußen etwas angeknabbert', s => (s.stats.nibbles || 0) >= 1],
  ['nibble20', 'Krümelmonster', '20× draußen etwas angeknabbert', s => (s.stats.nibbles || 0) >= 20],
  ['tramp1', 'Gummihopser', 'Dein Pixelmonster ist draußen auf einem Knopf Trampolin gesprungen', s => (s.stats.tramps || 0) >= 1]);
FAQ.push(['Warum knabbert mein Pixelmonster draußen an Knöpfen?', 'Wenn es Hunger hat oder einfach Lust, knabbert dein Pixelmonster draußen (Magischer Port) an der Ecke eines Knopfes oder einer Karte – dort bleibt kurz ein Zahnabdruck, Krümel fallen und bleiben auf Flächen liegen. Der Knopf bleibt dabei unverändert und ganz normal antippbar; nach etwa einer halben Minute wächst der Biss wieder zu. Knöpfe federn außerdem wie Gummi (es hüpft darauf Trampolin), Fortschrittsbalken sind rutschig wie Eis, und weiche Karten schlucken den Aufprall.']);
