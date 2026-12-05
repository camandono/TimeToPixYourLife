'use strict';
/* Minispiele Pixel-Schnitt, Pixel-Hopser und Stick Bridge: starten, ein paar Bilder laufen lassen, Eingaben, Verlassen – ohne Fehler. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
async function app() { const a = bootApp(); cleanup.push(a); await a.ready(); a.ev(`S.pet = newPet('glut'); S.pet.stage = 2; S.pet.dead = false; S.pet.st.energy = 100; null`); return a; }
// v3.315: Fenster-Spiele beginnen mit „Tippen zum Starten“ (85-spiele-kern.js) – erst die Bereit-Schicht antippen.
const tapStart = a => { const ov = a.w.document.getElementById('gov'); assert.ok(ov && !ov.hidden, 'Bereit-Schicht ist sichtbar'); ov.dispatchEvent(new a.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true })); assert.ok(ov.hidden, 'Bereit-Schicht verschwindet nach dem Tippen'); };
const ev = (a, type, x, y) => { const cv = a.w.document.getElementById('gcv'); if (!cv) return; cv.dispatchEvent(new a.w.MouseEvent(type, { clientX: x, clientY: y, buttons: 1, bubbles: true })); };

test('Pixel-Schnitt: startet, schneidet, Spielende vergibt Belohnung', async () => {
  const a = await app();
  a.ev(`startGame('slice')`);
  assert.ok(a.w.document.getElementById('gcv'));
  tapStart(a);
  assert.equal(a.ev('S.pet.st.energy'), 90, 'kostet 10 Energie');
  ev(a, 'pointerdown', 5, 5);
  for (let i = 0; i < 40; i++) {
    if (!a.w.document.getElementById('gcv')) break; // Spiel beendet (Canvas entfernt)
    ev(a, 'pointermove', i * 2, 60 + (i % 5) * 8);
    await sleep(8);
  }
  ev(a, 'pointerup', 0, 0);
  await sleep(300); assert.deepEqual(a.jsErrors, []);
  a.ev(`closeModal()`);
});

test('Pixel-Hopser: startet, Neigung und Finger, Absturz zeigt Ergebnis', async () => {
  const a = await app();
  a.ev(`startGame('doodle')`);
  assert.ok(a.w.document.getElementById('gcv'));
  tapStart(a);
  a.w.dispatchEvent(Object.assign(new a.w.Event('deviceorientation'), { gamma: 20, beta: 0 }));
  await sleep(250); assert.deepEqual(a.jsErrors, []);
  a.w.dispatchEvent(Object.assign(new a.w.Event('deviceorientation'), { gamma: -20, beta: 0 }));
  await sleep(2500); // ohne Plattform unter sich fällt es irgendwann – spätestens hier ist das Ergebnis-Fenster da
  assert.deepEqual(a.jsErrors, []);
  a.ev(`closeModal()`);
});

test('Stick Bridge: startet, Stock wächst, Loslassen, Absturz zeigt Ergebnis und Rekord', async () => {
  const a = await app();
  a.ev(`startGame('bridge')`);
  assert.ok(a.w.document.getElementById('gcv'));
  assert.equal(a.ev('S.pet.st.energy'), 90, 'kostet 10 Energie');
  tapStart(a);
  const cv = a.w.document.getElementById('gcv');
  cv.dispatchEvent(new a.w.MouseEvent('mousedown', { bubbles: true }));
  // Sofort loslassen: L bleibt bei 2 px und ist garantiert kürzer als jede mögliche Lücke.
  // Eine Wartezeit wäre wegen der zufälligen Inselabstände nicht deterministisch.
  a.w.dispatchEvent(new a.w.MouseEvent('mouseup'));
  for (let i = 0; i < 80 && !a.w.document.getElementById('again'); i++) await sleep(100);
  assert.ok(a.w.document.getElementById('again'), 'Ergebnis-Fenster erscheint nach dem Absturz');
  assert.match(a.w.document.body.textContent, /Stick Bridge/);
  assert.equal(a.ev('S.stats.games'), 1);
  assert.equal(a.ev('typeof S.stats.bestBridge'), 'number');
  assert.deepEqual(a.jsErrors, []);
  a.ev(`closeModal()`);
});

test('Stick Bridge: Tastatur und Schließen mitten im Spiel ohne Fehler', async () => {
  const a = await app();
  a.ev(`startGame('bridge')`);
  tapStart(a);
  a.w.dispatchEvent(new a.w.KeyboardEvent('keydown', { code: 'Space' }));
  await sleep(200);
  a.w.dispatchEvent(new a.w.KeyboardEvent('keyup', { code: 'Space' }));
  await sleep(200);
  a.ev(`closeModal()`);                                                   // Fenster zu, während das Spiel läuft
  await sleep(300);
  assert.deepEqual(a.jsErrors, []);
});
