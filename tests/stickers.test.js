'use strict';
/* v3.160/161: Sticker-Paket – Kategorien (kein „Meme · Aktuell“ mehr), Reihenfolge, „Alle“ zeigt wirklich alle, Fach blättert in beide Richtungen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { bootApp } = require('./helpers/app');
const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

test('Sticker: Kategorien, Reihenfolge, Bilder, „Alle“ im Bekleben-Fach', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.onboard = true; closeModal(); null`);
  const cats = J(a, '[...new Set(STICKERS.map(s => s.cat))]');
  assert.deepEqual(cats, ['Pixel', 'Süß', 'Meme', 'Anime/Manga', 'Retro', 'Musik', 'Essen', 'Dark', 'Album/Holo', 'Belohnung']); // v3.249: „Pixel“, v3.253: „Belohnung“
  assert.equal(J(a, 'STICKERS.length'), 78, 'v3.249/v3.253: 64 + 11 Pixel- + 3 Belohnungs-Sticker (6 alte aussortiert, bleiben aber für Besitzer)');
  assert.equal(J(a, 'stkVisible().length'), 72, 'ohne Besitz: 6 aussortierte nicht im Shop');
  assert.ok(J(a, `STICKERS.every(s => s.img.startsWith('data:image/'))`), 'jeder Sticker hat ein Bild');
  assert.equal(J(a, `STK.sticker_053.cat`), 'Meme', 'ehemals „Meme · Aktuell“');
  a.ev(`S.pet = newPet('welle'); S.pet.stage = 5; S.ui.tab = 'pet'; renderView(); const T = stkState(); STICKERS.forEach(s => T.own[s.id] = true); stkEditStart(); window._stkCat = 'Alle'; stkToolbar(); null`);
  assert.equal(a.w.document.querySelectorAll('#stktb [data-stadd]').length, 78, '„Alle“ zeigt alle besessenen 78');
  const src = fs.readFileSync(path.join(__dirname, '..', 'src/js/71-patches-v2.80.js'), 'utf8');
  assert.doesNotMatch(src, /ev\.clientY > sy \|\| tray\.scrollTop > 0/, 'alte Sperre: nach oben wischen am Fachanfang wurde zum Ziehen');
  assert.match(src, /held = true/, 'Aufnehmen per kurzem Halten');
  assert.deepEqual(a.jsErrors, []);
});
