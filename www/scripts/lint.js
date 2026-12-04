#!/usr/bin/env node
/*
 * Pixel You – Qualitäts-Check (keine Abhängigkeiten)
 *
 *   node scripts/lint.js           prüft src/js gegen scripts/lint-baseline.json
 *   node scripts/lint.js --update  schreibt die Baseline neu (nur nach bewusstem Aufräumen!)
 *
 * Weil alle Dateien zu EINEM Skript zusammengesetzt werden, gewinnt bei doppelten Funktionsnamen die letzte Definition;
 * die frühere ist toter Code. Der Check erlaubt die bekannten Altlasten (Baseline), schlägt aber bei NEUEN Verstößen an.
 */
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.resolve(__dirname, '..', 'src', 'js'), BASE = path.join(__dirname, 'lint-baseline.json');
const files = fs.readdirSync(SRC).filter(f => f.endsWith('.js')).sort((a, b) => a.localeCompare(b, 'en'));
const problems = [];

// 1) Dateinamen: NN-name.js
files.forEach(f => { if (!/^\d\d-[a-z0-9.\-]+\.js$/i.test(f)) problems.push(`Dateiname „${f}“ passt nicht zu NN-name.js (Ladereihenfolge!)`); });

// 1b) Doku-Pflege: jede JS-Datei muss in der Dateikarte (docs/03-dateien-und-bau.md, Abschnitt 10) stehen – und dort keine nicht mehr existierende
const ARCH = path.resolve(__dirname, '..', 'docs', '03-dateien-und-bau.md');
if (fs.existsSync(ARCH)) {
  const doc = fs.readFileSync(ARCH, 'utf8');
  files.forEach(f => { if (!doc.includes(f.replace(/\.js$/, '')) ) problems.push(`„${f}“ fehlt in der Dateikarte (docs/03-dateien-und-bau.md, Abschnitt 10) – bitte eintragen.`); });
  const mentioned = [...doc.matchAll(/`(\d\d-[a-z0-9.\-]+\.js)`/gi)].map(m => m[1]);
  mentioned.filter(f => !files.includes(f)).forEach(f => problems.push(`docs/03-dateien-und-bau.md nennt „${f}“, die Datei gibt es nicht (mehr) – bitte Dateikarte aktualisieren.`));
}

const defs = {}; let emptyCatch = 0, wrappers = 0;
files.forEach(f => {
  const lines = fs.readFileSync(path.join(SRC, f), 'utf8').split('\n');
  lines.forEach((l, i) => {
    const m = /^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(l);
    if (m) (defs[m[1]] = defs[m[1]] || []).push(`${f}:${i + 1}`);
    if (/catch\s*\(\s*\w*\s*\)\s*\{\s*\}/.test(l) && f !== '01-runtime.js') emptyCatch++;
    if (/window\.[A-Za-z_$][\w$]*\s*=\s*function\s*\(/.test(l)) wrappers++;
  });
});
const dups = Object.keys(defs).filter(k => defs[k].length > 1).sort();
const current = { duplicates: dups, emptyCatch, wrappers };

if (process.argv.includes('--update')) { fs.writeFileSync(BASE, JSON.stringify(current, null, 2) + '\n'); console.log('Baseline geschrieben:', JSON.stringify({ duplicates: dups.length, emptyCatch, wrappers })); process.exit(0); }

const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : { duplicates: [], emptyCatch: 0, wrappers: 0 };
dups.filter(d => !base.duplicates.includes(d)).forEach(d => problems.push(`Funktion „${d}“ ist mehrfach definiert (${defs[d].join(', ')}) – die spätere überschreibt die frühere. Bitte die alte Version ändern statt neu zu definieren.`));
if (emptyCatch > base.emptyCatch) problems.push(`Leere catch-Blöcke: ${emptyCatch} (erlaubt: ${base.emptyCatch}). Bitte logErr('wo', e) verwenden statt Fehler zu verschlucken.`);
if (wrappers > base.wrappers) problems.push(`Neue Funktions-Wrapper „window.x = function“: ${wrappers} (erlaubt: ${base.wrappers}). Für boot gibt es hooks.before/after('boot', fn); sonst die Funktion direkt ändern.`);
const fixed = base.duplicates.filter(d => !dups.includes(d)).length + Math.max(0, base.wrappers - wrappers) + Math.max(0, base.emptyCatch - emptyCatch);

if (problems.length) { console.error('✖ Qualitäts-Check fehlgeschlagen:\n - ' + problems.join('\n - ')); process.exit(1); }
console.log(`✔ Qualitäts-Check ok – ${files.length} Dateien · doppelte Funktionen: ${dups.length} (Altlast) · Wrapper: ${wrappers} · leere catch: ${emptyCatch}` + (fixed ? `\n  ℹ Es wurden Altlasten behoben – mit „node scripts/lint.js --update“ die Baseline verkleinern.` : ''));
