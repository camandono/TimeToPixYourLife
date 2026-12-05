'use strict';
/* v3.296 PXY-Konsole – ohne jsdom: Rechenbausteine (Kreuz, Nub, Neigung, Reflex, Maßstab), Eingabe-Modell, Spiele-Schnittstelle, Verdrahtung. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const SRC = R('js/67-pxy-konsole.js');

function load(settings, opt = {}) {
  const errs = [];
  const ctx = {
    S: { settings: settings || {} }, logErr: (w, e) => errs.push([w, e]), track() {}, tone() {}, sfxGain: null, audio: () => false,
    navigator: {}, requestAnimationFrame: () => 1, cancelAnimationFrame() {}, setTimeout, Math, console,
    pfxReduced: () => !!opt.reduced,
    document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], hidden: false, body: { classList: { add() {}, remove() {} } } }
  };
  vm.createContext(ctx);
  vm.runInContext(SRC + ';this.api = { PXY_CFG, PXY_KEYS, PXY_PAD, PXY_KBD, PXY_GAMES, _pxy, pxyUnlocked, pxyGlareOn, pxyDpadDir, pxyNubAxis, pxyTiltMap, pxyLowPass, pxyGlareCss, pxyScale, pxyScaleFull, pxyPadClamp, pxyPadScale, pxyPadOpacity, pxyKey, pxyDown, pxyAxis, pxyOnInput, pxyReleaseAll, pxyRegisterGame, pxyRun, pxyStopGame };', ctx);
  ctx.errs = errs; return ctx;
}

test('Display: festes 480 × 272 (30:17), Pixel-Ebene genau die Hälfte', () => {
  const { PXY_CFG: C } = load().api;
  assert.equal(C.lcdW, 480); assert.equal(C.lcdH, 272); assert.equal(C.gameW * 2, C.lcdW); assert.equal(C.gameH * 2, C.lcdH);
  assert.equal(C.lcdW / C.lcdH, 30 / 17);
  assert.doesNotMatch(SRC, /pxycv[^\n]*width = (innerWidth|screen)/, 'Zeichenfläche nie aus der Bildschirmgröße');
});

test('Steuerkreuz: vier Richtungen, Diagonalen nur im 45°-Fenster, Mitte = nichts', () => {
  const { pxyDpadDir: d } = load().api;
  assert.deepEqual([...d(0, -30)], ['up']); assert.deepEqual([...d(0, 30)], ['down']); assert.deepEqual([...d(-30, 0)], ['left']); assert.deepEqual([...d(30, 0)], ['right']);
  assert.deepEqual([...d(30, 30)].sort(), ['down', 'right']); assert.deepEqual([...d(-30, -30)].sort(), ['left', 'up']);
  assert.deepEqual([...d(30, 8)], ['right'], 'knapp neben waagerecht bleibt eine Richtung');
  assert.deepEqual([...d(2, 2)], []);
});

test('Analog-Nub: Totzone, Begrenzung auf den Kreis, Richtung bleibt', () => {
  const { pxyNubAxis: n, PXY_CFG: C } = load().api;
  assert.deepEqual({ ...n(1, 1) }, { x: 0, y: 0 });
  const full = n(C.nubR * 3, 0); assert.equal(full.x, 1); assert.equal(full.y, 0);
  const diag = n(C.nubR * 2, C.nubR * 2); assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < .01);
  const half = n(0, -C.nubR * .6); assert.ok(half.y < 0 && half.y > -1 && half.x === 0);
});

test('Neigung: Umrechnung je Bildschirm-Drehung und bei gedrehtem Gehäuse', () => {
  const { pxyTiltMap: t } = load().api;
  assert.deepEqual({ ...t(10, 5, 0) }, { x: 5, y: 10 });
  assert.deepEqual({ ...t(10, 5, 90) }, { x: 10, y: -5 });
  assert.deepEqual({ ...t(10, 5, 180) }, { x: -5, y: -10 });
  assert.deepEqual({ ...t(10, 5, -90) }, { x: -10, y: 5 });
  assert.deepEqual({ ...t(10, 5, 0, true) }, { x: 10, y: -5 });
});

test('Glas-Reflex: dezent (höchstens glareMax), Ruhe = schwach, Ausschlag begrenzt, Glättung nähert sich an', () => {
  const { pxyGlareCss: g, pxyLowPass: lp, PXY_CFG: C } = load().api;
  assert.equal(g(0, 0).op, C.glareMin); assert.equal(g(0, 0).tx, 0);
  assert.ok(g(5, 5).op <= C.glareMax + 1e-9); assert.equal(g(5, 0).tx, C.shiftX);
  assert.ok(C.glareMax <= .2, 'nicht auffällig');
  let v = 0; for (let i = 0; i < 40; i++) v = lp(v, 1); assert.ok(v > .99); assert.ok(lp(0, 1) < .2, 'kein Sprung');
});

test('Schalter: Reflex Standard an (`!== false`), aus per Einstellung oder „Animationen entfernen“', () => {
  assert.equal(load().api.pxyGlareOn(), true);
  assert.equal(load({ pxyGlare: false }).api.pxyGlareOn(), false);
  assert.equal(load({}, { reduced: true }).api.pxyGlareOn(), false);
  assert.equal(load().api.pxyUnlocked(), false, 'v3.323: ohne Story-Tabelle gesperrt – Freischaltung über storyUnlocked(\'pxy\'), siehe saga.test.js');
});

test('Maßstab: Gehäuse passt hinein, Display bekommt ganze Gerätepixel je Pixel-Ebenen-Pixel', () => {
  const { pxyScale: s, PXY_CFG: C } = load().api;
  for (const [w, h, dpr] of [[915, 412, 2.625], [800, 360, 3], [1280, 800, 2], [568, 320, 2]]) {
    const r = s(w, h, dpr); assert.ok(C.baseW * r.k <= w + .5 && C.baseH * r.k <= h + .5, `${w}x${h}`);
    if (r.n) { const dev = C.lcdCss * r.k * dpr; assert.ok(Math.abs(dev / C.gameW - r.n) < .02, `${w}x${h}: ${dev}`); }
  }
});

test('Eingabe-Modell: Drücken/Loslassen, Zuhörer, Achse aus dem Kreuz, alles loslassen', () => {
  const c = load(), a = c.api, log = [];
  const off = a.pxyOnInput((k, d, src) => log.push(k + (d ? '+' : '-') + src));
  a.pxyKey('cross', true); a.pxyKey('cross', true); assert.equal(a.pxyDown('cross'), true);
  a.pxyKey('cross', false); assert.equal(a.pxyDown('cross'), false);
  assert.deepEqual(log, ['cross+touch', 'cross-touch'], 'doppeltes Drücken zählt einmal');
  a.pxyKey('right', true); a.pxyKey('up', true); assert.deepEqual({ ...a.pxyAxis() }, { x: 1, y: -1 });
  a._pxy.ax = .5; assert.equal(a.pxyAxis().x, .5, 'Nub hat Vorrang vor dem Kreuz');
  a.pxyReleaseAll(); assert.equal(a.pxyDown('right'), false); assert.deepEqual({ ...a.pxyAxis() }, { x: 0, y: 0 });
  off(); a.pxyKey('square', true); assert.ok(!log.some(x => x.startsWith('square')));
  a.pxyKey('gibtsnicht', true); assert.equal(a.pxyDown('gibtsnicht'), false);
  assert.equal(c.errs.length, 0);
});

test('Belegung: alle Tasten beschrieben, Gamepad und Tastatur zeigen nur auf echte Tasten', () => {
  const { PXY_KEYS, PXY_PAD, PXY_KBD } = load().api;
  for (const k of ['up', 'down', 'left', 'right', 'cross', 'circle', 'square', 'triangle', 'l', 'r', 'select', 'start', 'home']) assert.ok(PXY_KEYS[k] && PXY_KEYS[k][1], k);
  Object.values(PXY_PAD).concat(Object.values(PXY_KBD)).forEach(k => assert.ok(PXY_KEYS[k], k));
  assert.equal(PXY_KBD.Escape, 'home');
});

test('Spiele: anmelden, starten, Tasten weiterreichen, stoppen', () => {
  const c = load(), a = c.api, seen = [];
  assert.equal(a.pxyRegisterGame('x', {}), false, 'ohne frame kein Spiel');
  assert.equal(a.pxyRegisterGame('kart', { start: () => seen.push('start'), frame() {}, key: (k, d) => seen.push(k + d), stop: () => seen.push('stop') }), true);
  assert.equal(a.pxyRun('kart'), false, 'nur bei offener PXY');
  const fakeEl = { classList: { contains: () => false, toggle() {}, remove() {}, add() {} }, querySelectorAll: () => [] };   // wie ein echtes Element, nur ohne DOM
  c.document.getElementById = id => (id === 'pxy' ? fakeEl : null);
  assert.equal(a.pxyRun('kart'), true); a.pxyKey('cross', true); a.pxyStopGame();
  assert.deepEqual(seen, ['start', 'crosstrue', 'stop']);
});

test('Name: „PSP“ ist geschützt – kommt in Code, Stil und Oberflächen-Texten der Konsole nicht vor', () => {
  for (const f of ['js/67-pxy-konsole.js', 'css/67-pxy-konsole.css', 'js/43-view-pet.js', 'js/84-view-settings.js', 'js/95-dev-pixel-menu.js', 'js/11-data-sprites.js']) assert.doesNotMatch(R(f), /\bPSP\b|\bpsp[A-Z_]|#psp\b|'psp'/, f);
});

test('Verdrahtung: Knopf neben dem Schoner, Vollbild verdeckt, Zurück schließt, Einstellung, kein DEV-Farbschema mehr', () => {
  const pet = R('js/43-view-pet.js');
  assert.match(pet, /L\.push\(\['saver', 'Schoner'[^;]*\]\); if \(typeof portalOn === 'function' && portalOn\(\)\) L\.push\(\['portal'[^;]*\]\); if \(typeof pxyUnlocked === 'function' && pxyUnlocked\(\)\) L\.push\(\['pxy', 'PXY', 'pxy'/);   // v3.345 (Andi): Schoner, Port, PXY; Knopf heißt immer „PXY“
  assert.match(pet, /case 'pxy': return typeof pxyModeOn === 'function' && !pxyModeOn\(\) \? pxyModeSet\(true\) : pxyOpen\(\);/);
  assert.match(R('js/11-data-sprites.js'), /\npxy:\["/);
  assert.match(R('js/39-vorrang.js'), /function screenCovered\(\) \{[^\n]*pxyopen/);
  assert.match(R('js/74-patches-v3.33-v3.50.js'), /if \(document\.getElementById\('pxy'\) && typeof pxyClose === 'function'\) \{ pxyClose\(\); return; \}/);
  const st = R('js/84-view-settings.js'); assert.match(st, /tog\('pxyGlare', s\.pxyGlare !== false/); assert.match(st, /k === 'pxyGlare'\) \{ s\.pxyGlare = s\.pxyGlare === false; \}/);
  assert.match(SRC, /document\.body\.classList\.add\('pxyopen'\)/); assert.match(SRC, /classList\.remove\('pxyopen'\)/);
  assert.match(SRC, /window\.removeEventListener\('deviceorientation', pxyOnOrient\)/, 'Sensor wird wieder abgemeldet (Akku)');
  for (const f of ['js/42-render-shell.js', 'js/95-dev-pixel-menu.js', 'css/95-dev-pult.css']) assert.doesNotMatch(R(f), /psp-mode|applyPspMode|devPsp/, f);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'src', 'css', '67-pxy-konsole.css')));
});

test('v3.300 Vollbild: Knopf oben links, Display füllt den Bildschirm ganzzahlig', () => {
  const { pxyScaleFull: f, PXY_CFG: C } = load().api;
  const a = f(1280, 720, 1); assert.ok(a.n >= 1 && Math.abs(a.k * C.lcdCss - a.n * C.gameW) < 0.5);
  assert.ok(a.k * C.lcdCss <= 1280 && a.k * Math.round(C.lcdCss * C.lcdH / C.lcdW) <= 720);
  const b = f(200, 100, 1); assert.equal(b.n, 0); assert.ok(b.k > 0);
  assert.match(R('js/67-pxy-konsole.js'), /class="pxyfs"/);
  assert.match(R('css/67-pxy-konsole.css'), /#pxy\.full \.pxyshell/);
});

test('v3.300 Vollbild-Tasten: nur das Nötigste liegt über dem Display', () => {
  const js = R('js/67-pxy-konsole.js');
  assert.match(js, /class="pxyov"/);
  for (const k of ['up', 'left', 'right', 'down', 'cross', 'square', 'triangle', 'start']) assert.ok(js.includes(`['${k}',`), k);
  assert.match(R('css/67-pxy-konsole.css'), /#pxy\.full \.pxyov\{display:block/);
});

test('v3.300 Schultertasten: Gehäusefarbe, kürzer, innen auf der geraden Oberkante', () => {
  const css = R('css/67-pxy-konsole.css');
  assert.match(css, /#pxy \.pxysh\{[^}]*width:126px/);
  assert.match(css, /#pxy \.pxysh\.l\{left:104px/);
  assert.doesNotMatch(css, /#8d939e/);
});

test('v3.300 Tasten verschieben: Grenzen, Speicherort, Bearbeiten-Modus', () => {
  const { pxyPadClamp: c } = load().api;
  const J = v => JSON.stringify(v);   // Arrays aus dem vm-Kontext haben einen anderen Prototyp → per JSON vergleichen
  assert.equal(J(c(.5, .5)), J([.5, .5])); assert.equal(J(c(-3, 9)), J([.04, .96])); assert.equal(J(c(NaN, 'x')), J([.04, .04]));
  const js = R('js/67-pxy-konsole.js');
  assert.match(js, /data-mv="1"/); assert.match(js, /pxyPadSet\(d\.b\.dataset\.k/); assert.match(js, /classList\.contains\('edit'\)/);
  assert.match(R('css/67-pxy-konsole.css'), /#pxy\.edit \.pxyob\{outline/);
});

test('v3.300 Tasten-Größe und Sichtbarkeit: Grenzen und Bedienfeld', () => {
  const { pxyPadScale: s, pxyPadOpacity: o } = load().api;
  assert.equal(s(1), 1); assert.equal(s(.1), .6); assert.equal(s(9), 1.8); assert.equal(s(NaN), 1);
  assert.equal(o(1), 1); assert.equal(o(.01), .3); assert.equal(o(5), 1);
  const js = R('js/67-pxy-konsole.js');
  assert.match(js, /data-sz/); assert.match(js, /data-op/); assert.match(js, /padOp/);
  assert.match(R('css/67-pxy-konsole.css'), /#pxy\.full\.edit \.pxyedp\{display:flex/);
});
