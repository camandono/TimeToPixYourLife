'use strict';
/* v3.362 (Sammelauftrag I2): Schild statt Sanduhr, einmal tippen fragt, doppelt tippen holt sofort zurück. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() { const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30); a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); null`); return a; }

test('I2: Schild steht mittig im Display', async () => {
  const a = await app();
  const b = J(a, `WALK_BTN`);
  assert.equal(b.x + Math.floor(b.w / 2), 40, 'Mitte des 80er-Displays');
  assert.ok(b.w >= 11 && b.h >= 14);
});

test('I2: einmal tippen fragt nach, doppelt tippen holt sofort zurück', async () => {
  const a = await app();
  a.ev(`S.walk = {start: now(), dur: 6e5}; _wk = {phase: 'out', t0: performance.now(), o: {st: 'walk'}}; window._closed = 0; window._wc = walkClose; null`);
  assert.equal(J(a, `walkRecallTap()`), 'wait');
  await sleep(450);
  assert.equal(J(a, `!!document.getElementById('wkback') && document.querySelector('#modalRoot h2').textContent.startsWith('Zurückholen')`), true);
  a.ev(`document.getElementById('wkstay').click(); null`);
  assert.equal(J(a, `!!S.walk`), true, 'Draußen lassen ändert nichts');
  assert.equal(J(a, `walkRecallTap()`), 'wait');
  assert.equal(J(a, `walkRecallTap()`), 'now');
  await sleep(450);
  assert.equal(J(a, `!!document.getElementById('wkback')`), false, 'nach Doppeltipp keine Frage');
  assert.equal(J(a, `_wk && _wk.phase`), 'back', 'Heimweg läuft');
});

test('v3.364: PXY-Wechsel nur mit Pixelmon im Gerät, Animation aus dem echten Pixelmon', async () => {
  const a = await app();
  a.ev(`S.pet.x = 22; null`);
  const px = J(a, `pxyPetPixels()`);
  assert.equal(px.W, 80); assert.equal(px.H, 64);
  assert.ok(px.L.length > 10);
  a.ev(`pxyPetHoldSet(true); null`); assert.equal(J(a, `pxyPetHidden()`), true); a.ev(`pxyPetHoldSet(false); null`);
  a.ev(`S.walk = {start: now(), dur: 6e5}; _wk = {phase: 'out', t0: performance.now(), o: {st: 'walk'}}; null`);
  assert.equal(J(a, `pxyNeedHome(() => {})`), true, 'draußen → erst heimholen');
  assert.equal(J(a, `_wk.phase`), 'back', 'Port holt es zurück');
  assert.equal(J(a, `pxySwitching()`), true);
  a.ev(`clearInterval(_pxyWait); _pxyWait = null; S.walk = null; _wk = null; null`);
  assert.equal(J(a, `pxyNeedHome(() => {})`), false, 'drinnen → sofort');
});

test('v3.364: Dojo-Symbol ist der Kampfanzug (Knopf, Bedürfnis-Blase, PXY)', async () => {
  const a = await app();
  assert.equal(J(a, `!!SPR.gi && SPR.gi.every(r => r.length === SPR.gi[0].length)`), true);
  assert.equal(J(a, `NEED_ICON.disc[0]`), 'gi');
  assert.equal(J(a, `!!PXI.gi`), true);
});
