'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal } = require('./helpers/app');

const cleanup = [];
const app = opts => { const a = bootApp(opts); cleanup.push(a); return a; };
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) {} }));

test('Alter Spielstand (v3.84) lädt vollständig und ohne Fehler', () => {
  const a = app({ local: legacyLocal() });
  assert.equal(a.ev('S.pet.name'), 'Funki');
  assert.equal(a.ev('S.habits.length'), 14);
  assert.ok(a.ev('S.events.length') >= 643, 'keine Ereignisse gehen verloren');
  assert.equal(a.ev('S.events.slice(0, 643).every((e, i) => e.t === ' + JSON.stringify(JSON.parse(require('./helpers/app').FX('legacy-3.84/ev.json'))[0].t) + ' || i > 0)'), true);
  assert.equal(a.ev('S.coins'), 3200, 'identisch zum Original: 2500 + Erfolgs-Münzen beim Start');
  assert.equal(a.ev('S.schema'), a.ev('SCHEMA_V'), 'Schema-Version wird auf die aktuelle Version gesetzt');
  assert.ok(a.ev('S.schema') >= 4, 'Migrationen bis v4 (v3.203 Gegner-Name, v3.232 Tastenklang) sind gelaufen');
  assert.equal(a.ev('S.settings.keyset'), 'klack', 'Migration v4 legt Tastenklang-Einstellung an');
  assert.equal(a.ev('LOAD_NOTE'), '');
  assert.equal(a.ev('ERRLOG.filter(x => /^(load|saveNow|hook|window|unhandled)/.test(x.w)).length'), 0);
  assert.deepEqual(a.jsErrors, []);
});

test('Speichern und neu Laden ergibt denselben Stand', () => {
  const a = app({ local: legacyLocal() });
  a.ev('S.coins = 4321; track("probe"); saveNow()');
  const b = app({ local: { pixelyou_v1: a.ls('pixelyou_v1'), pixelyou_v1_ev: a.ls('pixelyou_v1_ev') } });
  assert.equal(b.ev('S.coins'), 4321);
  assert.equal(b.ev('S.events.filter(e => e.k === "probe").length'), 1);
});

test('REGRESSION: Ereignisse werden auch nach dem 40.000er-Limit gespeichert', () => {
  const evs = Array.from({ length: 40000 }, (_, i) => ({ t: 1700000000000 + i * 1000, d: '2026-01-01', k: 'alt' }));
  const a = app({ local: { pixelyou_v1: legacyLocal().pixelyou_v1, pixelyou_v1_ev: JSON.stringify(evs) } });
  assert.equal(a.ev('S.events.length'), 40000);
  a.ev('for (let i = 0; i < 500; i++) track("NEU"); saveNow()');
  const saved = JSON.parse(a.ls('pixelyou_v1_ev'));
  assert.equal(saved.length, 40000);
  assert.equal(saved.filter(e => e.k === 'NEU').length, 500, 'alle 500 neuen Ereignisse müssen gespeichert sein');
});

test('Defekter Spielstand ohne Sicherheitskopie: Original wird gerettet, nicht überschrieben', () => {
  const kaputt = '{"coins":150,"habits":[{"id":1,"name":"Sport"}';
  const a = app({ local: { pixelyou_v1: kaputt } });
  assert.equal(a.ev('LOAD_NOTE'), 'lost');
  assert.equal(a.ls('pixelyou_v1_corrupt'), kaputt, 'Original liegt unter *_corrupt');
  a.ev('saveNow()');
  assert.equal(a.ls('pixelyou_v1_corrupt'), kaputt, 'bleibt auch nach dem nächsten Speichern erhalten');
  assert.equal(a.ls('pixelyou_v1_prev'), null, 'defekter Stand darf nie zur Sicherheitskopie werden');
});

test('Defekter Spielstand mit Sicherheitskopie: Kopie wird geladen', () => {
  const gut = legacyLocal().pixelyou_v1;
  const a = app({ local: { pixelyou_v1: '{kaputt', pixelyou_v1_prev: gut, pixelyou_v1_ev: legacyLocal().pixelyou_v1_ev } });
  assert.equal(a.ev('LOAD_NOTE'), 'prev');
  assert.equal(a.ev('S.pet.name'), 'Funki');
  assert.equal(a.ev('S.habits.length'), 14);
  assert.equal(a.ls('pixelyou_v1_corrupt'), '{kaputt');
});

test('Sicherheitskopie wird angelegt und entspricht dem zuvor gespeicherten Stand', () => {
  const a = app({ local: legacyLocal() });
  a.ev('S.coins = 777; saveNow()');           // erste Speicherung der Sitzung rotiert den alten Stand nach _prev
  const prev = JSON.parse(a.ls('pixelyou_v1_prev'));
  assert.equal(prev.coins, 2500, '_prev enthält den Stand von VOR der Änderung');
  assert.equal(JSON.parse(a.ls('pixelyou_v1')).coins, 777);
});

test('Defekte Ereignisliste wird gerettet statt stumm überschrieben', () => {
  const a = app({ local: { pixelyou_v1: legacyLocal().pixelyou_v1, pixelyou_v1_ev: '[{"t":1,' } });
  assert.equal(a.ls('pixelyou_v1_ev_corrupt'), '[{"t":1,');
  assert.equal(a.ev('S.events.length >= 0'), true);
});

test('Migrationen: laufen einmalig, in Reihenfolge, Fehler blockieren nicht', () => {
  const a = app();
  const r = a.ev(`(() => { const log = []; const state = {};
    const list = [{v: 3, run: () => log.push(3)}, {v: 1, run: () => log.push(1)}, {v: 2, name: 'kaputt', run: () => { throw new Error('boom'); }}, {v: 4, run: () => log.push(4)}];
    const done = runMigrations(state, 1, list); return JSON.stringify({log, done}); })()`);
  assert.deepEqual(JSON.parse(r), { log: [3, 4], done: [3, 4] }, 'v1 übersprungen (schon erledigt), v2 fehlerhaft aber v3/v4 laufen');
  assert.ok(a.ev('ERRLOG.some(x => x.w.startsWith("migration v2"))'), 'Fehler der Migration wurde protokolliert');
});
