'use strict';
/* v3.158: Display-Effekte im echten Spiel (99-pixel-lifefx.js) – passend zum Moment, mit Tagesbudget und Lebendigkeit-Regler. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`S.onboard = true; obSet(null); closeModal(); S.pet = newPet('welle'); S.pet.stage = 5; S.pet.born = now() - 3600e3; S.pet.lastTick = now(); S.pet.bsodDone = true;
    S.perfect = {}; S.hard = {}; S.ui.tab = 'pet'; renderView(); _lifeFx.t0 = Date.now() - 600000; _lifeFx.lastInput = 0;
    _popQ.length = 0; S.settings.morningCalm = false; _vrInput = 0; null`); // v3.189 Vorrang-Regel: wartende Start-Fenster und Morgenruhe (echte Uhr!) halten Effekte zurück
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const ids = (a, h) => J(a, `lifeFxCandidates(new Date(2026, 10, 28, ${h})).map(x => x[0])`);

test('Lebendigkeit: Standard „normal“, Regler ruhig/normal/wild', () => {
  const a = app();
  assert.equal(J(a, 'defaultState().settings.lifeFx'), 'normal');
  assert.equal(J(a, 'lifeFxLevel()'), 'normal');
  a.ev(`S.settings.lifeFx = 'ruhig'; null`); assert.equal(J(a, 'lifeFxReady()'), false, 'ruhig = keine Display-Effekte');
});

test('Passende Effekte je Moment, Katalog-ID → Handler', () => {
  const a = app();
  a.ev(`wxKind = () => 'thunder'; null`); assert.ok(ids(a, 12).includes('fx-gewitter'));
  a.ev(`wxKind = () => 'sun'; S.perfect[dkey()] = {}; null`); assert.ok(ids(a, 22).includes('aurora') && ids(a, 22).includes('starfall'));
  a.ev(`S.perfect = {}; S.pet.st.hunger = 10; null`); assert.ok(ids(a, 10).includes('fx-knabbern'));
  assert.equal(J(a, `lifeFxHandler('fx-knabbern')`), 'fx-bite');
  assert.equal(ids(a, 22).includes('wurm'), false, 'normal: kein Chaos');
  a.ev(`S.settings.lifeFx = 'wild'; null`); assert.ok(ids(a, 22).includes('wurm'), 'wild: Chaos möglich');
  a.ev(`S.lifeFxLog = {day: dkey(), n: 0, chaos: Date.now()}; null`); assert.equal(ids(a, 22).includes('wurm'), false, 'Chaos höchstens 1× pro Woche');
});

test('Start als Spiel-Effekt, danach Tagesbudget erschöpft', () => {
  const a = app();
  a.ev(`wxKind = () => 'thunder'; Math.random = () => 0; null`); // v3.160: Zufall fest – sonst wählt die Auslosung zwischen 14 und 21 Uhr (echte Uhr!) manchmal Zoomies statt Gewitter
  assert.equal(J(a, 'lifeFxReady()'), true);
  assert.equal(J(a, 'lifeFxCheck(true)'), 'fx-gewitter');
  assert.equal(J(a, '_pfx && _pfx.source'), 'game');
  a.ev(`pfxEnd('abort'); null`);
  assert.equal(J(a, 'lifeFxReady()'), false, '1 Effekt pro Tag');
  assert.deepEqual(a.jsErrors, []);
});
