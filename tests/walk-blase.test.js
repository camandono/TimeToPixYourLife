// Pixelmonster in der Rucksack-Blase (v3.264) – läuft ohne jsdom (Quelltext in einer VM).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const A = rd('src/js/65-welt-ausflug.js'), X = rd('src/js/65-welt-extras.js'), css = rd('src/css/65-welt-ausflug.css');

function load() {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], setInterval() { return 1; }, clearInterval() {}, setTimeout() { return 1; }, clearTimeout() {}, hooks: { after() {}, before() {} }, Math, Object, Array, JSON, Date,
    performance: { now: () => 0 }, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], hidden: false }, window: {}, sfx() {}, logErr() {}, toast() {}, track() {}, innerWidth: 400, innerHeight: 800,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rint: a => a, pick: a => a[0], S: { ui: { tab: 'pet' }, stats: {} }, getComputedStyle: () => ({}) };
  vm.createContext(ctx);
  vm.runInContext(A + '\n' + X + '\n;Object.assign(this,{_bub,BUB_SIZE,BUB_GESTS,BUB_MOODS,BUB_SEG,bubSize,bubCenter,bubSetSize,walkBubbleOn,walkBubbleOver,walkBubbleDrop,walkBubbleStep,walkBubbleRelease,walkBubblePose,walkBubbleTap,WALK_ACTS,WALK_AIR,walkSet,walkGrabOk,setWk(v){_wk=v;}});', ctx);
  return ctx;
}
const fakeEl = () => { const cl = new Set(); return { style: {}, classList: { add: c => cl.add(c), remove: (...c) => c.forEach(x => cl.delete(x)), contains: c => cl.has(c), toggle: (c, on) => { on ? cl.add(c) : cl.delete(c); } }, setAttribute() {}, _cl: cl }; };
const fakePet = () => ({ st: 'held', m: 12, hh: 60, k: 2, x: 200, y: 400, fx: [], plats: [], plat: null, pressEl: null });

test('Blasen-Größe: Standard 46, Wachsen hält die Mitte, 0 = wieder klein', () => {
  const c = load(); c._bub.el = fakeEl(); c._bub.x = 100; c._bub.y = 300;
  assert.equal(c.bubSize(), 46);
  const m0 = c.bubCenter(); c.bubSetSize(100);
  assert.equal(c.bubSize(), 100); assert.equal(c._bub.el.style.width, '100px');
  assert.ok(Math.abs(c.bubCenter().x - m0.x) < 1 && Math.abs(c.bubCenter().y - m0.y) < 1, 'Mitte bleibt');
  c.bubSetSize(0); assert.equal(c.bubSize(), 46);
});

test('Über der Blase: Finger oder Pixelmonster-Mitte zählen; platzende/gewachsene Blase nicht', () => {
  const c = load(); c._bub.el = fakeEl(); c._bub.x = 100; c._bub.y = 300; const ctr = c.bubCenter(), o = fakePet();
  assert.equal(c.walkBubbleOver(o, { x: ctr.x, y: ctr.y }), true);
  assert.equal(c.walkBubbleOver(o, { x: ctr.x + 120, y: ctr.y }), false);
  o.x = ctr.x; o.y = ctr.y + o.hh / 2; assert.equal(c.walkBubbleOver(o, { x: 5, y: 5 }), true, 'Körpermitte über der Blase reicht');
  c._bub.el.classList.add('pop'); assert.equal(c.walkBubbleOver(o, { x: ctr.x, y: ctr.y }), false);
});

test('Loslassen über der Blase: Zustand bubble, ohne Beschäftigung; daneben normal werfen', () => {
  const c = load(); c._bub.el = fakeEl(); c._bub.x = 100; c._bub.y = 300; const ctr = c.bubCenter();
  const w = { phase: 'out', o: fakePet() }; c.setWk(w); const o = w.o;
  assert.equal(c.walkBubbleDrop(w, o, { x: ctr.x + 150, y: ctr.y }, false), false, 'daneben = nichts passiert');
  assert.equal(o.st, 'held');
  assert.equal(c.walkBubbleDrop(w, o, { x: ctr.x, y: ctr.y }, false), true);
  assert.equal(o.st, 'bubble'); assert.equal(o.act, null); assert.ok(c._bub.el._cl.has('petin'));
  assert.equal(c.walkGrabOk(w, o), false, 'in der Blase nicht hochnehmbar');
  assert.ok(c.WALK_AIR.includes('bubble'));
});

test('Pointercancel steckt nichts in die Blase', () => {
  const c = load(); c._bub.el = fakeEl(); c._bub.x = 100; c._bub.y = 300; const ctr = c.bubCenter(), w = { phase: 'out', o: fakePet() }; c.setWk(w);
  assert.equal(c.walkBubbleDrop(w, w.o, { x: ctr.x, y: ctr.y }, true), false);
});

