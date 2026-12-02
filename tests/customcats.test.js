'use strict';
/* Eigene Kategorien: registerCustomCats (beim Start und nach dem Anlegen) und deleteCustomCat (Löschen / Verstecken).
   Beide fassen den Spielstand an (customCats, catArchive, hiddenCats, Quests und Gegner), darum Charakterisierungstests der
   LEBENDEN Definitionen (73-patches-v3.24-v3.38.js, „Kategorien verwalten“). Die toten Doppeldefinitionen in
   40-ui-helpers.js (andere Regel: Löschen bei benutzten Kategorien verboten) sind seit v3.105 entfernt.
   Wichtig: Eine gelöschte Kategorie bleibt in CAT, damit alte Einträge und Statistiken lesbar bleiben; sie fliegt nur aus CATS (Auswahl). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

function app(local) {
  const a = bootApp(local ? { local } : {}); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  return a;
}
/** Zustand → JSON-Objekt (zum bequemen Vergleichen) */
const js = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const inCATS = (a, id) => a.ev(`CATS.some(c => c.id === '${id}')`);
const inCAT = (a, id) => a.ev(`!!CAT['${id}']`);
/** Legt eine eigene Kategorie „Garten“ an und gibt ihre ID zurück */
const addGarden = a => a.ev(`addCustomCat('Garten', 'Geist', '#58d26b', 'star').id`);
/** Quests: je eine in „Garten“ (g), in „food“ (f) und in „fit“ (t); dazu ein Gegner in „Garten“ und einer in „fit“ */
function seed(a, id) {
  a.ev(`S.habits = [
      {id: 'g', name: 'Beete jäten', cat: '${id}', type: 'check', rank: 'C', created: Date.now(), log: {}},
      {id: 'f', name: 'Kochen', cat: 'food', type: 'check', rank: 'C', created: Date.now(), log: {}},
      {id: 't', name: 'Laufen', cat: 'fit', type: 'check', rank: 'C', created: Date.now(), log: {}}];
    S.foes = [{id: 'fg', name: 'Unkraut', cat: '${id}', hp: 10, maxHp: 10}, {id: 'ft', name: 'Trägheit', cat: 'fit', hp: 10, maxHp: 10}]; null`);
}
/** Simuliert die Zielauswahl im Lösch-Dialog (<select id="ccmove">) */
const pickTarget = (a, to) => a.ev(`document.body.insertAdjacentHTML('beforeend', '<select id="ccmove"><option value="${to}" selected>${to}</option></select>'); null`);
const toastText = a => a.ev(`$('#toasts').textContent`);
/** Speichern und die App mit diesem Stand neu starten (wie ein Neustart auf dem Handy) */
function reboot(a) {
  a.ev('saveNow(); null');
  const b = app({ pixelyou_v1: a.ls('pixelyou_v1'), pixelyou_v1_ev: a.ls('pixelyou_v1_ev') || '[]' });
  return b;
}

/* ---------- registerCustomCats ---------- */
test('registerCustomCats: eigene Kategorie kommt in CATS und CAT, auch nach Neustart', () => {
  const a = app();
  const id = addGarden(a);
  assert.equal(inCATS(a, id), true, 'nach dem Anlegen in der Auswahl');
  assert.equal(inCAT(a, id), true);
  const b = reboot(a);
  assert.equal(inCATS(b, id), true, 'nach Neustart wieder da');
  assert.equal(b.ev(`CAT['${id}'].name`), 'Garten');
  assert.equal(b.ev(`CAT['${id}'].custom`), true);
  assert.deepEqual(b.jsErrors, []);
});

test('registerCustomCats: mehrfaches Aufrufen ändert nichts (keine Dopplungen)', () => {
  const a = app();
  const id = addGarden(a);
  const n = a.ev('CATS.length');
  a.ev('registerCustomCats(); registerCustomCats(); registerCustomCats(); null');
  assert.equal(a.ev('CATS.length'), n);
  assert.equal(a.ev(`CATS.filter(c => c.id === '${id}').length`), 1);
});

test('registerCustomCats: Archivierte bleiben in CAT lesbar, aber nicht in der Auswahl', () => {
  const a = app();
  a.ev(`S.catArchive = [{id: 'cc_alt', name: 'Altlast', short: 'Altlast', col: '#888888', icon: 'star', trait: 'Geist', tk: 'GEI', custom: true}]; registerCustomCats(); null`);
  assert.equal(inCAT(a, 'cc_alt'), true, 'Statistiken können den Namen noch anzeigen');
  assert.equal(inCATS(a, 'cc_alt'), false, 'aber nicht mehr wählbar');
});

test('registerCustomCats: versteckte Kategorien fliegen aus CATS, bleiben in CAT', () => {
  const a = app();
  assert.equal(inCATS(a, 'food'), true);
  a.ev(`S.hiddenCats = ['food']; registerCustomCats(); null`);
  assert.equal(inCATS(a, 'food'), false);
  assert.equal(inCAT(a, 'food'), true);
  a.ev('registerCustomCats(); null');
  assert.equal(inCATS(a, 'food'), false, 'bleibt auch beim zweiten Aufruf weg');
});

