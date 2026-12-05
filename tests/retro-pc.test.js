// v3.232/v3.233 Retro-PC (PX-OS-Vollbild, tippendes Pixelmonster): Klangprofile (alle Tastenarten, keine NaN), Einstellungen + Migration, Ruhe-Regel, Mehr-Kachel – VM ohne jsdom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const SRC = R('js/69-retro-pc.js');

function ctxWith(settings, quiet = false) {
  const nums = []; const rec = (...a) => a.forEach(x => { if (typeof x === 'number') nums.push(x); });
  const param = () => ({ value: 0, setValueAtTime: rec, linearRampToValueAtTime: rec, exponentialRampToValueAtTime: rec });
  const node = () => ({ connect() {}, start: rec, stop: rec, frequency: param(), gain: param(), Q: param(), type: '', buffer: null, setPeriodicWave() {} });
  const AC = { currentTime: 1, sampleRate: 8000, createBuffer: (c, n) => { rec(n); return { getChannelData: () => new Float32Array(Math.max(1, n)) }; },
    createBufferSource: node, createBiquadFilter: node, createGain: node, createOscillator: node };
  const ctx = { S: { settings: Object.assign({ sound: true, mute: false, vib: false }, settings), pet: null }, AC, sfxGain: {}, _sfxK: 1, _sfxSoft: false, _sfxPitch: 1,
    audio: () => AC, soundQuiet: () => quiet, tone: (...a) => { rec(...a.filter(x => typeof x === 'number')); ctx.tones++; }, tones: 0, logErr() {}, track() {}, sfx() {}, navigator: {},
    document: { addEventListener() {}, getElementById: () => null, querySelector: () => null }, setTimeout: f => { f(); return 1; }, clearTimeout() {}, performance: { now: () => 0 }, Math, nums };
  vm.createContext(ctx); vm.runInContext(SRC + ';this.KS = RPC_KEYSETS; this.KINDS = RPC_KINDS; this.rpcKey = rpcKey; this.rpcKeysetId = rpcKeysetId; this.rpcKeyGlobal = rpcKeyGlobal; this.rpcMonNext = rpcMonNext; this.TEXT = RPC_MON_TEXT; this.LAYOUT = RPC_LAYOUT; this.GEARS = RPC_GEARS;', ctx);
  return ctx;
}
test('Jedes Klangprofil hat Name, Freischalt-Quelle und spielt alle Tastenarten ohne NaN', () => {
  const c = ctxWith({}); const ids = Object.keys(c.KS);
  assert.deepEqual(ids, ['klack', 'soft', 'mech', 'typer', 'dome', 'home']);
  for (const id of ids) { const k = c.KS[id]; assert.ok(k.name && k.unlock, id); assert.equal(typeof k.play, 'function');
    for (const kind of c.KINDS) for (const row of [0, 1, 2, 3, 4]) assert.doesNotThrow(() => k.play(kind, row), id + ' ' + kind); }
  c.KS.typer.play('bell');
  assert.ok(c.nums.length > 100); assert.ok(c.nums.every(Number.isFinite), 'keine NaN/Infinity');
});
test('Standard ist der Pflege-Klack; unbekanntes Profil fällt darauf zurück', () => {
  assert.equal(ctxWith({}).rpcKeysetId(), 'klack'); assert.equal(ctxWith({ keyset: 'gibtsnicht' }).rpcKeysetId(), 'klack'); assert.equal(ctxWith({ keyset: 'typer' }).rpcKeysetId(), 'typer');
  assert.match(SRC, /burst\(0\.012, 3800 \* v, 1\.2, 'bandpass', 0\.55\); burst\(0\.045 \* thock, 420 \* v \/ thock, 0\.9, 'lowpass', 0\.6, 0\.004\); burst\(0\.02, 1800 \* v, 2, 'bandpass', 0\.18, 0\.006\)/, 'gleiche Bursts wie keyClick');
  assert.match(R('js/75-patches-v3.51-v3.64.js'), /burst\(0\.012, 3800 \* v, 1\.2, 'bandpass', 0\.55\); burst\(0\.045, 420 \* v, 0\.9, 'lowpass', 0\.6, 0\.004\)/);
  assert.match(SRC, /if \(k === 'key'\) rpcPlay\(\.5, true, rpcRnd\(\) \* \(RPC_ROWF\[i\] \|\| 1\), \(\) => tone\(880, 0\.04\)\)/, '„Weich“ = sfx(sel)');
});
test('Stumm, Ton aus und Ruhe-Regel: kein Ton', () => {
  for (const [s, q] of [[{ mute: true }, false], [{ sound: false }, false], [{}, true]]) {
    const c = ctxWith(s, q); for (const id of Object.keys(c.KS)) { c.S.settings.keyset = id; c.rpcKey('key', 2); c.rpcKey('enter', 2); }
    assert.equal(c.tones, 0); assert.equal(c.nums.length, 0, JSON.stringify(s)); }
  assert.match(R('js/31-audio.js'), /function soundQuiet\(\) \{/); assert.match(R('js/31-audio.js'), /const QUIET_SEL = '#mod textarea/);
  assert.doesNotMatch(SRC.replace(/function rpcConHtml\(\)[^\n]*/, ''), /<input|<textarea|contenteditable/, 'Tasten selbst gezeichnet, kein Eingabefeld (Ausnahme v3.282: Befehlszeile der Konsole)');
});
test('Tastenklang für alle Knöpfe nur mit Schalter', () => {
  assert.equal(ctxWith({}).rpcKeyGlobal(), false); assert.equal(ctxWith({ keysetGlobal: true }).rpcKeyGlobal(), true);
  assert.match(R('js/31-audio.js'), /if \(n === 'sel' && !quiet && S\.settings\.keysetGlobal && typeof rpcKeyGlobal === 'function' && rpcKeyGlobal\(\)\) return;/);
});
test('Spielstand: Standardwerte und Migration v4 für alte Stände', () => {
  const st = R('js/30-state.js'); assert.match(st, /keyset: 'klack', keysetGlobal: false/); assert.match(st, /const SCHEMA_V = (?:[4-9]|1[0-9]);/); /* v3.257: Schema 5 (Aussehen-Stufe) */
  const ctx = {}; vm.createContext(ctx); vm.runInContext(st.slice(st.indexOf('const SCHEMA_V'), st.indexOf('function runMigrations')) + ';this.M = MIGRATIONS;', ctx);
  const m = ctx.M.find(x => x.v === 4); assert.ok(m);
  const old = { settings: { sound: true } }; m.run(old); assert.equal(old.settings.keyset, 'klack'); assert.equal(old.settings.keysetGlobal, false);
  const own = { settings: { keyset: 'typer', keysetGlobal: true } }; m.run(own); assert.equal(own.settings.keyset, 'typer'); assert.equal(own.settings.keysetGlobal, true);
  assert.doesNotThrow(() => m.run({}));
});
test('Mehr-Kachel, Einstellungen, DEV-Pult, kein Speichern von Getipptem', () => {
  assert.match(R('js/81-view-more.js'), /retro: \['Retro-PC', 'retropc', \(\) => rpcModal\(\), \[[^\]]*\], 'PX-OS'\]/);
  assert.match(R('js/11-data-sprites.js'), /retropc:\[/); assert.match(R('css/69-retro-pc.css'), /button\.mt-retro\{/);
  assert.match(R('css/69-retro-pc.css'), /#rpcball\{[^}]*background-color:#8e9096/, 'graue Kugel');
  const set = R('js/84-view-settings.js'); assert.match(set, /<select id="skeyset">/); assert.match(set, /<option value="\$\{id\}"/); assert.match(set, /tog\('keysetGlobal', !!s\.keysetGlobal/);
  assert.match(R('js/87-dev-testprofile.js'), /rpcDevSec\(B, sec\)/); for (const a of ['open', 'boot', 'off', 'mon', 'fluff', 'disk', 'bell']) assert.match(SRC, new RegExp(`B\\('rpc:${a}'`), a);
  assert.doesNotMatch(SRC, /track\([^)]*lines/, 'Text nie loggen'); assert.doesNotMatch(SRC, /S\.(rpc|retro)/, 'nichts Getipptes im Spielstand');
  for (const d of ['album', 'diary', 'notes', 'kapsel']) assert.match(SRC, new RegExp(`\\{id: '${d}'`));
});

// ---- v3.233: Pixelmonster tippt wie ein Mensch (reine Logik, ohne DOM) ----
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function simulate(c, n, seed) { const st = { gear: 'steady', run: 0, txt: '', i: 0, queue: [] }, rnd = seeded(seed), evs = [], done = []; let line = '';
  for (let k = 0; k < n; k++) { const e = c.rpcMonNext(st, rnd); evs.push(e); if (e.skip) continue;
    if (e.k === 'key') line += e.ch; else if (e.k === 'space') line += ' '; else if (e.k === 'back') line = line.slice(0, -1); else if (e.k === 'enter') { done.push(line); line = ''; } }
  return { evs, done, st }; }
test('Monster tippt echte Sätze – Vertipper werden korrigiert, nur Tasten der Tastatur', () => {
  const c = ctxWith({}), r = simulate(c, 3000, 7), keys = new Set(c.LAYOUT.flat().filter(x => !x.startsWith('*')));
  assert.ok(r.done.length > 20); r.done.forEach(l => assert.ok(c.TEXT.includes(l), 'fertige Zeile ist ein Satz: ' + l));
  r.evs.filter(e => e.k === 'key' && !e.skip).forEach(e => assert.ok(keys.has(e.ch), 'Taste gibt es: ' + e.ch));
  c.TEXT.forEach(t => [...t].forEach(ch => assert.ok(ch === ' ' || keys.has(ch), 'Satztext nur mit Tastaturzeichen: ' + ch)));
  assert.ok(r.evs.some(e => e.k === 'back'), 'ab und zu ein Vertipper mit Backspace');
});
test('Monster-Tempo: wechselnde Gänge, Pausen nach Sätzen, nie unter 70 ms', () => {
  const c = ctxWith({}), r = simulate(c, 4000, 42), letters = r.evs.filter(e => e.k === 'key' && !e.skip).map(e => e.gap), enters = r.evs.filter(e => e.k === 'enter').map(e => e.gap);
  assert.ok(r.evs.every(e => Number.isFinite(e.gap) && (e.skip || e.gap >= 70)), 'keine NaN, nie zu schnell');
  assert.ok(Math.min(...letters) < 140, 'flinke Phasen'); assert.ok(letters.filter(g => g > 260).length > 20, 'bedächtige Phasen');
  assert.ok(enters.length && Math.min(...enters) >= 900, 'nach jedem Satz Denkpause (Enter)');
  const gears = new Set(); { const st = { gear: 'steady', run: 0, txt: '', i: 0, queue: [] }, rnd = seeded(3); for (let k = 0; k < 400; k++) { c.rpcMonNext(st, rnd); gears.add(st.gear); } } assert.equal(gears.size, 3, 'alle drei Tempo-Gänge kommen vor');
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length; assert.ok(mean(letters) > 130 && mean(letters) < 300, 'durchschnittlich menschliches Tippen');
});
test('PX-OS ist ein eigener Vollbild-Bereich (kein Fenster, kein Schreibtisch) und Android-Zurück beendet ihn', () => {
  assert.match(SRC, /function rpcModal\(\) \{/); assert.match(SRC, /document\.body\.appendChild\(el\)/); assert.doesNotMatch(SRC, /openModal\(/, 'kein Fenster');
  assert.doesNotMatch(SRC, /rdesk|rcrt|rbez/, 'kein Schreibtisch mehr'); for (const f of ['rpcBoot', 'rpcGo', 'rpcExit', 'rpcDeskHtml']) assert.match(SRC, new RegExp('function ' + f + '\\('));
  assert.match(R('css/69-retro-pc.css'), /#rpc\{position:fixed;inset:0;/); assert.match(R('js/74-patches-v3.33-v3.50.js'), /document\.getElementById\('rpc'\) && typeof rpcExit === 'function'\) \{ rpcExit\(\); return; \}/);
  for (const a of ['write', 'mon', 'klang', 'maus', 'spiel']) assert.match(SRC, new RegExp(`\\{id: '${a}'`), a);
});

test('v3.235: Wischen über die Tastatur tippt Tasten der Reihe nach, mehrere Finger gleichzeitig', () => {
  assert.match(SRC, /kb\.addEventListener\('pointermove'/); assert.match(SRC, /document\.elementFromPoint\(x, y\)/); assert.match(SRC, /Math\.hypot\(dx, dy\) \/ 7/, 'schnelle Wischer werden abgetastet');
  assert.match(SRC, /pts = new Map\(\)/, 'ein Eintrag pro Finger'); assert.doesNotMatch(SRC, /\bb\.setPointerCapture/, 'kein Zeigerfang mehr pro Taste'); assert.match(R('css/69-retro-pc.css'), /#rpckbd\{touch-action:none;/);
});

test('v3.236: Finger rutscht ab → Taste geht hoch, nächste drückt nur wenn da eine ist', () => {
  assert.match(SRC, /const go = \(id, p, k\) => \{ if \(k === p\.b\) return; lift\(id, p\); if \(!k\) return; p\.b = k;/);
});

/* v3.297 (Andi): Retro-PC wie ein echter alter PC – Titelleiste mit X, Knöpfe unten am Monitor, kein Weiß dahinter, große Konsole */
test('v3.297 Gehäuse: Titelleiste mit X, Knöpfe am Monitorrahmen, Netzschalter, keine „.rbar“ (erbte Weiß vom Fortschrittsbalken)', () => {
  const css = R('css/69-retro-pc.css');
  assert.match(SRC, /<div class="rpcwin">[^`]*<span id="rpctitle">[^`]*<button type="button" id="rpcx"/);
  assert.match(SRC, /<div class="rpcctl"><button type="button" id="rpcback">[^`]*id="rpcphos"[^`]*id="rpcoff"/, 'Knöpfe unten am Monitor');
  assert.ok(SRC.indexOf('id="rpcglass"') < SRC.indexOf('class="rpcctl"'), 'Knopfleiste liegt UNTER dem Bildschirm');
  assert.doesNotMatch(SRC, /class="rbar"/); assert.doesNotMatch(css, /\.rbar/);
  assert.match(SRC, /querySelector\('#rpcx'\)\.onclick = \(\) => \{ sfx\('sel'\); rpcExit\(\); \}/, 'X schließt');
  assert.match(SRC, /querySelector\('#rpcoff'\)\.onclick = \(\) => \{ sfx\('switch'\); rpcPower\(!_rpc\.power\); \}/, 'AUS schaltet aus/ein');
  assert.match(SRC, /querySelector\('#rpcpwr'\)\.onclick/);
  assert.match(css, /#rpc \.rcon\{height:45%!important/, 'Konsole knapp die Hälfte');
});

test('v3.297 Kontrast: Beschriftungen am Gehäuse erfüllen WCAG AA (≥ 4,5:1)', () => {
  const lum = h => { const v = h.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const css = R('css/69-retro-pc.css'), has = s => assert.ok(css.includes(s), s);
  has('color:#f3ecd8'); has('linear-gradient(180deg,#3a352b,#24201a)'); has('color:#3b3326'); has('color:#4d4433'); has('color:#1b1710');
  for (const [fg, bg, w] of [['#f3ecd8', '#3a352b', 'Knopf-Schrift'], ['#9dffb5', '#3a352b', 'GRÜN'], ['#ffd28a', '#3a352b', 'BERNSTEIN'], ['#3b3326', '#bfb594', 'Typenschild'], ['#4d4433', '#c4bb9e', 'Gehäuse-Plakette'], ['#ffffff', '#2d4fb4', 'Titel'], ['#1b1710', '#d8cfb4', 'X']])
    assert.ok(ratio(fg, bg) >= 4.5, `${w}: ${ratio(fg, bg).toFixed(2)}`);
});
