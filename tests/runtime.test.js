'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
const app = opts => { const a = bootApp(opts); cleanup.push(a); return a; };
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) {} }));

test('Hooks: before läuft rückwärts, after vorwärts, Fehler blockieren nicht', () => {
  const a = app();
  const r = a.ev(`(() => { const o = [];
    hooks.before('t', () => o.push('b1')); hooks.before('t', () => { throw new Error('x'); }); hooks.before('t', () => o.push('b3'));
    hooks.after('t', () => o.push('a1')); hooks.after('t', () => o.push('a2'));
    hooks.runBefore('t'); o.push('|'); hooks.runAfter('t'); return o.join(','); })()`);
  assert.equal(r, 'b3,b1,|,a1,a2');
  assert.ok(a.ev('ERRLOG.some(x => x.w === "hook:t")'));
});

test('Hooks: alle früheren boot-Wrapper sind registriert (5 before, 10 after – v3.172: + walkResume der Magischen Tür, v3.184: + fwTick des Pixel-Updates, v3.255: + privates Fenster, v3.313: + onboardingInit + a11yInit)', () => {
  const a = app();
  assert.equal(a.ev('hooks.count("boot")'), 16);
});

test('Fehlerprotokoll: gleiche Fehler werden gezählt, Puffer ist begrenzt', () => {
  const a = app();
  a.ev('for (let i = 0; i < 5; i++) logErr("same", new Error("immer gleich"))');
  assert.equal(a.ev('ERRLOG.find(x => x.w === "same").n'), 5);
  a.ev('for (let i = 0; i < 200; i++) logErr("w" + i, new Error("e" + i))');
  assert.ok(a.ev('ERRLOG.length') <= 60);
  assert.match(a.ev('errLogText()'), /Einträge:/);
});

test('Globale Fehler (window.onerror / unhandled rejection) landen im Protokoll', () => {
  const a = app();
  a.w.dispatchEvent(new a.w.ErrorEvent('error', { error: new Error('global kaputt'), message: 'global kaputt' }));
  assert.ok(a.ev('ERRLOG.some(x => x.w === "window.onerror" && x.m.includes("global kaputt"))'));
});

test('Hilfsfunktionen: Datum, Wochen, Beträge, Escaping', () => {
  const a = app();
  assert.equal(a.ev('kAdd("2026-02-27", 2)'), '2026-03-01');
  assert.equal(a.ev('kAdd("2026-12-31", 1)'), '2027-01-01');
  assert.equal(a.ev('kDays("2026-01-01", "2026-03-01")'), 59);
  assert.equal(a.ev('weekKey(new Date(2026, 0, 1))'), '2026-W01');
  assert.equal(a.ev('weekKey(new Date(2024, 11, 30))'), '2025-W01');
  assert.equal(a.ev('numIn("1.234,50 €")'), 1234.5);
  assert.equal(a.ev('numIn("abc")'), 0);
  assert.equal(a.ev('esc(\'<b onclick="x">&\\\'\')'), '&lt;b onclick=&quot;x&quot;&gt;&amp;&#39;');
  assert.equal(a.ev('clamp(15, 0, 10)'), 10);
});

test('Smoke: alle Reiter lassen sich öffnen, ohne dass ein Fehler protokolliert wird', async () => {
  const a = app({ local: require('./helpers/app').legacyLocal() });
  for (const b of [...a.w.document.querySelectorAll('#nav > *')]) { b.click(); await new Promise(r => setTimeout(r, 40)); }
  assert.ok(a.w.document.querySelector('#view').innerHTML.length > 100);
  assert.equal(a.ev('ERRLOG.length'), 0, 'Fehlerprotokoll nach dem Durchklicken: ' + a.ev('JSON.stringify(ERRLOG)'));
  assert.deepEqual(a.jsErrors, []);
});
