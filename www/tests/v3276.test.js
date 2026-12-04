'use strict';
/* v3.276 (Andis Animations-Liste vom 01./02.12.2026): Wasser fließt bergab und läuft in ~5 s leer, Eis in vielen Größen/Formen,
   Feuer mit Glutnestern statt Flammenlinie, Ranken welken und verschwinden, alle Kacheln werden erkannt, Ebenen-Wechsel nach hinten. */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { czSource } = require('./helpers/zerstoerung-src');
const fs = require('node:fs');
const path = require('node:path');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');

function load() {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], Math, Object, Array, JSON, Map, Set, performance: { now: () => 0 }, clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    pick: a => a[0], logErr() {}, S: { settings: {}, stats: {} }, WALK_EXTRA: {}, WALK_ACTS: {}, WALK_DEV_NAMES: {}, walkQuiet: () => false };
  vm.createContext(ctx);
  vm.runInContext(czSource() + ';this.api={czPolyTopAt, czMix, CZ_WATER, CZ_VINE, czVineEnd, CZ_ICE, CZ_LAYER, CZ_SEL, CZ_SKIP, czSemanticLayer};', ctx);
  return ctx.api;
}

test('Echte Oberkante: schräges Polygon liefert die obere Kante an jeder Stelle, außerhalb null', () => {
  const a = load(), S = [[0, 10], [100, 30], [100, 80], [0, 60]];   // nach rechts abfallende Oberkante
  assert.equal(a.czPolyTopAt(S, 0), 10); assert.equal(a.czPolyTopAt(S, 50), 20); assert.equal(a.czPolyTopAt(S, 100), 30); assert.equal(a.czPolyTopAt(S, 120), null);
});

test('Wasser: volle Pfütze ist nach ~5 s weg, auf der Schräge schneller; nasse Elemente trocknen', () => {
  const a = load(); assert.equal(a.CZ_WATER.dry, 5); assert.ok(a.CZ_WATER.slopeK > 0 && a.CZ_WATER.drainK > 0 && a.CZ_WATER.wetDry <= 8);
  const z = R('js/65-welt-zerstoerung.js');
  assert.match(z, /p\.vx \+= slope \* CZ_WATER\.flow \* dt/, 'fließt bergab'); assert.match(z, /C\.drops\.push\(\{ x: ex \+ edge \* 2/, 'läuft an der Kante ab');
  assert.doesNotMatch(z, /p\.vol - dt \/ 45/, 'alte 45-s-Pfützen sind weg'); assert.match(z, /const ty = czTopAt\(C, q\.el, d\.x\)/, 'Tropfen landen auf der echten (schrägen) Kante');
});

test('Eis: Kristalle in vielen Größen (3–24 px) und drei Formen, Raureif an Kanten, tauen ab', () => {
  const d = R('js/65-welt-zerstoerung-draw.js'), a = load();
  assert.match(d, /3 \+ 21 \* Math\.pow\(Math\.random\(\), 2\.2\)/); ['plate', 'flake', 'needle'].forEach(k => assert.match(d, new RegExp(`kind === '${k}'|'${k}'`)));
  assert.ok(a.CZ_ICE.melt > 0 && a.CZ_ICE.life[0] > a.CZ_ICE.melt);
  const act = R('js/65-welt-zerstoerung-actions.js'); assert.match(act, /czIceFrost\(C, T\.el\)/); assert.match(act, /czIceBurst\(C, T\.el/); assert.doesNotMatch(act, /F\.crystals\.push/);
});

test('Feuer: Zündpunkt, Ausbreitung, Glutnester mit Flackern, Lücken mit Glut, echte Oberkante', () => {
  const z = R('js/65-welt-zerstoerung.js'), d = R('js/65-welt-zerstoerung-draw.js');
  assert.match(z, /function czIgnite\(C, el, x\)/); assert.match(z, /hs: Array\.from\(\{ length: 2 \+ Math\.floor/);
  assert.match(d, /F\.L = Math\.max\(0, F\.L - grow/); assert.match(d, /const heat = u =>/); assert.match(d, /Glut in den Lücken/);
  assert.doesNotMatch(d, /n = Math\.min\(5, Math\.ceil\(R\.width \/ 40\)\) \+ 1/, 'alte gleichmäßige Flammenlinie ist weg');
});

test('Ranken: 3 s wachsen, 5 s stehen, 3 s welken – dann weg; Farbmischung für braune Blätter', () => {
  const a = load(); assert.deepEqual(JSON.parse(JSON.stringify(a.CZ_VINE)), { grow: 3000, stand: 5000, wilt: 3000 }); assert.equal(a.czVineEnd(), 11000);
  assert.equal(a.czMix('#000000', '#ffffff', .5), '#808080'); assert.equal(a.czMix('#2f9e44', '#7a5a2a', 0), '#2f9e44');
  assert.match(R('js/65-welt-zerstoerung.js'), /czVineStep\(C, dt, ts\)/);
});

test('Erkennung: Mehr-Kacheln, Regal und Leiste, jeder Knopf; Bedienelemente nie; Pixelmonster läuft auch darauf', () => {
  const a = load(); ['#view .mt', '#view .mhq-t', '#view .fsec', '#view .fhead', '#view button'].forEach(s => assert.ok(a.CZ_SEL.includes(s), s));
  assert.match(a.CZ_SKIP, /\.chk/); assert.match(a.CZ_SKIP, /input/);
  const w = R('js/65-welt-ausflug.js'); assert.match(w, /\['#view \.mt', 'sockel'\]/); assert.match(w, /const seen = new Set\(\); WALK_SPOTS\.forEach/);
});

test('Ebenen: Leiste hinter den Items, Container erst frei, wenn 70 % der sichtbaren Ziele darin beschädigt sind; Ziel-Fehler behoben', () => {
  const a = load(), t = R('js/65-welt-zerstoerung-targets.js'), dom = R('js/65-welt-zerstoerung-dom.js');
  assert.equal(a.CZ_LAYER.done, .7);
  assert.match(t, /const t = C\.nextTarget; C\.nextTarget = null; return t;/, 'gezieltes Ziel kommt wirklich an');
  assert.match(t, /\(el\.contains\(b\) && !czLayerDone\(C, el\)\)/); assert.match(dom, /\(el\.contains\(k\) && !czLayerDone\(C, el\)\)/);
  assert.match(R('js/65-welt-zerstoerung.js'), /if \(czBgMark\(C, ts\)\)/, 'hinterste Ebene: nur Ruß und Risse');
});
