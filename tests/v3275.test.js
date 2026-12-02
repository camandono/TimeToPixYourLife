'use strict';
/* v3.275 (Andis Liste vom 01.12.2026): Erststart in fester Reihenfolge ohne doppeltes Profil, Android-Zurück einen Schritt,
   einheitliche Einstellungs-Knöpfe, Spielzeug stapelt sich und prallt vom Pixelmonster ab, Battle Engine als Combo-Pad, Schoner im Vollbild. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, legacyLocal } = require('./helpers/app');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const title = a => a.ev(`(document.querySelector('#modalRoot h2 span') || {}).textContent || '-'`);
const click = (a, sel) => a.ev(`document.querySelector('${sel}').click(); null`);
/** wartet, bis ein Fenster mit passendem Titel offen ist (die Einführung schaltet mit kleiner Pause weiter) */
async function waitTitle(a, re, ms = 3000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const t = title(a); if (re.test(t)) return t; a.ev('popupTick(); null'); await sleep(60); } return title(a); }

test('Erststart: Willkommen → Ei → Profil → Quests → Gegner → Erinnerungen, X überspringt, Profil kommt genau einmal', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`if (!S.pet && !S.onboard && !document.querySelector('#mod')) welcome(); null`);
  const seen = [];
  seen.push(await waitTitle(a, /Willkommen/)); click(a, '#mx');
  seen.push(await waitTitle(a, /Ei/)); click(a, '[data-egg="glut"]');
  seen.push(await waitTitle(a, /Wer bist du/)); click(a, '#pflater');   // X geht im echten Chrome genauso (geprüft); in jsdom fragt der Eingabe-Schutz nach
  seen.push(await waitTitle(a, /Quests/)); click(a, '#mx');
  seen.push(await waitTitle(a, /Gegner/)); click(a, '#mx');
  seen.push(await waitTitle(a, /Erinnerungen/)); click(a, '#mx');
  await sleep(300); a.ev('popupTick(); null'); await sleep(100);
  assert.deepEqual(seen.map(t => t.replace(/X$/, '')), ['Willkommen bei Pixel You', 'Wähle dein Ei', 'Wer bist du?', 'Quests auswählen', 'Gegner (optional)', 'Erinnerungen einrichten']);
  assert.equal(a.ev('S.ui.obStep || null'), null, 'Einführung fertig (im Browser ohne Freigaben-Schritt)');
  assert.equal(a.ev('S.onboard'), true);
  assert.ok(a.ev('!!S.profileAsked'), 'Profil übersprungen → nicht gleich nochmal fragen');
  assert.doesNotMatch(title(a), /Wer bist du/);
});

test('Einführung: Freigaben nur in der Handy-App; ohne Pixelmonster geht jeder Schritt zurück zum Ei', () => {
  const src = R('js/40-ui-helpers.js');
  assert.match(src, /const OB_STEPS = \['welcome', 'egg', 'profile', 'quests', 'foes', 'reminders', 'perms'\];/);
  assert.match(src, /OB_STEPS\[i\] === 'perms' && !\(typeof isNativeApp === 'function' && isNativeApp\(\)\)/);
  assert.match(src, /if \(st !== 'welcome' && st !== 'egg' && !S\.pet\) \{ obSet\('egg'\); return eggModal\(true\); \}/);
  assert.doesNotMatch(R('js/86-lifecycle-onboarding.js'), /_eggProf|_welcomeShown/, 'alte Sprünge zum Profil sind weg');
});

test('Android-Zurück: Einstellungen-Unterseite → Übersicht → zu; Monats-Pfeil und „Zurücksetzen“ werden nie ausgelöst', async () => {
  const a = bootApp({ local: legacyLocal() }); cleanup.push(a); await a.ready();
  a.ev(`closeModal(); settingsSec = null; settingsModal(); document.querySelector('[data-sec="KLANG"]').click(); null`);
  assert.match(title(a), /Klang/);
  a.ev('appBack(); null'); assert.equal(title(a), 'Einstellungen'); assert.ok(a.ev(`!!document.querySelector('.setmenu')`));
  a.ev('appBack(); null'); assert.equal(title(a), '-');
  a.ev(`openModal('Kalender', '<button class="btn sm" data-dcm="-1">‹</button><button class="btn" id="rs">Zurücksetzen</button>'); window.__rs = 0; document.getElementById('rs').onclick = () => window.__rs++; null`);
  a.ev('appBack(); null'); assert.equal(title(a), '-'); assert.equal(a.ev('window.__rs'), 0);
  a.ev(`openModal('Teil', '<button class="btn" id="bk" data-back>Rucksack</button>'); window.__bk = 0; document.getElementById('bk').onclick = () => window.__bk++; null`);
  a.ev('appBack(); null'); assert.equal(a.ev('window.__bk'), 1, 'data-back = Schritt zurück');
});

