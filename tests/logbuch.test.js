'use strict';
/* v3.333 (Ideen-Runde 1 · D1.3): System-Logbuch LOGBUCH.TXT am Retro-PC (69-retro-pc-logbuch.js, sagaLog in 66-saga.js). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() { const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30); a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true; null`); return a; }

test('Höchstens 200 Einträge, Kapitel-Einträge bleiben immer, Text höchstens 160 Zeichen', async () => {
  const a = await app();
  a.ev(`sagaLog('intro'); sagaLog('upd', {n: 1, os: '1.0'}); sagaLog('trojan_in'); sagaLog('port'); for (let i = 0; i < 260; i++) sagaLog('stage', {stage: 3, sn: 'x'.repeat(300)}); null`);
  const L = J(a, 'S.saga.log');
  assert.equal(L.length, a.ev('SAGA_LOG_MAX'));
  for (const k of ['intro', 'upd', 'trojan_in', 'port']) assert.ok(L.some(e => e.k === k), k + ' bleibt');
  assert.ok(L.every(e => e.txt.length <= 160));
  assert.ok(L.every(e => typeof e.t === 'number' && typeof e.k === 'string'));
});

test('Update-Start, Ergebnis und Stufen-Meilensteine landen im Logbuch', async () => {
  const a = await app();
  a.w.matchMedia = q => ({ matches: /reduce/.test(q), addListener() {}, addEventListener() {} });
  a.ev(`S.pet.stage = 2; S.coins = 500; S.fw = { ver: 0, due: 1, dueAt: now(), code: 12, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 }; S.ui.saverShown = 0; null`);
  a.ev('fwModal(); null'); a.ev('rpcBootDone(); null'); await sleep(20);
  for (const u of ['buy', 'burn', 'ins']) a.ev(`document.querySelector('[data-upd="${u}"]').click(); null`);
  await sleep(20);
  assert.ok(J(a, 'S.saga.log').some(e => e.k === 'upd_start' && /Update 1/.test(e.txt)), 'Start eingetragen');
  assert.ok(J(a, 'S.saga.log').some(e => e.k === 'upd' && /Update 1 installiert/.test(e.txt)), 'Ergebnis eingetragen');
  assert.ok(J(a, 'S.saga.log').findIndex(e => e.k === 'upd_start') < J(a, 'S.saga.log').findIndex(e => e.k === 'upd'));
  a.ev(`S.pet.stage = 3; S.pet.evoMemo = {}; evolve(S.pet); null`);
  const st = J(a, `S.saga.log.filter(e => e.k === 'stage')`);
  assert.ok(st.length >= 1 && /Stufe 4/.test(st[st.length - 1].txt), 'Stufe 4 eingetragen');
});

test('Programm „Logbuch“: neueste zuerst, Name maskiert, Holzpferd-Zähler, ruhig (kein Fenster)', async () => {
  const a = await app();
  a.ev(`S.pet.name = '<img src=x>'; S.saga.trojan = true; S.saga.horses = [{id: 'shop', t: now()}, {id: 'shop', t: now()}, {id: 'mehr', t: now()}];
    sagaLog('intro'); S.saga.log[0].t = now() - 9e6; sagaLog('port'); S.saga.log[S.saga.log.length - 1].t = now() - 5e6; null`);
  assert.ok(J(a, `RPC_APPS.map(x => x.id)`).includes('log'));
  a.ev(`const d = document.createElement('div'); d.id = 'rpcscr'; document.body.appendChild(d); logRender(d); null`);
  const html = a.ev(`document.getElementById('rpcscr').innerHTML`);
  assert.doesNotMatch(html, /<img src=x>/); assert.match(html, /&lt;img src=x&gt;/);
  assert.match(html, /HOLZPFERDE 2\/12/);
  const txt = J(a, `[...document.querySelectorAll('#rpcscr .logx')].map(e => e.textContent)`);
  assert.ok(txt.findIndex(t => /MAGISCHER PORT/.test(t)) < txt.findIndex(t => /PIXEL OS 0\.9/.test(t)), 'neueste zuerst');
  assert.equal(a.ev(`!!document.getElementById('mod')`), false, 'kein Popup');
});
