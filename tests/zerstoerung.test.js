'use strict';
/* v3.242 ZerstÃ¶rung drauÃŸen (â€žPixel-Chaosâ€œ) + Bildschirm aus = still â€“ ohne jsdom (Quelltext + reine Funktionen in einer VM). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const Z = require('./helpers/zerstoerung-src').czSource(), A = R('js/65-welt-ausflug.js'), B = R('js/31-bildschirm-aus.js'), CSS = R('css/65-welt-ausflug.css');

function loadZ() {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], Math, Object, Array, JSON, Map, performance: { now: () => 0 }, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), pick: a => a[0], logErr() {}, S: { settings: {}, stats: {} },
    WALK_EXTRA: {}, WALK_ACTS: {}, WALK_DEV_NAMES: {}, walkQuiet: () => false };
  vm.createContext(ctx); vm.runInContext(Z + ';Object.assign(this,{czKindOfHsl,czHsl,czParseCol,czHold,CZ_CFG,CZ_ACTS,CZ_DO,CZ_NAMES,czE});', ctx); return ctx;
}

test('Farben steuern das Verhalten: rot = Feuer, blau = Wasser, grÃ¼n = Ranken, gelb = Blitz, lila = Magie, grau = neutral', () => {
  const c = loadZ(), k = (r, g, b) => c.czKindOfHsl(c.czHsl({ r, g, b }));
  assert.equal(k(230, 40, 40), 'feuer'); assert.equal(k(255, 140, 0), 'feuer'); assert.equal(k(240, 220, 40), 'blitz');
  assert.equal(k(60, 190, 80), 'ranke'); assert.equal(k(60, 140, 255), 'wasser'); assert.equal(k(160, 90, 255), 'magie');
  assert.equal(k(128, 128, 128), 'neutral'); assert.equal(k(255, 255, 255), 'neutral');
  assert.equal(JSON.stringify(c.czParseCol('rgba(10, 20, 30, 0.5)')), JSON.stringify({ r: 10, g: 20, b: 30, a: .5 })); assert.equal(c.czParseCol('transparent'), null);
});

test('Jede Aktion hat start/step und einen Namen; Kleinfassung und DEV-Kacheln sind angemeldet', () => {
  const c = loadZ();
  c.CZ_ACTS.forEach(id => { assert.equal(typeof c.CZ_DO[id].start, 'function', id); assert.equal(typeof c.CZ_DO[id].step, 'function', id); assert.ok(c.CZ_DO[id].dur > 0, id); assert.ok(c.CZ_NAMES[id], id); assert.ok(c.WALK_EXTRA['cz_' + id] && c.WALK_DEV_NAMES['cz_' + id], 'DEV ' + id); });
  assert.ok(c.WALK_ACTS.chaosmini.w > 0, 'Mini-Chaos darf zufÃ¤llig laufen'); assert.equal(c.WALK_ACTS.chaos.w, 0, 'groÃŸes Chaos nur nach Leerlauf / DEV');
  assert.equal(c.czHold(), false, 'ohne Chaos: Ansicht darf neu zeichnen');
  assert.ok(c.CZ_CFG.idleMs >= 20000, 'nicht zu frÃ¼h'); assert.ok(c.CZ_CFG.maxEls >= 40, 'mehr Elemente gleichzeitig zerstÃ¶rbar');
  ['messer', 'bombe', 'energie', 'feuer', 'wasser', 'farbe'].forEach(id => assert.ok(c.CZ_ACTS.includes(id), id));
});

test('Sicher: nur Optik, alles wird zurÃ¼ckgesetzt, nie verschachtelt, Tippen rÃ¤umt auf', () => {
  assert.match(Z, /orig: \{ transform: st\.transform, transition: st\.transition, filter: st\.filter, clipPath: st\.clipPath/, 'Original-Stil gemerkt');
  assert.match(Z, /function czRecReset\(r\) \{[^\n]*el\.style\[k\] = o\[k\] \|\| ''/, 'genau zurÃ¼ckgesetzt');
  assert.match(Z, /for \(const k of C\.recs\.keys\(\)\) if \(k\.contains\(el\) \|\| \(el\.contains\(k\) && !czLayerDone\(C, el\)\)\) return null;/, 'nie verschachtelt (v3.276: auÃŸer die vordere Ebene ist fertig)');
  assert.match(Z, /b\.addEventListener\('pointerdown', tap\)/); assert.match(Z, /czRestore\('user'\)/);
  assert.match(Z, /pfxReduced\(\)\s*;\s*if\s*\([^)]*\.\s*(all|destruction)/, 'nicht bei "Bewegung reduzieren" (granular)');
  assert.match(Z, /S\.settings\.chaos === false/, 'abschaltbar');
  assert.match(A, /if \(typeof czAbort === 'function'\) czAbort\(\);   \/\/ v3\.242: alles Zerstörte sofort wieder heil/, 'Heimkehr räumt sofort auf');
  assert.match(A, /!\(typeof _cz !== 'undefined' && _cz\); \}/, 'kein Hochnehmen wÃ¤hrend des Chaos');
  assert.match(R('js/90-loop-boot.js'), /czHold/, 'Ansicht wird wÃ¤hrenddessen nicht neu gebaut');
  assert.match(CSS, /#czblock\{position:fixed;inset:0;z-index:45/); assert.match(CSS, /body\.czon\{overflow:hidden/);
  assert.match(R('js/84-view-settings.js'), /tog\('chaos', s\.chaos !== false, 'Zerstörung draußen'/);
});

test('Bildschirm aus: keine TÃ¶ne, keine Vibration', () => {
  let hidden = false, buzz = 0; const nav = { vibrate: () => { buzz++; return true; } };
  const ctx = { document: { get hidden() { return hidden; }, get visibilityState() { return hidden ? 'hidden' : 'visible'; }, addEventListener() {} }, window: { addEventListener() {} }, navigator: nav, Navigator: { prototype: {} }, logErr() {}, Object };
  vm.createContext(ctx); vm.runInContext(B, ctx);
  assert.equal(nav.vibrate(20), true); assert.equal(buzz, 1);
  hidden = true; assert.equal(nav.vibrate(20), false, 'verborgen: keine Vibration'); assert.equal(buzz, 1);
  assert.equal(vm.runInContext('screenOffVibGuard(navigator)', ctx), false, 'nur einmal einhÃ¤ngen');
  assert.match(R('js/31-audio.js'), /if \(typeof appHidden === 'function' && appHidden\(\)\) return;/, 'sfx still');
  assert.match(R('js/31-audio.js'), /AC\.state === 'suspended' && !\(typeof appHidden === 'function' && appHidden\(\)\)\) AC\.resume\(\)/, 'kein Aufwecken des Audio');
  assert.match(R('js/64-help-permissions-sounds.js'), /if \(document\.hidden\) return false; return force \|\|/, 'auch psnd mit force');
});

test('Ei-Rundung: Figur steht auf der echten Oberkante, Glanz flackert nicht mehr', () => {
  const ctx = { Math, logErr() {} }; vm.createContext(ctx);
  const f = A.slice(A.indexOf('function walkArcOf'), A.indexOf('function walkBoing')); vm.runInContext(f, ctx);
  const q = { y: 100, arc: { cx: 200, rx: 180, ry: 240, lim: .45 } };
  assert.equal(ctx.walkSY(q, 200), 100, 'oben in der Mitte'); assert.ok(ctx.walkSY(q, 280) > 100 + 20 && ctx.walkSY(q, 280) < 100 + 30, 'seitlich tiefer');
  assert.equal(ctx.walkSY({ y: 50 }, 10), 50, 'gerade FlÃ¤che bleibt gerade');
  const ra = R('js/67-reiter-anim.js'); assert.doesNotMatch(ra, /classList\.toggle\('shiny'/, 'kein Dauer-Glanz'); assert.doesNotMatch(CSS, /\.device\.shiny:after/);
  assert.match(CSS, /\.device \.raglint\{position:absolute;inset:0;border-radius:inherit;overflow:hidden/, 'an die GehÃ¤useform geschnitten');
});

test('Spielzeug drauÃŸen: eigene Leinwand, scrollt im Dokument mit, wird beim Fangen echt', () => {
  const T = R('js/65-welt-spielzeug.js'), X = R('js/65-welt-extras.js');
  assert.match(T, /cv\.style\.position = onDoc \? 'absolute' : 'fixed'/); assert.match(T, /function otRealDraw\(c, id, x, y, r, rot/); assert.match(T, /function otImpulse\(x, y, r, power/);
  assert.match(X, /otRealDraw\(c, Z\.id, 0, 0, s \* \.42/, 'beim Fangen: echt');
  assert.match(A, /function walkCvAnchor\(cv, doc\)/); assert.match(A, /walkCvAnchor\(o\.cv, walkDocAnchor\(o\)\)/, 'Figur scrollt flÃ¼ssig mit');
});


