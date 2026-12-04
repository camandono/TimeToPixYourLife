// Knabbern, Krümel, Trampolin & Materialien draußen (v3.241) – läuft ohne jsdom (Quelltext in einer VM).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const A = rd('src/js/65-welt-ausflug.js'), X = rd('src/js/65-welt-extras.js'), K = rd('src/js/65-welt-knabbern.js'), css = rd('src/css/65-welt-ausflug.css');

function load() {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], setInterval() { return 1; }, clearInterval() {}, setTimeout() { return 1; }, clearTimeout() {}, hooks: { after() {}, before() {} }, Math, Object, Array, JSON, Date,
    performance: { now: () => 0 }, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], hidden: false }, window: {}, sfx() {}, logErr() {}, toast() {}, track() {}, innerWidth: 400, innerHeight: 800,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rint: (a) => a, pick: a => a[0], S: { ui: { tab: 'pet' }, stats: {} }, getComputedStyle: () => ({ backgroundColor: 'rgb(255, 0, 0)', borderTopColor: 'transparent' }) };
  vm.createContext(ctx);
  vm.runInContext(A + '\n' + X + '\n' + K + '\n;Object.assign(this,{WALK_MATS,WALK_MAT_CFG,walkMatOf,walkLandFx,walkCrumbBurst,walkCrumbTick,walkBiteCircles,walkNibClear,walkNibOk,walkSpot,WALK_EXTRA,WALK_ACTS,WALK_NIB,WALK_NIB_T,WALK_CFG,WALK_SPOTS,walkPressOk,walkBiteCount});', ctx);
  return ctx;
}
const el = (sel, w = 120, h = 36) => ({ isConnected: true, classList: { add() {}, remove() {} }, matches: s => s.split(',').some(x => x.trim() === sel || (sel.split(' ').pop() === x.trim().split(' ').pop())), closest: () => null, getBoundingClientRect: () => ({ left: 50, top: 300, right: 50 + w, bottom: 300 + h, width: w, height: h }), style: {} });

