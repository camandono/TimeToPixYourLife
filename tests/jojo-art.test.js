/* v3.353 (C3): Das Jo-Jo draußen ist eine einzelne Scheibe mit Schnur – früher zwei Kreise nebeneinander. */
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'), path = require('path');
test('Jo-Jo-Grafik: eine mittige Scheibe mit Achse und Schnur nach oben', () => {
  const svg = fs.readFileSync(path.join(__dirname, '..', 'assets', 'toys', 'jojo.svg'), 'utf8');
  const cx = [...svg.matchAll(/<circle cx="(\d+)"/g)].map(m => +m[1]);
  assert.ok(cx.length >= 4, 'Scheibe, Ringe und Achse');
  assert.ok(cx.every(x => x === 256), 'alle Kreise auf einer Mittelachse');
  assert.match(svg, /M256 \d+ L256 \d+/, 'Schnur senkrecht nach oben');
  const art = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', '65-welt-spielzeug-art.js'), 'utf8');
  assert.ok(art.includes("cx='256' cy='310' r='150'"), 'Bild in OT_ART neu erzeugt');
});
