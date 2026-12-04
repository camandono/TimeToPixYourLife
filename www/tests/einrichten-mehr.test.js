// v3.223: Favoriten/Filter im Einrichten-Fenster, Mehr-Reiter-Kacheln – Quelltext-Checks
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
test('Einrichten: Filter Alle/Favoriten/In Benutzung, Sortierung, Stern je Teil, gespeichert', () => {
  const L = R('js/82-look-editor.js');
  assert.match(L, /LOOK_FILT = \[\['all', 'Alle'\], \['fav', '★ Favoriten'\], \['use', 'In Benutzung'\]\]/);
  assert.match(L, /LOOK_SORT = \[\['shop', 'Wie im Shop'\], \['az', 'A–Z'\], \['rar', 'Seltenheit'\]\]/);
  assert.match(L, /S\.ui\.lookFilt = b\.dataset\.lfilt; save\(\)/); assert.match(L, /S\.ui\.lookSort = ls\.value; save\(\)/);
  assert.match(L, /shopFavToggle\(st\.dataset\.lfav\)/, 'gleiche Favoriten wie im Shop');
  for (const k of ['data-eq', 'data-bg', 'data-dc']) assert.match(L, new RegExp(`${k}="\\$\\{i\\.id\\}"\\$\\{itemTip\\(i\\.id\\)\\}[^>]*>\\$\\{lookStar\\(i\\.id\\)\\}`), k);
});
test('Mehr-Reiter: alte Entwickler-Kachel weg, Kacheln mit eigenem Motiv und Unterzeile', () => {
  const M = R('js/81-view-more.js');
  assert.match(M, /filter\(\(\[id, v\]\) => v\[4\] === g && id !== 'dev'\)/);
  assert.match(M, /class="panel devmore"/, 'oben bleibt die Anzeige mit Ausschalten');
  assert.match(M, /const MORE_LOOK = \{/); assert.match(M, /class="mt mt-\$\{id\}"/);
  const C = R('css/40-game-world.css'); for (const id of ['stats', 'ach', 'mood', 'money', 'grave', 'help', 'trash']) assert.match(C, new RegExp(`button\\.mt-${id}[{:]`), id);
});
test('v3.228: Kachel-Reihenfolge, Notizen + Daten, Papierkorb über Daten', () => {
  const M = R('js/81-view-more.js'), order = [...M.slice(M.indexOf('const MORE = {'), M.indexOf('};', M.indexOf('const MORE = {'))).matchAll(/\n  (\w+): \[/g)].map(m => m[1]);
  assert.deepEqual(order.slice(0, 22), ['stats', 'week', 'ach', 'story', 'mood', 'notes', 'album', 'money', 'outfit', 'room', 'friends', 'inv', 'hotel', 'grave', 'profile', 'device', 'settings', 'help', 'data', 'firewall', 'retro', 'bau']); /* v3.282: Gruppen Pixel Me & Gerät · System · PX-OS */
  assert.match(M, /trash: \['Papierkorb', 'bucket', \(\) => trashModal\(\), \[[^\]]*\], 'Daten'\]/); assert.match(M, /function dataModal\(\) \{ settingsSec = 'BACKUP';/);
  assert.match(R('js/84-view-settings.js'), /id="settrash"/); assert.match(R('js/50-quest-calendar-diary-stats.js'), /function notesModal\(\) \{\n  if \(!diaryOk\(\(\) => notesModal\(\)\)\) return;/);
  const C = R('css/40-game-world.css'); assert.match(C, /button\.mt-grave \.mtx b\{color:#1a1030\}/); assert.match(C, /button\.mt-friends\{background:linear-gradient\(90deg,#fff 0 calc\(100% - 62px\)/);
});
test('v3.228: Spiel-Blase draußen – schwebt, ziehen, 1× tippen spielen, 2× tippen platzt bis zum nächsten Öffnen', () => {
  const X = R('js/65-welt-extras.js'); assert.match(X, /document\.addEventListener\('visibilitychange', \(\) => \{ if \(!document\.hidden\) _bub\.popped = false; \}\)/);
  assert.match(X, /if \(t - _bub\.tapT < 320\) \{ clearTimeout\(_bub\.tapTimer\); _bub\.tapT = 0; return bubPop\(\); \}/); assert.match(X, /walkToyPicker\(\); \}, 320\)/); assert.match(X, /function walkToyPicker\(\)/);
});
