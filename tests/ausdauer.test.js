'use strict';
/* v3.359 (Sammelauftrag B1/B2): Ausdauer aus Quests + Kraftzirkel im Training. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; S.pet.st.energy = 90; closeModal(); S.created = Date.now(); S.stamina = {v:0,day:'',done:[],last:'',tr:[]};
    S.habits = [{id:'f1',cat:'fit',rew:{}},{id:'f2',cat:'fit',rew:{}},{id:'f3',cat:'fit',rew:{}},{id:'f4',cat:'fit',rew:{}},
      {id:'o1',cat:'work',rew:{}},{id:'o2',cat:'work',rew:{}},{id:'o3',cat:'work',rew:{}},{id:'o4',cat:'work',rew:{}},{id:'o5',cat:'work',rew:{}}]; null`);
  return a;
}
const tick = (a, ids, d = 'dkey()') => a.ev(`S.stats.totalDone = (S.stats.totalDone||0) + 1; ${JSON.stringify(ids)}.forEach(id => S.habits.find(h => h.id === id).rew[${d}] = {n:1}); null`);

test('B2: Fitness +2 (max 3), andere +0,5 (max 4), Training +1 einmal am Tag, Haken zurück zieht ab', async () => {
  const a = await app();
  assert.equal(J(a, `stamCalc()`), 0);
  tick(a, ['f1', 'f2', 'f3', 'f4']); assert.equal(J(a, `stamCalc()`), 6, 'Fitness höchstens 3 am Tag');
  tick(a, ['o1', 'o2', 'o3', 'o4', 'o5']); assert.equal(J(a, `stamCalc()`), 8, 'andere höchstens +2');
  a.ev(`stamTrainDone(); stamTrainDone(); null`); assert.equal(J(a, `stamCalc()`), 9, 'Training nur einmal am Tag');
  a.ev(`S.habits.forEach(h => delete h.rew[dkey()]); S.stats.totalDone++; null`); assert.equal(J(a, `stamCalc()`), 1, 'zurückgenommene Haken zählen nicht mehr');
});

test('B2: Tag ohne Quest kostet 1, Wochenziel 15 gibt einmal +5, Ausflug wird länger', async () => {
  const a = await app();
  a.ev(`S.created = Date.now() - 3 * 864e5; null`);
  tick(a, ['f1'], 'kAdd(dkey(), -3)');
  assert.equal(J(a, `stamCalc()`), 0, '2 vergangene leere Tage ziehen die 2 Punkte wieder ab');
  a.ev(`S.created = Date.now(); S.stats.totalDone++; null`);
  // 16 Quests in dieser Woche, alle heute: nur 3 Fitness + 4 andere zählen einzeln, Wochenziel braucht 15 Haken
  a.ev(`for (let i = 0; i < 12; i++) S.habits.push({id:'x'+i,cat:'work',rew:{[dkey()]:{n:1}}}); null`);
  tick(a, ['f1', 'f2', 'f3', 'o1']);
  assert.equal(J(a, `stamCalc()`), 6 + 2 + 5);
  assert.equal(J(a, `stamWalkMs()`), J(a, `WALK_CFG.dur`) + Math.round(13 * 0.6) * 60000);
  a.ev(`S.stamina.tr = []; for (let i = 0; i < 400; i++) S.stamina.tr.push('x'+i); S.stats.totalDone++; null`);
  assert.ok(J(a, `stamCalc()`) <= 100);
});

test('B1: Training hat Kraftzirkel und Yoga, ohne Emojis, mit Ausdauer-Anzeige und Combo', async () => {
  const a = await app();
  a.ev(`trainModal(); null`);
  assert.deepEqual(J(a, `[...document.querySelectorAll('#modalRoot [data-ex]')].map(b => b.dataset.ex)`), ['kraft', 'yoga']);
  assert.equal(J(a, `!!document.querySelector('#modalRoot .stambox .stambar')`), true);
  assert.equal(J(a, `/\\p{Extended_Pictographic}/u.test(document.getElementById('modalRoot').textContent + JSON.stringify(EXERCISES))`), false);
  assert.deepEqual(J(a, `Array.from({length: 8}, (_, i) => kzMode(i))`), ['hantel', 'hantel', 'seil', 'seil', 'hantel', 'hantel', 'seil', 'seil']);
  a.ev(`trainRun('kraft'); null`);
  assert.equal(J(a, `!!document.getElementById('kzcombo') && !!document.getElementById('rzone')`), true);
  // 12 Treffer: Zeiger in die Zone setzen (Hantel) bzw. Seilphase treffen
  for (let i = 0; i < 12; i++) {
    a.ev(`(() => { const T = _tr; T.act = 0; if (kzMode(T.rep) === 'hantel') T.ptr = (T.zone[0] + T.zone[1]) / 2; else T.ph0 = now() - 0.25 * 700 / (1 + .15 * Math.floor(T.combo / 5)); document.getElementById('trtap').click(); })(); null`);
  }
  assert.equal(J(a, `_tr.done`), true);
  assert.equal(J(a, `_tr.best`), 12);
  assert.equal(J(a, `S.stamina.tr.includes(dkey())`), true);
  assert.match(J(a, `document.getElementById('trm2').textContent`), /Ausdauer \+1/);
});
