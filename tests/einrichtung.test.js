'use strict';
/* v3.349 (Sammelauftrag Welle 2, H1–H4): Aussehen-Reiter Monster/Klamotten/Zimmer, lesbare Muster-Leiste, Farbkasten vor dem Pfeil,
   kompakte Einrichtung/Onboarding (Ei, Profil, Quests in zwei Ebenen, Erinnerungen, Freigaben) und Shop-Bereiche als kleine Knöpfe. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.ui.obStep = 0; S.ui.tab = 'pet'; renderNav(); renderView(); null`);
  return a;
}

test('H1/H4: Aussehen – drei eigene Reiter, Muster mit Vorschau und Namen, Farbkasten direkt vor dem Pfeil', async () => {
  const a = await app();
  a.ev(`closeModal(); lookModal('monster'); null`);
  assert.deepEqual(J(a, `[...document.querySelectorAll('#modalRoot .looktabs.lt3 .lt')].map(b => b.dataset.ltab)`), ['monster', 'outfit', 'room']);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot .lkpat .lkp .lkpi').length`), 6, '5 Muster + Wangen, je mit Vorschau');
  assert.deepEqual(J(a, `[...document.querySelectorAll('#modalRoot .lkpat .lkp span')].map(s => s.textContent)`), ['Keins', 'Punkte', 'Streifen', 'Sterne', 'Herzen', 'Wangen']);
  const head = J(a, `[...document.querySelector('#modalRoot .lkfold .fhead').children].map(e => e.tagName)`);
  assert.deepEqual(head.slice(-2), ['I', 'EM'], 'Farbkasten steht direkt vor dem Pfeil');
  const css = R('src/css/68-einrichtung.css');
  assert.match(css, /\.fsec\.lkfold \.fhead em\{margin-left:0/, 'Pfeil schiebt den Kasten nicht mehr in die Mitte');
  a.ev(`document.querySelector('#modalRoot [data-ltab="outfit"]').click(); null`);
  assert.equal(J(a, `!!document.querySelector('#modalRoot .lkpat')`), false, 'Klamotten-Reiter zeigt keine Muster');
  assert.deepEqual(a.jsErrors, []);
});

test('H3: Quest-Auswahl – 3×3-Raster, dann Vorlagen mit Zurück; Auswahl bleibt über beide Ebenen', async () => {
  const a = await app();
  a.ev(`S.habits = []; starterQuests(); null`);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot .sqgrid .sqcat').length`), 9);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot [data-pk]').length`), 0, 'erst nur Kategorien');
  a.ev(`document.querySelector('[data-sqcat="mind"]').click(); document.querySelector('[data-pk]').click(); null`);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot [data-pk]').length`), 8);
  a.ev(`document.querySelector('#sqback').click(); null`);
  assert.equal(J(a, `document.querySelector('[data-sqcat="mind"] .sqn').textContent`), '1', 'Zähler an der Kategorie');
  assert.match(J(a, `document.querySelector('#sqok').textContent`), /1 Quest übernehmen/);
  a.ev(`document.querySelector('#sqok').click(); null`);
  assert.equal(J(a, 'S.habits.length'), 1);
  assert.equal(J(a, 'S.habits[0].cat'), 'mind');
  assert.deepEqual(a.jsErrors, []);
});

test('H2/H3: Erinnerungen und Freigaben – Zeilen mit Schalter, eine Seite, kein Emoji', async () => {
  const a = await app();
  a.ev(`askReminders(() => {}); null`);
  assert.ok(J(a, `document.querySelector('#modalRoot .sheet').classList.contains('obpro')`));
  const n = J(a, `document.querySelectorAll('#modalRoot .obrow .obsw[role="switch"]').length`);
  assert.ok(n >= 5, 'Schalter-Zeilen');
  a.ev(`const s = document.querySelector('#modalRoot .obsw'); window.__w = s.classList.contains('on'); s.click(); null`);
  assert.equal(J(a, `document.querySelector('#modalRoot .obsw').getAttribute('aria-checked')`), J(a, 'window.__w') ? 'false' : 'true');
  a.ev(`closeModal(); permModal(true, () => {}); null`);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot .obrow').length`), J(a, 'PERMS.length'));
  assert.equal(J(a, `!!document.querySelector('#modalRoot .permrow')`), false, 'alte große Karten entfallen');
  const txt = J(a, `document.querySelector('#modalRoot .sheet').textContent`);
  assert.doesNotMatch(txt, /[\u{1F300}-\u{1FAFF}]/u, 'kein Emoji');
  assert.deepEqual(a.jsErrors, []);
});

test('H3: Ei-Auswahl – erst antippen, dann bestätigen', async () => {
  const a = await app();
  a.ev(`eggModal(); null`);
  assert.equal(J(a, `document.querySelector('#eggok').disabled`), true);
  a.ev(`document.querySelector('[data-egg="welle"]').click(); null`);
  assert.match(J(a, `document.querySelector('#eggok').textContent`), /-Ei nehmen/);
  a.ev(`document.querySelector('#eggok').click(); null`);
  assert.equal(J(a, 'S.pet.line'), 'welle');
  assert.deepEqual(a.jsErrors, []);
});
