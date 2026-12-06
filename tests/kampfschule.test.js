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
