'use strict';
/* Quest-Auswahl (starterQuests): Neben den Vorlagen gibt es „Eigene Quest erstellen“.
   Der Button übernimmt zuerst die schon angehakten Vorlagen und öffnet dann das normale „Neue Quest“-Fenster (habitModal).
   Im Onboarding geht es danach – gespeichert oder abgebrochen – wie gewohnt mit den Gegnern (starterFoes) weiter.
   Uhr eingefroren auf Do 26.11.2026 12:00. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev('Date.now = () => new Date(2026, 10, 26, 12).getTime()');
  // Gegner-Auswahl nur mitzählen, Verzögerung (300 ms) sofort ausführen
  a.ev(`S.habits = []; S.foes = []; if (!S.pet) S.pet = newPet("glut"); S.settings.showOnboarding = true; window.__foes = 0; window.starterFoes = () => { window.__foes++; }; window.setTimeout = f => { f(); return 0; }; null`);
  return a;
}
const names = a => JSON.parse(a.ev('JSON.stringify(S.habits.map(h => h.name))'));
const click = (a, sel) => a.ev(`document.querySelector('${sel}').click()`);
const has = (a, sel) => a.ev(`!!document.querySelector('${sel}')`);
const modalTitle = a => a.ev(`(document.querySelector('#modalRoot h2') || {}).textContent || ''`);
/** Neue Quest im „Neue Quest“-Fenster benennen und speichern */
const saveCustom = (a, name) => { a.ev(`const i = document.querySelector('#hn'); i.value = ${JSON.stringify(name)}; i.dispatchEvent(new Event('input', {bubbles: true})); i.dispatchEvent(new Event('change', {bubbles: true}))`); click(a, '#hsave'); };
/** Erste Vorlage anhaken (Kategorie bei Bedarf aufklappen – im Onboarding ist „fit“ schon offen) */
const pickFirstPreset = a => { if (!has(a, '[data-pk]')) click(a, '[data-oc]'); click(a, '[data-pk]'); };

test('leere Quest-Liste: „Quests auswählen“ öffnet die Auswahl mit dem Button „Eigene Quest erstellen“', () => {
  const a = app();
  a.ev(`S.ui.tab = 'quests'; renderView(); null`);
  assert.equal(has(a, '#addq2'), true, 'Button in der leeren Liste');
  click(a, '#addq2');
  assert.match(modalTitle(a), /Quests auswählen/);
  assert.equal(has(a, '#sqnew'), true, 'Button „Eigene Quest erstellen“');
  assert.deepEqual(a.jsErrors, []);
});

test('Eigene Quest (normal): öffnet „Neue Quest“, speichert, nichts geht verloren', () => {
  const a = app();
  a.ev('starterQuests()');
  pickFirstPreset(a);          // eine Vorlage anhaken
  click(a, '#sqnew');
  assert.equal(names(a).length, 1, 'angehakte Vorlage wurde übernommen');
  assert.match(modalTitle(a), /Neue Quest/);
  saveCustom(a, 'Gitarre üben');
  const n = names(a);
  assert.equal(n.length, 2);
  assert.equal(n[1], 'Gitarre üben');
  assert.equal(a.ev('window.__foes'), 0, 'außerhalb des Onboardings keine Gegner-Auswahl');
  assert.equal(has(a, '#hsave'), false, 'Fenster ist zu');
  assert.deepEqual(a.jsErrors, []);
});

test('Eigene Quest (normal): ohne Vorlage direkt erstellen', () => {
  const a = app();
  a.ev('starterQuests()');
  click(a, '#sqnew');
  saveCustom(a, 'Wäsche falten');
  assert.deepEqual(names(a), ['Wäsche falten']);
  assert.deepEqual(a.jsErrors, []);
});

test('Eigene Quest (normal): Abbrechen lässt die übernommenen Vorlagen stehen und legt nichts Leeres an', () => {
  const a = app();
  a.ev('starterQuests()');
  pickFirstPreset(a);
  click(a, '#sqnew');
  a.ev('closeModal()');
  assert.equal(names(a).length, 1);
  assert.equal(a.ev('window.__foes'), 0);
});

test('Eigene Quest (normal): leerer Name wird nicht gespeichert', () => {
  const a = app();
  a.ev('starterQuests()');
  click(a, '#sqnew');
  saveCustom(a, '   ');
  assert.deepEqual(names(a), []);
  assert.equal(has(a, '#hsave'), true, 'Fenster bleibt offen');
});

test('Onboarding: eigene Quest gespeichert → danach Gegner-Auswahl', () => {
  const a = app();
  a.ev("obSet('quests'); starterQuests(true)");
  click(a, '#sqnew');
  assert.equal(a.ev('window.__foes'), 0, 'noch nicht – erst die Quest anlegen'); assert.equal(a.ev('S.ui.obStep'), 'quests');
  saveCustom(a, 'Meditieren');
  assert.deepEqual(names(a), ['Meditieren']);
  assert.equal(a.ev('S.ui.obStep'), 'foes', 'nächster Schritt: Gegner (v3.275 feste Reihenfolge)'); assert.ok(a.ev('window.__foes') <= 1, 'Gegner-Auswahl höchstens einmal');
  assert.deepEqual(a.jsErrors, []);
});

test('Onboarding: eigene Quest abgebrochen → es geht trotzdem mit den Gegnern weiter', () => {
  const a = app();
  a.ev("obSet('quests'); starterQuests(true)");
  click(a, '#sqnew');
  a.ev('closeModal()');
  assert.deepEqual(names(a), []);
  assert.equal(a.ev('S.ui.obStep'), 'foes', 'nächster Schritt: Gegner (v3.275 feste Reihenfolge)'); assert.ok(a.ev('window.__foes') <= 1, 'Gegner-Auswahl höchstens einmal');
});

test('Onboarding: Vorlagen + eigene Quest, Gegner-Auswahl kommt nur einmal', () => {
  const a = app();
  a.ev("obSet('quests'); starterQuests(true)");
  pickFirstPreset(a);
  click(a, '#sqnew');
  saveCustom(a, 'Tagebuch');
  assert.equal(names(a).length, 2);
  assert.equal(a.ev('S.ui.obStep'), 'foes', 'nächster Schritt: Gegner (v3.275 feste Reihenfolge)'); assert.ok(a.ev('window.__foes') <= 1, 'Gegner-Auswahl höchstens einmal');
});

test('Onboarding: „Später – überspringen“ und Vorlagen-Übernehmen bleiben unverändert', () => {
  const a = app();
  a.ev("obSet('quests'); starterQuests(true)");
  click(a, '#sqok');
  assert.deepEqual(names(a), []);
  assert.equal(a.ev('S.ui.obStep'), 'foes', 'nächster Schritt: Gegner (v3.275 feste Reihenfolge)'); assert.ok(a.ev('window.__foes') <= 1, 'Gegner-Auswahl höchstens einmal');
  const b = app();
  b.ev("obSet('quests'); starterQuests(true)");
  pickFirstPreset(b); click(b, '#sqok');
  assert.equal(names(b).length, 1);
  assert.equal(b.ev('S.ui.obStep'), 'foes', 'nächster Schritt: Gegner (v3.275 feste Reihenfolge)'); assert.ok(b.ev('window.__foes') <= 1, 'Gegner-Auswahl höchstens einmal');
});
