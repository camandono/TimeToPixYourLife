'use strict';
/* v3.325 (Story-Etappe S3): Updater am Retro-PC (69-retro-pc-updater.js).
   Alle Wege zum Update öffnen den Retro-PC im Programm „Updater“. Brennen und Installieren laufen dort als Szene (B3),
   danach die Freischalt-Szene „Schoner“. Preise und Schonfrist bleiben; Wiedergabe ändert den Spielstand nicht. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app(reduced = true) {
  const a = bootApp(); cleanup.push(a);
  if (reduced) a.w.matchMedia = q => ({ matches: /reduce/.test(q), addListener() {}, addEventListener() {} });
  await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.saga.introDone = true; S.pet = newPet('glut'); S.pet.stage = 2; S.pet.hatchAt = 0; S.coins = 500;
    S.fw = { ver: 0, due: 1, dueAt: now(), code: 12, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 }; S.ui.saverShown = 0; closeModal(); null`);
  return a;
}
const upOpen = async a => { a.ev('fwModal(); null'); a.ev('rpcBootDone(); null'); await sleep(20); };
const click = (a, sel) => a.ev(`document.querySelector('${sel}').click(); null`);

test('fwModal öffnet den Retro-PC direkt im Updater (Desktop zeigt das rote !)', async () => {
  const a = await app();
  await upOpen(a);
  assert.equal(J(a, '_rpc.app'), 'upd');
  assert.match(a.ev(`document.getElementById('rpcscr').textContent`), /PIXEL-UPDATER[\s\S]*UPDATE 1 IST FÄLLIG/);
  a.ev('rpcGo(null); null');
  assert.equal(J(a, `!!document.querySelector('[data-app="upd"] .rdue')`), true, 'Update fällig → rotes ! am Programm');
});

test('Kaufen, Brennen, Einlegen & Installieren am Retro-PC: gleiche Preise, Freischaltung Schoner, Szene „Schoner“', async () => {
  const a = await app();
  await upOpen(a);
  assert.equal(J(a, `document.querySelector('[data-upd="burn"]').disabled`), true, 'ohne Diskette kein Brennen');
  click(a, '[data-upd="buy"]');
  assert.equal(J(a, 'S.coins'), 500 - J(a, 'FW_PRICE[0]'), 'Preis unverändert');
  assert.equal(J(a, 'S.fw.blank'), true);
  click(a, '[data-upd="burn"]');
  assert.equal(J(a, 'S.fw.ready'), 1, 'gebrannt');
  assert.equal(J(a, 'S.fw.code'), 12 - J(a, 'FW_NEED[0]'), 'Rest-Code bleibt');
  click(a, '[data-upd="ins"]');
  assert.equal(J(a, 'S.fw.ver'), 1);
  assert.equal(J(a, 'storyUnlocked("saver")'), true);
  assert.equal(J(a, 'S.ui.saverShown'), 1, 'Freischalt-Szene gesehen');
  assert.match(a.ev(`document.getElementById('rpcscr').textContent`), /BILDSCHIRMSCHONER/);
  assert.equal(J(a, `!!document.querySelector('[data-upd="saver"]')`), true, 'JETZT ANSEHEN');
  assert.equal(J(a, `!!document.getElementById('mod')`), false, 'kein zusätzliches Fenster über dem Retro-PC');
});

test('Szene mit Bewegung: X/DESKTOP/AUS weg, ÜBERSPRINGEN und Zurück-Taste führen zum selben Ergebnis', async () => {
  const a = await app(false);
  a.ev('S.fw.blank = true; null');
  await upOpen(a);
  click(a, '[data-upd="burn"]');
  assert.equal(J(a, 'updBusy()'), true);
  assert.equal(J(a, `document.getElementById('rpc').classList.contains('updbusy')`), true);
  assert.equal(J(a, `!!document.getElementById('updskip')`), true);
  assert.equal(J(a, 'S.fw.ready'), 0, 'noch nicht gebrannt');
  a.ev('rpcExit(); null');
  assert.equal(J(a, `!!document.getElementById('rpc')`), true, 'X ist während der Szene wirkungslos');
  click(a, '#updskip');
  assert.equal(J(a, 'S.fw.ready'), 1, 'Überspringen brennt fertig');
  a.ev('appBack(); null');   // Auswurf überspringen
  await sleep(20);
  click(a, '[data-upd="ins"]');
  assert.equal(J(a, '_upd.phase'), 'insert2');
  a.ev('appBack(); null');   // Zurück = Überspringen
  assert.equal(J(a, 'S.fw.ver'), 1, 'installiert');
  assert.equal(J(a, '_upd.phase'), 'sleep', 'Freischalt-Szene läuft');
  a.ev('appBack(); null');
  assert.equal(J(a, '_upd.phase'), 'unlocked');
  assert.equal(J(a, `!!document.getElementById('updskip')`), false);
});

test('Wiedergabe: Kapitel 1 erst nach Update 1, Abspielen ändert nichts am Spielstand', async () => {
  const a = await app();
  await upOpen(a);
  a.ev('rpcGo("rep"); null');
  assert.match(a.ev(`document.getElementById('rpcscr').textContent`), /KAPITEL 1 · \?\?\?/);
  assert.equal(J(a, `!!document.querySelector('[data-upd="rep"][data-n="0"]')`), true, 'Kapitel 0 immer');
  a.ev('S.fw = { ver: 1, due: 0, dueAt: 0, code: 3, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 }; S.ui.saverShown = 1; rpcGo("rep"); null');
  const before = a.ev('JSON.stringify([S.fw, S.coins, S.saga.chapter, S.ui.saverShown])');
  click(a, '[data-upd="rep"][data-n="1"]');
  assert.match(a.ev(`document.getElementById('rpcscr').textContent`), /BILDSCHIRMSCHONER/, 'Szene bis zum Ende (Kurzfassung)');
  assert.equal(a.ev('JSON.stringify([S.fw, S.coins, S.saga.chapter, S.ui.saverShown])'), before, 'Spielstand unverändert');
  click(a, '[data-upd="desk"]');
  assert.equal(J(a, '_rpc.app'), 'rep', 'WEITER führt zurück in die Wiedergabe');
});

test('Pixel-Reiter: Knopf „Update“ unter UPDATE-FUNKTIONEN nur bei fälligem Update, öffnet den Updater', async () => {
  const a = await app();
  assert.equal(J(a, 'updFnList()[0][0]'), 'upd');
  assert.match(a.ev('updFnHtml()'), /UPDATE BEREIT/);
  a.ev(`doAction('upd'); rpcBootDone(); null`);
  assert.equal(J(a, '_rpc.app'), 'upd');
  a.ev('S.fw.due = 0; null');
  assert.notEqual(J(a, 'updFnList()[0][0]'), 'upd');
});

test('Datenträger ist immer die 5¼″-Diskette', async () => {
  const a = await app();
  assert.equal(J(a, 'fwMedium().k'), 'floppy');
  a.ev(`S.settings.frame = 'console'; null`);
  assert.equal(J(a, 'fwMedium().n'), 'Diskette');
});
