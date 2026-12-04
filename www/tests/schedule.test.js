'use strict';
/* Wiederholungsregeln (src/js/77-repeat-skip.js: schedRule, weekStartK, monthDueK, yearDueK, nextDueK, repLabel).
   Die Uhr wird auf Donnerstag, 26.11.2026, 12:00 eingefroren. Woche = Mo 23.11. – So 29.11.
   dkey() hängt nur an Date.now(), darum reicht es, das zu ersetzen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

const TODAY = '2026-11-26';
function app(now = [2026, 10, 26, 12]) {
  const a = bootApp(); cleanup.push(a);
  a.ev(`Date.now = () => new Date(${now.join(',')}).getTime()`);
  return a;
}
/** Quest bauen: type 'daily' (abhaken), log = {Tag: 1} */
const H = (extra = {}) => Object.assign({ id: 'q', type: 'daily', days: [], log: {} }, extra);
const logOf = (...days) => Object.fromEntries(days.map(d => [d, 1]));
const sr = (a, h, k) => a.ev(`schedRule(${JSON.stringify(h)}, ${JSON.stringify(k)})`);

test('Uhr ist eingefroren: heute = 26.11.2026', () => {
  const a = app();
  assert.equal(a.ev('dkey()'), TODAY);
});

test('Tagesstart: vor dem Tageswechsel zählt noch der Vortag', () => {
  const a = app([2026, 10, 27, 2]);          // 27.11., 02:00 Uhr
  a.ev('S.settings.dayStart = 4');
  assert.equal(a.ev('dkey()'), '2026-11-26');
  a.ev('S.settings.dayStart = 0');
  assert.equal(a.ev('dkey()'), '2026-11-27');
});

test('Wochentage: leer = täglich, sonst nur die gewählten (0 = So)', () => {
  const a = app();
  assert.equal(sr(a, H(), '2026-11-24'), true);
  const montagMittwoch = H({ days: [1, 3] });
  assert.equal(sr(a, montagMittwoch, '2026-11-23'), true, 'Mo');
  assert.equal(sr(a, montagMittwoch, '2026-11-24'), false, 'Di');
  assert.equal(sr(a, montagMittwoch, '2026-11-25'), true, 'Mi');
  assert.equal(sr(a, H({ days: [0] }), '2026-11-29'), true, 'Sonntag ist 0');
});

test('Ein bereits erledigter Tag zählt immer als geplant, auch wenn er nicht dran war', () => {
  const a = app();
  assert.equal(sr(a, H({ days: [1], log: logOf('2026-11-24') }), '2026-11-24'), true);
});

test('Überspringen: der Tag ist weg, Nachbartage nicht; Erledigt schlägt Überspringen', () => {
  const a = app();
  const h = H({ skip: [TODAY] });
  assert.equal(sr(a, h, TODAY), false);
  assert.equal(sr(a, h, '2026-11-25'), true);
  assert.equal(sr(a, H({ skip: [TODAY], log: logOf(TODAY) }), TODAY), true);
});

test('Einmalig: offen, verschoben, erledigt', () => {
  const a = app();
  assert.equal(sr(a, H({ type: 'once' }), TODAY), true);
  const snoozed = H({ type: 'once', snooze: '2026-11-27' });
  assert.equal(sr(a, snoozed, TODAY), false, 'bis morgen weg');
  assert.equal(sr(a, snoozed, '2026-11-27'), true, 'ab dem Stichtag wieder offen');
  const done = H({ type: 'once', doneDate: '2026-11-20' });
  assert.equal(sr(a, done, '2026-11-20'), true);
  assert.equal(sr(a, done, TODAY), false, 'an anderen Tagen nicht mehr');
});

test('Wochenanfang: Montag, auch über Monats- und Jahresgrenzen', () => {
  const a = app();
  const ws = k => a.ev(`weekStartK(${JSON.stringify(k)})`);
  assert.equal(ws('2026-11-23'), '2026-11-23', 'Montag bleibt Montag');
  assert.equal(ws('2026-11-29'), '2026-11-23', 'Sonntag gehört zur Woche davor');
  assert.equal(ws('2026-12-01'), '2026-11-30', 'Monatsgrenze');
  assert.equal(ws('2027-01-01'), '2026-12-28', 'Jahresgrenze');
});

