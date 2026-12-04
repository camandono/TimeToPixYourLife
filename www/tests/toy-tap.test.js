'use strict';
/* v3.165: Spielzeug antippen – jedes Spielzeug hat eine passende Mini-Animation (src/js/79-toy-tap.js),
   Töne nur, wo sie passen; Animation und Zeichnen dürfen nie abstürzen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.lastTick = now(); S.pet.sick = false; save = () => {}; null`);
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

test('Jedes Spielzeug hat einen Eintrag in TOYTAP', () => {
  const a = app();
  assert.deepEqual(J(a, `ITEMS.filter(i => i.type === 'toy' && !TOYTAP[i.id]).map(i => i.id)`), []);
  assert.deepEqual(J(a, `Object.keys(TOYTAP).filter(id => !ITEM[id] || ITEM[id].type !== 'toy')`), []);
});

test('Alle Töne der Spielzeug-Animationen gibt es (Name in sfx/Pixelmon-Geräuschen oder Frequenz)', () => {
  const a = app();
  const names = J(a, `[...new Set(Object.values(TOYTAP).flatMap(d => (d.snd || []).map(s => s[1])).filter(n => typeof n === 'string'))]`);
  const src = a.ev(`sfx.toString() + (typeof sfxPlay === 'function' ? sfxPlay.toString() : '') + LIFE_PS.join(' ')`); // v3.180: Tonnamen stehen in sfxPlay()
  for (const n of names) assert.ok(src.includes(`'${n}'`) || src.split(' ').includes(n) || src.includes(n), 'Ton fehlt: ' + n);
});

test('Antippen startet die Animation, verschiebt nur die Zeichnung und endet von selbst', () => {
  const a = app();
  const r = J(a, `(() => { const out = {}; toyShow('teddy'); toysOut(); const q = toyPhys('teddy', 0); q.id = 'teddy';
    out.play = toyTapPlay('teddy', q); out.running = !!q.tap; out.noneBefore = toyTapPose({}).dx === 0;
    out.fx = (() => { const c = document.createElement('canvas').getContext('2d'); toyTapFx(c, toyTapPose(q), 10, 40); return true; })();
    q.tap.t0 -= 5000; const p = toyTapPose(q); out.ended = p.st === null && !q.tap; return out; })()`);
  assert.equal(r.play, true); assert.equal(r.running, true); assert.equal(r.noneBefore, true); assert.equal(r.fx, true); assert.equal(r.ended, true);
});

test('Jede Animation läuft über die ganze Dauer ohne Fehler', () => {
  const a = app();
  const bad = J(a, `(() => { const bad = []; const c = document.createElement('canvas').getContext('2d');
    Object.entries(TOYTAP).forEach(([id, d]) => { const q = {x: 30, y: GROUND - 10, id}; try { for (let ms = 0; ms <= d.dur; ms += 40) {
      const k = d.dur ? ms / d.dur : 0, o = d.pose ? d.pose(k, ms, q) : {}; if (o.dx != null && !Number.isFinite(o.dx)) bad.push(id + ' dx'); if (o.dy != null && !Number.isFinite(o.dy)) bad.push(id + ' dy');
      if (d.fx) d.fx(c, k, ms, 30, GROUND - 10); } } catch (e) { bad.push(id + ': ' + e.message); } }); return bad; })()`);
  assert.deepEqual(bad, []);
});

test('Antippen im Zimmer: Ball fliegt weiter, andere Spielzeuge bekommen ihre Animation und zählen wie bisher', () => {
  const a = app();
  a.ev(`mode = 'normal'; toyShow('ball'); toyShow('ente' in ITEM ? 'ente' : 'quietscheente'); null`);
  const r = J(a, `(() => { const L = toysOut(); L.forEach((t, i) => { const q = toyPhys(t.id, i); q.id = t.id; });
    const ball = _toyP.ball, duck = _toyP.quietscheente; ball.x = 20; ball.y = GROUND - 10; duck.x = 50; duck.y = GROUND - 10;
    const hitBall = toyTapHit({x: ball.x + 5, y: ball.y + 5}); const vy = ball.vy;
    const hitDuck = toyTapHit({x: duck.x + 5, y: duck.y + 5});
    return {hitBall, vy, hitDuck, duckAnim: !!duck.tap, taps: S.stats.toyTaps}; })()`);
  assert.equal(r.hitBall, true); assert.ok(r.vy < 0); assert.equal(r.hitDuck, true); assert.equal(r.duckAnim, true); assert.equal(r.taps, 2);
});
