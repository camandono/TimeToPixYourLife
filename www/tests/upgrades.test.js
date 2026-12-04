'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal } = require('./helpers/app');

// Hinweis: Arrays aus dem jsdom-Fenster haben einen anderen Prototyp als Node-Arrays; assert/strict würde sie als „ungleich“ werten → vor dem Vergleich mit [...x] kopieren.
const cleanup = [];
const app = opts => { const a = bootApp(opts); cleanup.push(a); return a; };
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) {} }));

// Zählt, welche Upgrade-Bilder gezeichnet werden
const probe = `(() => { const ids = ['lamp','feeder','chair','bigbowl','aid','clover','crystal','robot'];
  const seen = []; const orig = window.drawSpr; window.drawSpr = (c, s, ...r) => { seen.push(s); };
  const nullCtx = new Proxy({}, {get: () => () => {}, set: () => true}); // schluckt Funkel-Pixel (P, je nach Animationsframe) ohne echten Canvas
  ['nachtlicht','automat','sessel','napf','erstehilfe','klee','xpkristall','roboter'].forEach(i => S.owned[i] = 1);
  S.pet.stage = Math.max(S.pet.stage, 1); S.pet.dead = false; S.pet.lightOff = false; S.trip = null; mode = 'normal'; window._robotRun = now();
  drawUpgrades(nullCtx); window.drawSpr = orig; return ids.filter(i => seen.includes(i)); })()`;

test('Upgrades im Zimmer: Schalter blendet ALLE Bilder aus, Wirkung bleibt', () => {
  const a = app({ local: legacyLocal() });
  a.ev('S.settings.showUpg = true');
  assert.ok(a.ev(probe).length >= 7, 'an: Upgrades sind sichtbar');
  a.ev('S.settings.showUpg = false');
  assert.deepEqual([...a.ev(probe)], [], 'aus: kein einziges Upgrade-Bild');
  assert.equal(a.ev("has('klee') && has('xpkristall')"), true, 'Besitz/Wirkung unverändert');
  assert.deepEqual(a.jsErrors, []);
});

test('Upgrade-Bilder: einzeln ausblenden und verschieben, Wirkung bleibt', () => {
  const a = app({ local: legacyLocal() });
  a.ev('S.settings.showUpg = true; S.upgHide = {}; S.upgPos = {}');
  assert.ok(a.ev(probe).includes('clover'), 'Klee sichtbar');
  a.ev("S.upgHide = {klee: true}");
  const hid = a.ev(probe);
  assert.ok(!hid.includes('clover') && hid.includes('crystal'), 'nur der Klee ist weg');
  assert.equal(a.ev("has('klee')"), true, 'Wirkung bleibt');
  a.ev("S.upgHide = {}; S.upgPos = {xpkristall: {x: 30, y: 20}}");
  assert.deepEqual([...a.ev("(() => { const q = upgPlace('xpkristall'); return [q.x, q.y]; })()")], [30, 20], 'eigene Position gilt');
  a.ev("S.upgPos = {xpkristall: {x: 999, y: -50}}");
  assert.deepEqual([...a.ev("(() => { const q = upgPlace('xpkristall'); return [q.x, q.y]; })()")], [70, 0], 'bleibt im Bild');
  assert.deepEqual(a.jsErrors, []);
});

// v3.95: Aussehen-Fenster hat zwei Reiter – Deko/Upgrades/Hintergrund nur im Reiter „Zimmer“
test('Aussehen-Fenster: Reiter Monster und Zimmer trennen die Abschnitte', () => {
  const a = app({ local: legacyLocal() });
  a.ev("['nachtlicht','klee'].forEach(i => S.owned[i] = 1); S.pet.stage = Math.max(S.pet.stage, 1); S.pet.dead = false; S.trip = null; lookDraft = null; lookModal();");
  assert.equal(a.ev("!!document.querySelector('#lname')"), true, 'Monster-Reiter: Name-Feld da');
  assert.equal(a.ev("!!document.querySelector('[data-ut]')"), false, 'Monster-Reiter: keine Upgrades');
  assert.equal(a.ev("!!document.querySelector('[data-bg]')"), false, 'Monster-Reiter: kein Hintergrund');
  a.ev("document.querySelector('[data-ltab=room]').click()");
  assert.equal(a.ev("!!document.querySelector('[data-ut]')"), true, 'Zimmer-Reiter: Upgrades da');
  assert.equal(a.ev("!!document.querySelector('[data-bg]')"), true, 'Zimmer-Reiter: Hintergrund da');
  assert.equal(a.ev("!!document.querySelector('#lname')"), false, 'Zimmer-Reiter: kein Name-Feld');
  assert.equal(a.ev("!!document.querySelector('#lundo')"), true, 'Leiste mit Rückgängig bleibt sichtbar');
  a.ev("lookModal('monster')");
  assert.equal(a.ev("!!document.querySelector('#lname')"), true, 'zurück zum Monster-Reiter');
  assert.deepEqual(a.jsErrors, []);
});

// v3.96: Upgrade-Zeilen zeigen die Funktion, Auge schaltet nur das Bild, Zeile wählt aus
test('Zimmer-Reiter: Upgrade-Zeilen mit Funktion, Auswahl und Tooltips', () => {
  const a = app({ local: legacyLocal() });
  a.ev("S.settings.showUpg = true; S.upgHide = {}; S.upgPos = {}; ['nachtlicht','klee','schlauch'].forEach(i => S.owned[i] = 1); S.pet.stage = Math.max(S.pet.stage, 1); S.pet.dead = false; S.trip = null; lookDraft = null; lookModal('room');");
  assert.equal(a.ev("document.querySelector('.upgrow[data-ur=klee] .ud').textContent"), a.ev('ITEM.klee.desc'), 'Funktion steht in der Zeile');
  assert.equal(a.ev("!!document.querySelector('.upgrow.quiet')"), true, 'Upgrade ohne Bild steht extra mit Funktion da');
  assert.ok(a.ev("document.querySelector('.upgrow[data-ur=klee]').title").length > 5, 'Tooltip da');
  a.ev("document.querySelector('.upgrow[data-ur=klee]').click()");
  assert.equal(a.ev('lookSelU'), 'klee', 'Zeile wählt das Upgrade aus');
  a.ev("document.querySelector('[data-ut=klee]').click()");
  assert.equal(a.ev('!!S.upgHide.klee'), true, 'Auge blendet das Bild aus');
  assert.equal(a.ev("has('klee')"), true, 'Wirkung bleibt');
  assert.deepEqual(a.jsErrors, []);
});
