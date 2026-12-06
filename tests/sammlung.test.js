'use strict';
/* v3.249+: Sticker, Hintergründe, Gehäuse, Upgrades – Aufräumen und Ausbau. Ohne jsdom. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');

test('Pixel-Sticker: 16×16-Raster, nur bekannte Farben, eindeutige ids', () => {
  const ctx = {}; vm.createContext(ctx); vm.runInContext(R('15-data-sticker-pixel.js') + ';this.STK_PX=STK_PX;', ctx);
  assert.ok(ctx.STK_PX.length >= 10);
  const ids = new Set();
  ctx.STK_PX.forEach(s => {
    assert.ok(!ids.has(s.id), s.id); ids.add(s.id); assert.match(s.id, /^sticker_px_/);
    assert.equal(s.px.g.length, 16, s.id); s.px.g.forEach(r => assert.equal(r.length, 16, s.id + ': ' + r));
    const used = new Set(s.px.g.join('').replace(/\./g, '')); used.forEach(ch => assert.ok(s.px.pal[ch], s.id + ' Farbe fehlt: ' + ch));
    assert.ok(['Common', 'Rare', 'Epic', 'Holo'].includes(s.rar));
  });
});

test('Sticker: Dopplungen und heikle Motive aussortiert, Namen deutsch, Preise je Seltenheit ohne Überlappung', () => {
  const src = R('71-patches-v2.80.js'); const i = src.indexOf('const STICKERS = ['), j = src.indexOf('].concat(STK_PX)', i); const body = src.slice(i, j);
  ['sticker_012', 'sticker_032', 'sticker_044', 'sticker_053', 'sticker_056', 'sticker_060'].forEach(id => assert.match(body, new RegExp("alt: 1, id: '" + id + "'"), id));
  ['Gamer Kitty', 'Doge', 'Sleepy Electric', 'Crystal Dragon', 'Cool Cat', 'Gamer Girl'].forEach(n => assert.ok(!body.includes("name: '" + n), n));
  const band = { Common: [30, 45], Rare: [55, 70], Epic: [80, 95], Holo: [150, 999] };
  [...body.matchAll(/price: (\d+), rar: '(\w+)'/g)].forEach(([, p, r]) => { const [lo, hi] = band[r]; assert.ok(+p >= lo && +p <= hi, r + ' ' + p); });
  assert.match(src, /const stkVisible = \(\) =>/); assert.match(src, /stkPxImg\(s\)/);
});

test('Upgrades: jede Gruppe hat im Shop einen Platz (Garten fehlte), Farbeimer ist Werkzeug, Traumfänger ≠ Sessel', () => {
  const sub = /\{id:'upg',[^\n]*sub:(\[\[[^\n]*?\]\])\}/.exec(R('12-data-items.js'))[1];
  const groups = JSON.parse(sub.replace(/'/g, '"')).map(x => x[0]);
  const used = new Set();
  [R('12-data-items.js'), R('14-data-items-extra.js')].forEach(s => [...s.matchAll(/'[^']*',\s*'(clean|klo|pflege|bonus|garten|werkzeug|quest|extra|[a-z]+)'\](?:,| \/\*)/g)].forEach(m => used.add(m[1])));
  ['garten', 'werkzeug', 'clean', 'klo', 'pflege', 'bonus'].forEach(g => assert.ok(groups.includes(g), 'Gruppe fehlt im Shop: ' + g));
  assert.match(R('12-data-items.js'), /'farbeimer'[^\n]*'werkzeug'\]/);
  assert.match(R('33-simulation-xp.js'), /upgUse\('traumfaenger'\) \? 12 : 6/);
  assert.doesNotMatch(R('33-simulation-xp.js'), /has\('sessel'\) \? 18 : 12\) \* \(has\('traumfaenger'\)/);
});

test('Gehäuse-Kontrast: gelbes Ei → lila Knöpfe, rote Konsole → gelbe Knöpfe, dunkles Gehäuse → heller Schriftzug', () => {
  const src = R('43-view-pet.js'); const a = src.indexOf('function shellHsl'), b = src.indexOf('\n', src.indexOf('return v.join'));
  const ctx = {}; vm.createContext(ctx); vm.runInContext(src.slice(a, b + 1) + ';this.shellContrast=shellContrast;', ctx);
  assert.match(ctx.shellContrast('#ffd23f'), /--btnE:#9b6bff/);
  assert.match(ctx.shellContrast('#e0204a'), /--btnK:#ffd23f/);
  assert.match(ctx.shellContrast('#2a2f6a'), /--brandC:#efeaff/);
  assert.equal(ctx.shellContrast('#4fd9a8'), '');
  assert.equal(ctx.shellContrast('kaputt'), '');
});

test('Hintergrund-Preise: nur bekannte Hintergründe, nichts wird gratis', () => {
  const src = R('28-hintergrund-leben.js'); const all = R('12-data-items.js') + R('14-data-items-extra.js') + R('24-item-art-extra.js') + R('26-bg-pixelart.js') + R('27-deko-sammlung.js');
  const m = /const BG_PRICE = \{([\s\S]*?)\};/.exec(src)[1];
  [...m.matchAll(/(bg_[a-z_]+): (\d+)/g)].forEach(([, id, p]) => { assert.ok(all.includes("'" + id.replace(/^bg_px_/, 'bg_px_') + "'") || all.includes("'" + id.replace(/^bg_/, '') + "'") || all.includes(id.replace(/^bg_/, '')), 'unbekannt: ' + id); assert.ok(+p >= 100); });
});

function bgCtx() {
  const ctx = { Math, Uint8Array, Date, S: { settings: {}, ui: {} }, ITEMS: [], ITEM: {}, I(o) { ctx.ITEMS.push(o); }, BG_DRAW: {}, W: 80, H: 64, LCD_MODE: false, now: () => 0, logErr(w, e) { throw e; }, R() {}, P() {} };
  vm.createContext(ctx); vm.runInContext(R('28-hintergrund-leben.js').replace(/^const /gm, 'var ').replace(/^function /gm, 'function ') + ';', ctx); return ctx;
}
test('Tageszeit: Phasen passen zur Jahreszeit (Dezember früh dunkel, Juni lange hell), Entwickler-Schalter', () => {
  const c = bgCtx();
  assert.equal(c.bgPhase(new Date(2026, 11, 15, 12, 0)).ph, 'tag');
  assert.equal(c.bgPhase(new Date(2026, 11, 15, 17, 30)).ph, 'nacht');
  assert.equal(c.bgPhase(new Date(2026, 5, 21, 20, 0)).ph, 'tag');
  assert.equal(c.bgPhase(new Date(2026, 5, 21, 21, 30)).ph, 'abend');
  assert.equal(c.bgPhase(new Date(2026, 5, 21, 2, 0)).ph, 'nacht');
  c.S.ui.bgPhaseDev = 'abend'; assert.equal(c.bgPhase(new Date(2026, 5, 21, 12)).ph, 'abend');
  assert.equal(c.bgKind('bg_zimmer'), 'in'); assert.equal(c.bgKind('bg_stadt'), 'dark'); assert.equal(c.bgKind('bg_korallen'), 'water'); assert.equal(c.bgKind('bg_wiese'), 'out');
});
test('Tageszeit-Licht: Himmel wird nachts dunkel, graue Berge und Wiese bleiben (keine Verwechslung mit Himmel)', () => {
  const c = bgCtx(); const W = 80, H = 64, d = new Uint8ClampedArray(W * H * 4);
  const set = (x, y, [r, g, b]) => { const i = (y * W + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, y < 20 ? [143, 208, 255] : y < 44 ? [138, 138, 160] : [108, 200, 101]);
  const ctx2 = { getImageData: () => ({ data: d }), putImageData() {}, fillRect() {}, set fillStyle(v) {} };
  c.bgShade(ctx2, 'bg_berge', { ph: 'nacht', k: 1 }, 0);
  const px = (x, y) => [...d.slice((y * W + x) * 4, (y * W + x) * 4 + 3)];
  assert.ok(px(5, 5)[2] < 80, 'Himmel nachts dunkel');
  assert.ok(Math.abs(px(5, 30)[0] - Math.round(138 * .42)) <= 1, 'Berg nur abgedunkelt, nicht zu Himmel');
  assert.ok(px(5, 50)[1] < 200 && px(5, 50)[1] > 60, 'Wiese abgedunkelt');
});
test('Bewegte Ebenen und neue Zeichnungen: jede Ebene existiert, 6 Hintergründe nachgezeichnet, Schalter mit Standard an', () => {
  const c = bgCtx();
  Object.entries(c.BG_LIFE).forEach(([id, L]) => L.forEach(k => assert.equal(typeof c.BG_FX[k], 'function', id + ': ' + k)));
  ['bg_wiese', 'bg_wolken', 'bg_schnee', 'bg_kirsch', 'bg_insel', 'bg_zimmer'].forEach(id => assert.equal(typeof c.BG_DRAW[id], 'function', id));
  const st = R('84-view-settings.js'); assert.match(st, /k === 'bgTod' \|\| k === 'bgMove' \|\| k === 'upgNotes'\) \{ s\[k\] = s\[k\] === false; \}/);
  assert.match(R('34-lcd.js'), /bgLife\(ctx, bgId, FRAME\)/);
  c.S.ui.bgSeasonDev = 'winter'; assert.equal(c.bgSeasonOf(), 'winter');
});

test('Gehäuse: Effekte für Premium, Charakter für Fast-Doppel, 5 neue Gehäuse, Muster „deutlich“', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src/css/67-geraet.css'), 'utf8');
  ['sh_holo', 'sh_gold', 'sh_galaxie', 'sh_lava', 'sh_geist', 'sh_bonbon', 'sh_alien', 'sh_qualle', 'sh_tiefsee', 'sh_drache', 'sh_kirsche', 'sh_kristall', 'sh_silber',
   'sh_winter', 'sh_arcade', 'sh_holz', 'sh_camo', 'sh_metall'].forEach(id => assert.match(css, new RegExp(`data-shell="${id}"`), id));
  assert.match(css, /prefers-reduced-motion/);
  const data = R('14-data-items-extra.js'); ['sh_winter', 'sh_arcade', 'sh_holz', 'sh_camo', 'sh_metall'].forEach(id => assert.match(data, new RegExp(`\\['${id}', '[^']+', \\d+, \\[`), id));
  const v = R('43-view-pet.js'); assert.match(v, /data-shell="\$\{esc\(sv\.id \|\| shellId \|\| ''\)\}"/); assert.match(v, /<div class="shellfx"><\/div>/); assert.match(v, /dv\.dataset\.shell = sv2\.id/);
  const d = R('84-geraet-design.js'); // v3.348: designSheet zog von 74 nach 84 assert.match(d, /data-dspk/); assert.match(d, /st\.shellPrintStrongBy = orig\.shellPrintStrongBy/);
});

test('Neue Upgrades: 8 Stück mit Bild und Gruppe, Wirkung im Code, Meldung einmal am Tag', () => {
  const U = R('46-upgrades.js');
  const ids = ['pinnwand', 'weckglocke', 'serienschild', 'feder', 'spruchbuch', 'albumdeluxe', 'kletterseil', 'jukebox'];
  ids.forEach(id => assert.match(U, new RegExp(`\\['${id}', '[^']+', \\d+, '\\w+', \\[`), id));
  const spr = /Object\.assign\(SPR, \{([\s\S]*?)\}\);/.exec(U)[1]; [...spr.matchAll(/(\w+): (\[[^\]]+\])/g)].forEach(([, n, g]) => { const a = JSON.parse(g); assert.equal(a.length, 10, n); a.forEach(r => assert.equal(r.length, 10, n)); });
  assert.match(R('41-game-logic.js'), /S\.shieldDays && S\.shieldDays\[k\]/, 'Serien-Schild in der Serie');
  assert.match(R('71-patches-v2.80.js'), /has\('albumdeluxe'\) \? 20 : STK_MAX/);
  assert.match(R('65-welt-ausflug.js'), /has\('kletterseil'\) \? 1\.45 : 1/);
  assert.match(R('84-view-settings.js'), /filter\(songAllowed\)/);
  assert.match(R('62-sprueche.js'), /has\('spruchbuch'\)\) pool\.push\('witz', 'gamer'\)/);
  ['33-simulation-xp.js', '34-lcd.js', '52-garden-case-prints.js', '61-training-cuddle.js', '51-steps-health.js', '85-view-games.js'].forEach(f => assert.match(R(f), /upgUse\('/, f));
  // upgUse: zählt, meldet nur beim ersten Mal am Tag
  const toasts = []; const ctx = { S: { settings: {}, owned: { napf: 1 } }, has: id => !!ctx.S.owned[id], dkey: () => '2026-12-01', toast: t => toasts.push(t), setTimeout: f => f(), logErr(w, e) { throw e; }, SPR: {}, ITEMS: [], ITEM: {}, I() {}, SONGS: {}, setInterval() {} };
  vm.createContext(ctx); vm.runInContext(U + ';this.upgUse=upgUse;this.upgUsedToday=upgUsedToday;', ctx);
  assert.equal(ctx.upgUse('napf'), true); ctx.upgUse('napf'); ctx.upgUse('napf'); assert.equal(ctx.upgUsedToday('napf'), 3); assert.equal(toasts.length, 1);
  assert.equal(ctx.upgUse('klee'), false, 'nicht gekauft = keine Wirkung');
  ctx.S.settings.upgNotes = false; ctx.S.owned.seife = 1; ctx.upgUse('seife'); assert.equal(toasts.length, 1, 'Meldungen aus');
});

test('Sticker-Sammlung: Sets nur mit existierenden Stickern, Belohnungen nicht kaufbar, Reaktion und Ort-Sprüche verdrahtet', () => {
  const A = R('80-sticker-sammlung.js'), D = R('71-patches-v2.80.js') + R('15-data-sticker-pixel.js');
  const sets = /const STK_SETS = \[([\s\S]*?)\n\];/.exec(A)[1];
  [...sets.matchAll(/'(sticker_[a-z0-9_]+)'/g)].forEach(([, id]) => { assert.ok(D.includes(`id: '${id}'`), 'Set-Sticker fehlt: ' + id); assert.ok(!D.includes(`alt: 1, id: '${id}'`), 'aussortierter Sticker im Set: ' + id); });
  ['streak7', 'done100', 'ach25'].forEach(r => { assert.match(R('15-data-sticker-pixel.js'), new RegExp(`reward: '${r}'`)); assert.match(A, new RegExp(`${r}: \\{n:`)); });
  assert.match(D, /s\.reward \? '<span class="stkpr">Belohnung<\/span>'/);
  assert.match(D, /stkReact\(added\)/); assert.match(D, /stkPixelImg\(s, src\)/);
  const P = R('62-sprueche.js'); assert.match(P, /SAY\.sticker = \[/); assert.match(P, /pool\.push\('bgt_' \+ th\)/);
  const th = /const BG_THEME = \{([\s\S]*?)\n\};/.exec(P)[1]; [...th.matchAll(/(\w+): \[/g)].forEach(([, k]) => assert.match(P, new RegExp(`SAY\\.bgt_${k} = \\[`), k));
  assert.match(R('84-view-settings.js'), /k === 'stkPixel'\) \{ s\.stkPixel = s\.stkPixel !== true; \}/); /* v3.258: Pixel-Sticker Standard aus */
});

