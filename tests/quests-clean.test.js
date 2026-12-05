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
    assert.deepEqual(cl, pix, cat + '/' + grp + ' (gleiche Einklapp-Regel)');
  }
  // Kategorien: Morgens vor Abends, Erledigtes unten (gemeinsame Sortierung questSort)
  a.ev(`S.ui.questCat = 'all'; S.ui.qGroup = 'cat'; null`);
  const fit = ids(a.ev('viewQuestsClean()'), 'qc-card').filter(x => ['h2', 'h3', 'h7'].includes(x));
  assert.deepEqual(fit, ['h3', 'h2', 'h7']);
  assert.ok(!ids(a.ev('viewQuestsClean()'), 'qc-card').includes('h8'), 'archivierte Quest nicht unter ALLE');
  // Archiv: dieselbe Menge und Reihenfolge wie die Pixel-Ansicht
  a.ev(`S.ui.questCat = 'archive'; null`);
  const aid = h => [...h.matchAll(/data-aid="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(aid(a.ev('viewQuestsClean()')), aid(a.ev('viewQuests()')));
  assert.deepEqual(aid(a.ev('viewQuestsClean()')), ['h8']);
});

test('Abhaken und Zählen laufen über dieselbe Logik (toggleHabit/incHabit)', async () => {
  const a = await app();
  a.ev(`S.settings.questDesign = 'clean'; S.ui.tab = 'quests'; S.ui.questCat = 'all'; S.ui.qGroup = 'list'; renderView(); null`); // Liste: erledigte Kategorie klappt sonst zu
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
  assert.ok(a.ev('SCHEMA_V') >= 9);   // v3.344: Schema 10 (PXY-Design)
  assert.equal(a.ev(`(() => { const st = {settings: {}}; runMigrations(st, 8); return st.settings.questDesign; })()`), 'pixel');
  assert.equal(a.ev(`(() => { const st = {settings: {questDesign: 'clean'}}; runMigrations(st, 8); return st.settings.questDesign; })()`), 'clean');
  assert.equal(a.ev(`(() => { const st = {settings: {questDesign: '<x>'}}; runMigrations(st, 8); return st.settings.questDesign; })()`), 'pixel');
  a.ev(`S.ui.tab = 'quests'; renderView(); null`);
  assert.ok(a.ev(`!document.querySelector('#view .qc')`), 'Standard: Pixel-Ansicht');
});

