'use strict';
/* Bedienung, Barrierefreiheit, Akku-Schonung.
   Aufgeräumt: Früher prüfte diese Datei über 20 Mal nur, ob bestimmte Codezeilen aus den Patches v3.256–v3.262 im Quelltext stehen.
   Solche Tests brechen bei jedem harmlosen Umbau und merken nichts, wenn das Verhalten kaputt ist. Geblieben sind (a) echte Verhaltenstests
   in jsdom, (b) Rechen-/Datenprüfungen (Kontrast, Migrationen, Polygon-Schnitt, Grafik-Daten) und (c) CSS-Prüfungen, die jsdom nicht ausführen kann. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bootApp, sleep } = require('./helpers/app');
const r = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

/** WCAG-Kontrast zweier Hex-Farben */
function contrast(a, b) {
  const L = h => { const v = h.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const [x, y] = [L(a), L(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05);
}


const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
function app() { const a = bootApp(); cleanup.push(a); return a; }
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

test('Knopf-Farben mit weißer Schrift erreichen WCAG AA (≥ 4,5 : 1)', () => {
  const css = r('src/css/72-kontrast.css');
  for (const v of ['--acc-btn', '--bad-btn', '--ok-btn']) {
    const m = css.match(new RegExp(v + ':(#[0-9a-f]{6})', 'i')); assert.ok(m, v);
    assert.ok(contrast(m[1], '#ffffff') >= 4.5, `${v} ${m[1]}: ${contrast(m[1], '#ffffff').toFixed(2)}`);
  }
  assert.match(css, /\.btn\.pri\{background:var\(--acc-btn\)\}/); assert.match(css, /\.btn\.bad\{background:var\(--bad-btn\)\}/);
  assert.ok(contrast('#6b5a8a', '#ffffff') >= 4.5, '--muted auf Weiß');
  assert.ok(contrast('#1d7a28', '#ffffff') >= 4.5, 'Belohnungs-Vorschau (.qrew)');
});

test('Kleine Knöpfe haben eine größere unsichtbare Tippfläche; „Animationen entfernen“ wird beachtet', () => {
  const css = r('src/css/72-kontrast.css');
  ['#onlinebtn::after', '#mutebtn::after', '.sheet .x::after', '.qcard .counter button::after', '.qcard .qchk::after'].forEach(s => assert.ok(css.includes(s), s));
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
});


test('Terminal-Fenster (Pixel-Update im Shop) ist lesbar: Schrift auf dunklem Grund erreicht WCAG AA', () => {
  const css = r('src/css/66-pixel-update.css');
  const bg = (css.match(/#view \.panel\.fwshop\{background:(#[0-9a-f]{6})/i) || [])[1], fg = (css.match(/\.fwl\{[^}]*color:(#[0-9a-f]{6})/i) || [])[1];
  assert.ok(bg && fg, 'Farben gefunden');
  assert.ok(contrast(bg, fg) >= 4.5, `${fg} auf ${bg}: ${contrast(bg, fg).toFixed(2)}`);
});

test('Farbfelder beim Anlegen einer Kategorie sind für TalkBack beschriftet, das gewählte sagt „gewählt“', () => {
  const a = app();
  a.ev(`S.ui.newCat = {name: '', trait: '', col: NEWCAT_COLS[2], icon: 'star'}; null`);
  const labels = J(a, `(() => { const d = document.createElement('div'); d.innerHTML = newCatForm(); return [...d.querySelectorAll('.swatch')].map(b => b.getAttribute('aria-label')); })()`);
  assert.equal(labels.length, 12);
  assert.ok(labels.every(l => /^Farbe #/.test(l)), 'jedes Feld hat eine Beschriftung');
  assert.equal(labels.filter(l => /\(gewählt\)/.test(l)).length, 1, 'genau ein Feld ist als gewählt beschriftet');
});

test('Scrollen bleibt nie gesperrt: „mopen“ folgt dem Fenster und auch dem Morgen-Overlay (#mornov)', async () => {
  const a = app(), mopen = () => J(a, `document.body.classList.contains('mopen')`);
  a.ev(`openModal('Test', '<p>x</p>'); null`); await sleep(30); assert.equal(mopen(), true, 'Fenster offen');
  a.ev(`closeModal(); null`); await sleep(30); assert.equal(mopen(), false, 'Fenster zu');
  a.ev(`{ const o = document.createElement('div'); o.id = 'mornov'; document.body.appendChild(o); } null`); await sleep(30); assert.equal(mopen(), true, 'Overlay offen');
  a.ev(`document.getElementById('mornov').remove(); null`); await sleep(30); assert.equal(mopen(), false, 'Overlay weg – Scrollen frei');
});

test('Akku: Hinter einem Vollbild (Retro-PC, PXY, 3DPX) gilt die App als verdeckt – Display, Leben und Sprechblasen ruhen', () => {
  const a = app(), covered = () => J(a, `[screenCovered(), vrActive().some(x => x.who === 'cover')]`);
  assert.deepEqual(covered(), [false, false], 'ohne Vollbild läuft alles');
  for (const cls of ['rpcopen', 'pxyopen', 'dpxopen']) {
    a.ev(`document.body.classList.add('${cls}'); null`); assert.deepEqual(covered(), [true, true], cls);
    a.ev(`document.body.classList.remove('${cls}'); null`); assert.deepEqual(covered(), [false, false], cls + ' wieder zu');
  }
  a.ev(`document.body.classList.add('rpcopen'); null`);
  assert.equal(J(a, `lifeBusy()`), true, 'Pixelmon-Eigenleben pausiert hinter dem Vollbild');
});

test('Ball ist ein Fußball: Name und Bild geändert, ID bleibt „ball“ (alte Spielstände)', () => {
  const a = app();
  assert.deepEqual(J(a, `[ITEM.ball.name, ITEM.ball.type, ITEM.ball.spr]`), ['Fußball', 'toy', 'fussball']);
});

test('Spielzeug-Grafiken draußen: jedes Bild ist ein Daten-Bild ohne aktive Inhalte, jedes Spielzeug-Motiv gehört zu einem echten Gegenstand', () => {
  const a = app();
  const art = J(a, `Object.fromEntries(Object.entries(OT_ART).map(([k, v]) => [k, String(v).slice(0, 40)]))`);
  const ids = Object.keys(art); assert.ok(ids.length >= 4, 'es gibt Grafiken');
  for (const id of ['teddy', 'spielrakete', 'xylophon', 'kuscheldecke', 'ball']) assert.ok(ids.includes(id), id);
  for (const [id, head] of Object.entries(art)) assert.match(head, /^data:image\/(svg\+xml|png)/, id);
  const svgs = J(a, `Object.entries(OT_ART).filter(([, v]) => String(v).startsWith('data:image/svg'))`).map(([k, v]) => [k, decodeURIComponent(v.slice(v.indexOf(',') + 1))]);
  for (const [id, svg] of svgs) assert.doesNotMatch(svg, /<script|onload=|foreignObject/i, id + ': keine aktiven Inhalte');
  const unknown = J(a, `Object.keys(OT_ART).filter(id => !ITEM[id])`); assert.deepEqual(unknown, [], 'Grafik ohne passenden Gegenstand');
});

test('Zerstörung, Geräteform, Schwung, Stromschlag: die Bausteine sind geladen (Umbenennen/Löschen fällt sofort auf)', () => {
  const a = app();
  const names = ['czDraw', 'czPolySplit', 'czSlice', 'czShatter', 'czDepthDraw', 'czBurnDraw', 'czStarDraw', 'czParts', 'czCutV', 'czGlassDraw', 'czPetFilter', 'czQuake',
    'formOf', 'screenWalls', 'motionAcc', 'walkChuteImg', 'wildOn', 'updFnHtml', 'shellPrintTheme', 'stageLookPicker', 'chargeShock', 'modalAnchorGet', 'modalAnchorKeep'];
  const missing = J(a, `${JSON.stringify(names)}.filter(n => { try { return typeof eval(n) !== 'function'; } catch (e) { return true; } })`);
  assert.deepEqual(missing, []);
});

test('Reiter Mehr: alle Kacheln gleich hoch, jede mit eigenem Pixel-Motiv (Zahnrad bei Einstellungen)', () => {
  const css = r('src/css/74-mehr-kacheln.css');
  assert.match(css, /\.morepanel \.menu button\.mt\{height:88px;min-height:88px/);
  for (const id of ['settings', 'ach', 'help', 'retro', 'firewall', 'data', 'profile', 'device', 'hotel', 'grave']) assert.match(css, new RegExp(`\\.morepanel \\.menu button\\.mt-${id}::after\\{content:''`), id);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'scripts', 'mehr-motive.py')), 'Motive werden aus scripts/mehr-motive.py erzeugt');
});

test('Migration v5: lookStage für Pixelmonster und Hotel, eigene Werte bleiben', () => {
  const vm = require('vm'); const st = r('src/js/30-state.js'); const ctx = {}; vm.createContext(ctx);
  vm.runInContext(st.slice(st.indexOf('const SCHEMA_V'), st.indexOf('function runMigrations')) + ';this.M = MIGRATIONS;', ctx);
  const m = ctx.M.find(x => x.v === 5); assert.ok(m);
  const old = { pet: { stage: 6 }, hotel: [{ stage: 3 }, null] }; m.run(old); assert.equal(old.pet.lookStage, 0); assert.equal(old.hotel[0].lookStage, 0);
  const own = { pet: { stage: 6, lookStage: 3 } }; m.run(own); assert.equal(own.pet.lookStage, 3);
  assert.doesNotThrow(() => m.run({}));
});

test('Migration v6: entfernt alte Spielzeug-Farben, Gehäusefarben bleiben', () => {
  const vm = require('vm'), st = r('src/js/30-state.js'), ctx = { ITEM: { ball: { type: 'toy' }, sh_lila: { type: 'shell' } } }; vm.createContext(ctx);
  vm.runInContext(st.slice(st.indexOf('const SCHEMA_V'), st.indexOf('function runMigrations')) + ';this.M = MIGRATIONS;', ctx);
  const m = ctx.M.find(x => x.v === 6), s = { tint: { ball: '#ff0000', sh_lila: '#00ff00' } }; m.run(s); assert.equal(s.tint.ball, undefined); assert.equal(s.tint.sh_lila, '#00ff00'); assert.doesNotThrow(() => m.run({}));
});

test('Laserschwert-Risse liegen hinter dem Pixelmonster', () => {
  const css = r('src/css/65-welt-ausflug.css'), z = n => +((css.match(new RegExp('#' + n + '\\{[^}]*z-index:(\\d+)')) || [])[1]);
  assert.ok(z('czglass') < z('walkcv') && z('czglass') > z('czlayer'), 'czlayer < czglass < walkcv');
});

test('Schadensgedächtnis: Polygon-Schnitt erhält die Fläche, markiert die Schnittkante und lässt sich wiederholen', () => {
  const d = require('./helpers/zerstoerung-src').czSource();
  const vm = require('vm'), ctx = { Math }; vm.createContext(ctx); vm.runInContext(d.slice(d.indexOf('const czPolyRect'), d.indexOf('const czPolyCss')) + ';this.R = czPolyRect; this.S = czPolySplit; this.A = czPolyArea;', ctx);
  const cut = { t: 1, hot: true }, [L, Rr] = ctx.S(ctx.R(100, 50), { x: 50, y: -10 }, { x: 50, y: 60 }, cut);
  assert.equal(Math.round(Math.abs(ctx.A(L)) + Math.abs(ctx.A(Rr))), 5000, 'Fläche bleibt erhalten'); assert.ok(L.some(p => p.e === cut) && Rr.some(p => p.e === cut), 'Schnittkante markiert');
  const [L2] = ctx.S(L, { x: -10, y: 25 }, { x: 110, y: 25 }, { t: 2 }); assert.ok(L2.length >= 3, 'Teil lässt sich erneut schneiden');
});
