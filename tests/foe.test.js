'use strict';
/* Widerstehen: resistFoe (Gegner schlagen, Tages-Combo, Letzter-Schlag-Bonus, nochmal antippen = zurücknehmen).
   Charakterisierungstests der LEBENDEN Definition (70-patches-v2.60-v2.83.js, „Widerstand-Serie (Combo) & Finisher“),
   damit die toten Doppeldefinitionen (41-game-logic.js und der frühere Beleg-Stand in 70) gefahrlos entfernt werden können.
   Uhr eingefroren auf Do 26.11.2026 12:00. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

const TODAY = '2026-11-26', YESTERDAY = '2026-11-25';

/** App mit lebendem Monster (Stufe 2, Linie „glut“, Disziplin 20 → kein XP-Bonus) und einem Gegner „Trägheit“ (100/100 HP, Kategorie fit) */
function app(foe = {}) {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  a.ev(`S.coins = 100; S.stats.resists = 0; S.xpDay = {}; S.xpBoostUntil = 0; S.owned = {}; S.hard = {}; S.focus = null; S.trip = null; S.petPause = false;
    S.pet = newPet('glut'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2]; S.pet.bond = 0; evoQueue.length = 0;
    S.foes = [Object.assign({id: 'f1', name: 'Trägheit', cat: 'fit', hp: 100, maxHp: 100}, ${JSON.stringify(foe)})];
    Math.random = () => 0.99; null`);
  return a;
}
const resist = a => a.ev(`resistFoe('f1')`);
const foe = a => JSON.parse(a.ev('JSON.stringify(S.foes[0])'));
const pet = a => JSON.parse(a.ev('JSON.stringify({xp: S.pet.xp, bond: S.pet.bond})'));
/** Basisschaden ohne Combo/Finisher: 10 + 2 × Stufe + 2 × Eigenschafts-Level der Kategorie */
const baseDmg = a => a.ev('10 + S.pet.stage * 2 + traitLv(S.pet.traits.fit) * 2');

test('resistFoe: erster Widerstand → Schaden, XP, Bindung, Zähler, Beleg', () => {
  const a = app();
  const p0 = pet(a), dmg = baseDmg(a);
  resist(a);
  const f = foe(a), p1 = pet(a);
  assert.equal(f.hp, 100 - dmg, 'Basisschaden ohne Combo');
  assert.equal(f.lastHit, TODAY);
  assert.equal(f.rs, 1);
  assert.equal(p1.xp - p0.xp, 8, '8 XP');
  assert.equal(p1.bond - p0.bond, 1, '+1 Bindung');
  assert.equal(a.ev('S.stats.resists'), 1);
  assert.deepEqual(f.resRc, { d: TODAY, dmg, xp: 8, bond: 1, pid: a.ev('S.pet.id'), prevHit: null, prevRs: 0 }, 'Beleg');
});

test('resistFoe: besiegte, Sucht- und unbekannte Gegner werden ignoriert', () => {
  const a = app({ defeated: true });
  resist(a);
  assert.equal(foe(a).hp, 100);
  assert.equal(a.ev('S.stats.resists'), 0);
  const b = app({ addict: true });
  resist(b);
  assert.equal(foe(b).lastHit, undefined);
  const c = app();
  c.ev(`resistFoe('gibt-es-nicht')`);
  assert.equal(foe(c).hp, 100);
});

test('resistFoe: nochmal antippen nimmt alles exakt zurück', () => {
  const a = app();
  const p0 = pet(a);
  resist(a); resist(a);
  const f = foe(a);
  assert.equal(f.hp, 100, 'HP zurück');
  assert.equal(f.lastHit, null);
  assert.equal(f.rs, 0);
  assert.equal(f.resRc, null);
  assert.deepEqual(pet(a), p0, 'XP und Bindung zurück');
  assert.equal(a.ev('S.stats.resists'), 0);
});

test('resistFoe: Combo – Widerstand an aufeinanderfolgenden Tagen gibt +20 % je Tag (höchstens +100 %)', () => {
  const a = app({ lastHit: YESTERDAY, rs: 2 });
  const dmg = baseDmg(a), p0 = pet(a);
  resist(a);
  assert.equal(foe(a).rs, 3);
  assert.equal(foe(a).hp, 100 - Math.round(dmg * 1.4), 'Combo ×1,4');
  assert.equal(pet(a).xp - p0.xp, 8 + 2 * 2, 'XP: 8 + 2 je Combo-Tag');
  const b = app({ lastHit: YESTERDAY, rs: 10 });
  resist(b);
  assert.equal(foe(b).hp, 100 - Math.round(baseDmg(b) * 2), 'Deckel ×2,0');
  assert.equal(pet(b).xp - b.ev('STAGE_XP[2]'), 8 + 5 * 2, 'XP-Deckel: 8 + 10');
});

