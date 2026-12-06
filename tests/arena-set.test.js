'use strict';
/* v3.355 (Sammelauftrag A5–A7): Attacken-Set (4 Plätze + Rempler), gelernte Attacken in der Arena, Kampfwerte, große Anzeige. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const click = (a, sel) => a.w.document.querySelector(sel).dispatchEvent(new a.w.MouseEvent('click', { bubbles: true }));
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.trip = null; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.dead = false;
    S.foes = [{id: 'f1', name: 'Trägheit', look: 'blob', cat: 'fit', hp: 100, maxHp: 100}]; S.ui.tab = 'arena'; renderView(); null`);
  return a;
}

test('A5: gelernte Attacken sind wählbar, Stärke nach Stufe, Rasse nur bis zur eigenen Stufe', async () => {
  const a = await app();
  assert.deepEqual(J(a, `rkAvailMoves(S.pet).map(m => m.id)`), ['glut_funken', 'glut_kralle', 'glut_glutatem', 'glut_waerme']);
  a.ev(`atkState(S.pet); S.pet.atk.blitz = {lv: 2, pr: 0}; S.pet.atk.wohlfuehl = {lv: 3, pr: 0}; null`);
  const L = J(a, `atkArenaMoves(S.pet).map(m => [m.id, m.type, m.pow, m.cd])`);
  assert.deepEqual(L, [['atk_wohlfuehl', 'heal', 28, 5], ['atk_blitz', 'dmg', 17, 2]]);
  assert.equal(J(a, `rkAvailMoves(S.pet).length`), 6);
});

test('A6: Set mit 4 Plätzen, Standard-Set, Tausch, Rempler immer dabei', async () => {
  const a = await app();
  assert.equal(J(a, `rkSetIds(S.pet).length`), 4);
  assert.equal(J(a, `rkPetMoves(S.pet)[0].id`), 'rempler');
  a.ev(`atkState(S.pet); S.pet.atk.blitz = {lv: 1, pr: 0}; null`);
  click(a, '.ringwrap');
  assert.equal(J(a, `document.querySelectorAll('#akov .akslot').length`), 4);
  assert.equal(J(a, `document.querySelectorAll('#akov .akstats span').length`), 4, 'Kampfwerte');
  click(a, '#akov [data-slot="2"]'); click(a, '#akov [data-mv="atk_blitz"]');
  assert.equal(J(a, `S.pet.rkSet[2]`), 'atk_blitz');
  assert.equal(J(a, `rkPetMoves(S.pet).map(m => m.id).includes('atk_blitz')`), true);
  const before = J(a, `S.pet.rkSet.slice()`);
  click(a, '#akov [data-slot="0"]'); click(a, '#akov [data-mv="atk_blitz"]');
  assert.equal(J(a, `S.pet.rkSet[0]`), 'atk_blitz', 'Tausch statt doppelt');
  assert.equal(J(a, `S.pet.rkSet.filter(id => id === 'atk_blitz').length`), 1);
  assert.equal(J(a, `S.pet.rkSet[2]`), before[0]);
  a.ev(`S.pet.atk.blitz.lv = 0; null`);
  assert.equal(J(a, `rkSetIds(S.pet).includes('atk_blitz')`), false, 'nicht mehr verfügbare Attacke fällt raus');
});

test('A7: Kampf – weiter auseinander, doppelte Größe, große Anzeige mit Name, Stufe und Leben', async () => {
  const a = await app();
  click(a, '.ringwrap'); click(a, '#akgo');
  assert.ok(J(a, `_ak.bx - _ak.px`) >= 140);
  assert.equal(J(a, `AK_K`), 2);
  a.ev(`akHud(_ak); null`);
  assert.deepEqual(J(a, `[...document.querySelectorAll('#akhud .akhc b')].map(b => b.textContent)`), [J(a, `S.pet.name || 'Pixelmon'`), 'Trägheit']);
  assert.match(J(a, `document.querySelector('#akhud .akhc.pet em').textContent`), /^\d+\/\d+$/);
});

test('Andi: Trainingspuppe – immer wählbar, greift nie an, fällt nie, keine Belohnung, jederzeit zurück', async () => {
  const a = await app();
  click(a, '.ringwrap');
  assert.ok(a.w.document.querySelector('#akov .aktile[data-ak="dummy"]'), 'Puppe in der Auswahl');
  click(a, '#akov .aktile[data-ak="dummy"]'); click(a, '#akgo');
  assert.equal(J(a, `_ak.foe.dummy`), true);
  assert.equal(J(a, `rkIsBoss(_ak.foe)`), false);
  a.ev(`_ak.btl.ph = 'menu'; rkChoose(_ak, {who: 'pet', mv: RK_MOVES._all[0]}); null`);
  assert.equal(J(a, `_ak.btl.queue.some(q => q.who === 'boss')`), false, 'kein Gegenzug');
  const coins = J(a, `S.coins`);
  a.ev(`_ak.btl.queue = []; _ak.turn = null; _ak.btl.gap = 0; _ak.btl.hp.boss = 10; rkAdvance(_ak, performance.now() + 99999); null`);
  assert.equal(J(a, `_ak.btl.hp.boss`), J(a, `_ak.btl.max.boss`), 'neu gestopft');
  assert.notEqual(J(a, `_ak.btl.ph`), 'over');
  assert.equal(J(a, `S.coins`), coins);
  a.ev(`_ak.btl.ph = 'menu'; _ak.btl.menu = 'main'; rkRender(_ak); null`);
  assert.ok(J(a, `[...document.querySelectorAll('.rkb')].some(b => b.textContent.includes('ZURÜCK ZUR AUSWAHL'))`));
});
