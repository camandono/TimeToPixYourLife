// v3.238 Firewall (Prototyp): Verdrahtung per Quelltext + reine Logik in einer vm
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const F = R('js/69-firewall.js');

test('Verdrahtung: Sperren, Einstellungen, Mehr-Reiter neben dem Retro-PC', () => {
  const L = R('js/63-lock-finance-weather-misc.js');
  for (const w of ['Tagebuch', 'Finanzen', 'Fotoalbum']) assert.match(L, new RegExp(`firewallFail\\('${w}', e\\)`), w);
  assert.equal((L.match(/firewallOwnerNote\(\)/g) || []).length, 3);
  assert.match(L, /useFallback: true, maxAttempts: 2\}/, 'zweimal falsch');
  const S2 = R('js/84-view-settings.js'); assert.equal((S2.match(/firewallFail\('/g) || []).length, 4);
  const M = R('js/81-view-more.js');
  assert.match(M, /firewall: \['Firewall', 'firewall', \(\) => firewallModal\(\), \[[^\]]*\], 'System'\]/, 'v3.282: Firewall in der Gruppe System');
  assert.match(R('js/11-data-sprites.js'), /firewall:\["/);
});
test('Datenschutz: nie selbst nach der Kamera fragen, Ansicht hinter der Sperre', () => {
  assert.match(F, /S\.perm && S\.perm\.cam === 'ok'/);
  assert.doesNotMatch(F, /permRequest\('cam'\)[^;]*firewallCapture/);
  assert.match(F, /function firewallModal\(\) \{\s+if \(!firewallOk\(\(\) => firewallModal\(\)\)\) return;/);
  assert.match(F, /bioVerify\('Firewall öffnen'\)/);
});
function sandbox() {
  const ctx = { S: { perm: {}, settings: {} }, now: () => 1e12, logErr: () => {}, toast: () => {}, save: () => {}, isNativeApp: () => false, bioPlugin: () => null, _bioAvail: null, navigator: {}, document: {}, setTimeout, console };
  vm.createContext(ctx); vm.runInContext(F + '\nthis.api = { firewallState, firewallOn, firewallIsCancel, firewallPush, firewallFail, firewallNewCount, FIREWALL_CFG, _fwl };', ctx); return ctx;
}
test('Zustand wird angelegt, Liste ist begrenzt, neueste zuerst', () => {
  const c = sandbox(), a = c.api; assert.equal(a.firewallOn(), true);
  for (let i = 0; i < a.FIREWALL_CFG.max + 5; i++) a.firewallPush({ id: 'e' + i, seen: false });
  const log = a.firewallState().log; assert.equal(log.length, a.FIREWALL_CFG.max); assert.equal(log[0].id, 'e' + (a.FIREWALL_CFG.max + 4)); assert.equal(a.firewallNewCount(), a.FIREWALL_CFG.max);
});
test('Abbruch durch den Nutzer ist kein Alarm; aus = kein Alarm; Pause zwischen Alarmen', () => {
  const c = sandbox(), a = c.api;
  assert.equal(a.firewallIsCancel(new Error('User cancelled')), true); assert.equal(a.firewallIsCancel({ message: 'Abbruch durch Nutzer' }), true); assert.equal(a.firewallIsCancel(new Error('Authentication failed')), false);
  assert.equal(a.firewallFail('Tagebuch', new Error('User canceled')), false, 'Abbruch');
  c.S.firewall = { on: false, log: [] }; assert.equal(a.firewallFail('Tagebuch', new Error('Authentication failed')), false, 'aus');
  c.S.firewall.on = true; a._fwl.last = c.now() - 1000; assert.equal(a.firewallFail('Tagebuch', new Error('Authentication failed')), false, 'Pause');
});
test('Alarm ohne Kamera-Freigabe speichert einen Eintrag ohne Bild', async () => {
  const c = sandbox(); vm.runInContext('this.cap = firewallCapture', c);
  const e = await c.cap('Tagebuch', 'fail'); assert.equal(e.cam, 'noperm'); assert.equal(e.img, ''); assert.equal(e.seen, false); assert.equal(c.api.firewallState().log.length, 1);
});
