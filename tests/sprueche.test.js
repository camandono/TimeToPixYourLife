'use strict';
/* v3.248: Sprüche – mehr Auswahl, Gedächtnis gegen Wiederholung, Platzhalter, Gesprächigkeit, neue Anlässe. Ohne jsdom. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
const SP = R('62-sprueche.js');

function load(state) {
  let r = 0;
  const ctx = { S: state, SAY: { quest: [['Alt', 'hop']], tap: [] }, SAY_LINE: { glut: [] }, BABBLE: ['Ba!'], Math, Object, Array, String, Date,
    pick: a => a[(r++) % a.length], logErr(w, e) { throw e; }, dkey: () => '2026-12-03', isSched: () => true, doneOn: h => !!h.d };
  vm.createContext(ctx);
  vm.runInContext(SP + ';Object.assign(this,{SAY_MORE,TALK_LVL,talkLvl,sayFill,sayPick,sayContexts,sayQuestKey,SAY_SHAKE});', ctx);
  return ctx;
}
const txt = e => Array.isArray(e) ? e[0] : e;
const emo = /\p{Extended_Pictographic}/u;

test('Neue Sprüche: genug Auswahl je Topf, keine Emojis, nur bekannte Animationen, keine Dopplungen', () => {
  const c = load({ settings: {}, profile: {} });
  const ANIMS = ['grumble', 'look', 'hop', 'sneeze', 'yawn', 'spinjump', 'dance', 'wave', 'stretch', 'laugh', null];
  const all = [];
  Object.entries(c.SAY_MORE).forEach(([k, L]) => {
    assert.ok(L.length >= 2, k + ' hat zu wenig Sprüche');
    L.forEach(e => { assert.ok(!emo.test(e[0]), 'Emoji in neuem Spruch: ' + e[0]); assert.ok(ANIMS.includes(e[1]), 'unbekannte Animation ' + e[1]); assert.ok(e[0].length <= 95, 'zu lang für die Blase: ' + e[0]); all.push(e[0]); });
  });
  assert.equal(new Set(all).size, all.length, 'Spruch doppelt');
  assert.ok(all.length >= 200, 'insgesamt viele neue Sprüche (' + all.length + ')');
  assert.ok(c.SAY.quest.length > 10 && c.SAY.quest[0][0] === 'Alt', 'alte Sprüche bleiben, neue kommen dazu');
});

test('Gedächtnis: derselbe Spruch kommt erst wieder, wenn der Topf weitgehend durch ist', () => {
  const S = { settings: {}, profile: {} }; const c = load(S);
  const L = Array.from({ length: 10 }, (_, i) => ['Spruch ' + i, 'hop']);
  const seen = []; for (let i = 0; i < 7; i++) seen.push(c.sayPick('t', L)[0]);
  assert.equal(new Set(seen).size, 7, 'sieben verschiedene hintereinander');
  assert.ok(S.sayMem.t.length <= 7, 'Gedächtnis begrenzt');
  assert.equal(c.sayPick('leer', []), null);
});

test('Platzhalter: {name} nur mit Profilnamen und eingeschalteter Ansprache, {pet} wird ersetzt', () => {
  const S = { settings: {}, profile: {}, pet: { name: 'Glutli' } }; const c = load(S);
  const L = [['Hallo {name}!', 'wave'], ['Ohne Namen', 'hop']];
  for (let i = 0; i < 5; i++) assert.equal(c.sayPick('n', L)[0], 'Ohne Namen', 'kein Name → keine Ansprache');
  S.profile.name = 'Andi'; assert.equal(c.sayFill('Hallo {name}, hier ist {pet}.'), 'Hallo Andi, hier ist Glutli.');
  S.settings.talkName = false; assert.equal(c.sayFill('Hi {name}'), 'Hi du');
  for (let i = 0; i < 5; i++) assert.equal(c.sayPick('n2', L)[0], 'Ohne Namen', 'Ansprache aus');
});

test('Gesprächigkeit: drei Stufen, Standard normal, unbekannter Wert fällt auf normal zurück', () => {
  const S = { settings: {}, profile: {} }; const c = load(S);
  assert.deepEqual(Object.keys(c.TALK_LVL), ['wenig', 'normal', 'viel']);
  assert.equal(c.talkLvl().gap, 45000);
  S.settings.talkLvl = 'viel'; assert.ok(c.talkLvl().gap < 45000 && c.talkLvl().every > 1);
  S.settings.talkLvl = 'wenig'; assert.ok(c.talkLvl().gap > 45000);
  S.settings.talkLvl = 'quatsch'; assert.equal(c.talkLvl().gap, 45000);
});

test('Anlässe: offene Quests, Laune, Stufe; Quest-Spruch für die erste Quest des Tages', () => {
  const S = { settings: {}, profile: { name: 'Andi' }, habits: [{ d: 0 }] }; const c = load(S);
  const pool = []; c.sayContexts(pool, { st: { hunger: 90, fun: 90, hygiene: 90, energy: 90 }, stage: 8 }, 16, 3);
  ['openOne', 'noneYet', 'happy', 'wise', 'name', 'wednesday'].forEach(k => assert.ok(pool.includes(k), 'fehlt: ' + k));
  pool.forEach(k => assert.ok(Array.isArray(c.SAY_MORE[k]), 'Anlass ohne Sprüche: ' + k));
  S.habits = [{ d: 1 }, { d: 0 }]; let first = 0; for (let i = 0; i < 40; i++) if (c.sayQuestKey() === 'questFirst') first++;
  assert.ok(first > 10, 'erste Quest bekommt meist den eigenen Spruch');
});

test('Verdrahtung: alle Sprechstellen nutzen die Auswahl mit Gedächtnis', () => {
  assert.match(R('62-speech-daily-scenes.js'), /const e = sayPick\(key, L\)/);
  assert.match(R('62-speech-daily-scenes.js'), /talkLvl\(\)\.gap/);
  assert.match(R('62-speech-daily-scenes.js'), /sayContexts\(pool, p, h, wd\)/);
  assert.match(R('70-patches-v2.60-v2.83.js'), /petSayFrom\(sayQuestKey\(\)\)/);
  assert.match(R('63-lock-finance-weather-misc.js'), /sayPick\('wx_' \+ k/);
  assert.match(R('99-pixel-lifesoon.js'), /sayPick\('cat_'/);
  assert.match(R('50-quest-calendar-diary-stats.js'), /sayPick\('diary'/);
  ['65-welt-zerstoerung.js', '65-welt-extras.js', '65-welt-knabbern.js'].forEach(f => assert.match(R(f), /sayPick\('/, f));
  assert.match(R('84-view-settings.js'), /id="stalk"/);
});
