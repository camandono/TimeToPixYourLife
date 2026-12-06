'use strict';
/* v3.142: Aussehen & Outfit – ein Speicher-Modell für Monster und Zimmer: jede Änderung gilt sofort,
   „↺ Rückgängig“ stellt den Stand vom Öffnen wieder her (Outfit, Farbe, Hintergrund, Deko, Name). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

function app() {
  const a = bootApp(); cleanup.push(a);
  a.ev(`S.onboard = true; S.trip = null; S.pet = newPet('glut'); S.pet.stage = 5; S.pet.name = 'Funki'; S.pet.equip = {}; S.pet.look = {};
    ['krone', 'schal', 'bg_dojo', 'd_pflanze'].forEach(i => S.owned[i] = 1); S.settings.bg = 'bg_zimmer'; S.deco = {}; S.decoPos = {};
    globalThis.__log = []; toast = m => __log.push(String(m).replace(/<[^>]+>/g, '')); closeModal(); lookDraft = null; lookSnap = null; lookModal('monster'); null`);
  return a;
}
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

test('Outfit und Farbe gelten sofort – ohne Speichern-Knopf', () => {
  const a = app();
  assert.equal(a.ev(`!!document.querySelector('#lsave')`), false, 'kein eigener Speichern-Knopf mehr');
  assert.match(a.ev(`document.querySelector('.lookauto').textContent`), /sofort gespeichert/);
  a.ev(`document.querySelector('[data-ltab=outfit]').click(); document.querySelector('[data-eq=krone]').click(); null`);   // v3.349 (H1): Outfit-Teile im eigenen Reiter „Klamotten“
  assert.equal(J(a, 'S.pet.equip.head'), 'krone');
  a.ev(`foldSet('look_col', true); foldSet('look_eye', true); lookModal('monster'); null`); // v3.282: Farben sind eingeklappt
  a.ev(`document.querySelector('[data-lc]:not([data-lc=""])').click(); null`);
  assert.ok(J(a, 'S.pet.look.col'));
  assert.equal(a.ev(`document.querySelector('#lundo').disabled`), false, 'Rückgängig wird aktiv');
});

test('Zimmer: Hintergrund und Deko gelten sofort', () => {
  const a = app();
  a.ev(`document.querySelector('[data-ltab=room]').click(); null`);
  a.ev(`document.querySelector('[data-bg=bg_dojo]').click(); null`);
  assert.equal(J(a, 'S.settings.bg'), 'bg_dojo');
  a.ev(`document.querySelector('[data-dc=d_pflanze]').click(); null`);
  assert.equal(J(a, 'decoHas(S.deco, "d_pflanze")'), true);
});

test('↺ Rückgängig stellt alles vom Öffnen wieder her, Schließen meldet „gespeichert“', () => {
  const a = app();
  a.ev(`document.querySelector('[data-ltab=outfit]').click(); document.querySelector('[data-eq=krone]').click(); document.querySelector('[data-ltab=monster]').click(); const n = document.querySelector('#lname'); n.value = 'Blitz'; n.onchange(); document.querySelector('[data-ltab=room]').click(); document.querySelector('[data-bg=bg_dojo]').click(); null`);
  assert.equal(J(a, 'S.pet.name'), 'Blitz');
  a.ev(`document.querySelector('#lundo').click(); null`);
  assert.deepEqual(J(a, '[S.pet.equip.head || null, S.pet.name, S.settings.bg]'), [null, 'Funki', 'bg_zimmer']);
  a.ev(`document.querySelector('[data-ltab=outfit]').click(); document.querySelector('[data-eq=schal]').click(); closeModal(); null`);
  assert.equal(J(a, 'S.pet.equip.neck'), 'schal', 'bleibt nach dem Schließen');
  const lg = J(a, '__log'); assert.ok(lg.some(m => /Aussehen gespeichert/.test(m)));
  assert.equal(J(a, 'lookSnap'), null);
});

test('v3.161: Deko aufstellen/wegnehmen lässt die anderen stehen, neue Deko landet nicht auf einer anderen, Auswahl gewinnt beim Greifen', () => {
  const a = app();
  const offs = () => JSON.parse(a.ev(`JSON.stringify(Object.fromEntries(Object.entries(decoOffs(S.deco, S.decoPos)).map(([k, v]) => [k, v.dx])))`));
  a.ev(`S.deco = {}; S.decoPos = {}; decoToggle(S.deco, S.decoPos, 'd_pflanze'); null`);
  const p0 = offs().d_pflanze;
  a.ev(`decoToggle(S.deco, S.decoPos, 'd_kaktus'); null`);
  const o1 = offs(); assert.equal(o1.d_pflanze, p0, 'Pflanze bleibt, wenn der Kaktus dazukommt (vorher: beide neu verteilt)');
  const box = id => JSON.parse(a.ev(`(() => { const b = decoBounds('${id}'), o = decoOffs(S.deco, S.decoPos)['${id}']; return JSON.stringify([b.x0 + o.dx, b.x1 + o.dx]); })()`));
  const [p, k] = [box('d_pflanze'), box('d_kaktus')]; assert.ok(k[1] < p[0] || k[0] > p[1], 'Kaktus steht neben der Pflanze, nicht darauf');
  a.ev(`decoToggle(S.deco, S.decoPos, 'd_lampe'); null`);
  const o2 = offs(); assert.equal(o2.d_pflanze, o1.d_pflanze); assert.equal(o2.d_kaktus, o1.d_kaktus);
  a.ev(`decoToggle(S.deco, S.decoPos, 'd_lampe'); null`);
  const o3 = offs(); assert.equal(o3.d_pflanze, o1.d_pflanze, 'Wegnehmen verschiebt die anderen nicht'); assert.equal(o3.d_kaktus, o1.d_kaktus);
  assert.match(require('fs').readFileSync(require('path').join(__dirname, '..', 'src/js/82-look-editor.js'), 'utf8'), /lookSel && order\.includes\(lookSel\)/, 'ausgewählte Deko gewinnt bei Überlappung');
});

test('v3.168: viele Körper-/Augenfarben und ein freier Farbwähler für beide', () => {
  const a = app();
  assert.ok(J(a, 'LOOK_COLORS.length') >= 40, 'deutlich mehr Körperfarben');
  assert.ok(J(a, 'EYE_COLORS.length') >= 24, 'deutlich mehr Augenfarben');
  assert.equal(J(a, 'new Set(LOOK_COLORS).size === LOOK_COLORS.length && new Set(EYE_COLORS).size === EYE_COLORS.length'), true, 'keine doppelten Farben');
  a.ev(`foldSet('look_col', true); foldSet('look_eye', true); lookModal('monster'); null`); // v3.282: Farben sind eingeklappt
  a.ev(`const c = document.querySelector('#lcc'); c.value = '#12ab34'; c.onchange(); null`);
  assert.equal(J(a, 'S.pet.look.col'), '#12ab34', 'eigene Körperfarbe gilt sofort');
  a.ev(`const e = document.querySelector('#lec'); e.value = '#ff00aa'; e.onchange(); null`);
  assert.equal(J(a, 'S.pet.look.eye'), '#ff00aa', 'eigene Augenfarbe gilt sofort');
  assert.equal(a.ev(`document.querySelector('#lcc').closest('.swatch').classList.contains('on')`), true, 'eigene Farbe ist als aktiv markiert');
});

test('v3.168: Augenfarbe ist bei jedem Wesen und jeder Stufe im Gesicht zu sehen', () => {
  const a = app();
  const miss = J(a, `(() => { const bad = []; for (const line of Object.keys(LINES)) for (let s = 1; s <= 10; s++) {
    const m = buildMonster(line, s, {mood: 'idle', look: {col: '#2b2438', eye: '#ff3b3b'}});
    const has = [...m.face.m.values(), ...m.front.m.values()].includes('#ff3b3b'); if (!has) bad.push(line + s); } return bad; })()`);
  assert.deepEqual(miss, [], 'bei diesen Wesen/Stufen fehlt die gewählte Augenfarbe');
});

test('v3.168: Augenfarbe wie die Körperfarbe wird sichtbar abgesetzt, kaputte Farbwerte fallen auf Standard zurück', () => {
  const a = app();
  assert.notEqual(J(a, `petColors('glut', {look: {col: '#ffffff', eye: '#ffffff'}}, 5).eye`), '#ffffff', 'weiß auf weiß wäre unsichtbar');
  assert.equal(J(a, `petColors('glut', {look: {col: '#2b2438', eye: '#ff3b3b'}}, 5).eye`), '#ff3b3b', 'gut sichtbare Wahl bleibt unverändert');
  assert.notEqual(J(a, `petColors('glut', {look: {col: '#ff3b3b', eye: '#ff3b3b'}}, 5).eye`), '#ff3b3b', 'rot auf rot wird abgesetzt');
  assert.equal(J(a, `petColors('glut', {look: {eye: 'rot'}}, 5).eye`), '#1a1030', 'kaputter Wert → Standard');
  assert.equal(J(a, `petColors('glut', {look: {col: 'blau'}}, 5).base`), J(a, 'LINES.glut.base'), 'kaputte Körperfarbe → Standardfarbe');
});
