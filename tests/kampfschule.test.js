'use strict';
/* v3.354 (Sammelauftrag Welle 5, A1/A4): Kampfschule vorne, Alltag mit neuen Momenten für Erwachsene. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.ui.tab = 'pet'; renderNav(); renderView(); null`);
  return a;
}

test('A4: Erziehen öffnet mit der Kampfschule als erstem Reiter', async () => {
  const a = await app();
  a.ev(`S.ui.discTab = 'manners'; discModal(); null`);
  assert.deepEqual(J(a, `[...document.querySelectorAll('#modalRoot [data-dtab]')].map(b => [b.dataset.dtab, b.textContent, b.classList.contains('on')])`),
    [['tricks', 'Kampfschule', true], ['manners', 'Alltag', false]]);
  assert.equal(J(a, `document.getElementById('modalRoot').textContent.includes('Trick-Schule')`), false);
  a.ev(`closeModal(); S.pet.manners.live = MANNERS[0].id; discModal(); null`);
  assert.equal(J(a, `document.querySelector('#modalRoot [data-dtab].on').dataset.dtab`), 'manners', 'wartender Moment hat Vorrang');
});

test('A1: 24 neue Alltag-Momente, alte Liste ist weg, alter wartender Moment wird verworfen', async () => {
  const a = await app();
  assert.equal(J(a, `MANNERS.length`), 24);
  assert.equal(J(a, `MANNERS.some(m => ['klo', 'teilen', 'zaehne', 'gemuese'].includes(m.id))`), false);
  assert.equal(J(a, `MANNERS.every(m => m.o.includes(m.a) && SPR[m.spr] && m.t.includes('{n}') && !/\\p{Extended_Pictographic}/u.test(m.t + m.why))`), true);
  a.ev(`S.pet.manners = {day: dkey(), done: [], ok: 0, total: 0, live: 'klo'}; mannersToday(S.pet); null`);
  assert.equal(J(a, `S.pet.manners.live`), null);
  assert.equal(J(a, `[...MN_GOOD].every(id => MANNERS.find(m => m.id === id).a === 'lob')`), true);
});

test('A3: 22 Attacken in 9 Kategorien, jede mit mindestens zwei, alle draußen vorhanden', async () => {
  const a = await app();
  assert.equal(J(a, `ATK_CATS.length`), 9);
  assert.equal(J(a, `ATK_CATS.reduce((n, c) => n + c.L.length, 0)`), 22);
  assert.equal(J(a, `ATK_CATS.every(c => c.L.length >= 2)`), true);
  assert.deepEqual(J(a, `ATK_CATS.flatMap(c => c.L).filter(id => !CZ_DO[id] || !CZ_ACTS.includes(id) || !ATK_NAMES[id])`), []);
  assert.deepEqual(J(a, `CZ_ACTS.filter(id => !atkIsLearnable(id)).sort()`), ['bilder', 'buchstaben', 'farbe', 'funken', 'kratzer', 'kritzel', 'pixelstaub', 'sanft', 'schraube']);
});

test('A3: draußen nur gelernte Attacken mit offenem Port, freie immer', async () => {
  const a = await app();
  a.ev(`atkState(S.pet); S.saga = Object.assign(sagaState(), {port: true}); null`);
  assert.equal(J(a, `atkOutOk('kritzel')`), true);
  assert.equal(J(a, `atkOutOk('feuer')`), false, 'nicht gelernt');
  a.ev(`S.pet.atk.feuer.lv = 1; null`);
  assert.equal(J(a, `atkOutOk('feuer')`), true);
  a.ev(`S.saga.port = false; S.stats.walks = 0; null`);
  assert.equal(J(a, `atkOutOk('feuer')`), false, 'Port zu');
  a.ev(`S.saga.port = true; S.settings.chaos = true; null`);
  assert.deepEqual(J(a, `btEntries('kampf').map(e => e.id).filter(id => atkIsLearnable(id))`), ['feuer']);
});

test('A2: Merkspiel – Code wächst mit der Stufe, Stufe 3 mit D, Tageslimit, Stufenaufstieg', async () => {
  const a = await app();
  assert.deepEqual(J(a, `[1, 2, 3].map(l => atkCode('feuer', l).length)`), [4, 5, 6]);
  assert.equal(J(a, `atkCode('feuer', 3).includes('D') && !atkCode('feuer', 1).includes('D')`), true);
  assert.equal(J(a, `JSON.stringify(atkCode('blitz', 2)) === JSON.stringify(atkCode('blitz', 2))`), true);
  assert.equal(J(a, `atkOpen(S.pet, 'flammenwand')`), false, 'erst Feuerball lernen');
  a.ev(`closeModal(); S.pet.st.energy = 100; S.pet.sleeping = false; S.pet.lightOff = false; discModal(); null`);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot [data-kcat]').length`), 9);
  a.ev(`document.querySelector('#modalRoot [data-kcat="feuer"]').click(); null`);
  assert.deepEqual(J(a, `[...document.querySelectorAll('#modalRoot [data-ka]')].map(b => [b.dataset.ka, b.disabled])`), [['feuer', false], ['flammenwand', true]]);
  for (let r = 0; r < 3; r++) {
    a.ev(`_ks = null; ksPick('feuer'); _kk.code.slice().forEach(k => { _ks = null; ksKey(k); }); null`);
    await sleep(1800);
  }
  assert.deepEqual(J(a, `S.pet.atk.feuer`), {lv: 1, pr: 0});
  assert.equal(J(a, `atkOpen(S.pet, 'flammenwand')`), true);
  assert.equal(J(a, `atkDayN(S.pet, 'feuer')`), 3);
  a.ev(`ksPick('feuer'); null`);
  assert.equal(J(a, `_kk`), null, 'Tageslimit erreicht');
  a.ev(`S.pet.atkDay.n = {}; ksPick('feuer'); null`);
  assert.equal(J(a, `document.querySelectorAll('#tkkeys [data-tk]').length`), 3);
  a.ev(`S.pet.atk.feuer.lv = 2; ksPick('feuer'); null`);
  assert.equal(J(a, `document.querySelectorAll('#tkkeys [data-tk]').length`), 4, 'Stufe 3 mit D');
  assert.equal(J(a, `document.getElementById('modalRoot').textContent.toLowerCase().includes('draußen')`), false);
});

test('Migration 12: alte Stände bekommen Attacken, Arena-Set und Ausdauer', async () => {
  const a = await app();
  assert.ok(J(a, 'SCHEMA_V') >= 12);
  const st = J(a, `(() => { const st = {pet: {line: 'glut', st: {}}}; MIGRATIONS.find(m => m.v === 12).run(st); return st; })()`);
  assert.deepEqual(st.pet.atk, {}); assert.equal(st.pet.rkSet, null); assert.deepEqual(st.stamina, {v: 0, day: '', done: [], last: ''});
});
