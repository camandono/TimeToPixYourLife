'use strict';
/* v3.292: Kopfleiste (#topbar) ist Ziel der Zerstörung (vorher nie: nicht in CZ_SEL, oberhalb der Inhaltsgrenze, zu klein, beim Culling übersprungen)
   + Ebenen-Wertung in czPickTarget (Blätter vor Containern, weich) + Arena-Ring als Ziel. Quelltext-Prüfungen, keine VM nötig. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { czSource } = require('./helpers/zerstoerung-src');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8');

test('Kopfleiste: Logo und Knöpfe stehen in CZ_SEL, der Arena-Ring auch', () => {
  const c = R('65-welt-zerstoerung-config.js');
  assert.match(c, /'#topbar \.logo'/); assert.match(c, /'#topbar button'/); assert.match(c, /'#view \.ringwrap'/);
});

test('Kopfleiste: czTargets lässt sie oberhalb der Inhaltsgrenze zu und senkt die Mindestgröße (Ton/Online-Knopf ~24 px)', () => {
  const t = R('65-welt-zerstoerung-targets.js');
  assert.match(t, /const czInTop = el =>/);
  assert.match(t, /r\.width < \(inTop \? 20 : 30\)/); assert.match(t, /if \(r\.top < top && !inTop\) return;/);
});

test('Kopfleiste: czRec merkt inTop, czTick überspringt sie beim Culling nicht', () => {
  assert.match(R('65-welt-zerstoerung-dom.js'), /inTop: typeof czInTop === 'function' && czInTop\(el\)/);
  assert.match(R('65-welt-zerstoerung.js'), /\(b\.bottom < vpTop && !r\.inTop\)/);
});

test('Ebenen: czPickTarget wertet Blätter vor Containern (auch bei preferNear) und bevorzugt die Kopfleiste fair; czPickNear gibt ihr Nähe-Bonus', () => {
  const t = R('65-welt-zerstoerung-targets.js');
  assert.match(t, /const leafOf = el =>/); assert.match(t, /\(leafOf\(el\) \? 0 : 220\)/); assert.match(t, /!C\.mini && C\.n >= 2 && Math\.random\(\) < \.35/);
  assert.match(t, /czInTop\(el\) \? \.5 : 1/); assert.match(t, /czPickNear = \(L, x, y\) => L\.slice\(\)\.sort\(\(a, b\) => czDist\(a, x, y\) - czDist\(b, x, y\)\)/);
  assert.match(t, /cl\.contains\('logo'\) && el\.closest\('#topbar'\)\) return 4/);
});

test('Alle Zerstörungs-Module lassen sich weiterhin zusammen parsen', () => { assert.doesNotThrow(() => new Function(czSource())); });
