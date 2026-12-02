'use strict';
/* Zeitablauf simulate()/stepSim (33-simulation-xp.js, v3.255) und Zahlen-Hygiene sanitizeState (30-state.js) – ohne jsdom.
   Die Quelle läuft in einer kleinen VM mit Platzhaltern für alles, was nicht zum Zeitablauf gehört. Zufall: fester Startwert (SIM_RNG). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8');
const SIM = read('33-simulation-xp.js');

const H = 36e5, D = 864e5;
const T0 = new Date(2026, 10, 26, 12, 0, 0).getTime(); // Do 26.11.2026 12:00 – „jetzt“
const mulberry = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function world({ nowT = T0, seed = 1, pet = {}, S = {} } = {}) {
  const pad = n => String(n).padStart(2, '0'), fmtD = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const ctx = {
    Date, Math, JSON, Object, Number, String, Array, isFinite, console,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), pad, fmtD, now: () => ctx._now, dkey: () => fmtD(new Date(ctx._now)),
    has: () => false, upgUse: () => false, track: (k, d) => ctx._ev.push({ k, ...d }), sfx() {}, stopMusic() {}, psnd: undefined,
    speciesGeo: () => ({ blob: true, rx: 4, ry: 4, hy: -4, brx: 5, bry: 5 }), logErr: (w, e) => ctx._log.push(w + ': ' + e),
    window: {}, ITEM: {}, RAR: {}, STAGE_XP: [0, 0, 40, 160, 360, 640, 1000, 1500, 2100, 2900, 4000], XP_MULT_CAP: 2, PLAY_XP_CAP: 60,
    _now: nowT, _ev: [], _log: [],
  };
  vm.createContext(ctx);
  vm.runInContext(SIM + `
    ;this.simulate = simulate; this.stepSim = stepSim; this.setRng = f => { SIM_RNG = f; }; this.AWAY_SAFE_H = AWAY_SAFE_H; this.SIM_MAX_DAYS = SIM_MAX_DAYS;
    this.takeCoins = takeCoins; this.addCoins = addCoins; this.setS = s => { S = s; }; this.getS = () => S; var S = null, anim = null;`, ctx);
  const p = Object.assign({ name: 'Pixi', stage: 3, xp: 200, dead: false, line: 'blob', st: { hunger: 80, fun: 80, hygiene: 100, energy: 90, health: 100, discipline: 20 },
    weight: 14, sick: false, sleeping: false, lightOff: false, poops: [], dirt: [], care: 0, careSinceEvo: 0, fakeCall: false, poopT: 0, frozenUntil: 0, vitaminUntil: 0,
    lightMiss: 0, nightMistake: '', lastTick: nowT, lastRobot: nowT }, pet);
  ctx.setS(Object.assign({ pet: p, hard: {}, settings: { bed: 22, wake: 7 }, stats: { poops: 0, deaths: 0, coinsEarned: 0 }, coins: 100, lastActive: nowT, petPause: false, trip: null, focus: null }, S));
  ctx.setRng(mulberry(seed));
  return ctx;
}

test('Lange Pause (5 Tage): komplette Zeit in EINEM Aufruf nachgerechnet, geschwächt aber lebendig (Urlaubsschutz)', () => {
  const w = world({ nowT: T0, pet: { lastTick: T0 - 5 * D }, S: { lastActive: T0 - 5 * D } });
  w.simulate(T0);
  const p = w.getS().pet;
  assert.equal(p.lastTick, T0 - (T0 - (T0 - 5 * D)) % 6e5, 'nichts bleibt liegen');
  assert.equal(p.dead, false); assert.equal(p.weak, true); assert.equal(p.st.health, 5); assert.equal(p.st.hunger, 0);
});

test('Pause länger als der Urlaubsschutz (9 Tage): stirbt erst NACH 7 Tagen, Ursache Hunger', () => {
  const start = T0 - 9 * D;
  const w = world({ pet: { lastTick: start }, S: { lastActive: start } });
  w.simulate(T0);
  const p = w.getS().pet;
  assert.equal(p.dead, true); assert.equal(p.cause, 'Hunger');
  assert.ok(p.died >= start + w.AWAY_SAFE_H * H, 'nicht vor Ablauf des Schutzes'); assert.ok(p.died < start + w.AWAY_SAFE_H * H + 12 * H, 'kurz danach');
});

test('Pixelmonster-Pause: Zeit steht still, nichts sinkt', () => {
  const w = world({ pet: { lastTick: T0 - 3 * D }, S: { petPause: { since: T0 - 3 * D } } });
  w.simulate(T0); const p = w.getS().pet;
  assert.equal(p.st.hunger, 80); assert.equal(p.lastTick, T0);
});

test('Uhr zurückgestellt (lastTick 2 Tage in der Zukunft): nicht einfrieren, ab jetzt weiter – und protokolliert', () => {
  const w = world({ pet: { lastTick: T0 + 2 * D } });
  w.simulate(T0); assert.equal(w.getS().pet.lastTick, T0);
  assert.ok(w._log.some(l => l.startsWith('sim:uhr')));
  w.simulate(T0 + 2 * H); assert.ok(w.getS().pet.st.hunger < 80, 'zwei Stunden später läuft die Zeit wieder');
});

test('Sehr lange weg (60 Tage): höchstens SIM_MAX_DAYS werden gerechnet, lastTick ist danach „jetzt“', () => {
  const w = world({ pet: { lastTick: T0 - 60 * D }, S: { lastActive: T0 - 60 * D } });
  w.simulate(T0); const p = w.getS().pet;
  assert.equal(p.dead, true, 'Schutz (7 Tage ab letztem Besuch) längst abgelaufen');
  assert.ok(p.died >= T0 - w.SIM_MAX_DAYS * D, 'gerechnet wird erst ab ' + w.SIM_MAX_DAYS + ' Tagen vor jetzt');
  const w2 = world({ pet: { lastTick: T0 - 60 * D }, S: { petPause: false, lastActive: T0 } }); // „aktiv“ (geschützt): läuft durch bis jetzt
  w2.simulate(T0); assert.ok(Math.abs(w2.getS().pet.lastTick - T0) < 6e5); assert.equal(w2.getS().pet.dead, false);
});

test('Fester Zufall: gleicher Startwert → gleiches Ergebnis (Häufchen, Krankheit, Anrufe)', () => {
  const run = seed => { const w = world({ seed, pet: { lastTick: T0 - 20 * H, st: { hunger: 100, fun: 100, hygiene: 30, energy: 100, health: 100, discipline: 0 } } }); w.simulate(T0); const p = w.getS().pet; return JSON.stringify([p.poops, p.sick, p.fakeCall, p.poopT, p.st]); };
  assert.equal(run(7), run(7)); assert.equal(run(42), run(42));
});

test('Kaputte Werte: lastTick NaN → keine Endlosschleife, kein NaN in Bedürfnissen', () => {
  const w = world({ pet: { lastTick: NaN } });
  w.simulate(T0); const p = w.getS().pet;
  assert.equal(p.lastTick, T0); Object.values(p.st).forEach(v => assert.ok(Number.isFinite(v)));
});

test('Münzen: takeCoins/addCoins mit NaN ändern nichts', () => {
  const w = world(); w.getS().coins = 50;
  assert.equal(w.takeCoins(NaN), 0); assert.equal(w.addCoins(NaN), 0); assert.equal(w.getS().coins, 50);
  assert.equal(w.takeCoins(80), 50); assert.equal(w.getS().coins, 0, 'nie unter 0');
});

test('sanitizeState repariert NaN, Infinity, negative und zu große Werte', () => {
  const src = read('30-state.js'); const m = src.match(/function sanitizeState\(st\) \{[\s\S]*?\n\}\n/);
  assert.ok(m, 'sanitizeState gefunden');
  const ctx = { Math, Number, Array, Object, Date, Infinity }; vm.createContext(ctx); vm.runInContext(m[0] + ';this.f = sanitizeState;', ctx);
  const st = { coins: NaN, pet: { stage: 14, xp: -5, weight: Infinity, bond: 3, st: { hunger: NaN, fun: 140, health: -3 }, poops: null }, hotel: [{ stage: 2.6, st: { fun: 'x' } }], stats: { coinsEarned: Infinity, games: 3 }, events: new Array(40010).fill({}) };
  const n = ctx.f(st);
  assert.ok(n >= 10, 'Anzahl ' + n);
  assert.equal(st.coins, 0); assert.equal(st.pet.stage, 10); assert.equal(st.pet.xp, 0); assert.equal(st.pet.weight, 5); assert.equal(st.pet.bond, 3);
  assert.deepEqual({ ...st.pet.st }, { hunger: 50, fun: 100, health: 0 }); assert.ok(Array.isArray(st.pet.poops) && st.pet.poops.length === 0);
  assert.equal(st.hotel[0].stage, 3); assert.equal(st.hotel[0].st.fun, 50); assert.equal(st.stats.coinsEarned, 0); assert.equal(st.stats.games, 3);
  assert.equal(st.events.length, 40000);
  const ok = { coins: 12, pet: { stage: 2, xp: 40, weight: 8, st: { hunger: 50 }, poops: [], dirt: [] }, stats: { games: 1 } };
  assert.equal(ctx.f(ok), 0, 'gesunder Stand bleibt unberührt');
});