test('resistFoe: ein ausgelassener Tag beendet die Combo (Serie startet bei 1)', () => {
  const a = app({ lastHit: '2026-11-23', rs: 4 });
  resist(a);
  assert.equal(foe(a).rs, 1);
  assert.equal(foe(a).hp, 100 - baseDmg(a), 'kein Combo-Bonus');
});

test('resistFoe: Letzter-Schlag-Bonus – bei höchstens 25 % HP doppelter Schaden', () => {
  const a = app({ hp: 100 }); a.ev('S.foes[0].maxHp = 400; S.foes[0].hp = 100; null'); // genau 25 %
  const dmg = baseDmg(a);
  resist(a);
  assert.equal(foe(a).hp, 100 - dmg * 2, '×2 bei 25 %');
  const b = app(); b.ev('S.foes[0].maxHp = 400; S.foes[0].hp = 101; null'); // knapp darüber
  resist(b);
  assert.equal(foe(b).hp, 101 - baseDmg(b), 'kein Bonus über 25 %');
});

test('resistFoe: Rückgängig stellt Vortags-Stand der Combo wieder her', () => {
  const a = app({ lastHit: YESTERDAY, rs: 2 });
  resist(a);
  assert.equal(foe(a).rs, 3);
  resist(a);
  const f = foe(a);
  assert.equal(f.lastHit, YESTERDAY, 'lastHit wieder gestern');
  assert.equal(f.rs, 2, 'Combo wieder bei 2');
  assert.equal(f.hp, 100);
});

test('resistFoe: Rückgängig ohne Beleg (alter Spielstand) gibt 10 HP zurück und stellt Vortag her', () => {
  const a = app({ lastHit: TODAY, rs: 2, hp: 80 });
  resist(a);
  const f = foe(a);
  assert.equal(f.hp, 90, '+10 HP (Fallback)');
  assert.equal(f.lastHit, YESTERDAY, 'bei Combo > 1: lastHit gestern');
  assert.equal(f.rs, 1);
  const b = app({ lastHit: TODAY, hp: 80 });
  resist(b);
  assert.equal(foe(b).lastHit, null, 'ohne Combo: kein früherer Treffer');
  assert.equal(foe(b).rs, 0);
});

test('resistFoe: Heilung beim Rückgängig überschreitet maxHp nicht', () => {
  const a = app({ lastHit: TODAY, rs: 1, hp: 95, resRc: { d: TODAY, dmg: 30, xp: 8, bond: 1, pid: 'egal', prevHit: null, prevRs: 0 } });
  resist(a);
  assert.equal(foe(a).hp, 100);
});

test('resistFoe: Rückgängig bei anderem Monster nimmt dem neuen Monster nichts', () => {
  const a = app();
  resist(a);
  a.ev(`S.pet = newPet('welle'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2] + 20; S.pet.bond = 7; null`);
  const p0 = pet(a);
  resist(a);
  assert.deepEqual(pet(a), p0, 'XP und Bindung des neuen Monsters unberührt');
  assert.equal(foe(a).hp, 100, 'Gegner trotzdem geheilt');
});

test('resistFoe: ohne lebendes Monster Basisschaden 10, keine Monster-Werte', () => {
  const a = app();
  a.ev('S.pet.dead = true; null');
  resist(a);
  assert.equal(foe(a).hp, 90);
  assert.equal(foe(a).resRc.pid, a.ev('S.pet.id'));
});

test('resistFoe: besiegt der Schlag den Gegner, gibt es keinen Beleg und kein Rückgängig mehr', () => {
  const a = app({ hp: 5 });
  resist(a);
  const f = foe(a);
  assert.equal(f.defeated, true);
  assert.equal(f.resRc, null, 'kein Beleg');
  resist(a);
  assert.equal(foe(a).defeated, true, 'bleibt besiegt');
  assert.equal(a.ev('S.stats.resists'), 1, 'Zähler wird nicht zurückgenommen');
});

test('resistFoe: Antippen → Zurücknehmen mehrfach ändert nichts (kein Farming)', () => {
  const a = app();
  const p0 = pet(a);
  for (let i = 0; i < 6; i++) resist(a);
  assert.deepEqual(pet(a), p0);
  assert.equal(foe(a).hp, 100);
  assert.equal(a.ev('S.stats.resists'), 0);
});
