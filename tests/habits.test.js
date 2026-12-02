'use strict';
/* Quests abhaken: streakOf, grantHabit, ungrantHabit (über toggleHabit-Ablauf: erst log setzen, dann grantHabit).
   Das sind Charakterisierungstests: Sie halten das heutige, gewollte Verhalten der LEBENDEN Definitionen fest
   (grantHabit/ungrantHabit stehen in 70-patches-v2.60-v2.83.js, streakOf in 41-game-logic.js), damit die toten
   Doppeldefinitionen (grantHabit/ungrantHabit in 41-game-logic.js u. a.) gefahrlos entfernt werden können.
   Uhr eingefroren auf Do 26.11.2026 12:00, Zufall auf „kein Fundstück“ gesetzt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

const TODAY = '2026-11-26'; // Donnerstag (getDay() === 4)

/** App mit genau einer Quest „Laufen“ (Rang C, Kategorie fit, seit 1.11. angelegt) und einem lebenden Monster (Stufe 2) */
function app(extra = {}) {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  a.ev(`S.coins = 100; S.stats.coinsEarned = 0; S.stats.totalDone = 0; S.stats.lowDone = 0; S.stats.bestStreak = 0;
    S.xpDay = {}; S.xpBoostUntil = 0; S.owned = {}; S.foes = []; S.hard = {}; S.restDays = []; S.checkin = {};
    S.focus = null; S.trip = null; S.petPause = false;
    S.pet = newPet('x'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2]; evoQueue.length = 0;
    Math.random = () => 0.99;
    S.habits = [Object.assign({id: 'h1', name: 'Laufen', cat: 'fit', type: 'check', rank: 'C', created: new Date(2026, 10, 1).getTime(), log: {}}, ${JSON.stringify(extra)})]; null`);
  return a;
}
/** Setzt den Log-Eintrag für Tage relativ zu heute (0 = heute, 1 = gestern …) */
const logDays = (a, ...offs) => a.ev(`const h = S.habits[0]; [${offs.join(',')}].forEach(o => { h.log[kAdd(dkey(), -o)] = 1; }); null`);
/** So wie toggleHabit: erst Log setzen, dann belohnen */
const check = (a, isPlus) => a.ev(`const h = S.habits[0]; h.log[dkey()] = 1; grantHabit(h${isPlus ? ', true' : ''}); null`);
/** So wie toggleHabit beim Enthaken */
const uncheck = a => a.ev('const h = S.habits[0]; delete h.log[dkey()]; ungrantHabit(h, true); null');
const snap = a => JSON.parse(a.ev('JSON.stringify({coins: S.coins, xp: S.pet.xp, total: S.stats.totalDone, trait: S.pet.traits.fit || 0, bond: S.pet.bond || 0, disc: S.pet.st.discipline})'));

/* ---------- streakOf ---------- */
test('streakOf: einmalige Aufgaben und leeres Log → 0', () => {
  const a = app();
  assert.equal(a.ev('streakOf(S.habits[0])'), 0);
  assert.equal(a.ev(`streakOf({type: 'once', created: Date.now(), log: {}})`), 0);
});

test('streakOf: zählt aufeinanderfolgende Tage; heute noch offen bricht die Serie nicht', () => {
  const a = app();
  logDays(a, 1, 2, 3);
  assert.equal(a.ev('streakOf(S.habits[0])'), 3, 'gestern, vorgestern, davor – heute ist noch offen');
  logDays(a, 0);
  assert.equal(a.ev('streakOf(S.habits[0])'), 4, 'mit heute');
});

test('streakOf: eine Lücke an einem früheren Tag beendet die Serie', () => {
  const a = app();
  logDays(a, 0, 1, 3, 4); // vorgestern fehlt
  assert.equal(a.ev('streakOf(S.habits[0])'), 2);
});

