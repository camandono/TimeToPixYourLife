'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal, FX } = require('./helpers/app');

const cleanup = [];
const app = opts => { const a = bootApp(opts); cleanup.push(a); return a; };
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) {} }));

const backupJson = () => JSON.stringify({ app: 'pixelyou', v: 2, at: 1, data: { ...JSON.parse(FX('legacy-3.84/core.json')), events: JSON.parse(FX('legacy-3.84/ev.json')) } });
const tryParse = (a, txt) => a.w.eval(`(() => { try { parseBackup(${JSON.stringify(txt)}); return 'ok'; } catch (e) { return e.message; } })()`);

test('parseBackup: gültiges Backup (JSON und Base64-Code)', () => {
  const a = app();
  assert.equal(tryParse(a, backupJson()), 'ok');
  const b64 = Buffer.from(JSON.stringify(JSON.parse(backupJson()).data), 'utf8').toString('base64');
  assert.equal(tryParse(a, b64), 'ok');
});

test('parseBackup: lehnt ungültige und beschädigte Backups ab', () => {
  const a = app();
  assert.match(tryParse(a, ''), /Leeres Backup/);
  assert.match(tryParse(a, '{"foo":1}'), /Kein Pixel-You-Backup/);
  assert.match(tryParse(a, '[1,2]'), /Kein Pixel-You-Backup/);
  assert.match(tryParse(a, '{"habits":[null]}'), /beschädigt \(Quests\)/);
  assert.match(tryParse(a, '{"habits":[],"settings":[1]}'), /beschädigt \(settings\)/);
  assert.match(tryParse(a, '{"habits":[],"events":"x"}'), /beschädigt \(events\)/);
  assert.match(tryParse(a, '{"habits":[],"coins":"viel"}'), /beschädigt \(coins\)/);
  assert.match(tryParse(a, '{"habits":[],"schema":99}'), /neueren App-Version/);
});

test('restoreBackup: stellt den Stand her und sichert den alten vorher', () => {
  const a = app();                                    // frischer, leerer Start
  a.ev('S.coins = 11; saveNow()');
  a.ev(`restoreBackup(parseBackup(${JSON.stringify(backupJson())}))`);
  assert.equal(a.ev('S.pet.name'), 'Funki');
  assert.equal(a.ev('S.habits.length'), 14);
  assert.ok(a.ev('S.events.length') >= 643, 'alle Ereignisse des Backups sind da');
  assert.equal(JSON.parse(a.ls('pixelyou_v1')).coins, 2500, 'wiederhergestellter Stand ist gespeichert');
  assert.equal(JSON.parse(a.ls('pixelyou_v1_prerestore')).coins, 11, 'alter Stand liegt unter *_prerestore');
});

test('restoreBackup: scheitert die Wiederherstellung, bleibt der alte Stand komplett erhalten', () => {
  const a = app({ local: legacyLocal() });
  a.ev('S.coins = 3333; track("vorher"); saveNow()');
  a.w.eval('window.load = function () { S = defaultState(); LOAD_NOTE = "lost"; }');   // simuliert ein Backup, das sich nach dem Speichern nicht laden lässt
  a.ev(`restoreBackup(${JSON.stringify(JSON.parse(backupJson()).data)})`);
  assert.equal(a.ev('S.coins'), 3333, 'im Speicher: alter Stand');
  assert.equal(JSON.parse(a.ls('pixelyou_v1')).coins, 3333, 'im Speicher des Geräts: alter Stand');
  assert.equal(JSON.parse(a.ls('pixelyou_v1_ev')).filter(e => e.k === 'vorher').length, 1, 'auch die Ereignisse sind wieder die alten');
  assert.ok(a.ev('ERRLOG.some(x => x.w === "restoreBackup")'));
});
