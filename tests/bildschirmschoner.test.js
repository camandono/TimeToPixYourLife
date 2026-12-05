'use strict';
/* v3.265: Bildschirmschoner (seit v3.323 Update 1, vorher Update 2) – Freischaltung, Knopf neben dem Port, Fenster/Einstellungen, Start-Übergabe an das 3D-Bündel,
   Zurück-Taste, „Display verdeckt“, Einbettung im Bau. Das 3D-Bündel selbst (WebGL) wird hier durch einen Platzhalter ersetzt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp } = require('./helpers/app');

const root = path.resolve(__dirname, '..');
const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`S.onboard = true; S.dev = false; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.lastTick = now(); save = () => {}; null`);
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
/* Platzhalter für das 3D-Bündel: merkt sich die Übergabe, zeichnet nichts */
function fakeSaver(a, { ok = true } = {}) {
  a.ev(`window.__sv = { calls: [], stops: 0, run: false };
    window.PXSaver3D = { running: () => window.__sv.run, stop: () => { window.__sv.stops++; window.__sv.run = false; },
      start: o => { window.__sv.calls.push(o); if (!${ok}) return false; window.__sv.run = true; document.body.classList.add('SS3dTextActive'); return true; } }; null`);
}

test('Freischaltung: erst mit Update 1 (Pixel OS 1.0, Story-Tabelle) – Entwicklermodus sofort', () => {
  const a = app();
  for (const [ver, exp] of [[0, false], [1, true], [2, true], [5, true]]) { a.ev(`fwState().ver = ${ver}; null`); assert.equal(J(a, 'saverUnlocked()'), exp, 'ver ' + ver); }
  a.ev(`fwState().ver = 0; S.dev = true; null`); assert.equal(J(a, 'saverUnlocked()'), true, 'DEV');
});

test('Knopf „Schoner“ steht im Bereich Update-Funktionen direkt neben „Port“', () => {
  const a = app(); a.ev(`fwState().ver = 2; sagaState().port = true; null`);
  const ids = () => J(a, `updFnList().map(x => x[0])`);
  const next = (l, id) => l[l.indexOf(id) + 1];
  let l = ids();
  assert.equal(l[0], 'pxos', 'PX-OS ist der erste Knopf');
  assert.equal(next(l, 'saver'), 'portal', 'v3.345 (Andi): Story-Reihenfolge – Port direkt hinter dem Schoner');
  assert.equal(J(a, `updFnList()[${l.indexOf('saver')}][1]`), 'Schoner');
  a.ev(`foldSet('updfn', true); null`);
  const acts = J(a, `(() => { const d = document.createElement('div'); d.innerHTML = updFnHtml(); return [...d.querySelectorAll('[data-act]')].map(b => b.dataset.act); })()`);
  assert.deepEqual(acts.slice(0, 3), ['pxos', 'saver', 'portal'], 'die gezeigten Knöpfe folgen der Liste');
  assert.deepEqual(acts, l, 'Anzeige und Liste stimmen überein');
  a.ev(`fwState().ver = 0; null`); l = ids();
  assert.ok(!l.includes('saver'), 'vor Update 1 kein Schoner-Knopf');
});

test('Einstellungen: Standardtext „Send Pix“; kaputte oder zu lange Werte werden repariert', () => {
  const a = app();
  assert.deepEqual(J(a, 'saverCfg()'), { text: 'Send Pix', anim: 'spin', speed: 'normal', fontSize: 'normal' });
  a.ev(`S.settings.saverText = '   '; S.settings.saverAnim = 'quatsch'; S.settings.saverSpeed = 7; null`);
  assert.deepEqual(J(a, 'saverCfg()'), { text: 'Send Pix', anim: 'spin', speed: 'normal', fontSize: 'normal' });
  a.ev(`S.settings.saverText = '  Hallo   Welt, das ist ein sehr langer Text '; S.settings.saverAnim = 'tumble'; S.settings.saverSpeed = 'fast'; null`);
  const c = J(a, 'saverCfg()'); assert.equal(c.text, 'Hallo Welt, das ist e'.slice(0, 20)); assert.ok(c.text.length <= 20); assert.equal(c.anim, 'tumble'); assert.equal(c.speed, 'fast'); assert.equal(c.fontSize, 'normal');
});

test('Fenster: zeigt den Text, speichert Änderungen sofort; kein Standardtext-Knopf mehr (v3.273)', () => {
  const a = app(); a.ev(`fwState().ver = 2; null`);
  a.ev(`doAction('saver'); null`);
  assert.equal(J(a, `(document.querySelector('#modalRoot h2 span') || {}).textContent`), 'Bildschirmschoner');
  assert.equal(J(a, `document.getElementById('svtext').value`), 'Send Pix');
  a.ev(`{ const i = document.getElementById('svtext'); i.value = 'Moin Pixel'; i.oninput(); document.querySelector('[data-sa="wobble"]').click(); document.querySelector('[data-ss="slow"]').click(); document.querySelector('[data-sf="large"]').click(); } null`);
  assert.deepEqual(J(a, 'saverCfg()'), { text: 'Moin Pixel', anim: 'wobble', speed: 'slow', fontSize: 'large' });
  assert.equal(J(a, `!!document.getElementById('svreset')`), false, 'Knopf „Standardtext“ wurde in v3.273 entfernt');
});

test('Gesperrt: Fenster und Start melden die Sperre (kein Schoner vor Update 1)', () => {
  const a = app(); a.ev(`fwState().ver = 0; null`); fakeSaver(a);
  a.ev(`saverModal(); saverStart(); null`);
  assert.notEqual(J(a, `(document.querySelector('#modalRoot h2 span') || {}).textContent || ''`), 'Bildschirmschoner', 'Einstellungsfenster bleibt zu');
  assert.equal(J(a, '__sv.calls.length'), 0, 'kein Start'); assert.match(J(a, `document.getElementById('toasts').textContent`), /Pixel OS 1\.0/);
});

