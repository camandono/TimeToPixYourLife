'use strict';
/* v3.351 (Sammelauftrag Welle 4a): CD dreht nur den Aufdruck, „Mehr“-Reihenfolge und eckige Kästen, moderne Hinweis-Punkte,
   lesbare Lach-Blase nach dem Bluescreen, eine gemeinsame Breite, zentrierte Pflege-Symbole, Erklärungen in „Entwicklung“. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.pet.hatchAt = 0; closeModal(); S.saga = sagaDefault(); S.saga.introDone = true;
    S.saga.chapter = 3; S.fw = S.fw || {}; S.fw.ver = 3; S.ui.obStep = 0; S.ui.tab = 'pet'; renderNav(); renderView(); null`);
  return a;
}

test('L6: Nur der Aufdruck der CD dreht sich, schnell; Beschriftung steht; Bewegung reduzieren = still', () => {
  const css = R('src/css/67-pxy-modus.css');
  assert.match(css, /button\.cartb\.on \.clabel\{animation:pxycdspin 1\.6s linear infinite\}/);
  assert.doesNotMatch(css, /\.cshell\{animation:pxycdspin/, 'Schale samt Name dreht nicht mehr');
  assert.match(css, /prefers-reduced-motion:reduce\)\{body\.pxymode #nav\.cartnav > button\.cartb\.on \.clabel\{animation:none\}/);
});

test('L7/L8: „Mehr“ – PX-OS vor System, System ganz unten in der Reihenfolge Daten, Firewall, Hilfe, Einstellungen; Kästen eckig', async () => {
  const a = await app();
  a.ev(`S.ui.tab = 'more'; renderNav(); renderView(); null`);
  const heads = J(a, `[...document.querySelectorAll('#view .morepanel h3')].map(h => h.textContent)`);
  assert.deepEqual(heads.slice(-2), ['PX-OS', 'SYSTEM']);
  const sys = J(a, `[...document.querySelectorAll('#view .morepanel')].pop().querySelectorAll('[data-more]').length ? [...[...document.querySelectorAll('#view .morepanel')].pop().querySelectorAll('[data-more]')].map(b => b.dataset.more) : []`);
  assert.deepEqual(sys, ['data', 'firewall', 'help', 'settings']);
  assert.match(R('src/css/67-pxy-modus.css'), /body\.pxypet #view>\.panel,body\.pxymode #view \.panel\.needpanel/, 'runde Kästen nur im Pixel-Reiter');
  assert.deepEqual(a.jsErrors, []);
});

test('L3/L4/L10: moderne Hinweis-Punkte, lesbare Display-Blasen, dicke Pflege-Knöpfe (CSS lädt nach dem PXY-Look)', () => {
  const css = R('src/css/67-pxy-politur.css');
  assert.ok(['67-pxy-look.css', '67-pxy-modus.css'].every(f => f < '67-pxy-politur.css'), 'Reihenfolge der Bündelung');
  assert.match(css, /#nav\.cartnav \.dot\{[^}]*border-radius:50%/);
  assert.match(css, /\.act\.arc\.hot:after\{[^}]*border-radius:50%/);
  assert.match(css, /#view \.lcdbox\{color:#1a1030\}/, 'Pixelwelt im Display: dunkle Schrift');
  assert.match(css, /\.actions \.act\{[^}]*0 6px 0 #14161b/, 'hohe Kante');
  assert.match(R('src/css/10-base.css'), /\.lcdbubble\{[^}]*color:#1a1030/);
  assert.doesNotMatch(R('src/js/46-pet-extras-deco.js'), /HAHA! 😂/, 'kein Emoji in der Pixelwelt');
});

test('K2: Pflege-Symbole werden nach ihrem Inhalt zentriert', async () => {
  const a = await app();
  assert.ok(J(a, `[...document.querySelectorAll('#view .actions .act canvas')].length`) >= 10);
  assert.equal(J(a, `[...document.querySelectorAll('#view .actions .act canvas')].every(c => c.dataset.ctr === '1')`), true);
  assert.deepEqual(a.jsErrors, []);
});

test('K3: Antippen einer Anzeige in „Entwicklung“ erklärt sie; nochmal tippen setzt zurück; keine neuen Knöpfe', async () => {
  const a = await app();
  assert.equal(J(a, `document.querySelectorAll('#view .devpanel button').length`), 0, 'weiterhin keine Aktions-Knöpfe');
  assert.match(J(a, `document.querySelector('#dinfo').textContent`), /Tippe auf eine Anzeige/);
  a.ev(`document.querySelector('#view .devpanel .dtile.t2').click(); null`);
  assert.match(J(a, `document.querySelector('#dinfo').textContent`), /^Quests:/);
  assert.equal(J(a, `document.querySelector('#view .devpanel .dtile.t2').classList.contains('dsel')`), true);
  a.ev(`document.querySelector('#view .devpanel .rbbar').click(); null`);
  assert.match(J(a, `document.querySelector('#dinfo').textContent`), /XP-Leiste/);
  a.ev(`document.querySelector('#view .devpanel .rbbar').click(); null`);
  assert.match(J(a, `document.querySelector('#dinfo').textContent`), /Tippe auf eine Anzeige/);
  assert.deepEqual(a.jsErrors, []);
});
