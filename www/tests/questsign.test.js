'use strict';
/* v3.143: Steuerkreuz ↓ „Was steht an?“ – Schild mit der nächsten offenen Quest, ◀ ▶ blättert.
   v3.157: ↓ nochmal hakt NICHT mehr ab, sondern springt zur Quest im Quest-Fenster. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`S.onboard = true; S.tut = {pet: true, quests: true, arena: true, shop: true, more: true}; closeModal(); S.pet = newPet('spross'); S.pet.stage = 6; S.pet.x = 30; S.pet.lastTick = now(); S.foes = []; S.restDays = []; S.hard = {};
    const c = now() - 5 * 864e5; S.habits = [{id: 'a', name: 'Laufen', cat: 'fit', type: 'check', rank: 'C', created: c, log: {}}, {id: 'b', name: 'Wasser', cat: 'food', type: 'count', target: 2, rank: 'D', created: c, log: {}},
      {id: 'c', name: 'Steuer', cat: 'money', type: 'once', due: dkey(), rank: 'A', created: c, log: {}}, {id: 'd', name: 'Alt', cat: 'fit', type: 'check', rank: 'C', created: c, log: {}, archived: true}];
    S.settings.frame = 'console'; S.ui.tab = 'pet'; renderView(); null`);
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const down = a => a.ev(`questSignPress(); null`);

test('Reihenfolge: heute fällig zuerst, archivierte fehlen', () => {
  const a = app();
  assert.deepEqual(J(a, `qsOpenList().map(h => h.id)`), ['c', 'a', 'b']);
});

test('↓ zeigt das Schild, ◀ ▶ blättert, ↓ nochmal springt zur Quest im Quest-Fenster – ohne abzuhaken', () => {
  const a = app();
  down(a);
  assert.equal(J(a, '_pfx && _pfx.id'), 'quest-sign');
  assert.match(J(a, '_say.text'), /Steuer/);
  assert.match(J(a, '_say.text'), /↓ zur Quest/);
  a.ev(`questSignBrowse(1); null`);
  assert.match(J(a, '_say.text'), /Laufen/);
  down(a);
  assert.equal(J(a, 'S.habits[0].log[dkey()] || 0'), 0, 'Laufen ist NICHT abgehakt');
  assert.equal(J(a, 'S.ui.tab'), 'quests', 'Quest-Fenster ist offen');
  assert.equal(J(a, '_qsign'), null, 'Schild ist weg');
  assert.equal(J(a, '!!document.querySelector(\'#view [data-hid="a"].qjump\')'), true, 'die Quest ist markiert');
  assert.deepEqual(a.jsErrors, []);
});

test('Sprung findet die Quest auch hinter Filter und eingeklappter Kategorie; Zähl-Quest bleibt unverändert', () => {
  const a = app();
  a.ev(`S.ui.questCat = 'money'; foldSet('q_food', false); S.habits[0].log[dkey()] = 1; S.habits[2].doneDate = dkey(); null`);
  down(a); assert.match(J(a, '_say.text'), /Wasser/);
  down(a);
  assert.equal(J(a, 'S.habits[1].log[dkey()] || 0'), 0, 'keine Runde gezählt');
  assert.equal(J(a, 'S.ui.questCat'), 'all', 'Filter, der die Quest versteckt hat, ist zurückgesetzt');
  assert.equal(J(a, "foldGet('q_food', false)"), true, 'Kategorie aufgeklappt (v3.257: Klappzustand für heute, 40-klappen.js)');
  assert.equal(J(a, '!!document.querySelector(\'#view [data-hid="b"].qjump\')'), true);
  assert.deepEqual(a.jsErrors, []);
});

test('Alles erledigt: Haken-Schild', () => {
  const a = app();
  a.ev(`S.habits[0].log[dkey()] = 1; S.habits[1].log[dkey()] = 2; S.habits[2].doneDate = dkey(); null`);
  down(a); assert.equal(J(a, '_qsign.done'), true); assert.match(J(a, '_say.text'), /Alles erledigt/);
  assert.deepEqual(a.jsErrors, []);
});

test('v3.163: Nach dem Sprung zur Quest bleibt die Schild-Sprechblase nicht im Pixel-Reiter stehen', () => {
  const a = app();
  down(a); assert.match(J(a, '_say.text'), /zur Quest/);
  down(a); // springt zum Quest-Fenster
  assert.equal(J(a, '_say.until'), 0, 'Sprechblase ist abgelaufen');
  a.ev(`S.ui.tab = 'pet'; renderView(); showBubble(); null`); // zurück zum Pixel-Reiter
  assert.equal(J(a, '!!document.querySelector(\'#lcdslot .petbub\')'), false, 'keine Blase mit „◀ ▶ blättern“ ohne Funktion');
  assert.deepEqual(a.jsErrors, []);
});

test('v3.163: Reiterwechsel über die Navigation beendet Schild und Sprechblase, fremde Sprüche bleiben', () => {
  const a = app();
  down(a); assert.equal(J(a, 'qsActive()'), true);
  a.ev(`resetTransientUI('quests'); S.ui.tab = 'quests'; null`);
  assert.equal(J(a, '_qsign'), null, 'Schild ist weg');
  assert.equal(J(a, '_say.until'), 0, 'Quest-Sprechblase ist weg');
  a.ev(`_say.text = 'Hallo!'; _say.until = now() + 5000; qsStop(); null`);
  assert.equal(J(a, '_say.text'), 'Hallo!', 'ein anderer Spruch wird nicht gelöscht');
  assert.deepEqual(a.jsErrors, []);
});
