'use strict';
/* v3.159: Pixelmon reagiert auf das, was du tust (99-pixel-lifesoon.js): Warteschlange, Quest-Spruch je Kategorie, Babysprache passend zum Inhalt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');
const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
function app() { const a = bootApp(); cleanup.push(a); a.ev(`S.onboard = true; closeModal(); S.pet = newPet('glut'); S.pet.stage = 5; S.pet.born = now() - 3600e3; S.pet.lastTick = now(); S.pet.bsodDone = true; S.ui.tab = 'pet'; renderView(); null`); return a; }

test('Babysprache: Laut passt zum Inhalt, Emoji bleibt; ab Stufe 3 keine Laute', () => {
  const a = app();
  assert.match(J(a, `babyTalk('Ich hab Hunger! 🍙', {stage: 1})`), /^(Mjam mjam!|Mampf\?|Hamm!) 🍙$/);
  assert.match(J(a, `babyTalk('Gute Nacht … 😴', {stage: 2})`), /😴$/);
  assert.equal(J(a, `babyTalk('Ich hab Hunger! 🍙', {stage: 3})`), 'Ich hab Hunger! 🍙');
});

test('Warteschlange: Kauf merkt sich eine Reaktion, gespielt wird sie im Pixel-Reiter', () => {
  const a = app();
  a.ev(`S.coins = 999; S.ui.tab = 'shop'; buy('bg_dojo'); null`);
  assert.deepEqual(J(a, `_lifeQ.list.map(x => x.trig)`), ['new_item']);
  a.ev(`_lifeQ.list.forEach(x => x.at = 0); S.ui.tab = 'pet'; anim = null; closeModal(); lifeSoonStep(); null`);
  assert.deepEqual(J(a, `_lifeQ.list.map(x => x.trig)`), [], 'abgearbeitet');
  assert.deepEqual(a.jsErrors, []);
});

test('Quest-Spruch passend zur Kategorie', () => {
  const a = app();
  a.ev(`lifeQuestNote({cat: 'learn'}); null`);
  assert.ok(J(a, `LIFE_CAT_SAY.learn.includes(_lifeQ.note.text)`));
});

test('v3.161: Stimme je Stufe gilt überall – petSay, Display-Effekte (Flut, UFO, Glitch, Fernseher)', () => {
  const a = app();
  assert.match(J(a, `petVoice('Ich hab Hunger! 🍙', {stage: 1})`), /^(Mjam mjam!|Mampf\?|Hamm!) 🍙$/, 'Stufe 1–2: Babysprache');
  assert.equal(J(a, `petVoice('Das ist ein RIESENhuhn! Hilfe!', {stage: 3})`), 'Das ist ein RIESENhuhn!', 'Stufe 3: kurzer Kindersatz');
  assert.equal(J(a, `petVoice('I am unda the woter.', {stage: 3})`), 'I am unda the!');
  assert.equal(J(a, `petVoice('Plz help me.', {stage: 6})`), 'Plz help me.', 'ab Stufe 4 ganzer Satz');
  a.ev(`S.pet.stage = 2; _say.until = 0; _say.lastAny = 0; petSay(['Ich bin so müde … 😴', null], true); null`);
  assert.notEqual(J(a, '_say.text'), 'Ich bin so müde … 😴'); assert.match(J(a, '_say.text'), /😴$/);
  const fs = require('fs'), path = require('path'); const v = fs.readFileSync(path.join(__dirname, '..', 'src/js/99-dev-pixel-vfx.js'), 'utf8');
  assert.doesNotMatch(v, /_say\.text = txt;/, 'Display-Effekte schreiben nie mehr am Babysprache-Filter vorbei');
});
