// Seiten-Hintergründe (v3.219) – VM mit Fake-Canvas, ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
const src = R('68-seiten-hintergruende.js');
function load(phase) {
  const calls = [];
  const ctx = { Math, Object, PSKY: { stars: [{ x: 1, y: 1, p: 3, c: '#fff' }], clouds: [{ x: 5, y: 5, s: 1, v: .02 }] },
    pskyPhase: () => phase, pskyBands: () => calls.push('bands'), pskyStars: () => calls.push('stars'), pskyMoon: () => calls.push('moon'),
    pskySun: () => calls.push('sun'), pskyCloud: () => calls.push('cloud') };
  vm.createContext(ctx); vm.runInContext(src + '\n;this.PSKY_EXTRA = PSKY_EXTRA; this.PSKY_EXTRA_NAMES = PSKY_EXTRA_NAMES;', ctx); return { ctx, calls };
}
function fakeCanvas() { let n = 0, bad = 0; return { c: { set fillStyle(v) {}, get fillStyle() { return ''; }, globalAlpha: 1,
  fillRect(x, y, w, h) { n++; if (![x, y, w, h].every(Number.isFinite)) bad++; } }, get n() { return n; }, get bad() { return bad; } }; }
test('drei neue Hintergründe mit Namen', () => {
  const { ctx } = load('tag');
  assert.equal(JSON.stringify(Object.keys(ctx.PSKY_EXTRA)), '["wald","stadt","kirsch"]');
  assert.equal(ctx.PSKY_EXTRA_NAMES.map(x => x[0]).join(), 'wald,stadt,kirsch');
});
test('jeder Hintergrund zeichnet in jeder Tageszeit ohne Fehler', () => {
  for (const ph of ['morgen', 'tag', 'abend', 'nacht']) { const { ctx, calls } = load(ph);
    for (const k of Object.keys(ctx.PSKY_EXTRA)) for (const t of [0, 77, 5000]) { const f = fakeCanvas(); ctx.PSKY_EXTRA[k](f.c, 98, 213, t);
      assert.ok(f.n > 200, `${k}/${ph} zeichnet etwas`); assert.equal(f.bad, 0, `${k}/${ph} keine NaN-Pixel`); }
    if (ph === 'nacht') assert.ok(calls.includes('moon') && calls.includes('stars')); }
});
test('eingebunden: Anzeige, Einstellungen, Doppeltipp-Liste, DEV, FAQ', () => {
  const a = R('72-patches-v3.13-v3.23.js'), b = R('74-patches-v3.33-v3.50.js');
  assert.match(a, /PSKY_EXTRA\[m\]\)\) && S\.ui && S\.ui\.tab === 'pet'/);
  assert.match(a, /if \(typeof PSKY_EXTRA !== 'undefined' && PSKY_EXTRA\[mode\]\) return PSKY_EXTRA\[mode\]\(c, w, h, t\);/);
  assert.match(a, /PSKY_EXTRA_NAMES : \[\]\)\.map\(x => B\(x\[0\], x\[1\]\)\)/);
  assert.match(a, /case 'sky': \{ const L = PSKY_LIST\.map/);
  assert.match(b, /\['ocean', 'Ozean'\], \.\.\.PSKY_EXTRA_NAMES\]/);
  assert.match(b, /Pixelwald, Retro-Stadt, Kirschblüten/);
});
