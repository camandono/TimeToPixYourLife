'use strict';
/* v3.334 (Ideen-Runde 1 · D3.2): Build-Log – Wochenbericht jeden Sonntag ab 18 Uhr (66-build-log.js). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true;
    S.habits = ['a', 'b'].map(id => ({id, name: id, cat: 'fit', type: 'check', rank: 'C', days: [], created: new Date(2026, 10, 1).getTime(), log: {}, checklist: []})); null`);
  return a;
}
const MON = '2026-11-23';   // Woche 23.–29.11.2026, Sonntag 29.11.
const T = (d, h, m = 0) => new Date(2026, 10, d, h, m).getTime();
const fill = (a, days) => a.ev(`for (let i = 0; i < 7; i++) { const d = kAdd('${MON}', i); if (${JSON.stringify(days)}.includes(i)) { S.habits[0].log[d] = 1; S.habits[1].log[d] = 1; } } null`);

test('Fälligkeit: Sonntag ab 18:00 die laufende Woche, vorher die Woche davor', async () => {
  const a = await app();
  assert.equal(a.ev(`buildDueMon(${T(29, 17, 59)})`), '2026-11-16');
  assert.equal(a.ev(`buildDueMon(${T(29, 18, 0)})`), MON);
  assert.equal(a.ev(`buildDueMon(${T(30, 9)})`), MON, 'Montag danach: noch dieselbe Woche');
  assert.equal(a.ev(`buildDueMon(${T(28, 20)})`), '2026-11-16', 'Samstag');
});

test('Einstufung: erfolgreich ≥ 80 %, teilweise 50–79 %, Warnungen < 50 %, Wartungsfenster im Schonmodus', async () => {
  const a = await app();
  fill(a, [0, 1, 2, 3, 4, 5]); let R = J(a, `buildReport('${MON}')`);
  assert.equal(R.title, 'BUILD ERFOLGREICH'); assert.match(R.line, /6\/7 Tage · 1 Warnung$/);
  a.ev(`S.habits.forEach(h => h.log = {}); null`); fill(a, [0, 1, 2, 3]); R = J(a, `buildReport('${MON}')`);
  assert.equal(R.title, 'BUILD TEILWEISE'); assert.match(R.line, /4\/7 Tage · 3 Warnungen/);
  a.ev(`S.habits.forEach(h => h.log = {}); S.habits.push({id: 'c', name: 'Steuer', cat: 'money', type: 'once', due: '2026-11-25', created: 0, log: {}, checklist: []}); null`); fill(a, [0]); R = J(a, `buildReport('${MON}')`);
  assert.equal(R.title, 'BUILD MIT WARNUNGEN'); assert.match(R.line, /1\/7 Tage · 7 Warnungen/, '6 verpasste Tage + 1 überfällige Quest');
  a.ev(`S.hard['2026-11-25'] = true; null`); R = J(a, `buildReport('${MON}')`);
  assert.equal(R.title, 'WARTUNGSFENSTER'); assert.doesNotMatch(R.line, /Warnung/);
  for (const k of ['ok', 'part', 'warn', 'maint']) for (const s of J(a, `BUILD_END.${k}`)) assert.ok(s.length > 10 && !/schlecht|versagt|faul/i.test(s), 'motivierend: ' + s);
});

test('Ein Bericht pro Woche, still bei Snake/Fokus/Intro, Logbuch-Eintrag und ruhige Karte statt Popup', async () => {
  const a = await app();
  fill(a, [0, 1, 2, 3, 4, 5, 6]);
  a.ev(`S.focus = {t0: now()}; null`);
  assert.equal(J(a, `buildTick(${T(29, 19)})`), null, 'nicht während Fokus');
  a.ev(`S.focus = null; null`);
  const R = J(a, `buildTick(${T(29, 19)})`);
  assert.equal(R.mon, MON); assert.equal(R.title, 'BUILD ERFOLGREICH');
  assert.equal(J(a, `buildTick(${T(30, 10)})`), null, 'nur einmal pro Woche');
  assert.equal(J(a, `S.saga.log.filter(e => e.k === 'build').length`), 1);
  assert.match(J(a, `S.saga.log.find(e => e.k === 'build').txt`), /^BUILD ERFOLGREICH · Woche 23\.11\.–29\.11\.: 7\/7 Tage/);
  assert.equal(a.ev(`!!document.getElementById('mod')`), false, 'kein Popup');
  assert.match(a.ev(`buildDeskCard()`), /class="rbuild ok" data-app="log"/);
  a.ev(`const d = document.createElement('div'); document.body.appendChild(d); logRender(d); null`);
  assert.equal(a.ev(`buildDeskCard()`), '', 'nach dem Lesen keine Karte mehr');
  // vor dem ersten Quest: kein Bericht
  a.ev(`S.saga = sagaDefault(); S.saga.introDone = true; S.habits.forEach(h => h.created = new Date(2026, 11, 1).getTime()); null`);
  assert.equal(J(a, `buildTick(${T(29, 19)})`), null);
});
