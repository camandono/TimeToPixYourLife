'use strict';
/* Spielregeln: Münzen (addCoins/takeCoins), XP (gainXP, xpAdjust, playXP, addBond), Entwicklung (evolve/devolve), Bedürfnisse (needs).
   Das sind Charakterisierungstests: Sie halten das heutige, gewollte Verhalten fest, damit die doppelten Definitionen
   (gainXP, evolve, addCoins, needs) gefahrlos zusammengeführt werden können.
   Uhr eingefroren auf Do 26.11.2026 12:00, Zufall wird je Test festgelegt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

const TODAY = '2026-11-26';
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  a.ev('S.coins = 100; S.stats.coinsEarned = 0; S.stats.maxStage = 0; S.stats.shiny = 0; S.xpDay = {}; S.xpBoostUntil = 0; S.focus = null; S.trip = null; S.petPause = false; S.owned = {}; null');
  return a;
}
/** Monster der Stufe `stage` mit xp, ohne Disziplin-Bonus (Disziplin 20), ohne Ausrüstung */
const pet = (a, stage = 1, xp = 0) => { a.ev(`S.pet = newPet('x'); S.pet.stage = ${stage}; S.pet.xp = ${xp}; S.stats.maxStage = Math.max(S.stats.maxStage, ${stage}); evoQueue.length = 0; null`); };
const rnd = (a, v) => a.ev(`Math.random = () => ${v}; null`);

/* ---------- Münzen ---------- */
test('addCoins: rundet, zählt Einnahmen, gibt den Betrag zurück', () => {
  const a = app();
  assert.equal(a.ev('addCoins(10)'), 10);
  assert.equal(a.ev('S.coins'), 110);
  assert.equal(a.ev('S.stats.coinsEarned'), 10);
  assert.equal(a.ev('addCoins(2.6)'), 3, 'rundet auf');
  assert.equal(a.ev('S.coins'), 113);
});

test('addCoins: Abzug zählt nicht als Einnahme', () => {
  const a = app();
  assert.equal(a.ev('addCoins(-5)'), -5);
  assert.equal(a.ev('S.coins'), 95);
  assert.equal(a.ev('S.stats.coinsEarned'), 0);
});

test('addCoins: Münzmagnet gibt +5 % (nur bei Gewinn)', () => {
  const a = app();
  a.ev('S.owned.muenzmagnet = true; null');
  assert.equal(a.ev('addCoins(100)'), 105);
  assert.equal(a.ev('addCoins(10)'), 11, '10,5 wird 11');
  assert.equal(a.ev('addCoins(-100)'), -100, 'Abzüge bleiben unverändert');
});

test('takeCoins: nie unter 0, gibt tatsächlich abgezogenen Betrag zurück', () => {
  const a = app();
  assert.equal(a.ev('takeCoins(30)'), 30);
  assert.equal(a.ev('S.coins'), 70);
  assert.equal(a.ev('takeCoins(500)'), 70);
  assert.equal(a.ev('S.coins'), 0);
  assert.equal(a.ev('takeCoins(-10)'), 0, 'negativer Betrag wird wie 0 behandelt');
});

/* ---------- XP ---------- */
test('gainXP: ohne lebendes Monster oder bei n ≤ 0 gibt es nichts', () => {
  const a = app();
  assert.equal(a.ev('gainXP(10)'), 0, 'kein Monster');
  pet(a, 0);
  assert.equal(a.ev('gainXP(10)'), 0, 'noch ein Ei');
  pet(a, 1); a.ev('S.pet.dead = true; null');
  assert.equal(a.ev('gainXP(10)'), 0, 'tot');
  pet(a, 1);
  assert.equal(a.ev('gainXP(0)'), 0);
  assert.equal(a.ev('gainXP(-5)'), 0);
  assert.equal(a.ev('S.pet.xp'), 0);
});

test('gainXP: Grundwert, Tages-XP werden mitgezählt', () => {
  const a = app(); pet(a);
  assert.equal(a.ev('gainXP(10)'), 10);
  assert.equal(a.ev('S.pet.xp'), 10);
  a.ev('gainXP(5)');
  assert.equal(a.ev(`S.xpDay['${TODAY}']`), 15);
});

