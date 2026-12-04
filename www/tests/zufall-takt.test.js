// v3.226 Zufalls-Takt, Stopp-Knopf, Auslöser – Quelltext-Checks
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
const Z = R('67-zufall-takt.js');
test('alle 15–30 Minuten, nie Bluescreen/Wurm, je nach Ort', () => {
  assert.match(Z, /minMs: 15 \* 60000, maxMs: 30 \* 60000/); assert.match(Z, /const RND_SKIP = \['bsod', 'wurm', 'fx-spiegel'\]/);
  assert.match(Z, /if \(S\.walk\) \{/); assert.match(Z, /walkExtraStart\(o, n, performance\.now\(\), true\)/); assert.match(Z, /pfxStart\(h, \{ source: 'game' \}\)/); assert.match(Z, /raStart\(id\)/);
  assert.match(Z, /document\.querySelector\('#mod \.sheet'\) \|\| Date\.now\(\) - _rndInput < \(wildOn\(\) \? 3000 : RND_CFG\.quietMs\)/, 'nie bei Fenster oder Tippen (WILD: kürzere Ruhe)');
});
test('Stopp-Knopf für längere automatische Animationen (Display, Reiter, draußen, Golf)', () => {
  assert.match(Z, /_pfx\.source === 'game' && _pfx\.dur > RND_CFG\.stopMin \* 1000\) return \(\) => pfxEnd\('user'\)/);
  assert.match(Z, /_ra\.def\.dur > RND_CFG\.stopMin\) return \(\) => raEnd\('abort'\)/); assert.match(Z, /walkGolfEnd\(o, true\)/); assert.match(Z, /b\.id = 'animstop'/);
});
test('Schalter in den Einstellungen', () => {
  const S2 = R('84-view-settings.js'); assert.match(S2, /tog\('rndAnim', s\.rndAnim !== false, '🎲 Zufällige Animationen'/); assert.match(S2, /if \(k === 'rndAnim'\) \{ s\.rndAnim = s\.rndAnim === false;/);
});
test('Passende Auslöser für die bisherigen „nur Wild“-Effekte', () => {
  const L = R('99-pixel-lifefx.js'); for (const id of ['illuminati', 'glitch', 'chickens', 'slime', 'meteors', 'monster', 'atomic']) assert.match(L, new RegExp(`L\\.push\\(\\['${id}', [\\d.]+\\]\\);\\s+//`), id);
});
