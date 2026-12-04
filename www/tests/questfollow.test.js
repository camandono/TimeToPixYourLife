'use strict';
/* v3.140: Nachmeldungen zu einer Quest (Fundstück, Wunderbohne, Treffer, Schatztruhe, Boss besiegt) kommen nacheinander –
   erst Hinweise, dann Fenster; ein Fenster wartet, bis keins mehr offen ist. setTimeout wird mitgeschrieben statt zu warten. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`globalThis.__T = 1e12; Date.now = () => __T; globalThis.__to = []; setTimeout = (f, ms) => { __to.push({f, ms}); return __to.length; };
    _qFollow = []; _qFollowT = 0; _qFollowNext = 0; globalThis.__log = []; toast = m => __log.push('toast:' + m.replace(/<[^>]+>/g, '')); null`);
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const step = a => a.ev(`(() => { const t = __to.filter(x => x.f === questFollowRun).pop(); __to = __to.filter(x => x.f !== questFollowRun); __T += t ? t.ms : 0; if (t) t.f(); return !!t; })()`);

test('Hinweise vor Fenstern, in Reihenfolge, je eins pro Takt', () => {
  const a = app();
  a.ev(`closeModal(); questFollow('modal', () => __log.push('modal:Truhe')); questFollow('toast', () => toast('A')); questFollow('toast', () => toast('B')); null`);
  assert.deepEqual(J(a, '__log'), []);
  step(a); assert.deepEqual(J(a, '__log'), ['toast:A']);
  step(a); assert.deepEqual(J(a, '__log'), ['toast:A', 'toast:B']);
  step(a); assert.deepEqual(J(a, '__log'), ['toast:A', 'toast:B', 'modal:Truhe']);
  assert.equal(step(a), false);
});

test('Fenster wartet auf ein offenes Fenster, nach 60 s kommt der Ersatz-Hinweis', () => {
  const a = app();
  a.ev(`openModal('Etwas anderes', '<p>x</p>'); questFollow('modal', () => __log.push('modal:Truhe'), 'Truhe als Hinweis'); null`);
  step(a); assert.deepEqual(J(a, '__log'), []);
  a.ev('__T += 6e4; null'); step(a);
  assert.deepEqual(J(a, '__log'), ['toast:Truhe als Hinweis']);
});

test('Quest mit Fundstück, Wunderbohne und 7-Tage-Truhe: zuerst nur die Quest-Meldung', () => {
  const a = app();
  a.ev(`closeModal(); S.pet = newPet('glut'); S.pet.stage = 2; S.pet.xp = STAGE_XP[2]; S.foes = []; S.restDays = []; S.hard = {}; Math.random = () => 0;
    const h = {id: 'q1', name: 'Laufen', cat: 'fit', type: 'check', rank: 'C', created: __T - 30 * 864e5, log: {}};
    for (let i = 0; i <= 7; i++) h.log[kAdd(dkey(), -i)] = 1; S.habits = [h]; grantHabit(h, false); null`);
  const log = J(a, '__log');
  assert.equal(log.length, 1); assert.match(log[0], /QUEST!/);
  assert.equal(a.ev(`!!document.querySelector('#modalRoot .sheet')`), false);
  for (let i = 0; i < 6 && step(a); i++);
  const after = J(a, '__log');
  assert.ok(after.some(x => /Fundstück/.test(x)), 'Fundstück folgt');
  assert.ok(after.some(x => /Wunderbohne/.test(x)), 'Wunderbohne folgt');
  assert.match(a.ev(`document.querySelector('#modalRoot .sheet h2') ? document.querySelector('#modalRoot .sheet h2').textContent : ''`), /Schatztruhe/);
});
