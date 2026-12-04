// Papierkorb, Entwürfe, Fenster-Schutz (v3.221) – VM ohne jsdom + Quelltext-Checks
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
function load() {
  let t = 1e12; const ctx = { Math, JSON, Object, Array, String, Date, Number, console, S: { habits: [], foes: [], habitTrash: [], events: [] }, CAT: { fit: {} }, CATS: [{ id: 'fit' }],
    now: () => t, uid: (() => { let n = 0; return () => 'u' + (++n); })(), save: () => {}, track: () => {}, sfx: () => {}, toast: () => {}, afterChange: () => {}, logErr: () => {},
    favList: () => (ctx.S.favs = ctx.S.favs || []), esc: x => String(x), deDate: x => x, fmtD: d => d.toISOString().slice(0, 10), modalTitle: null, document: { addEventListener() {}, getElementById: () => null }, setTimeout: () => 0, $: () => null };
  ctx.tick = ms => { t += ms; }; vm.createContext(ctx); vm.runInContext(R('69-papierkorb-entwuerfe.js') + ';this.api={trashPut,trashRestore,trashPurge,trashList,draftSave,draftGet,draftDrop,TRASH_KINDS};', ctx); return ctx;
}
test('Gelöschte Quest und Gegner kommen mit allen Daten zurück', () => {
  const c = load(), A = c.api; const h = { id: 'q1', name: 'Lesen', cat: 'fit', log: { '2026-11-01': 1 }, best: 9 };
  c.S.habitTrash.push(h); const id = A.trashPut('quest', h.name, h);
  assert.equal(A.trashList().length, 1); assert.equal(A.trashRestore(id, true), true);
  assert.equal(c.S.habits[0].best, 9); assert.equal(c.S.habits[0].log['2026-11-01'], 1); assert.equal(c.S.habitTrash.length, 0, 'aus habitTrash entfernt'); assert.equal(A.trashList().length, 0);
  const f = { id: 'f1', name: 'Rauch', addict: true, cleanPast: 39, slips: [1] }; const fid = A.trashPut('foe', f.name, f);
  assert.equal(A.trashRestore(fid, true), true); assert.equal(c.S.foes[0].cleanPast, 39);
});
test('Doppelt wiederherstellen geht nicht, nach 30 Tagen ist es weg', () => {
  const c = load(), A = c.api; c.S.foes.push({ id: 'f1' }); const id = A.trashPut('foe', 'x', { id: 'f1' });
  assert.equal(A.trashRestore(id, true), false); assert.equal(c.S.foes.length, 1); assert.equal(A.trashList().length, 0, '„schon da“ räumt auf');
  A.trashPut('foe', 'y', { id: 'f2' }); c.tick(29 * 864e5); assert.equal(A.trashPurge().length, 1); c.tick(2 * 864e5); assert.equal(A.trashPurge().length, 0);
});
test('Entwürfe: speichern, lesen, löschen, verfallen nach 14 Tagen', () => {
  const c = load(), A = c.api; A.draftSave('quest:new', { name: 'Yoga' }, 'Yoga');
  assert.equal(A.draftGet('quest:new').v.name, 'Yoga'); A.draftDrop('quest:new'); assert.equal(A.draftGet('quest:new'), null);
  A.draftSave('diary:x', { text: 'a' }); c.tick(15 * 864e5); assert.equal(A.draftGet('diary:x'), null);
});
test('Alle Schließen-Wege laufen über den Schutz, Lösch-Stellen nutzen den Papierkorb', () => {
  const ui = R('40-ui-helpers.js');
  assert.match(ui, /\$\('#mx'\)\.onclick = \(\) => \(typeof modalDismiss === 'function' \? modalDismiss\(\) : closeModal\(\)\)/);
  assert.match(ui, /if \(e\.target\.id === 'mod'\) \(typeof modalDismiss/);
  assert.match(R('74-patches-v3.33-v3.50.js'), /if \(\$\('#mod'\)\) \{ if \(typeof modalDismiss === 'function'\) modalDismiss\(\)/);
  const d = R('50-quest-calendar-diary-stats.js');
  assert.match(d, /modalParentSet\(\(\) => diaryEditor\(ex, forDay\)\)/, 'Foto → zurück in den Eintrag');
  assert.match(d, /modalGuard\(\{keep: dKeep/); assert.doesNotMatch(d, /\$\('#dback'\)\.onclick = \(\) => \{ diaryDraft = null; moodModal\(\); \};/);
  const q = R('44-view-quests.js'); assert.match(q, /modalGuard\(\{keep: qKeep, dirty: qDirty\}\)/); assert.match(q, /trashPut\('quest'/); assert.match(q, /draftDrop\(_qdk\); closeModal\(\); sfx\('ok'\)/);
  assert.match(R('45-view-arena.js'), /delAsk\(b, \{name: f\.name, attached: att\}\)/); assert.match(R('45-view-arena.js'), /trashPut\('foe'/);
  for (const [f, k] of [['70-patches-v2.60-v2.83.js', 'fav'], ['70-patches-v2.60-v2.83.js', 'sos'], ['80-view-shop.js', 'reward'], ['83-views-stats-diary-money-trophies.js', 'money'], ['83-views-stats-diary-money-trophies.js', 'fixed'], ['83-views-stats-diary-money-trophies.js', 'goal'], ['46-pet-extras-deco.js', 'photo'], ['74-patches-v3.33-v3.50.js', 'pbg'], ['75-patches-v3.51-v3.64.js', 'ownstk'], ['71-patches-v2.80.js', 'project']])
    assert.match(R(f), new RegExp(`trashPut\\('${k}'`), `${k} in ${f}`);
  assert.match(R('81-view-more.js'), /trash: \['Papierkorb'/);
});
