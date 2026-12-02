'use strict';
/* Pixel-FX: neues Toolkit + 12 neue Reaktionen (getrennt von den Animations-Tests in dev-content.test.js) */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app.js');

async function app() {
  const a = bootApp(); await a.ready();
  let T = 0; a.w.performance.now = () => T * 1000;
  a.ev(`S.dev = true; S.ui.tab = 'pet'; mode = 'normal'; null`);
  return { a, at: t => { T = t; }, close: () => a.close() };
}
const setPet = (a, line, stage, x = 40) => a.ev(`(() => { const p = newPet(${JSON.stringify(line)}); p.stage = ${stage}; p.x = ${x}; p.born = now(); p.lastTick = now(); S.pet = p; anim = null; _devPetPose = null; _pfx = null; return 1; })()`);
const GROUND = 56; // = GROUND in 21-backgrounds.js
const SCENES = ['sleep', 'wake', 'breakfast', 'teeth', 'coffee', 'shower', 'reading', 'fitness', 'dance', 'rain', 'gaming', 'cooking'];
const REACTIONS = ['react-happy', 'react-surprise', 'react-curious', 'react-grumble', 'react-laugh', 'react-hop', 'react-wave', 'react-yawn', 'react-stretch', 'react-sneeze', 'react-spinjump', 'react-rage', 'react-no', 'react-yes'].concat(SCENES); // Reaktionen + Alltagsszenen

test('Reaktionen · jede der 12 Reaktionen und 12 Alltagsszenen läuft bei allen Linien und Stufen 1/4/7/10 ohne Fehler, in den Grenzen und räumt auf', async () => {
  const { a, at, close } = await app();
  try {
    let checked = 0, frame = 0;
    for (const line of JSON.parse(a.ev(`JSON.stringify(Object.keys(LINES))`))) {
      for (const stage of [1, 4, 7, 10]) {
        for (const id of REACTIONS) {
          for (const x of [14, 40, 66]) {
            at(0); setPet(a, line, stage, x);
            const before = a.ev(`JSON.stringify(S.pet)`);
            assert.equal(a.ev(`pfxStart(${JSON.stringify(id)})`), true, id + ' startet nicht');
            const dur = a.ev(`PFX_DEFS[${JSON.stringify(id)}].dur`);
            for (let t = 0; t <= dur - 0.05; t += dur / 9) {
              at(t); a.ev(`FRAME = ${frame += 3}; render(); null`);
              assert.equal(a.ev('!!_pfx'), true, `${id} ${line}${stage}: Effekt endete vorzeitig (Fehler im Frame, t=${t.toFixed(2)})`);
              const pose = JSON.parse(a.ev(`(() => { const p = S.pet, g = speciesGeo(p.stage, p.line); return JSON.stringify(pfxPose(PFX_DEFS[${JSON.stringify(id)}], ${t}, p, g)); })()`));
              const g = JSON.parse(a.ev(`JSON.stringify(speciesGeo(S.pet.stage, S.pet.line))`));
              assert.ok(Number.isFinite(pose.dx) && Number.isFinite(pose.dy), 'Pose nicht endlich');
              assert.ok(x + pose.dx >= g.brx + 4 && x + pose.dx <= 76 - g.brx || x + pose.dx === x, `${id} ${line}${stage}: Monster verlässt das Display`);
              const top0 = GROUND - g.bottom + g.top; // Kopfhöhe in Ruhe (große Endstufen reichen schon dort an die Menüleiste)
              assert.ok(top0 + pose.dy >= Math.min(10, top0), `${id} ${line}${stage}: springt in die Menüleiste`);
            }
            a.ev('pfxEnd(); null');
            assert.equal(a.ev('_devPetPose === null && _pfx === null'), true, 'Pose/Effekt nicht aufgeräumt');
            assert.equal(a.ev(`JSON.stringify(S.pet)`), before, id + ' verändert die Pet-Daten');
            checked++;
          }
        }
      }
    }
    assert.equal(checked, JSON.parse(a.ev(`JSON.stringify(Object.keys(LINES).length)`)) * 4 * REACTIONS.length * 3); // Linien-Anzahl nicht fest eintragen (v3.162: 10 Linien)
    assert.deepEqual(a.jsErrors, []);
  } finally { close(); }
});

