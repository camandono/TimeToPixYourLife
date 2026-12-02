'use strict';
/* v3.270 Bruchstück-Physik (65-welt-zerstoerung-physik.js) – ohne jsdom: Datei in einer VM mit kleinen Ersatzfunktionen, echte Fallversuche. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');

function load(floor = 500) {
  const ctx = {
    Math, Object, Array, Map, performance: { now: () => 0 }, innerWidth: 1000, innerHeight: 800, _takt: { n: 0 },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), logErr() {}, czR: (a, b) => (a + b) / 2, walkSnd() {}, czDust() {}, czSlice: () => null, czPartOfPiece: p => ({ ref: p }),
    CZ_DMG: { pieceMax: 56, minArea: 260 }, otBotY: () => ctx.FLOOR, FLOOR: floor,
    czPolyRect: (w, h) => [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }],
    czSurf: () => null, czToLocal: () => ({ x: 0, y: 0 }), czPointIn: () => true, taktRect: () => ({ left: 0, right: 0, top: 0, width: 0 })
  };
  vm.createContext(ctx);
  vm.runInContext(R('js/65-welt-zerstoerung-physik.js') + ';this.api = { czPiecePhys, czRestCheck, czPhShape, czPhWorld, czPhEdgeAt, czMaterial, CZ_MTL, CZ_G };', ctx);
  return ctx;
}
const piece = (w, h, o = {}) => Object.assign({ w, h, x0: 400, y0: 100, x: 0, y: 0, rot: 0, vx: 0, vy: 0, vr: 0, rest: 0, m: 1, plats: [], src: null, cl: { style: {} } }, o);
function fall(ctx, p, sec = 9) { const C = { pieces: [p], recs: new Map() }; let t = 0; for (let i = 0; i < sec * 60 && !p.rest; i++) { t += 1 / 60; ctx.api.czPiecePhys(C, p, 1 / 60, t * 1000, []); } return { C, t }; }
const lowest = (ctx, p) => Math.max(...ctx.api.czPhWorld(p).V.map(v => v.y));

test('Form: Rechteck hat den Schwerpunkt in der Mitte und die richtige Fläche', () => {
  const c = load(), p = piece(60, 40); p.poly = c.czPolyRect(60, 40);
  const S = c.api.czPhShape(p); assert.ok(Math.abs(S.cx) < 1e-6 && Math.abs(S.cy) < 1e-6); assert.ok(Math.abs(S.area - 2400) < 1e-6); assert.ok(S.rg2 > 16);
});

test('Material nach Element: Glas, Metall, Karte, sonst Kunststoff; Tabelle mit allen Werten', () => {
  const c = load(), el = sel => ({ matches: s => s.split(',').some(x => x.trim() === sel) });
  assert.equal(c.api.czMaterial(el('canvas')), 'glass'); assert.equal(c.api.czMaterial(el('.coinbox')), 'metal'); assert.equal(c.api.czMaterial(el('.panel')), 'card'); assert.equal(c.api.czMaterial(el('.x')), 'plastic'); assert.equal(c.api.czMaterial(null), 'plastic');
  ['plastic', 'card', 'glass', 'metal'].forEach(k => { const m = c.api.CZ_MTL[k]; assert.ok(m.rho > 0 && m.e >= 0 && m.e < 1 && m.mu > 0 && m.brk > 0 && m.snd, k); });
});

test('Fall: ein Rechteck landet auf dem Boden und bleibt dort liegen (Unterkante = Boden)', () => {
  const c = load(500), p = piece(60, 40); p.poly = c.czPolyRect(60, 40);
  const { t } = fall(c, p); assert.equal(p.rest, 1, 'kam nicht zur Ruhe'); assert.ok(t < 6, 'zu spät: ' + t);
  assert.ok(Math.abs(lowest(c, p) - 500) < 3, 'Unterkante ' + lowest(c, p)); assert.equal(p.vx, 0); assert.equal(p.vy, 0);
});

test('Fall schräg und mit Drall: kommt zur Ruhe, schwebt nicht und versinkt nicht, bleibt im Bild', () => {
  [[.6, 1.5], [-.9, -2], [1.2, 0], [0, 3]].forEach(([rot, vr]) => {
    const c = load(500), p = piece(80, 30, { rot, vr, vx: 60 }); p.poly = c.czPolyRect(80, 30);
    fall(c, p, 12); assert.equal(p.rest, 1, `rot ${rot}: nicht zur Ruhe`);
    const lo = lowest(c, p); assert.ok(Math.abs(lo - 500) < 6, `rot ${rot}: Unterkante ${lo}`);
    const W = c.api.czPhWorld(p); assert.ok(W.x1 > -1 && W.x2 < 1001, `rot ${rot}: außerhalb`);
  });
});

test('Dreieck (zerschnittenes Stück) liegt stabil auf zwei Ecken, nicht auf einer Spitze', () => {
  const c = load(500), p = piece(60, 60, { rot: .3 }); p.poly = [{ x: 0, y: 0 }, { x: 60, y: 60 }, { x: 0, y: 60 }];
  fall(c, p, 12); assert.equal(p.rest, 1);
  const V = c.api.czPhWorld(p).V, lo = lowest(c, p), onFloor = V.filter(v => lo - v.y < 2).length;
  assert.ok(onFloor >= 2, 'liegt nur auf ' + onFloor + ' Ecke(n)'); assert.ok(Math.abs(lo - 500) < 6);
});

test('Auflage prüfen: bleibt liegen, solange der Boden da ist; fällt wieder, wenn er wegfällt', () => {
  const c = load(500), p = piece(60, 40); p.poly = c.czPolyRect(60, 40); fall(c, p); assert.equal(p.rest, 1);
  const C = { pieces: [p], recs: new Map() }; let fell = false;
  for (let i = 0; i < 8; i++) fell = c.api.czRestCheck(C, p, 1, 1000 + i, []) || fell; assert.equal(fell, false, 'ohne Grund losgelassen'); assert.equal(p.rest, 1);
  c.FLOOR = 800; for (let i = 0; i < 8 && !fell; i++) fell = c.api.czRestCheck(C, p, 1, 2000 + i, []); assert.equal(fell, true, 'schwebt weiter'); assert.equal(p.rest, 0);
  fall(c, p); assert.equal(p.rest, 1); assert.ok(Math.abs(lowest(c, p) - 800) < 6, 'fällt auf den neuen Boden: ' + lowest(c, p));
});

test('Verdrahtung: czWorld ruft Physik und Auflagen-Prüfung, alte Fall-Zeile ist weg', () => {
  const Z = require('./helpers/zerstoerung-src').czSource();
  assert.match(Z, /czPiecePhys\(C, p, dt, ts, restingPieces\);/); assert.match(Z, /if \(!czRestCheck\(C, p, dt, ts, restingPieces\)\) return;/);
  assert.doesNotMatch(Z, /p\.vy \+= 1500 \* dt; p\.x \+= p\.vx \* dt/);
  assert.match(R('js/65-welt-zerstoerung-config.js'), /dissolveArea: 80/);
});