test('streakOf: Ruhetag und „harter Tag“ überbrücken eine Lücke, zählen aber nicht mit', () => {
  const a = app();
  logDays(a, 0, 1, 3, 4);
  a.ev('S.restDays = [kAdd(dkey(), -2)]; null');
  assert.equal(a.ev('streakOf(S.habits[0])'), 4, 'Ruhetag überbrückt');
  const b = app();
  logDays(b, 0, 1, 3, 4);
  b.ev('S.hard[kAdd(dkey(), -2)] = 1; null');
  assert.equal(b.ev('streakOf(S.habits[0])'), 4, 'harter Tag überbrückt');
});

test('streakOf: Tage vor dem Anlegen der Quest zählen nicht', () => {
  const a = app();
  a.ev('S.habits[0].created = new Date(2026, 10, 24).getTime(); null'); // 24.11. angelegt
  logDays(a, 0, 1, 2, 3, 4);
  assert.equal(a.ev('streakOf(S.habits[0])'), 3, '26., 25., 24. – davor gab es die Quest nicht');
});

test('streakOf: nicht geplante Wochentage werden übersprungen', () => {
  const a = app({ days: [4] }); // nur donnerstags
  logDays(a, 0, 7);
  assert.equal(a.ev('streakOf(S.habits[0])'), 2, 'zwei Donnerstage hintereinander');
  logDays(a, 14);
  assert.equal(a.ev('streakOf(S.habits[0])'), 3);
});

test('streakOf: Zähl-Quest mit Ziel zählt nur Tage, an denen das Ziel erreicht ist', () => {
  const a = app({ type: 'count', target: 3, step: 1 });
  a.ev(`const h = S.habits[0]; h.log[dkey()] = 3; h.log[kAdd(dkey(), -1)] = 2; h.log[kAdd(dkey(), -2)] = 3; null`);
  assert.equal(a.ev('streakOf(S.habits[0])'), 1, 'gestern nur 2 von 3 → Serie endet dort');
});

/* ---------- grantHabit ---------- */
test('grantHabit: Belohnung nach Rang, Beleg, Statistik, Bindung und Disziplin', () => {
  const a = app();
  const s0 = snap(a);
  check(a);
  const s1 = snap(a);
  const R = JSON.parse(a.ev(`JSON.stringify(S.habits[0].rew[dkey()])`));
  assert.equal(R.n, 1);
  assert.equal(R.list.length, 1, 'genau ein Beleg pro Abhaken');
  assert.equal(R.coins, s1.coins - s0.coins, 'Beleg = tatsächlich gezahlte Münzen');
  assert.ok(R.coins > 0 && R.xp > 0, 'es gibt Münzen und XP');
  assert.equal(s1.total, s0.total + 1);
  assert.equal(s1.trait - s0.trait, a.ev('RANKS.C.xp'), 'Eigenschaft der Kategorie wächst um die Rang-XP');
  assert.equal(s1.bond - s0.bond, R.list[0].bond);
  assert.equal(s1.disc - s0.disc, R.list[0].disc);
  assert.ok(R.list[0].disc > 0, 'Disziplin steigt');
  assert.equal(R.list[0].pid, a.ev('S.pet.id'), 'Beleg merkt sich das Monster');
});

test('grantHabit: Serien-Bonus (+2 % je Serientag, höchstens +20 %) auf Münzen', () => {
  const a = app();
  check(a);
  const base = a.ev('S.habits[0].rew[dkey()].coins');
  const b = app();
  logDays(b, ...Array.from({ length: 24 }, (_, i) => i + 1)); // 25 Tage Serie inkl. heute (seit 2.11.) → Deckel bei 10 Tagen greift (ohne Deckel: ×1,5)
  check(b);
  const capped = b.ev('S.habits[0].rew[dkey()].coins');
  assert.ok(capped > base, 'mit langer Serie gibt es mehr Münzen');
  assert.equal(capped, Math.round(a.ev('RANKS.C.c') * 1.2), 'Deckel: ×1,2');
});

test('grantHabit: Mut-Bonus bei niedriger Energie (+50 %) wird gezählt', () => {
  const a = app();
  a.ev(`S.checkin[dkey()] = {energy: 'low'}; null`);
  check(a);
  assert.equal(a.ev('S.stats.lowDone'), 1);
  assert.equal(a.ev('S.habits[0].rew[dkey()].low'), true);
  assert.equal(a.ev('S.habits[0].rew[dkey()].coins'), Math.round(a.ev('RANKS.C.c') * (1 + 0.02 + 0.5)), 'Münzen = Rang × (1 + 2 % Serie + 50 % Mut)');
});

