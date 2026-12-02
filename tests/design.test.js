// Design-Runde (v3.201): leere Reiter thematisch – Quelltext-Prüfung ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const r = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('Quest-Brett, Gesucht-Plakate, Hauptquartier sind eingebunden und antippbar', () => {
  assert.match(r('src/js/44-view-quests.js'), /class="panel qboard"[\s\S]*id="addq2"/, 'Quest-Brett mit Knopf');
  const ar = r('src/js/45-view-arena.js');
  assert.match(ar, /arWanted\(true,/); assert.match(ar, /arWanted\(false,/); assert.match(ar, /class="arposter" data-addfoe=/, 'Plakat öffnet Anlegen');
  const mo = r('src/js/81-view-more.js');
  assert.match(mo, /return tutor\('more'\) \+ moreHero\(\)/); ['ach', 'mood', 'album'].forEach(id => assert.match(mo, new RegExp(`tile\\('${id}'`)));
  const css = r('src/css/50-v3-additions.css'); ['.qboard', '.arposter', '.mhq'].forEach(c => assert.ok(css.includes(c), c));
});

test('v3.214–3.218: Check-in-Thema, Truhe, Kauf-Fenster, Gegner-Steckbrief mit Name/Grund/Stärke', () => {
  assert.match(r('src/js/43-view-pet.js'), /w\.className = 'ciwrap ci-' \+ en/);
  assert.match(r('src/js/41-game-logic.js'), /openModal\('Glückstruhe', chestHtml\(coins, loot\)\)/);
  assert.match(r('src/js/80-view-shop.js'), /body\.classList\.add\('shopwin'\)/);
  const ar = r('src/js/45-view-arena.js');
  assert.match(ar, /const FOE_POWER = \[\['leicht', 'Leicht', \.7\], \['normal', 'Normal', 1\], \['zaeh', 'Zäh', 1\.6\]\]/);
  assert.match(ar, /if \(why\) f\.why = why;/); assert.match(ar, /f\.why \? `<p class="foewhy">/);
});
