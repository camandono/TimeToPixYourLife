// Items: Deko-Sammlung, Themen, Untergruppen (v3.210) – VM mit den Daten-Dateien, ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const r = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
function load() {
  const ctx = { console, Math, Object, Array, JSON, String, Number, Set, Map };
  vm.createContext(ctx);
  const files = ['10-data-categories-enemies.js', '11-data-sprites.js', '12-data-items.js', '13-data-monster-lines.js', '14-data-items-extra.js'];
  vm.runInContext(files.map(r).join('\n') + '\nvar DECO_DRAW = {};\n' + r('27-deko-sammlung.js') + '\n;this.ITEMS = ITEMS; this.ITEM = ITEM; this.SHOP_GROUPS = SHOP_GROUPS; this.DECO_DRAW = DECO_DRAW; this.DECO_NEW = DECO_NEW; this.DECO_THEMES = DECO_THEMES; this.ACH = ACHIEVEMENTS;', ctx);
  return ctx;
}
test('Deko: 36 neue Stücke mit Zeichnung, jede Deko hat ein Thema, IDs eindeutig', () => {
  const c = load(), deco = c.ITEMS.filter(i => i.type === 'deco');
  assert.equal(c.DECO_NEW.length, 36); assert.ok(deco.length >= 80, 'mindestens 80 Deko-Stücke, sind ' + deco.length);
  c.DECO_NEW.forEach(([id]) => assert.equal(typeof c.DECO_DRAW[id], 'function', id + ' hat Zeichnung'));
  const themes = c.DECO_THEMES.map(t => t[0]); deco.forEach(i => assert.ok(themes.includes(i.th), i.id + ' Thema'));
  themes.forEach(t => assert.ok(deco.filter(i => i.th === t && !i.free).length >= 6, 'Thema ' + t + ' hat genug Auswahl'));
  const ids = c.ITEMS.map(i => i.id); assert.equal(new Set(ids).size, ids.length, 'keine doppelten IDs');
  c.ITEMS.forEach(i => assert.ok(c.ITEM[i.id], i.id + ' in ITEM'));
});
test('Shop geordnet: Deko nach Thema, Spielzeug/Spezial mit Untergruppen, Getränke ergänzt', () => {
  const c = load(), G = id => c.SHOP_GROUPS.find(g => g.id === id);
  assert.equal(G('deco').key, 'th'); assert.equal(G('toy').key, 'sg'); assert.equal(G('special').key, 'sg');
  ['toy', 'special'].forEach(t => { const subs = G(t).sub.map(s => s[0]); c.ITEMS.filter(i => i.type === t).forEach(i => assert.ok(subs.includes(i.sg), i.id + ' Untergruppe')); });
  assert.ok(c.ITEMS.filter(i => i.type === 'toy' && i.sg === 'mehr').length <= 3, 'kaum Spielzeug unter „Weiteres“');
  assert.ok(c.ITEMS.filter(i => i.kind === 'drink').length >= 14, 'Getränke');
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'src/js/80-view-shop.js'), 'utf8'), /G\.key \? i\[G\.key\] === k/);
  ['deco10', 'deco40', 'decoset'].forEach(id => assert.ok(c.ACH.some(a => a[0] === id), id));
});
