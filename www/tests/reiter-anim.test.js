// Reiter-Animationen (v3.204) – VM/Quelltext ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'src/js/67-reiter-anim.js'), 'utf8');
function load() {
  const ctx = { ACHIEVEMENTS: [], setInterval() {}, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), Math };
  vm.createContext(ctx); vm.runInContext(src + '\n;this.RA_DEFS = RA_DEFS; this.RA_CFG = RA_CFG; this.raDevList = raDevList;', ctx); return ctx;
}
test('je Reiter eine Animation, alle im DEV-Pult', () => {
  const { RA_DEFS, raDevList } = load();
  const tabs = Object.values(RA_DEFS).map(d => d.tab).concat('pet').sort();
  assert.deepEqual([...new Set(tabs)], ['arena', 'more', 'pet', 'quests', 'shop']);
  Object.values(RA_DEFS).forEach(d => { assert.equal(typeof d.start, 'function'); assert.equal(typeof d.draw, 'function'); assert.ok(d.dur > 2 && d.dur < 10); });
  assert.equal(raDevList().length, Object.keys(RA_DEFS).length + 1);
});
test('selten, stumm in der Ruhezone, bricht bei Reiterwechsel/Fenster/Ausflug ab, setzt Gegner zurück', () => {
  const { RA_CFG } = load(); assert.ok(RA_CFG.gapMs >= 3600000 && RA_CFG.chance <= .15);
  assert.match(src, /function raQuiet\(\) \{ return \(_ra && _ra\.def\.tab === 'quests'\)/);
  assert.match(src, /if \(S\.ui\.tab !== def\.tab \|\| S\.walk \|\| document\.hidden \|\| document\.querySelector\('#mod \.sheet'\)/);
  assert.match(src, /end\(st\) \{ if \(st\.el\) \{ st\.el\.style\.visibility = ''; st\.el\.classList\.remove\('ra-dizzy'\); \} \}/);
  assert.match(src, /return typeof vrMay !== 'function' \|\| vrMay\('effect'/, 'Vorrang-Regel');
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'src/js/70-patches-v2.60-v2.83.js'), 'utf8'), /petSayFrom\('allDone', true\); if \(typeof raAllDone === 'function'\) raAllDone\(\);/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'src/css/65-welt-ausflug.css'), 'utf8'), /#racv\{[^}]*pointer-events:none/);
});
