'use strict';
/* v3.348 (Sammelauftrag Welle 1, F1–F8): Shop ist ein reiner Shop mit Obergruppen; eigene Fotos, Sticker und Pixel-Update stehen in
   „Gerät & Design“ (84-geraet-design.js) mit klappbaren Bereichen, die an Ort und Stelle klappen; Sticker je Gerät auch für die PXY. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
async function app(ver = 3) {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true;
    S.saga.chapter = ${ver}; S.ui.obStep = 0; S.saga.trojan = true; S.saga.port = true; S.fw = S.fw || {}; S.fw.ver = ${ver}; S.ui.tab = 'pet'; renderNav(); renderView(); null`);
  return a;
}

test('F8: Shop-Obergruppen decken jeden Bereich genau einmal ab, „Sticker“ ist kein Shop-Bereich mehr', async () => {
  const a = await app(3);
  const groups = J(a, 'SHOP_GROUPS.map(g => g.id)'), sup = J(a, 'SHOP_SUPER');
  assert.ok(!groups.includes('sticker'), 'Sticker zog nach Gerät & Design');
  groups.forEach(g => assert.equal(sup.filter(x => x.grps.includes(g)).length, 1, g + ' genau einer Obergruppe zugeordnet'));
  a.ev(`S.ui.tab = 'shop'; S.ui.shopGrp = 'deco'; renderNav(); renderView(); null`);
  /* v3.349 (Andi): alle Bereiche als kleine Knöpfe sofort sichtbar, nach Obergruppe geordnet – keine Karten zum Aufklappen */
  assert.equal(J(a, `document.querySelectorAll('#view .shopcat').length`), 3, 'drei schmale Obergruppen-Zeilen');
  assert.equal(J(a, `document.querySelectorAll('#view .shopcats [data-sg]').length`), groups.filter(g => g !== 'event').length, 'jeder Bereich direkt als Knopf');
  assert.equal(J(a, `!!document.querySelector('#view [data-ssup], #view .ssup')`), false, 'keine großen Obergruppen-Karten mehr');
  assert.equal(J(a, `document.querySelector('#view .shopcat-home [data-sg].on').dataset.sg`), 'deco');
  a.ev(`document.querySelector('#view [data-sg="outfit"]').click(); null`);
  assert.equal(J(a, 'S.ui.shopGrp'), 'outfit');
  a.ev(`S.ui.shopGrp = 'device'; renderView(); null`);
  assert.equal(J(a, `!!document.querySelector('#view .fwshop, #view .pbgshop, #view .stkintro')`), false, 'keine Gerät-Sachen mehr im Shop');
  assert.equal(J(a, `!!document.querySelector('#view [data-shopds]')`), true, 'Hinweis-Karte führt nach Gerät & Design');
});

test('F2–F6: Gerät & Design – eigene Fotos unter Display-Hintergrund, Sticker mit Überschrift, Pixel-Update unten, Klappen ohne Neuaufbau', async () => {
  const a = await app(3);
  a.ev('designSheet(); null');
  const order = J(a, `[...document.querySelectorAll('#modalRoot .dsfold:not(.dsfold .dsfold)')].map(s => s.dataset.dsfk)`);
  assert.deepEqual(order, ['shell', 'lcd', 'bg', 'print', 'sky', 'stk', 'fw'], 'Reihenfolge, Pixel-Update ganz unten');
  assert.equal(J(a, `!!document.querySelector('#modalRoot [data-dsfk="bg"] .dspbg [data-dspbgadd]')`), true, 'eigene Fotos direkt im Bereich Display-Hintergrund');
  assert.equal(J(a, `document.querySelector('#modalRoot [data-dsfk="stk"] .dsfh b').textContent`), 'Sticker');
  assert.equal(J(a, `!!document.querySelector('#modalRoot [data-dsfk="stk"] #dsstk') && !!document.querySelector('#modalRoot [data-dsfk="stk"] #dsshop')`), true, 'Bekleben und Mehr im Shop');
  assert.ok(J(a, `document.querySelectorAll('#modalRoot [data-dsfk="stk"] .dsfold[data-dsfk^="stkc_"]').length`) >= 3, 'Sticker-Kategorien klappbar (F6)');
  a.ev(`window._sheet = document.querySelector('#modalRoot .sheet'); document.querySelector('#modalRoot [data-dsfold="lcd"]').click(); null`);
  assert.equal(J(a, `document.querySelector('#modalRoot [data-dsfk="lcd"]').classList.contains('open')`), true);
  assert.equal(J(a, `document.querySelector('#modalRoot .sheet') === window._sheet`), true, 'Klappen baut das Fenster nicht neu auf (kein Springen)');
  a.ev(`document.querySelector('#modalRoot [data-ds="shell"]:not(.on)').click(); null`);
  assert.equal(J(a, `document.querySelector('#modalRoot .sheet') === window._sheet`), true, 'Auswahl baut das Fenster nicht neu auf');
  assert.equal(J(a, `document.querySelectorAll('#modalRoot [data-ds="shell"].on').length`), 1);
  a.ev('closeModal(); pxyModeSet(true); designSheet(); null');
  assert.equal(J(a, `!!document.querySelector('#modalRoot .pxydsprev') && !!document.querySelector('#modalRoot #dsstk')`), true, 'PXY-Bereich hat jetzt „Sticker bekleben“ (F7)');
});

