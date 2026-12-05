'use strict';
/* Display-Effekte (neu im Pixel-FX-System) – getrennt von Alltag (dev-everyday) und Reaktionen (pixel-fx). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const src = f => fs.readFileSync(path.join(root, 'src/js', f), 'utf8');

function world() {
  const played = [];
  const ctx = { console, Math, JSON, Int16Array, PFX_DEFS: {}, S: { settings: { vib: false } }, navigator: {}, setTimeout: () => 0, pfxSpr() {}, pfxPx() {}, pfxBackShadow() {}, PFX_SPRITES: {}, PFX_GLYPH: {}, pfxLine() {}, pfxRect() {}, _pfx: null, GROUND: 56, PFX_TOP: 9, W: 80, H: 64, document: { querySelector: () => null, querySelectorAll: () => [] },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), sfx: n => played.push(n), petSay: () => {}, logErr: (w, e) => { throw e; }, performance: { now: () => 0 },
    pfxRng: seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; } };
  vm.createContext(ctx); vm.runInContext(src('99-dev-pixel-vfx.js'), ctx);
  return { ctx, played, ev: s => vm.runInContext(s, ctx) };
}
// Ei-Gerät wie im Browser gemessen: 372×422, LCD ab (70.6|100.8), 1 LCD-Pixel = 2.88 Geräte-Pixel
const D = `({ w: 372, h: 422, cons: false, lx: 70.625, ly: 100.77, cell: 2.884, bz: { l: 48.6, t: 77.8, r: 323.4, b: 306.4 }, dv: { style: { setProperty() {}, removeProperty() {}, translate: '' } }, shell: '#b48cff', shellDk: '#8a5fe0', shellHi: '#e0c8ff' })`;

test('Display · Knabbern: Bisse beginnen an der Display-Kante auf Mundhöhe und fressen sich nach außen bis zum Durchbruch', () => {
  const w = world();
  for (const [sg, y] of [[-1, 40], [1, 25], [-1, 15]]) {
    const r = JSON.parse(w.ev(`(() => { const B = { D: ${D}, cells: new Map(), order: [], crumbs: [], out: [] }; B.sites = [];
      const s = { sg: ${sg}, y: ${y}, edge: ${sg} < 0 ? 0 : 80, R: 3.5, through: false };
      let dist = 0; while (dist < 60) { const [dx, dy] = pfxBiteDev(B.D, s.sg < 0 ? -1 - dist : 80 + dist, s.y); if (!pfxShellInside(B.D, dx, dy)) break; dist++; }
      s.nB = Math.min(9, Math.max(3, Math.ceil((dist + s.R) / (1.55 * s.R)) + 1)); s.step = (dist + s.R * 0.9) / (s.nB - 1); B.sites.push(s);
      const far = [], ys = []; let firstIn = false;
      for (let c = 0; c < s.nB; c++) { const before = B.order.length; pfxBiteChomp(B, s, c); const add = B.order.slice(before).map(k => B.cells.get(k));
        if (c === 0) firstIn = add.some(z => z.i >= 0 && z.i < 80); far.push(Math.max(...add.map(z => s.sg < 0 ? -z.i : z.i - 79))); add.forEach(z => ys.push(z.j)); }
      return JSON.stringify({ dist, n: s.nB, through: s.through, firstIn, far, ymin: Math.min(...ys), ymax: Math.max(...ys) }); })()`));
    assert.ok(r.dist > 10, 'Wand zwischen Display und Außenkante gefunden');
    assert.ok(r.firstIn, 'erster Biss nimmt auch ein Stück der Display-Kante mit (startet innen)');
    for (let i = 1; i < r.far.length; i++) assert.ok(r.far[i] >= r.far[i - 1], 'jeder Biss reicht weiter nach außen');
    assert.equal(r.through, true, 'letzter Biss bricht durch');
    assert.ok(r.ymin >= y - 7 && r.ymax <= y + 7, 'Bisse bleiben auf Mundhöhe');
  }
  assert.ok(w.played.includes('crunch') && w.played.includes('hit'), 'Knabber- und Durchbruch-Ton');
});
test('Display · Knabbern: Menüleiste bleibt heil, Effekt räumt Maske/Overlay auf und erreicht die Wand', () => {
  const w = world();
  const n = w.ev(`(() => { const B = { D: ${D}, cells: new Map(), order: [], crumbs: [], out: [], sites: [] }; const s = { sg: 1, y: 11, edge: 80, R: 4.5, step: 4, nB: 3 }; B.sites.push(s); pfxBiteChomp(B, s, 0); return [...B.cells.values()].filter(z => z.j < 9 && z.i >= 0 && z.i < 80).length; })()`);
  assert.equal(n, 0);
  const def = fs.readFileSync(path.join(root, 'src/js/99-dev-pixel-vfx.js'), 'utf8');
  assert.match(def, /cleanup\(st\)/); assert.match(def, /reach: true/);
  assert.match(src('99-dev-pixel-fx.js'), /st\.def\.cleanup/);
  assert.match(src('99-dev-pixel-fx.js'), /def\.reach \? Math\.max\(g\.brx, g\.rx\)/);
  assert.equal(fs.existsSync(path.join(root, 'src/js/88-dev-biteout.js')), false, 'altes Overlay-System entfernt');
});

test('Display · Glasbruch: Risse starten am Einschlag und wachsen je Schlag, Scherben decken das ganze Display ab', () => {
  const w = world();
  const r = JSON.parse(w.ev(`(() => { const G = { cracks: [], hits: [], shards: null }; const len = [];
    for (let k = 0; k < 3; k++) { const before = G.cracks.length; pfxGlassHit(G, k, 30, 30, k); const add = G.cracks.slice(before).filter(c => c.main);
      len.push(Math.max(...add.map(c => Math.hypot(c.pts[c.pts.length - 1][0] - 30, c.pts[c.pts.length - 1][1] - 30))));
      if (!add.every(c => c.pts[0][0] === 30 && c.pts[0][1] === 30)) return JSON.stringify({ bad: k }); }
    pfxGlassShatter(G, 30, 30, 4); const cover = new Set(); G.shards.forEach(s => s.edge.concat(s.px).forEach(([x, y]) => cover.add(x + ',' + y)));
    const edgeAll = G.shards.reduce((n, s) => n + s.edge.length, 0);
    return JSON.stringify({ len, shards: G.shards.length, cracksAfter: G.cracks.length, edgeAll, firstFall: Math.min(...G.shards.map(s => s.delay)) }); })()`));
  assert.equal(r.bad, undefined, 'jeder Hauptriss beginnt genau am Einschlag');
  assert.ok(r.len[0] < r.len[1] && r.len[1] < r.len[2], 'Risse werden je Schlag länger: ' + r.len);
  assert.ok(r.len[2] > 25, 'dritter Schlag: Spinnennetz bis weit zum Rand');
  assert.ok(r.shards >= 20 && r.edgeAll > 400, 'genug Scherben mit Bruchkanten');
  assert.equal(r.cracksAfter, 0, 'nach dem Zerspringen gibt es nur noch Scherben');
  assert.ok(w.played.includes('clink') && w.played.includes('shatter'));
  assert.equal(fs.existsSync(path.join(root, 'src/js/89-dev-glassbreak.js')), false, 'altes Overlay-System entfernt');
});

test('Display · Zauberspiegel: Kamera nur live, beim Ende sofort aus; ohne Kamera ERROR 404 + Werbung; startet nie automatisch', () => {
  const all = src('99-dev-pixel-vfx.js'), v = all.slice(all.indexOf('Der Zauberspiegel')), cat = src('98-dev-pixel-content.js');
  assert.match(v, /getUserMedia\(\{ video: \{ facingMode: 'user'/, 'Frontkamera');
  assert.match(v, /cleanup\(st\) \{\s*const M = st\.mir;[\s\S]*getTracks\(\)\.forEach\(tr => tr\.stop\(\)\)/, 'Kamera wird im Aufräumen gestoppt');
  assert.match(v, /'ERROR'/); assert.match(v, /HIER KÖNNTE DEINE WERBUNG STEHEN/);
  assert.doesNotMatch(v, /toDataURL\(|localStorage|S\.photos/, 'Kamerabild wird nirgends gespeichert');
  assert.match(cat, /id: 'fx-spiegel'[^\n]*trigger: \['user_request'\]/, 'nur manuell');
  const life = src('99-pixel-life.js'); assert.doesNotMatch(life, /lifeEvent\('user_request'/);
});

test('Display · Flut: sagt die fünf Sätze genau so und nacheinander, mit Luftblasen-Schwall je Satz', () => {
  const w = world();
  const say = JSON.parse(w.ev('JSON.stringify(PFX_FLOOD_SAY)'));
  assert.deepEqual(say.map(x => x[1]), ['Hello..', 'I am unda the woter.', 'Plz help me.', 'There is too much raining!', 'Weeeeh!']);
  for (let i = 1; i < say.length; i++) assert.ok(say[i][0] - say[i - 1][0] >= 1.4, 'genug Zeit zum Lesen');
  assert.ok(w.ev('pfxFloodLevel(PFX_FLOOD_SAY[0][0]) <= PFX_FLOOD.level + 0.5'), 'erst sprechen, wenn das Wasser oben ist');
  assert.equal(w.ev('pfxFloodLevel(PFX_FLOOD.end)'), 64, 'am Ende ist das Wasser weg');
  const v = src('99-dev-pixel-vfx.js'); assert.match(v, /_say\.text = petVoice\(txt\)/, 'v3.161: genau dieser Satz, aber in der Stimme der Stufe');
  assert.match(v, /for \(let i = 0; i < 9; i\+\+\) B\.bub\.push/, 'Blasen-Schwall beim Sprechen');
  assert.match(src('98-dev-pixel-content.js'), /id: 'fx-flut'/);
});

test('Display · Gewitter: Blitze nacheinander, je näher desto kürzer der Donner, nichts unter der Menüleiste, reduzierte Bewegung ohne Vollblitz', () => {
  const w = world();
  const st = JSON.parse(w.ev('JSON.stringify(PFX_STORM_STRIKES)'));
  assert.deepEqual(st.map(s => s.kind), ['far', 'mid', 'near', 'hit']);
  for (let i = 1; i < st.length; i++) { assert.ok(st[i].t > st[i - 1].t, 'Blitze zeitlich geordnet'); assert.ok(st[i].delay < st[i - 1].delay, 'je näher, desto kürzer bis zum Donner'); }
  assert.ok(st[3].t + 1 < w.ev('PFX_STORM.clear[0]'), 'Ruß-/Aufräumphase nach dem Einschlag');
  // Blitz-Geometrie: bleibt im Display, y ≥ 10, endet an der Einschlagstelle
  for (const s of st) { const b = JSON.parse(w.ev(`JSON.stringify(pfxStormBolt(${JSON.stringify(s)}, 40))`));
    for (const [x, y] of b.pts.concat(b.br)) { assert.ok(y >= 10 && y <= 63, 'y im Display unter der Menüleiste'); assert.ok(x >= -2 && x <= 82, 'x im Display'); }
    assert.equal(b.end[0], 40); }
  // Einschlag nie direkt auf dem Monster
  const x = w.ev('pfxStormStrikeX({ x: null }, { ox: 20, g: { brx: 8 } })'); assert.ok(Math.abs(x - 20) >= 8, 'neben, nicht auf dem Monster');
  // Blitzmuster: Vollblitz (3) nur ohne „Bewegung reduzieren“ (granular: particles)
  assert.equal(w.ev('pfxReduced = () => ({all: false, particles: false}); pfxStormFlash(PFX_STORM_STRIKES[3].t + 0.01).lv'), 3);
  assert.equal(w.ev('pfxReduced = () => ({all: true, particles: true}); pfxStormFlash(PFX_STORM_STRIKES[3].t + 0.01).lv'), 1, 'reduziert: kein greller Vollblitz');
  // Wolken ziehen weg, Regenbogen erst danach, Katalog nur manuell
  assert.ok(w.ev('PFX_STORM.bow[0] > PFX_STORM.clear[0]'));
  const cat = src('98-dev-pixel-content.js'); assert.match(cat, /id: 'fx-gewitter'[^\n]*trigger: \['user_request'\]/);
  assert.doesNotMatch(cat, /handler: 'storm'/, 'alter Gewitter-Handler ist weg');
  assert.match(src('99-pixel-life.js'), /'fx-gewitter': \{ tilt: 'lock'/);
});

test('Display · Aurora: Pixel-FX im LCD-Raster, alte Overlay-Variante entfernt, Zeiten und Pixel bleiben im Display', () => {
  const w = world(); w.ev('pfxTick = (t, fps = 12) => Math.floor(Math.max(0, t) * fps); pfxPx = () => {}');
  const env = JSON.parse(w.ev('JSON.stringify([pfxAurEnv(0), pfxAurEnv(5), pfxAurEnv(PFX_AUR.end)])'));
  assert.equal(env[0].night, 0); assert.equal(env[1].night, 1); assert.equal(env[1].amp, 1); assert.equal(env[2].night, 0); assert.equal(env[2].amp, 0);
  const say = JSON.parse(w.ev('JSON.stringify(PFX_AUR_SAY)'));
  for (let i = 1; i < say.length; i++) assert.ok(say[i][0] - say[i - 1][0] >= 1.1, 'genug Zeit zum Lesen');
  const bad = JSON.parse(w.ev(`(() => { let n = 0; const orig = pfxPx; pfxPx = (c, x, y) => { if (y < 9 || y >= 64 || x < 0 || x >= 80) n++; };
    for (let t = 0; t <= 11; t += 0.25) { pfxAurCurtain(null, t, pfxAurEnv(t), false); pfxAurCurtain(null, t, pfxAurEnv(t), true); }
    pfxPx = orig; return JSON.stringify(n); })()`));
  assert.equal(bad, 0, 'Vorhänge malen nie in die Menüleiste oder aus dem Display');
  assert.match(src('98-dev-pixel-content.js'), /id: 'aurora'[^\n]*runner: 'pfx'/);
  assert.doesNotMatch(src('89-dev-aurora.js'), /devAuroraStart|_devAurora/);
  assert.match(src('99-pixel-life.js'), /'aurora': \{ tilt: 'lock'/);
});

test('Display · Glitch: Pixel-FX statt Overlay, Phasen in Reihenfolge, nichts in der Menüleiste, Standard-Reiter im Testpult ist Display', () => {
  const w = world(); w.ev('pfxTick = (t, fps = 12) => Math.floor(Math.max(0, t) * fps)');
  const amt = JSON.parse(w.ev('JSON.stringify([0, 0.5, 2, 4, 5.8, 6.5, 7.2, 8].map(pfxGltAmt))'));
  assert.equal(amt[3], 1, 'Höhepunkt = volle Stärke'); assert.equal(amt[4], 0, 'Standbild: keine Bewegung'); assert.equal(amt[7], 0, 'am Ende heil');
  assert.ok(amt[2] > 0.25 && amt[2] < 1 && amt[6] > 0 && amt[6] < amt[3], 'wächst an, klingt beim Neustart ab');
  const sw = JSON.parse(w.ev('JSON.stringify([pfxGltSweepY(6.3), pfxGltSweepY(7), pfxGltSweepY(PFX_GLT.clean)])'));
  assert.ok(sw[0] === 9 && sw[0] < sw[1] && sw[1] < sw[2] && sw[2] === 64, 'Neustart-Balken läuft von oben nach unten');
  const say = JSON.parse(w.ev('JSON.stringify(PFX_GLT_SAY)'));
  for (let i = 1; i < say.length; i++) assert.ok(say[i][0] - say[i - 1][0] >= 1.1, 'genug Zeit zum Lesen');
  const bad = JSON.parse(w.ev(`(() => { let n = 0; const orig = pfxPx, origR = pfxRect; pfxPx = (c, x, y) => { if (y < 9 || y >= 64 || x < 0 || x >= 80) n++; }; pfxRect = (c, x, y, w, h) => { if (y < 9 || y + h > 64 || x < 0 || x + w > 80) n++; };
    const a = { top: 30, feet: 54, left: 30, right: 50, ox: 40 };
    for (let t = 0; t <= 8.6; t += 0.1) { pfxGltNoise(null, t, pfxGltAmt(t), pfxGltSweepY(t)); pfxGltGhost(null, t, pfxGltAmt(t), a); }
    pfxPx = orig; pfxRect = origR; return JSON.stringify(n); })()`));
  assert.equal(bad, 0, 'Rauschen und Geisterkanten malen nie in die Menüleiste oder aus dem Display');
  assert.match(src('98-dev-pixel-content.js'), /id: 'glitch'[^\n]*runner: 'pfx'/);
  assert.doesNotMatch(src('94-dev-crazy-events.js'), /glitch/);
  assert.match(src('99-pixel-life.js'), /'glitch': \{ tilt: 'lock'/);
  assert.match(src('95-dev-pixel-menu.js'), /const DEV_PULT = \{ tab: 'display'/);
});

test('Display · Schleim-Invasion: Pixel-FX statt Overlay, nichts in der Menüleiste, Phasen in Reihenfolge', () => {
  const ctx = { console, Math, JSON, PFX_DEFS: {}, S: { settings: { vib: false } }, navigator: {}, logErr: (w, e) => { throw e; }, petSay: () => {},
    W: 80, H: 64, GROUND: 56, PFX_TOP: 9, _pfx: {}, pfxText() {}, pfxBackShadow() {}, pfxReduced: () => false,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), pfxTick: (t, f = 12) => Math.floor(Math.max(0, t) * f),
    pfxArc: (t, t0, len, h) => { const k = (t - t0) / len; return k <= 0 || k >= 1 ? 0 : 4 * h * k * (1 - k); },
    pfxRng: seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; } };
  vm.createContext(ctx); vm.runInContext(src('99-dev-pixel-xfx-slime.js'), ctx);
  const ev = s => vm.runInContext(s, ctx);
  const bad = ev(`(() => { let n = 0; pfxPx = (c, x, y) => { if (y < 9 || y >= 64 || x < 0 || x >= 80) n++; }; pfxRect = (c, x, y, w, h) => { if (y < 9 || y + h > 64 || x < 0 || x + w > 80) n++; };
    for (const [px, top] of [[40, 30], [10, 30], [70, 30], [40, 12]]) {
      _pfx = {}; const pet = { x: px }, g = { brx: 7, rx: 6 }, a = { p: pet, g, ox: px, top, eye: top + 6, feet: 56, left: px - 7, right: px + 7 };
      for (let t = 0; t <= 10.6; t += 0.05) { PFX_DEFS.slime.back(null, t, a); PFX_DEFS.slime.front(null, t, a); }
    } return n; })()`);
  assert.equal(bad, 0, 'nichts außerhalb von Zeile 9…63 und Spalte 0…79');
  const r = JSON.parse(ev(`JSON.stringify({ l0: pfxSlmLevel(0), l1: pfxSlmLevel(7), l2: pfxSlmLevel(10.4), g0: pfxSlmGrow(2), g1: pfxSlmGrow(5), g2: pfxSlmGrow(10.4), f: pfxSlmFringe(12, 5) })`));
  assert.ok(r.l0 === 0 && r.l1 > 12.9 && r.l2 === 0, 'Pegel: leer → voll → leer');
  assert.ok(r.g0 === 0 && r.g1 > 0.99 && r.g2 === 0 && r.f >= 1, 'Saum: wächst unter der Menüleiste und zieht sich zurück');
  const e = JSON.parse(ev(`(() => { _pfx = {}; const A = pfxSlmState({ x: 40 }, { brx: 7 }), S1 = A.list[0], S2 = A.list[1];
    const a = pfxSlmPos(S1, S1.t0 + 0.05), b = pfxSlmPos(S1, 6), c = pfxSlmPos(S2, S2.t0 + 0.05);
    return JSON.stringify({ n: A.list.length, before: pfxSlmPos(S1, 0), inL: a.x, idle: b.x, xt: S1.xt, inR: c.x, gone: pfxSlmPos(S1, S1.tout + 1.6) }); })()`));
  assert.equal(e.n, 6); assert.equal(e.before, null, 'vor dem Einzug unsichtbar');
  assert.ok(e.inL < 0 && e.inR > 80, 'kommen von beiden Seiten außerhalb des Displays');
  assert.equal(e.idle, e.xt, 'bleiben danach bei ihrem Platz'); assert.equal(e.gone, null, 'hüpfen am Ende hinaus');
  assert.match(src('98-dev-pixel-content.js'), /id: 'slime'[^\n]*runner: 'pfx'/);
  assert.doesNotMatch(src('94-dev-crazy-events.js'), /slime|Schleim/);
  assert.match(src('99-pixel-life.js'), /'slime': \{ tilt: 'lock'/);
});

test('Display · Hühner-Apokalypse: Pixel-FX statt Overlay, nichts in der Menüleiste, Hühner von außen, Eier meiden das Pixelmon', () => {
  const ctx = { console, Math, JSON, PFX_DEFS: {}, S: { settings: { vib: false } }, navigator: {}, logErr: (w, e) => { throw e; }, petSay: () => {},
    W: 80, H: 64, GROUND: 56, PFX_TOP: 9, _pfx: {}, pfxText() {}, pfxBackShadow() {}, pfxReduced: () => false,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), pfxTick: (t, f = 12) => Math.floor(Math.max(0, t) * f),
    pfxRng: seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; } };
  vm.createContext(ctx); vm.runInContext(src('99-dev-pixel-xfx-chickens.js'), ctx);
  const ev = s => vm.runInContext(s, ctx);
  const bad = ev(`(() => { let n = 0; pfxPx = (c, x, y) => { if (y < 9 || y >= 64 || x < 0 || x >= 80) n++; }; pfxRect = (c, x, y, w, h) => { if (y < 9 || y + h > 64 || x < 0 || x + w > 80) n++; }; pfxDither = (c, x, y, w, h) => { if (y < 9 || y + h > 64 || x < 0 || x + w > 80) n++; };
    for (const [px, top] of [[40, 30], [10, 30], [70, 30], [40, 12]]) {
      _pfx = {}; const pet = { x: px }, g = { brx: 7, rx: 6 }, a = { p: pet, g, ox: px, top, eye: top + 6, feet: 56, left: px - 7, right: px + 7 };
      for (let t = 0; t <= 10.6; t += 0.05) { PFX_DEFS.chickens.back(null, t, a); PFX_DEFS.chickens.front(null, t, a); }
    } return n; })()`);
  assert.equal(bad, 0, 'nichts außerhalb von Zeile 9…63 und Spalte 0…79');
  const r = JSON.parse(ev(`(() => { _pfx = {}; const A = pfxChkState({ x: 40 }, { brx: 7 }), run = A.hens.filter(h => h.mode === 'run'), fall = A.hens.filter(h => h.mode === 'fall');
    return JSON.stringify({ n: A.hens.length, nRun: run.length, nFall: fall.length, before: pfxChkPos(A.hens[0], 0),
      runX: run.map(h => pfxChkPos(h, h.t0 + 0.05).x), gone: run.every(h => pfxChkPos(h, h.t0 + 12) === null),
      fallTop: fall.map(h => pfxChkPos(h, h.t0 + 0.02).y), fallLand: fall.map(h => pfxChkPos(h, h.t0 + h.fall + 0.01).y),
      eggs: A.eggs.length, eggsClear: A.eggs.every(e => e.x + 3 <= 40 - 7 || e.x >= 40 + 7), starts: A.hens.every(h => h.t0 >= 1.3) }); })()`));
  assert.equal(r.n, 14); assert.ok(r.nRun >= 8 && r.nFall >= 4); assert.equal(r.before, null, 'vor dem Auftritt unsichtbar');
  assert.ok(r.runX.every(x => x < 0 || x > 80), 'rennende Hühner kommen von außerhalb des Displays'); assert.ok(r.gone, 'verlassen das Display wieder');
  assert.ok(r.fallTop.every(y => y < 9) && r.fallLand.every(y => y >= 45), 'fallende Hühner starten über der Menüleiste und landen am Boden');
  assert.equal(r.eggs, 10); assert.ok(r.eggsClear, 'Eier fallen nie auf das Pixelmon'); assert.ok(r.starts);
  assert.match(src('98-dev-pixel-content.js'), /id: 'chickens'[^\n]*runner: 'pfx'/);
  assert.doesNotMatch(src('94-dev-crazy-events.js'), /chickens|Hühner/);
  assert.match(src('99-pixel-life.js'), /'chickens': \{ tilt: 'lock'/); assert.match(src('31-audio.js'), /case 'cluck'/);
});

test('Display · Monster-Ausbruch: Pixel-FX statt Overlay, nichts in der Menüleiste, Zoom hin und zurück, Risse heilen', () => {
  const glyph = ['###', '###', '###', '###', '###'];
  const ctx = { console, Math, JSON, PFX_DEFS: {}, S: { settings: { vib: false, bg: 'bg_zimmer' } }, navigator: {}, logErr: (w, e) => { throw e; }, petSay: () => {},
    W: 80, H: 64, GROUND: 56, PFX_TOP: 9, _pfx: null, FRAME: 0, LCD_MODE: false, LCD_PAL: [], pfxText() {}, pfxSpr() {}, pfxBackShadow() {}, pfxReduced: () => false,
    PFX_PAL: { P: '#ff8fa3', Y: '#fff6c8', p: '#ff5ca8', k: '#1a1030' }, PFX_SPRITES: { sparkleL: [], sparkleS: [] }, PFX_GLYPH: { B: glyph, U: glyph, H: glyph, '!': glyph, ' ': glyph },
    buildMonster: () => ({ K: { base: '#e8503a', dark: '#ac3b2b', light: '#ff9a80' } }), drawBG() { ctx.room++; }, drawDeco() {}, drawPetCached() { ctx.big++; }, R() {}, room: 0, big: 0,
    document: { querySelector: () => null },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), pfxTick: (t, f = 12) => Math.floor(Math.max(0, t) * f),
    pfxHops: (t, t0, n, len, h) => { const k = (t - t0) / len; if (k < 0 || k >= n) return { air: 0, idx: -1, local: 0 }; const i = Math.floor(k), l = k - i; return { air: 4 * h * l * (1 - l), idx: i, local: l }; },
    pfxRng: seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; } };
  vm.createContext(ctx); vm.runInContext(src('99-dev-pixel-xfx-monster.js'), ctx);
  const ev = s => vm.runInContext(s, ctx);
  const bad = ev(`(() => { let n = 0; pfxPx = (c, x, y) => { if (y < 9 || y >= 64 || x < 0 || x >= 80) n++; }; pfxRect = (c, x, y, w, h) => { if (y < 9 || y + h > 64 || x < 0 || x + w > 80) n++; };
    pfxDither = (c, x, y, w, h) => { if (y < 9 || y + h > 64) n++; };
    const c = { save() {}, restore() {}, beginPath() {}, rect() {}, clip() {}, translate() {}, scale() {} };
    for (const [px, top, rx, stage] of [[40, 30, 6, 1], [12, 26, 10, 5], [68, 20, 16, 10]]) {
      _pfx = {}; const pet = { x: px, line: 'glut', stage }, g = { brx: rx, rx, s: stage, eyeY: -8 }, a = { p: pet, g, ox: px, top, eye: top + 6, feet: 56 };
      for (let t = 0; t <= 10.4; t += 0.05) { PFX_DEFS.monster.back(c, t, a); PFX_DEFS.monster.front(c, t, a); }
    } return n; })()`);
  assert.equal(bad, 0, 'nichts außerhalb von Zeile 9…63 und Spalte 0…79');
  assert.ok(ev('big') > 0 && ev('room') > 0, 'großes Pixelmon an der Scheibe, Zimmer dahinter neu gemalt');
  const z = JSON.parse(ev(`JSON.stringify([0.5, 1.3, 2.5, 7.9, 9].map(t => pfxMonZoom(t, 3)))`));
  assert.deepEqual(z, [1, 2, 3, 2, 1], 'heran (1→2→3) und wieder zurück');
  const k = JSON.parse(ev(`(() => { _pfx = {}; const M = pfxMonState({ p: { line: 'glut', stage: 5 }, g: { rx: 9 }, ox: 40, eye: 40 });
    return JSON.stringify({ zmax: M.zmax, col: M.col.F }); })()`));
  assert.equal(k.zmax, 3); assert.equal(k.col, '#e8503a', 'Fäuste in Körperfarbe');
  assert.deepEqual(JSON.parse(ev('JSON.stringify(PFX_DEFS.monster.pose(5, { room: 10 }))')), {}, 'klein unsichtbar, solange es groß an der Scheibe klebt');
  assert.match(src('98-dev-pixel-content.js'), /id: 'monster'[^\n]*runner: 'pfx'/);
  assert.doesNotMatch(src('94-dev-crazy-events.js'), /'monster'|Monster-Ausbruch/);
  assert.doesNotMatch(src('98-dev-pixel-content.js'), /devCrazyStart\('monster'/);
  assert.match(src('99-pixel-life.js'), /'monster': \{ tilt: 'lock'/);
});

test('Display · Fernsehabend: Rahmen passt zum Videoformat, Video steckt in der index.html, Overlay räumt sich selbst auf', () => {
  const w = world();
  const hole = ar => JSON.parse(w.ev(`JSON.stringify(pfxTvHole(${ar}))`));
  const h43 = hole(4 / 3);
  assert.deepEqual(h43, { x: 3, y: 7, w: 66, h: 50 }, '4:3-Video (320×240) füllt die Röhrenfläche komplett');
  assert.ok(Math.abs(h43.w / h43.h - 4 / 3) < 0.02);
  const h169 = hole(16 / 9); assert.equal(h169.w, 66); assert.ok(Math.abs(h169.w / h169.h - 16 / 9) < 0.08, '16:9 bekommt ein flacheres Fenster');
  for (const ar of [0.6, 1, 4 / 3, 16 / 9, 2.4, NaN, 0]) { const z = hole(ar); assert.ok(z.x >= 3 && z.y >= 7 && z.x + z.w <= 69 && z.y + z.h <= 57, 'Fenster ' + ar + ' bleibt in der Röhrenfläche'); assert.equal((z.x - 3) * 2 + z.w, 66, 'mittig in der Röhre'); }
  assert.match(src('98-dev-pixel-content.js'), /id: 'fx-tv'[^\n]*runner: 'pfx'/);
  const media = path.join(root, 'src/media/tv/spazieren.mp4'); assert.ok(fs.existsSync(media) && fs.statSync(media).size > 1e6, 'Video liegt in src/media/tv');
  const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');
  assert.ok(html.includes('<script type="application/octet-stream" class="mediaTv" data-tv="spazieren">'), 'Video ist als Base64 in die index.html eingebettet – nichts muss daneben liegen');
  const tvDir = fs.readdirSync(path.join(root, 'src/media/tv')).filter(f => f.endsWith('.mp4'));
  for (const f of tvDir) assert.ok(html.includes('data-tv="' + f.replace(/\.mp4$/, '') + '"'), 'jedes Video in src/media/tv ist ein Sender: ' + f);
  assert.equal(fs.existsSync(path.join(root, 'www/media')), false, 'kein loser Medienordner mehr');
  assert.match(src('99-dev-pixel-vfx.js'), /PFX_TV = \{ dir: 'media\/tv\/'/);
  assert.match(src('99-dev-pixel-vfx.js'), /PFX_TV_SHOWS = \{\n  spazieren: \{/, 'Senderliste mit Sätzen je Video');
  assert.match(src('99-dev-pixel-fx.js'), /petSay\(\[st\.line \|\| /, 'Schlusssatz je Video (st.line hat Vorrang vor den Szenen-Varianten)');
  assert.match(src('99-dev-pixel-vfx.js'), /cleanup\(st\) \{ const T = st\.tv; pfxTvHum\(st, false\); if \(T\) pfxTvUnmount\(T\); \}/);
  assert.doesNotMatch(src('99-dev-pixel-vfx.js'), /Zimmerantenne/, 'keine Antenne mehr: der Fernseher füllt das ganze Display');
  for (const fn of ['pfxTvChannels', 'pfxTvPick', 'pfxTvShow', 'pfxTvPlay', 'pfxTvHole', 'pfxTvBox', 'pfxTvFrame', 'pfxTvState', 'pfxTvSay', 'pfxTvSnd', 'pfxTvHum', 'pfxTvNoSignal', 'pfxTvSnow', 'pfxTvPrep', 'pfxTvMount', 'pfxTvUnmount', 'pfxTvRemote', 'pfxTvRun']) assert.equal(w.ev(`typeof ${fn}`), 'function', fn + ' fehlt');
  assert.match(src('99-dev-pixel-vfx.js'), /function pfxTvSnow/, 'KEIN SIGNAL zeigt flackerndes Rauschen');
});

test('Display · Virus-Wurm: Katalog, drei Welten, App-Schäden werden zurückgesetzt', () => {
  assert.match(src('98-dev-pixel-content.js'), /id: 'wurm'[^\n]*runner: 'pfx', handler: 'wurm'/);
  const w = src('99-dev-pixel-xfx-wurm.js');
  assert.match(w, /PFX_DEFS\['wurm'\]/);
  assert.match(w, /shxStart\(st, \{ frame: pfxWurmFrame, under: pfxWurmUnder \}\)/, 'Gehäuse/App/Maul über das Gehäuse-Toolkit');
  assert.match(w, /cleanup\(st\) \{ if \(st\.shx\) shxStop\(st\.shx\); pfxWurmRestore\(st\.wurm\); pfxWurmUnlock\(st\.wurm\); \}/, 'Abbruch räumt Canvas und App-Schäden weg');
  assert.match(w, /if \(t >= P\.snap && !A\.healed\) \{ A\.healed = true; pfxWurmRestore\(A\)/, 'nach dem Schnappen ist alles heil');
  assert.match(src('99-pixel-life.js'), /'wurm': \{ tilt: 'lock', snd: \[/);
});

test('Display · Virus-Wurm v3.169: Scroll-Sperre, Blackout über der Menüleiste, keine Scanlinie', () => {
  const w = src('99-dev-pixel-xfx-wurm.js');
  assert.match(w, /function pfxWurmLock\(A\)/, 'Scrollen ist während des Wurms gesperrt');
  assert.match(w, /PFX_WURM_LOCK_EV = \[[^\]]*'click'[^\]]*'pointerdown'/, 'Antippen der Konsole/App ist gesperrt');
  assert.match(w, /e\.key === 'Escape'\) return/, 'Esc bleibt erlaubt');
  assert.match(w, /top\(c, t\) \{ pfxWurmBlack\(c, t, _pfx && _pfx\.wurm\); \}/, 'Blackout läuft in der obersten Ebene');
  assert.match(src('34-lcd.js'), /drawMenuBar\(ctx\);\n  if \(typeof pfxTopLayer === 'function'\) pfxTopLayer\(ctx\)/, 'oberste Ebene liegt NACH der Menüleiste');
  assert.equal((src('74-patches-v3.33-v3.50.js').match(/pfxTopLayer\(lctx\)/g) || []).length, 2, 'auch nach Upgrades/Spielzeug/Besucher');
  assert.match(w, /A\.eyes = \{ l: a\.eyeL/, 'im Dunkeln sieht man die Augen des Pixelmons');
  assert.match(w, /t >= P\.dark\) return; \/\/ aus bleibt der Bildschirm bis zum Schluss/, 'LCD bleibt nach dem Ausschalten bis zum Ende der Animation aus');
  assert.match(w, /const alive = t < PFX_WURM\.brk;/, 'gefressene schwarze Pixel bleiben nach dem Durchbruch nicht stehen');
  assert.ok(!/BodyPixel|Scanlinie wandelt/.test(w), 'türkise Scanlinie ist entfernt');
  assert.ok(/eatEnd: 4\.6, off: 5\.5, eyes: 5\.9, brk: 6\.9/.test(w), 'Flackern → Aus → Augen → Durchbruch');
});

test('v3.185 Virus-Wurm flüssiger: DOM-Schreiben gesammelt nach den Messungen, seltener messen, kleinere Pixeldichte im Finale', () => {
  const w = src('99-dev-pixel-xfx-wurm.js'), sh = src('99-dev-pixel-shellfx.js');
  assert.match(w, /queueMicrotask\(\(\) => pfxWurmFlush\(A\)\)/); assert.match(w, /if \(el\.style\[k\] !== p\[k\]\) el\.style\[k\] = p\[k\]/);
  assert.match(w, /st\.shx\.measureMs = 150; st\.shx\.dprMax = 1\.5;/); assert.match(w, /if \(t >= PFX_WURM\.stare && st\.dprMax !== 1\) st\.dprMax = 1;/);
  assert.match(w, /A\.vig = \{ key, cv \}/, 'Vignette vorgemalt');
  assert.match(sh, /Math\.min\(st\.dprMax \|\| 2,/); assert.match(sh, /st\.measureMs && st\.g/);
});
