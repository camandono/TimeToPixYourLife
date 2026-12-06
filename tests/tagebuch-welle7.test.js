'use strict';
/* v3.366 (Sammelauftrag Welle 7, G1–G4): Tagebuch im Vollbild, Ruhe beim Schreiben, Blättern, mehrere Bilder. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const CSS = fs.readFileSync(path.join(__dirname, '..', 'src/css/51-tagebuch-seiten.css'), 'utf8');
async function app() {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(30);
  a.ev(`S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.hatchAt = 0; closeModal(); S.settings.diaryLock = false; S.settings.diaryPin = '';
    const day = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);
    S.diary = [[2026, 12, 5], [2026, 12, 1], [2026, 11, 20], [2026, 10, 3]].map(([y, m, d], i) => ({id: 'e' + i, t: new Date(y, m - 1, d, 12).getTime(), d: day(y, m, d), m: 1, text: 'Seite ' + i, tags: [], grat: []}));
    S.wins = []; null`);
  return a;
}

test('G1: Tagebuch und Schreibseite öffnen im Vollbild, andere Fenster nicht', async () => {
  const a = await app();
  a.ev(`moodModal('book'); null`);
  assert.equal(J(a, `!!document.querySelector('#mod .sheet.dfull.dsheet')`), true);
  a.ev(`diaryEditor(); null`);
  assert.equal(J(a, `!!document.querySelector('#mod .sheet.dfull')`), true, 'Schreiben auch im Vollbild');
  a.ev(`closeModal(); openModal('Test', '<p>x</p>'); null`);
  assert.equal(J(a, `!!document.querySelector('#mod .sheet.dfull')`), false, 'Klasse wird beim nächsten Fenster entfernt');
  assert.match(CSS, /#mod \.sheet\.dfull\{[^}]*height:100dvh/);
  assert.match(CSS, /safe-area-inset-top/);
  assert.match(CSS, /prefers-reduced-motion:reduce/);
});

test('G2: offenes Tagebuch = keine Sprechblasen, keine Töne, Bildschirm gilt als verdeckt', async () => {
  const a = await app();
  a.ev(`closeModal(); null`);
  assert.equal(J(a, `diaryOpen()`), false);
  a.ev(`moodModal('book'); null`);
  assert.equal(J(a, `diaryOpen()`), true);
  assert.equal(J(a, `soundQuiet()`), true, 'auch wenn quietEdit aus ist');
  a.ev(`S.settings.quietEdit = false; null`);
  assert.equal(J(a, `soundQuiet()`), true);
  assert.equal(J(a, `screenCovered()`), true);
  assert.equal(J(a, `petSay('Hallo!', true)`), false, 'auch erzwungene Sprüche warten');
  a.ev(`closeModal(); null`);
  assert.equal(J(a, `diaryOpen()`), false);
});

test('G3: Buch zeigt einen Monat, blättert über leere Monate, Woche und Springen', async () => {
  const a = await app();
  a.ev(`moodModal('book'); null`);
  const ids = () => J(a, `[...document.querySelectorAll('#dpgbody [data-did]')].map(x => x.dataset.did)`);
  assert.deepEqual(ids(), ['e0', 'e1'], 'neuester Monat (Dezember)');
  assert.equal(J(a, `!!document.getElementById('dmore')`), false, 'keine endlose Liste mehr');
  assert.equal(J(a, `document.querySelector('[data-dpg="next"]').disabled`), true);
  a.ev(`document.querySelector('[data-dpg="prev"]').click(); null`);
  assert.deepEqual(ids(), ['e2'], 'November');
  a.ev(`document.querySelector('[data-dpg="prev"]').click(); null`);
  assert.deepEqual(ids(), ['e3'], 'Oktober (leere Monate dazwischen gäbe es nicht)');
  assert.equal(J(a, `document.querySelector('[data-dpg="prev"]').disabled`), true);
  a.ev(`const j = document.getElementById('dpgjump'); j.value = '2026-12-03'; j.onchange(); null`);
  assert.deepEqual(ids(), ['e0', 'e1']);
  a.ev(`document.querySelector('[data-dpgm="week"]').click(); null`);
  assert.deepEqual(ids(), ['e0', 'e1'], 'Woche Mo 30.11. – So 6.12.');
  assert.match(J(a, `document.querySelector('.dpglbl').textContent`), /30\.11\. – 6\.12\.2026/);
  a.ev(`document.querySelector('[data-dpg="prev"]').click(); null`);
  assert.deepEqual(ids(), ['e2'], 'Woche mit 20.11.');
  /* Wischen nach links = neuere Seite */
  a.ev(`const pb = document.getElementById('dpgbody'); const T = (type, x) => { const ev = new window.Event(type); ev.touches = [{clientX: x, clientY: 100}]; ev.changedTouches = ev.touches; pb.dispatchEvent(ev); }; T('touchstart', 300); T('touchend', 150); null`);
  assert.deepEqual(ids(), ['e0', 'e1'], 'Wischen blättert');
  /* Schließen und neu öffnen = wieder neueste Seite */
  a.ev(`document.querySelector('[data-dpg="prev"]').click(); closeModal(); moodModal('book'); null`);
  assert.deepEqual(ids(), ['e0', 'e1']);
  a.ev(`diaryPg.mode = 'month'; null`);
  for (const b of J(a, `[...document.querySelectorAll('.dpager button')].map(b => b.dataset.dpg || b.dataset.dpgm)`)) assert.ok(b);
  assert.match(CSS, /\.dpager \.dpgbtn\{min-width:44px;min-height:44px/);
  assert.match(CSS, /\.dpgmode button\{min-height:44px/);
});

