// Pixelmon-Texte (v3.192): genug Varianten je Situation, neue Situationen angebunden – ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
const speech = read('62-speech-daily-scenes.js'), soon = read('99-pixel-lifesoon.js'), cats = read('10-data-categories-enemies.js');
const grab = (src, name) => { const i = src.indexOf('const ' + name + ' = {'); const j = src.indexOf('\n};', i); const ctx = {}; vm.createContext(ctx); vm.runInContext('this.X = ' + src.slice(i + ('const ' + name + ' = ').length, j + 2), ctx); return ctx.X; };

test('SAY: jede Situation mit mindestens 2 Sprüchen, jeder Spruch mit Text und bekannter Geste', () => {
  const SAY = grab(speech, 'SAY');
  const gestures = new Set(['grumble', 'look', 'hop', 'sneeze', 'yawn', 'spinjump', 'dance', 'wave', 'stretch', 'laugh']);
  for (const [k, L] of Object.entries(SAY)) {
    assert.ok(L.length >= (k === 'poop' || k === 'friday' || k === 'monday' ? 2 : 2), k + ' hat zu wenig Sprüche');
    L.forEach(([t, a]) => { assert.ok(typeof t === 'string' && t.length > 3 && t.length < 90, k + ': ' + t); assert.ok(gestures.has(a), k + ': Geste ' + a); });
    assert.equal(new Set(L.map(x => x[0])).size, L.length, k + ': doppelter Spruch');
  }
  ['weekend', 'afternoon', 'night', 'foe', 'streak'].forEach(k => assert.ok(SAY[k] && SAY[k].length >= 2, 'neue Situation ' + k));
  assert.ok(SAY.random.length >= 18, 'viele Zufallssprüche');
});

test('randomTalk bindet die neuen Situationen an', () => {
  ["pool.push('weekend')", "pool.push('afternoon')", "pool.push('night')", "pool.push('foe')", "pool.push('streak')"].forEach(s => assert.ok(speech.includes(s), s));
});

test('Quest-Sprüche: jede Kategorie mit mindestens 5 Varianten', () => {
  const L = grab(soon, 'LIFE_CAT_SAY'), ids = [...cats.slice(cats.indexOf('const CATS'), cats.indexOf('];', cats.indexOf('const CATS'))).matchAll(/\{id:'([a-z]+)'/g)].map(m => m[1]);
  assert.ok(ids.length >= 9);
  ids.forEach(id => assert.ok(L[id] && L[id].length >= 5, id));
});
