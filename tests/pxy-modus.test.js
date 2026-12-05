'use strict';
/* v3.336 (Story S5a): PXY-Modus (67-pxy-modus.js) – ab Update 3, eigenes Aussehen, Pixelmon wird im Modus nicht krank und verliert nichts. */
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

test('Erst ab Update 3; Ein/Aus setzt body.pxymode, Leiste statt Pflege-Knöpfen, Logbuch nur beim ersten Mal', async () => {
  const b = await app(2);
  assert.equal(b.ev(`pxyModeSet(true)`), false, 'vor Update 3 gesperrt');
  assert.equal(b.ev(`document.body.classList.contains('pxymode')`), false);

  const a = await app(3);
  assert.equal(a.ev(`!!document.querySelector('#view .pxybar')`), false);
  a.ev(`pxyModeSet(true); null`);
  assert.equal(a.ev(`document.body.classList.contains('pxymode')`), true);
  assert.equal(a.ev(`!!document.querySelector('#view .pxybar [data-act="pxyend"]')`), true, 'Ausgang sichtbar');
  assert.equal(a.ev(`!!document.querySelector('#view [data-act="feed"]')`), false, 'keine Pflege-Knöpfe im Modus');
  assert.equal(a.ev(`updFnList().find(x => x[0] === 'pxy')[1]`), 'Spiele');
  a.ev(`document.querySelector('#view .pxybar [data-act="pxyend"]').click(); null`);
  assert.equal(a.ev(`!!S.saga.pxyMode`), false, 'Knopf beendet den Modus');
  assert.equal(a.ev(`document.body.classList.contains('pxymode')`), false);
  assert.equal(a.ev(`!!document.querySelector('#view [data-act="feed"]')`), true, 'Pflege-Knöpfe zurück');
  a.ev(`pxyModeSet(true); pxyModeSet(false); null`);
  const keys = J(a, `S.saga.log.map(e => e.k)`);
  assert.equal(keys.filter(k => k === 'pxy_on').length, 1); assert.equal(keys.filter(k => k === 'pxy_off').length, 1);
});

test('Schutz: im Modus sinken Bedürfnisse weiter, aber nicht krank, keine Gesundheit weg, kein Fehler, kein Tod', async () => {
  const a = await app(3);
  a.ev(`pxyModeSet(true); const p = S.pet; p.st.hunger = 5; p.st.fun = 5; p.st.hygiene = 3; p.st.health = 30; p.sick = false;
    p.poops = [{x:1,y:1},{x:2,y:2},{x:3,y:3}]; p.care = 0; p.lightOff = false; S.saga.flags.pxySince = now() - 3 * 864e5; p.lastTick = now() - 3 * 864e5;
    simulate(); null`);
  const p = J(a, `({ sick: S.pet.sick, dead: !!S.pet.dead, health: S.pet.st.health, care: S.pet.care, hunger: S.pet.st.hunger })`);
  assert.equal(p.sick, false); assert.equal(p.dead, false); assert.equal(p.care, 0);
  assert.ok(p.health >= 30, 'Gesundheit sinkt nicht: ' + p.health);
  assert.ok(p.hunger <= 5, 'Hunger sinkt weiter');

  // ohne Modus läuft die normale Regel (Gegenprobe)
  a.ev(`pxyModeSet(false); const q = S.pet; q.st.hunger = 5; q.st.fun = 5; q.st.health = 30; q.care = 0; q.lastTick = now() - 3 * 864e5; simulate(); null`);
  const q = J(a, `({ dead: !!S.pet.dead, health: S.pet.st.health, care: S.pet.care })`);
  assert.ok(q.dead || q.health < 30 || q.care > 0, 'ohne Modus wirkt Vernachlässigung');
});

test('Zeit vor dem Einschalten zählt normal (pxySince), Speicherstand überlebt Neustart', async () => {
  const a = await app(3);
  a.ev(`pxyModeSet(true); null`);
  const since = J(a, 'S.saga.flags.pxySince');
  assert.equal(a.ev(`pxySafeAt(${since} - 1000)`), false); assert.equal(a.ev(`pxySafeAt(${since} + 1000)`), true);
  a.ev(`saveNow(); null`); assert.equal(J(a, `JSON.parse(localStorage.getItem(KEY)).saga.pxyMode`), true);
});

