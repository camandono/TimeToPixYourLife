'use strict';
/* v3.323 (Etappe S1): Retro-PC-Story – Story-Tabelle als einzige Quelle, Freischaltungen, Migration v8 (S.saga).
   Vier Altstände (neu, Stufe 2, Stufe 6 mit PXY und Port genutzt, Stufe 9) werden wie echte Spielstände (Schema 7) gespeichert
   und neu geladen: niemand verliert etwas, das Intro (Kapitel 0) sehen nur neue Spieler. Konzept: docs/26-story-konzept.md */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp } = require('./helpers/app');

const root = path.resolve(__dirname, '..');
const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const boot = local => { const a = bootApp({ local }); cleanup.push(a); return a; };

/* Erzeugt einen gespeicherten Altstand (Schema 7, ohne S.saga) – so, wie ihn v3.322 hinterlassen hätte */
function oldSave(setup) {
  const a = boot({});
  a.ev(`S.dev = false; S.onboard = true; S.pet = newPet('glut'); S.pet.lastTick = now(); ${setup}; S.schema = 7; delete S.saga; saveNow(); null`);
  const local = { pixelyou_v1: a.ls('pixelyou_v1') }; const ev = a.ls('pixelyou_v1_ev'); if (ev) local.pixelyou_v1_ev = ev;
  a.close(); return local;
}
async function loadOld(setup) { const a = boot(oldSave(setup)); await a.ready(); a.ev('S.dev = false; null'); return a; }
const unlocked = a => J(a, `({ saver: saverUnlocked(), port: portalUnlocked(), pxy: pxyUnlocked(), dpx: storyUnlocked('dpx'), fn: updFnList().map(x => x[0]) })`);

test('Story-Tabelle ist die einzige Quelle: FW_STAGES/FW_NEED/FW_PRICE kommen aus STORY_STEPS', () => {
  const a = boot({});
  assert.deepEqual(J(a, 'FW_STAGES'), [2, 4, 6, 8, 9]);
  assert.deepEqual(J(a, 'FW_NEED'), [10, 20, 30, 40, 50], 'Programmcode unverändert');
  assert.deepEqual(J(a, 'FW_PRICE'), [80, 120, 130, 150, 170], 'Preise (v3.343: Update 3–5 günstiger, Andi)');
  assert.deepEqual(J(a, 'STORY_STEPS.map(s => s.unlock)'), ['saver', 'port', 'pxy', 'dpx', 'finale']);
  assert.deepEqual(J(a, 'STORY_STEPS.map(s => s.ver)'), [1, 2, 3, 4, 5], 'fortlaufend');
  assert.equal(J(a, 'STORY_STEPS[1].fails'), true, 'Update 2 = Trojaner (scheitert ab S4)');
  const src = fs.readFileSync(path.join(root, 'src', 'js', '66-pixel-update.js'), 'utf8');
  assert.doesNotMatch(src, /const FW_STAGES = \[/, 'keine zweite Stufen-Liste');
  for (const f of ['65-welt-portal.js', '67-bildschirmschoner.js', '67-pxy-konsole.js']) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, 'src', 'js', f), 'utf8'), /S\.fw\.ver >= \d/, f + ': keine fest verdrahtete Stufe');
  }
});

test('Zwischenupdate = eine Zeile mehr: Fälligkeit und Freischaltung folgen der Tabelle', () => {
  const a = boot({});
  a.ev(`S.dev = false; S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 3; S.pet.lastTick = now(); save = () => {};
    STORY_STEPS.splice(1, 0, { ver: 2, stage: 3, need: 15, price: 100, name: 'Zwischen', os: '1.1', unlock: 'extra' });
    STORY_STEPS.forEach((s, i) => { s.ver = i + 1; }); FW_STAGES.splice(0, FW_STAGES.length, ...STORY_STEPS.map(s => s.stage));
    FW_NEED.splice(0, FW_NEED.length, ...STORY_STEPS.map(s => s.need)); FW_PRICE.splice(0, FW_PRICE.length, ...STORY_STEPS.map(s => s.price));
    fwState().ver = 1; null`);
  a.ev('fwTick(); null');
  assert.equal(J(a, 'fwState().due'), 2, 'Zwischenupdate wird bei Stufe 3 fällig');
  assert.equal(J(a, 'FW_PRICE[fwState().due - 1]'), 100);
  assert.equal(J(a, "storyUnlocked('port')"), false, 'Port wandert eine Zeile nach hinten');
  a.ev('fwState().ver = 2; null'); assert.equal(J(a, "storyUnlocked('extra')"), true);
  assert.equal(J(a, "storyUnlocked('pxy')"), false, 'PXY jetzt erst ab Update 4');
});

