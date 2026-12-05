'use strict';
/* v3.274 Korrekturen an v3.273: Mehrfachauswahl der Starter-Gegner legt die Gegner wirklich nacheinander an,
   Einstellungs-Übersicht zeigt nur das Menü, jede Unterseite genau ihre Panels (Backup-Teile nur unter Backup). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const title = a => a.ev(`(document.querySelector('#modalRoot h2') || {}).textContent || ''`);
const click = (a, sel) => a.ev(`document.querySelector('${sel}').click(); null`);

test('Starter-Gegner (v3.282): ein Tipp auf eine Karte öffnet direkt das Anlegen, „Zurück“ führt zur Übersicht', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.foes = []; S.onboard = false; if (!S.pet) S.pet = newPet('glut'); obSet('foes'); starterFoes(); null`);
  assert.match(title(a), /Gegner/);
  assert.equal(a.ev(`document.querySelector('#sfskip').textContent`), 'Überspringen');
  click(a, '#sfa');
  assert.match(title(a), /Sucht-Monster anlegen/);
  click(a, '#fskip');
  assert.match(title(a), /Gegner/);
  click(a, '#sfh');
  assert.match(title(a), /Gewohnheits-Boss anlegen/);
  click(a, '#fskip');
  assert.match(title(a), /Gegner/);
  assert.equal(a.ev('S.ui.obStep'), 'foes', 'noch beim Schritt Gegner');
  click(a, '#sfskip'); await new Promise(r => setTimeout(r, 150));
  assert.equal(a.ev('S.ui.obStep'), 'reminders', 'v3.275: weiter zu den Erinnerungen');
});

test('Starter-Gegner: ohne Auswahl überspringen geht zu den Erinnerungen, X ebenso (Fenster kommt nicht wieder)', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.foes = []; S.onboard = false; if (!S.pet) S.pet = newPet('glut'); obSet('foes'); starterFoes(); null`);
  click(a, '#sfskip'); await new Promise(r => setTimeout(r, 150));
  assert.equal(a.ev('S.ui.obStep'), 'reminders');
  assert.doesNotMatch(title(a), /anlegen/);
  a.ev(`obSet('foes'); starterFoes(); null`); click(a, '#mx');
  await new Promise(r => setTimeout(r, 150));
  assert.equal(a.ev('S.ui.obStep'), 'reminders', 'X = überspringen');
});

test('Einstellungen: Übersicht nur Menü, Unterseiten zeigen genau ihre Panels', async () => {
  const a = bootApp({ local: legacyLocal() }); cleanup.push(a); await a.ready();
  const vis = () => a.ev(`[...document.querySelectorAll('#modalRoot .panel')].filter(p => p.style.display !== 'none').map(p => p.querySelector('h3').textContent.trim()).join('|')`);
  a.ev(`settingsSec = null; settingsModal(); null`);
  assert.equal(vis(), '');
  assert.ok(a.ev(`document.querySelectorAll('#modalRoot .setrow').length`) >= 10);
  a.ev(`settingsSec = 'PIXELMONSTER'; settingsModal(); null`); assert.equal(vis(), 'PIXELMONSTER');
  a.ev(`settingsSec = 'BACKUP'; settingsModal(); null`); assert.equal(vis(), 'SPEICHER & SICHERUNG|VERSCHLÜSSELUNG|BACKUP|SICHERUNGS-VERSIONEN');
  a.ev(`settingsSec = 'KLANG'; settingsModal(); null`); assert.equal(vis(), 'KLANG');
  a.ev(`settingsSec = 'GIBTS NICHT'; settingsModal(); null`); assert.equal(vis(), '', 'unbekannte Unterseite → Übersicht');
});
