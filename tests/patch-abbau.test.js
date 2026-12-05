'use strict';
/* v3.318 Patch-Abbau: Verhalten der früheren window.x-Wrapper steckt jetzt in den Originalfunktionen.
   Prüft, dass die Nachträge weiter greifen – auch auf frühen Ausstiegen (try … finally). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
async function app() { const a = bootApp(); cleanup.push(a); await a.ready(); a.ev(`S.pet = newPet('glut'); S.pet.stage = 2; S.pet.dead = false; null`); return a; }

test('Keine Wrapper mehr für die gefalteten Funktionen', () => {
  const src = fs.readdirSync(path.join(__dirname, '..', 'src', 'js')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8')).join('\n');
  for (const n of ['stkEditEnd', 'checkBirthday', 'finishOnboarding', 'toggleLight', 'maybeVisitor', 'checkFocus', 'moneyModal', 'lookModal', 'feed', 'useToy', 'medicine'])
    assert.ok(!new RegExp(`window\\.${n}\\s*=\\s*function`).test(src), n + ' ist kein Wrapper mehr');
});

test('toggleLight: Licht an bei Besuch weckt das Pixelmonster', async () => {
  const a = await app();
  a.ev(`S.visitor = {name: 'Bobo'}; S.pet.lightOff = true; S.pet.sleeping = true; toggleLight(); null`);
  assert.equal(a.ev('S.pet.lightOff'), false);
  assert.equal(a.ev('S.pet.sleeping'), false, 'Besuch weckt');
  assert.deepEqual(a.jsErrors, []);
});

test('maybeVisitor: kein Besuch bei Licht aus', async () => {
  const a = await app();
  a.ev(`S.visitor = null; S.pet.lightOff = true; for (let i = 0; i < 50; i++) maybeVisitor(); null`);
  assert.equal(a.ev('S.visitor'), null);
});

test('checkBirthday: Nutzer-Geburtstag wird auch ohne Pixelmonster geprüft', async () => {
  const a = await app();
  a.ev(`S.pet = null; window.__ub = 0; const _o = userBdayCheck; userBdayCheck = function () { window.__ub++; }; checkBirthday(); userBdayCheck = _o; null`);
  assert.equal(a.ev('window.__ub'), 1);
});

test('useToy: Spielzeug kommt heraus und Abklingzeit startet; medicine heilt', async () => {
  const a = await app();
  const toy = a.ev(`(ITEMS.find(i => i.type === 'toy') || {}).id`);
  a.ev(`S.owned['${toy}'] = true; S.pet.st.energy = 90; S.pet.toyCd = {}; useToy('${toy}'); null`);
  assert.ok(a.ev(`S.pet.toyCd['${toy}'] > Date.now()`), 'Abklingzeit gesetzt');
  a.ev(`S.pet.sick = true; S.inv.medizin = 1; medicine('medizin'); null`);
  assert.equal(a.ev('S.pet.sick'), false);
  assert.deepEqual(a.jsErrors, []);
});
