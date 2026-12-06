'use strict';
/* v3.363 (Sammelauftrag D1/D2): Freunde einladen – höchstens zwei, bis abends, gehen beim Port nach Hause. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.guests = []; S.walk = null;
    S.friends = ['Mochi', 'Kiki', 'Bolt'].map((n, i) => ({id: 'f' + i, name: n, line: Object.keys(LINES)[i], stage: 3, col: '', met: '2026-11-01', visits: 1})); null`);
  return a;
}

test('D1: höchstens zwei Gäste, bis zum Abend, Nach-Hause-Knopf', async () => {
  const a = await app();
  assert.equal(J(a, `guestInvite('f0')`), true);
  assert.equal(J(a, `guestInvite('f0')`), false, 'nicht doppelt');
  assert.equal(J(a, `guestInvite('f1')`), true);
  assert.equal(J(a, `guestInvite('f2')`), false, 'höchstens zwei');
  assert.equal(J(a, `S.guests.every(g => new Date(g.until).getHours() === GUEST_EVENING && g.until > now())`), true);
  assert.equal(J(a, `new Date(guestUntil(new Date(2026, 11, 6, 20, 30).getTime())).getDate()`), 7, 'spät eingeladen → bis morgen Abend');
  a.ev(`guestSend('f0'); null`);
  assert.deepEqual(J(a, `S.guests.map(g => g.id)`), ['f1']);
  a.ev(`S.guests[0].until = now() - 1; null`);
  assert.equal(J(a, `guestList().length`), 0, 'nach dem Abend weg');
});

test('D1: nur drinnen – draußen keine Einladung, Port schickt Gäste heim', async () => {
  const a = await app();
  a.ev(`guestInvite('f0'); guestInvite('f1'); null`);
  assert.equal(J(a, `guestsLeave('port')`), 2);
  assert.equal(J(a, `S.guests.length`), 0);
  a.ev(`S.walk = {start: now(), dur: 6e5}; null`);
  assert.equal(J(a, `guestInvite('f2')`), false);
  assert.match(J(a, `guestBlock()`), /draußen/);
});

test('D1/D2: Freundebuch zeigt Einladen; gemeinsame Momente geben höchstens 5× Laune', async () => {
  const a = await app();
  a.ev(`friendsModal(); null`);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot [data-ginv]').length`), 3);
  a.ev(`document.querySelector('#modalRoot [data-ginv="f2"]').click(); null`);
  assert.equal(J(a, `!!document.querySelector('#modalRoot [data-gsend="f2"]')`), true);
  assert.equal(J(a, `Object.values(GUEST_MOMENTS).every(m => m.dur > 0 && m.dur <= 3) && !/\\p{Extended_Pictographic}/u.test(JSON.stringify(GUEST_MOMENTS))`), true);
  a.ev(`closeModal(); mode = 'normal'; S.pet.sleeping = false; S.pet.lightOff = false; S.pet.st.fun = 50; for (let i = 0; i < 8; i++) { anim = null; _gs.cur = null; _gs.next = 1; guestMomentTick(performance.now(), 1); } null`);
  assert.equal(J(a, `S.pet.st.fun`), 60);
  assert.equal(J(a, `S.guestFun.n`), 5);
});

test('D1: Migration 13 legt guests an', async () => {
  const a = await app();
  assert.equal(J(a, `SCHEMA_V`), 13);
  a.ev(`window._t = {pet: null}; runMigrations(_t, 12); null`);
  assert.deepEqual(J(a, `[_t.guests, _t.guestFun]`), [[], { d: '', n: 0 }]);
});

test('v3.365: Zufallsbesuch höchstens einmal alle 2–3 Tage, läuft herein und hinaus, alte Arten werden ersetzt', async () => {
  const a = await app();
  a.ev(`S.visitLast = ''; S.visitDay = dkey(); S.visitN = 0; null`);
  assert.equal(J(a, `visitAllowed()`), true);
  a.ev(`S.visitN = 1; null`); assert.equal(J(a, `visitAllowed()`), false, 'heute schon einer');
  a.ev(`S.visitN = 0; S.visitLast = kAdd(dkey(), -1); null`); assert.equal(J(a, `visitAllowed()`), false, 'gestern war einer');
  a.ev(`S.visitLast = kAdd(dkey(), -3); null`); assert.equal(J(a, `visitAllowed()`), true);
  a.ev(`S.visitor = {name: 'Pipo', line: 'robo', stage: 3, col: '', t0: now(), until: now() + 6e4}; null`);
  assert.ok(J(a, `visitorX(S.visitor)`) < 13, 'kommt von links herein');
  a.ev(`S.visitor.t0 = now() - 5000; null`); assert.equal(J(a, `visitorX(S.visitor)`), 13);
  a.ev(`S.visitor.until = now() + 400; null`); assert.ok(J(a, `visitorX(S.visitor)`) < 13, 'läuft wieder hinaus');
  assert.equal(J(a, `guestLine('blub')`), 'glut'); assert.equal(J(a, `guestLine('robo')`), 'robo');
});