test('F7: Sticker je Gerät – Ei, Konsole und PXY getrennt, überlebt Speichern/Laden', async () => {
  const a = await app(3);
  a.ev('document.elementsFromPoint = () => []; null'); // jsdom kennt elementsFromPoint nicht (nur für die Platzsuche in stkAdd)
  a.ev(`const T = stkState(); STICKERS.slice(0, 3).forEach(s => T.own[s.id] = true); S.settings.frame = 'egg'; stkEditStart(STICKERS[0].id); stkEditEnd(true);
    pxyModeSet(true); stkEditStart(); stkAdd(STICKERS[1].id); stkAdd(STICKERS[2].id); stkEditEnd(true); null`);
  assert.equal(J(a, 'stkFrame()'), 'pxy');
  assert.deepEqual(J(a, '[S.stk.egg.length, S.stk.console.length, S.stk.pxy.length]'), [1, 0, 2]);
  assert.equal(J(a, `document.querySelectorAll('#view .device .stklayer .stk').length`), 2, 'im PXY-Modus klebt die PXY-Gestaltung');
  a.ev(`stkEditStart(); null`);
  assert.equal(J(a, `document.querySelector('#stktb .stkfr').textContent`), 'PXY', 'Bearbeiten-Leiste zeigt die PXY');
  a.ev(`stkEditEnd(false); pxyModeSet(false); S.ui.tab = 'pet'; renderView(); null`);
  assert.equal(J(a, `document.querySelectorAll('#view .device .stklayer .stk').length`), 1, 'Ei behält seine eigene Gestaltung');
  a.ev('saveNow(); null'); const raw = JSON.parse(a.ls(J(a, 'KEY')));
  assert.deepEqual([raw.stk.egg.length, raw.stk.pxy.length], [1, 2], 'gespeichert');
  assert.match(R('src/css/67-pxy-modus.css'), /body\.pxymode #view \.device \.stklayer\{clip-path/, 'PXY blendet Sticker nicht mehr aus');
});

test('Migration v11: Sticker-Fach für die PXY, alter Shop-Bereich „Sticker“ → „Gerät“', () => {
  const st = R('src/js/30-state.js'), ctx = {}; vm.createContext(ctx);
  vm.runInContext(st.slice(st.indexOf('const SCHEMA_V'), st.indexOf('function runMigrations')) + ';this.M = MIGRATIONS; this.V = SCHEMA_V;', ctx);
  assert.ok(ctx.V >= 11); const m = ctx.M.find(x => x.v === 11); assert.ok(m);
  const s = { stk: { own: { a: true }, egg: [{ id: 'a' }] }, ui: { shopGrp: 'sticker' } }; m.run(s);
  assert.equal(JSON.stringify([s.stk.pxy, s.stk.console]), '[[],[]]'); assert.equal(s.stk.egg.length, 1); assert.equal(s.ui.shopGrp, 'device');
  assert.doesNotThrow(() => m.run({}));
});

test('F7: eigene Sticker – glatter Rand aus der Form (128 px), Bild verschiebbar, Pixel-Look nur fürs Motiv', () => {
  const src = R('src/js/75-patches-v3.51-v3.64.js');
  assert.match(src, /const OWNSTK_N = 128;/);
  assert.match(src, /for \(let k = 0; k < 24; k\+\+\)/, 'Rand aus 24 Richtungen der glatten Silhouette');
  assert.match(src, /cv\.onpointerdown = e => \{ if \(!img\) return;/, 'Verschieben mit dem Finger');
  assert.match(src, /pixel: false, rim: true/, 'Standard: echter Sticker-Look');
});
