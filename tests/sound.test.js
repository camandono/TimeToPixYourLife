// Ruhe-Regel + chilligere Geräusche (v3.180) – läuft ohne jsdom (Quelltext + kleine VM).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const audio = read('src/js/31-audio.js'), ps = read('src/js/64-help-permissions-sounds.js'), life = read('src/js/99-pixel-life.js'), set = read('src/js/84-view-settings.js');

function load(state, found) {
  const block = audio.slice(audio.indexOf('let _sfxK = 1'), audio.indexOf("let _sndLast = 0"));
  const ctx = { S: state, document: { querySelector: () => (found ? {} : null) }, navigator: {}, logErr() {} };
  vm.createContext(ctx); vm.runInContext(block + '\n;this.SFX_LEVEL = SFX_LEVEL; this.SFX_SOFT = SFX_SOFT; this.SFX_QUIET_OK = SFX_QUIET_OK; this.soundQuiet = soundQuiet;', ctx);
  return ctx;
}

test('Ruhezone: Quest-Reiter und Fenster mit Texteingabe – abschaltbar', () => {
  assert.equal(load({ settings: {}, ui: { tab: 'quests' } }).soundQuiet(), true);
  assert.equal(load({ settings: {}, ui: { tab: 'pet' } }, true).soundQuiet(), true, 'Fenster mit Textfeld');
  assert.equal(load({ settings: {}, ui: { tab: 'pet' } }, false).soundQuiet(), false, 'Lesen ist keine Ruhezone');
  assert.equal(load({ settings: { quietEdit: false }, ui: { tab: 'quests' } }).soundQuiet(), false, 'Einstellung aus');
});

test('Pegel: häufige Geräusche leise und weich, Abhaken leise, seltene Ereignisse kräftig', () => {
  const { SFX_LEVEL, SFX_SOFT, SFX_QUIET_OK } = load({ settings: {}, ui: {} });
  ['sel', 'ok', 'coin', 'eat', 'scrub', 'pong'].forEach(n => { assert.ok(SFX_LEVEL[n] <= .6, n + ' leiser'); });
  ['sel', 'ok', 'coin', 'quest'].forEach(n => assert.ok(SFX_SOFT.has(n), n + ' weich'));
  assert.ok(SFX_LEVEL.quest < .6, 'Abhaken leiser');
  ['evolve', 'hatch', 'death', 'fanfare'].forEach(n => assert.equal(SFX_LEVEL[n], 1, n + ' bleibt kräftig'));
  assert.ok(SFX_QUIET_OK.has('quest') && !SFX_QUIET_OK.has('sel') && !SFX_QUIET_OK.has('coin'), 'in der Ruhezone nur Abhaken + Ereignisse');
});

test('Verdrahtung: sfx vibriert in der Ruhezone, Pixelmonster-Geräusche und Pixelmon-Leben schweigen, Schalter in den Einstellungen', () => {
  assert.match(audio, /if \(quiet && !SFX_QUIET_OK\.has\(n\)\) \{[^\n]*quietBuzz\(12\)/);
  assert.match(audio, /if \(g === sfxGain\) \{ v \*= _sfxK;/, 'Pegel wirkt nur auf Effekte, nicht auf Musik');
  assert.match(ps, /if \(!force && typeof soundQuiet === 'function' && soundQuiet\(\)\) return;/);
  assert.match(ps, /const PS_LEVEL = \{[^}]*step: \.55/);
  assert.match(life, /if \(typeof soundQuiet === 'function' && soundQuiet\(\)\) return;/);
  assert.match(set, /tog\('quietEdit', s\.quietEdit !== false, 'Ruhe beim Bearbeiten'/);
  assert.match(set, /k === 'quietEdit'\) \{ s\.quietEdit = s\.quietEdit === false; \}/);
});

test('v3.181: neue Geräusche (Licht, Tür, Garten, Ei, Bedürfnisse) mit Schaltern und Abwechslung', () => {
  ['switch', 'creak', 'water', 'pluck'].forEach(n => assert.match(audio, new RegExp("case '" + n + "':"), n));
  ['growl', 'sigh', 'knock', 'crackle'].forEach(n => assert.match(ps, new RegExp('  ' + n + ': \\(\\) =>'), n));
  assert.match(ps, /\['needs', '😩', 'Bedürfnisse'/); assert.match(ps, /\['egg', '🥚', 'Ei'/);
  assert.match(audio, /_sfxPitch = _sfxSoft \? \.96 \+ Math\.random\(\) \* \.08 : 1/, 'Tonhöhen-Streuung für häufige Töne');
  assert.match(read('src/js/35-care-actions.js'), /p\.lightOff = !p\.lightOff; sfx\('switch'\)/);
  assert.match(read('src/js/34-lcd.js'), /psnd\(p\.hatchAt - now\(\) < 60000 \? 'crackle' : 'knock', 'egg'\)/);
  assert.match(read('src/js/62-speech-daily-scenes.js'), /\{hunger: 'growl', fun: 'sigh', energy: 'wake'\}/);
  const g = read('src/js/52-garden-case-prints.js'); assert.match(g, /sfx\('water'\)/); assert.match(g, /sfx\('pluck'\)/);
});