test('gainXP: Disziplin ≥ 75, Kristall und Boost', () => {
  const a = app(); pet(a);
  a.ev('S.pet.st.discipline = 74; null');
  assert.equal(a.ev('gainXP(10)'), 10, 'Disziplin 74: kein Bonus');
  pet(a); a.ev('S.pet.st.discipline = 75; null');
  assert.equal(a.ev('gainXP(10)'), 11, 'Disziplin 75: +10 %');
  pet(a); a.ev('S.pet.st.discipline = 75; S.owned.xpkristall = true; null');
  assert.equal(a.ev('gainXP(10)'), 12, 'Disziplin + Kristall: +20 %');
  a.ev('S.owned = {}; null');
  pet(a); a.ev('S.xpBoostUntil = now() + 1e6; null');
  assert.equal(a.ev('gainXP(10)'), 20, 'Boost verdoppelt');
  pet(a); a.ev('S.xpBoostUntil = now() - 1; null');
  assert.equal(a.ev('gainXP(10)'), 10, 'abgelaufener Boost zählt nicht');
});

test('gainXP: Ausrüstung nach Seltenheit, Bonus höchstens +30 %', () => {
  const a = app(); pet(a);
  const legendary = a.ev("Object.keys(ITEM).find(id => ITEM[id].rar === 'L')");
  assert.ok(legendary, 'es gibt ein legendäres Item');
  a.ev(`S.pet.equip.head = '${legendary}'; null`);
  assert.equal(a.ev('gearBonus()'), 0.12);
  assert.equal(a.ev('gainXP(100)'), 112);
  a.ev(`S.pet.equip.face = '${legendary}'; S.pet.equip.neck = '${legendary}'; null`);
  assert.equal(a.ev('gearBonus()'), 0.3, 'drei Legendäre: gedeckelt bei 0,3');
  assert.equal(a.ev('xpMult(S.pet)'), 1.3);
});

test('gainXP: Entwicklung bei Schwellen, auch mehrere Stufen auf einmal', () => {
  const a = app(); pet(a); rnd(a, 0.9);
  a.ev('gainXP(59)');
  assert.equal(a.ev('S.pet.stage'), 1, '59 von 60 XP: noch Stufe 1');
  a.ev('gainXP(1)');
  assert.equal(a.ev('S.pet.stage'), 2, 'ab 60 XP Stufe 2');
  assert.equal(a.ev('S.stats.maxStage'), 2);
  pet(a);
  a.ev('gainXP(200)');
  assert.equal(a.ev('S.pet.stage'), 3, '200 XP auf einmal: Stufe 3');
  assert.equal(a.ev('evoQueue.length'), 2, 'beide Entwicklungen werden gemeldet');
});

test('gainXP: über Stufe 10 geht es nicht hinaus', () => {
  const a = app(); pet(a, 10, 20000);
  a.ev('gainXP(100000)');
  assert.equal(a.ev('S.pet.stage'), 10);
});

test('xpAdjust: nie unter 0, Tages-XP nie negativ, Eier unberührt', () => {
  const a = app(); pet(a, 1, 10);
  assert.equal(a.ev('xpAdjust(S.pet, -50)'), -10);
  assert.equal(a.ev('S.pet.xp'), 0);
  assert.equal(a.ev(`S.xpDay['${TODAY}']`), 0);
  pet(a, 0, 0);
  assert.equal(a.ev('xpAdjust(S.pet, 100)'), 0, 'Ei bekommt nichts');
  assert.equal(a.ev('S.pet.xp'), 0);
  pet(a, 1, 5);
  assert.equal(a.ev('xpAdjust(S.pet, 0)'), 0);
});

test('xpAdjust: Rückentwicklung bei Abzug, aber nie unter Stufe 1', () => {
  const a = app(); pet(a, 3, 250);
  a.ev('xpAdjust(S.pet, -100)');
  assert.equal(a.ev('S.pet.xp'), 150);
  assert.equal(a.ev('S.pet.stage'), 2, '150 < 200 → zurück auf Stufe 2');
  a.ev('xpAdjust(S.pet, -1000)');
  assert.equal(a.ev('S.pet.xp'), 0);
  assert.equal(a.ev('S.pet.stage'), 1, 'Stufe 1 ist der Boden (das Ei ist Stufe 0)');
});

