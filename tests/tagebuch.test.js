// Tagebuch als Notizbuch (v3.200) – VM ohne jsdom: Karte mit Überschrift, Papier, Stickern.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'src/js/50-quest-calendar-diary-stats.js'), 'utf8');

function card(e) {
  const a = src.indexOf('const DIARY_PAPERS'), b = src.indexOf('function diaryDayBlock');
  const ctx = { S: { photos: [], pet: null }, MOODS: [['Super', '#0f0', ':)']], esc: s => String(s), pad: n => String(n).padStart(2, '0'), batt: () => '', icPet: () => '' };
  vm.createContext(ctx); vm.runInContext('const diaryPhoto = () => null; const diaryPhx = () => [];\n' + src.slice(a, b) + '\n;this.diaryCard = diaryCard; this.P = DIARY_PAPERS; this.ST = DIARY_STICKERS;', ctx);
  return { html: ctx.diaryCard(Object.assign({ id: 'x', t: 0, d: '2026-11-29', text: 'Hallo' }, e)), P: ctx.P, ST: ctx.ST };
}

test('Karte zeigt Überschrift, Papierart und höchstens 3 Sticker; alte Einträge bleiben liniert', () => {
  const { html } = card({ ti: 'Sonnentag', pp: 'nacht', st: ['⭐', '🌸', '☀️', '🌙'] });
  assert.match(html, /class="dpage dpp-nacht /); assert.match(html, /<div class="dti">Sonnentag<\/div>/);
  assert.equal((html.match(/--r:/g) || []).length, 3, 'max. 3 Sticker');
  assert.match(card({}).html, /dpp-linie/, 'ohne Angabe: liniert'); assert.match(card({ pp: 'quatsch' }).html, /dpp-linie/, 'unbekannt: liniert');
  assert.doesNotMatch(card({}).html, /class="dti"/);
});
test('Editor speichert ti/pp/st und merkt sich das Papier', () => {
  assert.match(src, /ti: D\.ti\.trim\(\), pp: D\.pp, fo: diaryFO\(D\), st: D\.st\.slice\(0, 3\)/);
  assert.match(src, /S\.ui\.diaryPP = D\.pp;/);
  const { P, ST } = card({}); assert.equal(P.length, 6); assert.ok(ST.length >= 20);
});
