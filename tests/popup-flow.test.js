'use strict';
/* v3.167: Start-Fenster nacheinander. Automatische Fenster (Einführung, Berechtigungen, Profil, Tipps …) laufen über eine Warteschlange
   (popupLater/popupTick in 40-ui-helpers.js): immer nur eines, nach Priorität, mit Pause dazwischen; die Start-Einführung
   (Ei → Quests → Gegner, S.ui.obStep) hat Vorrang und kommt wieder, wenn man sie mit X wegmacht. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`APP_READY = true; S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.habits = []; S.foes = []; S.settings.showOnboarding = true; closeModal(); window.__o = []; _modClosedAt = 0; _popQ.length = 0; delete S.ui.obStep; null`); // Start-Warteschlange leeren: Tipp/Profil/Wochenrückblick stehen nach dem Boot schon drin und würden bei gleicher Priorität vor den Test-Fenstern drankommen
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const title = a => J(a, `(document.querySelector('#modalRoot h2 span') || {}).textContent || null`);

test('Warteschlange: immer nur ein Fenster, kleinere Zahl zuerst, Pause nach dem Schließen', () => {
  const a = app();
  a.ev(`popupLater('b', () => { __o.push('b'); openModal('B', 'x'); }, 4); popupLater('a', () => { __o.push('a'); openModal('A', 'x'); }, 2); popupTick(); popupTick(); null`);
  assert.deepEqual(J(a, '__o'), ['a'], 'A zuerst, B wartet, solange A offen ist');
  a.ev(`closeModal(); popupTick(); null`);
  assert.deepEqual(J(a, '__o'), ['a'], 'direkt nach dem Schließen noch Pause');
  a.ev(`_modClosedAt = 0; popupTick(); null`);
  assert.deepEqual(J(a, '__o'), ['a', 'b']);
});

test('Start-Einführung hat Vorrang vor allen anderen automatischen Fenstern', () => {
  const a = app();
  a.ev(`window.starterQuests = () => __o.push('quests'); S.ui.obStep = 'quests'; popupLater('x', () => __o.push('x'), 1); popupTick(); null`);
  assert.deepEqual(J(a, '__o'), ['quests']);
  a.ev(`obSet(null); popupTick(); null`);
  assert.deepEqual(J(a, '__o'), ['quests', 'x']);
});

test('Quests-Fenster mit X weggemacht: kommt wieder, Einführung wird nicht übersprungen', () => {
  const a = app();
  a.ev(`obSet('quests'); starterQuests(true); closeModal(); _modClosedAt = 0; popupTick(); null`);
  assert.match(title(a) || '', /Quests auswählen/);
});

test('Quests übernehmen/überspringen merkt den nächsten Schritt „Gegner“; „Fertig“ beendet die Einführung', () => {
  const a = app();
  a.ev(`window.starterFoes = () => {}; obSet('quests'); starterQuests(true); document.querySelector('#sqok').click(); null`);
  assert.equal(J(a, 'S.ui.obStep'), 'foes');
  a.ev(`finishOnboarding(); null`);
  assert.equal(J(a, 'S.ui.obStep === undefined'), true);
});

test('Entwicklung ersetzt kein offenes Fenster', () => {
  const a = app();
  a.ev(`openModal('Offen', 'x'); evoQueue.length = 0; evoQueue.push({stage: 2}); showEvolution(); null`);
  assert.equal(title(a), 'Offen'); assert.equal(J(a, 'evoQueue.length'), 1);
  a.ev(`evoQueue.length = 0; null`);
});

test('Kein automatisches Fenster über einem Vollbild (PXY, 3DPX, PX-OS) – danach geht es normal weiter', () => {
  const a = app();
  for (const cls of ['pxyopen', 'dpxopen', 'rpcopen']) {
    a.ev(`_popQ.length = 0; window.__o = []; _modClosedAt = 0; document.body.classList.add('${cls}'); popupLater('x', () => __o.push('x'), 3); popupTick(); null`);
    assert.deepEqual(J(a, '__o'), [], cls + ': Fenster wartet');
    a.ev(`document.body.classList.remove('${cls}'); popupTick(); null`);
    assert.deepEqual(J(a, '__o'), ['x'], cls + ': nach dem Schließen kommt es');
  }
});
