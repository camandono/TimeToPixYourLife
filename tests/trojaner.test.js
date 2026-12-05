'use strict';
/* v3.326 (Story-Etappe S4): Kapitel 2 „Das Update, das keins war“ – Update 2 scheitert bei 99 %, der Trojaner zieht ein,
   der Magische Port bleibt offen (69-retro-pc-updater.js, 66-trojaner.js, 66-saga.js). */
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
  a.ev(`S.dev = false; S.onboard = true; S.saga.introDone = true; S.saga.chapter = 1; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.hatchAt = 0; S.stats.walks = 0;
    S.fw = { ver: 1, due: 2, dueAt: now(), code: 3, blank: false, ready: 2, virusSince: 0, said: {}, wormN: 0 }; S.ui.saverShown = 1; S.ui.portalShown = 0; closeModal(); null`);
  return a;
}
const upOpen = async a => { a.ev('fwModal(); null'); a.ev('rpcBootDone(); null'); await sleep(20); };
const click = (a, sel) => a.ev(`document.querySelector('${sel}').click(); null`);
const scr = a => a.ev(`document.getElementById('rpcscr').textContent`);

test('Update 2 scheitert: Port offen, Trojaner da, Update zählt als erledigt, Logbuch-Einträge, kein Extra-Fenster', async () => {
  const a = await app();
  assert.equal(J(a, 'portalUnlocked()'), false);
  await upOpen(a); click(a, '[data-upd="ins"]');
  assert.equal(J(a, 'S.fw.ver'), 2, 'nicht ewig fällig');
  assert.equal(J(a, 'S.fw.ready'), 0);
  assert.equal(J(a, 'portalUnlocked()'), true);
  assert.equal(J(a, 'S.saga.trojan'), true);
  assert.equal(J(a, 'S.ui.portalShown'), 1);
  assert.match(scr(a), /MAGISCHER PORT[\s\S]*BESCHÄDIGT/);
  assert.match(a.ev(`document.getElementById('toasts').textContent`), /fehlgeschlagen/);
  assert.deepEqual(J(a, "S.saga.log.map(l => l.k).filter(k => k !== 'upd_start')"), ['trojan_in', 'port']); // v3.333: Update-Start steht davor im Logbuch
  assert.equal(J(a, "S.saga.log[0].k"), 'upd_start');
  assert.equal(J(a, `!!document.getElementById('mod')`), false);
  assert.match(J(a, 'fwOsTag(S.fw.ver)'), /BESCHÄDIGT/);
  click(a, '[data-upd="desk"]');
  assert.match(scr(a), /BESCHÄDIGT/);
});

test('Ablauf mit Bewegung: 99 % → Holzpferd → Fehler → Port (Zeiten verkürzt)', async () => {
  const a = await app(false);
  a.ev('UPD_MS.insert = 30; UPD_MS.install = 200; UPD_FAIL_MS.stall = 60; UPD_FAIL_MS.horse = 60; UPD_FAIL_MS.error = 60; UPD_FAIL_MS.port = 60; null');
  await upOpen(a); click(a, '[data-upd="ins"]');
  const seen = new Set(); const t0 = Date.now();
  while (J(a, '_upd.phase') !== 'unlocked' && Date.now() - t0 < 5000) { seen.add(J(a, '_upd.phase')); if (J(a, '_upd.phase') === 'stall') assert.match(scr(a), /99 %[\s\S]*HOLZPFERD\.EXE/); await sleep(10); }
  for (const p of ['install', 'stall', 'horse', 'error', 'port']) assert.ok(seen.has(p), 'Phase ' + p);
  assert.equal(J(a, 'S.fw.ver'), 2);
  assert.equal(J(a, 'S.stats.fwInstalls'), 1, 'nur einmal gezählt');
  assert.match(scr(a), /PORT AUSPROBIEREN/);
});

