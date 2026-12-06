// Pixel-Update (v3.184, Schritt 1) – läuft ohne jsdom: Modul in einer VM mit kleinen Platzhaltern.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const src = read('src/js/66-pixel-update.js');

function load(stage = 4) {
  let clock = 1e12; const events = [];
  const ctx = { ACHIEVEMENTS: [], FAQ: [], Math, JSON, Object, Array, String, performance: { now: () => 0 }, setInterval() {}, setTimeout() {}, hooks: { after() {} },
    now: () => clock, dkey: () => '2026-11-29', pick: a => a[0], rint: (a) => a, esc: s => s, save() {}, renderTop() {}, renderView() {}, closeModal() {}, toast() {}, sfx() {}, petSay: () => true, logErr: (w, e) => { throw e; },
    track: (k, d) => events.push(k), STAGE_NAMES: ['Ei', 'Baby', 'Knirps', 'Kind', 'Teen', 'Junior', 'Erwachsen', 'Champion', 'Ultra', 'Mega', 'Legende'],
    S: { settings: { frame: 'egg' }, ui: { tab: 'quests' }, stats: {}, coins: 500, pet: { stage, dead: false }, petPause: false } };
  vm.createContext(ctx); vm.runInContext(src + '\n;this.api = { fwState, fwOnEvent, fwTick, fwBuy, fwBurn, fwInstall, fwMedium, fwVirus, FW_GRACE_MS, FW_NEED, FW_PRICE };', ctx);
  ctx.fwModal = () => {}; vm.runInContext('fwModal = () => {};', ctx);
  return { ctx, A: ctx.api, events, tick: ms => { clock += ms; } };
}

test('Fällig bei Stufe 2/4/6/8/9 – immer nur das nächste Update; Gerät, nicht Pixelmonster', () => {
  const { ctx, A } = load(4); A.fwTick(); assert.equal(A.fwState().due, 1, 'Stufe 4, Gerät v0 → erst Update 1');
  ctx.S.pet.stage = 1; ctx.S.fw = null; A.fwTick(); assert.equal(A.fwState().due, 0, 'Stufe 1: nichts fällig');
  ctx.S.fw = null; A.fwState().ver = 5; ctx.S.pet.stage = 10; A.fwTick(); assert.equal(A.fwState().due, 0, 'alle 5 installiert');
});

test('Programmcode: Rang, Gegner, Boss; Rückgängig zieht ab, „erneut abgehakt“ zählt nicht', () => {
  const { A } = load();
  A.fwOnEvent('quest', { rank: 'E' }); A.fwOnEvent('quest', { rank: 'C' }); A.fwOnEvent('quest', { rank: 'S' }); A.fwOnEvent('resist', {}); A.fwOnEvent('foe_win', {});
  assert.equal(A.fwState().code, 1 + 2 + 3 + 1 + 5);
  A.fwOnEvent('quest_undo', { rank: 'S' }); assert.equal(A.fwState().code, 9);
  A.fwOnEvent('quest', { rank: 'B', redo: 1 }); assert.equal(A.fwState().code, 9);
});

test('Ablauf: kaufen → brennen (verbraucht nur den Bedarf) → installieren; danach nächstes Update', () => {
  const { ctx, A, events } = load(4); A.fwTick();
  A.fwBurn(); assert.equal(A.fwState().ready, 0, 'ohne Datenträger kein Brennen');
  A.fwBuy(); assert.equal(A.fwState().blank, true); assert.equal(ctx.S.coins, 500 - A.FW_PRICE[0]);
  A.fwState().code = 13; A.fwBurn(); assert.equal(A.fwState().ready, 1); assert.equal(A.fwState().code, 13 - A.FW_NEED[0], 'Rest bleibt');
  A.fwInstall(); assert.equal(A.fwState().ver, 1); assert.equal(A.fwState().due, 0);
  A.fwTick(); assert.equal(A.fwState().due, 2, 'Stufe 4 → gleich Update 2');
  ['fw_due', 'fw_buy', 'fw_burn', 'fw_install'].forEach(k => assert.ok(events.includes(k), k + ' geloggt'));
});

test('Schonfrist 3 Tage → Virus (nur Optik); Pause schiebt die Frist; Installieren beendet den Virus', () => {
  const { ctx, A, tick } = load(4); A.fwTick(); tick(A.FW_GRACE_MS - 1000); A.fwTick(); assert.equal(A.fwVirus(), false);
  ctx.S.petPause = true; const d0 = A.fwState().dueAt; tick(60000); A.fwTick(); assert.ok(A.fwState().dueAt > d0, 'Pause schiebt'); ctx.S.petPause = false;
  tick(A.FW_GRACE_MS); A.fwTick(); assert.equal(A.fwVirus(), true);
  const st = A.fwState(); st.blank = true; st.code = 50; A.fwBurn(); A.fwInstall(); assert.equal(A.fwVirus(), false);
});