test('Q2: Projekte, Fristen, Favoriten und Einklappen wie in der Pixel-Ansicht', async () => {
  const a = await app();
  a.ev(`S.habits.find(h => h.id === 'h2').project = 'Umzug'; S.habits.find(h => h.id === 'h5').project = 'Umzug'; S.habits.find(h => h.id === 'h6').project = 'Ruhe';
    S.projects = {Umzug: {col: '#e06a3a', goal: 'Bis März'}, Ruhe: {col: '#2f9be0'}}; null`);
  for (const [cat, proj] of [['all', ''], ['open', ''], ['all', 'Umzug'], ['due', ''], ['fit', '']]) {
    a.ev(`S.ui.questCat = '${cat}'; S.ui.qGroup = 'proj'; S.ui.questProj = '${proj}'; S.ui.fold = {}; null`);
    assert.deepEqual(ids(a.ev('viewQuestsClean()'), 'qc-card'), ids(a.ev('viewQuests()'), 'item q qcard'), cat + '/' + proj);
  }
  // Einklappen teilt den Zustand (S.ui.fold) mit der Pixel-Ansicht
  a.ev(`S.ui.questCat = 'all'; S.ui.qGroup = 'cat'; S.ui.questProj = ''; S.ui.fold = {}; S.settings.questDesign = 'clean'; S.ui.tab = 'quests'; renderView(); null`);
  assert.ok(a.ev(`!!document.querySelector('#view .qc [data-q="h3"]')`));
  a.ev(`document.querySelector('#view .qc [data-fold="fit"]').click(); null`); await sleep(20);
  assert.ok(a.ev(`!document.querySelector('#view .qc [data-q="h3"]')`), 'Fitness eingeklappt');
  assert.match(a.ev(`document.querySelector('#view .qc [data-fold="fit"]').textContent`), /offen · als Nächstes: Liegestütze/);
  a.ev(`qcToggle(false); null`);
  assert.ok(a.ev(`!document.querySelector('#view [data-q="h3"]')`), 'auch in Pixel eingeklappt');
  a.ev(`qcToggle(true); document.querySelector('#view .qc [data-fold="fit"]').click(); null`); await sleep(20);
  // Segment-Menü und Filterfeld setzen dieselben S.ui-Felder
  a.ev(`document.querySelector('#view .qc [data-qc="open"]').click(); null`); await sleep(20);
  assert.equal(a.ev('S.ui.questCat'), 'open');
  assert.ok(a.ev(`!document.querySelector('#view .qc-panel')`));
  a.ev(`document.querySelector('#qcfilt').click(); null`); await sleep(20);
  assert.ok(a.ev(`!!document.querySelector('#view .qc-panel [data-qc="due"]') && !!document.querySelector('#view .qc-panel [data-qp="Umzug"]') && !!document.querySelector('#view .qc-panel [data-qg="proj"]')`));
  a.ev(`document.querySelector('#view .qc-panel [data-qp="Umzug"]').click(); null`); await sleep(20);
  assert.equal(a.ev('S.ui.questProj'), 'Umzug');
  assert.ok(a.ev(`!!document.querySelector('#view .qc-active [data-qp="Umzug"]')`), 'aktiver Projekt-Filter sichtbar und entfernbar');
  // Fristen-Leiste und Frist-Text an der Karte, Favorit-Stern
  a.ev(`S.ui.questProj = ''; S.ui.questCat = 'all'; S.favs = [Object.assign({fid: 'f1'}, S.habits.find(h => h.id === 'h4'))]; S.habits.find(h => h.id === 'h4').favId = 'f1'; renderView(); null`);
  assert.match(a.ev(`document.querySelector('#view .qc-duebar').textContent`), /Frist naht.*Steuer/);
  assert.match(a.ev(`document.querySelector('#view .qc-card[data-hid="h5"] .qc-due').textContent`), /noch 2 Tage/);
  assert.ok(a.ev(`!!document.querySelector('#view .qc-card[data-hid="h4"] .qc-fav svg')`), 'Favorit als Linien-Stern');
  // Archiv: Zurückholen über dieselbe Logik
  a.ev(`S.ui.questCat = 'archive'; renderView(); document.querySelector('#view .qc [data-unarch="h8"]').click(); null`); await sleep(20);
  assert.equal(a.ev(`!!S.habits.find(h => h.id === 'h8').archived`), false);
  assert.doesNotMatch(a.ev(`document.querySelector('#view .qc').outerHTML`), /\p{Extended_Pictographic}/u);
});

test('Q3: Checkliste, Wischen, Mini-Quests, Kleine Siege, Schonmodus und Schnellknöpfe in Clean', async () => {
  const a = await app();
  a.ev(`const h = S.habits.find(x => x.id === 'h4'); h.checklist = [{t: 'Kapitel 1'}, {t: 'Notizen'}]; h.mini = '1 Seite';
    S.wins = [{d: dkey(), t: '<b>Anruf</b> erledigt', ts: now()}]; S.ui.miniOpen = true;
    S.settings.questDesign = 'clean'; S.ui.tab = 'quests'; S.ui.questCat = 'all'; S.ui.qGroup = 'list'; renderView(); null`);
  // Schnellknöpfe mit denselben IDs wie die Pixel-Ansicht
  for (const id of ['focusq', 'winq', 'calq', 'hardday', 'winq2', 'minifold', 'miniadd', 'miniedit']) assert.ok(a.ev(`!!document.querySelector('#view .qc #${id}')`), id);
  // Checkliste über toggleCheckItem
  a.ev(`document.querySelector('#view .qc [data-ck="h4|1"]').click(); null`); await sleep(20);
  assert.equal(a.ev(`ckDone(S.habits.find(x => x.id === 'h4'), 1)`), true);
  assert.match(a.ev(`document.querySelector('#view .qc-card[data-hid="h4"] .qc-info').textContent`), /1 von 2 Punkten/);
  // Wischen: dieselbe Bindung wie die Pixel-Karten (bindQuestSwipe)
  assert.equal(a.ev(`document.querySelector('#view .qc-card[data-hid="h4"]')._sw`), 1);
  // Mini-Quest abhaken (markMini)
  const mid = a.ev(`allMini()[0].id`);
  a.ev(`document.querySelector('#view .qc [data-mini="${mid}"]').click(); null`); await sleep(20);
  assert.ok(a.ev(`(S.mini[dkey()] || []).includes('${mid}')`));
  // Kleine Siege: Text maskiert
  const wins = a.ev(`document.querySelector('#view .qc-wins').innerHTML`);
  assert.match(wins, /&lt;b&gt;Anruf&lt;\/b&gt; erledigt/);
  // Schonmodus + wenig Energie: Hinweis, Mini-Quests oben, Mini-Version an der Karte
  a.ev(`S.hard[dkey()] = true; S.checkin[dkey()] = {energy: 'low'}; renderView(); null`);
  const html = a.ev(`document.querySelector('#view .qc').outerHTML`);
  assert.match(html, /Schonmodus ist an/); assert.ok(a.ev(`!!document.querySelector('#view .qc #hardend')`));
  assert.ok(html.indexOf('qc-minis') < html.indexOf('qc-filter'), 'Mini-Quests im Schonmodus oben');
  assert.match(html, /Mini-Version: 1 Seite/);
  assert.match(html, /Wenig Energie heute/);
  assert.doesNotMatch(html, /\p{Extended_Pictographic}/u);
  assert.doesNotMatch(html, /<img|<canvas/);
});