test('Freischaltungen hängen an der Tabelle: Schoner 1 · Port 2 · PXY 3 · 3DPX 4 · Entwicklermodus alles', () => {
  const a = boot({});
  a.ev(`S.dev = false; S.onboard = true; S.pet = newPet('glut'); S.stats.walks = 0; save = () => {}; null`);
  const at = ver => { a.ev(`fwState().ver = ${ver}; S.saga = sagaDefault(); null`); return unlocked(a); };
  let u = at(0); assert.deepEqual([u.saver, u.port, u.pxy, u.dpx], [false, false, false, false]); assert.deepEqual(u.fn, ['pxos'], 'nur PX-OS');
  u = at(1); assert.deepEqual([u.saver, u.port, u.pxy, u.dpx], [true, false, false, false]);
  u = at(3); assert.deepEqual([u.saver, u.pxy, u.dpx], [true, true, false]);
  assert.equal(u.port, false, 'Port kommt aus Kapitel 2 (S.saga.port), nicht aus der Versionsnummer');
  u = at(4); assert.deepEqual([u.saver, u.pxy, u.dpx], [true, true, true]); assert.ok(u.fn.includes('dpx'));
  a.ev('fwState().ver = 0; S.dev = true; null'); u = unlocked(a); assert.deepEqual([u.saver, u.port, u.pxy, u.dpx], [true, true, true, true], 'DEV');
});

test('Update installieren: Update 1 → Schoner-Fenster, Update 2 → Port offen + Kapitel 2 (Anzeige aus der Tabelle)', () => {
  const a = boot({});
  a.ev(`S.dev = false; S.onboard = true; S.pet = newPet('glut'); S.pet.stage = 4; S.stats.walks = 0; save = () => {}; window.__shown = [];
    saverUnlockShow = () => __shown.push('saver'); portalUnlockShow = () => __shown.push('port'); null`);
  a.ev('fwState().due = 1; fwState().ready = 1; fwInstallDone(); null');
  assert.equal(J(a, 'S.saga.chapter'), 1); assert.equal(J(a, 'saverUnlocked()'), true); assert.equal(J(a, 'portalUnlocked()'), false);
  assert.match(J(a, `document.getElementById('toasts').textContent`), /Update 1 installiert · Pixel OS 1\.0/);
  a.ev('fwState().due = 2; fwState().ready = 2; fwInstallDone(); null');
  assert.equal(J(a, 'S.saga.chapter'), 2); assert.equal(J(a, 'S.saga.port'), true); assert.equal(J(a, 'portalUnlocked()'), true);
  assert.equal(J(a, 'S.saga.trojan'), true);
});

test('Migration Altstand „neu“ (Stufe 0, nichts benutzt): nichts frei, kein Port, Intro bleibt übersprungen (schon eingerichtet)', async () => {
  const a = await loadOld(`S.pet.stage = 0; S.fw = null`);
  assert.equal(J(a, 'S.schema'), J(a, 'SCHEMA_V')) // v3.329: aktuelles Schema (v9 Quest-Design);
  assert.equal(J(a, 'S.saga.chapter'), 0); assert.equal(J(a, 'S.saga.port'), false); assert.equal(J(a, 'S.saga.introDone'), true);
  const u = unlocked(a); assert.deepEqual([u.saver, u.port, u.pxy, u.dpx], [false, false, false, false]);
  assert.equal(J(a, 'S.saga.flags.keep_pxy || 0'), 0, 'PXY nie geöffnet → kommt mit Update 3');
});

