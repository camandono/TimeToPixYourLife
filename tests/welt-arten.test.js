'use strict';
/* v3.269 Außen-Arten (friedlich · Zerstörung) – ohne jsdom: Zuordnung, Schalter und Verdrahtung. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');

function load(settings) {
  const ctx = { S: { settings: settings || {} } }; vm.createContext(ctx);
  vm.runInContext(R('js/65-welt-arten.js') + ';this.api = { WALK_KINDS, WALK_KIND, walkKindOf, walkKindOn, walkActAllowed };', ctx);
  return ctx;
}

test('Zuordnung: Beschäftigungen friedlich, Chaos/Bazooka/Laser/Knabbern Zerstörung, Gesten und Laufen immer erlaubt', () => {
  const { walkKindOf } = load().api;
  ['butterfly', 'coffee', 'dance', 'nap', 'scene', 'golf', 'putzen', 'zettel', 'muenzen', 'muenzwurf', 'hausmeister', 'questpin', 'klopfen', 'trampolin'].forEach(n => assert.equal(walkKindOf(n), 'friedlich', n));
  ['chaos', 'chaosmini', 'bazooka', 'zap', 'nibble', 'cz_messer', 'cz_blackhole'].forEach(n => assert.equal(walkKindOf(n), 'zerstoerung', n));
  ['walk', 'hop2', 'look', 'wave', 'sit', 'yawn', 'hop', 'stretch', 'scratch', 'whistle', 'edge', 'gaze', 'count', 'read', 'hide', 'cheer', 'hold', 'spielzeug', 'gibtsnicht'].forEach(n => assert.equal(walkKindOf(n), 'basis', n));
  assert.equal(walkKindOf(null), 'basis'); assert.equal(walkKindOf(undefined), 'basis');
});

test('keine Animation steht in zwei Arten, jede eingetragene gibt es im Code', () => {
  const { WALK_KIND } = load().api, all = [].concat(...Object.values(WALK_KIND));
  assert.equal(new Set(all).size, all.length, 'doppelt eingetragen');
  const code = ['js/65-welt-ausflug.js', 'js/65-welt-extras.js', 'js/65-welt-knabbern.js'].map(R).concat(require('./helpers/zerstoerung-src').czSource()).join('\n');
  all.forEach(n => assert.ok(new RegExp('\\b' + n + '\\b').test(code), n + ' kommt im Außen-Code nicht vor'));
});

test('Schalter: Standard alles an; walkPeace aus = nur friedlich weg; chaos aus = nur Zerstörung weg; beide aus = nur Basis', () => {
  let c = load(); assert.ok(c.api.walkActAllowed('dance') && c.api.walkActAllowed('nibble') && c.api.walkActAllowed('walk'));
  c = load({ walkPeace: false }); assert.equal(c.api.walkActAllowed('dance'), false); assert.equal(c.api.walkActAllowed('golf'), false); assert.ok(c.api.walkActAllowed('bazooka')); assert.ok(c.api.walkActAllowed('walk'));
  c = load({ chaos: false }); assert.equal(c.api.walkActAllowed('bazooka'), false); assert.equal(c.api.walkActAllowed('cz_feuer'), false); assert.equal(c.api.walkActAllowed('nibble'), false); assert.ok(c.api.walkActAllowed('dance')); assert.ok(c.api.walkActAllowed('look'));
  c = load({ walkPeace: false, chaos: false }); assert.equal(c.api.walkActAllowed('dance'), false); assert.equal(c.api.walkActAllowed('zap'), false); assert.ok(c.api.walkActAllowed('walk')); assert.ok(c.api.walkActAllowed('hop2'));
  c = load({ walkPeace: true, chaos: true }); assert.ok(c.api.walkActAllowed('dance') && c.api.walkActAllowed('chaosmini'));
});

test('Verdrahtung: Auswahl, Start ohne force, Zufalls-Auslöser, Einstellungen', () => {
  assert.match(R('js/65-welt-ausflug.js'), /if \(!A\.w \|\| n === o\.lastAct && n !== 'walk'\) return; if \(!walkActAllowed\(n\)\) return;/);
  assert.match(R('js/65-welt-extras.js'), /if \(!force && !walkActAllowed\(n\)\) return false;/);
  assert.match(R('js/67-zufall-takt.js'), /WALK_EXTRA\[n\]\.w > 0 && walkActAllowed\(n\)/);
  const S = R('js/84-view-settings.js');
  assert.match(S, /tog\('walkPeace', s\.walkPeace !== false, 'Friedliche Animationen draußen'/);
  assert.match(S, /tog\('chaos', s\.chaos !== false, 'Zerstörung draußen'/);
  assert.match(S, /else if \(k === 'walkPeace'\) \{ s\.walkPeace = s\.walkPeace === false; \}/);
  assert.match(S, /else if \(k === 'chaos'\) \{ s\.chaos = s\.chaos === false; \}/);
});
