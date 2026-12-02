'use strict';
/* Energieüberladung (Pixel-FX `power`) + Gehäuse-FX-Toolkit (99-dev-pixel-shellfx.js): AUSSEN auf der Konsole, realistisch, LCD bleibt frei.
   jsdom hat kein Layout → Gerät, Rahmen, Knöpfe usw. bekommen feste Maße; die Overlay-Schleife wird Bild für Bild von Hand getrieben. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp } = require('./helpers/app.js');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');

async function app({ reduced = false } = {}) {
  const a = bootApp(); await a.ready();
  let T = 0; a.w.performance.now = () => T * 1000;
  if (reduced) a.w.matchMedia = () => ({ matches: true, addListener() {}, addEventListener() {} });
  a.w.Element.prototype.getBoundingClientRect = function () {
    const r = (l, t, w, h) => ({ left: l, top: t, width: w, height: h, right: l + w, bottom: t + h, x: l, y: t });
    const c = this.classList;
    if (c.contains('device')) return r(100, 60, 372, 422);
    if (c.contains('bezel')) return r(150, 140, 270, 230);
    if (c.contains('dbtn')) { const i = [...this.parentNode.children].indexOf(this); return r(280 + i * 55, 410, 40, 40); }
    if (c.contains('dpad')) return r(130, 400, 80, 80);
    if (c.contains('grill')) return r(400, 440, 40, 40);
    if (c.contains('led')) return r(160, 120, 9, 9);
    return r(0, 0, 0, 0);
  };
  a.ev(`S.dev = true; S.ui.tab = 'pet'; mode = 'normal'; null`);
  a.ev(`(() => { const p = newPet(Object.keys(LINES)[0]); p.stage = 4; p.x = 40; p.born = now(); p.lastTick = now(); S.pet = p; anim = null; _devPetPose = null; _pfx = null; return 1; })()`);
  return { a, at: t => { T = t; }, close: () => a.close() };
}
const step = (a, at, t, dt = 1 / 30) => { at(t); a.ev(`FRAME += 3; render(); if (_pfx && _pfx.shx) { _pfx.shx.t = ${t}; shxFrame(_pfx.shx, ${dt}); } null`); };
const state = a => JSON.parse(a.ev(`JSON.stringify({ alive: !!_pfx, ov: document.querySelectorAll('.shxov').length, pop: document.querySelectorAll('.shxpop').length,
  hid: [...document.querySelectorAll('#view .device .dbtn')].map(b => b.style.visibility), tr: (document.querySelector('#view .device') || {style:{}}).style.translate || '',
  sp: _pfx && _pfx.shx ? _pfx.shx.sp.length : 0, popState: _pfx && _pfx.shx && _pfx.shx.pop ? _pfx.shx.pop.state : null, label: (document.querySelector('.shxpop') || {}).textContent || '' })`));

test('Energieüberladung · ist im Katalog ein Pixel-FX-Effekt, der alte Overlay-Zweig ist weg, Sounds sind geplant', () => {
  assert.match(src('98-dev-pixel-content.js'), /id: 'power'[^\n]*runner: 'pfx', handler: 'power'/);
  assert.doesNotMatch(src('94-dev-crazy-events.js'), /power|Energie/);
  assert.match(src('99-pixel-life.js'), /'power': \{ tilt: 'lock', snd: \[.*'crack'/);
  assert.match(src('99-dev-pixel-xfx-power.js'), /cleanup\(st\) \{ shxStop\(st\.shx\)/);
});

test('Energieüberladung · startet von selbst ohne Auslöser, knallt, B-Knopf fliegt, springt, kehrt zurück; danach ist alles aufgeräumt', async () => {
  const { a, at, close } = await app();
  try {
    a.ev(`render(); null`); const before = a.ev(`JSON.stringify(S.pet)`);
    at(0); assert.equal(a.ev(`pfxStart('power')`), true);
    let sawBounce = false, sawRest = false, maxSp = 0, shook = false, firstSparkT = null;
    for (let t = 0; t <= 12.95; t += 1 / 30) {
      step(a, at, t); const s = state(a);
      assert.equal(s.alive, true, 'Effekt endete vorzeitig bei t=' + t.toFixed(2));
      assert.equal(s.ov, 1, 'genau ein Overlay-Canvas');
      maxSp = Math.max(maxSp, s.sp); if (s.tr) shook = true; if (firstSparkT == null && s.sp > 0) firstSparkT = t;
      if (t < 0.85) assert.equal(s.sp, 0, 'Anfang bleibt still – kein Auslöser, kein Effekt vor dem ersten Knistern');
      if (t > 6.7 && t < 9.4) { assert.equal(s.pop, 1, 'B-Knopf fliegt als echte Kopie'); assert.equal(s.hid[1], 'hidden', 'Original-Knopf fehlt in der Fassung'); assert.equal(s.label, 'B', 'es ist der Knopf mit der Beschriftung B'); }
      if (s.popState === 'rest') sawRest = true;
      if (t > 10.6) { assert.equal(s.pop, 0, 'Knopf ist wieder eingeschnappt'); assert.ok(s.hid.every(v => v === ''), 'alle Knöpfe wieder sichtbar'); }
    }
    assert.ok(firstSparkT > 0.85 && firstSparkT < 2.5, 'erste Funken nach dem leisen Beginn: ' + firstSparkT);
    assert.ok(maxSp > 60, 'Funkenfontäne beim Knall: ' + maxSp); assert.ok(shook, 'Gehäuse zittert'); assert.ok(sawRest, 'Knopf bleibt nach dem Aufprall liegen');
    assert.deepEqual(a.jsErrors, []);
    a.ev('pfxEnd(); null'); const e = state(a);
    assert.equal(e.alive, false); assert.equal(e.ov, 0); assert.equal(e.pop, 0); assert.equal(e.tr, ''); assert.ok(e.hid.every(v => v === ''));
    assert.equal(a.ev('_devPetPose === null && _pfx === null'), true); assert.equal(a.ev(`JSON.stringify(S.pet)`), before, 'Pet-Daten unverändert');
  } finally { close(); }
});

test('Energieüberladung · Abbruch mitten im Flug (Esc/Tab-Wechsel) stellt Knopf, Gerät und Overlay wieder her', async () => {
  const { a, at, close } = await app();
  try {
    a.ev(`render(); null`); at(0); a.ev(`pfxStart('power')`);
    for (let t = 0; t <= 7.6; t += 1 / 30) step(a, at, t);
    let s = state(a); assert.equal(s.pop, 1); assert.equal(s.hid[1], 'hidden'); assert.notEqual(s.tr, '');
    a.ev('pfxEnd("abort"); null'); s = state(a);
    assert.equal(s.ov, 0); assert.equal(s.pop, 0); assert.equal(s.tr, ''); assert.ok(s.hid.every(v => v === ''), 'Knopf wieder da');
  } finally { close(); }
});

test('Energieüberladung · Konsolen-Gerät: B ist der rechte sichtbare Knopf; Ansicht wird mitten im Effekt neu gebaut, Knopf bleibt weg', async () => {
  const { a, at, close } = await app();
  try {
    a.ev(`render(); document.querySelector('#view .device').classList.add('console'); null`); at(0); a.ev(`pfxStart('power')`);
    for (let t = 0; t <= 7.2; t += 1 / 30) step(a, at, t);
    assert.equal(state(a).label, 'B');
    a.ev(`render(); document.querySelector('#view .device').classList.add('console'); null`); step(a, at, 7.25);
    assert.ok(state(a).hid.includes('hidden'), 'neu gebautes Gerät: B-Knopf bleibt bis zur Rückkehr versteckt');
    a.ev('pfxEnd(); null'); assert.equal(state(a).ov, 0);
  } finally { close(); }
});

test('Energieüberladung · „Bewegung reduzieren“: kein Wackeln, weniger Funken, schwächeres Blitzlicht', async () => {
  const { a, at, close } = await app({ reduced: true });
  try {
    a.ev(`render(); null`); at(0); a.ev(`pfxStart('power')`); let maxSp = 0;
    for (let t = 0; t <= 8; t += 1 / 30) { step(a, at, t); const s = state(a); assert.equal(s.tr, '', 'kein Wackeln bei t=' + t.toFixed(2)); maxSp = Math.max(maxSp, s.sp); }
    assert.ok(maxSp < 60, 'weniger Funken: ' + maxSp);
    assert.equal(a.ev(`(() => { const st = _pfx.shx; const n = st.flashes.length; shxFlash(st, 0, 0, { a: 1 }); return st.flashes[n].a <= .3; })()`), true);
    a.ev('pfxEnd(); null');
  } finally { close(); }
});

test('Gehäuse-FX-Toolkit · Teilchen und Rauch sind begrenzt, Oberfläche schließt das LCD aus, Lichtbogen ist reproduzierbar', async () => {
  const { a, close } = await app();
  try {
    assert.equal(a.ev(`(() => { const st = { sp: [], sm: [], dead: false, rnd: pfxRng(3), g: { sc: 1 } }; for (let i = 0; i < 40; i++) shxSparks(st, 0, 0, 100); for (let i = 0; i < 90; i++) shxSmoke(st, 0, 0); return st.sp.length <= SHX_MAX_SPARKS && st.sm.length <= SHX_MAX_SMOKE; })()`), true);
    assert.equal(a.ev(`(() => { const a = shxBoltPts(pfxRng(5), 0, 0, 100, 40, .3), b = shxBoltPts(pfxRng(5), 0, 0, 100, 40, .3); return JSON.stringify(a) === JSON.stringify(b) && a.length > 20 && a[0][0] === 0 && a[a.length - 1][0] === 100; })()`), true);
    assert.match(src('99-dev-pixel-shellfx.js'), /shxClipSurface[\s\S]*'evenodd'/);
    assert.equal(a.ev(`(() => { const calls = []; const ctx = new Proxy({}, { get: (t, k) => (...x) => { calls.push(k); }, set: () => true }); shxClipSurface(ctx, { r: { left: 0, top: 0, width: 100, height: 100 }, rad: [{x:5,y:5},{x:5,y:5},{x:5,y:5},{x:5,y:5}], lcd: { left: 10, top: 10, width: 50, height: 50, rad: [{x:3,y:3},{x:3,y:3},{x:3,y:3},{x:3,y:3}] } }); return calls.filter(c => c === 'closePath').length === 2 && calls.includes('clip'); })()`), true, 'Gerät + LCD als zwei Teilpfade (evenodd)');
  } finally { close(); }
});
