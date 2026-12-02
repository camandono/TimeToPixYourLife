'use strict';
/* v3.243: zentraler Takt, „Nutzer arbeitet“ (Vorrang), Zustands-Übergang walkSet, Klettern in Fenstern – ohne jsdom. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src/js', f), 'utf8');
const T = R('02-takt.js'), V = R('39-vorrang.js'), A = R('65-welt-ausflug.js');

test('Takt: ein Bild für alle, gleiche id nie doppelt, steht ohne Abonnenten und bei verborgener App still', () => {
  let rafN = 0, cb = null; const doc = { hidden: false, addEventListener() {} };
  const ctx = { document: doc, requestAnimationFrame: f => { rafN++; cb = f; return rafN; }, logErr() {}, performance: { now: () => 0 }, Map, WeakMap, Math };
  vm.createContext(ctx); vm.runInContext(T + ';this._takt=_takt;', ctx);
  const seen = []; ctx.taktAdd('a', () => seen.push('a')); ctx.taktAdd('b', () => seen.push('b')); ctx.taktAdd('a', () => seen.push('a2'));
  assert.equal(rafN, 1, 'nur EIN angefordertes Bild'); cb(16); assert.deepEqual(seen, ['a2', 'b'], 'ersetzt, nicht doppelt');
  ctx.taktDel('a'); ctx.taktDel('b'); seen.length = 0; const n = rafN; cb(32); assert.equal(rafN, n, 'ohne Abonnenten keine Schleife');
  doc.hidden = true; ctx.taktAdd('c', () => {}); assert.equal(rafN, n, 'verborgen: kein Bild');
  ctx.taktAdd('err', () => { throw new Error('x'); }); doc.hidden = false; ctx.taktKick(); cb(48); assert.ok(ctx._takt.n >= 3, 'Fehler bremst den Takt nicht');
});

test('Vorrang: eine Eingabe-Quelle, „Nutzer arbeitet“ für ein paar Sekunden, Abonnenten werden benachrichtigt', () => {
  const ctx = { S: { ui: {} }, document: { hidden: false, addEventListener() {}, querySelector: () => null, getElementById: () => null, activeElement: null }, Date, logErr(w, e) { throw e; }, now: () => Date.now() };
  vm.createContext(ctx); vm.runInContext(V + ';this.vrInput=vrInput;this.vrUserBusy=vrUserBusy;this.vrOnInput=vrOnInput;', ctx);
  assert.equal(ctx.vrUserBusy(), false);
  let got = null; ctx.vrOnInput((t, k) => { got = k; }); ctx.vrInput('scroll');
  assert.equal(got, 'scroll'); assert.equal(ctx.vrUserBusy(), true, 'gerade gescrollt = arbeitet');
  ctx.document.activeElement = { matches: () => true }; assert.equal(ctx.vrUserBusy(0), true, 'Eingabefeld hat den Fokus');
  assert.match(R('67-zufall-takt.js'), /vrOnInput\(t => \{ _rndInput = t; \}\)/, 'keine eigenen Listener mehr');
  assert.match(require('./helpers/zerstoerung-src').czSource(), /vrOnInput\(/);
  assert.match(R('40-ui-helpers.js'), /Date\.now\(\) - _vrInput < 2500\) return;/, 'Auto-Fenster nicht mitten ins Tippen');
});

test('Draußen: Ruhe-Modus, Quest-Jubel hat Vorrang, ein Zustands-Übergang, fester Rechenschritt', () => {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], setInterval() {}, hooks: { after() {}, before() {} }, Math, Object, Array, JSON, performance: { now: () => 0 }, sfx() {},
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rint: a => a, pick: a => a[0], S: { ui: { tab: 'pet' } }, innerWidth: 400, innerHeight: 800 };
  vm.createContext(ctx); vm.runInContext(A + ';Object.assign(this,{walkSet,WALK_CALM,WALK_CFG,walkModMood});', ctx);
  const o = { st: 'golf', golf: { i: 1 }, ball: {}, act: { n: 'dance' }, tx: 5, after: 'x', rope: {}, j: {}, plat: { key: 'p' }, slide: 30, pressEl: null };
  ctx.walkSet(o, 'jump', { j: { t0: 1 } });
  assert.equal(o.st, 'jump'); assert.equal(o.golf, null); assert.equal(o.act, null); assert.equal(o.tx, null); assert.equal(o.rope, null); assert.equal(o.plat, null); assert.equal(o.slide, 0); assert.deepEqual(o.j, { t0: 1 });
  ['look', 'sit', 'gaze'].forEach(n => assert.ok(ctx.WALK_CALM.includes(n), n)); ['dance', 'golf', 'zap', 'hop2', 'walk'].forEach(n => assert.ok(!ctx.WALK_CALM.includes(n), n + ' nicht beim Arbeiten'));
  assert.ok(ctx.WALK_CFG.step > 0 && ctx.WALK_CFG.step <= 1 / 60, 'fester Schritt'); assert.ok(ctx.WALK_CFG.accel > 0 && ctx.WALK_CFG.decel > 0);
  assert.equal(ctx.walkModMood('Füttern').act, 'look'); assert.equal(ctx.walkModMood('Statistik').act, 'gaze'); assert.equal(ctx.walkModMood('Irgendwas'), null);
  assert.match(A, /o\.cheerDue = performance\.now\(\); o\.idleUntil = 0;/, 'Quest unterbricht Spaß');
  assert.match(A, /if \(busy && !WALK_CALM\.includes\(n\)\) return;/, 'beim Arbeiten nur Ruhiges');
  assert.match(A, /walkModSpots\(sh, r, bot\)/, 'Fenster-Inhalt ist begehbar');
  assert.match(A, /taktAdd\('walk', walkFrame\)/, 'zentraler Takt'); assert.doesNotMatch(A, /requestAnimationFrame\(walkFrame\)/);
  assert.match(A, /if \(t < 0\) return;   \/\/ v3\.243: noch in der Hocke/, 'Absprung-Hocke');
});

test('Fenster-Optik: jedes Fenster bekommt einen Bereich, bestätigende Hauptknöpfe werden grün', () => {
  const U = R('40-ui-helpers.js'), f = U.slice(U.indexOf('const MODAL_AREAS'), U.indexOf('function modalPolish'));
  const ctx = {}; vm.createContext(ctx); vm.runInContext(f + ';this.modalArea=modalArea;this.re=MODAL_OK_RE;', ctx);
  assert.equal(ctx.modalArea('SOS – Atmen'), 'sos'); assert.equal(ctx.modalArea('Neue Quest'), 'quest'); assert.equal(ctx.modalArea('Einstellungen'), 'system');
  assert.equal(ctx.modalArea('Erfolge & Album'), 'erfolg'); assert.equal(ctx.modalArea('Pixel-Garten'), 'pixel'); assert.equal(ctx.modalArea('Geld & Schatzhort'), 'geld'); assert.equal(ctx.modalArea('Irgendwas'), 'info');
  ['Speichern', '✓ Eintragen', '🌙 Schonmodus aktivieren', '3 Quests übernehmen'].forEach(t => assert.ok(ctx.re.test(t), t)); ['Neuer Eintrag', 'Würfeln!', 'Weiter'].forEach(t => assert.ok(!ctx.re.test(t), t));
  assert.match(R('../css/66-fenster-bereiche.css'), /\.sheet\[data-area\]:not\(\[data-nm\]\):not\(\.dsheet\)>h2>span/, 'eigene Themen bleiben');
});

test('Verhalten: Gedächtnis dämpft Wiederholungen, Neugier/Langeweile verschieben die Auswahl, Zufall austauschbar', () => {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], setInterval() {}, hooks: { after() {}, before() {} }, Math, Object, Array, JSON, performance: { now: () => 0 }, sfx() {},
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rint: a => a, pick: a => a[0], S: { ui: { tab: 'pet' } }, innerWidth: 400, innerHeight: 800 };
  vm.createContext(ctx); vm.runInContext(A + ';Object.assign(this,{walkWeight,walkPickW,walkMoodTick});', ctx);
  assert.equal(ctx.walkWeight('look', 8, ['look', 'sit'], 0, 0), 2, 'gerade erst gemacht: ein Viertel');
  assert.equal(ctx.walkWeight('look', 8, ['look', 'a', 'b', 'c'], 0, 0), 4.8, 'etwas länger her: 60 %');
  assert.equal(ctx.walkWeight('walk', 30, ['walk'], 0, 0), 30, 'Laufen wird nie gedämpft');
  assert.ok(ctx.walkWeight('read', 9, [], 1, 0) > 20, 'neugierig: mehr lesen'); assert.ok(ctx.walkWeight('dance', 5, [], 0, 1) > 12, 'gelangweilt: mehr tanzen');
  const opts = [['a', 1], ['b', 3]]; assert.equal(ctx.walkPickW(opts, () => 0.1), 'a'); assert.equal(ctx.walkPickW(opts, () => 0.9), 'b'); assert.equal(ctx.walkPickW([], () => .5), null);
  const o = { moodT: 0, cur: 1, bore: 0 }; ctx.walkMoodTick(o, 5000); assert.ok(o.cur < 1 && o.bore > 0, 'Neugier klingt ab, Langeweile wächst');
  assert.match(A, /o\.newQ = nq\.key; o\.cur = 1;/, 'neue Quest macht neugierig');
  assert.match(R('40-ui-helpers.js'), /OB_STEPS = \['welcome', 'egg', 'profile'/, 'Erststart (v3.275): erst das Ei, dann das Profil');
});

test('Hochnehmen: walkGrabGo hängt das Pixelmonster wirklich an den Finger (Regression v3.243)', () => {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], setInterval() {}, setTimeout() {}, clearTimeout() {}, hooks: { after() {}, before() {} }, Math, Object, Array, JSON, performance: { now: () => 1000 }, sfx() {},
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rint: a => a, pick: a => a[0], S: { ui: { tab: 'pet' }, stats: {} }, innerWidth: 400, innerHeight: 800,
    document: { body: { classList: { add() {}, remove() {} } } }, navigator: {}, logErr() {} };
  vm.createContext(ctx); vm.runInContext(A + ';this.walkGrabGo=walkGrabGo;', ctx);
  const o = { st: 'stand', x: 100, y: 200, hh: 30, m: 10, fx: [], plat: { key: 'p' }, act: { n: 'look' } }, w = { phase: 'out', o, pr: { id: 7, x0: 100, y0: 185, t0: 900 } };
  ctx.walkGrabGo(w);
  assert.equal(o.st, 'held'); assert.ok(w.gr && w.gr.id === 7, 'Finger gemerkt (w.gr)'); assert.equal(w.pr, null); assert.equal(o.plat, null); assert.equal(o.act, null);
});

test('Kein Code hinter Zeilen-Kommentaren verschluckt (Schutz gegen den Fehler aus v3.243/v3.246)', () => {
  const files = fs.readdirSync(path.join(__dirname, '..', 'src/js')).filter(f => f.endsWith('.js'));
  const bad = [];
  files.forEach(f => R(f).split('\n').forEach((l, i) => { const m = l.match(/\/\/ v3\.(24[2-9]|2[5-9]\d)[^\n]*/); if (m && /(\bif \(|\belse\b|\bconst |\blet |\breturn\b|\b[woS]\.[a-zA-Z]+ = )/.test(m[0])) bad.push(f + ':' + (i + 1)); }));
  assert.deepEqual(bad, [], 'Code steht hinter // – er wird nie ausgeführt');
});