test('Start: übergibt Text, Bewegung, Tempo und Hinweis an das Bündel; Fenster schließt; Pause blockiert den Knopf nicht', () => {
  const a = app(); a.ev(`fwState().ver = 2; S.settings.saverText = 'Hallo'; S.settings.saverAnim = 'seesaw'; S.settings.saverSpeed = 'fast'; S.petPause = {since: now()}; null`); fakeSaver(a);
  a.ev(`doAction('saver'); document.getElementById('svgo').click(); null`);
  const o = J(a, '__sv.calls[0]');
  assert.equal(o.text, 'Hallo'); assert.equal(o.animation, 'seesaw'); assert.equal(o.rotationSpeed, 0.55); assert.match(o.hint, /Tippen/);
  assert.equal(J(a, `!!document.querySelector('#modalRoot .modal')`), false, 'Fenster ist zu');
  a.ev(`saverStart(); null`); assert.equal(J(a, '__sv.calls.length'), 1, 'läuft schon – kein zweiter Start');
});

test('Start ohne WebGL: freundliche Meldung statt Absturz', () => {
  const a = app(); a.ev(`fwState().ver = 2; null`); fakeSaver(a, { ok: false });
  a.ev(`saverStart(); null`); assert.equal(J(a, '__sv.calls.length'), 1); assert.equal(J(a, `saverActive()`), false);
  assert.match(J(a, `document.getElementById('toasts').textContent`), /WebGL/);
});

test('Zurück-Taste beendet den Schoner zuerst; solange er läuft ist das Display „verdeckt“ (nichts im Hintergrund)', () => {
  const a = app(); a.ev(`fwState().ver = 2; null`); fakeSaver(a);
  a.ev(`saverStart(); null`);
  assert.equal(J(a, 'saverActive()'), true); assert.equal(J(a, 'screenCovered()'), true);
  assert.ok(J(a, `vrActive().some(x => x.who === 'cover')`));
  a.ev(`appBack(); null`); assert.equal(J(a, '__sv.stops'), 1); assert.equal(J(a, 'saverActive()'), false);
  a.ev(`document.body.classList.remove('SS3dTextActive'); null`); assert.equal(J(a, 'screenCovered()'), false);
});

test('Nach der Installation von Update 1 erscheint einmalig das Hinweis-Fenster; „Jetzt ansehen“ startet den Schoner', () => {
  const a = app(); a.ev(`fwState().ver = 2; null`); fakeSaver(a);
  a.ev(`saverUnlockShow(); null`);
  assert.equal(J(a, `(document.querySelector('#modalRoot h2 span') || {}).textContent`), 'Neu freigeschaltet!');
  assert.equal(J(a, 'S.ui.saverShown'), 1);
  a.ev(`document.getElementById('svtry').click(); null`); assert.equal(J(a, '__sv.calls.length'), 1);
  a.ev(`saverUnlockShow(); null`); assert.equal(J(a, `!!document.querySelector('#modalRoot .modal')`), false, 'nur einmal');
});

test('Bündel: beim Start der App NICHT ausgeführt (liegt als unausgeführtes Skript im Dokument), Laden holt es', () => {
  const a = app(); a.ev(`fwState().ver = 2; null`);
  assert.equal(J(a, `typeof window.PXSaver3D`), 'undefined');
  assert.equal(J(a, `document.getElementById('vendorSaver3d').type`), 'application/octet-stream');
  assert.equal(J(a, `saverLoad()`), true, 'Bündel läuft (three.js startet in jsdom, WebGL erst beim Start)'); assert.equal(J(a, `typeof window.PXSaver3D.start`), 'function');
  assert.equal(J(a, `window.PXSaver3D.cleanText('Grüße Ärger ß')`), 'Gruesse Aerger ss'); assert.equal(J(a, `window.PXSaver3D.cleanText('')`), 'Send Pix');
  assert.equal(J(a, `window.PXSaver3D.cleanText('x'.repeat(30)).length`), 20);
});

test('Bau: Bündel ist genau einmal eingebettet, ohne „</script“; Teaser im Shop vor Update 1; Update 1 löst das Hinweis-Fenster aus (Story-Tabelle)', () => {
  const html = fs.readFileSync(path.join(root, 'www', 'index.html'), 'utf8');
  assert.equal(html.split('<script type="application/octet-stream" id="vendorSaver3d">').length - 1, 1);
  const v = fs.readFileSync(path.join(root, 'src', 'vendor', 'sstext3d.min.js'), 'utf8'); assert.doesNotMatch(v, /<\/script/i);
  const upd = fs.readFileSync(path.join(root, 'src', 'js', '66-pixel-update.js'), 'utf8');
  assert.match(upd, /\{ ver: 1, stage: 2,[^\n]*unlock: 'saver',[^\n]*show: 'saverUnlockShow', teaser: 'BILDSCHIRMSCHONER' \}/); assert.match(upd, /schaltet frei: ✦ \$\{st\.teaser\} ✦/);
  const back = fs.readFileSync(path.join(root, 'src', 'js', '74-patches-v3.33-v3.50.js'), 'utf8'); assert.match(back, /function appBack\(\) \{\n(?:  [^\n]*\n)*?  if \(typeof _cz[^\n]*\n  if \(typeof saverActive === 'function' && saverActive\(\)\) \{ saverStop\(\); return; \}/);   // v3.314: davor dürfen weitere Zeilen stehen (z. B. Snake-Zurück aus v3.313)
});
