// Tagebuch v3.222: Schriften, Vorschau, Unterschrift, geheimer Ort, Notizblock – Quelltext-Checks
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const J = fs.readFileSync(path.join(__dirname, '..', 'src/js/50-quest-calendar-diary-stats.js'), 'utf8');
const C = fs.readFileSync(path.join(__dirname, '..', 'src/css/50-v3-additions.css'), 'utf8');
test('Schriftarten: Auswahl, Speichern, Anzeige auf der Seite', () => {
  assert.match(J, /const DIARY_FONTS = \[\['klar', 'Klar'\], \['hand', 'Handschrift'\]/);
  assert.match(J, /data-fo="\$\{id\}"/); assert.match(J, /pp: D\.pp, fo: diaryFO\(D\), st:/); assert.match(J, /dpage dpp-\$\{diaryPP\(e\)\} dfo-\$\{diaryFO\(e\)\}/);
  for (const f of ['klar', 'hand', 'kritzel', 'buch', 'schreib', 'pixel']) assert.match(C, new RegExp(`\\.dfo-${f}\\{--dfo:`));
});
test('Vorschau zeigt die echte Seite', () => {
  assert.match(J, /id="dprev"/); assert.match(J, /diaryCard\(e, true\)/); assert.match(J, /dPrevPeek\(\)/);
});
test('Unterschrift ist auf jedem Papier lesbar', () => {
  assert.match(C, /\.dsign span\{color:#1a1030!important;background:#fffdf5!important/);
});
test('Tagebuch-Fenster hat eigenen Hintergrund, andere Fenster erben ihn nicht', () => {
  assert.match(J, /sh\.classList\.add\('dsheet'(?:, 'dfull')?\)/); assert.match(C, /\.sheet\.dsheet\{background:/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'src/js/40-ui-helpers.js'), 'utf8'), /sheet\.classList\.remove\('rd', 'dsheet'(?:, 'qcm')?(?:, 'dfull')?\)/);
});
test('Notizblock: Reiter, Schnellnotiz mit Entwurf, Bearbeiten, Papierkorb', () => {
  assert.match(J, /\['notes', '🗒 Notizblock'\]/); assert.match(J, /function notesPane\(\)/); assert.match(J, /draftSave\('note:quick'/);
  assert.match(J, /clearTimeout\(to\); const t = qa\.value\.trim\(\)/, 'kein Wiederauftauchen nach Ablegen');
  assert.match(J, /trashPut\('note'/); assert.match(J, /function noteEditor\(id\)/);
});