test('grantHabit: Bestwerte – bestStreak und h.best werden nachgezogen', () => {
  const a = app();
  logDays(a, 1, 2);
  check(a);
  assert.equal(a.ev('S.stats.bestStreak'), 3);
  assert.equal(a.ev('S.habits[0].best'), 3);
});

test('grantHabit: Serien-Truhe bei 7 Tagen – nur einmal', () => {
  const a = app();
  logDays(a, 1, 2, 3, 4, 5, 6);
  check(a);
  assert.deepEqual(JSON.parse(a.ev('JSON.stringify(S.habits[0].chests)')), [7]);
  uncheck(a); check(a); // wieder abhaken ist keine neue Belohnung
  assert.deepEqual(JSON.parse(a.ev('JSON.stringify(S.habits[0].chests)')), [7], 'keine zweite Truhe');
});

test('grantHabit: Zähl-Runden bringen weniger (1 → 0,5 → 0,5 → 0,25)', () => {
  const a = app({ type: 'count', target: 0 });
  for (let i = 0; i < 4; i++) a.ev('S.habits[0].log[dkey()] = (S.habits[0].log[dkey()] || 0) + 1; grantHabit(S.habits[0], true); null');
  const coins = JSON.parse(a.ev('JSON.stringify(S.habits[0].rew[dkey()].list.map(x => x.coins))'));
  assert.ok(coins[0] > coins[1], 'zweite Runde weniger');
  assert.equal(coins[1], coins[2], 'zweite und dritte gleich');
  assert.ok(coins[2] > coins[3], 'vierte Runde noch weniger');
  assert.equal(a.ev('S.habits[0].rew[dkey()].n'), 4);
});

test('grantHabit: Gegner der Kategorie nimmt Schaden, Gegner anderer Kategorien nicht', () => {
  const a = app();
  a.ev(`S.foes = [{id: 'f1', name: 'Trägheit', cat: 'fit', hp: 100, maxHp: 100}, {id: 'f2', name: 'Chaos', cat: 'home', hp: 100, maxHp: 100}]; null`);
  check(a);
  const hp = JSON.parse(a.ev('JSON.stringify(S.foes.map(f => f.hp))'));
  assert.ok(hp[0] < 100, 'passender Gegner verliert HP');
  assert.equal(hp[1], 100, 'anderer Gegner unberührt');
  assert.equal(a.ev('S.habits[0].rew[dkey()].list[0].dmg'), 100 - hp[0], 'Beleg merkt den Schaden');
  assert.equal(a.ev('S.habits[0].rew[dkey()].list[0].foe'), 'f1');
});

test('grantHabit: ohne lebendes Monster gibt es Münzen, aber keine Monster-Werte', () => {
  const a = app();
  a.ev('S.pet.dead = true; null');
  const s0 = snap(a);
  check(a);
  const s1 = snap(a);
  assert.ok(s1.coins > s0.coins, 'Münzen gibt es trotzdem');
  assert.equal(s1.xp, s0.xp, 'Monster bekommt nichts');
  assert.equal(s1.trait, s0.trait);
  assert.equal(s1.disc, s0.disc);
});

/* ---------- ungrantHabit / Rückgängig / Wieder-Abhaken ---------- */
test('ungrantHabit: nimmt exakt zurück, was abgehakt gab', () => {
  const a = app();
  const s0 = snap(a);
  check(a);
  uncheck(a);
  assert.deepEqual(snap(a), s0, 'Münzen, XP, Eigenschaft, Bindung, Disziplin, Zähler wie vorher');
  assert.equal(a.ev('S.habits[0].rew[dkey()]'), undefined, 'Beleg ist weg');
  assert.equal(a.ev('S.habits[0].undo[dkey()].length'), 1, 'Rückgabe-Beleg liegt bereit');
});

