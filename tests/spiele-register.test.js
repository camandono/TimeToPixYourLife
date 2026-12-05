'use strict';
/* v3.327 (Etappe G1): Spiele-Register (85-spiele-register.js) – jedes Spiel hat einen Eintrag mit stabiler ID,
   einheitliches Ereignis, Altdaten über die Namens-Tabelle, deterministische Auswertung. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() { const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30); a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); null`); return a; }

test('Jedes Spiel im Code hat einen Register-Eintrag (App, PXY, entfernte)', async () => {
  const a = await app();
  const reg = J(a, 'gameRegistry()'), ids = reg.map(g => g.id);
  // alle gameResult('<id>', …) im Quellcode
  const dir = path.join(__dirname, '..', 'src', 'js'), used = new Set();
  for (const f of fs.readdirSync(dir)) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/gameResult\('([a-z-]+)'/g)) used.add(m[1]);
  for (const id of used) assert.ok(ids.includes(id), 'Register kennt ' + id);
  for (const id of ['catch', 'bridge', 'snake', 'slice', 'doodle', 'pixel-racing', 'pixel-hopper', 'pong']) assert.ok(ids.includes(id), id);
  assert.equal(new Set(ids).size, ids.length, 'IDs eindeutig');
  for (const g of reg) { assert.ok(['app', 'pxy'].includes(g.group)); assert.ok(['high', 'low', 'time'].includes(g.scoreKind)); assert.ok(g.scoreVer >= 1); assert.equal(typeof g.retired, 'boolean'); }
  assert.equal(reg.find(g => g.id === 'pong').retired, true);
  assert.equal(reg.find(g => g.id === 'pixel-hopper').name, 'Pixel Runner', 'ID bleibt pixel-hopper, Name Pixel Runner');
  assert.equal(reg.find(g => g.id === 'pixel-racing').scoreKind, 'low', 'Rennen: Platz – weniger ist besser');
  assert.equal(J(a, 'Object.keys(GAME_META).includes("pong")'), false, 'entfernte Spiele zählen nicht bei Medaillen/Spiel des Tages');
});

test('Neues Spiel = ein Eintrag: erscheint automatisch im Register und auf dem Board', async () => {
  const a = await app();
  a.ev(`GAME_META.testspiel = {name: 'Test-Spiel', unit: 'Punkte', best: 'bestTest', medals: [1, 2, 3]}; null`);
  assert.equal(J(a, 'gameReg("testspiel").name'), 'Test-Spiel');
  assert.ok(J(a, 'gameBoardData().active.map(g => g.id)').includes('testspiel'));
  a.ev(`PXY_GAME_LIST.push({id: 'pixel-test', name: 'PIXEL TEST', scoreKind: 'time', unit: 's'}); null`);
  assert.deepEqual(J(a, '[gameReg("pixel-test").group, gameReg("pixel-test").name, gameReg("pixel-test").scoreKind]'), ['pxy', 'Pixel Test', 'time']);
  a.ev('delete GAME_META.testspiel; PXY_GAME_LIST.pop(); null');
});

test('Einheitliches Ereignis aus gameResult und pxyReward (id, name, score, coins, ver)', async () => {
  const a = await app();
  a.ev(`S.events = []; startGame = () => {}; gameResult('bridge', 'Stick Bridge', 'x', 3, 1, 0, {score: 12}); closeModal(); null`);
  a.ev(`pxyReward('pixel-racing', {coins: 2, score: 3}); null`);
  const ev = J(a, `S.events.filter(e => e.k === 'game').map(e => [e.id, e.name, e.score, e.ver])`);
  assert.deepEqual(ev, [['bridge', 'Stick Bridge', 12, 1], ['pixel-racing', 'PIXEL RACING', 3, 1]]);
});

test('Altdaten: Titel und alte Namen werden der stabilen ID zugeordnet, Unbekanntes ins Archiv', async () => {
  const a = await app();
  a.ev(`S.events = [
    {k: 'game', t: 1, name: 'Pixel-Regen', score: 20}, {k: 'game', t: 2, name: 'Pixel-Schnitt', score: 30}, {k: 'game', t: 3, name: 'Pixel-Hopser', score: 100},
    {k: 'game', t: 4, name: 'Pixel-Snake', score: 9}, {k: 'game', t: 5, name: 'Pixel-Pong', score: 7}, {k: 'game', t: 6, name: 'Stick Bridge', score: 5},
    {k: 'game', t: 7, name: 'pixel-hopper', score: 420}, {k: 'game', t: 8, name: 'pixel-racing', score: 2}, {k: 'game', t: 9, name: 'Geheimspiel', score: 1},
    {k: 'quest', t: 10}]; S.gameStats = {}; S.stats.bestCatch = 0; S.stats.bestPong = 0; null`);
  assert.deepEqual(J(a, 'gameEvents().map(e => e.id)'), ['catch', 'slice', 'doodle', 'snake', 'pong', 'bridge', 'pixel-hopper', 'pixel-racing', 'alt:Geheimspiel']);
  const B = J(a, 'gameBoardData()');
  assert.deepEqual(B.archive.map(g => g.id).sort(), ['alt:Geheimspiel', 'pong']);
  assert.equal(B.archive.find(g => g.id === 'pong').best, 7);
  assert.equal(B.total, 9);
});

test('Auswertung: Rekord je Wertungsart, Verlauf, Skalen-Version, Fallback auf alte Rekorde', async () => {
  const a = await app();
  a.ev(`S.gameStats = {}; S.stats.bestCatch = 0; S.events = [
    {k: 'game', t: 1, id: 'pixel-racing', score: 5}, {k: 'game', t: 2, id: 'pixel-racing', score: 2}, {k: 'game', t: 3, id: 'pixel-racing', score: 4},
    {k: 'game', t: 4, id: 'catch', score: 10}, {k: 'game', t: 5, id: 'catch', score: 30}, {k: 'game', t: 6, id: 'catch', score: 20}]; null`);
  assert.equal(J(a, 'gameBest("pixel-racing")'), 2, 'Platz: kleiner ist besser');
  assert.equal(J(a, 'gameBest("catch")'), 30);
  assert.deepEqual(J(a, 'gameHistory("catch").map(h => h.score)'), [20, 30, 10], 'neueste zuerst');
  assert.equal(J(a, 'gamePlays("catch")'), 3);
  a.ev(`S.stats.bestCatch = 55; null`); assert.equal(J(a, 'gameBest("catch")'), 55, 'alter Rekord (vor dem Register) zählt');
  a.ev(`GAME_META.catch.scoreVer = 2; S.events.push({k: 'game', t: 7, id: 'catch', score: 8, ver: 2}); null`);
  assert.equal(J(a, 'gameBest("catch")'), 8, 'neue Skala: nur neue Werte');
  assert.deepEqual(J(a, 'gameHistory("catch").map(h => h.old)'), [false, true, true, true], 'alte Werte markiert');
  a.ev('delete GAME_META.catch.scoreVer; null');
  const r1 = a.ev('JSON.stringify(gameBoardData())'), r2 = a.ev('JSON.stringify(gameBoardData())'); assert.equal(r1, r2, 'deterministisch');
});

test('G2 Gameboard im Statistik-Fenster: Rekord, Verlauf, Gesamtzahl, Archiv eingeklappt', async () => {
  const a = await app();
  a.ev(`S.gameStats = {}; S.stats.bestCatch = 0; S.events = [
    {k: 'game', t: 1, d: dkey(), name: 'Pixel-Regen', score: 12}, {k: 'game', t: 2, d: dkey(), id: 'catch', score: 30, ver: 1},
    {k: 'game', t: 3, d: dkey(), name: 'Pixel-Pong', score: 7}, {k: 'game', t: 4, d: dkey(), id: 'pixel-racing', score: 2}]; closeModal(); statsModal('games'); null`);
  const txt = a.ev(`document.querySelector('.stwrap').textContent`);
  assert.match(txt, /Gameboard[\s\S]*4\s*Spiele gespielt/);
  assert.match(txt, /Pixel-Regen[\s\S]*30 Punkte[\s\S]*2× gespielt · zuletzt 30 Punkte/);
  assert.match(txt, /Pixel Racing[\s\S]*Platz 2/);
  assert.equal(J(a, `document.querySelectorAll('.gboard .gbrow').length`) >= 8, true, 'alle aktiven Spiele, auch ungespielte');
  assert.equal(J(a, `document.querySelector('.gbarch').open`), false, 'Archiv eingeklappt');
  assert.match(a.ev(`document.querySelector('.gbarch').textContent`), /Pixel-Pong[\s\S]*7 Punkte/);
  assert.equal(J(a, `document.querySelectorAll('[data-st="games"].on').length`), 1);
  assert.equal(J(a, `document.querySelectorAll('.gbspark i').length`), 4, 'Säulen je Ergebnis (2 + 1 + Archiv 1)');
  a.ev('closeModal(); null');
});
