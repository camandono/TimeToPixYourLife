'use strict';
/* Alltagsszenen laufen seit v3.122 über Pixel-FX (99-dev-pixel-scenes.js); das alte Overlay-System (97-dev-everyday.js) ist entfernt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp } = require('./helpers/app.js');
const root = path.resolve(__dirname, '..');
const IDS = ['sleep', 'wake', 'breakfast', 'teeth', 'coffee', 'shower', 'reading', 'fitness', 'dance', 'rain', 'gaming', 'cooking'];

test('Pixelmon Alltag: alle zwölf Szenen sind Pixel-FX mit Abschlusszeile, Ton und 9,2 s', async () => {
  const a = bootApp(); await a.ready();
  try {
    for (const id of IDS) {
      const it = JSON.parse(a.ev(`JSON.stringify(DEV_PIXEL_CONTENT.find(x => x.handler === ${JSON.stringify(id)} && x.runner === 'pfx'))`));
      assert.equal(it.kind, 'animation'); assert.equal(it.runner, 'pfx'); assert.equal(it.handler, id);
      const d = JSON.parse(a.ev(`(() => { const d = PFX_DEFS[${JSON.stringify(id)}]; return JSON.stringify({ dur: d.dur, line: d.line, sound: d.sound, front: !!d.front, back: !!d.back, pose: !!d.pose }); })()`));
      assert.equal(d.dur, 9.2); assert.ok(d.line && d.sound && d.front && d.back && d.pose, id + ': unvollständig');
    }
  } finally { a.close(); }
});

test('Pixelmon Alltag: das alte Overlay-System ist weg, kein Viewport-Canvas mehr', () => {
  assert.equal(fs.existsSync(path.join(root, 'src/js/97-dev-everyday.js')), false);
  const scenes = fs.readFileSync(path.join(root, 'src/js/99-dev-pixel-scenes.js'), 'utf8');
  assert.doesNotMatch(scenes, /createElement\('canvas'\)|position:\s*fixed|globalAlpha|strokeStyle|ctx\.font|fillText/);
});

test('Pixelmon Alltag: regulär beendet sagt das Pixelmon die Abschlusszeile, per Escape nicht', async () => {
  const a = bootApp(); await a.ready();
  let T = 0; a.w.performance.now = () => T * 1000;
  try {
    a.ev(`S.dev = true; S.ui.tab = 'pet'; mode = 'normal'; const p = newPet('welle'); p.stage = 3; p.x = 40; S.pet = p; anim = null; window.__said = null; petSay = l => { window.__said = l; }; null`);
    assert.equal(a.ev(`pfxStart('coffee')`), true);
    T = 10; await new Promise(r => setTimeout(r, 80));
    assert.equal(a.ev('_pfx === null'), true);
    const said = JSON.parse(a.ev('JSON.stringify(window.__said)')); // v3.159: Textvarianten – einer der Schlusssätze aus PFX_SCENE_LINES
    assert.equal(said[1], null); assert.ok(JSON.parse(a.ev('JSON.stringify(PFX_SCENE_LINES.coffee)')).includes(said[0]), 'Schlusssatz stammt aus den Kaffee-Varianten: ' + said[0]);
    T = 0; a.ev(`window.__said = null; pfxStart('dance'); null`);
    a.w.document.dispatchEvent(new a.w.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.equal(a.ev('window.__said'), null);
  } finally { a.close(); }
});

test('Pixelmon Alltag (v3.126): jede Szene nutzt Arme und Kopf, die meisten auch Beine – nur gültige Werte', async () => {
  const a = bootApp(); await a.ready();
  try {
    let withLegs = 0;
    for (const id of IDS) {
      const r = JSON.parse(a.ev(`(() => { const d = PFX_DEFS[${JSON.stringify(id)}], used = {}; let bad = 0;
        for (let t = 0; t < d.dur; t += 0.05) { const p = d.pose(t, {});
          for (const k of ['armL', 'armR', 'legL', 'legR', 'turn', 'nod']) if (p[k] != null) { used[k] = 1; if (!Number.isFinite(p[k])) bad++; }
          for (const k of ['armL', 'armR']) if (p[k] != null && (p[k] < 0 || p[k] > 1)) bad++;
          for (const k of ['turn', 'nod']) if (p[k] != null && Math.abs(p[k]) > 1) bad++;
          for (const k of ['legL', 'legR']) if (p[k] != null && (p[k] < 0 || p[k] > 3)) bad++; }
        return JSON.stringify({ used: Object.keys(used), bad }); })()`));
      assert.equal(r.bad, 0, id + ': Wert außerhalb des Bereichs');
      assert.ok(r.used.includes('armL') && r.used.includes('armR'), id + ': keine Arme');
      assert.ok(r.used.includes('turn') || r.used.includes('nod'), id + ': keine Kopfbewegung');
      if (r.used.includes('legL') && r.used.includes('legR')) withLegs++;
    }
    assert.ok(withLegs >= 8, 'zu wenige Szenen mit Beinen: ' + withLegs);
  } finally { a.close(); }
});
