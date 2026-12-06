// Shop-Favoriten und Gehäuse-Muster als Option (v3.220) – Quelltext/VM, ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
test('„Nur neue“ ist raus, Favoriten-Knopf filtert und bleibt gespeichert', () => {
  const shop = R('80-view-shop.js');
  assert.doesNotMatch(shop, /NUR NEUE|shopNew/);
  assert.match(shop, /id="sfav"[^>]*>★ FAVORITEN<\/button>/);
  assert.match(shop, /if \(S\.ui\.shopFav\) \{ items = items\.filter\(i => shopIsFav\(i\.id\)\)/);
  assert.match(shop, /on\('#sfav', \(\) => \{ S\.ui\.shopFav = !S\.ui\.shopFav; sfx\('sel'\); save\(\); renderView\(\); \}\);/);
  assert.match(shop, /class="ifav \$\{shopIsFav\(id\) \? 'on' : ''\}" id="ifav" data-id="\$\{id\}"/, 'Stern im Item-Fenster');
  assert.match(shop, /sfavmark/, 'Stern auf der Karte');
  assert.match(R('30-state.js'), /shopFav: false/);
  assert.doesNotMatch(R('73-patches-v3.24-v3.38.js'), /shopNew/);
});
test('Favorit an/aus wird in S.shopFav gespeichert', () => {
  const src = R('80-view-shop.js'); const m = src.match(/const shopIsFav[^\n]*\nfunction shopFavToggle[^\n]*/)[0];
  let saved = 0; const ctx = { S: {}, save: () => saved++ }; vm.createContext(ctx); vm.runInContext(m + '\n;this.t = shopFavToggle; this.f = shopIsFav;', ctx);
  assert.equal(ctx.f('ball'), false); assert.equal(ctx.t('ball'), true); assert.equal(ctx.f('ball'), true); assert.equal(ctx.S.shopFav.ball, true);
  assert.equal(ctx.t('ball'), false); assert.equal(ctx.f('ball'), false); assert.equal(saved, 2);
});
test('Gehäuse-Muster: Standard neutral, wählbar für Ei und Konsole, Abbrechen setzt zurück', () => {
  const p = R('52-garden-case-prints.js');
  assert.match(p, /S\.settings\.shellPrint\) \|\| 'none'; if \(pick === 'none' \|\| \(pick !== 'auto' && !SHELL_THEMES\[pick\]\)\) return 'none';/);
  assert.match(R('43-view-pet.js'), /<div class="shellprint" style=/, 'nicht mehr nur Ei');
  const d = R('84-geraet-design.js'); // v3.348: designSheet zog von 74 nach 84
  assert.match(d, /data-dsp="\$\{k\}"/); assert.match(d, /tile\('none', 'Ohne', ''\)\}\$\{Object\.entries\(SHELL_THEMES\)/); assert.doesNotMatch(d, /'Passend: '/); // v3.257: Vorschau-Kacheln, je Gerät; v3.262: ohne „Passend“
  assert.match(d, /st\.shellPrintBy = orig\.shellPrintBy;/);
});
