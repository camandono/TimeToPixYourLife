'use strict';
/* Arena-Kampf (Prototyp): Arena-Bild antippen → Auswahl → Vollbild-Kampf → Verlassen. Update 5: rundenbasiert; Gewohnheits-HP und Clean-Tage bleiben unberührt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));

async function app(foes = true) {
  const a = bootApp(); cleanup.push(a); await a.ready();
  a.ev(`S.trip = null; S.pet = newPet('glut'); S.pet.stage = 2; S.pet.dead = false;
    S.foes = ${foes ? `[{id: 'f1', name: 'Trägheit', look: 'blob', cat: 'fit', hp: 100, maxHp: 100}, {id: 'f2', name: 'Zucker', look: 'smoke', cat: 'mind', hp: 80, maxHp: 80}]` : '[]'};
    S.ui.tab = 'arena'; renderView(); null`);
  return a;
}
const click = (a, sel) => a.w.document.querySelector(sel).dispatchEvent(new a.w.MouseEvent('click', { bubbles: true }));

test('Arena-Bild antippen öffnet die Boss-Auswahl, Kampf startet, unsichtbare Fläche verlässt die Arena', async () => {
  const a = await app();
  click(a, '.ringwrap');
  assert.ok(a.w.document.querySelector('#akov.akpick'), 'Auswahl offen');
  assert.equal(a.w.document.querySelectorAll('.aktile').length, 3, '2 Gegner + Trainingspuppe (v3.358)');
  click(a, '.aktile[data-ak="f2"]');
  assert.equal(a.ev('_ak.sel'), 'f2');
  click(a, '#akgo');
  assert.ok(a.w.document.querySelector('#akov.akfight #akcv'), 'Kampfbild offen');
  assert.ok(a.w.document.querySelector('#akov #akexit'), 'unsichtbare Verlassen-Fläche bleibt');
  assert.ok(a.w.document.querySelector('#akov #rkm'), 'Update 5: Kampf-Menü vorhanden');
  // Runden-Kampf durchspielen: Intro → Menü → Angriff → Gegner → Ende der Runde; danach Finale (1 HP) und Sieg, ohne Fehler
  a.ev(`(() => { const A = _ak; let ts = 1000; const run = n => { for (let i = 0; i < n; i++, ts += 16) { akStep(A, ts); akDraw(A, ts); } };
    run(100); if (A.btl.ph !== 'menu') throw new Error('Menü erwartet: ' + A.btl.ph);
    rkChoose(A, {who: 'pet', mv: rkPetMoves(S.pet)[0]}); run(400);
    A.btl.hp.pet = 1; run(700);
    if (!A.btl.finaleDone) throw new Error('Finale erwartet');
    if (A.btl.hp.boss !== 0 || A.btl.ph !== 'over') throw new Error('Sieg erwartet: ' + A.btl.ph);
    run(150); })()`);
  assert.deepEqual(a.jsErrors, []);
  assert.equal(a.ev('S.foes[1].hp'), 80, 'Spielstand unverändert');
  click(a, '#akexit');
  assert.equal(a.w.document.getElementById('akov'), null);
  assert.equal(a.ev('_ak'), null);
});

test('ohne Boss im Ring: drei zufällige Gegner zur Auswahl, Kampf läuft ohne Fehler, kein Spielstand-Eintrag', async () => {
  const a = await app(false);
  click(a, '.ringwrap');
  assert.ok(a.w.document.querySelector('#akov.akpick'), 'Auswahl offen');
  assert.equal(a.w.document.querySelectorAll('.aktile').length, 4, '3 Zufallsgegner + Trainingspuppe (v3.358)');
  click(a, '#akgo');
  assert.ok(a.w.document.querySelector('#akov.akfight #akcv'), 'Kampfbild offen');
  assert.equal(a.ev('_ak.cv.width'), 320, 'Canvas hat die volle Kampfauflösung');
  a.ev(`(() => { const A = _ak; let ts = 1000; for (let i = 0; i < 200; i++, ts += 16) { akStep(A, ts); akDraw(A, ts); } })()`);
  assert.deepEqual(a.jsErrors, []);
  assert.equal(a.ev('S.foes.length'), 0, 'Zufallsgegner landen nicht im Spielstand');
  click(a, '#akexit');
  assert.equal(a.ev('_ak'), null);
});

test('v3.321: Mehrere Kämpfe hintereinander hängen keine weiteren resize-Listener an', async () => {
  const a = await app();
  a.ev(`window.__rs = 0; const _add = window.addEventListener, _rem = window.removeEventListener;
    window.addEventListener = function (t, ...r) { if (t === 'resize') window.__rs++; return _add.call(this, t, ...r); };
    window.removeEventListener = function (t, ...r) { if (t === 'resize') window.__rs--; return _rem.call(this, t, ...r); }; null`);
  click(a, '.ringwrap'); click(a, '#akgo');
  a.ev(`akFight(_ak.foe); akFight(_ak.foe); akPick(); null`); click(a, '#akgo');
  assert.equal(a.ev('window.__rs'), 1, 'genau ein resize-Listener aktiv');
  a.ev('akClose(); null');
  assert.equal(a.ev('window.__rs'), 0, 'nach dem Schließen keiner mehr');
  assert.deepEqual(a.jsErrors, []);
});