test('Neue Hintergründe: 6 Szenen mit Zeichnung, Art und Ort; Adventskerzen nach Kalender', () => {
  const c = bgCtx(); const ids = ['bg_advent', 'bg_werkstatt', 'bg_bahnhof', 'bg_gewaechshaus', 'bg_leuchtturm', 'bg_retrozimmer'];
  ids.forEach(id => { assert.equal(typeof c.BG_DRAW[id], 'function', id); assert.ok(c.ITEMS.some(i => i.id === id && i.type === 'bg' && i.price >= 200), id); });
  assert.equal(c.bgKind('bg_bahnhof'), 'dark'); assert.equal(c.bgKind('bg_advent'), 'in'); assert.equal(c.bgKind('bg_leuchtturm'), 'out');
  const L = d => c.adventLit(new Date(d + 'T12:00'));
  assert.equal(L('2026-11-28'), 0); assert.equal(L('2026-11-29'), 1); assert.equal(L('2026-12-13'), 3); assert.equal(L('2026-12-20'), 4); assert.equal(L('2027-01-05'), 4); assert.equal(L('2027-03-01'), 0);
  assert.equal(L('2023-12-24'), 4, '24.12. am Sonntag = 4. Advent'); assert.equal(L('2023-12-03'), 1);
  const th = R('62-sprueche.js'); ids.forEach(id => assert.ok(th.includes(`'${id}'`), 'Ort-Sprüche: ' + id));
});
