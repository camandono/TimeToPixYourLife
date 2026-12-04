'use strict';
/* v3.166: Rucksack – nach dem Benutzen eines Teils bleibt man im Rucksack (statt hinausgeworfen zu werden). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.xp = 500; S.pet.lastTick = now(); S.pet.sick = false; S.pet.st.hunger = 20;
    S.inv.medizin = 2; S.inv.keks = 3; save = () => {}; renderView = () => {}; null`);
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const title = a => J(a, `(document.querySelector('#modalRoot h2 span') || {}).textContent || null`);

test('Futter aus dem Rucksack: Fenster bleibt offen und zeigt wieder den Rucksack', () => {
  const a = app();
  a.ev(`invModal(); document.querySelector('[data-ii="keks"]').click(); null`);
  assert.equal(title(a), 'Keks');
  assert.equal(J(a, `!!document.getElementById('modback')`), true);
  a.ev(`document.getElementById('use').click(); null`);
  assert.equal(title(a), 'Rucksack');
  assert.equal(J(a, `S.inv.keks`), 2);
});

test('Medizin aus dem Rucksack: zurück in den Rucksack', () => {
  const a = app();
  a.ev(`S.pet.sick = true; invModal(); document.querySelector('[data-ii="medizin"]').click(); document.getElementById('use').click(); null`);
  assert.equal(title(a), 'Rucksack'); assert.equal(J(a, `S.inv.medizin`), 1);
});

test('„Zurück“ im Teil-Fenster führt in den Rucksack', () => {
  const a = app();
  a.ev(`invModal(); document.querySelector('[data-ii="keks"]').click(); document.getElementById('modback').click(); null`);
  assert.equal(title(a), 'Rucksack');
});

test('Ohne Rucksack bleibt alles wie vorher: Füttern aus dem Shop schließt das Fenster', () => {
  const a = app();
  a.ev(`itemModal('keks'); null`);
  assert.equal(J(a, `!!document.getElementById('modback')`), false);
  a.ev(`document.getElementById('use').click(); null`);
  assert.equal(J(a, `!!document.querySelector('#modalRoot .modal')`), false);
});

test('Merkung ist nach dem Schließen weg: später im Shop geöffnetes Teil schließt wieder', () => {
  const a = app();
  a.ev(`invModal(); document.querySelector('[data-ii="keks"]').click(); closeModal(); itemModal('keks'); document.getElementById('use').click(); null`);
  assert.equal(J(a, `!!document.querySelector('#modalRoot .modal')`), false);
});