test('Blase wächst um die Figur, Pixelmonster sitzt in der Mitte und bewegt sich mit', () => {
  const c = load(); c._bub.el = fakeEl(); c._bub.x = 100; c._bub.y = 300; const ctr = c.bubCenter(), w = { phase: 'out', o: fakePet() }; c.setWk(w); const o = w.o, t0 = performance.now();
  c.walkBubbleDrop(w, o, { x: ctr.x, y: ctr.y }, false);
  c.walkBubbleStep(o, w, o.bb.t0 + 1000);
  assert.equal(c.bubSize(), o.bb.S); assert.ok(o.bb.S >= 80 && o.bb.S <= 170);
  const m = c.bubCenter(); assert.ok(Math.abs(o.x - m.x) < 1 && Math.abs(o.y - o.hh / 2 - m.y) < 1, 'Körpermitte = Blasenmitte');
  c._bub.x += 40; c.walkBubbleStep(o, w, o.bb.t0 + 1100); assert.ok(Math.abs(o.x - c.bubCenter().x) < 1, 'folgt der Blase');
});

test('Befreien: Tippen, Ausflug-Ende und fehlende Blase lassen es fallen; Blase wird wieder klein', () => {
  for (const why of ['tap', 'back', 'gone']) {
    const c = load(); c._bub.el = fakeEl(); c._bub.x = 100; c._bub.y = 300; const ctr = c.bubCenter(), w = { phase: 'out', o: fakePet() }; c.setWk(w); const o = w.o;
    c.walkBubbleDrop(w, o, { x: ctr.x, y: ctr.y }, false); c.walkBubbleStep(o, w, o.bb.t0 + 1000);
    if (why === 'back') { w.phase = 'back'; c.walkBubbleStep(o, w, o.bb.t0 + 1100); }
    else if (why === 'gone') { c._bub.el = null; c.walkBubbleStep(o, w, o.bb.t0 + 1100); }
    else c.walkBubbleRelease('tap');
    assert.equal(o.st, 'fall', why); assert.equal(o.bb, null); if (why !== 'gone') { assert.equal(c.bubSize(), 46); assert.ok(!c._bub.el._cl.has('petin')); }
  }
});

test('Mimik und Gestik: nur kleine Posen – keine Requisiten, Szenen, Clip, Versteck', () => {
  const c = load(), o = { k: 2, bb: { t0: 0, seed: 3, react: 0 } }, seen = new Set(), moods = new Set(), bubs = new Set();
  for (let ts = 0; ts < 90000; ts += 50) {
    const ps = c.walkBubblePose(o, ts);
    Object.keys(ps).forEach(k => assert.ok(['dy', 'dx', 'turn', 'armsUp', 'step', 'bub', 'mood'].includes(k), 'unerlaubtes Feld ' + k));
    if (ps.mood) { assert.ok(c.BUB_MOODS.includes(ps.mood), ps.mood); moods.add(ps.mood); } if (ps.bub) bubs.add(ps.bub); seen.add(ps.turn + '|' + ps.armsUp);
    assert.ok(Math.abs(ps.dy) <= 2 * o.k && Math.abs(ps.dx) <= o.k, 'nur leichtes Schweben');
  }
  assert.ok(moods.size >= 3, 'mehrere Gesichter'); assert.ok(bubs.size >= 2, 'mehrere Symbole'); assert.ok(seen.size >= 3, 'Blick und Arme wechseln');
});

test('Anfassen: 1× tippen = freut sich (Herz), danach wieder Alltags-Mimik', () => {
  const c = load(), o = { k: 2, bb: { t0: 0, seed: 0, react: 10000 } };
  const ps = c.walkBubblePose(o, 10400); assert.equal(ps.mood, 'happy'); assert.equal(ps.bub, 'heart');
  assert.equal(c.walkBubblePose(o, 12000 + 10).bub === 'heart' && c.walkBubblePose(o, 12000).mood === 'happy' && c.walkBubblePose({ k: 2, bb: { t0: 0, seed: 0, react: 0 } }, 12000).bub === 'heart', false, 'ohne Tippen keine Herz-Reaktion');
});

test('Quelltext-Verdrahtung: Blase bleibt bei Fenstern, Zustand wird überall berücksichtigt', () => {
  assert.match(A, /walkBubbleStep\(o, w, ts\)/); assert.match(A, /walkBubbleDrop\(w, o, G, cancel\)/); assert.match(A, /walkBubblePose\(o, ts\)/);
  assert.match(A, /o\.st === 'held' \|\| o\.st === 'fling' \|\| o\.st === 'bubble'/, 'Fenster-Logik überspringt die Blase');
  assert.match(X, /!walkBubbleOn\(\)\) bubHide\(\)/, 'Intervall versteckt die Blase nicht, solange das Pixelmonster drin ist');
  assert.match(css, /#playbub\.catch/); assert.match(css, /#playbub\.petin/);
});

test('Stromschlag (Ladekabel): Blase platzt zuerst, danach läuft der Schlag wie gehabt', () => {
  const sh = rd('src/js/99-pixel-stromschlag.js');
  assert.match(sh, /_wk\.o\.st === 'bubble' && typeof walkBubbleRelease === 'function'\) walkBubbleRelease\('shock'\);[^\n]*_wk\.o\.shock = performance\.now\(\)/);
});
