'use strict';
/* Mini-Quests: markMini (antippen = erledigt, nochmal antippen = exakt zurücknehmen).
   Charakterisierungstests der LEBENDEN Definition (70-patches-v2.60-v2.83.js, mit Beleg S.miniRew), damit die tote
   Doppeldefinition in 41-game-logic.js gefahrlos entfernt werden kann.
   Uhr eingefroren auf Do 26.11.2026 12:00. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

/** App mit lebendem Monster (Stufe 2, Disziplin 20 → kein XP-Bonus), 100 Münzen, leeren Mini-Quests */
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  a.ev(`S.coins = 100; S.stats.coinsEarned = 0; S.stats.miniDone = 0; S.xpDay = {}; S.xpBoostUntil = 0; S.owned = {};
    S.mini = {}; S.miniRew = {}; S.hard = {}; S.focus = null; S.trip = null; S.petPause = false;
    S.pet = newPet('glut'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2]; S.pet.st.fun = 50; evoQueue.length = 0;
    Math.random = () => 0.99; null`);
  return a;
}
const snap = a => JSON.parse(a.ev('JSON.stringify({coins: S.coins, xp: S.pet.xp, fun: S.pet.st.fun, done: S.stats.miniDone})'));
const todayList = a => JSON.parse(a.ev('JSON.stringify(S.mini[dkey()] || [])'));

test('markMini: erledigt → +4 Münzen, +5 XP, Spaß +5, Zähler, Beleg', () => {
  const a = app();
  const s0 = snap(a);
  a.ev(`markMini('m1')`);
  const s1 = snap(a);
  assert.deepEqual(todayList(a), ['m1']);
  assert.equal(s1.coins - s0.coins, 4);
  assert.equal(s1.xp - s0.xp, 5);
  assert.equal(s1.fun - s0.fun, 5);
  assert.equal(s1.done - s0.done, 1);
  const r = JSON.parse(a.ev(`JSON.stringify(S.miniRew[dkey()].m1)`));
  assert.deepEqual({ xp: r.xp, coins: r.coins, pid: r.pid }, { xp: 5, coins: 4, pid: a.ev('S.pet.id') }, 'Beleg merkt Gewinn und Monster');
});

test('markMini: nochmal antippen nimmt exakt alles zurück (Münzen, XP, Zähler, Beleg)', () => {
  const a = app();
  const s0 = snap(a);
  a.ev(`markMini('m1'); markMini('m1')`);
  const s2 = snap(a);
  assert.deepEqual(todayList(a), []);
  assert.equal(s2.coins, s0.coins);
  assert.equal(s2.xp, s0.xp);
  assert.equal(s2.done, s0.done);
  assert.equal(a.ev('S.miniRew[dkey()].m1'), undefined, 'Beleg ist weg');
});

test('markMini: Rückgängig nimmt zurück, was der Beleg sagt – nicht pauschal 5 XP', () => {
  const a = app();
  a.ev('S.xpBoostUntil = Date.now() + 36e5; null'); // XP-Boost ×2
  const s0 = snap(a);
  a.ev(`markMini('m1')`);
  const gained = snap(a).xp - s0.xp;
  assert.ok(gained > 5, 'mit Boost gibt es mehr als 5 XP');
  a.ev(`markMini('m1')`);
  assert.equal(snap(a).xp, s0.xp, 'zurück auf den Ausgangswert');
});

test('markMini: ohne Beleg (alter Spielstand) wird mit 4 Münzen / 5 XP zurückgenommen', () => {
  const a = app();
  a.ev(`S.mini[dkey()] = ['m1']; S.stats.miniDone = 1; S.miniRew = {}; null`);
  const s0 = snap(a);
  a.ev(`markMini('m1')`);
  const s1 = snap(a);
  assert.deepEqual(todayList(a), []);
  assert.equal(s0.coins - s1.coins, 4);
  assert.equal(s0.xp - s1.xp, 5);
  assert.equal(s1.done, 0);
});

