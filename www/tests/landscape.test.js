// Landscape-Tests (v3.282): Prüft Querformat-Regeln, Portrait unverändert, keine festen Breiten >480px
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const r = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const cssFiles = [
  'src/css/10-base.css',
  'src/css/20-readable-layout.css',
  'src/css/30-v2-components.css',
  'src/css/40-game-world.css',
  'src/css/50-v3-additions.css',
  'src/css/57-polaroid.css',
  'src/css/58-arena-kampf.css',
  'src/css/65-welt-ausflug.css',
  'src/css/67-bildschirmschoner.css',
  'src/css/67-geraet.css',
  'src/css/76-querformat.css',
  'src/css/95-dev-pult.css',
];

function allCss() {
  return cssFiles.map(f => r(f)).join('\n');
}

test('Querformat: --dev-w Variable wird in 76-querformat.css definiert (ersetzt min(372px,94vw) in base.css)', () => {
  const qf = r('src/css/76-querformat.css');
  // --dev-w für Portrait, --dev-w-landscape für Querformat
  assert.ok(qf.includes('--dev-w'), 'CSS Variable --dev-w sollte in 76-querformat.css definiert sein');
  assert.ok(qf.includes('--dev-w-landscape'), 'CSS Variable --dev-w-landscape sollte definiert sein');
  // In base.css sollten keine min(372px,94vw) mehr sein
  const base = r('src/css/10-base.css');
  assert.ok(!base.includes('min(372px,94vw)'), 'base.css: min(372px,94vw) sollte durch var(--dev-w) ersetzt sein');
  const v2c = r('src/css/30-v2-components.css');
  assert.ok(!v2c.includes('min(372px,94vw)'), '30-v2-components.css: min(372px,94vw) sollte durch var(--dev-w) ersetzt sein');
});

test('Querformat: dvh statt vh in 76-querformat.css (Safe-Area-aware)', () => {
  const qf = r('src/css/76-querformat.css');
  // dvh wird mit env(safe-area-inset-*) verwendet
  assert.ok(qf.includes('100dvh'), '100dvh für Screensaver/Modals fehlt');
  assert.ok(qf.includes('90dvh'), '90dvh für Polaroid/Modals fehlt');
  assert.ok(qf.includes('80dvh'), '80dvh für Retro-PC fehlt');
  assert.ok(qf.includes('env(safe-area-inset'), 'Safe-Area-Insets sollten verwendet werden');
});

test('Querformat: 76-querformat.css existiert und enthält Media Queries für landscape', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('@media (orientation:landscape)'), 'Landscape Media Query fehlt');
  assert.ok(qf.includes('max-height:500px'), 'max-height:500px Query fehlt');
  assert.ok(qf.includes('[data-orient="portrait"]'), 'Portrait-Override Selector fehlt');
});

test('Querformat: Keine festen Breiten > 480px in CSS (außer max-width/min-width/Container)', () => {
  const css = allCss();
  // Suche nach width: 500px+ aber ignoriere max-width, min-width, calc, @media Queries
  const lines = css.split('\n');
  const suspicious = [];
  lines.forEach((line, i) => {
    const m = line.match(/width:\s*([5-9]\d{2}|[1-9]\d{3,})px/);
    if (m && !line.includes('max-width') && !line.includes('min-width') && !line.includes('calc(') && !line.includes('@media')) {
      suspicious.push(`${i+1}: ${line.trim()}`);
    }
  });
  assert.equal(suspicious.length, 0, `Verdächtige feste Breiten >480px gefunden:\n${suspicious.join('\n')}`);
});

test('Querformat: .device / .brand / .console / .dbtns / .dpad / nav / .top haben Querformat-Regeln', () => {
  const qf = r('src/css/76-querformat.css');
  const selectors = ['.device', '.brand', '.console', '.dbtns', '.dbtn', '.dpad', 'nav', '.top', '.grill', '.lcdbox', '.bezel'];
  selectors.forEach(sel => {
    assert.ok(qf.includes(sel), `Selector ${sel} fehlt in 76-querformat.css`);
  });
});

test('Querformat: Arena/Boss-Canvas (.arenacv, #arena) haben CSS-Skalierung mit aspect-ratio 320/256', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('aspect-ratio: 320 / 256'), 'aspect-ratio 320/256 fehlt für Arena-Canvas');
  assert.ok(qf.includes('image-rendering: pixelated'), 'image-rendering: pixelated fehlt');
});

test('Querformat: Polaroid (.polaroid-canvas, #polcv) verwendet 90dvh/90dvw', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('.polaroid-canvas') || qf.includes('#polcv'), 'Polaroid-Regeln fehlen in 76-querformat.css');
  assert.ok(qf.includes('90dvh') && qf.includes('90dvw'), '90dvh/90dvw für Polaroid fehlt');
});