test('Migration Altstand Stufe 2 (Update 1 drauf, Port schon frei): Port bleibt, Schoner kommt dazu', async () => {
  const a = await loadOld(`S.pet.stage = 2; S.fw = {ver: 1, due: 0, dueAt: 0, code: 7, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0}`);
  assert.equal(J(a, 'S.saga.chapter'), 1); assert.equal(J(a, 'S.saga.port'), true, 'hatte das Tor seit Update 1 → behält den Port');
  assert.equal(J(a, 'S.saga.trojan'), false); assert.equal(J(a, 'fwState().code'), 7, 'Programmcode bleibt');
  const u = unlocked(a); assert.deepEqual([u.saver, u.port, u.pxy, u.dpx], [true, true, false, false]);
});

test('Migration Altstand Stufe 6 mit PXY und Port genutzt (Update 2 drauf, Update 3 fällig): nichts geht verloren', async () => {
  const a = await loadOld(`S.pet.stage = 6; S.stats.walks = 4; S.fw = {ver: 2, due: 3, dueAt: now() - 3600000, code: 12, blank: true, ready: 0, virusSince: 0, said: {}, wormN: 0};
    pxyState().games['pixel-hopper'] = {best: 321, plays: 3}; track('pxy_open'); track('dpx_open')`);
  assert.equal(J(a, 'S.saga.chapter'), 2); assert.equal(J(a, 'S.saga.port'), true); assert.equal(J(a, 'S.saga.trojan'), true);
  assert.equal(J(a, 'S.saga.flags.keep_pxy'), 1); assert.equal(J(a, 'S.saga.flags.keep_dpx'), 1);
  const u = unlocked(a); assert.deepEqual([u.saver, u.port, u.pxy, u.dpx], [true, true, true, true], 'PXY und 3DPX bleiben, obwohl Update 3/4 fehlen');
  assert.deepEqual(J(a, `S.pxy.games['pixel-hopper']`), {best: 321, plays: 3}, 'PXY-Rekord unter alter ID');
  assert.deepEqual(J(a, '[fwState().due, fwState().blank, fwState().code]'), [3, true, 12], 'laufendes Update unverändert');
});

test('Migration Altstand Stufe 9 (alle Updates): alles frei, Kapitel 5', async () => {
  const a = await loadOld(`S.pet.stage = 9; S.fw = {ver: 5, due: 0, dueAt: 0, code: 40, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0}`);
  assert.equal(J(a, 'S.saga.chapter'), 5); assert.equal(J(a, 'S.saga.port'), true);
  const u = unlocked(a); assert.deepEqual([u.saver, u.port, u.pxy, u.dpx], [true, true, true, true]);
  assert.equal(J(a, 'fwOs(fwState().ver)'), '5.0');
});

test('Neuer Spielstand: S.saga mit Standardwerten, Intro noch nicht gesehen; S.story (Story-Buch) bleibt unberührt', async () => {
  const a = boot({}); await a.ready();
  assert.deepEqual(J(a, 'S.saga'), {chapter: 0, trojan: false, port: false, pxyMode: false, introDone: false, log: [], horses: [], flags: {}});
  assert.equal(J(a, 'S.schema'), J(a, 'SCHEMA_V')) // v3.329: aktuelles Schema (v9 Quest-Design);
  a.ev('stState(); null'); assert.equal(J(a, 'typeof S.story.pages'), 'object', 'Story-Buch nutzt weiter S.story');
});

test('Namen: Magischer Port, Consuetudo IA 13, Pixel Runner – interne IDs bleiben', () => {
  const html = fs.readFileSync(path.join(root, 'www', 'index.html'), 'utf8');
  assert.equal(html.search(/Magische[ns]? Tür|Magische[ns]? Tor\b|MAGISCHES TOR|MAGISCHE TÜR/), -1, 'kein altes Wort im Bau');
  assert.match(html, /<span class="rpcbadge">Consuetudo IA 13<\/span>/); assert.doesNotMatch(html, /PX 286/);
  assert.match(html, /\{ id: 'pixel-hopper', name: 'PIXEL RUNNER'/, 'angezeigter Name neu, ID alt');
  const g = fs.readFileSync(path.join(root, 'src', 'games', 'pixel-hopper', 'game.js'), 'utf8');
  assert.doesNotMatch(g, /Pixel Hopper|PIXEL HOPPER/); assert.match(g, /PIXEL RUNNER/);
  assert.match(html, /function portalUnlocked\(\)/, 'interner Name portal* bleibt');
});
