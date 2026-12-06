'use strict';
/* v3.360 (Sammelauftrag C1/C2): Shop-Wurf und Spielzeug als Ziel draußen – nichts geht verloren. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() { const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30); a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); null`); return a; }

test('C1/C2: beide Aktionen sind registriert, klein und ohne Emoji', async () => {
  const a = await app();
  assert.equal(J(a, `['shopwurf','spielzeugkick'].every(id => CZ_ACTS.includes(id) && CZ_DO[id] && CZ_SIZE.small.includes(id) && atkOutOk(id))`), true);
  assert.equal(J(a, `/\\p{Extended_Pictographic}/u.test(JSON.stringify([CZ_NAMES.shopwurf, CZ_NAMES.spielzeugkick]))`), false);
  assert.equal(J(a, `czShopCards().length`), 0, 'außerhalb des Shops keine Ziele');
});

test('C1: aus dem Shop geworfenes Spielzeug ist nur vorübergehend, echtes bleibt', async () => {
  const a = await app();
  a.ev(`S.outToys = [{id:'ball', t: now(), fx:.5, fy:.5}, {id:'kreisel', t: now(), fx:.4, fy:.5, tmp:1}]; null`);
  assert.deepEqual(J(a, `outToys().map(t => t.id)`), ['ball'], 'ohne Ausflug verschwindet das Shop-Spielzeug');
  a.ev(`window._wk0 = _wk; _wk = {phase: 'out', o: {}}; S.walk = {start: now(), dur: 9e9}; S.ui.tab = 'shop'; S.outToys.push({id:'kreisel', t: now(), fx:.4, fy:.5, tmp:1}); null`);
  assert.deepEqual(J(a, `outToys().map(t => t.id)`), ['ball', 'kreisel'], 'draußen + Shop-Reiter bleibt es liegen');
  a.ev(`S.ui.tab = 'pet'; czShopToySweep(); _wk = null; S.walk = null; null`);
  assert.deepEqual(J(a, `outToys().map(t => t.id)`), ['ball'], 'Reiter verlassen räumt es weg, der Ball bleibt');
});

test('C2: zertrümmertes Spielzeug kommt heil zurück und bleibt im Spielstand', async () => {
  const a = await app();
  a.ev(`S.outToys = [{id:'ball', t: now(), fx:.5, fy:.5}]; window._q = otMake({id:'ball'}, 100, 300); czToyBreak({pieces:[], parts:[], recs:new Set()}, _q); null`);
  assert.equal(J(a, `_q.brk > performance.now() && _q.brk - performance.now() <= CZ_TOY_BACK`), true);
  assert.equal(J(a, `_q.realT0 === _q.brk`), true, 'Funkeln beim Wiederkommen');
  assert.deepEqual(J(a, `outToys().map(t => t.id)`), ['ball']);
  assert.equal(J(a, `S.stats.toySmash`), 1);
});
