'use strict';
/* v3.161: Hinweise in der Kopfleiste – Online-Punkt (grün/rot) und Münzen erklären sich beim Antippen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');
const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

test('Online-Punkt und Münzen: Antippen zeigt Hinweis, nochmal tippen schließt, Status-Wechsel frischt auf', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.onboard = true; closeModal(); _online = true; renderTop(); null`);
  const tip = () => a.w.document.getElementById('onlinetip');
  a.w.document.getElementById('onlinebtn').click();
  assert.ok(tip()); assert.match(tip().textContent, /Online/); assert.match(tip().textContent, /Wetter/);
  a.ev(`_online = false; renderTop(); null`);
  assert.match(tip().textContent, /Offline/, 'Wechsel auf offline frischt den offenen Hinweis auf');
  a.w.document.getElementById('onlinebtn').click(); assert.equal(tip(), null, 'nochmal tippen schließt');
  a.w.document.getElementById('coinsbtn').click();
  assert.equal(tip().dataset.kind, 'coins'); assert.match(tip().textContent, /Münzen/); assert.match(tip().textContent, /Shop/);
  assert.deepEqual(a.jsErrors, []);
});
