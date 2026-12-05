'use strict';
/* v3.322: Fenster, die bei jedem Öffnen einen Listener an window hängen, müssen ihn wieder abmelden. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

test('Kuscheln: der mouseup-Listener meldet sich ab, sobald das Fenster zu ist', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.pet = newPet('glut'); S.pet.stage = 2; S.pet.dead = false; S.pet.st.energy = 90; S.pet.cudN = 0; S.pet.cudDay = dkey(); null`);
  a.ev(`window.__mu = 0; const _add = window.addEventListener, _rem = window.removeEventListener;
    window.addEventListener = function (t, ...r) { if (t === 'mouseup') window.__mu++; return _add.call(this, t, ...r); };
    window.removeEventListener = function (t, ...r) { if (t === 'mouseup') window.__mu--; return _rem.call(this, t, ...r); }; null`);
  for (let i = 0; i < 3; i++) { a.ev(`cuddleRun('streicheln'); closeModal(); null`); a.w.dispatchEvent(new a.w.MouseEvent('mouseup')); }
  assert.equal(a.ev('window.__mu'), 0, 'nach drei Kuschel-Runden kein Listener übrig');
  assert.deepEqual(a.jsErrors, []);
});
