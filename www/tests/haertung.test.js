'use strict';
/* Härtung v3.255 – ohne jsdom: Fehlerprotokoll ohne private Inhalte, JSON ohne __proto__, eigene Kategorien bereinigt,
   Release-Schalter im Bau, Manifest ohne Cloud-Sicherung, Datenschutzerklärung vollständig. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const grab = (file, re) => { const m = read(file).match(re); assert.ok(m, 'gefunden: ' + re); return m[0]; };

test('Fehlerprotokoll: Zitate aus Eingaben und Foto-Daten werden entfernt, Bezeichner bleiben', () => {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(grab('src/js/01-runtime.js', /const errScrub = [^\n]+/) + ';this.f = errScrub;', ctx);
  const f = ctx.f;
  assert.equal(f(`Unexpected token 'L', "Liebes Tagebuch, heute"... is not valid JSON`), `Unexpected token 'L', "…"... is not valid JSON`);
  assert.equal(f("Cannot read properties of undefined (reading 'name')"), "Cannot read properties of undefined (reading 'name')");
  assert.equal(f('Bild data:image/jpeg;base64,/9j/4AAQSk kaputt'), 'Bild data:… kaputt');
  assert.equal(f('Quest „Mama anrufen“ fehlt'), 'Quest "…" fehlt');
  assert.ok(!f(`"${'x'.repeat(30)}"`).includes('xxx'), 'lange Zitate ohne Leerzeichen auch');
});

test('Spielstand/Backup lesen: __proto__ wird verworfen (keine Prototype Pollution über Object.assign)', () => {
  const ctx = { JSON, Object }; vm.createContext(ctx);
  vm.runInContext(grab('src/js/30-state.js', /const safeParse = [^\n]+/) + ';this.p = safeParse;', ctx);
  const d = ctx.p('{"coins":5,"__proto__":{"polluted":1},"pet":{"__proto__":{"x":1},"name":"a"}}');
  const t = Object.assign({}, d);
  assert.equal(t.polluted, undefined); assert.equal(({}).polluted, undefined); assert.equal(d.pet.x, undefined); assert.equal(d.coins, 5);
  assert.match(read('src/js/54-backup-widget.js'), /d = safeParse\(txt\)/);
});

test('Eigene Kategorien: Name/Kürzel/Farbe/id werden für HTML bereinigt', () => {
  const ctx = { String, uid: () => 'abcdefg' }; vm.createContext(ctx);
  vm.runInContext(grab('src/js/73-patches-v3.24-v3.38.js', /function catClean\(c\) \{[\s\S]*?\n\}/) + ';this.f = catClean;', ctx);
  const c = ctx.f({ id: 'cc_1"><x', name: '<img src=x onerror=alert(1)>', short: 'a"b', col: 'red;" onclick="x', trait: 'Mut', icon: 'star' });
  assert.ok(!/[<>"']/.test(c.name + c.short + c.trait + c.id)); assert.equal(c.col, '#9b6bff'); assert.equal(c.id, 'cc_1x');
  assert.equal(ctx.f({ id: 'cc_ok', name: 'Lesen', col: '#1fb6f0', trait: 'Wissen' }).col, '#1fb6f0');
  assert.match(read('src/js/40-ui-helpers.js'), /\/\^#\[0-9a-f\]\{3,8\}\$\/i\.test\(String\(col\)\)/, 'Kategorie-Farben nur als Farbwert');
});

test('Bau: --release setzt PX_RELEASE = true, normaler Bau false; Datenschutzerklärung wird mitkopiert', () => {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pxb-'));
  // Bau-Skript gegen eine Kopie laufen lassen, damit www/index.html der Tests unverändert bleibt
  fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true }); fs.mkdirSync(path.join(tmp, 'scripts'));
  fs.copyFileSync(path.join(ROOT, 'scripts', 'build.js'), path.join(tmp, 'scripts', 'build.js'));
  execFileSync(process.execPath, [path.join(tmp, 'scripts', 'build.js'), '--release'], { stdio: 'pipe' });
  const html = fs.readFileSync(path.join(tmp, 'www', 'index.html'), 'utf8');
  assert.ok(html.includes('<script>var PX_RELEASE = true;</script>'));
  assert.ok(html.indexOf('var PX_RELEASE') < html.indexOf('"use strict"'), 'Schalter vor dem App-Skript');
  assert.ok(fs.existsSync(path.join(tmp, 'www', 'privacypolicy.html')));
  execFileSync(process.execPath, [path.join(tmp, 'scripts', 'build.js')], { stdio: 'pipe' });
  assert.ok(fs.readFileSync(path.join(tmp, 'www', 'index.html'), 'utf8').includes('var PX_RELEASE = false;'));
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('Android: keine Cloud-Sicherung, Release-Signierung nur aus Secrets, Datenschutz-Seite bei Health-Connect-Aufruf', () => {
  const m = read('native/patch_manifest.py');
  assert.match(m, /android:allowBackup="false"/); assert.match(m, /fullBackupContent="false"/);
  assert.doesNotMatch(m, /ACCESS_BACKGROUND_LOCATION/);
  const g = read('native/release-signing.gradle'); assert.match(g, /System\.getenv\("PX_KEYSTORE_PASS"\)/); assert.doesNotMatch(g, /storePassword ['"]/);
  const w = read('.github/workflows/release-aab.yml'); assert.match(w, /build\.js --release/); assert.match(w, /bundleRelease/); assert.match(w, /targetSdkVersion = 36/); assert.match(w, /rm -f "\$RUNNER_TEMP\/upload\.jks"/);
  const a = read('native/MainActivity.java'); assert.match(a, /ACTION_SHOW_PERMISSIONS_RATIONALE/); assert.match(a, /privacypolicy\.html/);
  assert.match(read('native/widget/PixelUiPlugin.java'), /FLAG_SECURE/);
});

test('Datenschutzerklärung nennt alles, was die App tut', () => {
  const p = read('src/privacypolicy.html');
  ['Open-Meteo', 'Health Connect', 'Schritte', 'Kamera', 'Firewall', 'Benachrichtigungen', 'Standort', 'Dokumente/PixelYou', 'AES-256-GCM', 'Widget', 'Deinstallieren', 'Biometrie', 'Kontakt'].forEach(w => assert.ok(p.includes(w), w));
  assert.doesNotMatch(p, /werden alle gespeicherten Daten gelöscht/, 'alte falsche Aussage ist weg');
  // nur Netzziele, die in der Erklärung stehen
  const js = fs.readdirSync(path.join(ROOT, 'src', 'js')).map(f => read('src/js/' + f)).join('\n');
  const hosts = [...new Set([...js.matchAll(/fetch\(`?'?"?(https:\/\/[a-z0-9.-]+)/g)].map(m => m[1]))];
  assert.deepEqual(hosts.sort(), ['https://api.open-meteo.com', 'https://geocoding-api.open-meteo.com'], 'neue Netzziele → Datenschutzerklärung anpassen');
});
