#!/usr/bin/env node
/*
 * Pixel You – Build-Skript (keine Abhängigkeiten, nur Node ≥ 18)
 *
 *   node scripts/build.js           baut www/index.html aus src/
 *   node scripts/build.js --check   baut nur im Speicher und prüft die Syntax
 *   node scripts/build.js --release Release-Bau für den Play Store: setzt PX_RELEASE = true (Entwicklermodus,
 *                                   Testprofil und Zeitreise sind dann nicht erreichbar). Ohne Schalter: false.
 *   src/privacypolicy.html wird unverändert nach www/ kopiert (Datenschutzerklärung, auch für den Play Store).
 *
 * Aufbau:
 *   src/index.template.html   Seitengerüst mit {{CSS}}, {{MEDIA}} und {{JS}}
 *   src/css/*.css             Stylesheets (Reihenfolge = Dateiname)
 *   src/js/*.js               Skripte (Reihenfolge = Dateiname, ein gemeinsamer Scope)
 *   src/fonts/*.woff          Schriften – per url(../fonts/NAME) im CSS, werden eingebettet
 *   src/vendor/sstext3d.min.js  fertig gebautes 3D-Schoner-Bündel (aus tools/sstext3d) – wird unausgeführt eingebettet, erst beim ersten Start des Schoners ausgeführt
 *   src/games/**              PXY-Spiele (fertig gebaut aus tools/games/) – werden nach www/games/ kopiert, nicht eingebettet
 *   tools/games/<id>/assets/  Modelle/Bilder der Spiele – direkt nach www/games/<id>/assets/ kopiert
 *   src/media/tv/*.mp4        Videos („Sender“) für die Animation „Fernsehabend“ – jedes wird als Base64 in
 *                             <script class="mediaTv" data-tv="NAME"> eingebettet (NAME = Dateiname ohne .mp4; die App bleibt EINE Datei)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'www', 'index.html');
const checkOnly = process.argv.includes('--check');
const release = process.argv.includes('--release');

const listFiles = (dir, ext) =>
  fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith(ext)).sort((a, b) => a.localeCompare(b, 'en'));
const read = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');

// CSS: Schriften als Base64 einbetten (die App ist eine einzelne, offlinefähige Datei)
const css = listFiles('css', '.css').map(f =>
  read('css', f).replace(/url\(\.\.\/fonts\/([^)]+)\)/g, (_, name) => {
    const b64 = fs.readFileSync(path.join(SRC, 'fonts', name)).toString('base64');
    return 'url(data:font/woff;base64,' + b64 + ')';
  })
).join('');

// JS: alle Dateien hintereinander – wie ein einziges Skript (gemeinsame globale Variablen)
const jsFiles = listFiles('js', '.js');
const js = jsFiles.map(f => read('js', f)).join('');

// Syntax prüfen, bevor etwas geschrieben wird
try { new vm.Script(js, { filename: 'pixelyou-bundle.js' }); }
catch (e) { console.error('✖ Syntaxfehler im zusammengebauten JS:', e.message); process.exit(1); }

// split/join statt replace: im Code kommen $-Zeichen vor, die replace() sonst umdeutet
// Video: als Base64 in ein Nicht-Skript-Element (type=application/octet-stream → wird nicht ausgeführt/geparst), zur Laufzeit per fetch('data:…') zu einem Blob
const TVDIR = path.join(SRC, 'media', 'tv');
const tvFiles = fs.existsSync(TVDIR) ? fs.readdirSync(TVDIR).filter(f => /\.mp4$/i.test(f)).sort() : [];
for (const f of tvFiles) if (!/^[a-z0-9-]+\.mp4$/.test(f)) throw new Error('Video-Dateiname nur aus a–z, 0–9 und - (z. B. katze-spielt.mp4): ' + f);
const media = tvFiles.map(f => '<script type="application/octet-stream" class="mediaTv" data-tv="' + f.replace(/\.mp4$/, '') + '">' + fs.readFileSync(path.join(TVDIR, f)).toString('base64') + '</script>\n').join('');
if (tvFiles.length) console.log('  Fernsehabend: ' + tvFiles.length + ' Video(s) eingebettet – ' + tvFiles.join(', '));
// Bau-Schalter in einem eigenen <script> VOR dem App-Skript (dort steht "use strict" als erste Anweisung und muss es bleiben)
const flags = '<script>var PX_RELEASE = ' + (release ? 'true' : 'false') + ';</script>\n';
// 3D-Bildschirmschoner (Update 2.0): fertiges Bündel aus src/vendor/ als UNAUSGEFÜHRTES Skript einbetten (type=application/octet-stream) –
// die App führt es erst beim ersten Start des Schoners aus (saverLoad in 67-bildschirmschoner.js). Quelle: tools/sstext3d/.
const VENDOR_SS = path.join(SRC, 'vendor', 'sstext3d.min.js');
let vendor = '';
if (fs.existsSync(VENDOR_SS)) {
  const vs = fs.readFileSync(VENDOR_SS, 'utf8');
  if (/<\/script/i.test(vs)) throw new Error('src/vendor/sstext3d.min.js enthält "</script" – würde die HTML-Datei zerstören (tools/sstext3d neu bauen).');
  vendor = '<script type="application/octet-stream" id="vendorSaver3d">' + vs + '</script>\n';
  console.log('  Bildschirmschoner: ' + (vs.length / 1024).toFixed(0) + ' KB (three.js-Bündel) eingebettet');
} else console.warn('  ⚠ src/vendor/sstext3d.min.js fehlt – der Bildschirmschoner startet dann nicht (cd tools/sstext3d && npm install && npm run build).');
const tpl = read('index.template.html');
if (!tpl.includes('{{FLAGS}}')) throw new Error('index.template.html braucht den Platzhalter {{FLAGS}} vor dem App-Skript');
if (!tpl.includes('{{VENDOR}}')) throw new Error('index.template.html braucht den Platzhalter {{VENDOR}} (Bildschirmschoner-Bündel)');
const html = tpl.split('{{FLAGS}}').join(flags).split('{{CSS}}').join(css).split('{{JS}}').join(js).split('{{MEDIA}}').join(media).split('{{VENDOR}}').join(vendor);

if (checkOnly) { console.log('✔ Syntax ok –', jsFiles.length, 'JS-Dateien,', (html.length / 1024).toFixed(0), 'KB'); process.exit(0); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
const PP = path.join(SRC, 'privacypolicy.html');
if (fs.existsSync(PP)) fs.copyFileSync(PP, path.join(path.dirname(OUT), 'privacypolicy.html'));
// v3.299 PXY-Spiele: src/games/ (fertig gebaut aus tools/games/) 1:1 nach www/games/ – lädt die App erst beim Start eines Spiels
const GAMES = path.join(SRC, 'games'), GOUT = path.join(path.dirname(OUT), 'games');
fs.rmSync(GOUT, { recursive: true, force: true });
if (fs.existsSync(GAMES)) {
  let n = 0, bytes = 0; const cp = (a, b) => { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a)) { const x = path.join(a, f), y = path.join(b, f); if (fs.statSync(x).isDirectory()) cp(x, y); else { fs.copyFileSync(x, y); n++; bytes += fs.statSync(x).size; } } };
  cp(GAMES, GOUT);
  // Modelle/Bilder liegen nur EINMAL im Repo: tools/games/<id>/assets/ → www/games/<id>/assets/ (nicht doppelt unter src/games)
  const TG = path.join(__dirname, '..', 'tools', 'games');
  if (fs.existsSync(TG)) for (const id of fs.readdirSync(TG)) { const a = path.join(TG, id, 'assets'); if (fs.existsSync(path.join(TG, id, 'game.json')) && fs.existsSync(a)) cp(a, path.join(GOUT, id, 'assets')); }
  console.log('  PXY-Spiele: ' + n + ' Dateien, ' + (bytes / 1048576).toFixed(1) + ' MB → www/games/');
}
// v3.300 3DPX: Gitter-Daten für 3D-Viewer nach www/daten/ kopieren
const DATEN_SRC = path.join(__dirname, '..', 'pixelmon-briefing', 'pixelmon-briefing', 'daten');
const DATEN_OUT = path.join(path.dirname(OUT), 'daten');
if (fs.existsSync(DATEN_SRC)) {
  fs.rmSync(DATEN_OUT, { recursive: true, force: true });
  const cp2 = (a, b) => { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a)) { const x = path.join(a, f), y = path.join(b, f); if (fs.statSync(x).isDirectory()) cp2(x, y); else fs.copyFileSync(x, y); } };
  cp2(DATEN_SRC, DATEN_OUT);
  console.log('  3DPX Gitter: ' + fs.readdirSync(DATEN_SRC).length + ' Dateien → www/daten/');
}
console.log('✔ www/index.html gebaut –', jsFiles.length, 'JS-Dateien,', (html.length / 1024).toFixed(0), 'KB' + (release ? ' · RELEASE (ohne Entwicklermodus)' : ''));