test('Datenträger je Gehäuse, Verdrahtung, Migration, Flackern maßvoll', () => {
  const { ctx, A } = load(); assert.equal(A.fwMedium().n, 'Diskette'); ctx.S.settings.frame = 'console'; assert.equal(A.fwMedium().k, 'floppy', 'v3.325: immer 5¼″-Diskette (Retro-PC)');
  const state = read('src/js/30-state.js');
  assert.match(state, /const SCHEMA_V = \d+;/); assert.match(state, /if \(typeof fwOnEvent === 'function'\) fwOnEvent\(k, data\);/);
  const mig = state.match(/run: st => \{ \/\/ v3\.184\n([\s\S]*?)\n  \}\}/)[1];
  const fn = new Function('st', mig); [[0, 0], [3, 1], [4, 2], [9, 5], [10, 5]].forEach(([stage, ver]) => { const st = { pet: { stage } }; fn(st); assert.equal(st.fw.ver, ver, 'Stufe ' + stage); });
  const lcd = read('src/js/34-lcd.js'); assert.match(lcd, /fwLcdDraw\(ctx\)/); assert.match(lcd, /fwLcdTap\(pt\)/);
  assert.match(src, /shimmerMs: 400/, 'Scanlinien wechseln höchstens 2,5× pro Sekunde');
});

test('v3.186 Schritt 2: Animationen – Zustand ändert sich erst am Ende, Abbruch verliert nichts, Registrierung erst nach PFX_DEFS', () => {
  assert.match(src, /function fwFxReg\(\) \{ \/\/ Pixel-FX erst registrieren/);
  assert.match(src, /PFX_DEFS\['fw-burn'\] = \{ dur: 8\.4/); assert.match(src, /PFX_DEFS\['fw-install'\] = \{ dur: 7\.6/);
  assert.match(src, /if \(!A\.done\) return toast\(/, 'abgebrochen: nichts buchen');
  assert.match(src, /if \(kind === 'burn'\) fwBurnDone\(\); else fwInstallDone\(\);/);
  assert.match(src, /if \(!fwFxStart\('burn'\)\) fwBurnDone\(\);/, 'ohne Animation (z. B. Schlaf): sofort');
  assert.ok(!/PFX_DEFS\[/.test(src.split('function fwFxReg')[0]), 'kein PFX_DEFS-Zugriff beim Laden (Datei 66 kommt vor 99-dev-pixel-fx.js)');
  assert.match(src, /UPDATE ' \+ n \+ '\.0'/); assert.match(src, /kein Nachbau eines bekannten Bildes/);
  const menu = read('src/js/95-dev-pixel-menu.js'); ['fw:burnfx', 'fw:insfx', 'fw:glitch', 'fw:off'].forEach(k => assert.ok(menu.includes("B('" + k + "'"), k)); // v3.209: Knöpfe im DEV-Pult-Reiter „System“ (devPultSystemHtml)
});

test('v3.187 Schritt 3: Shop-Feld, Rucksack, Erfolge, FAQ – Datenträger ist kein normales Item (Sammel-Zähler unverändert)', () => {
  assert.match(src, /function fwShopHtml\(\)/); assert.match(src, /function fwBagHtml\(\)/);
  ['fw1', 'fw5', 'fwclean', 'fwcure'].forEach(id => assert.match(src, new RegExp("\\['" + id + "'")));
  assert.match(src, /FAQ\.push\(\['Was ist das Pixel-Update/);
  assert.match(read('src/js/84-geraet-design.js'), /typeof fwShopHtml === 'function' \? dsFold\('fw', 'Pixel-Update'/); // v3.348 (F3): Pixel-Update steht in Gerät & Design
  assert.match(read('src/js/81-view-more.js'), /typeof fwBagHtml === 'function' \? fwBagHtml\(\)/);
  assert.ok(!/ITEMS\.push|I\(\{/.test(src), 'kein Eintrag in ITEMS');
  const walk = read('src/js/65-welt-ausflug.js'); ['door1', 'door10', 'golf1', 'rope10'].forEach(id => assert.match(walk, new RegExp("\\['" + id + "'")));
  assert.match(walk, /if \(S\.settings\.magicDoor === false\) return '';/); assert.match(walk, /if \(!S\.ui\.walkHint\)/);
  assert.match(read('src/js/99-polaroid.js'), /\['pol1', 'Schnappschuss!'/);
});

test('Virus-Wurm (v3.198): einmal je Version, wenn das Update verschlafen wurde; Flackern bleibt', () => {
  const { ctx, A, events, tick } = load(4); const starts = [];
  vm.runInContext("var PFX_DEFS = { wurm: {} }, _pfx = null, _life = { lane: 0 }; var pfxCanRun = () => true; var pfxStart = (id) => { __starts.push(id); _pfx = { id, source: 'game' }; return true }; var document = { querySelector: () => null };", Object.assign(ctx, { __starts: starts }));
  A.fwTick(); assert.equal(starts.length, 0, 'fällig, aber Schonfrist läuft: kein Wurm');
  tick(A.FW_GRACE_MS + 1000); A.fwTick(); assert.ok(A.fwVirus(), 'Virus da'); assert.deepEqual(starts, ['wurm'], 'Wurm einmal');
  vm.runInContext('_pfx = null', ctx); A.fwTick(); A.fwTick(); assert.equal(starts.length, 1, 'nicht nochmal für dieselbe Version');
  assert.ok(A.fwVirus(), 'Flackern bleibt'); assert.ok(events.includes('virus_worm'));
});
