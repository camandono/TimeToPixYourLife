'use strict';
/* afterChange (läuft nach JEDER Änderung durch Abhaken, Widerstehen, Mini-Quests …) und checkPerfect („Perfekter Tag“).
   Charakterisierungstests der LEBENDEN Definition (70-patches-v2.60-v2.83.js), damit die tote Doppeldefinition in
   41-game-logic.js (ohne checkPerfect) gefahrlos entfernt werden kann.
   Die Nebenwirkungen (Achievements, Speichern, Zeichnen, Erinnerungen) werden durch Merker ersetzt, damit nur afterChange
   selbst geprüft wird. Uhr eingefroren auf Do 26.11.2026 12:00. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

/** App mit lebendem Monster (Stufe 2, Linie „glut“) und n Quests „q0…“ (Rang C, alle offen). Nebenwirkungen sind durch Merker ersetzt. */
function app(n = 3) {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  a.ev(`S.coins = 100; S.stats.coinsEarned = 0; S.xpDay = {}; S.xpBoostUntil = 0; S.owned = {}; S.hard = {}; S.restDays = []; S.perfect = {};
    S.focus = null; S.trip = null; S.petPause = false;
    S.pet = newPet('glut'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2]; evoQueue.length = 0;
    S.habits = Array.from({length: ${n}}, (_, i) => ({id: 'q' + i, name: 'Quest ' + i, cat: 'fit', type: 'check', rank: 'C', created: new Date(2026, 10, 1).getTime(), log: {}}));
    globalThis.__calls = []; checkAch = () => __calls.push('checkAch'); save = () => __calls.push('save'); renderTop = () => __calls.push('renderTop');
    renderView = () => __calls.push('renderView'); scheduleNotifs = () => __calls.push('scheduleNotifs');
    Math.random = () => 0.99; null`);
  return a;
}
const calls = a => JSON.parse(a.ev('JSON.stringify(__calls)'));
const doneAll = (a, n) => a.ev(`S.habits.slice(0, ${n}).forEach(h => { h.log[dkey()] = 1; }); null`);
const snap = a => JSON.parse(a.ev('JSON.stringify({coins: S.coins, xp: S.pet.xp})'));
const perfect = a => JSON.parse(a.ev('JSON.stringify(S.perfect[dkey()] || null)'));

test('afterChange: prüft, speichert, zeichnet Kopfzeile + Ansicht und plant Erinnerungen – in dieser Reihenfolge', () => {
  const a = app();
  a.ev('afterChange()');
  assert.deepEqual(calls(a), ['checkAch', 'save', 'renderTop', 'renderView', 'scheduleNotifs']);
});

test('afterChange: ein Fehler im Perfekter-Tag-Check bricht den Rest nicht ab', () => {
  const a = app();
  a.ev(`checkPerfect = () => { throw new Error('kaputt'); }; console.warn = () => {}; afterChange()`);
  assert.deepEqual(calls(a), ['checkAch', 'save', 'renderTop', 'renderView', 'scheduleNotifs']);
});

test('Perfekter Tag: alle (≥ 3) geplanten Quests erledigt → Bonus 10 + 3 XP je Quest, +10 Münzen, Beleg', () => {
  const a = app(3);
  const s0 = snap(a);
  doneAll(a, 3);
  a.ev('afterChange()');
  const s1 = snap(a), P = perfect(a);
  assert.equal(s1.xp - s0.xp, 10 + 3 * 3, 'XP: 10 + 3 × 3 Quests');
  assert.equal(s1.coins - s0.coins, 10);
  assert.deepEqual({ xp: P.xp, coins: P.coins, pid: P.pid }, { xp: 19, coins: 10, pid: a.ev('S.pet.id') }, 'Beleg merkt Gewinn und Monster');
});

test('Perfekter Tag: XP-Bonus ist bei 40 gedeckelt', () => {
  const a = app(12);
  const s0 = snap(a);
  doneAll(a, 12);
  a.ev('afterChange()');
  assert.equal(snap(a).xp - s0.xp, 40);
});

test('Perfekter Tag: erst ab 3 geplanten Quests', () => {
  const a = app(2);
  const s0 = snap(a);
  doneAll(a, 2);
  a.ev('afterChange()');
  assert.deepEqual(snap(a), s0);
  assert.equal(perfect(a), null);
});

test('Perfekter Tag: nicht alles erledigt → kein Bonus', () => {
  const a = app(3);
  const s0 = snap(a);
  doneAll(a, 2);
  a.ev('afterChange()');
  assert.deepEqual(snap(a), s0);
});

test('Perfekter Tag: archivierte und einmalige Aufgaben zählen nicht mit', () => {
  const a = app(3);
  a.ev(`S.habits.push({id: 'arch', name: 'alt', cat: 'fit', type: 'check', rank: 'C', archived: true, created: 0, log: {}});
        S.habits.push({id: 'once', name: 'einmal', cat: 'fit', type: 'once', rank: 'C', created: 0, log: {}}); null`);
  doneAll(a, 3); // die drei normalen sind erledigt, archiviert/einmalig sind offen
  a.ev('afterChange()');
  assert.ok(perfect(a), 'trotzdem Perfekter Tag');
  assert.equal(perfect(a).xp, 19, 'Berechnung nur mit den 3 normalen Quests');
});

test('Perfekter Tag: nicht an Tagen, an denen eine Quest nicht geplant ist (andere Wochentage)', () => {
  const a = app(3);
  a.ev('S.habits[2].days = [1]; null'); // nur montags – heute ist Donnerstag → nicht geplant
  doneAll(a, 2);
  a.ev('afterChange()');
  assert.equal(perfect(a), null, 'nur 2 geplante Quests → kein Bonus');
});

test('Perfekter Tag: gibt es nur einmal pro Tag', () => {
  const a = app(3);
  doneAll(a, 3);
  a.ev('afterChange()');
  const s1 = snap(a);
  a.ev('afterChange(); afterChange()');
  assert.deepEqual(snap(a), s1);
});

test('Perfekter Tag: Quest wieder öffnen nimmt den Bonus exakt zurück', () => {
  const a = app(3);
  const s0 = snap(a);
  doneAll(a, 3);
  a.ev('afterChange()');
  a.ev('delete S.habits[0].log[dkey()]; afterChange()');
  assert.deepEqual(snap(a), s0, 'Münzen und XP wie vorher');
  assert.equal(perfect(a), null, 'Beleg gelöscht');
});

test('Perfekter Tag: Rücknahme bei anderem Monster berührt das neue Monster nicht, Münzen schon', () => {
  const a = app(3);
  doneAll(a, 3);
  a.ev('afterChange()');
  a.ev(`S.pet = newPet('welle'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2] + 20; null`);
  const s0 = snap(a);
  a.ev('delete S.habits[0].log[dkey()]; afterChange()');
  assert.equal(snap(a).xp, s0.xp, 'XP des neuen Monsters unberührt');
  assert.equal(s0.coins - snap(a).coins, 10, 'Münzen werden trotzdem abgezogen');
  assert.equal(perfect(a), null);
});

test('Perfekter Tag: Fertig → Öffnen → Fertig mehrfach ergibt in Summe genau einen Bonus (kein Farming)', () => {
  const a = app(3);
  const s0 = snap(a);
  doneAll(a, 3);
  a.ev('afterChange()');
  const once = snap(a);
  for (let i = 0; i < 4; i++) a.ev('delete S.habits[0].log[dkey()]; afterChange(); S.habits[0].log[dkey()] = 1; afterChange();');
  assert.deepEqual(snap(a), once);
  assert.ok(once.coins > s0.coins);
});
