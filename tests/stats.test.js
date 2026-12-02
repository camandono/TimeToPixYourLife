'use strict';
/* Statistik v3.139: Zeitraum als Kalender-Abschnitt (Heute · Woche · Monat · Gesamt) und Überblick.
   Uhr eingefroren auf Fr 27.11.2026 15:00. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

/** App mit zwei täglichen Quests seit 1.10.2026 und Quest-Ereignissen (gestern 10 + 18 Uhr, heute 10 Uhr). */
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 27, 15).getTime()');
  a.ev(`S.settings.dayStart = 0; S.restDays = []; S.foes = []; S.settings.stat = {};
    S.pet = newPet('glut'); S.pet.name = 'Funki'; S.pet.stage = 3; S.pet.xp = 300;
    const c = new Date(2026, 9, 1).getTime();
    S.habits = [{id: 'qa', name: 'Laufen', cat: 'fit', type: 'check', rank: 'C', created: c, log: {}}, {id: 'qb', name: 'Lesen', cat: 'learn', type: 'check', rank: 'C', created: c, log: {}}];
    const ev = (d, h, hid) => ({t: new Date(d + 'T' + String(h).padStart(2, '0') + ':00:00').getTime(), d, k: 'quest', hid, cat: hid === 'qa' ? 'fit' : 'learn', rank: 'C', xp: 15, coins: 5});
    S.events = [ev('2026-11-26', 10, 'qa'), ev('2026-11-26', 18, 'qb'), ev('2026-11-27', 10, 'qa'),
      {t: new Date(2026, 10, 20).getTime(), d: '2026-11-20', k: 'evolve', pet: 'Funki', stage: 3}];
    S.habits[0].log = {'2026-11-26': 1, '2026-11-27': 1}; S.habits[1].log = {'2026-11-26': 1};
    _qeCache = {n: -1, list: []}; _stAggMemo = null; null`);
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

test('Zeiträume: Woche Mo–So, Monat ganz, Tage nur bis heute', () => {
  const a = app();
  const w = J(a, `(() => { const R = stPeriod('week', 0); return {s: R.start, e: R.end, n: R.days.length, full: R.full.length}; })()`);
  assert.deepEqual(w, {s: '2026-11-23', e: '2026-11-29', n: 5, full: 7});
  const m = J(a, `(() => { const R = stPeriod('month', 1); return {s: R.start, e: R.end, n: R.days.length, t: R.title}; })()`);
  assert.deepEqual(m, {s: '2026-10-01', e: '2026-10-31', n: 31, t: 'Oktober 2026'});
  assert.equal(J(a, `stPeriod('day', 1).days[0]`), '2026-11-26');
  assert.equal(J(a, `stPeriod('day', 1).title`), 'Gestern');
});

test('Vergleich: gleiche Anzahl Tage am Anfang des vorherigen Abschnitts', () => {
  const a = app();
  assert.deepEqual(J(a, `stPrevDays(stPeriod('week', 0))`), ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20']);
  assert.deepEqual(J(a, `stPrevDays(stPeriod('day', 0))`), ['2026-11-26']);
  assert.equal(J(a, `stPrevDays(stPeriod('all', 0))`), null);
});

test('Heute wird mit gestern bis zur gleichen Uhrzeit verglichen (nicht mit dem ganzen Tag)', () => {
  const a = app();
  a.ev(`stPrefs().per = 'day'; stPrefs().off = 0; statsModal('over'); null`);
  const html = a.ev(`document.querySelector('.stwrap').innerHTML`);
  // gestern bis 15 Uhr: 1 Quest (10 Uhr) – heute ebenfalls 1 → gleich viele
  assert.match(html, /genauso viele Quests wie gestern um diese Zeit \(1\)/);
  assert.match(html, /Quests heute/);
  assert.match(html, /1 von 2 erledigt/);
});

test('Überblick zeigt in allen Zeiträumen und beim Zurückblättern ohne Fehler', () => {
  const a = app();
  const res = J(a, `(() => { const out = []; for (const per of ['day', 'week', 'month', 'all']) for (const off of [0, 1]) for (const [tab] of ST_TABS) { const P = stPrefs(); P.per = per; P.off = off; try { statsModal(tab); out.push(document.querySelector('.stwrap') ? 'ok' : 'leer ' + per + tab); } catch (e) { out.push('FEHLER ' + per + off + tab + ': ' + e.message); } } return out.filter(x => x !== 'ok'); })()`);
  assert.deepEqual(res, []);
  assert.deepEqual(a.jsErrors, []);
});

test('Überblick Monat: Kennzahlen, beste/schwächste Quest und Werdegang', () => {
  const a = app();
  a.ev(`stPrefs().per = 'month'; stPrefs().off = 0; statsModal('over'); null`);
  const html = a.ev(`document.querySelector('.stwrap').innerHTML`);
  assert.match(html, /Serie aktuell/);
  assert.match(html, /Beste und schwächste Quest/);
  assert.match(html, /Laufen/);
  assert.match(html, /Funki erreicht Stufe 3/);
  assert.match(html, /Monat im Kalender/);
});

test('◀ blättert zurück, ▶ wieder vor, nicht über heute hinaus', () => {
  const a = app();
  a.ev(`S.events.unshift({t: new Date(2026, 8, 1).getTime(), d: '2026-09-01', k: 'feed'}); stPrefs().per = 'week'; stPrefs().off = 0; statsModal('over'); null`);
  assert.equal(a.ev(`document.querySelector('#stnext').disabled`), true);
  a.ev(`document.querySelector('#stprev').click(); null`);
  assert.match(a.ev(`document.querySelector('.stnav b').textContent`), /Letzte Woche · 16\.11\.–22\.11\./);
  a.ev(`document.querySelector('#stnext').click(); null`);
  assert.match(a.ev(`document.querySelector('.stnav b').textContent`), /Diese Woche/);
});

test('Alter Zeitraum aus früheren Versionen wird übernommen', () => {
  const a = app();
  assert.equal(J(a, `(() => { S.settings.stat = {range: 7, tab: 'dash'}; return stPrefs().per; })()`), 'week');
  assert.equal(J(a, `(() => { S.settings.stat = {range: 0}; return stPrefs().per; })()`), 'all');
  assert.equal(J(a, `(() => { S.settings.stat = {range: 90}; return stPrefs().per; })()`), 'month');
});