test('Querformat: Dev-Pult (.devprev .dpscale) nutzt --dev-w-landscape', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('.devprev .dpscale'), 'Dev-Pult Vorschau Regeln fehlen');
  assert.ok(qf.includes('--dev-w-landscape'), '--dev-w-landscape für Dev-Pult fehlt');
});

test('Querformat: Screensaver (#pxSaver3DCanvas) auf 100dvw/100dvh', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('#pxSaver3DCanvas'), 'Screensaver Canvas Regeln fehlen');
  assert.ok(qf.includes('100dvw') && qf.includes('100dvh'), '100dvw/100dvh für Screensaver fehlt');
});

test('Portrait-Modus: data-orient="portrait" deaktiviert Querformat-Regeln', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('html[data-orient="portrait"]'), 'Portrait-Override fehlt');
  // Prüfe dass wichtige Komponenten im Portrait-Override gelistet sind (exakt wie in CSS)
  const overrides = ['.device', '.device.console', '.brand', '.dbtns', '.dbtn', '.dpad', '.grill', 'nav', '#mod .sheet', '.arenacv', '#arena', '#akcv', '#pxSaver3DCanvas'];
  overrides.forEach(sel => {
    // Escape dots for includes check
    const checkSel = sel.replace(/\./g, '');
    assert.ok(qf.includes(`html[data-orient="portrait"] ${sel}`), `Portrait-Override für ${sel} fehlt`);
  });
});

test('Portrait-Modus: Haupt-CSS (10-base.css) unverändert für Portrait', () => {
  const base = r('src/css/10-base.css');
  // Keine landscape-spezifischen Media Queries im base.css
  assert.ok(!base.includes('@media (orientation:landscape)'), 'base.css sollte keine Landscape-Queries enthalten');
  // .brand, .device etc. haben ihre normalen Portrait-Regeln
  assert.ok(base.includes('.brand'), '.brand Regeln fehlen in base.css');
  assert.ok(base.includes('.device'), '.device Regeln fehlen in base.css');
  assert.ok(base.includes('.console'), '.console Regeln fehlen in base.css');
});

test('JS: 02-resize-handler.js existiert und exportiert pyResize', () => {
  const js = r('src/js/02-resize-handler.js');
  assert.ok(js.includes('initResizeHandler'), 'initResizeHandler fehlt');
  assert.ok(js.includes('pyResize'), 'pyResize Export fehlt');
  assert.ok(js.includes('--dev-w'), '--dev-w Update fehlt');
  assert.ok(js.includes('walkScan') || js.includes('_wk'), 'Walk-Ausflug Recalc fehlt');
  assert.ok(js.includes('akSize') || js.includes('arena'), 'Arena Recalc fehlt');
  assert.ok(js.includes('PSKY') || js.includes('petsky'), 'Screensaver Recalc fehlt');
  assert.ok(js.includes('orientationchange'), 'orientationchange Listener fehlt');
  assert.ok(js.includes('visualViewport'), 'visualViewport Listener fehlt');
});

test('JS: 45-arena-kampf.js nutzt feste 320×256 interne Auflösung', () => {
  const js = r('src/js/45-arena-kampf.js');
  assert.ok(js.includes('320') && js.includes('256'), 'Feste 320×256 Auflösung nicht gefunden');
  assert.ok(js.includes('IW') && js.includes('IH'), 'IW/IH Variablen für interne Auflösung fehlen');
  assert.ok(js.includes('cssScale') || js.includes('CSS-Transform') || js.includes('transform'), 'CSS-Skalierung fehlt');
});

test('JS: 65-welt-ausflug.js reagiert auf Resize via walkScan', () => {
  const js = r('src/js/65-welt-ausflug.js');
  assert.ok(js.includes('walkScan'), 'walkScan Funktion fehlt');
  assert.ok(js.includes('scanT'), 'scanT Throttle-Variable fehlt');
});

test('Tablet/Foldable: Regeln für ≥600px Breite vorhanden', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('min-width:600px') || qf.includes('min-width: 600px') || qf.includes('(min-width: 600px)'), 'Tablet/Foldable Regeln (≥600px) fehlen');
});

test('Sehr schmale Handys: Regeln für ≤360px Höhe im Querformat vorhanden', () => {
  const qf = r('src/css/76-querformat.css');
  assert.ok(qf.includes('max-height:360px') || qf.includes('max-height: 360px') || qf.includes('(max-height:360px)'), 'Sehr schmale Handy-Regeln (≤360px Höhe) fehlen');
});