// Entwicklerumgebung (v3.209) – Quelltext-Prüfung ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const r = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('Entwicklermodus nur im Reiter Mehr ein- und ausschaltbar', () => {
  assert.match(r('src/js/42-render-shell.js'), /if \(\+\+logoTaps >= 7\) \{ logoTaps = 0; if \(S\.ui\.tab !== 'more' \|\| IS_RELEASE\) return; devProfileSwitch\(!inDevProfile\(\)\);/);
  assert.match(r('src/js/84-view-settings.js'), /if \(S\.ui\.tab !== 'more'\) return toast/);
  const dm = r('src/js/87-dev-testprofile.js'); assert.doesNotMatch(dm, /a === 'off'\) \{ closeModal\(\); devProfileSwitch\(false\)/, 'kein Ausschalten im Entwickler-Menü');
  assert.match(r('src/js/81-view-more.js'), /data-devoff="1"/); assert.match(r('src/js/43-view-pet.js'), /on\('\[data-devoff\]'/);
});
test('Release-Bau (v3.255): kein Entwicklermodus, kein Testprofil, Zeitreise nur im Testprofil', () => {
  assert.match(r('src/js/00-core-utils.js'), /const IS_RELEASE = typeof PX_RELEASE !== 'undefined' && PX_RELEASE === true;/);
  assert.match(r('src/js/00-core-utils.js'), /if \(!IS_RELEASE && localStorage\.getItem\('pixelyou_prof'\) === 'dev'\) DEV_OFF = /, 'Zeitreise nur im Testprofil');
  assert.match(r('src/js/30-state.js'), /!IS_RELEASE && localStorage\.getItem\('pixelyou_prof'\) === 'dev' \? DEVKEY : MAINKEY/);
  assert.match(r('src/js/84-view-settings.js'), /\$\('#ver'\)\.onclick = \(\) => \{ if \(IS_RELEASE\) return;/);
  assert.match(r('src/js/73-patches-v3.24-v3.38.js'), /if \(on && IS_RELEASE\) return;/);
  assert.match(r('src/js/73-patches-v3.24-v3.38.js'), /if \(DEV_OFF\) \{ DEV_OFF = 0; window\.Date = _RealDate; \}/, 'Verlassen des Testprofils beendet die Zeitreise');
  const b = r('scripts/build.js'); assert.match(b, /--release/); assert.match(b, /var PX_RELEASE = /);
  assert.match(r('src/index.template.html'), /\{\{FLAGS\}\}<script>/, 'Schalter vor dem App-Skript (use strict bleibt erste Anweisung)');
});
test('sechs Testkonten mit unterschiedlichen Datenständen', () => {
  const s = r('src/js/87-dev-testprofile.js');
  ['neu', 'start', 'leer', 'voll', 'krise', 'profi'].forEach(id => assert.match(s, new RegExp(`id: '${id}'`), id));
  assert.match(s, /if \(!inDevProfile\(\)\) return toast\('Nur im Testprofil möglich\.'\)/, 'nur im Testprofil');
});
test('Pult: Reiter System + Reiter-Animationen, durchsichtig nur nach eigenem Start, Stopp-Knopf', () => {
  const s = r('src/js/95-dev-pixel-menu.js');
  assert.match(s, /reiter: '🎬 Reiter', system: '🧰 System'/);
  assert.match(s, /if \(Date\.now\(\) - \(DEV_PULT\.runAt \|\| 0\) > 90000\) return false;/);
  assert.match(s, /if \(fab\.classList\.contains\('busy'\)\) return devPultStopAll\(\);/);
  assert.match(r('src/css/95-dev-pult.css'), /\.devwin\.ghost\{opacity:\.12;pointer-events:none\}/);
});
