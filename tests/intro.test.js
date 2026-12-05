'use strict';
/* v3.324 (Story-Etappe S2): Intro „Das leere Gerät“ (Kapitel 0, 86-intro-vm.js).
   Neuer Spielstand → Retro-PC im Intro-Modus → VM, Installation, „JETZT STARTEN“ → Zoom → Onboarding (Willkommen).
   Bestehende Spielstände überspringen es; Zurück ist gesperrt; Überspringen springt zum Start-Knopf; „Bewegung reduzieren“ = Kurzfassung. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function fresh(reduced = false) {
  const a = bootApp({ intro: true }); cleanup.push(a);
  if (reduced) a.w.matchMedia = q => ({ matches: /reduce/.test(q), addListener() {}, addEventListener() {} });
  await a.ready(); await sleep(30); return a;
}
const title = a => a.ev(`(document.querySelector('#modalRoot h2 span') || {}).textContent || ''`);

test('Neuer Spielstand startet im Retro-PC (Intro-Modus): kein Willkommen-Fenster, X/AUS/DESKTOP ausgeblendet, Display verdeckt', async () => {
  const a = await fresh();
  assert.equal(J(a, 'introActive()'), true);
  assert.equal(J(a, `document.getElementById('rpc').classList.contains('intro')`), true);
  assert.equal(title(a), '', 'Onboarding wartet');
  assert.equal(J(a, `!!document.getElementById('introskip')`), true, 'Überspringen-Knopf');
  assert.equal(J(a, 'screenCovered()'), true, 'Vorrang: dahinter läuft nichts');
  assert.equal(J(a, 'S.saga.introDone'), false);
});

test('Zurück-Taste und Retro-PC-X sind im Intro gesperrt', async () => {
  const a = await fresh();
  a.ev('appBack(); appBack(); rpcExit(); null');
  assert.equal(J(a, `!!document.getElementById('rpc')`), true, 'Retro-PC bleibt offen');
  assert.equal(J(a, 'introActive()'), true);
});

test('Ganzer Ablauf: Konsole → VM → Installation → JETZT STARTEN → Zoom → Willkommen', async () => {
  const a = await fresh();
  a.ev('rpcBootDone(); null');                                   // BIOS überspringen (wie Tippen auf den Schirm)
  assert.equal(J(a, '_intro.phase'), 'console');
  const t0 = Date.now(); while (J(a, '_intro.phase') !== 'ready' && Date.now() - t0 < 20000) await sleep(100);
  assert.equal(J(a, '_intro.phase'), 'ready', 'Installation läuft durch bis zum Fertig-Fenster');
  assert.match(J(a, `document.getElementById('rpcscr').textContent`), /KEINE VIRTUELLE MASCHINE GEFUNDEN/);
  assert.match(J(a, `document.getElementById('introvms').textContent`), /Pixel OS wurde installiert/);
  assert.equal(J(a, `!!document.getElementById('introskip')`), false, 'im Fertig-Fenster kein Überspringen mehr');
  a.ev(`document.getElementById('introgo').click(); null`);
  assert.equal(J(a, '_intro.phase'), 'zoom');
  assert.equal(J(a, `document.getElementById('rpc').classList.contains('izoom')`), true);
  await sleep(1500);
  assert.equal(J(a, `!!document.getElementById('rpc')`), false, 'Retro-PC ist zu');
  assert.equal(J(a, 'introActive()'), false); assert.equal(J(a, 'S.saga.introDone'), true);
  await sleep(500); a.ev('popupTick(); null');
  assert.match(title(a), /Willkommen/, 'danach das bestehende Onboarding');
  assert.equal(J(a, `document.body.classList.contains('rpcopen')`), false);
});

test('Überspringen springt direkt zu „JETZT STARTEN“ – starten muss man selbst', async () => {
  const a = await fresh();
  a.ev(`document.getElementById('introskip').click(); null`);
  assert.equal(J(a, '_intro.phase'), 'ready'); assert.equal(J(a, `!!document.getElementById('introgo')`), true);
  assert.equal(J(a, 'S.saga.introDone'), false);
});

test('Bewegung reduzieren: Kurzfassung ohne Tippen und ohne Zoom (Ausblenden)', async () => {
  const a = await fresh(true);
  a.ev('rpcBootDone(); null');
  assert.equal(J(a, '_intro.phase'), 'ready', 'alle Zeilen sofort, Fertig-Fenster gleich da');
  a.ev(`document.getElementById('introgo').click(); null`);
  assert.equal(J(a, `document.getElementById('rpc').classList.contains('ifade')`), true);
  assert.equal(J(a, `document.getElementById('rpc').classList.contains('izoom')`), false);
  await sleep(500); assert.equal(J(a, 'S.saga.introDone'), true);
});

test('Bestehender Spielstand: kein Intro, auch nicht nach einem Neustart', async () => {
  const a = bootApp({ local: legacyLocal(), intro: true }); cleanup.push(a); await a.ready(); await sleep(50);
  assert.equal(J(a, 'introActive()'), false); assert.equal(J(a, `!!document.getElementById('rpc')`), false);
  assert.equal(J(a, 'S.saga.introDone'), true, 'Migration v8');
});

test('Wiedergabe (DEV) ändert den Spielstand nicht und startet kein Onboarding', async () => {
  const a = bootApp({ local: legacyLocal(), intro: true }); cleanup.push(a); await a.ready();
  a.ev(`rpcDev('intro'); null`); assert.equal(J(a, 'introActive()'), true); assert.equal(J(a, '_intro.replay'), true);
  a.ev(`introSkip(); document.getElementById('introgo').click(); null`); await sleep(1500);
  assert.equal(J(a, 'introActive()'), false); assert.equal(J(a, `!!document.getElementById('rpc')`), false);
  assert.equal(J(a, 'S.ui.obStep || null'), null, 'kein Onboarding');
});
