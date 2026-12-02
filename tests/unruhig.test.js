// v3.237 ⚡ Unruhig-Modus – Quelltext-Checks + Verhalten in der gebauten App
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');

test('Schalter in den Einstellungen (Pixelmonster) + Standardwert aus', () => {
  const S2 = R('84-view-settings.js');
  assert.match(S2, /tog\('restless', s\.restless === true, '⚡ Unruhig-Modus'/);
  assert.match(S2, /if \(k === 'restless'\) \{ s\.restless = s\.restless !== true;/);
  assert.match(R('30-state.js'), /settings: \{life: true, restless: false,/);
});
test('Helfer und Takt-Teiler', () => {
  const L = R('99-pixel-life.js');
  assert.match(L, /const RESTLESS = \{ k: 2\.5, renderMs: 70, speed: 1\.6, walk: 1\.8 \}/);
  assert.match(L, /function restlessOn\(\) \{ return !!\(S && S\.settings && S\.settings\.restless === true && lifeOn\(\)\); \}/);
  assert.match(L, /LIFE_CFG\.idleGap\[1\]\) \* 1000 \/ restlessK\(\)/);
  assert.match(R('67-zufall-takt.js'), /restlessK/);
  assert.match(R('62-speech-daily-scenes.js'), /restlessK/);
  assert.match(R('65-welt-ausflug.js'), /RESTLESS\.walk/);
});
test('Render-Takt und Pixel-FX-Tempo', () => {
  assert.match(R('90-loop-boot.js'), /setTimeout\(renderLoop, typeof renderMs === 'function' \? renderMs\(\) : 120\)/);
  const F = R('99-dev-pixel-fx.js');
  assert.match(F, /function pfxElapsed\(st\)/); assert.match(F, /speed: opts\.speed > 0 \? opts\.speed : 1/);
  assert.match(F, /pfxElapsed\(st\) \* 1000 > st\.dur/);
  assert.doesNotMatch(F, /\(performance\.now\(\) - st\.t0\) \/ 1000, pfxAnchor/);
});
