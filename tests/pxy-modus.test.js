'use strict';
/* v3.336 (Story S5a): PXY-Modus (67-pxy-modus.js) – ab Update 3, eigenes Aussehen, Pixelmon wird im Modus nicht krank und verliert nichts. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app(ver = 3) {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true;
    S.saga.chapter = ${ver}; S.saga.trojan = true; S.saga.port = true; S.fw = S.fw || {}; S.fw.ver = ${ver}; S.ui.tab = 'pet'; renderNav(); renderView(); null`);
  return a;
}

test('Erst ab Update 3; Ein/Aus setzt body.pxymode, Leiste statt Pflege-Knöpfen, Logbuch nur beim ersten Mal', async () => {
  const b = await app(2);
  assert.equal(b.ev(`pxyModeSet(true)`), false, 'vor Update 3 gesperrt');
  assert.equal(b.ev(`document.body.classList.contains('pxymode')`), false);

  const a = await app(3);
  assert.equal(a.ev(`!!document.querySelector('#view .pxybar')`), false);
  a.ev(`pxyModeSet(true); null`);
  assert.equal(a.ev(`document.body.classList.contains('pxymode')`), true);
  assert.equal(a.ev(`!!document.querySelector('#view .pxybar [data-act="pxyend"]')`), true, 'Ausgang sichtbar');
  assert.equal(a.ev(`!!document.querySelector('#view [data-act="feed"]')`), false, 'keine Pflege-Knöpfe im Modus');
  assert.equal(a.ev(`updFnList().find(x => x[0] === 'pxy')[1]`), 'Spiele');
  a.ev(`document.querySelector('#view .pxybar [data-act="pxyend"]').click(); null`);
  assert.equal(a.ev(`!!S.saga.pxyMode`), false, 'Knopf beendet den Modus');
  assert.equal(a.ev(`document.body.classList.contains('pxymode')`), false);
  assert.equal(a.ev(`!!document.querySelector('#view [data-act="feed"]')`), true, 'Pflege-Knöpfe zurück');
  a.ev(`pxyModeSet(true); pxyModeSet(false); null`);
  const keys = J(a, `S.saga.log.map(e => e.k)`);
  assert.equal(keys.filter(k => k === 'pxy_on').length, 1); assert.equal(keys.filter(k => k === 'pxy_off').length, 1);
});

test('Schutz: im Modus sinken Bedürfnisse weiter, aber nicht krank, keine Gesundheit weg, kein Fehler, kein Tod', async () => {
  const a = await app(3);
  a.ev(`pxyModeSet(true); const p = S.pet; p.st.hunger = 5; p.st.fun = 5; p.st.hygiene = 3; p.st.health = 30; p.sick = false;
    p.poops = [{x:1,y:1},{x:2,y:2},{x:3,y:3}]; p.care = 0; p.lightOff = false; S.saga.flags.pxySince = now() - 3 * 864e5; p.lastTick = now() - 3 * 864e5;
    simulate(); null`);
  const p = J(a, `({ sick: S.pet.sick, dead: !!S.pet.dead, health: S.pet.st.health, care: S.pet.care, hunger: S.pet.st.hunger })`);
  assert.equal(p.sick, false); assert.equal(p.dead, false); assert.equal(p.care, 0);
  assert.ok(p.health >= 30, 'Gesundheit sinkt nicht: ' + p.health);
  assert.ok(p.hunger <= 5, 'Hunger sinkt weiter');

  // ohne Modus läuft die normale Regel (Gegenprobe)
  a.ev(`pxyModeSet(false); const q = S.pet; q.st.hunger = 5; q.st.fun = 5; q.st.health = 30; q.care = 0; q.lastTick = now() - 3 * 864e5; simulate(); null`);
  const q = J(a, `({ dead: !!S.pet.dead, health: S.pet.st.health, care: S.pet.care })`);
  assert.ok(q.dead || q.health < 30 || q.care > 0, 'ohne Modus wirkt Vernachlässigung');
});

test('Zeit vor dem Einschalten zählt normal (pxySince), Speicherstand überlebt Neustart', async () => {
  const a = await app(3);
  a.ev(`pxyModeSet(true); null`);
  const since = J(a, 'S.saga.flags.pxySince');
  assert.equal(a.ev(`pxySafeAt(${since} - 1000)`), false); assert.equal(a.ev(`pxySafeAt(${since} + 1000)`), true);
  a.ev(`saveNow(); null`); assert.equal(J(a, `JSON.parse(localStorage.getItem(KEY)).saga.pxyMode`), true);
});
