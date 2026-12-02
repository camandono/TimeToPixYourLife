// Polaroid (v3.182) – läuft ohne jsdom (Quelltext + Build-Reihenfolge).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const src = read('src/js/99-polaroid.js'), data = read('src/js/56-polaroid-data.js'), css = read('src/css/57-polaroid.css');

test('Ladereihenfolge: Polaroid registriert PFX_DEFS erst nach 99-dev-pixel-fx.js', () => {
  const files = fs.readdirSync(path.join(root, 'src/js')).filter(f => f.endsWith('.js')).sort();
  assert.ok(files.indexOf('99-polaroid.js') > files.indexOf('99-dev-pixel-fx.js'), 'sonst startet die App nicht (PFX_DEFS noch nicht da)');
  assert.match(src, /PFX_DEFS\['polaroid-snap'\] = \{/); assert.match(src, /PFX_DEFS\['polaroid-itch'\] = \{/);
});

test('Obst-Fotos eingebettet (3 Stück, JPEG), Karte nur einmal, Vorrang vor dem Pixelmon-Leben', () => {
  ['banane', 'pfirsich', 'birne'].forEach(k => assert.match(data, new RegExp('  ' + k + ": 'data:image/jpeg;base64,")));
  assert.ok(data.length < 400 * 1024, 'Bilder klein halten');
  assert.match(src, /if \(!P \|\| P\.carded\) return;/); assert.match(src, /if \(document\.getElementById\('polov'\)\) return;/);
  assert.match(src, /_life\.lane = 3;/);
});

test('Ablauf: höchstens 1× am Tag, tagsüber, abschaltbar; „Mich juckt’s“ nur nach Ja; Kamera nur mit Freigabe', () => {
  assert.match(src, /if \(S\.pol\.day === dkey\(\) \|\| h < POL_CFG\.hours\[0\] \|\| h >= POL_CFG\.hours\[1\]\) return;/);
  assert.match(src, /function polOn\(\) \{ return S\.settings\.polaroid !== false; \}/);
  assert.match(src, /\$\('#polyes', body\)\.onclick/); assert.match(src, /\$\('#polno', body\)\.onclick/);
  assert.match(src, /if \(kind === 'snap' && S\.perm && S\.perm\.cam === 'ok'\) polCamStart/);
  assert.match(src, /function polCamStop\(P\)/); assert.match(src, /polCamStop\(P\);\n\}/, 'Kamera nach dem Foto sofort aus');
  assert.match(read('src/js/84-view-settings.js'), /tog\('polaroid', s\.polaroid !== false, 'Polaroid-Überraschungen'/);
  assert.match(read('src/js/30-state.js'), /pol: \{day: '', n: 0, lastItch: ''\}/);
});

test('Blitz fängt keine Berührung ab und ist bei „Bewegung reduzieren“ sanft; draußen + DEV', () => {
  assert.match(css, /\.polflash\{[^}]*pointer-events:none/); assert.match(css, /\.polflash\.soft\{opacity:\.35/);
  assert.match(src, /function polStartOutside\(kind, dev\)/);
  const walk = read('src/js/65-welt-ausflug.js'); assert.match(walk, /id: 'pol:snap'/); assert.match(walk, /id: 'pol:itch'/);
  const menu = read('src/js/95-dev-pixel-menu.js'); assert.match(menu, /B\('polsnap'/); assert.match(menu, /B\('politch'/); assert.match(menu, /a === 'polsnap'\) return polSnap\(true\)/); // v3.209: Reiter „System“
});

test('v3.183 Reaktionsfoto: nur beim ersten Haar-Bild MIT Kamera-Freigabe (auch wenn es vorher schon ohne kam), danach als zweite Karte', () => {
  const vm = require('node:vm');
  const fn = src.match(/function polReactWanted\(P\) \{[^\n]*\}/)[0];
  const ctx = { S: { perm: { cam: 'ok' }, pol: {} } }; vm.createContext(ctx); vm.runInContext(fn + ';this.f = polReactWanted;', ctx);
  assert.equal(ctx.f({ kind: 'itch' }), true, 'erstes Mal mit Freigabe');
  ctx.S.perm.cam = 'no'; assert.equal(ctx.f({ kind: 'itch' }), false, 'ohne Freigabe nie');
  ctx.S.perm.cam = 'ok'; ctx.S.pol.react = '2026-11-29'; assert.equal(ctx.f({ kind: 'itch' }), false, 'nur einmal');
  assert.equal(ctx.f({ kind: 'itch', dev: true }), true, 'DEV: immer');
  assert.equal(ctx.f({ kind: 'snap' }), false, 'nur bei „Mich juckt’s“');
  assert.match(src, /S\.pol\.react = dkey\(\)/, 'erst als erledigt markieren, wenn wirklich geknipst');
  assert.match(src, /kind: 'react', img: P\.react/); assert.match(src, /polCamStop\(P\);\n\}/);
});