test('Materialien: Selektoren, Rückprall und Landung (v3.241)', () => {
  const c = load();
  assert.equal(c.walkMatOf({ matches: s => s === c.WALK_MATS.gummi }), 'gummi');
  assert.equal(c.walkMatOf({ matches: s => s === c.WALK_MATS.eis }), 'eis');
  assert.equal(c.walkMatOf({ matches: s => s === c.WALK_MATS.weich }), 'weich');
  assert.equal(c.walkMatOf({ matches: () => false }), 'hart');
  const o = {}, g = { mat: 'gummi', el: el('button') }, w = { mat: 'weich', el: el('.qcard') };
  assert.ok(c.walkLandFx(o, g, 500) > .5, 'Gummi federt stark zurück');
  assert.equal(c.walkLandFx(o, g, 100), 0, 'sanft aufgesetzt → kein Rückprall');
  assert.equal(c.walkLandFx(o, w, 800), 0, 'weich schluckt den Aufprall');
  assert.equal(c.walkLandFx(o, { mat: 'hart' }, 800), c.WALK_CFG.bounceK, 'hart = normaler Rückprall');
  assert.ok(c.WALK_MAT_CFG.iceDecay < c.WALK_CFG.slideDecay, 'Eis rutscht länger');
  const sels = c.WALK_SPOTS.map(x => x[0]); ['#view .xpbar', '#view .pjbar', '#view .switchrow', '#view .tool', '#toasts .toast'].forEach(n => assert.ok(sels.includes(n), n + ' fehlt'));
  assert.match(css, /\.walkboing\{/); assert.match(css, /\.walkdent\{/);
});

test('Krümel: fallen, prallen, bleiben auf der Fläche liegen und verschwinden wieder', () => {
  const c = load(), floor = { isConnected: true, getBoundingClientRect: () => ({ left: 0, right: 400, top: 500, bottom: 540 }) }, o = { cr: [], plats: [{ x1: 0, x2: 400, y: 500, mat: 'hart', el: floor }] };
  c.walkCrumbBurst(o, 100, 300, 1, ['#f00', '#000', '#fff'], 8);
  assert.equal(o.cr.length, 8);
  for (let i = 0; i < 240; i++) c.walkCrumbTick(o, 1 / 60, i * 16);     // 4 s
  assert.ok(o.cr.length > 0 && o.cr.every(q => q.rest === 1 && Math.abs(q.y - 500) < 1.5), 'alle liegen auf der Fläche');
  for (let i = 0; i < 60 * 14; i++) c.walkCrumbTick(o, 1 / 60, i * 16);
  assert.equal(o.cr.length, 0, 'nach ihrer Lebensdauer weg');
  const m = { cr: [], plats: [] }; c.walkCrumbBurst(m, 10, 10, 1, ['#fff'], 200); assert.ok(m.cr.length <= c.WALK_NIB.crumbMax, 'Obergrenze');
  const f = { cr: [], plats: [] }; c.walkCrumbBurst(f, 10, 10, 1, ['#fff'], 3); for (let i = 0; i < 300; i++) c.walkCrumbTick(f, 1 / 60, i); assert.equal(f.cr.length, 0, 'ohne Fläche fallen sie aus dem Bild');
});

test('Bissspur: Geometrie, Tabu-Prüfung, Knabbergut', () => {
  const c = load(), R = 10;
  const a = c.walkBiteCircles(R, -1, 0), b = c.walkBiteCircles(R, -1, 2); assert.ok(b.x > a.x, 'Biss 3 sitzt weiter innen');
  const r = { left: 50, right: 170, top: 300, bottom: 336 };
  assert.equal(c.walkNibClear({ tabu: [] }, r, -1, R), true);
  assert.equal(c.walkNibClear({ tabu: [{ x1: 40, x2: 90, y1: 290, y2: 340 }] }, r, -1, R), false, 'Eingabefeld am Biss → nicht knabbern');
  assert.equal(c.walkNibClear({ tabu: [{ x1: 40, x2: 90, y1: 290, y2: 340 }] }, r, 1, R), true, 'andere Ecke frei');
  const btn = { key: 'k', el: Object.assign(el('.btn'), { matches: s => s.includes('.btn') }) };
  assert.equal(c.walkNibOk({}, btn), true);
  assert.equal(c.walkNibOk({}, { key: 'fenster', el: btn.el }), false, 'nicht an Fenstern');
  assert.equal(c.walkNibOk({}, { key: 'x', el: Object.assign(el('.btn', 30, 40), { matches: () => true }) }), false, 'zu klein');
});

test('Knabbern & Trampolin: Auswahl, Ablauf, Anmeldung', () => {
  const c = load(), N = c.WALK_EXTRA.nibble, T = c.WALK_EXTRA.trampolin;
  assert.ok(N && T && N.gap >= 60000);
  const pose = N.pose({ k: 2 }, c.WALK_NIB_T[0] + .05, { S: { side: -1, n: 3 } }); assert.equal(pose.mood, 'chomp');
  const rise = N.pose({ k: 2 }, 0.5, { S: { side: 1, n: 3 } }); assert.equal(rise.mood, 'idle');
  const fin = N.pose({ k: 2 }, c.WALK_NIB_T[2] + 3, { S: { side: 1, n: 3 } }); assert.equal(fin.mood, 'happy');
  const gum = { key: 'g', mat: 'gummi', w: 100, typ: 'sockel', x1: 0, x2: 100, y: 400, el: el('button') };
  const r = T.start({ plat: gum, modal: false, plats: [gum], x: 50, y: 400 }, 0); assert.ok(r && r.n >= 4, 'auf Gummi hüpft es');
  assert.equal(T.start({ plat: { ...gum, mat: 'hart' }, modal: false, plats: [], x: 0, y: 0 }, 0), false, 'auf hartem Grund nicht');
  assert.equal(T.start({ plat: gum, modal: true, plats: [gum] }, 0), false, 'nicht auf Fenstern');
  assert.equal(c.walkPressOk({ act: { n: 'trampolin', S: { air: true } } }), false, 'in der Luft drückt es nichts');
  assert.equal(c.walkPressOk({ act: null }), true);
  assert.ok(c.WALK_ACTS.nibble && c.WALK_ACTS.trampolin);
});

test('Anbindung im Kern: Materialien an den Flächen, Krümel im Takt, Bisse wachsen beim Heimkehren zu', () => {
  assert.match(A, /mat: walkMatOf\(el\)/);
  assert.match(A, /walkCrumbTick\(o, dt, ts\)/); assert.match(A, /walkCrumbDraw\(c, o, ts, b\)/);
  assert.match(A, /function walkFinish\(reason\) \{\s*const w = _wk, p = S\.pet; if \(typeof walkBitesHealAll/);
  assert.match(A, /walkPressOk\(o\)/);
  assert.match(K, /e\.preventDefault|pointer-events|Nur Optik/, 'Doku im Kopf: nur Optik');
  assert.doesNotMatch(K, /addEventListener/, 'die Maske fängt keine Berührung ab');
});