test('X× pro Woche: Ziel erreicht = Rest der Woche frei', () => {
  const a = app();
  const zwei = H({ rep: { m: 'week', n: 3 }, log: logOf('2026-11-23', '2026-11-24') });
  assert.equal(sr(a, zwei, TODAY), true, '2 von 3 – heute noch offen');
  const drei = H({ rep: { m: 'week', n: 3 }, log: logOf('2026-11-23', '2026-11-24', '2026-11-25') });
  assert.equal(sr(a, drei, TODAY), false, '3 von 3 – heute frei');
  assert.equal(sr(a, drei, '2026-11-27'), false, 'Freitag auch frei');
  assert.equal(sr(a, drei, '2026-11-30'), true, 'neue Woche, wieder offen');
});

test('X× pro Woche: vergangene Tage gelten erst am Sonntag als verpasst', () => {
  const a = app();
  const h = H({ rep: { m: 'week', n: 3 } });
  assert.equal(sr(a, h, '2026-11-24'), false, 'Dienstag der laufenden Woche: noch nicht verpasst');
  assert.equal(sr(a, h, '2026-11-22'), true, 'Sonntag der Vorwoche ohne Ziel: verpasst');
  const geschafft = H({ rep: { m: 'week', n: 3 }, log: logOf('2026-11-16', '2026-11-17', '2026-11-18') });
  assert.equal(sr(a, geschafft, '2026-11-22'), false, 'Vorwoche mit Ziel: nicht verpasst');
  assert.equal(sr(a, h, '2026-11-27'), true, 'Zukunft ist offen');
});

test('X× pro Woche: weekInfo und Beschriftung', () => {
  const a = app();
  const h = H({ rep: { m: 'week', n: 3 }, log: logOf('2026-11-23', TODAY) });
  const info = a.ev(`weekInfo(${JSON.stringify(h)})`);
  assert.deepEqual({ n: info.n, c: info.c, left: info.left, daysLeft: info.daysLeft }, { n: 3, c: 2, left: 1, daysLeft: 4 });
  assert.equal(a.ev(`repLabel(${JSON.stringify(h)})`), '3× pro Woche · 2/3');
});

test('Alle X Tage: nächster Termin X Tage nach dem letzten Erledigen', () => {
  const a = app();
  const h = H({ rep: { m: 'every', n: 3 }, log: logOf('2026-11-24') });
  assert.equal(sr(a, h, '2026-11-25'), false);
  assert.equal(sr(a, h, '2026-11-26'), false);
  assert.equal(sr(a, h, '2026-11-27'), true, 'drei Tage später');
  assert.equal(sr(a, h, '2026-11-24'), true, 'der Tag des Erledigens selbst');
});

test('Alle X Tage: n wird auf 2–60 begrenzt', () => {
  const a = app();
  const log = logOf('2026-11-25');
  assert.equal(sr(a, H({ rep: { m: 'every', n: 1 }, log }), TODAY), false, 'n=1 wird 2');
  assert.equal(sr(a, H({ rep: { m: 'every', n: 0 }, log }), TODAY), false, 'n=0 wird 2');
  assert.equal(sr(a, H({ rep: { m: 'every', n: 100 }, log: logOf('2026-10-01') }), TODAY), false, 'n=100 wird 60: 56 Tage her → noch nicht');
  assert.equal(sr(a, H({ rep: { m: 'every', n: 100 }, log: logOf('2026-09-26') }), TODAY), true, '61 Tage her → fällig');
});

