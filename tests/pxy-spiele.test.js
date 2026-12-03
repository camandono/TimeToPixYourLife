'use strict';
/* v3.299 PXY-Spiele – ohne jsdom: Spieleliste ↔ Dateien, Speicher je Spiel, Belohnung im Minispiel-Limit, Gegner/Bosse, Bau-Verdrahtung. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.join(__dirname, '..');
const R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SRC = R('src/js/67-pxy-spiele.js');

function load(state = {}, extra = {}) {
  const errs = [], saves = [], coins = [];
  const ctx = Object.assign({
    S: Object.assign({ settings: {}, stats: {}, gameCoins: { n: 0 } }, state), logErr: (w, e) => errs.push([w, e]), save: () => saves.push(1), track() {},
    addCoins: (n) => coins.push(n), clamp: (v, a, b) => Math.max(a, Math.min(b, v)), Math, JSON, console,
    _pxy: { game: null, down: new Set() }, PXY_CFG: { lcdW: 480, lcdH: 272 }, document: { querySelector: () => null }
  }, extra);
  vm.createContext(ctx);
  vm.runInContext(SRC + ';this.api = { PXY_GAME_LIST, PXY_GAME_BASE, pxyState, pxyStore, pxyReward, pxyRivals, pxyHomeTiles, pxyTileBox, pxyHomeKey, _pxh };', ctx);
  Object.assign(ctx, { errs, saves, coins }); return ctx;
}

test('Jedes Spiel der Liste hat Quelle (tools/games/<id>/game.json) und fertigen Bau (src/games/<id>/game.js)', () => {
  const { PXY_GAME_LIST: L } = load().api;
  assert.ok(L.length >= 1);
  for (const g of L) {
    assert.match(g.id, /^[a-z0-9-]+$/, 'id nur klein, Ziffern, Bindestrich (Ordnername)');
    const meta = JSON.parse(R(`tools/games/${g.id}/game.json`));
    assert.equal(meta.id, g.id);
    assert.deepEqual([...(g.libs || [])].sort(), [...(meta.libs || [])].sort(), 'libs in Liste und game.json gleich');
    const js = R(`src/games/${g.id}/game.js`);
    assert.ok(js.includes(`pxyRegisterGame("${g.id}"`) || js.includes(`pxyRegisterGame('${g.id}'`), 'Spiel meldet sich unter seiner id an');
    for (const l of g.libs || []) assert.ok(fs.existsSync(path.join(ROOT, 'src/games/lib', l + '.js')), 'Bibliothek gebaut: ' + l);
  }
});

test('Startbildschirm: Spiele + „BALD“-Kachel, ◀ ▶ blättern rundum, Kacheln liegen im Display', () => {
  const a = load(); const { pxyHomeTiles, pxyTileBox, pxyHomeKey, _pxh, PXY_GAME_LIST } = a.api;
  a.pxyHomeDraw = () => {}; a.sfx = () => {};
  const T = pxyHomeTiles(); assert.equal(T.length, PXY_GAME_LIST.length + 1); assert.ok(T[T.length - 1].soon);
  T.forEach((g, i) => { const b = pxyTileBox(i); assert.ok(b.x >= 0 && b.x + b.w <= 480 && b.y >= 0 && b.y + b.h <= 272, 'Kachel ' + i); });
  _pxh.sel = 0; pxyHomeKey('l', true); assert.equal(_pxh.sel, T.length - 1, 'L springt rundum ans Ende');
  pxyHomeKey('r', true); assert.equal(_pxh.sel, 0);
  pxyHomeKey('right', false); assert.equal(_pxh.sel, 0, 'nur Drücken zählt, nicht Loslassen');
});

test('Speicher je Spiel: eigener Bereich, Kopie statt Verweis, max. 20 KB', () => {
  const a = load(); const { pxyStore, pxyState } = a.api;
  const st = pxyStore('pixel-racing'); assert.deepEqual(JSON.parse(JSON.stringify(st.get())), {});
  assert.equal(st.set({ best: 51.2 }), true); assert.equal(pxyState().games['pixel-racing'].best, 51.2);
  const got = st.get(); got.best = 1; assert.equal(pxyState().games['pixel-racing'].best, 51.2, 'get liefert eine Kopie');
  assert.equal(st.set({ big: 'x'.repeat(30000) }), false, 'zu groß wird abgelehnt'); assert.equal(pxyState().games['pixel-racing'].best, 51.2);
  assert.equal(pxyStore('anderes').get().best, undefined, 'Spiele teilen keinen Speicher');
});

test('Belohnung: Münzen nur im Minispiel-Limit des Tages, ohne Pixelmonster nichts', () => {
  let left = 10;
  const a = load({ pet: { st: { fun: 50 } } }, { gameCoinsLeft: () => left, playXP: x => x, addBond() {} });
  const r = a.api.pxyReward('pixel-racing', { coins: 30, fun: 8, xp: 5, score: 1 });
  assert.equal(r.coins, 10); assert.equal(r.capped, true); assert.deepEqual([...a.coins], [10]); assert.equal(a.S.pet.st.fun, 58);
  left = 0; assert.equal(a.api.pxyReward('pixel-racing', { coins: 30 }).coins, 0);
  const b = load({ pet: null }, { gameCoinsLeft: () => 40 }); assert.equal(b.api.pxyReward('pixel-racing', { coins: 30 }).coins, 0);
});

test('Gegner: deine aktiven Gegner zuerst und als Boss markiert, dann Gewohnheits-Bosse, ohne Sucht-Monster, ohne Doppelte', () => {
  const a = load({ foes: [{ look: 'phone', name: 'Doomscroll-Dämon' }, { look: 'dead', name: 'Weg', dead: true }] }, {
    FOES: [{ look: 'phone', name: 'Doppelt' }, { look: 'sofa', name: 'Couch-Troll' }, { look: 'bottle', name: 'Sucht', addict: true }],
    foeThumb: () => null
  });
  const L = a.api.pxyRivals(5);
  assert.deepEqual([...L.map(r => r.name)], ['Doomscroll-Dämon', 'Couch-Troll']);
  assert.deepEqual([...L.map(r => r.boss)], [true, false]);
  assert.equal(typeof L[0].face, 'function');
});

test('Bau: Spiele liegen fertig unter src/games, Modelle nur einmal (tools/games/<id>/assets → www/games/<id>/assets)', () => {
  const B = R('scripts/build.js');
  assert.match(B, /path\.join\(SRC, 'games'\)/); assert.match(B, /'tools', 'games'/); assert.match(B, /'assets'/);
  assert.ok(!fs.existsSync(path.join(ROOT, 'src/games/pixel-racing/assets')), 'keine doppelte Asset-Kopie unter src/games');
  assert.ok(fs.existsSync(path.join(ROOT, 'tools/games/pixel-racing/assets/pets/Textures/colormap.png')), 'Würfeltier-Palette vorhanden');
  assert.match(R('.gitignore'), /www\/games\//);
  const third = R('src/games/THIRD-PARTY.md'); assert.match(third, /three\.js/i); assert.match(third, /Kenney/); assert.match(third, /CC0/);
});

test('Pixel Racing: Strecke und Fahrerfeld im Pixelmon-Universum', () => {
  const js = R('src/games/pixel-racing/game.js');
  for (const name of ['Pixelwald-Ring', 'Pixelmonster', 'PIXELMON GRAND PRIX']) assert.ok(js.includes(name), name);
});

test('v3.300 Pixel Racing Kostüm-Blick: Kamera folgt ohne Bild-Verzug, Kostüm bleibt beim Zurückschauen versteckt', () => {
  for (const f of ['tools/games/pixel-racing/src/game/cameras.ts', 'src/games/pixel-racing/game.js']) {
    const s = R(f);
    assert.doesNotMatch(s, /setCockpitView\(this\.mode\s*===\s*["']cockpit["']\s*&&/, f);
    assert.match(s, /updateWorldMatrix\((true|!0),\s*(false|!1)\)/, f);
  }
});
