'use strict';
/* v3.298 Battle Controller (neu) – ohne jsdom: Menü-Einträge aus den vorhandenen Listen, Arten-Schalter, Flächenwahl (Sprung, Fallen, Seite),
   Angriffsziel in Blickrichtung, Verdrahtung (Rucksack, Zurück, DEV-Pult, Spielwiese, keine alten Dateien). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const SRC = R('js/65-welt-battle-pad.js');

function load(settings) {
  const ctx = {
    S: { settings: settings || {}, stats: {} }, Math, console, performance: { now: () => 1000 }, logErr() {}, sfx() {}, save() {},
    CZ_ACTS: ['messer', 'schraube', 'laser', 'feuer', 'wasser', 'kaputt'], CZ_DO: { messer: {}, schraube: {}, laser: {}, feuer: {}, wasser: {} },
    CZ_NAMES: { messer: ['🔪', 'Messer: durchschneiden'], schraube: ['🪛', 'Schraube lösen'], laser: ['🔫', 'Laserschwert-Riss'], feuer: ['🔥', 'Feuer (heiß)'], wasser: ['💧', 'Chaos · Wasser'] },
    WALK_DEV_NAMES: { zap: ['🔫', 'Gegner-Alarm (Laser)'], bazooka: ['💥', 'Bazooka gegen Boss'], dance: ['💃', 'Tänzchen'], coffee: ['☕', 'Kaffeepause'] },
    WALK_CFG: { jumpUp: 120, springGap: 230 }
  };
  vm.createContext(ctx);
  vm.runInContext(R('js/65-welt-arten.js') + '\n' + SRC + ';this.api = { BT, BT_CATS, btEntries, btCatOn, btCur, btShort, btAbove, btBelow, btSide, btPickTarget, btCfg };', ctx);
  return ctx;
}
const plat = (key, x1, x2, y) => ({ key, x1, x2, y, w: x2 - x1 });

test('Menü: Kategorien wie im RPG, Einträge kommen aus CZ_ACTS / WALK_KIND / Außen-Extras (nichts doppelt)', () => {
  const { btEntries, BT_CATS } = load().api;
  assert.deepEqual([...BT_CATS.map(c => c.name)], ['KAMPF', 'MAGIE', 'AKTION', 'ITEM']);
  const k = [...btEntries('kampf').map(x => x.id)], m = [...btEntries('magie').map(x => x.id)];
  assert.deepEqual(k, ['messer', 'laser', 'feuer', 'zap', 'bazooka'], 'Kampf: feste Reihenfolge, nur vorhandene');
  assert.deepEqual(m, ['schraube', 'wasser'], 'Magie: übrige Zerstörung, ohne Kampf, ohne fehlende CZ_DO');
  assert.ok(!k.some(id => m.includes(id)));
  assert.deepEqual([...btEntries('aktion').map(x => x.id)], ['coffee', 'dance'], 'friedliche Beschäftigungen mit Namen (Reihenfolge aus WALK_KIND)');
  assert.deepEqual([...btEntries('item').map(x => x.id)], ['wurf', 'toy']);
  assert.equal(btEntries('kampf').find(x => x.id === 'zap').run, 'walk'); assert.equal(btEntries('kampf')[0].run, 'cz');
});

test('Namen kurz: „Chaos · “, Doppelpunkt-Rest und Klammern fallen weg', () => {
  const { btShort } = load().api;
  assert.equal(btShort('Messer: durchschneiden'), 'Messer'); assert.equal(btShort('Chaos · Wasser'), 'Wasser'); assert.equal(btShort('Feuer (heiß)'), 'Feuer');
});

test('Arten-Schalter: chaos aus sperrt KAMPF/MAGIE, walkPeace aus sperrt AKTION, ITEM immer', () => {
  let a = load().api; assert.ok(a.BT_CATS.every(c => a.btCatOn(c)));
  a = load({ chaos: false }).api; assert.equal(a.btCatOn(a.BT_CATS[0]), false); assert.equal(a.btCatOn(a.BT_CATS[1]), false); assert.equal(a.btCatOn(a.BT_CATS[2]), true); assert.equal(a.btCatOn(a.BT_CATS[3]), true);
  a = load({ walkPeace: false }).api; assert.equal(a.btCatOn(a.BT_CATS[2]), false); assert.equal(a.btCatOn(a.BT_CATS[0]), true);
});

test('Einstellungen: S.settings.bc bekommt Standardwerte (kein Schema-Sprung), Auswahl bleibt pro Kategorie', () => {
  const c = load({ bc: { x: 10, y: 20, a: .6 } }); const cfg = c.api.btCfg();
  assert.equal(cfg.x, 10); assert.equal(cfg.a, .6); assert.equal(cfg.cat, 0); assert.equal(cfg.mini, false);
  cfg.cat = 1; cfg.sel.magie = 1; assert.equal(c.api.btCur().id, 'wasser'); cfg.sel.magie = 7; assert.equal(c.api.btCur().id, 'wasser', 'Index läuft im Kreis');
  cfg.cat = 99; assert.equal(c.api.btCfg().cat, c.api.BT_CATS.length - 1);
});

test('▲ Springen: nächste Fläche darüber in Reichweite – zu hoch oder zu weit daneben zählt nicht', () => {
  const { btAbove } = load().api, me = plat('me', 0, 200, 500);
  const o = { x: 100, y: 500, plat: me, plats: [me, plat('hoch', 60, 160, 420), plat('nochhoeher', 60, 160, 300), plat('daneben', 300, 380, 430), plat('drunter', 0, 200, 600)] };
  assert.equal(btAbove(o).key, 'hoch');
  o.plats = o.plats.filter(q => q.key !== 'hoch'); assert.equal(btAbove(o), null, '200 px höher ist zu hoch, 200 px daneben zu weit');
  assert.equal(btAbove(o, 100, 400).key, 'nochhoeher', 'Doppelsprung rechnet vom aktuellen Punkt in der Luft');
});

test('▼ Fallen: die nächste Fläche unter den Füßen, nie die eigene', () => {
  const { btBelow } = load().api, me = plat('me', 0, 200, 300);
  const o = { x: 100, y: 300, plat: me, plats: [me, plat('tief', 0, 200, 700), plat('mitte', 50, 150, 450), plat('seitlich', 400, 500, 350)] };
  assert.equal(btBelow(o).key, 'mitte'); o.plats = [me]; assert.equal(btBelow(o), null);
});

test('◀ ▶ am Rand: nächste Fläche in Laufrichtung (nicht hinter dem Pixelmonster, nicht zu hoch)', () => {
  const { btSide } = load().api, me = plat('me', 100, 200, 400);
  const o = { x: 190, y: 400, plat: me, plats: [me, plat('rechts', 240, 320, 410), plat('weitrechts', 260, 340, 380), plat('links', 0, 80, 400), plat('zuhoch', 230, 300, 200)] };
  assert.equal(btSide(o, 1).key, 'rechts'); assert.equal(btSide(o, -1).key, 'links');
  o.plats = [me, plat('zuhoch', 230, 300, 200)]; assert.equal(btSide(o, 1), null);
});

test('Angriffsziel: nächstes Element in Blickrichtung, sonst das nächste überhaupt', () => {
  const { btPickTarget } = load().api, R0 = (l, t) => ({ left: l, top: t, width: 20, height: 20 });
  const els = { hinten: R0(40, 90), vorn: R0(200, 90), vornHoch: R0(150, -200) }, rect = el => els[el];
  assert.equal(btPickTarget(Object.keys(els), 100, 100, 1, rect), 'vorn');
  assert.equal(btPickTarget(Object.keys(els), 100, 100, -1, rect), 'hinten');
  assert.equal(btPickTarget(['vornHoch'], 100, 100, -1, rect), 'vornHoch', 'nichts in Blickrichtung → nächstes');
});

test('Verdrahtung: Rucksack, Zurück, DEV-Pult, Spielwiese, Vorrang, Arena – alte Battle-Dateien sind weg', () => {
  for (const f of ['65-welt-battle-controller.js', '65-welt-battle-pilot.js', '65-welt-battle-engine.js']) assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'js', f)), false, f);
  assert.match(SRC, /\$\('#bgbe', body\)\.onclick = \(\) => btOpen\(\);/);
  assert.match(R('js/74-patches-v3.33-v3.50.js'), /document\.getElementById\('btlpad'\) && typeof btClose === 'function'\) \{ btClose\(\); return; \}/);
  assert.match(R('js/95-dev-pixel-menu.js'), /a === 'btopen'\) \{ DEV_PULT\.open = false; devPultRefresh\(\); return btOpen\(\); \}/);
  assert.match(R('js/69-spielwiese.js'), /a === 'pad'\) \{ if \(typeof btOpen === 'function'\) btOpen\(\); return; \}/);
  assert.match(R('js/39-vorrang.js'), /closest\('#btlpad'\)\) return; vrInput\(ev\);/, 'Pad-Tasten = kein „Nutzer arbeitet“');
  assert.match(R('js/65-welt-ausflug.js'), /function walkPtrDown[\s\S]{0,400}closest\('#btlpad'\)\) return;/, 'kein Ausweichen/Hochnehmen');
  assert.match(R('js/45-arena-kampf.js'), /if \(typeof btSay === 'function'\) btSay\(/);
  const all = fs.readdirSync(path.join(__dirname, '..', 'src', 'js')).map(f => R('js/' + f)).join('\n') + fs.readdirSync(path.join(__dirname, '..', 'src', 'css')).map(f => R('css/' + f)).join('\n');
  assert.doesNotMatch(all, /\b(bePad[A-Z]\w*|bcOpen|bcSay|bcPress|beOpen|beList)\b|#bepad|#bcpad/, 'keine Reste der alten Pads');
  assert.match(SRC, /o\.pilot = !\(typeof _wkDev !== 'undefined' && _wkDev\)/, 'Pad offen: keine Eigenbewegung, außer eine gewählte Aktion');
  assert.match(SRC, /czStart\(o, ts, \{ mini: true, only: e\.id/, 'Angriffe = kleine Zerstörung, heilt sich selbst');
  assert.match(SRC, /walkSet\(o, 'fling'/, 'Wurf nutzt die vorhandene Wurf-Physik');
});
