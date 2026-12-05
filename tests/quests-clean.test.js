'use strict';
/* v3.329 (Etappe Q1): Quest-Reiter im Clean-Design (44-view-quests-clean.js) – gleiche Quests und Reihenfolge wie die
   Pixel-Ansicht, gleiche Abhak-Logik, keine Pixel-Grafik, Kontrast ≥ 4,5 : 1 für alle Pixelmon-Linien. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal();
    const k = dkey(), mk = (id, name, cat, o = {}) => Object.assign({id, name, cat, type: 'check', rank: 'C', days: [], created: now() - 9 * 864e5, log: {}, checklist: []}, o);
    S.habits = [mk('h1', 'Wasser', 'health', {type: 'count', target: 8, log: {[k]: 2}}), mk('h2', 'Spazieren', 'fit', {tod: 'e'}), mk('h3', 'Liegestütze', 'fit', {tod: 'm'}),
      mk('h4', 'Lesen', 'learn'), mk('h5', 'Steuer', 'money', {type: 'once', due: kAdd(k, 2)}), mk('h6', 'Meditieren', 'mind'), mk('h7', 'Fertig', 'fit', {log: {[k]: 1}}),
      mk('h8', 'Alt', 'fit', {archived: kAdd(k, -3)}), mk('h9', 'Nur Montag', 'learn', {days: [(fromKey(k).getDay() + 1) % 7]})]; null`);
  return a;
}
const ids = (html, sel) => [...html.matchAll(new RegExp(`class="${sel}[^"]*"[^>]*data-hid="([^"]+)"`, 'g'))].map(m => m[1]);

test('Clean zeigt dieselben Quests in derselben Reihenfolge wie die Pixel-Ansicht', async () => {
  const a = await app();
  for (const [cat, grp] of [['all', 'list'], ['open', 'list'], ['done', 'list'], ['all', 'cat'], ['fit', 'cat']]) {
    a.ev(`S.ui.questCat = '${cat}'; S.ui.qGroup = '${grp}'; S.ui.fold = {}; null`);
    const pix = ids(a.ev('viewQuests()'), 'item q qcard'), cl = ids(a.ev('viewQuestsClean()'), 'qc-card');
    assert.ok(cl.length > 0, cat + '/' + grp + ' nicht leer');
    if (grp === 'list') assert.deepEqual(cl, pix, cat + '/' + grp);
    else { // Kategorie-Ansicht: Pixel klappt erledigte Kategorien ein → Clean enthält Pixel als Teilfolge, Reihenfolge gleich
      assert.deepEqual(cl.filter(x => pix.includes(x)), pix, cat + '/' + grp); }
  }
  // Kategorien: Morgens vor Abends, Erledigtes unten (gemeinsame Sortierung questSort)
  a.ev(`S.ui.questCat = 'all'; S.ui.qGroup = 'cat'; null`);
  const fit = ids(a.ev('viewQuestsClean()'), 'qc-card').filter(x => ['h2', 'h3', 'h7'].includes(x));
  assert.deepEqual(fit, ['h3', 'h2', 'h7']);
  assert.ok(!ids(a.ev('viewQuestsClean()'), 'qc-card').includes('h8'), 'archivierte Quest nicht unter ALLE');
  // Archiv (eigene Darstellung kommt in Q2): dieselbe Menge wie die Pixel-Ansicht
  a.ev(`S.ui.questCat = 'archive'; null`);
  assert.deepEqual(ids(a.ev('viewQuestsClean()'), 'qc-card'), [...a.ev('viewQuests()').matchAll(/data-aid="([^"]+)"/g)].map(m => m[1]));
});

test('Abhaken und Zählen laufen über dieselbe Logik (toggleHabit/incHabit)', async () => {
  const a = await app();
  a.ev(`S.settings.questDesign = 'clean'; S.ui.tab = 'quests'; S.ui.questCat = 'all'; renderView(); null`);
  assert.ok(a.ev(`!!document.querySelector('#view .qc')`), 'Clean-Ansicht aktiv');
  assert.equal(a.ev(`doneOn(S.habits.find(h => h.id === 'h4'), dkey())`), false);
  a.ev(`document.querySelector('#view .qc [data-q="h4"]').click(); null`); await sleep(20);
  assert.equal(a.ev(`doneOn(S.habits.find(h => h.id === 'h4'), dkey())`), true);
  assert.ok(a.ev(`document.querySelector('#view .qc [data-q="h4"]').classList.contains('on')`));
  a.ev(`document.querySelector('#view .qc [data-q="h4"]').click(); null`); await sleep(20);
  assert.equal(a.ev(`doneOn(S.habits.find(h => h.id === 'h4'), dkey())`), false, 'zurücknehmen');
  a.ev(`document.querySelector('#view .qc [data-inc="h1"]').click(); null`); await sleep(20);
  assert.equal(a.ev(`S.habits.find(h => h.id === 'h1').log[dkey()]`), 3);
  a.ev(`document.querySelector('#view .qc [data-dec="h1"]').click(); null`); await sleep(20);
  assert.equal(a.ev(`S.habits.find(h => h.id === 'h1').log[dkey()]`), 2);
  // zurück auf Pixel: alte Ansicht, Filter bleibt
  a.ev(`S.ui.questCat = 'open'; qcToggle(false); null`);
  assert.ok(a.ev(`!document.querySelector('#view .qc') && !!document.querySelector('#view .qneu')`));
  assert.equal(a.ev('S.ui.questCat'), 'open');
});

test('Clean-HTML: keine Bilder, Sprites, Pixelschrift oder Emojis; Linien-Symbol im Reiter', async () => {
  const a = await app();
  a.ev(`S.settings.questDesign = 'clean'; S.ui.tab = 'quests'; renderView(); null`);
  const html = a.ev(`document.querySelector('#view .qc').outerHTML`);
  assert.doesNotMatch(html, /<img|<canvas|data-ic|class="(?:[^"]*\s)?(spr|ic|px|pxf)[\s"]/);
  assert.doesNotMatch(html, /\p{Extended_Pictographic}/u, 'kein Emoji');
  assert.match(html, /<svg class="qc-ic/);
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'css', '44-quests-clean.css'), 'utf8');
  assert.doesNotMatch(css, /Press Start|VT323|var\(--pf\)|var\(--tf\)|url\(/);
  assert.ok(a.ev(`!!document.querySelector('#nav [data-tab="quests"] svg.qc-nav')`), 'Reiter-Symbol als Linie');
  a.ev(`qcToggle(false); null`);
  assert.ok(a.ev(`!document.querySelector('#nav [data-tab="quests"] svg.qc-nav')`), 'Pixel: altes Symbol');
  // leere Liste: nur Text
  a.ev(`S.habits = []; S.settings.questDesign = 'clean'; renderView(); null`);
  assert.match(a.ev(`document.querySelector('#view .qc').textContent`), /Noch keine Quests/);
});

test('Kontrast ≥ 4,5 : 1 für den Akzent jeder Pixelmon-Linie (auch weiße Schrift auf Akzent)', async () => {
  const a = await app();
  const R = J(a, `Object.keys(LINES).map(l => { const c = qcAccentOf(LINES[l].base); return [l, qcContrast(c, QC_BG), qcContrast(c, '#ffffff')]; })`);
  assert.ok(R.length >= 8, 'alle Linien geprüft: ' + R.length);
  for (const [l, bg, white] of R) { assert.ok(bg >= 4.5, l + ' gegen Fläche ' + bg.toFixed(2)); assert.ok(white >= 4.5, l + ' weiß ' + white.toFixed(2)); }
  assert.equal(a.ev(`qcAccentOf('#123456')`), '#123456', 'dunkle Farben bleiben unverändert');
  for (const l of ['glut', 'schatten']) { a.ev(`S.pet.line = '${l}'; null`); assert.equal(a.ev('qcAccent()'), a.ev(`qcAccentOf(LINES['${l}'].base)`)); }
  a.ev(`S.pet = null; null`); assert.ok(a.ev(`qcContrast(qcAccent(), QC_BG)`) >= 4.5, 'ohne Pixelmon');
});

test('Speicherfeld questDesign: Standard pixel, Migration v9, Weiche nur über den Schalter', async () => {
  const a = await app();
  assert.equal(a.ev('defaultState().settings.questDesign'), 'pixel');
  assert.equal(a.ev('SCHEMA_V'), 9);
  assert.equal(a.ev(`(() => { const st = {settings: {}}; runMigrations(st, 8); return st.settings.questDesign; })()`), 'pixel');
  assert.equal(a.ev(`(() => { const st = {settings: {questDesign: 'clean'}}; runMigrations(st, 8); return st.settings.questDesign; })()`), 'clean');
  assert.equal(a.ev(`(() => { const st = {settings: {questDesign: '<x>'}}; runMigrations(st, 8); return st.settings.questDesign; })()`), 'pixel');
  a.ev(`S.ui.tab = 'quests'; renderView(); null`);
  assert.ok(a.ev(`!document.querySelector('#view .qc')`), 'Standard: Pixel-Ansicht');
});
