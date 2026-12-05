/* ================= v3.165: Spielzeug antippen = kleine, passende Mini-Animation =================
   Spielzeug, das nach dem Spielen im Zimmer liegt (toysOut, 74-patches), reagiert aufs Antippen: jedes Stück auf seine Art,
   kurz (0,7–1,3 s) und schlicht, mit Ton – aber nur, wenn ein Ton wirklich passt (Kreisel, Malkasten, Schneekugel … bleiben still).
   Aufbau: TOYTAP[id] = { dur (ms), snd: [[ms, Name | Frequenz]], pose(k, ms) → {dx, dy, flip}, fx(c, k, ms, x, y) }
     k = Fortschritt 0…1, (x, y) = linke obere Ecke des 10×10-Bildes (schon mit Versatz). Gezeichnet wird mit P() im 80×64-Raster.
   Der Zustand liegt nur flüchtig in q.tap (q = _toyP[id]) – nichts im Spielstand.
   Neues Spielzeug im Shop = neuer Eintrag hier (tests/toy-tap.test.js prüft, dass jedes Spielzeug eine Animation hat). */
const TT_COL = {r: '#ff3d3d', y: '#ffe14f', b: '#3fa9ff', g: '#3fbf55', p: '#ff5ca8', w: '#ffffff', c: '#7ad3ff', l: '#c8ff3f', s: '#c9c9d9', o: '#ff9a3c', n: '#8a5a2a', u: '#9b6cff', G: '#9bbc0f', P: '#ffb3d9'};
let TT_FREE = null; // v3.305: draußen (große Leinwand je Spielzeug) gilt ihr Rand statt des Zimmer-Displays – nichts wird mehr abgeschnitten
const ttPx = (c, x, y, col) => { x = Math.round(x); y = Math.round(y); const mw = TT_FREE ? TT_FREE.w : W, mh = TT_FREE ? TT_FREE.h : H, y0 = TT_FREE ? 0 : 9; if (x >= 0 && x < mw && y >= y0 && y < mh) P(c, x, y, TT_COL[col] || col); };
const ttRect = (c, x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) ttPx(c, x + i, y + j, col); };
const ttSpr = (c, rows, x, y, col) => { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') ttPx(c, x + i, y + j, col); }); };
const ttArc = (k, a, b, h) => { const u = (k - a) / (b - a); return u <= 0 || u >= 1 ? 0 : 4 * h * u * (1 - u); }; // Sprungbogen 0…h, nur zwischen a und b
const ttBlink = (ms, per = 80) => Math.floor(ms / per) % 2 === 1;
const TT_HEART = ['.#.#.', '#####', '.###.', '..#..'];
const TT_NOTE = ['..#', '..#', '..#', '##.', '##.'];
const ttHeart = (c, x, y, col = 'p') => ttSpr(c, TT_HEART, x, y, col);

const TOYTAP = {
  ball: {dur: 0, snd: [[0, 'boing']]}, // die Bewegung kommt aus der Ballphysik in toyTapHit
  jojo: {dur: 1000, pose: k => ({dy: -Math.round(7 * Math.abs(Math.sin(k * Math.PI * 2)))})}, // zweimal schnell hoch und wieder runter (nach unten ist am Boden kein Platz)
  kreisel: {dur: 900, pose: (k, ms) => ({dx: k < 0.75 ? Math.round(Math.sin(ms / 40)) : 0, flip: ttBlink(ms, 40)}),
    fx: (c, k, ms, x, y) => { if (k < 0.8) { const a = ms / 70; ttPx(c, x + 5 + Math.cos(a) * 6, y + 2 + Math.sin(a) * 2, 'y'); ttPx(c, x + 5 - Math.cos(a) * 6, y + 2 - Math.sin(a) * 2, 'w'); } }},
  konsole: {dur: 900, snd: [[0, 'pong'], [200, 'pong'], [450, 'coin']], pose: k => ({dy: -Math.round(ttArc(k, 0, 0.25, 2))}),
    fx: (c, k, ms, x, y) => { ttRect(c, x + 3 + (Math.floor(ms / 90) % 3), y + 3, 2, 2, 'G'); }},
  puzzle: {dur: 900, snd: [[450, 'sel']],
    fx: (c, k, ms, x, y) => { const u = Math.min(1, ms / 450); ttRect(c, x + 6, y - 10 + Math.round(11 * u * u), 3, 3, 'b'); if (ms > 450 && ms < 650) { ttPx(c, x + 5, y, 'w'); ttPx(c, x + 9, y, 'w'); } }},
  teddy: {dur: 900, snd: [[0, 'pet']], pose: (k, ms) => ({dx: k < 0.6 ? Math.round(Math.sin(ms / 60)) : 0}),
    fx: (c, k, ms, x, y) => ttHeart(c, x + 3, y - 5 - Math.round(k * 7), 'p')},
  blasen: {dur: 1100, snd: [[0, 'blub'], [600, 'blub']],
    fx: (c, k, ms, x, y) => { for (let i = 0; i < 5; i++) { const u = (ms - i * 110) / 700; if (u <= 0) continue; const bx = x + 5 + Math.round(Math.sin(u * 5 + i) * 4) + (i - 2) * 2, by = y - Math.round(u * 16);
      if (u < 1) { ttRect(c, bx, by, 2, 2, 'c'); ttPx(c, bx, by, 'w'); } else if (u < 1.15) { ttPx(c, bx - 1, by, 'w'); ttPx(c, bx + 2, by, 'w'); ttPx(c, bx, by - 1, 'w'); ttPx(c, bx + 1, by + 2, 'w'); } } }},
  drachen: {dur: 1000, snd: [[0, 'swoosh']], pose: k => ({dx: Math.round(Math.sin(k * Math.PI * 2) * 5), dy: Math.round(-ttArc(k, 0, 0.35, 4) + ttArc(k, 0.35, 0.7, 5))}),
    fx: (c, k, ms, x, y) => { if (k < 0.7) { ttRect(c, x - 3, y + 2, 2, 1, 'w'); ttRect(c, x - 5, y + 5, 3, 1, 'w'); } }},
  skate: {dur: 700, snd: [[0, 'swoosh'], [500, 'thump']], pose: k => ({dy: -Math.round(ttArc(k, 0.05, 0.65, 9)), flip: k > 0.25 && k < 0.5 ? true : null})},
  piano: {dur: 900, snd: [[0, 523], [220, 659], [440, 784]],
    fx: (c, k, ms, x, y) => { [['y', 2, 0], ['p', 5, 220], ['c', 8, 440]].forEach(([col, nx, t0]) => { const u = (ms - t0) / 450; if (u > 0 && u < 1) ttSpr(c, TT_NOTE, x + nx, y - 3 - Math.round(u * 8), col); }); }},
  malkasten: {dur: 900,
    fx: (c, k, ms, x, y) => { if (k > 0.85) return; ['r', 'b', 'g', 'y'].forEach((col, i) => { const u = Math.min(1, ms / 500), dir = [-1, -0.4, 0.4, 1][i]; ttRect(c, x + 5 + dir * 9 * u, y + 1 - 5 * Math.sin(u * Math.PI) + 4 * u * u, 2, 2, col); }); }},
  zauberwuerfel: {dur: 800, snd: [[0, 'sel'], [250, 'sel'], [500, 'sel']], pose: (k, ms) => ({dx: k < 0.75 ? Math.round(Math.sin(ms / 50)) : 0, flip: ttBlink(ms, 110)}),
    fx: (c, k, ms, x, y) => { if (k < 0.8) ttRect(c, x + 2, y + 2, 2, 2, ['r', 'b', 'y', 'g'][Math.floor(ms / 100) % 4]); }},
  quietscheente: {dur: 700, snd: [[0, 'squeak'], [250, 'squeak']], pose: k => ({dy: k < 0.15 ? 1 : -Math.round(ttArc(k, 0.15, 0.55, 3))}),
    fx: (c, k, ms, x, y) => { if (ttBlink(ms, 120)) { ttPx(c, x + 11, y + 3, 'y'); ttPx(c, x + 12, y + 1, 'y'); ttPx(c, x + 12, y + 5, 'y'); } }},
  spielrakete: {dur: 1300, snd: [[0, 'swoosh']], pose: k => ({dy: -Math.round(ttArc(k, 0, 1, 28))}),
    fx: (c, k, ms, x, y) => { const len = k < 0.5 ? 4 : 2; for (let j = 0; j < len; j++) { const col = j < 1 ? 'y' : j < 3 ? 'o' : 'r'; ttPx(c, x + 5, y + 10 + j, col); if (j < 2) ttPx(c, x + 4 + (ttBlink(ms, 60) ? 2 : 0), y + 10 + j, col); } }},
  miniufo: {dur: 1200, snd: [[100, 'wee']], pose: k => ({dx: Math.round(Math.sin(k * Math.PI * 4) * 3), dy: -Math.round(ttArc(k, 0, 1, 8))}),
    fx: (c, k, ms, x, y) => { if (k > 0.2 && k < 0.8) for (let j = 1; j <= 4; j++) for (let i = -j; i <= j; i++) if ((i + j + Math.floor(ms / 90)) % 2 === 0) ttPx(c, x + 5 + i, y + 10 + j, 'c'); }},
  blechroboter: {dur: 1000, snd: [[0, 'hi'], [500, 'hi']], pose: (k, ms) => ({dx: Math.round(6 * Math.sin(k * Math.PI * 2)), dy: -(Math.floor(ms / 110) % 2)}),
    fx: (c, k, ms, x, y) => { if (ttBlink(ms, 120)) ttPx(c, x + 5, y, 'r'); }},
  dinofigur: {dur: 900, snd: [[0, 'grr'], [200, 'thump'], [500, 'thump'], [800, 'thump']], pose: k => ({dy: -Math.round(ttArc(k, 0, 0.2, 2) + ttArc(k, 0.3, 0.5, 2) + ttArc(k, 0.6, 0.8, 2))}),
    fx: (c, k, ms, x, y) => { if ((k > 0.2 && k < 0.3) || (k > 0.5 && k < 0.6) || k > 0.8) { ttPx(c, x, y + 10, 's'); ttPx(c, x - 1, y + 9, 's'); ttPx(c, x + 9, y + 10, 's'); ttPx(c, x + 10, y + 9, 's'); } }},
  trommel: {dur: 1200, snd: [[0, 'drum']], pose: (k, ms) => ({dy: -(Math.floor(ms / 65) % 2)}),
    fx: (c, k, ms, x, y) => { const s = Math.floor(ms / 65) % 2; ttPx(c, x + (s ? 2 : 8), y - 1, 'y'); ttPx(c, x + (s ? 1 : 9), y - 2, 'w'); }},
  frisbee: {dur: 1000, snd: [[0, 'swoosh']],
    pose: (k, ms, q) => { const dir = q && q.x + 5 < 40 ? 1 : -1; return {dx: Math.round(dir * ttArc(k, 0, 1, 30)), dy: -Math.round(ttArc(k, 0, 1, 10))}; },
    fx: (c, k, ms, x, y) => { if (k < 0.7) { ttPx(c, x + 2, y + 5, 'w'); ttPx(c, x + 8, y + 5, 'w'); } }},
  springfeder: {dur: 900, snd: [[0, 'boing'], [450, 'boing']], pose: k => ({dy: -Math.round(ttArc(k, 0, 0.4, 9) + ttArc(k, 0.45, 0.8, 5))})},
  kristallkugel: {dur: 1100, snd: [[0, 'bling']],
    fx: (c, k, ms, x, y) => { const a = ms / 150; [0, 2, 4].forEach(i => { if ((Math.floor(ms / 120) + i) % 3) ttPx(c, x + 5 + Math.cos(a + i) * 7, y + 5 + Math.sin(a + i) * 4, i % 2 ? 'w' : 'y'); });
      if (k > 0.3) [[-3, -5], [-2, -4], [-1, -3], [0, -4], [1, -5], [2, -6]].forEach(([dx, dy]) => ttPx(c, x + 5 + dx, y + dy, 'g')); }},
  plueschgeist: {dur: 1100, pose: (k, ms) => ({dx: Math.round(Math.sin(k * Math.PI * 4)), dy: -Math.round(ttArc(k, 0, 1, 5))}),
    fx: (c, k, ms, x, y) => { if (k > 0.3) ttHeart(c, x + 3, y - 6 - Math.round((k - 0.3) * 4), 'P'); }},
  schneekugel: {dur: 1300, pose: (k, ms) => ({dx: k < 0.45 ? (Math.floor(ms / 40) % 2 ? 1 : -1) : 0}),
    fx: (c, k, ms, x, y) => { if (k > 0.3) for (let i = 0; i < 6; i++) ttPx(c, x + 2 + ((i * 5 + Math.floor(ms / 110)) % 6), y + 1 + ((Math.floor(ms / 90) + i * 3) % 7), 'w'); }},
  leuchtstab: {dur: 900, pose: k => ({dx: Math.round(Math.sin(k * Math.PI * 4) * 3)}),
    fx: (c, k, ms, x, y) => { if (k < 0.9) for (let i = 0; i < 6; i++) { const a = ms / 110 + i * 1.05; ttPx(c, x + 5 + Math.cos(a) * 7, y + 5 + Math.sin(a) * 7, i % 2 ? 'l' : 'g'); } }},
  huepfball: {dur: 1000, snd: [[0, 'boing'], [400, 'boing'], [700, 'boing']], pose: k => ({dy: -Math.round(ttArc(k, 0, 0.4, 12) + ttArc(k, 0.4, 0.7, 6) + ttArc(k, 0.7, 0.9, 3))})},
  spielfernrohr: {dur: 1100, snd: [[300, 'bling']], pose: k => ({dy: k < 0.8 ? -1 : 0}),
    fx: (c, k, ms, x, y) => { if (k > 0.25) { const on = ttBlink(ms, 130); ttPx(c, x + 13, y - 5, 'y'); if (on) { ttPx(c, x + 12, y - 5, 'w'); ttPx(c, x + 14, y - 5, 'w'); ttPx(c, x + 13, y - 6, 'w'); ttPx(c, x + 13, y - 4, 'w'); } } }},
  springseil: {dur: 900, snd: [[270, 'thump'], [585, 'thump'], [880, 'thump']], pose: k => ({dy: -Math.round(ttArc(k, 0, 0.3, 4) + ttArc(k, 0.35, 0.65, 4) + ttArc(k, 0.7, 1, 4))}),
    fx: (c, k, ms, x, y) => { const up = Math.floor(ms / 150) % 2 === 0; for (let i = 1; i < 9; i++) ttPx(c, x + i, up ? y - 2 + (i % 4 === 0 ? 1 : 0) : y + 11 - (i % 4 === 0 ? 1 : 0), 'p'); }},
  kartenspiel: {dur: 900, snd: [[0, 'page'], [300, 'page']], pose: (k, ms) => ({dx: k < 0.5 ? Math.round(Math.sin(ms / 45)) : 0}),
    fx: (c, k, ms, x, y) => { [-1, 0, 1].forEach(i => { const cx = x + 4 + i * 6 * Math.sin(k * Math.PI), cy = y - 2 - 8 * Math.sin(k * Math.PI); ttRect(c, cx, cy, 3, 4, 'w'); ttPx(c, cx, cy, 'r'); ttPx(c, cx + 2, cy + 3, 'r'); }); }},
  kuscheldecke: {dur: 1100, pose: k => ({dy: -Math.round(ttArc(k, 0, 1, 2))}),
    fx: (c, k, ms, x, y) => { ttHeart(c, x + 1, y - 5 - Math.round(k * 6), 'p'); if (k > 0.35) ttHeart(c, x + 6, y - 5 - Math.round((k - 0.35) * 6), 'P'); }},
  xylophon: {dur: 900, snd: [[0, 523], [180, 659], [360, 784], [540, 1047]],
    fx: (c, k, ms, x, y) => { ['r', 'y', 'b', 'g'].forEach((col, i) => { const u = (ms - i * 180) / 300; if (u > 0 && u < 1) { ttPx(c, x + 1 + i * 3, y - 2 - Math.round(u * 5), col); ttPx(c, x + 2 + i * 3, y - 2 - Math.round(u * 5), col); } }); }}
};

function ttSound(n) {
  try {
    if (typeof screenCovered === 'function' && screenCovered()) return;   // v3.305: hinter Vollbild-Fenstern bleibt es still
    if (typeof n === 'number') { if (!S.settings.sound || S.settings.mute || document.hidden || !audio()) return; tone(n, 0.14, 'triangle', 0, sfxGain, 0.22); return; }
    lifeSnd(n);
  } catch (e) { logErr('toytap:snd', e); }
}
// Antippen: Animation + Ton starten. true = dieses Spielzeug hat eine Animation (sonst springt es wie bisher einfach hoch)
function toyTapPlay(id, q) {
  const d = TOYTAP[id]; if (!d || !q) return false;
  const t = performance.now(); if (q.tap && t - q.tap.t0 < q.tap.dur * 0.6) return true; // läuft noch: nicht übereinander
  const st = {t0: t, dur: d.dur, d}; if (d.dur > 0) q.tap = st;
  (d.snd || []).forEach(([ms, n]) => { if (ms === 0) ttSound(n); else setTimeout(() => { if (S && S.pet && !S.pet.dead) ttSound(n); }, ms); });
  return true;
}
// Pro Bild: Versatz/Spiegelung (0, wenn nichts läuft oder „Bewegung reduzieren“ an ist)
function toyTapPose(q) {
  const none = {dx: 0, dy: 0, flip: null, st: null}; const st = q && q.tap; if (!st) return none;
  const ms = performance.now() - st.t0; if (ms >= st.dur) { q.tap = null; return none; }
  const k = ms / st.dur, o = st.d.pose ? st.d.pose(k, ms, q) : {}, red = typeof pfxReduced === 'function' && pfxReduced(), idle = red && (red.all || red.petIdle);
  return {dx: idle ? 0 : (o.dx || 0), dy: idle ? 0 : (o.dy || 0), flip: idle ? null : (o.flip == null ? null : o.flip), st, k, ms};
}
function toyTapFx(c, tp, x, y, free) { if (tp.st && tp.st.d.fx) { try { TT_FREE = free || null; tp.st.d.fx(c, tp.k, tp.ms, x, y); } catch (e) { logErr('toytap:fx', e); tp.st.dur = 0; } finally { TT_FREE = null; } } }

FAQ.push(['Was passiert, wenn ich ein Spielzeug im Zimmer antippe?', 'Jedes Spielzeug reagiert auf seine Art – der Ball hüpft, die Ente quietscht, das Keyboard spielt Töne, die Rakete startet … Das dauert nur einen Moment. Ein Ton kommt nur, wenn er passt: Kreisel, Malkasten oder Schneekugel bleiben leise. Spielzeug liegt im Zimmer, nachdem du damit gespielt hast.']);
