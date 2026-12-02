// Bedien-Zustand (v3.211): Filter, Ansicht und Klappzustände bleiben erhalten – Quelltext-Prüfung ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const r = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
test('kein Zurücksetzen von Filter/Klappzustand beim Reiterwechsel oder Neustart', () => {
  const t = r('73-patches-v3.24-v3.38.js'), boot = r('90-loop-boot.js');
  assert.doesNotMatch(t, /CATS\.forEach\(c => S\.ui\.fold\[c\.id\] = true\)/, 'nicht alles zuklappen');
  assert.doesNotMatch(t, /if \(to === 'quests' && fresh\) \{ S\.ui\.questCat = 'all'/, 'Filter nicht zurücksetzen');
  assert.doesNotMatch(boot, /S\.ui\.questCat = 'all'; S\.ui\.shopGrp = SHOP_GROUPS\[0\]\.id/, 'Neustart behält Filter und Shop-Bereich');
});
test('Klappzustand (v3.257): Vorgabe nach Menge, Umschalten am angezeigten Zustand, gilt nur heute (nicht im Spielstand)', () => {
  const q = r('44-view-quests.js');
  assert.match(q, /const folded = !foldGet\('q_' \+ c\.id, qMany \? c\.id === qFirstOpen : openQ\.length > 0\)/);
  assert.match(q, /const qMany = qVis\.length > FOLD_MANY_Q/);
  assert.match(q, /on\('\[data-fold\]', b => \{ foldSet\('q_' \+ b\.dataset\.fold, b\.dataset\.folded === '1'\)/);
  const k = r('40-klappen.js'); assert.match(k, /const FOLD_MANY_Q = 8, FOLD_MANY_SHOP = 6;/); assert.match(k, /if \(_fold\.d !== k\) _fold = \{ d: k, m: \{\} \}/);
  assert.doesNotMatch(q, /S\.ui\.fold\[/, 'kein dauerhafter Klappzustand mehr im Quest-Reiter');
  assert.match(q, /S\.ui\.miniOpen = !S\.ui\.miniOpen; save\(\);/);
  ["S.ui.questCat = b.dataset.qc; save()", "S.ui.qGroup = b.dataset.qg; sfx('sel'); save()"].forEach(x => assert.ok(q.includes(x), x));
});