/* ---------- Entwicklung ---------- */
test('evolve: Stufe, Höchststufe und Mindestgewicht', () => {
  const a = app(); pet(a, 1); rnd(a, 0.9);
  a.ev('S.pet.weight = 5; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.stage'), 2);
  assert.equal(a.ev('S.stats.maxStage'), 2);
  assert.equal(a.ev('S.pet.weight'), a.ev('baseWeight(2)'), 'Gewicht steigt auf das Stufen-Minimum');
  a.ev('S.pet.weight = 99; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.weight'), 99, 'höheres Gewicht bleibt');
  assert.equal(a.ev('evoQueue.length'), 2);
});

test('evolve: Glanz-Chance (35 %) erst ab Stufe 3 und nur ohne Pflege seit der letzten Entwicklung', () => {
  const a = app();
  pet(a, 2); rnd(a, 0.1); a.ev('S.pet.careSinceEvo = 0; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), true, 'Zufall 0,1 < 0,35 → Glanz');
  assert.equal(a.ev('S.stats.shiny'), 1);
  assert.equal(a.ev('evoQueue[0].shiny'), true);
  pet(a, 2); rnd(a, 0.9); a.ev('S.pet.careSinceEvo = 0; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), false, 'Zufall 0,9 → kein Glanz');
  pet(a, 2); rnd(a, 0.1); a.ev('S.pet.careSinceEvo = 3; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), false, 'mit Pflege seit der letzten Entwicklung: kein Glanz');
  pet(a, 1); rnd(a, 0.1); a.ev('S.pet.careSinceEvo = 0; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), false, 'Stufe 2: noch kein Glanz');
});

test('evolve/devolve: Ergebnis wird je Stufe gemerkt – Rück- und Wiederentwicklung würfeln nie neu', () => {
  const a = app();
  // erst kein Glanz, dann bei erneuter Entwicklung auch dann nicht, wenn der Zufall „Glanz“ sagen würde
  pet(a, 2); rnd(a, 0.9); a.ev('S.pet.careSinceEvo = 0; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.evoMemo[3].sh'), false);
  a.ev('devolve(S.pet); null');
  assert.equal(a.ev('S.pet.stage'), 2);
  rnd(a, 0.1); a.ev('S.pet.careSinceEvo = 0; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), false, 'Ergebnis „kein Glanz“ bleibt');
  // Glanz: bei Rückentwicklung weg (Zähler runter), bei Wiederentwicklung zurück (Zähler hoch), ohne neuen Wurf
  pet(a, 2); a.ev('S.stats.shiny = 0; null'); rnd(a, 0.1); a.ev('S.pet.careSinceEvo = 0; evolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), true);
  assert.equal(a.ev('S.stats.shiny'), 1);
  a.ev('devolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), false, 'Rückentwicklung nimmt den Glanz zurück');
  assert.equal(a.ev('S.stats.shiny'), 0);
  rnd(a, 0.9); a.ev('evolve(S.pet); null');
  assert.equal(a.ev('S.pet.shiny'), true, 'Wiederentwicklung gibt den gemerkten Glanz zurück');
  assert.equal(a.ev('S.stats.shiny'), 1);
});

/* ---------- Pflege-XP & Bindung ---------- */
test('playXP: Tages-Topf für Pflege, Training und Spiele (30 XP), neuer Tag = neuer Topf', () => {
  const a = app(); pet(a);
  assert.equal(a.ev('playXP(20)'), 20);
  assert.equal(a.ev('playXP(20)'), 10, 'nur der Rest bis 30');
  assert.equal(a.ev('playXP(20)'), 0, 'Topf leer');
  assert.equal(a.ev('S.pet.xp'), 30);
  a.ev("S.pet.careXpDay = '2026-11-25'; null");
  assert.equal(a.ev('playXP(5)'), 5, 'neuer Tag: Topf wieder voll');
});

test('addBond: alle 50 Punkte eine Stufe, die 20 × Stufe Münzen schenkt', () => {
  const a = app(); pet(a);
  a.ev('S.pet.bond = 48; addBond(1); null');
  assert.equal(a.ev('S.coins'), 100, 'noch keine neue Stufe');
  a.ev('addBond(1); null');
  assert.equal(a.ev('S.pet.bond'), 50);
  assert.equal(a.ev('S.coins'), 120, 'Stufe 1: +20 Münzen');
  a.ev('S.pet.bond = 99; addBond(1); null');
  assert.equal(a.ev('S.coins'), 160, 'Stufe 2: +40 Münzen');
  pet(a, 0); a.ev('S.pet.bond = 0; addBond(100); null');
  assert.equal(a.ev('S.pet.bond'), 0, 'Ei bekommt keine Bindung');
});

test('addBond (v3.256): Geschenk höchstens 60 Münzen, jede Stufe zahlt nur einmal aus', () => {
  const a = app(); pet(a);
  a.ev('S.pet.bond = 249; addBond(1); null');
  assert.equal(a.ev('S.coins'), 160, 'Stufe 5: 60 statt 100 Münzen');
  a.ev('S.pet.bond = 249; addBond(1); null');
  assert.equal(a.ev('S.coins'), 160, 'Stufe 5 nach Rückgang nochmal erreicht: kein zweites Geschenk');
  a.ev('S.pet.bond = 299; addBond(1); null');
  assert.equal(a.ev('S.coins'), 220, 'Stufe 6: +60');
});

test('Minispiele (v3.256): höchstens GAME_COIN_DAY Münzen am Tag, Laune gibt es trotzdem', () => {
  const a = app(); pet(a, 2, 100); a.ev("S.pet.line = 'glut'; null"); // icPet braucht eine echte Linie
  a.ev("openModal = () => { const d = document.createElement('div'); d.innerHTML = '<button id=\"again\"></button><button id=\"gdone\"></button>'; return d; }; null");
  const cap = a.ev('GAME_COIN_DAY');
  for (let i = 0; i < 5; i++) a.ev("gameResult('guess', 'Test', '', 30, 10, 0, {score: 5}); null");
  assert.equal(a.ev('S.coins'), 100 + cap, 'gedeckelt');
  assert.equal(a.ev('S.gameCoins.n'), cap);
  a.ev("S.gameCoins.d = '2026-11-25'; gameResult('guess', 'Test', '', 30, 10, 0, {score: 5}); null");
  assert.equal(a.ev('S.coins'), 100 + cap + 30, 'neuer Tag: wieder Münzen');
});

test('Sparziel-Bonus (v3.256): nicht am Anlegetag, nur ab 20 €, höchstens einmal am Tag', () => {
  const a = app();
  assert.equal(a.ev(`goalBonusOk({t: 1, c: '2026-11-01'})`), false, 'zu klein');
  assert.equal(a.ev(`goalBonusOk({t: 100, c: '${TODAY}'})`), false, 'heute angelegt');
  assert.equal(a.ev(`goalBonusOk({t: 100, c: '2026-11-01'})`), true);
  assert.equal(a.ev(`goalBonusOk({t: 100})`), true, 'altes Ziel ohne Datum');
  a.ev(`S.goalBonusDay = '${TODAY}'; null`);
  assert.equal(a.ev(`goalBonusOk({t: 100, c: '2026-11-01'})`), false, 'schon ein Bonus heute');
});

test('Abhak-Vorschau (v3.256) stimmt mit der echten Belohnung überein (Serie, Rang, Geld-Kategorie, Zähl-Runden)', () => {
  const a = app(); pet(a, 2, 100); rnd(a, 0.999);
  a.ev(`S.habits = [{id: 'h1', name: 'Laufen', cat: 'fit', type: 'check', rank: 'B', created: new Date(2026, 10, 1).getTime(), log: {}},
    {id: 'h2', name: 'Sparen', cat: 'money', type: 'check', rank: 'C', created: new Date(2026, 10, 1).getTime(), log: {}},
    {id: 'h3', name: 'Wasser', cat: 'health', type: 'count', rank: 'D', created: new Date(2026, 10, 1).getTime(), log: {}}];
    [1, 2, 3, 4].forEach(o => { S.habits[0].log[kAdd(dkey(), -o)] = 1; }); null`);
  for (const id of ['h1', 'h2']) {
    const pv = JSON.parse(a.ev(`JSON.stringify(questRewardPreview(S.habits.find(h => h.id === '${id}')))`));
    a.ev(`(() => { const h = S.habits.find(h => h.id === '${id}'); h.log[dkey()] = 1; grantHabit(h); })(); null`);
    const got = JSON.parse(a.ev(`JSON.stringify(S.habits.find(h => h.id === '${id}').rew[dkey()].list[0])`));
    assert.equal(pv.xp, got.xp, id + ' XP'); assert.equal(pv.coins, got.coins, id + ' Münzen');
  }
  for (let r = 0; r < 3; r++) {
    const pv = JSON.parse(a.ev("JSON.stringify(questRewardPreview(S.habits[2]))"));
    a.ev('(() => { const h = S.habits[2]; h.log[dkey()] = (h.log[dkey()] || 0) + 1; grantHabit(h, true); })(); null');
    const got = JSON.parse(a.ev(`JSON.stringify(S.habits[2].rew[dkey()].list[${r}])`));
    assert.equal(pv.coins, got.coins, 'Runde ' + (r + 1)); assert.equal(pv.xp, got.xp, 'Runde ' + (r + 1) + ' XP');
  }
});

/* ---------- Bedürfnisse ---------- */
test('needs: Grenzwerte und Reihenfolge', () => {
  const a = app(); pet(a);
  assert.equal(a.ev('JSON.stringify(needs(S.pet))'), '[]', 'gesundes Monster braucht nichts');
  a.ev('S.pet.st.hunger = 25; S.pet.st.fun = 25; S.pet.st.hygiene = 35; null');
  assert.equal(a.ev('needs(S.pet).length'), 0, 'genau auf der Grenze: noch nichts');
  a.ev('S.pet.st.hunger = 24; S.pet.st.fun = 24; S.pet.st.hygiene = 34; S.pet.poops = [{x: 1}]; S.pet.sick = true; S.pet.sleeping = true; S.pet.fakeCall = true; null');
  assert.equal(a.ev('needs(S.pet).join()'), 'feed,play,poop,clean,med,light,disc');
  a.ev('S.pet.lightOff = true; null');
  assert.equal(a.ev('needs(S.pet).includes("light")'), false, 'Licht schon aus: kein Licht-Hinweis');
});

test('needs: unterwegs, im Fokus, pausiert, eingefroren, Ei oder tot → keine Meldungen', () => {
  const a = app(); pet(a); a.ev('S.pet.st.hunger = 0; null');
  assert.equal(a.ev('needs(S.pet).length'), 1);
  a.ev('S.trip = {}; null');                         assert.equal(a.ev('needs(S.pet).length'), 0, 'unterwegs'); a.ev('S.trip = null; null');
  a.ev('S.focus = {}; null');                        assert.equal(a.ev('needs(S.pet).length'), 0, 'Fokus'); a.ev('S.focus = null; null');
  a.ev('S.petPause = true; null');                   assert.equal(a.ev('needs(S.pet).length'), 0, 'Pause'); a.ev('S.petPause = false; null');
  a.ev('S.pet.frozenUntil = now() + 1e6; null');     assert.equal(a.ev('needs(S.pet).length'), 0, 'eingefroren'); a.ev('S.pet.frozenUntil = 0; null');
  a.ev('S.pet.dead = true; null');                   assert.equal(a.ev('needs(S.pet).length'), 0, 'tot'); a.ev('S.pet.dead = false; null');
  a.ev('S.pet.stage = 0; null');                     assert.equal(a.ev('needs(S.pet).length'), 0, 'Ei');
  assert.equal(a.ev('needs(null).length'), 0, 'kein Monster');
});
