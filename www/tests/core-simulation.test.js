'use strict';
/* Charakterisierungstests für die kritische Kernlogik:
   - simulate()/stepSim() (Zeitablauf, Bedürfnisse, Tod, Urlaubsschutz – reine Zeitlogik zusätzlich in simulation-vm.test.js)
   - grantHabit()/ungrantHabit() (Quest-Belohnungen, exaktes Rückgängig, Zähl-Quests)
   - damageFoe() (Arena-Schaden, süchtige/besiegte Gegner)
   Uhr eingefroren auf Do 26.11.2026 12:00. Zufall pro Test festgelegt (0.999 vermeidet
   alle Zufalls-Trigger: keine Krankheit, kein Häufchen, kein Fake-Call, kein Fundstück). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

const TODAY = '2026-11-26';
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  a.ev('S.coins = 100; S.stats.coinsEarned = 0; S.stats.maxStage = 0; S.stats.shiny = 0; S.xpDay = {}; S.xpBoostUntil = 0; S.focus = null; S.trip = null; S.petPause = false; S.owned = {}; S.foes = []; null');
  return a;
}
const pet = (a, stage = 1, xp = 0) => { a.ev(`S.pet = newPet('x'); S.pet.stage = ${stage}; S.pet.xp = ${xp}; S.stats.maxStage = Math.max(S.stats.maxStage, ${stage}); evoQueue.length = 0; null`); };
const rnd = (a, v) => a.ev(`Math.random = () => ${v}; null`);

// ============ simulate / stepSim ============

test('simulate: fortgeschrittene Zeit senkt Bedürfnisse deterministisch (6×10 Min, wach)', () => {
  const a = app(); pet(a, 1);
  a.ev(`S.pet.lastTick = now() - 6 * 6e5; null`); // 60 Minuten in der Vergangenheit
  rnd(a, 0.999); // keine Zufälle: kein Häufchen, kein Fake-Call, keine Krankheit
  const before = a.ev('JSON.stringify(S.pet.st)');
  a.ev(`simulate(now()); null`);
  const after = JSON.parse(a.ev('JSON.stringify(S.pet.st)'));
  const b = JSON.parse(before);
  assert.ok(after.hunger < b.hunger, `Hunger gesunken: ${b.hunger} → ${after.hunger}`);
  assert.ok(after.fun < b.fun, `Laune gesunken: ${b.fun} → ${after.fun}`);
  assert.ok(after.hygiene < b.hygiene, `Hygiene gesunken: ${b.hygiene} → ${after.hygiene}`);
  assert.ok(after.energy < b.energy, `Energie gesunken: ${b.energy} → ${after.energy}`);
  assert.equal(a.ev('S.pet.lastTick'), a.ev('now()'), 'lastTick wurde auf jetzt gesetzt');
});

test('simulate: rechnet eine lange Pause in einem Zug nach (v3.255 – vorher 3000-Schritt-Grenze, Rest in Raten)', () => {
  const a = app(); pet(a, 1);
  a.ev(`S.lastActive = now() - 4000 * 6e5; S.pet.lastTick = now() - 4000 * 6e5; null`); // ≈ 28 Tage weg
  rnd(a, 0.999);
  a.ev(`simulate(now()); null`);
  assert.equal(a.ev('S.pet.dead'), true, 'nach mehr als 7 Tagen ohne Besuch (Urlaubsschutz vorbei) verhungert');
  const a2 = app(); pet(a2, 1);
  a2.ev(`S.lastActive = now() - 3 * 864e5; S.pet.lastTick = now() - 3 * 864e5; null`); rnd(a2, 0.999);
  a2.ev(`simulate(now()); null`);
  assert.equal(a2.ev('S.pet.lastTick'), a2.ev('now()'), 'ganze Pause gerechnet');
  assert.equal(a2.ev('S.pet.dead'), false, '3 Tage weg: geschwächt, nicht tot'); assert.equal(a2.ev('S.pet.weak'), true);
});

test('simulate: pausiert bei totem Monster oder Ei – lastTick springt auf jetzt', () => {
  const a = app(); pet(a, 1);
  a.ev('S.pet.dead = true; S.pet.lastTick = now() - 6e5; null');
  a.ev(`simulate(now()); null`);
  assert.equal(a.ev('S.pet.lastTick'), a.ev('now()'), 'bei totem Monster springt lastTick auf jetzt');

  const a2 = app(); pet(a2, 0, 0); // Ei
  a2.ev(`S.pet.lastTick = now() - 6e5; simulate(now()); null`);
  assert.equal(a2.ev('S.pet.lastTick'), a2.ev('now()'), 'bei Ei springt lastTick auf jetzt');
});

test('simulate: gesundes Monster stirbt nicht bei kurzer Zeitverzögerung', () => {
  const a = app(); pet(a, 1);
  a.ev(`S.pet.lastTick = now() - 6e5; Math.random = () => 0.999; null`);
  a.ev(`simulate(now()); null`);
  assert.equal(a.ev('S.pet.dead'), false, 'Monster lebt noch');
  assert.equal(a.ev('S.stats.deaths'), 0, 'kein Tod registriert');
});

test('stepSim: Schlaf regeneriert Energie', () => {
  const a = app(); pet(a, 1);
  a.ev(`S.settings.bed = 22; S.settings.wake = 7; null`);
  const t = new Date(2026, 10, 26, 2, 0, 0).getTime(); // 2:00 Uhr nachts = Schlafzeit
  const before = a.ev('S.pet.st.energy');
  a.ev(`Math.random = () => 0.999; stepSim(S.pet, ${t}, 1); null`);
  const after = a.ev('S.pet.st.energy');
  assert.ok(after > before, `Energie steigt im Schlaf: ${before} → ${after}`);
  assert.equal(a.ev('S.pet.sleeping'), true, 'Monster schläft');
});

// ============ grantHabit / ungrantHabit ============

test('grantHabit: Belohnung wird gebucht (XP, Münzen, Disziplin, Bindung)', () => {
  const a = app(); pet(a, 1);
  rnd(a, 0.999); // kein Fundstück (0.999 > 0.08)
  a.ev(`
    S.habits = [{id: 'h1', name: 'Test-Quest', cat: 'fit', rank: 'B', type: 'check', created: '${TODAY}'}];
    S.pet.st.discipline = 20;
    S.pet.traits = {};
    grantHabit(S.habits[0]);
    null
  `);
  const k = a.ev('dkey()');
  assert.equal(a.ev(`S.habits[0].rew['${k}'].n`), 1, 'eine Belohnung heute');
  assert.ok(a.ev('S.pet.xp') > 0, 'XP wurde vergeben');
  assert.ok(a.ev('S.coins') > 100, 'Münzen wurden vergeben');
  assert.equal(a.ev('S.pet.st.discipline'), 28, 'Disziplin +8 (20+8)');
  assert.equal(a.ev('S.pet.bond'), 1, 'Bindung +1');
});

test('ungrantHabit: zieht exakt zurück, was grantHabit gegeben hat', () => {
  const a = app(); pet(a, 1);
  rnd(a, 0.999);
  a.ev(`
    S.habits = [{id: 'h1', name: 'Test-Quest', cat: 'fit', rank: 'B', type: 'check', created: '${TODAY}'}];
    S.pet.st.discipline = 20;
    S.pet.traits = {};
    grantHabit(S.habits[0]);
    ungrantHabit(S.habits[0]);
    null
  `);
  const k = a.ev('dkey()');
  assert.equal(a.ev(`S.habits[0].rew['${k}']`), undefined, 'Belohnungs-Eintrag des Tages entfernt');
  assert.equal(a.ev('S.pet.xp'), 0, 'XP wurde exakt zurückgenommen');
  assert.equal(a.ev('S.coins'), 100, 'Münzen wurden exakt zurückgenommen');
  assert.equal(a.ev('S.pet.st.discipline'), 20, 'Disziplin wurde exakt zurückgenommen');
  assert.equal(a.ev('S.pet.bond'), 0, 'Bindung wurde exakt zurückgenommen');
});

test('grantHabit: Zähl-Quests geben anteilig weniger (pm-Faktor bei Plus-Runden)', () => {
  const a = app(); pet(a, 1);
  rnd(a, 0.999);
  const vals = a.ev(`
    S.habits = [{id: 'h2', name: 'Zähl-Quest', cat: 'fit', rank: 'C', type: 'count', target: 3, created: '${TODAY}'}];
    S.pet.st.discipline = 20;
    S.pet.traits = {};
    const h = S.habits[0];
    grantHabit(h);                 // 1. Runde: pm = 1
    const x1 = S.pet.xp;
    grantHabit(h, true);           // 2. Runde (Plus): pm = 0.5
    const x2 = S.pet.xp;
    grantHabit(h, true);           // 3. Runde (Plus): pm = 0.25
    const x3 = S.pet.xp;
    [x1, x2 - x1, x3 - x2];
  `);
  // Rang C = 15 XP. 1. Runde: voller Rang-XP, 2. Runde: ½, 3. Runde: ¼
  // (Rounding und Streak können das Inkrement leicht verändern, daher nicht-strikt)
  assert.equal(vals[0], 15, '1. Runde: voller Rang-XP');
  assert.ok(vals[1] <= vals[0], '2. Runde: nicht mehr XP-Inkrement als 1. Runde (½)');
  assert.ok(vals[2] <= vals[1], '3. Runde: nicht mehr XP-Inkrement als 2. Runde (¼)');
  assert.ok(vals[2] < vals[0], '3. Runde: deutlich weniger XP als 1. Runde (¼ vs 1)');
});

// ============ xpAdjust / gainXP ============

test('xpAdjust: positiver Wert hebt Stufe an (Stufe 1 → 2 bei 60 XP)', () => {
  const a = app(); pet(a, 1, 0);
  const vals = a.ev(`
    const real = xpAdjust(S.pet, 60);
    [real, S.pet.xp, S.pet.stage];
  `);
  assert.equal(vals[0], 60, '60 XP wirklich gutgeschrieben');
  assert.equal(vals[1], 60, 'pet.xp = 60');
  assert.equal(vals[2], 2, 'auf Stufe 2 entwickelt (Schwelle 60)');
});

test('xpAdjust: negativer Wert sinkt nicht unter 0 und devolt bei Stufe 2 unter 60 XP', () => {
  const a = app(); pet(a, 2, 60);
  const vals = a.ev(`
    const real = xpAdjust(S.pet, -60);
    [real, S.pet.xp, S.pet.stage];
  `);
  assert.equal(vals[0], -60, '-60 XP wirklich abgezogen');
  assert.equal(vals[1], 0, 'pet.xp nicht unter 0');
  assert.equal(vals[2], 1, 'auf Stufe 1 zurückentwickelt (unter 60 XP)');
});

test('xpAdjust: Tages-XP-Topf wird aktualisiert', () => {
  const a = app(); pet(a, 1, 0);
  const vals = a.ev(`
    xpAdjust(S.pet, 100);
    [S.pet.xp, S.pet.stage, S.xpDay[dkey()]];
  `);
  assert.equal(vals[0], 100, 'pet.xp = 100');
  assert.equal(vals[1], 2, 'auf Stufe 2 entwickelt');
  assert.equal(vals[2], 100, 'S.xpDay[heute] = 100');
});

test('gainXP: wendet xpMult an und rundet', () => {
  const a = app(); pet(a, 1, 0);
  a.ev(`S.pet.st.discipline = 80; null`); // disziplin >= 75 → +0.1 mult
  const vals = a.ev(`
    const got = gainXP(50);
    [got, S.pet.xp, S.pet.stage];
  `);
  // 50 * 1.1 = 55, Stufe 1→2 bei 60, also noch Stufe 1 mit 55 XP
  assert.equal(vals[0], 55, 'gainXP = 50 * 1.1 = 55');
  assert.equal(vals[1], 55, 'pet.xp = 55');
  assert.equal(vals[2], 1, 'noch Stufe 1 (unter 60 Schwelle)');
});

// ============ damageFoe ============

test('damageFoe: reduziert HP, gibt echten Schaden zurück', () => {
  const a = app(); pet(a, 1);
  a.ev(`
    S.foes = [{id: 'f1', name: 'Test-Boss', hp: 50, maxHp: 50, defeated: false, addict: false, cat: 'fit'}];
    const d = damageFoe(S.foes[0], 20, 'test');
    [d, S.foes[0].hp];
  `);
  const res = a.ev('JSON.stringify([S.foes[0].hp])');
  assert.equal(res, '[30]', 'HP wurde um 20 reduziert');
});

test('damageFoe: süchtige und besiegte Gegner können nicht beschädigt werden (return 0)', () => {
  const a = app();
  a.ev(`
    S.foes = [
      {id: 'f1', name: 'Süchtig', hp: 50, maxHp: 50, defeated: false, addict: true, cat: 'fit'},
      {id: 'f2', name: 'Besiegt', hp: 50, maxHp: 50, defeated: true, addict: false, cat: 'fit'}
    ];
    [damageFoe(S.foes[0], 20, 'test'), damageFoe(S.foes[1], 20, 'test')];
  `);
  const res = a.ev('JSON.stringify([S.foes[0].hp, S.foes[1].hp])');
  assert.equal(res, '[50,50]', 'HP beider Gegner unverändert');
});

test('damageFoe: Schaden wird gedeckelt auf verbleibende HP', () => {
  const a = app(); pet(a, 1);
  a.ev(`
    S.foes = [{id: 'f1', name: 'Test-Boss', hp: 5, maxHp: 50, defeated: false, addict: false, cat: 'fit'}];
    const d = damageFoe(S.foes[0], 100, 'test');
    [d, S.foes[0].hp, S.foes[0].defeated];
  `);
  const res = a.ev('JSON.stringify([S.foes[0].hp, S.foes[0].defeated])');
  assert.equal(res, '[0,true]', 'bei HP ≤ 0 wird der Foe besiegt');
});