/* v3.337 (S5b): B6–B8 Hochfahren beim Einschalten, B5 CD-Laufwerk am Retro-PC */
test('Einschalten im Pixel-Reiter spielt Umbau + Hochfahren (Vorrang „scene“), Antippen überspringt; nicht bei reduzierter Bewegung oder anderem Reiter', async () => {
  const a = await app(3);
  a.ev(`pxyModeSet(true); null`); await sleep(80);
  assert.equal(a.ev(`pxyBootOn()`), true, 'Szene läuft');
  assert.equal(a.ev(`!!document.querySelector('#lcdslot .pxyboot')`), true);
  assert.ok(J(a, 'vrActive().map(x => x.who)').includes('scene'), 'Vorrang kennt die Szene');
  a.ev(`document.querySelector('#lcdslot .pxyboot').dispatchEvent(new MouseEvent('pointerdown', {bubbles: true})); null`);
  assert.equal(a.ev(`pxyBootOn() && !document.querySelector('#lcdslot .pxyboot.out')`), false, 'übersprungen');
  assert.equal(a.ev(`document.body.classList.contains('pxyin')`), false);
  assert.ok(J(a, 'pxyBootPixels(24).length') > 0, 'Pixelmon-Pixel für den Aufbau');

  a.ev(`pxyModeSet(false); S.ui.tab = 'shop'; renderView(); pxyModeSet(true); null`); await sleep(60);
  assert.equal(a.ev(`!!document.querySelector('.pxyboot')`), false, 'nicht außerhalb des Pixel-Reiters');

  const b = bootApp(); cleanup.push(b); b.w.matchMedia = q => ({ matches: /reduce/.test(q), addListener() {}, addEventListener() {} });
  await b.ready(); await sleep(30);
  b.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true; S.ui.obStep = 0; S.fw = S.fw || {}; S.fw.ver = 3; S.ui.tab = 'pet'; renderView(); pxyModeSet(true); null`);
  await sleep(60);
  assert.equal(b.ev(`!!document.querySelector('.pxyboot')`), false, 'reduzierte Bewegung: keine Szene');
  assert.equal(b.ev(`document.body.classList.contains('pxymode')`), true, 'Modus trotzdem an');
});

test('B5: nach Update 3 baut das Pixelmon ein CD-Laufwerk an (einmal), Laufwerk bleibt, Karte startet den PXY-Modus', async () => {
  const a = await app(3);
  a.ev(`rpcModal(); rpcBootDone(); rpcGo('upd'); _upd.n = 3; _upd.replay = false; null`); await sleep(20);
  assert.equal(a.ev(`updPxyScene(false)`), true);
  assert.equal(a.ev(`_upd.phase`), 'cd');
  assert.equal(a.ev(`!!document.querySelector('#rpc .rpccd.build')`), true, 'Laufwerk wächst ins Gehäuse');
  assert.match(a.ev(`document.getElementById('rpcscr').textContent`), /PXY BRAUCHT CDs/);
  assert.equal(a.ev(`updSkip()`), true, 'überspringbar');
  assert.ok(J(a, 'S.saga.flags.cdScene') > 0, 'gesehen');
  assert.equal(a.ev(`!!document.querySelector('#rpc [data-upd="pxy"]')`), true, 'Knopf PXY STARTEN');
  assert.equal(a.ev(`updPxyScene(false)`), false, 'nur einmal');
  a.ev(`document.querySelector('#rpc [data-upd="pxy"]').click(); null`); await sleep(400);
  assert.equal(a.ev(`!!S.saga.pxyMode`), true, 'Karte schaltet den Modus ein');
  a.ev(`pxyModeSet(false); rpcModal(); rpcBootDone(); null`); await sleep(20);
  assert.equal(a.ev(`!!document.querySelector('#rpc .rpccd')`), true, 'Laufwerk bleibt am Retro-PC');
  assert.equal(J(a, `STORY_STEPS[2].scene`), 'upd_pxy'); assert.equal(a.ev(`typeof UPD_SCENES.upd_pxy`), 'function');
});

/* v3.338 (S5c): Gaming-Room (67-pxy-gaming-room.js) */
test('Gaming-Room: Knopf in der PXY-Leiste schaltet die Szene im Display, Bildschirm öffnet das Spielemenü (Racing, Runner), Posen', async () => {
  const a = await app(3);
  a.ev(`pxyModeSet(true); pxyBootEnd(true); null`);
  assert.equal(a.ev(`!!document.querySelector('#lcdslot .pxyroom')`), false);
  a.ev(`document.querySelector('[data-act="pxyroom"]').click(); null`);
  assert.equal(a.ev(`!!document.querySelector('#lcdslot .pxyroom')`), true, 'Szene im Display');
  assert.equal(a.ev(`document.querySelector('[data-act="pxyroom"]').getAttribute('aria-pressed')`), 'true');
  a.ev(`renderView(); null`); assert.equal(a.ev(`!!document.querySelector('#lcdslot .pxyroom')`), true, 'bleibt nach neuem Zeichnen');
  assert.deepEqual(J(a, `[1000, 6500, 15500, 24500, 8000].map(pxyRoomPose)`), ['play', 'cheer', 'cheer', 'grr', 'play']);
  assert.deepEqual(J(a, `PXY_GAME_LIST.map(g => g.name)`).slice(0, 2), ['PIXEL RACING', 'PIXEL RUNNER']);
  a.ev(`document.querySelector('#lcdslot .pxyroomscr').click(); null`);
  assert.equal(a.ev(`pxyActive()`), true, 'Bildschirm antippen öffnet die PXY-Spiele');
  a.ev(`pxyClose ? pxyClose() : document.getElementById('pxy').remove(); null`);
  a.ev(`S.ui.tab = 'shop'; renderView(); null`); assert.equal(a.ev(`!!document.querySelector('.pxyroom')`), false);
  a.ev(`S.ui.tab = 'pet'; renderView(); document.querySelector('[data-act="pxyroom"]').click(); null`);
  assert.equal(a.ev(`!!document.querySelector('.pxyroom')`), false, 'nochmal tippen schließt');
  a.ev(`pxyRoomToggle(true); pxyModeSet(false); null`);
  assert.equal(a.ev(`!!document.querySelector('.pxyroom')`), false, 'nur im PXY-Modus');
});

/* v3.339 (S6): 3DPX an Update 4, Scan-Szene B10 (69-retro-pc-updater.js) */
test('S6: 3DPX-Knopf erst ab Update 4; nach Update 4 Scan-Szene (einmal, überspringbar), Karte öffnet 3DPX', async () => {
  const a = await app(3);
  assert.equal(J(a, `updFnList().some(x => x[0] === 'dpx')`), false, 'vor Update 4 kein 3DPX');
  a.ev(`S.fw.ver = 4; S.saga.chapter = 4; null`);
  assert.equal(J(a, `updFnList().some(x => x[0] === 'dpx')`), true, 'ab Update 4');
  assert.equal(J(a, `STORY_STEPS[3].scene`), 'upd_dpx'); assert.equal(a.ev(`typeof UPD_SCENES.upd_dpx`), 'function');
  a.ev(`rpcModal(); rpcBootDone(); rpcGo('upd'); _upd.n = 4; _upd.replay = false; null`); await sleep(20);
  assert.equal(a.ev(`updDpxScene(false)`), true);
  assert.equal(a.ev(`_upd.phase`), 'scan');
  assert.match(a.ev(`document.getElementById('rpcscr').textContent`), /SCANNER · 3D[\s\S]*SCANNE/);
  assert.ok(J(a, 'updDpxPixels().length') > 0, 'Voxel aus den Pixeln des Pixelmons');
  assert.equal(a.ev(`updSkip()`), true, 'überspringbar');
  assert.ok(J(a, 'S.saga.flags.dpxScene') > 0);
  assert.equal(a.ev(`!!document.querySelector('#rpc [data-upd="dpx"]')`), true, 'Knopf 3DPX ÖFFNEN');
  assert.equal(a.ev(`updDpxScene(false)`), false, 'nur einmal');
  assert.equal(a.ev(`(_upd.replay = true, updDpxScene(true))`), true, 'Wiedergabe geht immer');
  a.ev(`updSkip(); null`);
  assert.equal(a.ev(`!!document.querySelector('#rpc [data-upd="dpx"]')`), false, 'Wiedergabe: nur WEITER');
});

/* v3.340 (S7): Finale Kapitel 5 – Story-Szene, Pixel OS 5.0, Ausbruch nur DEV */
test('S7: nach Update 5 Finale-Szene (Holzpferd-Rätsel, Port leuchtet), einmal, Logbuch „finale“, Ausbruch-Knopf nur im Entwicklermodus', async () => {
  const a = await app(3);
  a.ev(`S.fw.ver = 5; S.saga.chapter = 5; S.dev = false; null`);
  assert.equal(J(a, `STORY_STEPS[4].scene`), 'upd_finale'); assert.equal(J(a, `fwOs(5)`), '5.0');
  a.ev(`rpcModal(); rpcBootDone(); rpcGo('upd'); _upd.n = 5; _upd.replay = false; null`); await sleep(20);
  assert.equal(a.ev(`updFinaleScene(false)`), true);
  assert.match(a.ev(`document.getElementById('rpcscr').textContent`), /PIXEL OS 5\.0[\s\S]*ALLE SYSTEME BEREIT/);
  assert.equal(a.ev(`updSkip()`), true, 'überspringbar');
  assert.ok(J(a, 'S.saga.flags.finaleScene') > 0);
  assert.equal(J(a, `S.saga.log.filter(e => e.k === 'finale').length`), 1, 'Logbuch-Kapitel');
  assert.equal(a.ev(`!!document.querySelector('#rpc [data-upd="ausb"]')`), false, 'kein Ausbruch für normale Spieler');
  assert.equal(a.ev(`updFinaleScene(false)`), false, 'nur einmal');
  a.ev(`S.dev = true; _upd.replay = true; updFinaleScene(true); updSkip(); null`);
  assert.equal(a.ev(`!!document.querySelector('#rpc [data-upd="ausb"]')`), true, 'DEV: Ausbruch-Knopf');
  assert.equal(J(a, `S.saga.log.filter(e => e.k === 'finale').length`), 1, 'Wiedergabe schreibt nichts');
});

test('Audit v3.341: Schutz gilt nur, solange der PXY-Modus wirklich gilt (gesperrt = kein unsichtbarer Schutz)', async () => {
  const a = await app(3);
  a.ev(`pxyModeSet(true); null`);
  assert.equal(a.ev(`pxySafeAt(now() + 1000)`), true);
  a.ev(`S.fw.ver = 2; S.dev = false; delete S.saga.flags.keep_pxy; null`);   // z. B. DEV aus oder alter Stand: Modus nicht freigeschaltet
  assert.equal(a.ev(`pxyModeOn()`), false); assert.equal(a.ev(`pxySafeAt(now() + 1000)`), false, 'kein Schutz ohne sichtbaren Modus');
});

/* v3.342 (Andi): Updates zusätzlich mit Mindest-Spieltagen 3/12/35/70/90 seit dem ersten Start */
test('Mindest-Tage: Update wird erst fällig, wenn Stufe UND Spieltag erreicht sind; Anzeige „frühestens in …“; DEV ohne Wartezeit', async () => {
  const a = await app(0);
  a.ev(`S.dev = false; S.fw = { ver: 0, due: 0, dueAt: 0, code: 0, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 }; S.pet.stage = 2; S.created = now(); fwTick(); null`);
  assert.equal(J(a, 'S.fw.due'), 0, 'Tag 1: noch nicht fällig');
  assert.equal(J(a, 'fwWaitDays(1)'), 2);
  assert.match(a.ev(`S.fw.due = 0; fwShopHtml()`), /frühestens in 2 Tagen/, 'Shop-Feld nennt die Wartezeit');
  a.ev(`S.created = now() - 2 * 864e5 - 60000; fwTick(); null`);
  assert.equal(J(a, 'S.fw.due'), 1, 'ab Tag 3 fällig');
  a.ev(`S.fw = { ver: 2, due: 0, dueAt: 0, code: 0, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 }; S.pet.stage = 6; S.created = now() - 10 * 864e5; fwTick(); null`);
  assert.equal(J(a, 'S.fw.due'), 0, 'Update 3 wartet bis Tag 35'); assert.equal(J(a, 'fwWaitDays(3)'), 24);
  a.ev(`S.dev = true; fwTick(); null`); assert.equal(J(a, 'S.fw.due'), 3, 'Entwicklermodus ohne Wartezeit');
  a.ev(`S.dev = false; delete S.created; S.fw.due = 0; fwTick(); null`); assert.equal(J(a, 'S.fw.due'), 3, 'alter Stand ohne Startdatum: keine Wartezeit');
});
