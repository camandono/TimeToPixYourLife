'use strict';
/* Arena-Kampf (Prototyp): Arena-Bild antippen → Auswahl → Vollbild-Kampf → Verlassen. Nur Optik: Spielstand bleibt unberührt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

async function app(foes = true) {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.trip = null; S.pet = newPet('glut'); S.pet.stage = 2; S.pet.dead = false;
    S.foes = ${foes ? `[{id: 'f1', name: 'Trägheit', look: 'blob', cat: 'fit', hp: 100, maxHp: 100}, {id: 'f2', name: 'Zucker', look: 'smoke', cat: 'mind', hp: 80, maxHp: 80}]` : '[]'};
    S.ui.tab = 'arena'; renderView(); null`);
  return a;
}
const click = (a, sel) => a.w.document.querySelector(sel).dispatchEvent(new a.w.MouseEvent('click', { bubbles: true }));

test('Arena-Bild antippen öffnet die Boss-Auswahl, Kampf startet, unsichtbare Fläche verlässt die Arena', async () => {
  const a = await app();
  click(a, '.ringwrap');
  assert.ok(a.w.document.querySelector('#akov.akpick'), 'Auswahl offen');
  assert.equal(a.w.document.querySelectorAll('.aktile').length, 2);
  click(a, '.aktile[data-ak="f2"]');
  assert.equal(a.ev('_ak.sel'), 'f2');
  click(a, '#akgo');
  assert.ok(a.w.document.querySelector('#akov.akfight #akcv'), 'Kampfbild offen');
  assert.equal(a.w.document.querySelectorAll('#akov button').length, 1, 'nur ein Knopf (der unsichtbare)');
  // alle Angriffe + K.O. durchspielen, ohne Fehler
  a.ev(`(() => { const A = _ak; let ts = 1000; AK_KINDS.forEach(k => { ['pet', 'boss'].forEach(w => { A.turn = Object.assign({who: w, kind: k, t0: ts, hit: false}, AK_CFG[k]); for (let i = 0; i < 120; i++, ts += 16) { akStep(A, ts); akDraw(A, ts); } }); });
    A.hp.boss = 0; A.over = {t0: ts, win: 'pet'}; for (let i = 0; i < 60; i++, ts += 16) { akStep(A, ts); akDraw(A, ts); }
    A.over = {t0: ts, win: 'boss'}; for (let i = 0; i < 260; i++, ts += 16) { akStep(A, ts); akDraw(A, ts); } })()`);
  assert.deepEqual(a.jsErrors, []);
  assert.equal(a.ev('S.foes[1].hp'), 80, 'Spielstand unverändert');
  click(a, '#akexit');
  assert.equal(a.w.document.getElementById('akov'), null);
  assert.equal(a.ev('_ak'), null);
});

test('ohne Boss im Ring: nur Hinweis, keine Auswahl', async () => {
  const a = await app(false);
  click(a, '.ringwrap');
  assert.equal(a.w.document.getElementById('akov'), null);
});
