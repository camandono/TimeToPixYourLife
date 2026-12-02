// Sprechblase ↔ Symbolleiste (v3.199) – Quelltext-Prüfung ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src/js/62-speech-daily-scenes.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'src/css/30-v2-components.css'), 'utf8');

test('Blase antippen → Leiste, Leiste antippen → Blase; Wahl bleibt; verschwindet nach Ablauf', () => {
  assert.match(src, /b\.onclick = e => \{ e\.stopPropagation\(\); sayDockToggle\(true\); \}/);
  assert.match(src, /d\.onclick = e => \{ e\.stopPropagation\(\); sayDockToggle\(false\); \}/);
  assert.match(src, /function sayDockToggle\(on\) \{ S\.ui\.sayDock = !!on;[^\n]*save\(\)/, 'Wahl wird gespeichert');
  assert.match(src, /\(dock \? _say\.until \+ SAY_DOCK_EXTRA : _say\.until\) < now\(\)\) \{ if \(b\) b\.remove\(\); if \(d\) d\.remove\(\); return; \}/, 'nach Ablauf weg → Symbole wieder sichtbar');
  assert.match(css, /\.petdock\{position:absolute;left:0;right:0;top:0;height:12\.5%/, 'liegt genau über der Symbolleiste (8 von 64 Zeilen)');
});
