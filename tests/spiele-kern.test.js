'use strict';
/* v3.315 Spiel-Kern (src/js/85-spiele-kern.js): Doppelstart-Sperre, Bereit-/Pause-Schicht, Auto-Pause im Hintergrund,
   Sitzungsende beim Schließen, Statistik und Medaillen, Fangen ohne „Durchfliegen“ bei Pixel-Regen, Snake-Pause. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
// Spiel des Tages hängt vom Datum ab – für die übrigen Tests fest auf ein unerreichbares Ziel setzen (v3.320)
async function app() { const a = bootApp(); cleanup.push(a); await a.ready(); a.ev(`S.pet = newPet('glut'); S.pet.stage = 2; S.pet.dead = false; S.pet.st.energy = 100; S.gameDaily = {d: dkey(), id: 'snake', target: 9999, done: false}; null`); return a; }
const $ = (a, id) => a.w.document.getElementById(id);
const tap = (a, el) => el.dispatchEvent(new a.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true }));

test('Pixel-Regen: Fangen prüft den ganzen Weg im Bild – schnelles Essen fliegt nicht mehr durch', async () => {
  const a = await app();
  assert.equal(a.ev('catchHit(70, 95, 40, 45)'), true, 'springt in einem Bild über die ganze Fangzone (78–92) → gefangen');
  assert.equal(a.ev('catchHit(80, 84, 40, 45)'), true, 'mitten in der Zone');
  assert.equal(a.ev('catchHit(60, 70, 40, 45)'), false, 'noch über der Zone');
  assert.equal(a.ev('catchHit(93, 99, 40, 45)'), false, 'schon darunter');
  assert.equal(a.ev('catchHit(70, 95, 10, 60)'), false, 'seitlich daneben');
  assert.ok(a.ev('CATCH_VMAX') > 0 && a.ev('CATCH_VMAX') < 5, 'Tempo hat einen Deckel');
});

test('Doppelter Start: zweiter Aufruf direkt danach zieht keine Energie und startet keine zweite Sitzung', async () => {
  const a = await app();
  a.ev(`startGame('catch')`); const tok = a.ev('GK.tok');
  a.ev(`startGame('catch')`);
  assert.equal(a.ev('S.pet.st.energy'), 90, 'nur einmal 10 Energie');
  assert.equal(a.ev('GK.tok'), tok, 'dieselbe Sitzung');
  a.ev('closeModal()');
  assert.equal(a.ev('GK.id'), null, 'Schließen beendet die Sitzung');
  assert.deepEqual(a.jsErrors, []);
});

test('Bereit-Schicht: Spiel ruht bis zum Tippen, Pause-Knopf und Hintergrund pausieren, Tippen setzt fort', async () => {
  const a = await app();
  a.ev(`startGame('catch')`);
  const ov = $(a, 'gov');
  assert.ok(ov && !ov.hidden, 'Bereit-Schicht sichtbar');
  assert.match(ov.textContent, /TIPPEN ZUM STARTEN/);
  assert.equal(a.ev('GK.hold'), 'ready');
  await sleep(150);
  assert.ok(a.ev('GK.waiting') !== null, 'Schleife wartet');
  tap(a, ov); assert.equal(a.ev('GK.hold'), null); assert.ok(ov.hidden);
  await sleep(120);
  $(a, 'gpause').click();
  assert.equal(a.ev('GK.hold'), 'pause'); assert.ok(!ov.hidden); assert.match(ov.textContent, /PAUSE/);
  tap(a, ov); assert.equal(a.ev('GK.hold'), null);
  // App geht in den Hintergrund → automatische Pause
  Object.defineProperty(a.w.document, 'hidden', { configurable: true, get: () => true });
  a.w.document.dispatchEvent(new a.w.Event('visibilitychange'));
  assert.equal(a.ev('GK.hold'), 'pause', 'Auto-Pause im Hintergrund');
  Object.defineProperty(a.w.document, 'hidden', { configurable: true, get: () => false });
  // Leertaste setzt fort, P pausiert
  a.w.dispatchEvent(new a.w.KeyboardEvent('keydown', { code: 'Space' })); assert.equal(a.ev('GK.hold'), null);
  a.w.dispatchEvent(new a.w.KeyboardEvent('keydown', { code: 'KeyP' })); assert.equal(a.ev('GK.hold'), 'pause');
  a.ev('closeModal()'); await sleep(100);
  assert.equal(a.ev('GK.id'), null);
  assert.deepEqual(a.jsErrors, []);
});

test('Statistik und Medaillen: Rekord-Vergleich, einmaliger Bonus, ältere Rekorde werden übernommen', async () => {
  const a = await app();
  a.ev('S.stats.bestSlice = 12; S.gameStats = {}; null');
  assert.equal(a.ev(`gkStat('slice').best`), 12, 'alter Rekord aus S.stats übernommen');
  const c0 = a.ev('S.coins');
  const r1 = a.ev(`gkRecord('slice', 20)`);
  assert.equal(r1.rec, true); assert.equal(r1.prev, 12); assert.equal(r1.newMedal, 1); assert.equal(r1.bonus, 5);
  assert.equal(a.ev('S.coins') - c0, 5, 'Bronze-Bonus gutgeschrieben');
  const r2 = a.ev(`gkRecord('slice', 18)`);
  assert.equal(r2.rec, false); assert.equal(r2.newMedal, 0); assert.equal(r2.bonus, 0, 'Bonus nur einmal');
  const r3 = a.ev(`gkRecord('slice', 90)`);
  assert.equal(r3.newMedal, 3); assert.equal(r3.bonus, 30, 'Silber + Gold auf einmal');
  const o = a.ev(`S.gameStats.slice`);
  assert.deepEqual([o.plays, o.best, o.last, o.total, o.medal], [3, 90, 90, 128, 3]);
  assert.equal(a.ev('S.stats.bestSlice'), 90);
  assert.equal(a.ev(`gkNextGoal('slice')`), null, 'alle Medaillen');
  a.ev('checkAch(); null');
  assert.ok(a.ev(`!!S.ach.medal1 && !!S.ach.gold1`), 'Erfolge „Auf dem Treppchen“ und „Goldene Pfote“');
  assert.deepEqual(a.jsErrors, []);
});

test('Ergebnis-Fenster zeigt neuen Rekord mit altem Bestwert und die neue Medaille', async () => {
  const a = await app();
  a.ev(`S.stats.bestCatch = 4; startGame('catch')`);
  a.ev(`S.stats.bestCatch = 12; gameResult('catch', 'Pixel-Regen', '12 Punkte', 24, 10, 5, {score: 12}); null`);
  const txt = a.w.document.getElementById('mbody').textContent;
  assert.match(txt, /NEUER REKORD/); assert.match(txt, /vorher 4/); assert.match(txt, /Bronze-Medaille/);
  assert.match(txt, /Nächstes Ziel: Silber ab 35/);
  assert.equal(a.ev('GK.id'), null, 'Sitzung nach dem Ergebnis beendet');
  a.ev('closeModal(); gamesModal()');
  assert.match(a.w.document.getElementById('mbody').textContent, /Rekord 12 · 1× gespielt/);
  a.ev('closeModal()');
  assert.deepEqual(a.jsErrors, []);
});

test('Pixel-Snake: Pause im Hintergrund, Fortsetzen per Steuerkreuz', async () => {
  const a = await app();
  a.ev(`startGame('snake')`);
  assert.equal(a.ev('snkActive()'), true);
  a.ev('snkStart()'); await sleep(50);
  assert.equal(a.ev('_snk.phase'), 'ready');
  Object.defineProperty(a.w.document, 'hidden', { configurable: true, get: () => true });
  a.w.document.dispatchEvent(new a.w.Event('visibilitychange'));
  Object.defineProperty(a.w.document, 'hidden', { configurable: true, get: () => false });
  assert.equal(a.ev('_snk.phase'), 'pause');
  const len = a.ev('_snk.g.snake[0].x'); await sleep(400);
  assert.equal(a.ev('_snk.g.snake[0].x'), len, 'in der Pause bewegt sich nichts');
  a.ev(`snkKey('up')`); assert.equal(a.ev('_snk.phase'), 'ready', 'Steuerkreuz setzt fort (mit Bereit-Phase)');
  a.ev('snkQuit()');
  assert.equal(a.ev('snkActive()'), false); assert.equal(a.ev('GK.id'), null);
  assert.deepEqual(a.jsErrors, []);
});

test('v3.316 Spielgefühl: Serie bei Pixel-Regen, Perfekt-Serie bei Stick Bridge, Medaillen-Summe', async () => {
  const a = await app();
  assert.deepEqual([0, 7, 8, 19, 20, 50].map(n => a.ev(`catchMult(${n})`)), [1, 1, 2, 2, 3, 3]);
  assert.equal(a.ev('catchGain(false, 0)'), 1, 'erstes Essen: 1 Punkt');
  assert.equal(a.ev('catchGain(false, 7)'), 2, 'das 8. Essen der Serie zählt doppelt');
  assert.equal(a.ev('catchGain(true, 19)'), 15, 'Gold in der ×3-Serie');
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(n => a.ev(`sbRunBonus(${n})`)), [0, 0, 1, 2, 3, 3]);
  a.ev(`S.gameStats = {}; gkRecord('bridge', 16); null`);
  assert.equal(a.ev('JSON.stringify(gkMedalTotal())'), JSON.stringify({ have: 2, max: 15 }));
  a.ev('gamesModal()'); assert.match(a.w.document.getElementById('mbody').textContent, /Medaillen: 2 von 15/); a.ev('closeModal()');
  assert.deepEqual(a.jsErrors, []);
});

test('v3.316 Pixel-Regen läuft nach dem Start und endet ohne Fehler', async () => {
  const a = await app();
  a.ev(`startGame('catch')`);
  a.w.document.getElementById('gov').dispatchEvent(new a.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
  await sleep(600);
  assert.match(a.w.document.getElementById('ghud1').textContent, /PUNKTE \d+/);
  assert.match(a.w.document.getElementById('ghud2').textContent, /♥/);
  a.ev('closeModal()'); await sleep(100);
  assert.deepEqual(a.jsErrors, []);
});

test('v3.320 Spiel des Tages: Ziel nach Können, einmaliger Bonus, Anzeige', async () => {
  const a = await app();
  a.ev(`S.gameDaily = null; S.gameStats = {}; null`);
  const ids = a.ev('JSON.stringify(Object.keys(GAME_META))');
  const o = a.ev('JSON.stringify(gkDaily())'); const d = JSON.parse(o);
  assert.ok(JSON.parse(ids).includes(d.id), 'ein bekanntes Spiel'); assert.equal(d.done, false);
  assert.equal(a.ev(`gkDailyPick('2026-12-05') === gkDailyPick('2026-12-05')`), true, 'gleicher Tag → gleiches Spiel');
  const picks = new Set(); for (let i = 1; i <= 28; i++) picks.add(a.ev(`gkDailyPick('2026-02-${String(i).padStart(2, '0')}')`));
  assert.ok(picks.size >= 4, 'über einen Monat wechseln die Spiele');
  // Ziel: Anfänger → Bronze, Könner → 70 % des Rekords, nie über Gold
  assert.equal(a.ev(`gkDailyTarget('bridge')`), 6);
  a.ev(`S.stats.bestBridge = 20; null`); assert.equal(a.ev(`gkDailyTarget('bridge')`), 14);
  a.ev(`S.stats.bestBridge = 500; null`); assert.equal(a.ev(`gkDailyTarget('bridge')`), 30);
  a.ev(`S.gameDaily = {d: dkey(), id: 'catch', target: 10, done: false}; null`);
  const c0 = a.ev('S.coins');
  assert.equal(a.ev(`gkRecord('catch', 9).daily`), 0, 'knapp verfehlt');
  assert.equal(a.ev(`gkRecord('catch', 11).daily`), 10, 'geschafft');
  assert.equal(a.ev(`gkRecord('catch', 30).daily`), 0, 'nur einmal am Tag');
  assert.equal(a.ev(`gkRecord('slice', 99).daily`), 0, 'anderes Spiel zählt nicht');
  assert.equal(a.ev('S.stats.dailyGames'), 1);
  assert.ok(a.ev('S.coins') - c0 >= 10);
  a.ev('gamesModal()');
  const txt = a.w.document.getElementById('mbody').textContent;
  assert.match(txt, /SPIEL DES TAGES/); assert.match(txt, /geschafft/);
  assert.ok(a.w.document.querySelector('.gamecard.gtoday[data-game="catch"]'), 'Karte des Tages hervorgehoben');
  a.ev('closeModal()');
  a.ev(`S.gameDaily.d = '2000-01-01'; null`); assert.notEqual(a.ev('gkDaily().d'), '2000-01-01', 'neuer Tag → neues Ziel');
  assert.deepEqual(a.jsErrors, []);
});

test('v3.321 Ergebnis-Fenster: „Nochmal“ zeigt die Kosten und ist ohne Energie gesperrt', async () => {
  const a = await app();
  a.ev(`S.pet.st.energy = 50; gameResult('bridge', 'Stick Bridge', '3 Punkte', 6, 6, 3, {score: 3}); null`);
  let b = a.w.document.getElementById('again');
  assert.match(b.textContent, /−10 Energie/); assert.equal(b.disabled, false);
  a.ev(`S.pet.st.energy = 4; gameResult('bridge', 'Stick Bridge', '3 Punkte', 6, 6, 3, {score: 3}); null`);
  b = a.w.document.getElementById('again');
  assert.equal(b.disabled, true, 'zu müde → gesperrt');
  assert.match(a.w.document.getElementById('mbody').textContent, /Zu müde für noch eine Runde/);
  a.ev('closeModal()');
  assert.deepEqual(a.jsErrors, []);
});
