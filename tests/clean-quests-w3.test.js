'use strict';
/* v3.350 (Sammelauftrag Welle 3, J1–J9): Clean-Quests „sauber, aber deutlich“ – farbige Kategorie-Köpfe, gelber Stern,
   deutliche Auswahl, runder Favorit-Schalter, „Projekte“ sichtbar, Checkliste als Zeilen, PXY-Symbole bei PXY + Clean. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const CSS = fs.readFileSync(path.join(__dirname, '..', 'src', 'css', '44-quests-clean.css'), 'utf8');
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.settings.questDesign = 'clean';
    const mk = (id, name, cat, o = {}) => Object.assign({id, name, cat, type: 'check', rank: 'C', days: [], created: now() - 9 * 864e5, log: {}, checklist: []}, o);
    S.habits = [mk('h1', 'Spazieren', 'fit', {checklist: [{t: 'Schuhe', done: false}, {t: 'Runde', done: false}]}), mk('h2', 'Lesen', 'learn')];
    S.ui.questCat = 'all'; S.ui.qGroup = 'cat'; S.ui.fold = {}; S.ui.tab = 'quests'; renderNav(); renderView(); null`);
  return a;
}

test('J1/J9: Kategorie-Köpfe mit Symbol-Kachel in den modernen PXY-Symbolen (Clean mit und ohne PXY)', async () => {
  const a = await app();
  assert.ok(J(a, `document.querySelectorAll('#view .qc-ghb .qc-gic svg.pxi').length`) >= 2, 'Linien-Symbol (Clean zeigt keine Pixel-Grafik)');
  assert.match(CSS, /\.qc-group:not\(\.qc-arch\) \.qc-ghb\{background:color-mix\(in srgb,var\(--qc-cat\) 16%/, 'Kopf kräftig');
  assert.match(CSS, /\.qc-list \.qc-card\{background:color-mix\(in srgb,var\(--qc-cat\) 6%/, 'Quests sanft in derselben Farbe');
  a.ev(`S.saga = sagaDefault(); S.saga.introDone = true; S.saga.chapter = 3; S.fw = S.fw || {}; S.fw.ver = 3; pxyModeSet(true); renderView(); null`);
  assert.ok(J(a, `document.querySelectorAll('#view .qc-ghb .qc-gic svg.pxi').length`) >= 2, 'PXY-Symbole');
  a.ev(`habitModal(); null`);
  assert.ok(J(a, `document.querySelectorAll('#modalRoot .catgrid [data-hc] svg.pxi').length`) === 9, 'auch im Fenster „Neue Quest“');
  a.ev(`closeModal(); pxyModeSet(false); null`);
  assert.deepEqual(a.jsErrors, []);
});

test('J3/J6/J7: gelber Stern, runder Favorit-Schalter, „Projekte“ direkt sichtbar', async () => {
  const a = await app();
  assert.equal(J(a, `!!document.querySelector('#view .qc-actions #projq')`), true);
  a.ev(`window.__pm = 0; const o = projModal; projModal = () => { window.__pm++; }; document.querySelector('#projq').click(); projModal = o; null`);
  assert.equal(J(a, 'window.__pm'), 1, 'öffnet die Projekt-Verwaltung');
  assert.match(CSS, /\.qc-favb \.qc-ic[^{]*\{color:#c98a00;fill:#ffd23f\}/);
  assert.match(CSS, /\.sheet\.qcm \.tgl:after\{[^}]*border-radius:50%!important/);
  assert.match(CSS, /\.sheet\.qcm \.seg button\.on\{background:var\(--qc-acc\)!important;color:#fff!important/, 'J4: Auswahl deutlich');
  assert.deepEqual(a.jsErrors, []);
});

test('J8: Checkliste als eine Zeile je Punkt – hinzufügen, entfernen, speichern; alte Daten bleiben', async () => {
  const a = await app();
  a.ev(`habitModal('h1'); null`);
  assert.deepEqual(J(a, `[...document.querySelectorAll('#hcl .ckin')].map(i => i.value)`), ['Schuhe', 'Runde']);
  assert.equal(J(a, `!!document.querySelector('textarea#hcl')`), false, 'kein Sammel-Textfeld mehr');
  a.ev(`const i = document.querySelector('#hckin'); i.value = 'Dehnen'; document.querySelector('#hckadd').click(); null`);
  assert.equal(J(a, `document.querySelectorAll('#hcl .ckrow').length`), 3);
  a.ev(`const i = document.querySelector('#hckin'); i.value = 'Wasser'; i.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true})); null`);
  assert.equal(J(a, `document.querySelectorAll('#hcl .ckrow').length`), 4, 'Enter fügt hinzu');
  a.ev(`document.querySelector('#hcl .ckrow .ckdel').click(); null`);
  a.ev(`document.querySelector('#hckin').value = 'Noch offen'; document.querySelector('#hsave').click(); null`);
  assert.deepEqual(J(a, `S.habits.find(h => h.id === 'h1').checklist.map(c => c.t)`), ['Runde', 'Dehnen', 'Wasser', 'Noch offen'], 'nicht bestätigte Eingabe geht nicht verloren');
  assert.deepEqual(a.jsErrors, []);
});

test('J5: Quest-Fenster ohne Emoji in Tageszeit, Projekt, Erinnerung, Archivieren', async () => {
  const a = await app();
  a.ev(`habitModal('h1'); null`);
  const t = J(a, `document.querySelector('#modalRoot .sheet').innerHTML`);
  assert.doesNotMatch(t, /☀️|🌤|🌙|📁|📦|🔔/u);
  assert.deepEqual(a.jsErrors, []);
});