test('Überspringen mitten im Hängen führt zum selben Ende (einmal gezählt)', async () => {
  const a = await app(false);
  a.ev('UPD_MS.insert = 30; UPD_MS.install = 100; UPD_FAIL_MS.stall = 5000; null');
  await upOpen(a); click(a, '[data-upd="ins"]');
  const t0 = Date.now(); while (J(a, '_upd.phase') !== 'stall' && Date.now() - t0 < 3000) await sleep(10);
  assert.equal(J(a, 'S.fw.ver'), 1, 'vor dem Fehler noch nichts geändert');
  a.ev('appBack(); null');
  assert.equal(J(a, '_upd.phase'), 'unlocked');
  assert.equal(J(a, 'S.fw.ver'), 2); assert.equal(J(a, 'S.stats.fwInstalls'), 1);
  assert.equal(J(a, `!!document.getElementById('updskip')`), false);
});

test('Wiedergabe Kapitel 2 ändert nichts', async () => {
  const a = await app();
  a.ev('S.fw = { ver: 2, due: 0, dueAt: 0, code: 3, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 }; S.saga.trojan = true; S.saga.port = true; null');
  await upOpen(a); a.ev('rpcGo("rep"); null');
  const before = a.ev('JSON.stringify([S.fw, S.saga, S.stats.fwInstalls || 0])');
  click(a, '[data-upd="rep"][data-n="2"]');
  assert.match(scr(a), /MAGISCHER PORT/);
  assert.equal(a.ev('JSON.stringify([S.fw, S.saga, S.stats.fwInstalls || 0])'), before);
});

test('Trojaner im Display: Plan, Vorrang (Quest-Reiter, Snake, Fokus, Retro-PC) und Logbuch', async () => {
  const a = await app();
  a.ev(`S.saga.trojan = true; S.saga.flags.trojanAt = now(); S.ui.tab = 'pet'; renderView(); null`);
  a.ev('trojanTick(); null');
  assert.ok(J(a, 'S.saga.flags.trjNext') > J(a, 'now()'), 'erster Besuch geplant (10 min)');
  const due = `S.saga.flags.trjNext = now() - 1; _vrInput = 0; S.ui.obStep = 0; _popQ.length = 0; null`;
  a.ev(due); a.ev(`S.ui.tab = 'quests'; trojanTick(); null`); assert.equal(J(a, '!!_trj'), false, 'Quest-Reiter: still');
  a.ev(`S.ui.tab = 'pet'; S.focus = { on: true }; trojanTick(); null`); assert.equal(J(a, '!!_trj'), false, 'Fokus: still'); a.ev('S.focus = null; null');
  a.ev(`document.body.classList.add('rpcopen'); trojanTick(); document.body.classList.remove('rpcopen'); null`); assert.equal(J(a, '!!_trj'), false, 'Retro-PC offen: still');
  a.ev(`snkActive = () => true; trojanTick(); snkActive = () => false; null`); assert.equal(J(a, '!!_trj'), false, 'Snake: still');
  a.ev('trojanTick(); null'); assert.equal(J(a, '!!_trj'), true, 'Pixel-Reiter frei: läuft');
  const next = J(a, 'S.saga.flags.trjNext - now()');
  assert.ok(next >= 2 * 3600000 - 5000 && next <= 5 * 3600000, 'erste Tage: 2–5 h');
  await sleep(J(a, 'TROJAN_MS') + 100);
  assert.equal(J(a, '!!_trj'), false);
  assert.equal(J(a, 'S.saga.log[S.saga.log.length - 1].k'), 'trojan');
});

test('Konsole kennt den Trojaner erst nach Kapitel 2; Logbuch bleibt begrenzt', async () => {
  const a = await app();
  a.ev('S.saga.trojan = false; null');
  assert.equal(J(a, 'trojanConCmd("PFERD")'), null); assert.equal(J(a, 'trojanConLines().length'), 0);
  a.ev('S.saga.trojan = true; null');
  assert.match(J(a, 'trojanConCmd("PFERD")'), /HOLZPFERD\.EXE/); assert.match(J(a, 'trojanConCmd("PORT")'), /OFFEN/);
  a.ev(`S.pet.name = 'X'.repeat(200); for (let i = 0; i < 230; i++) sagaLog('port'); null`);
  assert.equal(J(a, 'S.saga.log.length'), 200);
  assert.ok(J(a, 'Math.max(...S.saga.log.map(l => l.txt.length))') <= 160);
});
