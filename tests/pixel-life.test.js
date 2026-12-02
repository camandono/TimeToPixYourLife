'use strict';
/* Pixelmon-Leben (v3.127): Controller-Logik ohne DOM in einer VM – Spuren, Umleitung alter Typen, Neige-Regeln, Sounds, Takt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const src = f => fs.readFileSync(path.join(root, 'src/js', f), 'utf8');

function world(over = {}) {
  let clock = 1e9; const timers = []; const played = []; const listeners = {};
  const ctx = {
    console, Math, JSON, Date: class extends Date { constructor(...a) { super(...(a.length ? a : [clock])); } static now() { return clock; } },
    performance: { now: () => clock },
    S: { dev: false, settings: { life: true, sound: true, mute: false, bed: 22, wake: 7, music: false }, ui: { tab: 'pet' }, pet: { stage: 4, dead: false, x: 40, st: { energy: 80, hygiene: 80, fun: 80 } } },
    anim: null, mode: 'normal', _devPetPose: null, FRAME: 0, mus: { timer: 0 },
    now: () => clock, rint: (a, b) => a, pick: a => a[0], clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    logErr: (w, e) => { throw e; }, toast: () => {}, petSay: () => {}, track: () => {}, $: () => null,
    sfx: n => { played.push(n); ctx._sndLast = clock; }, audio: () => true, PS: { giggle: () => played.push('PS:giggle'), thump: () => played.push('PS:thump'), wake: () => played.push('PS:wake'), step: () => played.push('PS:step') },
    hooks: { after: () => {} }, setInterval: () => 0,
    setTimeout: (fn, ms) => { timers.push({ fn, at: clock + ms }); return timers.length; }, clearTimeout: id => { if (timers[id - 1]) timers[id - 1].fn = null; },
    requestAnimationFrame: () => 1, cancelAnimationFrame: () => {},
    document: { hidden: false, addEventListener: (k, fn) => { listeners[k] = fn; }, removeEventListener: () => {} },
    window: { matchMedia: null }, speciesGeo: () => ({ rx: 8, brx: 8, top: -10, bottom: 8 }), GROUND: 56, W: 80, H: 64,
    P: () => {}, R: () => {}, _sndLast: 0, wxKind: () => null, trickIdlePool: () => []
  };
  Object.assign(ctx, over);
  vm.createContext(ctx);
  vm.runInContext(src('99-dev-pixel-fx.js') + '\n' + src('98-dev-pixel-content.js') + '\n' + src('99-pixel-life.js') + `
    devAnyAnimationActive = () => !!(_pfx && _pfx.source !== 'game'); // alte Display-Effekte gibt es in dieser VM nicht
    for (const it of DEV_PIXEL_CONTENT) if (it.runner === 'pfx' && !PFX_DEFS[it.handler]) PFX_DEFS[it.handler] = { dur: it.kind === 'animation' ? 9.2 : 1.5, pose: () => ({}) };
    globalThis.__life = _life; globalThis.__get = () => ({ pfx: _pfx, anim });`, ctx);
  return { ctx, played, ev: s => vm.runInContext(s, ctx), tick: ms => { clock += ms; for (const t of timers) if (t.fn && t.at <= clock) { const f = t.fn; t.fn = null; f(); } } };
}

test('Pixelmon-Leben · Katalog: neue IDs eindeutig, sortiert benannt, jede Reaktion/Szene mit Sound und Neige-Regel', () => {
  const w = world();
  const cat = JSON.parse(w.ev('JSON.stringify(DEV_PIXEL_CONTENT)'));
  const life = cat.filter(i => i.group !== 'display');
  for (const it of life) assert.match(it.id, it.kind === 'reaction' ? /^rx-[a-z-]+$/ : /^ax-[a-z-]+$/, it.id);
  for (const it of life.filter(i => i.runner === 'pfx')) {
    const m = JSON.parse(w.ev(`JSON.stringify(LIFE_META[${JSON.stringify(it.id)}] || null)`));
    assert.ok(m && ['yield', 'hold', 'lock'].includes(m.tilt) && m.snd.length, it.id + ': Neige-Regel/Sound fehlt');
  }
  assert.equal(cat.some(i => /^legacy-|^react-/.test(i.id)), false, 'alte IDs verschwunden');
  // jeder umgeleitete alte Typ findet eine neue Reaktion
  for (const trig of Object.values(JSON.parse(w.ev('JSON.stringify(LIFE_LEGACY)')))) assert.ok(life.some(i => i.trigger.includes(trig)), trig);
});

test('Pixelmon-Leben · alter anim-Typ wird zur neuen Reaktion, ohne Doppel-Sound; Ende gibt die Spur frei', () => {
  const w = world();
  w.ev(`sfx('pet'); anim = { type: 'pet', t0: now() }; lifeUpgrade(); null`);
  const s = w.ev('JSON.stringify({ id: _pfx && _pfx.id, src: _pfx && _pfx.source, anim, lane: __life.lane })');
  assert.deepEqual(JSON.parse(s), { id: 'react-happy', src: 'game', anim: null, lane: 2 });
  assert.deepEqual(w.played, ['pet'], 'Startsound der Reaktion entfällt, weil der Aufrufer schon klingt');
  w.tick(700); assert.ok(w.played.includes('boing'), 'geplanter Landesound');
  w.ev(`pfxEnd('done'); null`);
  assert.equal(w.ev('__life.lane'), -1);
  const n = w.played.length; w.tick(5000); assert.equal(w.played.length, n, 'nach dem Ende keine Nachzügler-Sounds');
});

test('Pixelmon-Leben · Spuren: Leerlauf verdrängt nichts, Nutzer verdrängt Leerlauf/Szene, System beendet alles', () => {
  const w = world();
  assert.equal(w.ev(`lifeStart(devPixelContentById('ax-kochen'), 1)`), true);
  assert.equal(w.ev(`lifeEvent('idle', 0, 'reaction')`), false, 'Leerlauf darf eine Szene nicht unterbrechen');
  assert.equal(w.ev(`_pfx.id`), 'cooking');
  w.ev(`anim = { type: 'pet', t0: now() }; lifeUpgrade(); null`);
  assert.equal(w.ev(`_pfx.id`), 'react-happy', 'Streicheln gewinnt gegen die Szene');
  w.ev(`anim = { type: 'eat', t0: now() }; lifeUpgrade(); null`);
  assert.equal(w.ev(`!!_pfx`), false, 'Füttern (alte Engine) beendet die Reaktion');
  assert.equal(w.ev(`anim.type`), 'eat');
  w.ev(`anim = null; lifeStart(devPixelContentById('rx-huepfer'), 0); anim = { type: 'evolve', t0: now() }; lifeUpgrade(); null`);
  assert.equal(w.ev(`!!_pfx`), false); assert.equal(w.ev('lifeBusy()'), true, 'Entwicklung sperrt den Takt');
});

test('Pixelmon-Leben · DEV-Test wird nie automatisch verdrängt; Disco/Tanz/alte Tagesszene sperren', () => {
  const w = world();
  w.ev(`S.dev = true; pfxStart('react-wave'); null`);
  assert.equal(w.ev(`lifeEvent('rage_button', 2)`), false);
  assert.equal(w.ev(`lifeTiltAllows()`), false);
  assert.equal(w.ev(`_pfx.id`), 'react-wave');
  const w2 = world({ discoOn: true });
  assert.equal(w2.ev(`lifeEvent('joy', 2)`), false);
});

test('Pixelmon-Leben · Neigen: yield bricht ab, lock hält, hold hält kurz und schmollt dann', () => {
  const w = world();
  w.ev(`lifeStart(devPixelContentById('rx-winken'), 0); null`);
  assert.equal(w.ev('lifeTiltAllows()'), true); assert.equal(w.ev('!!_pfx'), false);
  w.ev(`lifeStart(devPixelContentById('rx-lachkrampf'), 1); null`);
  for (let i = 0; i < 60; i++) assert.equal(w.ev('lifeTiltAllows()'), false);
  assert.equal(w.ev('_pfx.id'), 'react-laughfloor');
  w.ev(`pfxEnd('done'); anim = null; lifeStart(devPixelContentById('ax-regentag'), 1); null`);
  let r = false, n = 0; while (!r && n < 100) { r = w.ev('lifeTiltAllows()'); n++; }
  assert.ok(n > 12 && n < 30, 'hält etwa 1,6 s aus');
  w.tick(300); assert.equal(w.ev('_pfx && _pfx.id'), 'react-grumble', 'danach Schmollen');
});

test('Pixelmon-Leben · Takt: Leerlauf-Reaktion nach Pause, nichts bei Berührung, Schalter aus = still', () => {
  const w = world();
  w.ev('__life.input = 0; __life.nextIdle = 1; __life.nextSceneCheck = Date.now() + 1e9; null');
  w.ev('Math.random = () => 0.9; lifeTick(); null');
  assert.equal(w.ev('!!_pfx && _pfx.source'), 'game');
  w.ev(`pfxEnd('done'); anim = null; __life.nextIdle = 1; __life.input = Date.now(); lifeTick(); null`);
  assert.equal(w.ev('!!_pfx'), false, 'direkt nach Berührung nichts Automatisches');
  w.ev(`S.settings.life = false; __life.input = 0; __life.nextIdle = 1; lifeTick(); null`);
  assert.equal(w.ev('!!_pfx'), false);
});

test('Pixelmon-Leben · Umgebungsgeräusche schweigen während eines Verhaltens', () => {
  const w = world();
  assert.equal(w.ev('lifeQuiet()'), false);
  w.ev(`lifeStart(devPixelContentById('ax-duschen'), 1); null`);
  assert.equal(w.ev('lifeQuiet()'), true);
});

test('Pixelmon-Leben · DEV-Test verdrängt eine laufende automatische Reaktion (blockiert nicht mehr)', () => {
  const w = world();
  w.ev(`lifeStart(devPixelContentById('ax-kochen'), 1); S.dev = true; null`);
  assert.equal(w.ev(`devPixelContentStart('rx-winken', 'reaction'); _pfx && _pfx.id + ':' + _pfx.source`), 'react-wave:dev');
  assert.equal(w.ev('lifeBusy()'), true, 'während des DEV-Tests startet nichts Automatisches');
});

test('Pixelmon-Leben · v3.191: Wochentag und offene Gegner als Kontext, Abwechslung bei automatischen Reaktionen', () => {
  const w = world();
  const ctxAt = (d, foes) => JSON.parse(w.ev(`Date = class extends Date { constructor(...a) { super(...(a.length ? a : [${d.getTime()}])); } static now() { return ${d.getTime()}; } }; S.foes = ${JSON.stringify(foes || [])}; JSON.stringify(lifeContext(S.pet))`));
  assert.ok(ctxAt(new Date(2026, 10, 30, 8)).includes('monday'), 'Montagmorgen');
  assert.ok(ctxAt(new Date(2026, 11, 4, 19)).includes('friday'), 'Freitagabend');
  assert.ok(ctxAt(new Date(2026, 10, 29, 12)).includes('weekend'), 'Sonntag');
  assert.equal(ctxAt(new Date(2026, 11, 2, 12)).some(x => ['monday', 'friday', 'weekend'].includes(x)), false, 'Mittwochmittag: nichts');
  assert.ok(ctxAt(new Date(2026, 11, 2, 12), [{ hp: 5 }]).includes('foe_active'), 'offener Gegner');
  assert.equal(ctxAt(new Date(2026, 11, 2, 12), [{ hp: 0, defeated: true }, { addict: true, hp: 9 }]).includes('foe_active'), false, 'besiegt/Sucht zählt nicht');
  const cat = JSON.parse(w.ev('JSON.stringify(DEV_PIXEL_CONTENT)'));
  ['monday', 'friday', 'weekend', 'foe_active'].forEach(t => assert.ok(cat.some(i => i.kind === 'animation' && i.group === 'alltag' && i.trigger.includes(t)), t + ' hat eine Alltagsszene'));
  // Abwechslung: mehrere Kandidaten → die zuletzt gespielte wird bei automatischen Auslösern übersprungen
  const ids = JSON.parse(w.ev(`(() => { Math.random = () => 0; const L = DEV_PIXEL_CONTENT.filter(x => (x.trigger || []).includes('idle')); const a = lifePick('idle', 'reaction', 0).id; _life.lastPick = a; const b = lifePick('idle', 'reaction', 0).id; const c = lifePick('idle', 'reaction', 2).id; return JSON.stringify([L.length, a, b, c]); })()`));
  assert.ok(ids[0] > 1, 'mehrere Leerlauf-Reaktionen');
  assert.notEqual(ids[1], ids[2], 'nicht zweimal dieselbe');
  assert.equal(ids[3], ids[1], 'Nutzeraktion (Spur 2) darf wiederholen');
  const g = src('41-game-logic.js'), h = src('70-patches-v2.60-v2.83.js');
  assert.match(g, /f\.defeated = true; if \(typeof lifeSoon === 'function'\) lifeSoon\('big_win', 800\);/, 'Sieg über Gegner');
  assert.match(h, /h\.chests\.push\(m\); if \(typeof lifeSoon === 'function'\) lifeSoon\('streak', 1500\);/, 'Serien-Truhe');
});

test('v3.205: früher nie gesendete Auslöser sind angebunden', () => {
  const r = f => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'src/js', f), 'utf8');
  const all = ['35-care-actions.js', '46-pet-extras-deco.js', '63-lock-finance-weather-misc.js', '41-game-logic.js', '43-view-pet.js'].map(r).join('\n');
  ['praise', 'scolded', 'visitor', 'visitor_cat', 'weather_storm', 'loud_event', 'surprise', 'confirmed', 'button_press', 'failed_action', 'bad_item'].forEach(t =>
    require('node:assert/strict').ok(all.includes(`'${t}'`), t + ' wird gesendet'));
  require('node:assert/strict').match(r('99-pixel-lifesoon.js'), /function lifeNow\(trigger, fallback\)/);
});
