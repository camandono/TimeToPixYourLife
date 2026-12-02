'use strict';
/* v3.161: Standort (geoGet) – hängt nie, fragt nie doppelt, sagt warum es nicht klappt. Handy-App wird mit einem Fake-Plugin nachgestellt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
async function app(plugin) {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.onboard = true; closeModal(); wxFetch = async () => {}; window.__calls = {req: 0, get: 0}; null`);
  if (plugin) a.ev(`window.Capacitor = { isNativePlatform: () => true, Plugins: { Geolocation: (${plugin})() } }; null`);
  return a;
}
const J = async (a, code) => JSON.parse(JSON.stringify(await a.ev(code)));

test('Handy: erlaubt → Position, Wetter an, Freigabe ok', async () => {
  const a = await app(`() => ({ checkPermissions: async () => ({coarseLocation: 'prompt', location: 'prompt'}),
    requestPermissions: async () => { __calls.req++; return {coarseLocation: 'granted', location: 'denied'}; },
    getCurrentPosition: async () => { __calls.get++; return {coords: {latitude: 50.9375, longitude: 6.9603}}; } })`);
  const r = await J(a, 'geoGet()');
  assert.equal(r.ok, true); assert.equal(r.lat, 50.9375);
  assert.equal(await a.ev(`permRequest('loc')`), true);
  assert.equal(a.ev('S.perm.loc'), 'ok'); assert.equal(a.ev('wxCfg().on'), true); assert.equal(a.ev('wxCfg().place'), 'Mein Standort');
  assert.deepEqual(a.jsErrors, []);
});

test('Handy: abgelehnt → klare Meldung, kein Hängen', async () => {
  const a = await app(`() => ({ checkPermissions: async () => ({coarseLocation: 'prompt', location: 'prompt'}),
    requestPermissions: async () => ({coarseLocation: 'denied', location: 'denied'}), getCurrentPosition: async () => { __calls.get++; return {coords: {latitude: 1, longitude: 2}}; } })`);
  const r = await J(a, 'geoGet()');
  assert.deepEqual(r, {ok: false, why: 'denied'});
  assert.equal(a.ev('__calls.get'), 0, 'ohne Erlaubnis wird keine Position abgefragt');
  assert.match(a.ev('geoMsg({why: "denied"})'), /Android-Einstellungen/);
  assert.equal(await a.ev(`permRequest('loc')`), false); assert.equal(a.ev('S.perm.loc'), 'no');
});

test('Handy: Position kommt nie → Zeitgrenze statt Hängen; zwei Klicks = eine Abfrage', async () => {
  const a = await app(`() => ({ checkPermissions: async () => ({coarseLocation: 'granted'}), requestPermissions: async () => ({coarseLocation: 'granted'}),
    getCurrentPosition: () => { __calls.get++; return new Promise(() => {}); } })`);
  a.ev('GEO_TIMEOUT'); // Konstante existiert
  a.ev(`window.__t = []; const _st = setTimeout; setTimeout = (f, ms, ...x) => _st(f, ms > 1000 ? 5 : ms, ...x); null`); // Zeitgrenze im Test verkürzen
  const [r1, r2] = await J(a, 'Promise.all([geoGet(), geoGet()])');
  assert.deepEqual(r1, {ok: false, why: 'timeout'}); assert.deepEqual(r2, r1);
  assert.equal(a.ev('__calls.get'), 1, 'nie zwei Abfragen gleichzeitig');
  assert.equal(await a.ev(`permRequest('loc')`), true, 'erlaubt, nur noch kein Signal → Freigabe zählt trotzdem');
});

test('Code: alter WebView-Weg ohne Zeitgrenze ist weg, Plugin steht in package.json', () => {
  const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
  const w = fs.readFileSync(path.join(root, 'src/js/63-lock-finance-weather-misc.js'), 'utf8');
  assert.doesNotMatch(w, /navigator\.geolocation\.getCurrentPosition/);
  assert.match(w, /await geoGet\(\)/);
  assert.ok(require(path.join(root, 'package.json')).dependencies['@capacitor/geolocation']);
  assert.match(fs.readFileSync(path.join(root, 'native/patch_manifest.py'), 'utf8'), /ACCESS_COARSE_LOCATION/);
});