test('ungrantHabit: ohne Beleg passiert nichts', () => {
  const a = app();
  const s0 = snap(a);
  a.ev('ungrantHabit(S.habits[0], true); null');
  assert.deepEqual(snap(a), s0);
  assert.equal(a.ev('S.habits[0].undo'), undefined);
});

test('ungrantHabit: Münzen fallen nie unter 0', () => {
  const a = app();
  check(a);
  a.ev('S.coins = 0; null');
  uncheck(a);
  assert.equal(a.ev('S.coins'), 0);
});

test('ungrantHabit: Gegner-Schaden wird zurückgegeben, Rückgabe-Belege nur für heute aufgehoben', () => {
  const a = app();
  a.ev(`S.foes = [{id: 'f1', name: 'Trägheit', cat: 'fit', hp: 100, maxHp: 100}]; null`);
  check(a);
  uncheck(a);
  assert.equal(a.ev('S.foes[0].hp'), 100, 'HP zurück');
  a.ev(`S.habits[0].undo['2000-01-01'] = [{}]; null`);
  check(a); uncheck(a);
  assert.deepEqual(JSON.parse(a.ev('JSON.stringify(Object.keys(S.habits[0].undo))')), [TODAY], 'alte Tage werden verworfen');
});

test('grantHabit nach Rückgängig: nur Rückbuchung – keine neuen Extras, kein neuer Beleg-Typ', () => {
  const a = app();
  check(a);
  const s1 = snap(a);
  const earned = a.ev('S.habits[0].rew[dkey()].coins');
  uncheck(a);
  a.ev('Math.random = () => 0.01; null'); // jetzt wäre ein Fundstück möglich – darf bei Rückbuchung nicht passieren
  const inv0 = a.ev('JSON.stringify(S.inv)');
  check(a);
  assert.deepEqual(snap(a), s1, 'alles wie nach dem ersten Abhaken');
  assert.equal(a.ev('JSON.stringify(S.inv)'), inv0, 'kein Fundstück bei Rückbuchung');
  assert.equal(a.ev('S.habits[0].rew[dkey()].coins'), earned);
  assert.equal(a.ev('S.habits[0].rew[dkey()].list.length'), 1);
  assert.equal(a.ev('S.habits[0].undo[dkey()].length'), 0, 'Rückgabe-Beleg verbraucht');
});

test('Abhaken → Rückgängig → Abhaken mehrfach: Summe bleibt die eines einzigen Abhakens (kein Münz-/XP-Farming)', () => {
  const a = app();
  const s0 = snap(a);
  check(a);
  const once = snap(a);
  for (let i = 0; i < 5; i++) { uncheck(a); check(a); }
  assert.deepEqual(snap(a), once);
  assert.equal(snap(a).total, s0.total + 1);
});

test('Disziplin aus Quests (v3.137): +8 je Quest, höchstens +30 pro Tag, Rückgängig gibt den Spielraum zurück', () => {
  const a = app();
  a.ev(`S.pet.st.discipline = 20; for (let i = 0; i < 5; i++) S.habits.push(Object.assign(JSON.parse(JSON.stringify(S.habits[0])), {id: 'dx' + i, log: {}, rew: {}, undo: {}})); null`);
  const d = () => a.ev('S.pet.st.discipline');
  a.ev(`const h = S.habits[1]; h.log[dkey()] = 1; grantHabit(h); null`); assert.equal(d(), 28);
  for (let i = 2; i <= 5; i++) a.ev(`const h = S.habits[${i}]; h.log[dkey()] = 1; grantHabit(h); null`);
  assert.equal(d(), 50, 'Tagesdeckel +30');
  // habits[1] hat tatsächlich +8 Disziplin bekommen (nicht vom Tagesdeckel abgeschnitten)
  a.ev(`const h = S.habits[1]; delete h.log[dkey()]; ungrantHabit(h, true); null`);
  assert.ok(d() < 50, 'Rückgängig nimmt die Disziplin zurück');
  assert.ok(d() >= 42, 'Disziplin bleibt im plausiblem Bereich (50 - 8 = 42)');
});
