'use strict';
/* v3.344 (Andi): kein Aufblitzen des Pixel-Reiters vor dem Intro (introWait), Pixel-Reiter im PXY-Look (body.pxypet),
   PXY in „Gerät & Design“ ab Update 3 (67-pxy-design.js, S.settings.pxyShell/pxyBg, MIGRATIONS v10),
   Clean-Stil für die Fenster „Neue Quest“, „Favoriten“ und „Favorit“ (qcModalMark). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app(ver = 3) {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true;
    S.saga.chapter = ${ver}; S.ui.obStep = 0; S.saga.trojan = true; S.saga.port = true; S.fw = S.fw || {}; S.fw.ver = ${ver}; S.ui.tab = 'pet'; renderNav(); renderView(); null`);
  return a;
}

test('Erststart: App bleibt unsichtbar (introwait), bis das Intro abhebt – danach wieder sichtbar', async () => {
  const a = bootApp({ intro: true }); cleanup.push(a); await a.ready(); await sleep(30);
  assert.equal(J(a, 'introActive()'), true);
  assert.equal(J(a, `document.body.classList.contains('introwait')`), true, 'Pixel-Reiter blitzt nicht durch');
  a.ev('introFinish(); null');
  assert.equal(J(a, `document.body.classList.contains('introwait')`), false, 'nach dem Intro sichtbar');
  const b = await app(0);
  assert.equal(J(b, `document.body.classList.contains('introwait')`), false, 'bestehender Spielstand: nie unsichtbar');
});

test('PXY-Look: body.pxypet nur im Modus UND im Pixel-Reiter', async () => {
  const a = await app(3);
  a.ev('pxyModeSet(true); null');
  assert.equal(J(a, `document.body.classList.contains('pxypet')`), true);
  a.ev(`S.ui.tab = 'quests'; renderNav(); renderView(); null`);
  assert.equal(J(a, `document.body.classList.contains('pxypet')`), false, 'andere Reiter nur leichter Stil');
  assert.equal(J(a, `document.body.classList.contains('pxymode')`), true);
  a.ev(`S.ui.tab = 'pet'; renderNav(); renderView(); pxyModeSet(false); null`);
  assert.equal(J(a, `document.body.classList.contains('pxypet')`), false);
});

test('Gerät & Design: Knopf „PXY“ erst ab Update 3, Auswahl wirkt sofort, Abbrechen stellt zurück, Speichern behält', async () => {
  const b = await app(2);
  b.ev('designSheet(); null');
  assert.equal(J(b, `!!document.querySelector('#modalRoot [data-dsf="pxy"]')`), false, 'vor Update 3 kein PXY');
  const a = await app(3);
  assert.equal(J(a, 'S.settings.pxyShell'), 'graphit'); assert.equal(J(a, 'S.settings.pxyBg'), 'none');
  a.ev(`designSheet(); document.querySelector('#modalRoot [data-dsf="pxy"]').click(); null`);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot [data-pxyds="shell"]').length`), 6);
  assert.equal(J(a, `document.querySelectorAll('#modalRoot [data-pxyds="bg"]').length`), 4, 'Standard + 3 Motive (v3.352: Neon-Stadt, Kosmos, Tiefsee)');
  a.ev(`document.querySelector('#modalRoot [data-pxyds="shell"][data-id="glut"]').click(); null`);
  assert.equal(J(a, 'S.settings.pxyShell'), 'glut');
  assert.equal(J(a, `document.body.style.getPropertyValue('--pxy-acc')`), '#ff6b81', 'Akzent gesetzt');
  a.ev('closeModal(); null');
  assert.equal(J(a, 'S.settings.pxyShell'), 'graphit', 'Abbrechen stellt zurück');
  a.ev('pxyModeSet(true); designSheet(); null');
  assert.equal(J(a, `!!document.querySelector('#modalRoot .pxydsprev')`), true, 'im PXY-Modus öffnet direkt der PXY-Bereich');
  a.ev(`document.querySelector('#modalRoot [data-pxyds="bg"][data-id="p3"]').click(); document.getElementById('dsok').click(); null`);
  assert.equal(J(a, 'S.settings.pxyBg'), 'p3');
  assert.match(J(a, `document.body.style.getPropertyValue('--pxy-pagebg')`), /^url\("data:image\/svg\+xml.*linear-gradient/);
});

test('Platzhalter: ein eingetragenes Bild wird als Hintergrund genutzt', async () => {
  const a = await app(3);
  assert.match(J(a, `pxyBgCss({css: 'linear-gradient(#000,#111)', img: 'bg/x.png'})`), /^url\("bg\/x\.png"\) center\/cover no-repeat, linear-gradient/);
  assert.equal(J(a, `PXY_BGS.filter(b => b.id !== 'none').every(b => String(b.img).startsWith('data:image/svg+xml,'))`), true, 'v3.352: drei selbst gezeichnete Motive statt Platzhalter');
});

test('Migration v10 legt pxyShell/pxyBg an', async () => {
  const a = await app(3);
  const r = J(a, `(() => { const st = {settings: {}}; MIGRATIONS.find(m => m.v === 10).run(st); return st.settings; })()`);
  assert.deepEqual(r, {pxyShell: 'graphit', pxyBg: 'none'});
  assert.ok(J(a, 'SCHEMA_V') >= 10); // v3.348: Schema 11 (Sticker PXY)
});

test('Clean-Quests: Fenster „Neue Quest“ und „Favoriten“ im Clean-Stil, andere Fenster nicht', async () => {
  const a = await app(3);
  a.ev(`S.settings.questDesign = 'clean'; habitModal(); null`);
  assert.equal(J(a, `document.querySelector('#modalRoot .sheet').classList.contains('qcm')`), true);
  a.ev('closeModal(); favModal(); null');
  assert.equal(J(a, `document.querySelector('#modalRoot .sheet').classList.contains('qcm')`), true);
  a.ev(`openModal('Test', '<p>x</p>'); null`);
  assert.equal(J(a, `document.querySelector('#modalRoot .sheet').classList.contains('qcm')`), false, 'Inhaltswechsel nimmt die Marke weg');
  a.ev(`closeModal(); S.settings.questDesign = 'pixel'; habitModal(); null`);
  assert.equal(J(a, `document.querySelector('#modalRoot .sheet').classList.contains('qcm')`), false, 'Pixel-Ansicht bleibt Pixel');
});

test('v3.345: PXY-Leiste als eigener Klapp-Bereich über den Bedürfnissen, moderne Symbole und digitale Anzeigen nur im Modus', async () => {
  const a = await app(3);
  a.ev('pxyModeSet(true); null');
  assert.equal(J(a, `(() => { const b = document.querySelector('#view .pxybar'), n = document.querySelector('#view .needpanel'); return !!(b && n && (b.compareDocumentPosition(n) & 4) && !n.contains(b)); })()`), true, 'Leiste steht vor (über) dem Bedürfnis-Kasten');
  assert.equal(J(a, `!!document.querySelector('#view .pxybar [data-act="pxyend"]')`), true, 'Standard: aufgeklappt');
  a.ev(`document.querySelector('#view [data-pxyfold]').click(); null`);
  assert.equal(J(a, `!!document.querySelector('#view .pxybar [data-act="pxyend"]')`), false, 'zugeklappt');
  assert.equal(J(a, `!!document.querySelector('#view .pxybar [data-pxyfold]')`), true, 'Kopf bleibt sichtbar');
  assert.equal(J(a, `document.querySelectorAll('#view .xpbtn .pxib svg').length`), 4, 'Erleben: moderne Symbole');
  assert.ok(J(a, `document.querySelectorAll('#view .trait .tic svg').length`) > 0, 'Charakter: moderne Symbole');
  assert.equal(J(a, `!!document.querySelector('#view .pxdig')`), true, 'Entwicklung: digitale Anzeige');
  assert.match(J(a, `document.querySelector('#view .trait .tl').textContent`), /^LV \d\d$/);
  a.ev('pxyModeSet(false); null');
  assert.equal(J(a, `document.querySelectorAll('#view .pxi').length`), 0, 'ohne Modus keine neuen Symbole');
  assert.equal(J(a, `!!document.querySelector('#view .pxdig')`), false);
});
