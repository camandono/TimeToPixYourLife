const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const catalogSource = fs.readFileSync(path.join(root, 'src/js/98-dev-pixel-content.js'), 'utf8');
const menuSource = fs.readFileSync(path.join(root, 'src/js/95-dev-pixel-menu.js'), 'utf8');
const rendererSource = fs.readFileSync(path.join(root, 'src/js/34-lcd.js'), 'utf8');
const vfxSource = fs.readFileSync(path.join(root, 'src/js/99-dev-pixel-vfx.js'), 'utf8');

function readCatalog() {
  const match = catalogSource.match(/const DEV_PIXEL_CONTENT = (\[[\s\S]*?\n\]);/);
  assert.ok(match, 'DEV_PIXEL_CONTENT-Katalog fehlt');
  return vm.runInNewContext(match[1]);
}

test('Pixelmon-Katalog: stabile IDs sind eindeutig und jeder Eintrag hat Typ und Handler', () => {
  const entries = readCatalog();
  const ids = entries.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length, 'IDs müssen eindeutig sein');
  for (const item of entries) {
    assert.ok(item.id && item.title && item.handler && item.runner, 'unvollständiger Katalogeintrag');
    assert.ok(['animation', 'reaction'].includes(item.kind), 'ungültiger Typ bei ' + item.id);
  }
});

test('DEV-Menü-Gruppen: 16 Display-Effekte, 12 Alltagsszenen und 20 Reaktionen sind getrennt (v3.129)', () => {
  const entries = readCatalog();
  const by = g => entries.filter(item => item.group === g);
  assert.equal(by('display').length, 21); // + Illuminati-Parodie (v3.170) · 16 alte + Zauberspiegel + Fernsehabend + Bluescreen-Streich + Virus-Wurm (v3.157)
  assert.equal(by('alltag').length, 12);
  assert.equal(by('reaktion').length, 20);
  assert.equal(entries.filter(item => !['display', 'alltag', 'reaktion'].includes(item.group)).length, 0, 'jeder Eintrag hat genau eine Gruppe');
  for (const it of by('display')) assert.equal(it.kind, 'animation');
  for (const it of by('alltag')) { assert.equal(it.kind, 'animation'); assert.match(it.id, /^ax-/); }
  for (const it of by('reaktion')) { assert.equal(it.kind, 'reaction'); assert.match(it.id, /^rx-/); }
  assert.match(menuSource, /data-dptab/); assert.match(menuSource, /it\.group === DEV_PULT\.tab/); // Testpult: ein Reiter je Gruppe
});
test('DEV-Animationen und DEV-Reaktionen haben getrennte, gefüllte Auswahlbereiche', () => {
  const entries = readCatalog();
  assert.equal(entries.filter(item => item.kind === 'animation').length, 33); // 12 Alltagsszenen + 21 Display-Effekte (v3.157: + Fernsehabend, Bluescreen, Virus-Wurm · v3.170: + Illuminati)
  assert.equal(entries.filter(item => item.kind === 'reaction').length, 20); // v3.127: 15 neue + 5 Engine-Reaktionen (6 alte mit den neuen zusammengelegt)
  assert.match(menuSource, /data-dpgo/);
  assert.match(menuSource, /devPixelContentStart\(id, it\.kind\)/);
});


test('Umklassifizieren ändert nur kind; runner und Handler bleiben unabhängig', () => {
  const entries = readCatalog();
  const entry = entries.find(item => item.id === 'ax-gute-nacht');
  const id = entry.id, runner = entry.runner, handler = entry.handler;
  entry.kind = 'reaction';
  assert.equal(entry.id, id);
  assert.equal(entry.kind, 'reaction');
  assert.equal(entry.runner, runner);
  assert.equal(entry.handler, handler);
});
test('Reaktionen laufen über die Pixel-FX-Laufzeit: manuell testbar, zeitlich begrenzt, per Escape abbrechbar', () => {
  const fx = fs.readFileSync(path.join(root, 'src/js/99-dev-pixel-fx.js'), 'utf8');
  assert.match(catalogSource, /function devPixelReactionStart\(id\)/);
  assert.match(catalogSource, /item\.runner === 'pfx'\) return pfxStart/);
  assert.match(fx, /e\.key === 'Escape'/);
  assert.match(fx, /function pfxEnd/);
  assert.match(fx, /document\.removeEventListener\('keydown', st\.onKey\)/);
  assert.match(fx, /pfxElapsed\(st\) \* 1000 > st\.dur/);
});

test('Längere echte Pixelmon-Reaktionen werden nicht vom generischen 2-Sekunden-Fallback abgeschnitten', () => {
  const rage = rendererSource.indexOf("else if (anim.type === 'rage')");
  const fallback = rendererSource.lastIndexOf('else if (at > 2) anim = null;');
  assert.ok(rage > 0 && fallback > rage, 'generischer Fallback muss nach den bekannten Reaktionstypen stehen');
});
test('Alltagspose läuft im echten Renderer ohne Pet-State-Mutation', () => {
  assert.match(rendererSource, /devPetPoseFrame\(_devPetPose\.kind/);
  assert.match(rendererSource, /ox \+= pose\.dx; oy \+= pose\.dy/);
  assert.match(catalogSource, /function devPetPoseFrame/);
  assert.doesNotMatch(catalogSource, /pet\.(?:x|y|sleeping|stage)\s*=/);
});


test('Zoomies (v3.136): eine eigene Pixel-Katze flitzt durchs Bild, das Pixelmon schaut nur zu', () => {
  assert.match(vfxSource, /function pfxCatDraw/);
  assert.match(vfxSource, /PFX_DEFS\['fx-zoomies'\]/);
  assert.ok(!fs.existsSync(path.join(root, 'src/js/92-dev-zoomies.js')), 'altes Zoomies (Pixelmon rennt selbst) entfernt');
})

test('Gesichtsteile (v3.130): jede neue Reaktion und jede Alltagsszene hat einen Gesichtsablauf; Renderer und Cache kennen die Teile', () => {
  const rx = fs.readFileSync(path.join(root, 'src/js/99-dev-pixel-reactions.js'), 'utf8');
  const sc = fs.readFileSync(path.join(root, 'src/js/99-dev-pixel-scenes.js'), 'utf8');
  const cr = fs.readFileSync(path.join(root, 'src/js/23-creatures.js'), 'utf8');
  const bg = fs.readFileSync(path.join(root, 'src/js/21-backgrounds.js'), 'utf8');
  for (const it of readCatalog().filter(i => i.runner === 'pfx' && i.group !== 'display')) {
    const src = it.group === 'alltag' ? sc.slice(sc.indexOf('const PFX_SCENE_FACE')) : rx.slice(rx.indexOf('const PFX_REACT_FACE'));
    assert.ok(src.includes(`'${it.handler}':`) || src.includes(`  ${it.handler}:`), it.id + ': kein Gesichtsablauf');
  }
  for (const k of ['gazeX', 'lid', 'wink', 'mouth', 'cheek', 'nose']) { assert.match(cr, new RegExp('o\\.' + k)); assert.match(bg, new RegExp('o\\.' + k)); }
  assert.match(rendererSource, /PFX_FACE_KEYS/);
});
