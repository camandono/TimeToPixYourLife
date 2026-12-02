// Migration v3 (v3.203): Gras-Nebelgeist → Weed-Nebelgeist – VM ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'src/js/30-state.js'), 'utf8');

test('alter Name wird umbenannt, eigene Namen bleiben', () => {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(src.slice(src.indexOf('const SCHEMA_V'), src.indexOf('function runMigrations')) + ';this.M = MIGRATIONS; this.V = SCHEMA_V;', ctx);
  const m = ctx.M.find(x => x.v === 3); assert.ok(m); assert.ok(ctx.V >= 3);
  const st = { foes: [{ fid: 'weed', name: 'Gras-Nebelgeist' }, { fid: 'weed', name: 'Mein Kraut' }], trophies: [{ name: 'Gras-Nebelgeist' }] };
  m.run(st);
  assert.equal(st.foes[0].name, 'Weed-Nebelgeist'); assert.equal(st.foes[1].name, 'Mein Kraut'); assert.equal(st.trophies[0].name, 'Weed-Nebelgeist');
  assert.doesNotThrow(() => m.run({}));
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'src/js/10-data-categories-enemies.js'), 'utf8'), /name:'Weed-Nebelgeist'/);
});
