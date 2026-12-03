#!/usr/bin/env node
/*
 * PXY-Spiele bauen (v3.299) – erzeugt aus tools/games/<spiel>/ die fertigen Dateien in src/games/<spiel>/.
 *
 *   cd tools/games && npm install && npm run build      alle Spiele + gemeinsame Bibliotheken
 *   node build.mjs pixel-racing                         nur ein Spiel
 *   node build.mjs --dev                                ohne Minify (lesbar, für die Fehlersuche)
 *
 * Aufbau (siehe tools/games/README.md):
 *   tools/games/<id>/game.json     Steckbrief: id, name, libs (z. B. ["three"]), entry (Standard src/pxy-main.ts)
 *   tools/games/<id>/src/…         Quellcode (TypeScript); der Einstieg ruft pxyRegisterGame(id, {...}) auf
 *   tools/games/<id>/assets/…      Modelle/Bilder – werden 1:1 nach src/games/<id>/assets/ kopiert
 *   tools/games/libs/<lib>.js      gemeinsame Bibliothek (einmal geladen, von allen Spielen genutzt) → src/games/lib/<lib>.js
 *
 * Spiele bündeln „three“ NICHT selbst: der Import zeigt auf window.PXY_LIB.three (aus src/games/lib/three.js).
 * Die fertigen Dateien werden eingecheckt (wie src/vendor/sstext3d.min.js) – der GitHub-Bau braucht kein npm für die Spiele.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '..', '..', 'src', 'games');
const esbuild = require(process.env.PXY_ESBUILD || 'esbuild');
const dev = process.argv.includes('--dev');
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));

const LIBS = { three: 'three' };   // Bibliotheks-Name → npm-Paket
/* Import „three“ in einem Spiel → globale Bibliothek (Addons aus three/addons/… werden ins Spiel gebündelt und nutzen ebenfalls die globale) */
const globalLibs = {
  name: 'pxy-global-libs',
  setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'pxy-lib' }));
    b.onLoad({ filter: /.*/, namespace: 'pxy-lib' }, a => ({ contents: `module.exports = window.PXY_LIB && window.PXY_LIB[${JSON.stringify(a.path)}];`, loader: 'js' }));
  }
};
const copyDir = (from, to) => {
  if (!fs.existsSync(from)) return 0; let n = 0; fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) { const a = path.join(from, f), b2 = path.join(to, f); if (fs.statSync(a).isDirectory()) n += copyDir(a, b2); else { fs.copyFileSync(a, b2); n++; } }
  return n;
};
const kb = f => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';

async function buildLib(lib) {
  const out = path.join(OUT, 'lib', lib + '.js');
  await esbuild.build({ entryPoints: [path.join(HERE, 'libs', lib + '.js')], bundle: true, format: 'iife', minify: !dev, target: 'es2020', outfile: out, legalComments: 'eof', logLevel: 'warning' });
  console.log('  lib', lib.padEnd(14), kb(out));
}
async function buildGame(id) {
  const dir = path.join(HERE, id), meta = JSON.parse(fs.readFileSync(path.join(dir, 'game.json'), 'utf8'));
  if (meta.id !== id) throw new Error(`game.json: id „${meta.id}“ passt nicht zum Ordner „${id}“`);
  const outDir = path.join(OUT, id), out = path.join(outDir, 'game.js');
  fs.rmSync(outDir, { recursive: true, force: true });
  await esbuild.build({
    entryPoints: [path.join(dir, meta.entry || 'src/pxy-main.ts')], bundle: true, format: 'iife', minify: !dev, target: 'es2020', outfile: out,
    plugins: [globalLibs], legalComments: 'eof', logLevel: 'warning', define: { 'import.meta.env.DEV': 'false' },
    banner: { js: `/* PXY-Spiel „${meta.name}“ (${id}) – gebaut aus tools/games/${id} mit tools/games/build.mjs. Nicht von Hand ändern. */` }
  });
  const n = copyDir(path.join(dir, 'assets'), path.join(outDir, 'assets'));
  console.log('  game', id.padEnd(13), kb(out), n ? `+ ${n} Assets` : '');
}

fs.mkdirSync(OUT, { recursive: true });
const games = fs.readdirSync(HERE).filter(d => fs.existsSync(path.join(HERE, d, 'game.json')) && (!only.length || only.includes(d)));
const libs = new Set(); games.forEach(g => (JSON.parse(fs.readFileSync(path.join(HERE, g, 'game.json'), 'utf8')).libs || []).forEach(l => libs.add(l)));
console.log('PXY-Spiele bauen' + (dev ? ' (dev)' : ''));
for (const l of libs) { if (!LIBS[l]) throw new Error('Unbekannte Bibliothek: ' + l); await buildLib(l); }
for (const g of games) await buildGame(g);
fs.copyFileSync(path.join(HERE, 'THIRD-PARTY.md'), path.join(OUT, 'THIRD-PARTY.md'));
console.log('✔ fertig →', path.relative(process.cwd(), OUT));