test('markMini: Rückgängig bei anderem Monster (Neustart) nimmt dem neuen Monster keine XP', () => {
  const a = app();
  a.ev(`markMini('m1')`);
  a.ev(`S.pet = newPet('welle'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2] + 20; null`);
  const xp0 = a.ev('S.pet.xp');
  a.ev(`markMini('m1')`);
  assert.equal(a.ev('S.pet.xp'), xp0, 'XP des neuen Monsters unberührt');
  assert.deepEqual(todayList(a), [], 'Mini-Quest ist trotzdem zurückgenommen');
});

test('markMini: Münzen fallen beim Rückgängig nie unter 0', () => {
  const a = app();
  a.ev(`markMini('m1'); S.coins = 1; markMini('m1')`);
  assert.equal(a.ev('S.coins'), 0);
});

test('markMini: ohne lebendes Monster gibt es Münzen, aber keine XP/Spaß-Änderung am Monster', () => {
  const a = app();
  a.ev('S.pet.dead = true; null');
  const s0 = snap(a);
  a.ev(`markMini('m1')`);
  const s1 = snap(a);
  assert.equal(s1.coins - s0.coins, 4);
  assert.equal(s1.xp, s0.xp);
  assert.equal(s1.fun, s0.fun);
  assert.equal(s1.done - s0.done, 1);
});

test('markMini: Spaß wird bei 100 gedeckelt', () => {
  const a = app();
  a.ev('S.pet.st.fun = 98; null');
  a.ev(`markMini('m1')`);
  assert.equal(a.ev('S.pet.st.fun'), 100);
});

test('markMini: mehrere Mini-Quests sind unabhängig, Belege nur für heute', () => {
  const a = app();
  a.ev(`S.miniRew = {'2026-11-20': {m9: {xp: 5, coins: 4}}}; markMini('m1'); markMini('m2'); null`);
  assert.deepEqual(todayList(a), ['m1', 'm2']);
  assert.deepEqual(JSON.parse(a.ev('JSON.stringify(Object.keys(S.miniRew))')), ['2026-11-26'], 'alte Tage werden verworfen');
  a.ev(`markMini('m1')`);
  assert.deepEqual(todayList(a), ['m2'], 'nur m1 zurückgenommen');
  assert.equal(a.ev('S.stats.miniDone'), 1);
});

test('markMini: Antippen → Zurücknehmen → Antippen mehrfach bringt nur einmal Münzen, XP und Zähler (kein Farming)', () => {
  const a = app();
  const s0 = snap(a);
  a.ev(`markMini('m1')`);
  const once = snap(a);
  for (let i = 0; i < 5; i++) a.ev(`markMini('m1'); markMini('m1')`);
  const s = snap(a);
  assert.equal(s.coins, once.coins);
  assert.equal(s.xp, once.xp);
  assert.equal(s.done, once.done);
  assert.equal(once.done, s0.done + 1);
});

/* BEKANNTE EIGENHEIT (heutiges Verhalten, bewusst festgehalten – bei einer Änderung diesen Test mit anpassen):
   Das Zurücknehmen zieht den Spaß-Bonus (+5) NICHT wieder ab; wiederholtes Antippen treibt „Spaß“ also hoch (bis 100). */
test('markMini: Rückgängig nimmt den Spaß-Bonus nicht zurück (bekannte Eigenheit)', () => {
  const a = app();
  const f0 = snap(a).fun;
  a.ev(`markMini('m1'); markMini('m1')`);
  assert.equal(snap(a).fun, f0 + 5, 'Spaß bleibt nach Antippen + Zurücknehmen um 5 höher');
  a.ev(`markMini('m1'); markMini('m1')`);
  assert.equal(snap(a).fun, f0 + 10, 'und wächst mit jeder weiteren Runde');
});