test('Pixel-FX · exklusiv, abbrechbar per Escape, Abbruch bei Tabwechsel und Pet-Zustand', async () => {
  const { a, at, close } = await app();
  try {
    setPet(a, 'glut', 5);
    assert.equal(a.ev(`pfxStart('react-happy')`), true);
    assert.equal(a.ev(`pfxStart('react-hop')`), false, 'zweiter Start muss blockiert sein');
    assert.equal(a.ev(`devAnyAnimationActive()`), true);
    a.w.document.dispatchEvent(new a.w.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.equal(a.ev('_pfx === null && _devPetPose === null'), true, 'Escape beendet nicht');
    assert.equal(a.ev(`pfxStart('react-hop')`), true);
    a.ev(`S.ui.tab = 'quests'; null`);
    await new Promise(r => setTimeout(r, 60));
    assert.equal(a.ev('_pfx === null && _devPetPose === null'), true, 'Tabwechsel beendet nicht');
    a.ev(`S.ui.tab = 'pet'; null`);
    setPet(a, 'glut', 5); a.ev(`S.pet.sleeping = true; null`);
    assert.equal(a.ev(`pfxStart('react-hop')`), false, 'schlafendes Pixelmon darf nicht reagieren');
    setPet(a, 'glut', 5); a.ev(`S.dev = false; null`);
    assert.equal(a.ev(`pfxStart('react-hop')`), false, 'ohne Entwicklermodus kein manueller Start');
  } finally { close(); }
});

test('Pixel-FX · Zeitlimit beendet den Effekt von selbst', async () => {
  const { a, at, close } = await app();
  try {
    setPet(a, 'welle', 3);
    a.ev(`pfxStart('react-hop')`);
    at(5);
    await new Promise(r => setTimeout(r, 60));
    assert.equal(a.ev('_pfx === null && _devPetPose === null'), true);
  } finally { close(); }
});

test('Pixel-FX · reduzierte Bewegung: keine Verschiebung, Gesicht und Symbole bleiben', async () => {
  const { a, close } = await app();
  try {
    setPet(a, 'glut', 5);
    a.w.matchMedia = () => ({ matches: true, addListener() {}, addEventListener() {} });
    a.ev('window.matchMedia = ' + 'window.matchMedia; null');
    const pose = JSON.parse(a.ev(`JSON.stringify(pfxPose(PFX_DEFS['react-rage'], 1.3, S.pet, speciesGeo(S.pet.stage, S.pet.line)))`));
    assert.equal(pose.dx, 0); assert.equal(pose.dy, 0); assert.equal(pose.mood, 'angry');
  } finally { close(); }
});

test('Katalog · jede Reaktion hat Pixel-FX-Handler plus Auslöser-Metadaten; Umklassifizieren ändert nur kind', async () => {
  const { a, close } = await app();
  try {
    const cat = JSON.parse(a.ev(`JSON.stringify(DEV_PIXEL_CONTENT)`));
    const fxItems = cat.filter(i => i.runner === 'pfx');
    assert.equal(fxItems.length, 49); // v3.262: + Stromschlag (Ladekabel) · v3.170: + Illuminati-Parodie · v3.160: + Hühner-Apokalypse (vorher Overlay-Runner) · 16 Reaktionen (v3.142: + Training) + 12 Alltagsszenen + 18 Display-Effekte (Knabbern, Glasbruch, Spiegel, Flut, Zoomies, Garten, Aurora, Gewitter, Sternschnuppen, Meteoriten, UFO, Glitch, Schleim, Atomic, Monster, Fernsehabend, Energieüberladung, Virus-Wurm)
    for (const it of fxItems) {
      assert.equal(a.ev(`!!PFX_DEFS[${JSON.stringify(it.handler)}]`), true, it.id + ': kein Verhalten registriert');
      assert.ok(Array.isArray(it.trigger) && it.trigger.length, it.id + ': Auslöser fehlen');
      assert.ok(it.weight > 0 && it.cooldown >= 0 && Number.isInteger(it.priority), it.id + ': Gewicht/Cooldown/Priorität fehlen');
      assert.ok(Array.isArray(it.tags) && it.description, it.id + ': Tags/Beschreibung fehlen');
    }
    setPet(a, 'glut', 5);
    const before = JSON.stringify(fxItems.find(i => i.id === 'rx-huepfer'));
    a.ev(`devPixelContentById('rx-huepfer').kind = 'animation'; null`);
    assert.equal(a.ev(`devPixelContentStart('rx-huepfer', 'animation'); !!_pfx`), true, 'als Animation startbar ohne neuen Code');
    a.ev(`pfxEnd(); devPixelContentById('rx-huepfer').kind = 'reaction'; null`);
    assert.equal(JSON.stringify(JSON.parse(a.ev(`JSON.stringify(devPixelContentById('rx-huepfer'))`))), before);
  } finally { close(); }
});

test('Auswahl-Vorbereitung · pfxPick nach Auslöser, Gewicht, Priorität und Cooldown (ohne Spielanbindung)', async () => {
  const { a, close } = await app();
  try {
    assert.equal(a.ev(`pfxPick('gibt_es_nicht', 'reaction')`), null);
    const ids = JSON.parse(a.ev(`JSON.stringify(pfxCandidates('level_up', 'reaction').map(i => i.id))`));
    assert.deepEqual(ids, ['rx-freudensprung']);
    assert.equal(a.ev(`pfxPick('level_up', 'reaction').id`), 'rx-freudensprung');
    a.ev(`pfxMarkPlayed('rx-freudensprung'); null`);
    assert.equal(a.ev(`pfxPick('level_up', 'reaction')`), null, 'Cooldown muss greifen');
    a.ev(`_pfxCooldown['rx-freudensprung'] = 0; null`);
    // höhere Priorität gewinnt unabhängig vom Gewicht
    const top = a.ev(`pfxPick('rage_button', 'reaction', () => 0.5).id`);
    assert.equal(top, 'rx-wutanfall');
    // Auswahl startet nichts: DEV-Manuellstart und Auslösung sind getrennt
    assert.equal(a.ev('_pfx === null'), true);
  } finally { close(); }
});

test('Rendering · Pixel-FX liegt im LCD-Raster: Hooks hinter/vor dem Pixelmon, keine Overlay-Canvas', async () => {
  const fs = require('node:fs'), path = require('node:path');
  const lcd = fs.readFileSync(path.join(__dirname, '..', 'src/js/34-lcd.js'), 'utf8');
  const kit = fs.readFileSync(path.join(__dirname, '..', 'src/js/99-dev-pixel-fx.js'), 'utf8');
  assert.ok(lcd.indexOf("pfxLayer(ctx, 'back'") > 0 && lcd.indexOf("pfxLayer(ctx, 'back'") < lcd.indexOf("pfxLayer(ctx, 'front'"));
  assert.doesNotMatch(kit, /createElement\('canvas'\)|position:\s*fixed|overflow\s*=\s*'hidden'|scrollTo/);
  assert.match(kit, /removeEventListener\('keydown'/);
});

test('Kopfdrehung · turn/nod verschieben nur das Gesicht, bleiben auf dem Kopf, bei allen Linien', async () => {
  const { a, close } = await app();
  try {
    for (const line of JSON.parse(a.ev(`JSON.stringify(Object.keys(LINES))`))) for (const st of [1, 5, 10]) {
      const r = JSON.parse(a.ev(`(() => { const f = o => buildMonster(${JSON.stringify(line)}, ${st}, Object.assign({mood: 'idle', frame: 0}, o)); const sig = m => [...m.face.m.keys()].sort().join(';'); const c = f({}), l = f({turn: -1}), r = f({turn: 1}), n = f({nod: -1}); const k = m => m.face.m.size >= c.face.m.size * 0.55; return JSON.stringify({diff: new Set([sig(c), sig(l), sig(r), sig(n)]).size === 4, keep: k(l) && k(r) && k(n), dxl: l.faceDx, dxr: r.faceDx}); })()`));
      assert.ok(r.diff, `${line} Stufe ${st}: turn/nod ändern das Gesicht nicht`);
      assert.ok(r.keep, `${line} Stufe ${st}: Gesicht beim Drehen verloren`);
      assert.ok(r.dxl < 0 && r.dxr > 0, `${line} Stufe ${st}: Richtung falsch`);
    }
  } finally { close(); }
});

test('Gliedmaßen · armL/armR/legL/legR bewirken bei allen Linien und Stufen 1–10 etwas sichtbares (eigene oder Ersatzglieder)', async () => {
  const { a, close } = await app();
  try {
    const r = JSON.parse(a.ev(`(() => { const bad = []; const all = m => { const o = new Map(); for (const l of ['back', 'body', 'face', 'front']) for (const [k, c] of m[l].m) o.set(l + k, c); return o; };
      const diff = (x, y) => { let n = 0; for (const [k, c] of x) if (y.get(k) !== c) n++; for (const k of y.keys()) if (!x.has(k)) n++; return n; };
      const mk = (l, st, o) => all(buildMonster(l, st, Object.assign({mood: 'idle', frame: 0, armL: 0, armR: 0, legL: 0, legR: 0}, o)));
      for (const l of Object.keys(LINES)) for (let st = 1; st <= 10; st++) { const b = mk(l, st, {}); for (const [n, o] of [['armL', {armL: 1}], ['armR', {armR: 1}], ['legL', {legL: 2}], ['legR', {legR: 2}]]) if (!diff(b, mk(l, st, o))) bad.push(l + st + ':' + n); }
      return JSON.stringify(bad); })()`));
    assert.deepEqual(r, [], 'wirkungslose Gliedmaßen: ' + r.join(' '));
  } finally { close(); }
});
