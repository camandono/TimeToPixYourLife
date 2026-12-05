'use strict';
/* v3.335 (Ideen-Runde 1 · D2.1): Verstecktes Holzpferd (66-holzpferd.js) – 12 Orte, höchstens 1× pro Tag, Belohnung, still an verbotenen Orten. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true;
    S.saga.trojan = true; S.saga.flags.trojanAt = now() - 864e5; S.coins = 100; S.ui.tab = 'shop'; renderView(); null`);
  return a;
}
const tick = a => a.ev(`horseTick(() => 0)`);   // Zufall 0 = erscheint, wenn erlaubt

test('Erst ab Kapitel 2 (Trojaner), höchstens einmal pro Tag, Plan: 3 Tage täglich, dann alle 2–3 Tage', async () => {
  const a = await app();
  a.ev(`S.saga.trojan = false; null`); assert.equal(tick(a), null, 'vor Kapitel 2 nie');
  a.ev(`S.saga.trojan = true; null`); assert.equal(tick(a), 'shop');
  assert.equal(J(a, 'S.saga.flags.horseNext'), J(a, 'kAdd(dkey(), 1)'), 'frisch: morgen wieder');
  a.ev(`horseGone(true); null`); assert.equal(tick(a), null, 'heute nicht nochmal');
  a.ev(`S.saga.flags.trojanAt = now() - 5 * 864e5; S.saga.flags.horseDay = ''; S.saga.flags.horseNext = ''; null`);
  assert.equal(tick(a), 'shop'); a.ev(`horseGone(true); null`);
  const d = J(a, `kDays(dkey(), S.saga.flags.horseNext)`); assert.ok(d === 2 || d === 3, 'später alle 2–3 Tage: ' + d);
});

test('Nie im Quest-Reiter, bei Snake, Fokus, Intro, in Spielen/anderen Fenstern; an den 12 Orten erlaubt', async () => {
  const a = await app();
  const reset = () => a.ev(`horseGone(true); S.saga.flags.horseDay = ''; S.saga.flags.horseNext = ''; null`);
  a.ev(`S.ui.tab = 'quests'; renderView(); null`); assert.equal(tick(a), null, 'Quest-Reiter');
  a.ev(`S.ui.tab = 'pet'; renderView(); S.focus = {t0: now()}; null`); assert.equal(tick(a), null, 'Fokus'); a.ev(`S.focus = null; null`);
  a.ev(`_snk = {}; null`); assert.equal(tick(a), null, 'Snake'); a.ev(`_snk = null; null`);
  a.ev(`_intro.on = true; null`); assert.equal(tick(a), null, 'Intro'); a.ev(`_intro.on = false; null`);
  a.ev(`openModal('Pixel-Regen', '<p>Spiel</p>'); null`); assert.equal(tick(a), null, 'Spiel/anderes Fenster'); a.ev(`closeModal(); null`);
  a.ev(`openModal('Neue Quest', '<p>x</p>'); null`); assert.equal(tick(a), null, 'Quest-Fenster'); a.ev(`closeModal(); null`);
  for (const [setup, id] of [[`S.ui.tab = 'pet'; renderView()`, 'pet'], [`S.ui.tab = 'more'; renderView()`, 'more'], [`settingsModal()`, 'settings'], [`openModal('Tagebuch', '<p>x</p>')`, 'diary'], [`openModal('Pixelmonster-Hotel', '<p>x</p>')`, 'hotel'], [`openModal('Statistik', '<div class="gbsum"></div>')`, 'games'], [`openModal('Statistik', '<p>x</p>')`, 'stats']]) {
    reset(); a.ev(`closeModal(); ${setup}; null`); assert.equal(tick(a), id, id);
  }
  assert.equal(J(a, 'Object.keys(HORSE_PLACES).length'), 12);
  // Ort verlassen → Pferd verschwindet leise
  a.ev(`closeModal(); S.ui.tab = 'quests'; renderView(); null`); tick(a);
  assert.equal(a.ev(`!!_hrs`), false);
});

test('Antippen: erstes +10, dann +5, höchstens 2 Belohnungen pro Tag, kein XP; 12/12 → Logbuch und Erfolg', async () => {
  const a = await app();
  const xp0 = a.ev('S.pet.xp');
  const find = id => a.ev(`horseShow({id: '${id}', host: document.getElementById('view')}, true); null`) || J(a, 'horseTap()');
  let r = find('shop'); assert.equal(r.coins, 10); assert.equal(r.n, 1);
  r = find('more'); assert.equal(r.coins, 5);
  r = find('pet'); assert.equal(r.coins, 0, 'dritte Belohnung am Tag: keine Münzen');
  assert.equal(a.ev('S.coins'), 115); assert.equal(a.ev('S.pet.xp'), xp0, 'kein XP');
  assert.match(J(a, `S.saga.log.filter(e => e.k === 'horse').map(e => e.txt).join('|')`), /1\/12[\s\S]*3\/12/);
  for (const id of ['stats', 'games', 'diary', 'ach', 'settings', 'hotel', 'album', 'rpcdesk', 'rpcupd']) find(id);
  assert.equal(J(a, 'horseFound().size'), 12);
  assert.ok(J(a, `S.saga.log.some(e => e.k === 'horse_all')`));
  a.ev(`checkAch(); null`); assert.ok(J(a, '!!S.ach.horses12'), 'Meta-Erfolg');
  assert.match(a.ev(`(() => { const d = document.createElement('div'); logRender(d); return d.innerHTML; })()`), /HOLZPFERDE 12\/12/);
});