test('registerCustomCats: alter Spielstand ohne customCats/catArchive/hiddenCats startet sauber', () => {
  const a = app(legacyLocal());
  assert.equal(a.ev('CATS.length'), 9, 'die neun Grundkategorien');
  assert.equal(a.ev('S.hiddenCats === undefined || S.hiddenCats.length === 0'), true);
  a.ev('registerCustomCats(); null');
  assert.equal(a.ev('CATS.length'), 9);
  assert.deepEqual(a.jsErrors, []);
});

/* ---------- deleteCustomCat ---------- */
test('deleteCustomCat: Grundkategorien bleiben – nichts wird verändert', () => {
  const a = app();
  const id = addGarden(a); seed(a, id);
  const before = js(a, '{h: S.habits, f: S.foes, c: S.customCats, a: S.catArchive, x: S.hiddenCats, n: CATS.length}');
  a.ev(`deleteCustomCat('fit'); deleteCustomCat('home'); deleteCustomCat('gibtsnicht'); null`);
  assert.deepEqual(js(a, '{h: S.habits, f: S.foes, c: S.customCats, a: S.catArchive, x: S.hiddenCats, n: CATS.length}'), before);
  assert.match(toastText(a), /Grundkategorien bleiben erhalten/);
});

test('deleteCustomCat: eigene Kategorie → archiviert, versteckt, aus der Auswahl, aber in CAT lesbar', () => {
  const a = app();
  const id = addGarden(a); seed(a, id);
  a.ev(`deleteCustomCat('${id}'); null`);
  assert.deepEqual(js(a, `(S.customCats || []).map(c => c.id)`), [], 'nicht mehr in customCats');
  assert.deepEqual(js(a, `S.catArchive.map(c => c.id)`), [id], 'im Archiv');
  assert.deepEqual(js(a, 'S.hiddenCats'), [id]);
  assert.equal(inCATS(a, id), false);
  assert.equal(inCAT(a, id), true, 'alte Einträge und Statistiken bleiben lesbar');
});

test('deleteCustomCat: Quests und Gegner wandern ins Ziel (Standard: erste Grundkategorie), andere bleiben', () => {
  const a = app();
  const id = addGarden(a); seed(a, id);
  a.ev(`deleteCustomCat('${id}'); null`);
  assert.deepEqual(js(a, 'S.habits.map(h => [h.id, h.cat])'), [['g', 'fit'], ['f', 'food'], ['t', 'fit']]);
  assert.deepEqual(js(a, 'S.foes.map(f => [f.id, f.cat])'), [['fg', 'fit'], ['ft', 'fit']]);
});

test('deleteCustomCat: gewähltes Ziel aus dem Dialog (#ccmove) gilt', () => {
  const a = app();
  const id = addGarden(a); seed(a, id);
  pickTarget(a, 'home');
  a.ev(`deleteCustomCat('${id}'); null`);
  assert.deepEqual(js(a, 'S.habits.map(h => [h.id, h.cat])'), [['g', 'home'], ['f', 'food'], ['t', 'fit']]);
  assert.deepEqual(js(a, 'S.foes.map(f => [f.id, f.cat])'), [['fg', 'home'], ['ft', 'fit']]);
});

test('deleteCustomCat: löschbare Standardkategorie (food) wird versteckt, nicht archiviert', () => {
  const a = app();
  seed(a, 'food'); // Quests „g“ und „f“ liegen dann beide in food
  a.ev(`deleteCustomCat('food'); null`);
  assert.deepEqual(js(a, 'S.hiddenCats'), ['food']);
  assert.equal(a.ev('(S.catArchive || []).length'), 0, 'Standardkategorien kommen nicht ins Archiv');
  assert.equal(inCATS(a, 'food'), false);
  assert.equal(inCAT(a, 'food'), true);
  assert.deepEqual(js(a, 'S.habits.map(h => h.cat)'), ['fit', 'fit', 'fit'], 'alle Food-Quests verschoben');
});

test('deleteCustomCat: zweimal löschen erzeugt keine Dopplungen', () => {
  const a = app();
  const id = addGarden(a); seed(a, id);
  a.ev(`deleteCustomCat('${id}'); deleteCustomCat('${id}'); null`);
  assert.deepEqual(js(a, 'S.catArchive.map(c => c.id)'), [id]);
  assert.deepEqual(js(a, 'S.hiddenCats'), [id]);
});

test('deleteCustomCat: Löschen übersteht Speichern und Neustart', () => {
  const a = app();
  const id = addGarden(a); seed(a, id);
  pickTarget(a, 'home');
  a.ev(`deleteCustomCat('${id}'); deleteCustomCat('food'); null`);
  const b = reboot(a);
  assert.equal(inCATS(b, id), false, 'eigene Kategorie bleibt weg');
  assert.equal(inCATS(b, 'food'), false, 'versteckte Standardkategorie bleibt weg');
  assert.equal(inCAT(b, id), true, 'alte Statistik lesbar');
  assert.equal(b.ev(`CAT['${id}'].name`), 'Garten');
  assert.deepEqual(js(b, 'S.habits.map(h => [h.id, h.cat])'), [['g', 'home'], ['f', 'home'], ['t', 'fit']]);
  assert.deepEqual(b.jsErrors, []);
});