test('nextDueK: nächster geplanter Tag ab morgen', () => {
  const a = app();
  const h = H({ rep: { m: 'every', n: 3 }, log: logOf(TODAY) });
  assert.equal(a.ev(`nextDueK(${JSON.stringify(h)}, ${JSON.stringify(TODAY)})`), '2026-11-29');
  const nie = H({ type: 'once', doneDate: '2026-11-01' });
  assert.equal(a.ev(`nextDueK(${JSON.stringify(nie)}, ${JSON.stringify(TODAY)})`), null, 'erledigte Einmal-Quest: kein nächster Termin');
});

test('Monatlich: kurzer Monat → letzter Tag, Schaltjahr, offen bis erledigt', () => {
  const a = app();
  const due = (h, k) => a.ev(`monthDueK(${JSON.stringify(h)}, ${JSON.stringify(k)})`);
  const m31 = H({ rep: { m: 'month', d: 31 } });
  assert.equal(due(m31, '2026-11-10'), '2026-11-30', 'November hat 30 Tage');
  assert.equal(due(m31, '2027-02-10'), '2027-02-28', 'Februar 2027');
  assert.equal(due(m31, '2028-02-10'), '2028-02-29', 'Schaltjahr 2028');
  assert.equal(due(H({ rep: { m: 'month', d: 0 } }), '2026-11-10'), '2026-11-01', 'ungültiger Tag wird 1.');
  assert.equal(sr(a, m31, '2026-11-29'), false, 'vor dem Stichtag');
  assert.equal(sr(a, m31, '2026-11-30'), true, 'am Stichtag');
  const d5 = H({ rep: { m: 'month', d: 5 } });
  assert.equal(sr(a, d5, '2026-11-20'), true, 'bleibt offen, solange nicht erledigt');
  const d5done = H({ rep: { m: 'month', d: 5 }, log: logOf('2026-11-10') });
  assert.equal(sr(a, d5done, '2026-11-20'), false, 'erledigt → für diesen Monat frei');
  assert.equal(sr(a, d5done, '2026-12-04'), false, 'Dezember vor dem 5.');
  assert.equal(sr(a, d5done, '2026-12-05'), true, 'Dezember ab dem 5. wieder offen');
});

test('Jährlich: Stichtag, 29.2. in Nicht-Schaltjahren, offen bis erledigt', () => {
  const a = app();
  const due = (h, k) => a.ev(`yearDueK(${JSON.stringify(h)}, ${JSON.stringify(k)})`);
  const weihnacht = H({ rep: { m: 'year', md: '12-25' } });
  assert.equal(sr(a, weihnacht, '2026-12-24'), false);
  assert.equal(sr(a, weihnacht, '2026-12-25'), true);
  assert.equal(sr(a, weihnacht, '2026-12-27'), true, 'offen, bis erledigt');
  const erledigt = H({ rep: { m: 'year', md: '12-25' }, log: logOf('2026-12-25') });
  assert.equal(sr(a, erledigt, '2026-12-26'), false, 'erledigt → frei');
  assert.equal(sr(a, erledigt, '2027-01-02'), false, 'neues Jahr: Stichtag noch nicht erreicht');
  const schalt = H({ rep: { m: 'year', md: '02-29' } });
  assert.equal(due(schalt, '2026-06-01'), '2026-02-28', '2026 ist kein Schaltjahr');
  assert.equal(due(schalt, '2028-06-01'), '2028-02-29', '2028 ist ein Schaltjahr');
});

test('Beschriftungen der Wiederholung', () => {
  const a = app();
  const lbl = h => a.ev(`repLabel(${JSON.stringify(h)})`);
  assert.equal(lbl(H()), 'Täglich');
  assert.equal(lbl(H({ days: [3, 1] })), 'Mo Mi', 'Montag zuerst, Sonntag zuletzt');
  assert.equal(lbl(H({ days: [0, 6] })), 'Sa So');
  assert.equal(lbl(H({ rep: { m: 'every', n: 3 } })), 'Alle 3 Tage');
  assert.equal(lbl(H({ rep: { m: 'month', d: 31 } })), 'Monatlich am 31.');
  assert.equal(lbl(H({ rep: { m: 'year', md: '12-25' } })), 'Jährlich am 25.12.');
});
