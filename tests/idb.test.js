'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal, fakeIdb, sleep } = require('./helpers/app');

const cleanup = [];
const app = opts => { const a = bootApp(opts); cleanup.push(a); return a; };
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) {} }));

const N_EV = JSON.parse(legacyLocal().pixelyou_v1_ev).length;

test('Ohne IndexedDB bleibt alles in localStorage (wie bisher)', () => {
  const a = app({ local: legacyLocal() });
  assert.equal(a.ev('XMODE'), 'ls');
  a.ev('track("probe"); saveNow()');
  assert.ok(a.ls('pixelyou_v1_ev').includes('probe'));
  assert.equal(a.ls('pixelyou_v1_idb'), null);
});

test('Migration: Ereignisse und Fotos wandern nach IndexedDB, localStorage wird frei', async () => {
  const idb = fakeIdb();
  const a = app({ local: legacyLocal(), idb }); await a.ready();
  assert.equal(a.ev('XMODE'), 'ls', 'vor der Migration noch localStorage');
  a.ev('S.photos.push({t: 1700000000000, d: "2026-01-01", img: "data:image/png;base64,AAAA"})');
  assert.equal(await a.ev('migrateExtras()'), true);
  assert.equal(a.ev('XMODE'), 'idb');
  assert.equal(a.ls('pixelyou_v1_idb'), '1');
  assert.equal(a.ls('pixelyou_v1_ev'), null); assert.equal(a.ls('pixelyou_v1_ph'), null);
  await sleep(50);
  assert.ok(JSON.parse(idb.store.get('pixelyou_v1_ev')).length >= N_EV);
  assert.equal(JSON.parse(idb.store.get('pixelyou_v1_ph')).length, 1);
});

  const idb = fakeIdb();
  const a = app({ local: legacyLocal(), idb }); await a.ready(); await a.ev('migrateExtras()');
  a.ev('track("NEU_IDB"); saveNow()'); await sleep(50);
  const n = a.ev('S.events.length');
  const b = app({ local: { pixelyou_v1: a.ls('pixelyou_v1'), pixelyou_v1_idb: '1' }, idb }); await b.ready();
  assert.equal(b.ev('XMODE'), 'idb');
  assert.equal(b.ev('S.events.length'), n);
  assert.equal(b.ev('S.events.filter(e => e.k === "NEU_IDB").length'), 1);
  assert.equal(b.ev('S.pet.name'), 'Funki');
  assert.deepEqual(b.jsErrors, []);
});


test('Neustart im IndexedDB-Modus: alles kommt zurück, neue Ereignisse werden gespeichert', async () => {
  const idb = fakeIdb();
  const a = app({ local: legacyLocal(), idb });
  await a.ready();
  await a.ev('migrateExtras()');

  // Orientierung speichern
  a.ev('S.settings.orient = "portrait"; saveNow()');
  await sleep(100);

  a.ev('track("NEU_IDB"); saveNow()');
  await sleep(50);

  const n = a.ev('S.events.length');

  // App neu starten
  const b = app({
    local: {
      pixelyou_v1: a.ls('pixelyou_v1'),
      pixelyou_v1_idb: '1'
    },
    idb
  });

  await b.ready();

  assert.equal(b.ev('XMODE'), 'idb');
  assert.equal(b.ev('S.events.length'), n);
  assert.equal(b.ev('S.events.filter(e => e.k === "NEU_IDB").length'), 1);
  assert.equal(b.ev('S.pet.name'), 'Funki');

  // Neue Prüfung: Orientierung wurde gespeichert
  assert.equal(b.ev('S.settings.orient'), 'portrait');

  assert.deepEqual(b.jsErrors, []);
});


test('Backup einspielen im IndexedDB-Modus: Ereignisse stimmen, auch nach Neustart', async () => {
  const idb = fakeIdb();
  const a = app({ local: legacyLocal(), idb }); await a.ready(); await a.ev('migrateExtras()');
  a.ev('track("VOR"); window.__txt = backupText(); track("NACH"); saveNow(); restoreBackup(parseBackup(window.__txt))'); await sleep(100);
  assert.equal(a.ev('S.events.filter(e => e.k === "VOR").length'), 1);
  const b = app({ local: { pixelyou_v1: a.ls('pixelyou_v1'), pixelyou_v1_idb: '1' }, idb }); await b.ready();
  assert.equal(b.ev('S.events.filter(e => e.k === "VOR").length'), 1);
});

test('IndexedDB markiert, aber nicht lesbar: nichts wird überschrieben (hold)', async () => {
  const idb = fakeIdb(new Map([['pixelyou_v1_ev', '[{"t":1,"k":"alt"}]']]), { fail: true });
  const a = app({ local: { pixelyou_v1: legacyLocal().pixelyou_v1, pixelyou_v1_idb: '1' }, idb }); await a.ready();
  assert.equal(a.ev('XMODE'), 'hold');
  a.ev('track("x"); saveNow()'); await sleep(30);
  assert.equal(idb.store.get('pixelyou_v1_ev'), '[{"t":1,"k":"alt"}]', 'bestehende Daten unangetastet');
  assert.equal(a.ls('pixelyou_v1_ev'), null, 'und auch nicht in localStorage gelandet');
});

test('Fehlt der Hauptwert in IndexedDB, wird die Sicherheitskopie geladen', async () => {
  const kopie = JSON.stringify([{ t: 1, d: '2026-01-01', k: 'aus_kopie' }]);
  const idb = fakeIdb(new Map([['pixelyou_v1_ev_prev', kopie]]));
  const a = app({ local: { pixelyou_v1: legacyLocal().pixelyou_v1, pixelyou_v1_idb: '1' }, idb }); await a.ready();
  assert.equal(a.ev('XMODE'), 'idb');
  assert.equal(a.ev('S.events.filter(e => e.k === "aus_kopie").length'), 1);
  assert.ok(a.ev('ERRLOG.some(x => /idb:preload/.test(x.w))'), 'Wiederherstellung wird protokolliert');
});

test('Sicherheitskopie wird nach dem Schreiben angelegt', async () => {
  const idb = fakeIdb();
  const a = app({ local: legacyLocal(), idb }); await a.ready(); await a.ev('migrateExtras()');
  a.ev('track("x"); saveNow()');
  let gesichert = false;
  for (let i = 0; i < 100; i++) { await sleep(20);
    if (idb.store.has('pixelyou_v1_ev_prev') && idb.store.has('pixelyou_v1_ph_prev') && +a.ls('pixelyou_v1_xprevat') > 0) { gesichert = true; break; }
  }
  assert.ok(gesichert, 'Sicherheitskopie (_prev + xprevat) wurde nicht angelegt');
});

test('Anzeige „Speicher & Sicherung“: grün im IndexedDB-Modus, Warnung ohne große Ablage', () => {
  const a = app({ local: legacyLocal() });
  const base = { events: 10, photos: 2, photoMB: 0.5, quota: 0, usage: 0, persisted: true, prevCore: 0, prevExtra: 0, file: 0, idbOk: true };
  const ok = a.ev(`storageInfoHTML(${JSON.stringify({ ...base, mode: 'idb' })})`);
  assert.ok(ok.includes('Alles sicher abgelegt') && !ok.includes('bkstat bad'));
  const warn = a.ev(`storageInfoHTML(${JSON.stringify({ ...base, mode: 'ls', idbOk: false })})`);
  assert.ok(warn.includes('Bitte kurz prüfen') && warn.includes('bkstat bad'));
});
