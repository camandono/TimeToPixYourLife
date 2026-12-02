#!/usr/bin/env node
/* Baut tools/sstext3d/saver.js (+ three.js, tween.js, Schrift, Texturen) zu EINER Datei: src/vendor/sstext3d.min.js
   Nur nötig, wenn saver.js geändert wird:  cd tools/sstext3d && npm install && npm run build
   Der normale App-Bau (scripts/build.js) braucht das nicht – er liest nur die fertige Datei. */
const esbuild = require('esbuild'), fs = require('fs'), path = require('path');
const out = path.resolve(__dirname, '..', '..', 'src', 'vendor', 'sstext3d.min.js');
fs.mkdirSync(path.dirname(out), { recursive: true });
esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'saver.js')], bundle: true, minify: true, format: 'iife', target: ['chrome90'], legalComments: 'none',
  loader: { '.png': 'dataurl' }, outfile: out, logLevel: 'info',
  banner: { js: '/* PixelYou 3D-Text-Schoner – aus tools/sstext3d gebaut (three.js r144 MIT, tween.js MIT, sstext3d.scr ISC). Nicht von Hand ändern. */' },
});
const s = fs.readFileSync(out, 'utf8');
if (/<\/script/i.test(s)) { console.error('✖ Bundle enthält "</script" – würde das Einbetten in die HTML-Datei zerstören.'); process.exit(1); }
console.log('✔ ' + path.relative(process.cwd(), out) + ' – ' + (s.length / 1024).toFixed(0) + ' KB');