test('G4: mehrere Bilder je Eintrag, gedeckelt, im Buch als Gitter, in der Sicherung', async () => {
  const a = await app();
  a.ev(`S.photos = [1, 2, 3, 4, 5].map(i => ({d: '2026-12-05', t: 1000 + i, img: 'data:image/png;base64,AA==', raw: true}));
    S.diary[0].ph = 1001; S.diary[0].phx = [1002, 1003, 1003, 1001, 1004, 1005]; null`);
  assert.deepEqual(J(a, `diaryPhx(S.diary[0])`), [1002, 1003, 1004], 'ohne Doppelte/Hauptbild, max. 3 weitere');
  assert.equal(J(a, `DIARY_PH_MAX`), 4);
  a.ev(`moodModal('book'); null`);
  assert.equal(J(a, `document.querySelectorAll('[data-did="e0"] .dphx img').length`), 3);
  assert.equal(J(a, `document.querySelectorAll('[data-did="e0"] img.dphoto').length`), 4);
  /* Galerie-Auswahl: mehrere Dateien, die ersten DIARY_PH_MAX werden übernommen */
  a.ev(`diaryRawPhoto = (f, done) => { const ph = {d: dkey(), t: 2000 + f.n, img: 'data:image/png;base64,AA==', raw: true}; S.photos.push(ph); done(ph); };
    window._got = null; diaryRawPhotos([1, 2, 3, 4, 5, 6].map(n => ({n})), ts => { window._got = ts; }); null`);
  await sleep(20);
  assert.deepEqual(J(a, `window._got`), [2001, 2002, 2003, 2004]);
  /* Editor: Eingabe erlaubt mehrere Dateien, Zusatzbild lässt sich einzeln entfernen, Speichern behält phx */
  a.ev(`diaryEditor(S.diary[0]); null`);
  assert.equal(J(a, `document.getElementById('dphrawin') ? document.getElementById('dphrawin').multiple : 'kein Feld (Bild da)'`), 'kein Feld (Bild da)');
  assert.equal(J(a, `document.querySelectorAll('[data-dphx]').length`), 3);
  a.ev(`document.querySelector('[data-dphx="1003"]').click(); null`);
  assert.equal(J(a, `document.querySelectorAll('[data-dphx]').length`), 2);
  a.ev(`document.getElementById('dsave').click(); null`);
  assert.deepEqual(J(a, `S.diary.find(e => e.id === 'e0').phx`), [1002, 1004]);
  /* Sicherung: Fotos liegen in S.photos und damit im Spielstand */
  assert.ok(J(a, `JSON.parse(JSON.stringify(S)).photos.some(p => p.t === 1004)`));
  a.ev(`closeModal(); diaryDraft = null; diaryEditor(); null`);
  assert.equal(J(a, `document.getElementById('dphrawin').multiple`), true);
});
