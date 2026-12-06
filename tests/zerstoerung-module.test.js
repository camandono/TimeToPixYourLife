'use strict';
/* v3.274 Zerstörung modular: Alle Module zusammen laden (wie der Build), nichts darf fehlen, was andere Dateien aufrufen,
   jede Aktion ist vollständig, Material-Reaktionen sind verdrahtet. Hintergrund: Beim ersten Modularisieren (v3.273) gingen
   czDraw und alle Zeichen-Helfer verloren – die Aufrufer prüfen nur typeof, also war die Zerstörung unsichtbar, ohne dass ein Test fiel. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { czFiles, czSource } = require('./helpers/zerstoerung-src');
const JS = path.join(__dirname, '..', 'src', 'js');

function load() {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], Math, Object, Array, JSON, Map, Set, performance: { now: () => 0 }, clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    pick: a => a[0], logErr() {}, S: { settings: {}, stats: {} }, WALK_EXTRA: {}, WALK_ACTS: {}, WALK_DEV_NAMES: {}, walkQuiet: () => false };
  vm.createContext(ctx);
  const names = ['CZ_CFG', 'CZ_ACTS', 'CZ_NAMES', 'CZ_DO', 'CZ_MAT', 'CZ_MAT_ACT', 'czMatCfg', 'CZ_MTL',
    'czDraw', 'czPetFilter', 'czTick', 'czAbort', 'czRestore', 'czHold', 'czPose', 'czUpdate', 'czStart', 'czForm', 'czR',
    'czKnife', 'czOrb', 'czBeam', 'czBolt', 'czFlame', 'czBucket', 'czSlice', 'czShatter', 'czMatOnCut', 'czIgnite', 'czBoom', 'czCut', 'czCutV',
    'czDepthDraw', 'czGlassDraw', 'czQuakeUpdate', 'czWorld', 'czPiecePhys'];
  vm.runInContext(czSource() + ';this.api={' + names.join(',') + '};', ctx);
  return ctx;
}

test('Module: Ladereihenfolge wie im Build, Orchestrator zuletzt, keine Altdatei', () => {
  const f = czFiles();
  assert.deepEqual(f, ['65-welt-zerstoerung-actions.js', '65-welt-zerstoerung-config.js', '65-welt-zerstoerung-dom.js', '65-welt-zerstoerung-draw.js',
    '65-welt-zerstoerung-geometry.js', '65-welt-zerstoerung-lernen.js', '65-welt-zerstoerung-parts.js', '65-welt-zerstoerung-physik.js', '65-welt-zerstoerung-spielzeug.js', '65-welt-zerstoerung-targets.js', '65-welt-zerstoerung.js']);
  assert.ok(!fs.existsSync(path.join(JS, '65-welt-zerstoerung-schaden.js')));
});

test('Alles, was andere Dateien aufrufen, ist definiert (Zeichnen, Takt, Filter, Werkzeuge)', () => {
  const { api } = load();
  const outside = fs.readdirSync(JS).filter(f => f.endsWith('.js') && !/^65-welt-zerstoerung/.test(f)).map(f => fs.readFileSync(path.join(JS, f), 'utf8')).join('\n');
  const used = [...new Set(outside.match(/\b(cz[A-Z][A-Za-z]*|CZ_[A-Z_]+)\b(?=\s*[(.[])/g) || [])];
  const src = czSource();
  used.forEach(n => assert.match(src, new RegExp('(function|const|let) ' + n + '\\b'), n + ' wird außerhalb benutzt, fehlt aber in den Zerstörungs-Modulen'));
  ['czDraw', 'czPetFilter', 'czTick', 'czKnife', 'czBeam', 'czQuakeUpdate', 'czWorld'].forEach(n => assert.equal(typeof api[n], 'function', n));
});

test('Jede Aktion aus CZ_ACTS hat Name und { dur, start, step } – keine Sofort-Hüllen ohne Animation', () => {
  const { api } = load();
  assert.equal(api.CZ_ACTS.length, 33); // v3.355: +4 Lern-Attacken; v3.360: +shopwurf, +spielzeugkick (C1/C2)
  api.CZ_ACTS.forEach(id => {
    const A = api.CZ_DO[id]; assert.ok(A, id); assert.ok(api.CZ_NAMES[id], id);
    assert.equal(typeof A.start, 'function', id); assert.equal(typeof A.step, 'function', id);
    assert.ok(A.dur >= 2, id + ': Dauer ' + A.dur + ' s – Aktionen laufen sichtbar ab');
  });
});

test('Material-Reaktionen: gleiche Schlüssel wie die Physik, Aktions-Werte überschreiben, Unbekanntes = Kunststoff', () => {
  const { api } = load();
  assert.deepEqual(Object.keys(api.CZ_MAT).sort(), Object.keys(api.CZ_MTL).sort());
  Object.values(api.CZ_MAT).forEach(m => ['shatterK', 'crack', 'spark', 'fray', 'fireHp'].forEach(k => assert.equal(typeof m[k], 'number', k)));
  assert.ok(api.czMatCfg('glass').shatterK > api.czMatCfg('plastic').shatterK);
  assert.ok(api.czMatCfg('metal').shatterK < 1 && api.czMatCfg('metal').spark > 0);
  assert.ok(api.czMatCfg('card').fireHp > api.czMatCfg('metal').fireHp);
  assert.equal(api.czMatCfg('metal', 'laser').spark, 12); assert.equal(api.czMatCfg('metal', 'messer').spark, api.CZ_MAT.metal.spark);
  assert.equal(api.czMatCfg('holz').mat, 'plastic'); assert.equal(api.czMatCfg(null).mat, 'plastic');
  Object.keys(api.CZ_MAT_ACT).forEach(a => assert.ok(api.CZ_ACTS.includes(a), a));
  assert.equal(api.CZ_MAT.glass.crack > 0 && api.CZ_MAT.plastic.crack, 0);
});

test('Verdrahtung: Schnitt, Zertrümmern und Feuer fragen das Material; die Aktion ist bekannt', () => {
  const s = czSource();
  assert.match(s, /C\.pieces\.push\(p\); czMatOnCut\(C, T, F, off, cut, src\); return p;/);
  assert.match(s, /n = Math\.max\(1, Math\.round\(n \* czMatCfg\(.*\)\.shatterK\)\)|const mat = czMatCfg\(T\.kind === 'src' \? T\.el : T\.ref\.src, actId\);/);
  assert.match(s, /hp: czMatCfg\(el, C\.actId\)\.fireHp/);
  assert.match(s, /let A = CZ_DO\[id\]; C\.actId = id;/);
  assert.match(s, /C\._crack = crack0; return made;/, 'Zertrümmern setzt die Glas-Sprung-Sperre zurück');
});
