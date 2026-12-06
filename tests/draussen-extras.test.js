// v3.224 Außen-Animationen + Fixpunkte – Quelltext-Checks
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
const X = R('65-welt-extras.js'), A = R('65-welt-ausflug.js');
test('Acht Außen-Animationen mit Gewicht, Dauer, Abstand und Start', () => {
  for (const id of ['putzen', 'bazooka', 'zettel', 'muenzen', 'muenzwurf', 'hausmeister', 'questpin', 'klopfen']) {
    assert.match(X, new RegExp(`\\n  ${id}: \\{ w: \\d+, dur: [\\d.]+, gap: `), id); assert.match(X, new RegExp(`${id}: \\['`), 'DEV-Name ' + id);
  }
  assert.match(X, /Object\.entries\(WALK_EXTRA\)\.forEach\(\(\[n, E\]\) => \{ WALK_ACTS\[n\] = \{ w: E\.w, dur: E\.dur \}; \}\)/);
});
test('Fixpunkte draußen wie im Display (Kopf, Augen, Nase, Hände, Füße)', () => {
  assert.match(X, /function walkAnc\(o, p, x, y, ps = \{\}\)/); for (const f of ['top:', 'eye:', 'nose:', 'mouth:', 'handL:', 'handR:', 'front:', 'back:']) assert.ok(X.includes(f), f);
});
test('Andockstellen in der Außenwelt', () => {
  assert.match(A, /walkExtraStart\(o, ne, ts, true\)/); assert.match(A, /if \(walkExtraStart\(o, n, ts\)\) return; n = 'look';/);
  assert.match(A, /WALK_EXTRA\[n\]\.pose\(o, t, a, ts, ps\)/); assert.match(A, /WALK_EXTRA\[o\.act\.n\]\.draw\(c, o/);
  assert.match(A, /cos \? Object\.assign\(\{\}, p\.equip, \{costume: cos\}\) : p\.equip/, 'Kostüm nur während der Animation');
  assert.match(A, /const ks = k \* \(ps\.sc \|\| 1\)/, 'näher an die Scheibe');
});
test('Bosse: alle Arten + eigene, auch ohne sichtbaren Gegner (drinnen)', () => {
  assert.match(X, /FOES\.map\(f => f\.look\)\.concat\(\(S\.foes \|\| \[\]\)\.map\(f => f\.look\)\)/);
  assert.match(R('67-reiter-anim.js'), /st\.spawn = \{ look: pick\(FOES\.map\(f => f\.look\)\)/);
});
test('Hausmeister-Outfit existiert nur für die Animation', () => {
  const P = R('72-patches-v3.13-v3.23.js'); assert.match(P, /case 'k_hausmeister':/); assert.match(P, /ITEM\.k_hausmeister = \{[^}]*hidden: 1\}/);
});
test('Spielzeug zuwerfen: draußen statt Zimmer, verschwindet beim Reiterwechsel, ohne Wrapper', () => {
  assert.match(R('35-care-actions.js'), /if \(typeof walkToyRedirect === 'function' && walkToyRedirect\(id\)\) return;/);
  assert.match(X, /S\.ui\.tab !== tab \|\| now\(\) - t0 > 25000/); assert.match(X, /WALK_EXTRA\.spielzeug = \{ w: 0/);
  assert.match(X, /function walkToyEffect\(id\)/); assert.doesNotMatch(X, /window\.useToy = /);
});
test('Magisches Tor (v3.257 statt Tür): Pixel-Tor im Zimmer, Schild/Tor zum Zurückrufen (v3.362); Golf: echtes Loch ohne Fahne', () => {
  assert.match(A, /const WALK_BTN = \{ x: 33, y: 22, w: 15, h: 16 \};/); assert.match(A, /walkPortalDraw\(ctx, open, t \+ performance\.now\(\) \/ 1000\);/); assert.match(A, /walkRoomPetAt\(ctx, p, q\.mx, q\.my, q\.sc, q\.al, q\.rot/);
  assert.match(A, /onBtn \|\| onDoor\)\) \{ walkRecallTap\(\); return true; \}/);
  assert.match(A, /function walkHoleDraw\(c, x, y, rx, ry, b, glow\)/); assert.doesNotMatch(A.slice(A.indexOf('function walkGolfDraw'), A.indexOf('/* ---------- Enterhaken:')), /ff3d6d|Fähnchen/);
});
test('v3.229: Spielzeug bleibt draußen liegen, Physik, Antippen, Aufräumen am Gerät', () => {
  const T = R('65-welt-spielzeug.js'); assert.match(T, /const OT_MAX = 5, OT_G = 1500;/); assert.match(T, /function outToyAdd\(id, x, y/); assert.match(T, /function otStep\(q, dt, ts\)/);
  assert.match(T, /toyTapPlay\(q\.id, q\)/, 'gleiche Reaktion wie im Zimmer'); assert.match(T, /key: 'boden'/, 'Tab-Leiste ist der Boden');
  assert.match(X, /outToyAdd\(Z\.id, /); const P = R('74-patches-v3.33-v3.50.js');
  assert.match(P, /nOut = typeof outToysClear === 'function' \? outToysClear\(\) : 0/); assert.match(P, /\(toysOut\(\)\.length \|\| \(typeof outToysN === 'function' && outToysN\(\)\)\)/);
});
test('v3.231: Sprungfeder und Fallschirm mit Abwechslung', () => {
  assert.match(A, /springGap: 230, springUp: 420, springChance: \.35, chuteMin: 170, chuteChance: \.8/);
  assert.match(A, /out\.push\(\{ q, gap, up, spring: true \}\)/); assert.match(A, /return walkSpringGo\(o, pick\(springs\)\.q, ts\); \/\* v3\.231: Abwechslung Seil ↔ Feder \*\//);
  assert.match(A, /if \(!door && q && ly - o\.y > WALK_CFG\.chuteMin && Math\.random\(\) < WALK_CFG\.chuteChance/, 'tiefer Sprung → Schirm');
  assert.match(A, /von hoch oben → Fallschirm/); assert.match(A, /aus der Tür oft am Fallschirm/);
  assert.match(A, /spring: \['🌀', 'Sprungfeder \(hoch\/weit\)'\], chute: \['🪂', 'Fallschirm \(nach unten\)'\]/);
});

test('v3.234: Neigen lässt Spielzeug draußen rollen/rutschen – nur Spielzeug, kein Pixelmonster', () => {
  const vm = require('node:vm'), src = R('65-welt-spielzeug.js'), f = src.slice(src.indexOf('function otTilt()'), src.indexOf('function otStep'));
  const run = (g, age = 0) => { const c = { _tilt: { g, t: 1000 - age }, now: () => 1000, Math }; vm.createContext(c); return vm.runInContext(f + ';otTilt()', c); };
  assert.equal(run(0), 0); assert.equal(run(7), 0, 'flach gehalten: nichts'); assert.ok(run(20) > 0 && run(-20) < 0, 'Richtung folgt der Neigung'); assert.equal(run(60), 1); assert.equal(run(-60), -1); assert.equal(run(30, 2000), 0, 'alte Messung zählt nicht');
  assert.match(src, /q\.vx \+= otTilt\(\) \* \(ball \? 560 : 700\) \/ Math\.sqrt\(otMass\(q\)\) \* dt \+ mx \* dt;[^\n]*q\.vx \*= Math\.pow\(ball \? \.55 : \.02, dt\)/, 'nur im Zweig „liegt auf Fläche“, vor der Reibung (v3.258: mit Gewicht und Schwung)');
  assert.doesNotMatch(R('34-lcd.js') + R('72-patches-v3.13-v3.23.js'), /otTilt/, 'Pixelmonster-Code unberührt');
});