test('Einstellungen: Auswahl-Knöpfe als randlose Pillen, „alle an/aus“ ohne Pixelschrift, Sensoren wie das Menü, Versionsnummer', async () => {
  const a = bootApp({ local: legacyLocal() }); cleanup.push(a); await a.ready();
  a.ev(`closeModal(); S.settings.life = true; S.settings.morningCalm = true; settingsSec = 'PIXELMONSTER'; settingsModal(); null`);
  assert.equal(a.ev(`document.querySelectorAll('.optrow [data-lifefx].opt').length`), 3);
  assert.equal(a.ev(`document.querySelectorAll('.optrow [data-mornm].opt').length`), 3);
  assert.equal(a.ev(`document.querySelectorAll('.seg [data-lifefx], .seg [data-mornm]').length`), 0, 'kein schwarzer Rahmen (.seg) mehr drumherum');
  a.ev(`settingsSec = 'PAUSE & SCHONUNG'; settingsModal(); null`); assert.ok(a.ev(`document.querySelectorAll('.optrow [data-tog^="cm_"]').length`) >= 4);
  a.ev(`settingsSec = 'SENSOREN'; settingsModal(); null`); assert.equal(a.ev(`document.querySelectorAll('#sen_perm.setrow, #sen_wx.setrow').length`), 2);
  assert.match(a.ev(`document.getElementById('ver').textContent`), /^Pixel You · Version \d+\.\d+$/);
  const css = R('css/50-v3-additions.css');
  assert.match(css, /\.ngbtn\{[^}]*font-family:var\(--rf\)/, '„alle an/aus“ in normaler Schrift');
  assert.match(css, /\.optrow \.opt\{[^}]*border-radius:999px/);
  assert.match(R('js/86-lifecycle-onboarding.js'), /class="ngbtn /, 'Erinnerungen einrichten nutzt dieselben Knöpfe');
});

test('Einstellungen: Draußen-Schalter stehen unter Pixelmonster, Klang ist gegliedert, Tastenklang als Auswahlliste', () => {
  const s = R('js/84-view-settings.js'), px = s.slice(s.indexOf('<h3>PIXELMONSTER</h3>')), kl = s.slice(s.indexOf('<h3>KLANG</h3>'), s.indexOf('<h3>ERINNERUNGEN</h3>'));
  ['walkPeace', 'chaos', 'polaroid'].forEach(k => { assert.match(px.slice(0, px.indexOf('</div>\n')), new RegExp(`tog\\('${k}'`), k); assert.doesNotMatch(kl, new RegExp(`tog\\('${k}'`), k); });
  ['ALLGEMEIN', 'MUSIK', 'TASTEN', 'PIXELMONSTER-GERÄUSCHE'].forEach(h => assert.match(kl, new RegExp(h)));
  assert.match(kl, /<select id="skeyset">/);
});

test('Spielzeug: fällt aufeinander und bleibt oben liegen, prallt vom Kopf ab; Pixelmonster liegt immer davor', () => {
  const t = R('js/65-welt-spielzeug.js'), css = R('css/65-welt-ausflug.css');
  assert.match(t, /up\.y = top; up\.plat = null;/); assert.match(t, /function otPetBump\(\)/); assert.match(t, /otPetBump\(\);\n\}/);
  const z = re => +((css.match(re) || [])[1]);
  assert.ok(z(/\.otoy\{[^}]*z-index:(\d+)/) < z(/#walkcv\{[^}]*z-index:(\d+)/), 'Spielzeug unter dem Pixelmonster');
  assert.ok(z(/#otcv\{[^}]*z-index:(\d+)/) < z(/#walkcv\{[^}]*z-index:(\d+)/));
  assert.doesNotMatch(R('js/65-welt-spielzeug.js') + R('js/65-welt-ausflug.js'), /zIndex = '(9999|10000)'/);
});

test('Battle Engine Combo-Pad: Bonus-Übergänge, Wertung, Zufalls-Combo, Reihenfolge in der Zerstörung', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready();
  assert.equal(a.ev(`beComboBonus('wasser', 'blitz')`), 'Kurzschluss'); assert.equal(a.ev(`beComboBonus('blitz', 'wasser')`), null);
  assert.equal(a.ev(`beRating(6, 2)`), 'PIXEL-APOKALYPSE!'); assert.equal(a.ev(`beRating(4, 0)`), 'Brutal!'); assert.equal(a.ev(`beRating(2, 0)`), 'Nice!');
  for (let i = 0; i < 20; i++) { const c = JSON.parse(a.ev('JSON.stringify(beRandomCombo())')); assert.ok(c.length >= 2 && c.length <= 6); c.forEach(x => assert.ok(a.ev(`!!CZ_DO['${x}']`), x)); }
  Object.keys(JSON.parse(a.ev('JSON.stringify(BE_COMBOS)'))).forEach(k => k.split('>').forEach(x => assert.ok(a.ev(`CZ_ACTS.includes('${x}')`), k)));
  a.ev(`obSet(null); closeModal(); if (!S.pet) S.pet = newPet('glut'); S.onboard = true; bePadOpen(); null`); assert.ok(a.ev(`!!document.getElementById('bepad')`));
  a.ev('appBack(); null'); assert.equal(a.ev(`!!document.getElementById('bepad')`), false, 'Android-Zurück schließt das Pad');
  const z = R('js/65-welt-zerstoerung.js');
  assert.match(z, /let id = C\.seq && C\.seq\.length \? C\.seq\.shift\(\)/); assert.match(z, /C\.onAct\(id, prevId, C, ts\)/);
});

test('Bildschirmschoner: blendet in der Handy-App die Android-Leisten aus und stellt sie danach wieder her', () => {
  const s = R('js/67-bildschirmschoner.js');
  assert.match(s, /P\.setNavBar\(\{show: false\}\)/); assert.match(s, /onStop: \(\) => \{ saverSysBars\(false\);/); assert.match(s, /saverSysBars\(true\);/);
});
