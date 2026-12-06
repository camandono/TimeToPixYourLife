'use strict';
/* v3.367 (Sammelauftrag Welle 8, K1): Ruhe hinter Fenstern, kein unnötiger Neubau, Vorschau ohne Aufblitzen, Pferd nicht über fremden Fenstern. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.ui.tab = 'pet'; renderView(); null`);
  return a;
}

test('Display steht hinter offenen Fenstern still, Ausnahme data-lcdlive', async () => {
  const a = await app();
  await sleep(20);
  assert.equal(J(a, `lcdCalm()`), false);
  a.ev(`openModal('Test', '<p>x</p>'); null`); await sleep(20);
  assert.equal(J(a, `document.body.classList.contains('mopen')`), true);
  assert.equal(J(a, `lcdCalm()`), true);
  a.ev(`openModal('Live', '<p data-lcdlive>x</p>'); null`); await sleep(20);
  assert.equal(J(a, `lcdCalm()`), false);
  a.ev(`closeModal(); null`); await sleep(20);
  assert.equal(J(a, `lcdCalm()`), false);
  assert.match(R('js/90-loop-boot.js'), /!\(typeof lcdCalm === 'function' && lcdCalm\(\)\)\) render\(\)/);
  assert.match(R('css/66-ruhe-hinter-fenstern.css'), /body\.mopen #app \*[^{]*\{animation-play-state:paused!important\}/);
});

test('Auffrischen baut die Pixel-Ansicht nur bei Änderung neu', async () => {
  const a = await app();
  a.ev(`window._n0 = document.querySelector('#view').firstElementChild; null`);
  assert.equal(J(a, `renderViewSoft()`), false, 'gleiches HTML → kein Neubau');
  assert.equal(J(a, `document.querySelector('#view').firstElementChild === window._n0`), true);
  a.ev(`document.querySelector('#view')._petHtml = 'alt'; null`);
  assert.equal(J(a, `renderViewSoft()`), true, 'anderes HTML → Neubau');
  assert.equal(J(a, `document.querySelector('#view').firstElementChild === window._n0`), false);
  const L = R('js/90-loop-boot.js');
  assert.match(L, /!czh\) renderViewSoft\(\); else renderNav\(\);/);
  assert.match(L, /FRAME % 4 === 0 && !\(typeof czHold === 'function' && czHold\(\)\)\) renderViewSoft\(\);/);
});

test('Geräte-Vorschau ist ein Canvas, kein nachladendes Bild', () => {
  const V = R('js/84-view-settings.js');
  assert.match(V, /slot\.replaceWith\(cv\)/);
  assert.doesNotMatch(V, /const url = cv\.toDataURL\(\);\s*box\.innerHTML/);
  assert.match(V, /catch \(e\) \{ logErr\('84:devprev', e\); box\.remove\(\); \}/);
});

test('Vorschauen im Fenster stehen bei „Bewegung reduzieren“ und im Hintergrund', () => {
  assert.match(R('js/82-look-editor.js'), /if \(document\.hidden \|\| previewStill\(\)\) return; fr\+\+; drawPrev\(\);/);
  assert.match(R('js/80-view-shop.js'), /if \(document\.hidden \|\| previewStill\(\)\) return; drawTry\(\);/);
  assert.match(R('js/39-vorrang.js'), /function previewStill\(\)/);
});

test('Holzpferd verschwindet sofort, wenn ein anderes Fenster aufgeht', async () => {
  const a = await app();
  a.ev(`S.ui.tab = 'pet'; renderView(); horseDev(); null`);
  assert.equal(J(a, `!!_hrs && _hrs.place`), 'pet');
  a.ev(`openModal('Gerät & Design', '<p>x</p>'); null`);
  await sleep(20);
  assert.equal(J(a, `_hrs`), null, 'nicht erst nach 3 s');
  assert.equal(J(a, `document.querySelectorAll('.hrs:not(.hop)').length`), 0);
});