test('Q4: Schalter in den Einstellungen, Textkontraste, Fokus bleibt nach Tastatur-Abhaken', async () => {
  const a = await app();
  a.ev(`settingsSec = 'GERÄT'; settingsModal(); null`);
  assert.ok(a.ev(`!!document.querySelector('[data-qdesign="clean"]')`), 'Schalter sichtbar (nicht nur DEV)');
  a.ev(`document.querySelector('[data-qdesign="clean"]').click(); null`); await sleep(20);
  assert.equal(a.ev('S.settings.questDesign'), 'clean');
  assert.ok(a.ev(`document.querySelector('[data-qdesign="clean"]').classList.contains('on')`));
  a.ev(`document.querySelector('[data-qdesign="pixel"]').click(); null`); await sleep(20);
  assert.equal(a.ev('S.settings.questDesign'), 'pixel');
  a.ev(`closeModal(); null`);
  // Textfarben aus dem CSS: ≥ 4,5 : 1 auf Karte (#fff) und Fläche (QC_BG)
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'css', '44-quests-clean.css'), 'utf8');
  const v = n => (css.match(new RegExp(n + ':(#[0-9a-f]{6})', 'i')) || [])[1];
  const cols = {ink: v('--qc-ink'), sub: v('--qc-sub'), over: (css.match(/qc-due-over\{--qc-dc:(#[0-9a-f]{6})/) || [])[1], today: (css.match(/qc-due-today\{--qc-dc:(#[0-9a-f]{6})/) || [])[1], soon: (css.match(/qc-due-soon\{--qc-dc:(#[0-9a-f]{6})/) || [])[1], fav: (css.match(/\.qc-fav\{[^}]*color:(#[0-9a-f]{6})/) || [])[1]};
  for (const [n, c] of Object.entries(cols)) { assert.ok(c, n + ' gefunden'); for (const bg of ['#ffffff', a.ev('QC_BG')]) assert.ok(a.ev(`qcContrast('${c}', '${bg}')`) >= 4.5, `${n} ${c} auf ${bg}`); }
  // Tastatur: nach dem Abhaken steht der Fokus wieder auf dem Haken (Liste klappt nicht zu)
  a.ev(`S.settings.questDesign = 'clean'; S.ui.tab = 'quests'; S.ui.questCat = 'all'; S.ui.qGroup = 'list'; renderView(); null`);
  a.ev(`const b = document.querySelector('#view .qc [data-q="h4"]'); b.focus(); b.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, detail: 0})); null`);
  await sleep(30);
  assert.equal(a.ev(`document.activeElement && document.activeElement.dataset.q`), 'h4');
  // Bedienelemente beschriftet
  assert.equal(a.ev(`[...document.querySelectorAll('#view .qc button')].filter(b => !(b.textContent.trim() || b.getAttribute('aria-label'))).length`), 0, 'jeder Knopf hat Text oder aria-label');
});
