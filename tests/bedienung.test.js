'use strict';
/* Bedienung & Barrierefreiheit v3.256 – Quelltext-Prüfung ohne jsdom (das Verhalten wurde im echten Chromium geprüft, siehe docs/08-changelog.md). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const r = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

/** WCAG-Kontrast zweier Hex-Farben */
function contrast(a, b) {
  const L = h => { const v = h.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const [x, y] = [L(a), L(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05);
}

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

test('Farbfelder und Abhak-Knopf sind für TalkBack beschriftet', () => {
  assert.match(r('src/js/40-ui-helpers.js'), /data-ncc="\$\{c\}" style="background:\$\{c\}" aria-label="Farbe/);
  assert.match(r('src/js/73-patches-v3.24-v3.38.js'), /data-ccol="\$\{col\}" style="background:\$\{col\}" aria-label="Farbe/);
  assert.match(r('src/js/44-view-quests.js'), /'Abhaken' \+ \(rw \? ` – bringt \$\{rw\.xp\} XP und \$\{rw\.coins\} Münzen` : ''\)/);
});

test('Scrollen bleibt nie gesperrt, Zurück räumt die Zerstörung auf, Meldungen verdecken keine Fenster-Kopfzeile, Doppeltipp beim Abhaken', () => {
  const ui = r('src/js/40-ui-helpers.js');
  assert.match(ui, /mo\.observe\(document\.body, \{childList: true\}\)/, 'mopen folgt auch #mornov');
  assert.match(ui, /const hd = document\.querySelector\('#modalRoot \.sheet h2'\), tb = hd \|\| document\.getElementById\('topbar'\)/);
  assert.match(r('src/js/74-patches-v3.33-v3.50.js'), /function appBack\(\) \{\n  if \(typeof _cz !== 'undefined' && _cz && !_cz\.restore && typeof czRestore === 'function'\) \{ czRestore\('user'\); return; \}/);
  assert.match(r('src/js/72-patches-v3.13-v3.23.js'), /if \(_chkBusy\.has\(id\)\) return;/);
});

test('Akku (v3.256): Display und Sprechblasen ruhen, solange die App verborgen ist', () => {
  assert.match(r('src/js/90-loop-boot.js'), /if \(document\.hidden \|\| \(typeof screenCovered === 'function' && screenCovered\(\)\)\) \{ setTimeout\(renderLoop, 400\); return; \}/);
  assert.match(r('src/js/62-speech-daily-scenes.js'), /function petTalkTick\(\) \{ if \(pixelWorldPaused\(\) \|\| document\.hidden \|\| \(typeof screenCovered/);
});

test('Retro-PC (v3.257): dahinter läuft nichts – Vorrang „cover“, Leben/Szenen/Sprechblasen pausieren, laufende Effekte enden', () => {
  const v = r('src/js/39-vorrang.js');
  assert.match(v, /cover: 110/); assert.match(v, /function screenCovered\(\) \{[^\n]*rpcopen/); assert.match(v, /if \(screenCovered\(\)\) add\('cover'\);/);
  assert.match(r('src/js/99-pixel-life.js'), /function lifeBusy\(\) \{\n  if \(typeof screenCovered === 'function' && screenCovered\(\)\) return true;/);
  assert.match(r('src/js/99-pixel-lifesoon.js'), /function lifeSoonFree\(\) \{ return !\(typeof screenCovered === 'function' && screenCovered\(\)\)/);
  const pc = r('src/js/69-retro-pc.js'); assert.match(pc, /document\.body\.classList\.add\('rpcopen'\); rpcQuietBehind\(\);/); assert.match(pc, /pfxEnd\('rpc'\)/);
});

test('SELECT (v3.257): zufällige Alltagsszene statt Tanz, nie zweimal dieselbe, ohne Gute Nacht/Aufwachen', () => {
  const s = r('src/js/74-patches-v3.33-v3.50.js');
  assert.match(s, /const SELECT_SKIP = \['ax-gute-nacht', 'ax-aufwachen'\];/);
  assert.match(s, /x\.group === 'alltag' && x\.runner === 'pfx'/);
  assert.match(s, /let list = all\.filter\(x => x\.id !== S\.ui\.selLast\)/);
  assert.match(s, /ok = lifeStart\(it, 2\)/);
});

test('Zerstörung (v3.257): Wasserfilm und Ranken unter dem Pixelmonster, Feuer darüber', () => {
  const z = require('./helpers/zerstoerung-src').czSource(), w = r('src/js/65-welt-ausflug.js');
  assert.match(z, /function czDraw\(c, o, ts, b, x, y, ps, layer = 'all'\)/);
  const i0 = z.indexOf('function czDraw('), iU = z.indexOf("if (layer === 'under') { c.restore(); return; }", i0);
  assert.ok(iU > z.indexOf('C.puddles.forEach', i0) && iU > z.indexOf('C.vines.forEach(v => czVine', i0) && iU < z.indexOf('C.fires.forEach', i0), 'Pfützen/Ranken vor dem Schnitt, Feuer danach');
  const iUnder = w.indexOf("czDraw(c, o, ts, b, x, y, ps, 'under')"), iPet = w.indexOf('c.drawImage(sc || o.off, Math.round(x - 40 * pk)'), iOver = w.indexOf("czDraw(c, o, ts, b, x, y, ps, 'over')");
  assert.ok(iUnder > 0 && iUnder < iPet && iPet < iOver, 'Reihenfolge: unter → Pixelmonster → über');
});

test('Gehäusemuster (v3.257): heißt so, gilt je Gerät (Ei/Konsole), Vorschau-Kacheln, Stärke nur bei gewähltem Muster', () => {
  assert.match(r('src/js/73-patches-v3.24-v3.38.js'), /\['shellPrint', 'none'\], \['shellPrintStrong', false\]\]\.forEach/);
  const d = r('src/js/74-patches-v3.33-v3.50.js');
  assert.match(d, /<h4 class="sub">Gehäusemuster <small class="muted">\(nur \$\{st\.frame === 'console' \? 'Konsole' : 'Ei'\}\)/);
  assert.doesNotMatch(d, /Muster aufs Gehäuse/);
  assert.match(d, /class="dspt \$\{cur === k \? 'on' : ''\}" data-dsp=/); assert.match(d, /\$\{cur !== 'none' \? `<div class="field mt dspk">/);
  assert.match(d, /st\.shellPrintBy = orig\.shellPrintBy; st\.shellPrintStrongBy = orig\.shellPrintStrongBy;/, 'Abbrechen setzt beide Geräte zurück');
  assert.match(r('src/js/52-garden-case-prints.js'), /function shellPrintTheme\(th\)/);
});

test('Shop → Gerät → Pixel-Update (v3.257): als Terminal lesbar (dunkler Grund, helle Schrift)', () => {
  assert.match(r('src/js/66-pixel-update.js'), /<p class="fwl">&gt; Kein Update fällig\.<\/p>/);
  const css = r('src/css/66-pixel-update.css'); assert.match(css, /#view \.panel\.fwshop\{background:#120a22/); assert.match(css, /\.fwl\{font-family:var\(--tf\);font-size:18px;line-height:1\.2;color:#c8ffd0/);
});

test('Reiter Mehr (v3.257): alle Kacheln gleich hoch, jede mit eigenem Pixel-Motiv (Zahnrad bei Einstellungen)', () => {
  const css = r('src/css/74-mehr-kacheln.css');
  assert.match(css, /\.morepanel \.menu button\.mt\{height:88px;min-height:88px/);
  for (const id of ['settings', 'ach', 'help', 'retro', 'firewall', 'data', 'profile', 'device', 'hotel', 'grave']) assert.match(css, new RegExp(`\\.morepanel \\.menu button\\.mt-${id}::after\\{content:''`), id);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'scripts', 'mehr-motive.py')), 'Motive werden aus scripts/mehr-motive.py erzeugt');
});

test('Köpfe einheitlich + Vorlagen-Knöpfe als echte Knöpfe (v3.257)', () => {
  const css = r('src/css/75-koepfe.css');
  assert.match(css, /\.mhq\{margin:10px 12px 12px!important;border:3px solid #1a1030/);
  assert.match(css, /\.qfromrow \.qfromfav\{[^}]*border:3px solid #1a1030[^}]*box-shadow:3px 3px 0/);
  assert.match(css, /\.qfromrow \.qfromfav:active\{transform/);
});

test('Spielzeug draußen nutzt die neuen Grafiken (v3.257), umgefärbt bleibt die gezeichnete Fassung', () => {
  const art = r('src/js/65-welt-spielzeug-art.js'), w = r('src/js/65-welt-spielzeug.js');
  for (const id of ['teddy', 'spielrakete', 'xylophon', 'kuscheldecke']) assert.match(art, new RegExp(`"${id}": "data:image/svg\\+xml`), id);
  assert.doesNotMatch(art, /<script|onload=|foreignObject/i);
  assert.match(w, /function otArt\(id\) \{\s*if \(typeof OT_ART === 'undefined' \|\| !OT_ART\[id\] \|\| \(S\.tint && S\.tint\[id\]\)\) return null;/);
  assert.match(w, /const art = otArt\(id\); if \(art\)/);
});

test('Ball ist ein Fußball (v3.257): Name, Pixel-Bild, Grafik draußen, ID bleibt „ball“', () => {
  assert.match(r('src/js/12-data-items.js'), /\['ball','Fußball',40,'fussball',\['#1a1030'\]/);
  assert.match(r('src/js/65-welt-spielzeug-art.js'), /"ball": "data:image\/png;base64,/);
  assert.match(r('src/js/46-pet-extras-deco.js'), /play: \['fussball'/);
});

test('Aussehen-Stufe (v3.257): Feld mit Migration, zentral beim Zeichnen, Entwicklung zeigt neue Form und fragt', () => {
  const st = r('src/js/30-state.js'), eng = r('src/js/20-pixel-engine-monster.js'), bg = r('src/js/21-backgrounds.js'), evo = r('src/js/86-lifecycle-onboarding.js'), set = r('src/js/84-view-settings.js');
  assert.match(st, /const SCHEMA_V = [5-9];/); assert.match(st, /\{v: 5, name: 'Aussehen-Stufe/); assert.match(st, /lookStage: 0, care: 0/);
  assert.match(eng, /function buildMonster\(line, stage, o = \{\}\) \{\n  stage = lookStageFor\(line, stage\);/);
  assert.match(eng, /if \(typeof anim !== 'undefined' && anim && anim\.type === 'evolve'\) return stage;/, 'Entwicklungs-Animation zeigt die neue Form');
  assert.match(bg, /oy \+= speciesGeo\(stage, line\)\.bottom - speciesGeo\(ls, line\)\.bottom/, 'Füße bleiben auf der Linie');
  assert.match(evo, /id="evkeep"/); assert.match(set, /function stageLookPicker\(\)/);
});

test('Migration v5 (v3.257): lookStage für Pixelmonster und Hotel, eigene Werte bleiben', () => {
  const vm = require('vm'); const st = r('src/js/30-state.js'); const ctx = {}; vm.createContext(ctx);
  vm.runInContext(st.slice(st.indexOf('const SCHEMA_V'), st.indexOf('function runMigrations')) + ';this.M = MIGRATIONS;', ctx);
  const m = ctx.M.find(x => x.v === 5); assert.ok(m);
  const old = { pet: { stage: 6 }, hotel: [{ stage: 3 }, null] }; m.run(old); assert.equal(old.pet.lookStage, 0); assert.equal(old.hotel[0].lookStage, 0);
  const own = { pet: { stage: 6, lookStage: 3 } }; m.run(own); assert.equal(own.pet.lookStage, 3);
  assert.doesNotThrow(() => m.run({}));
});

test('Geräteform & Bildschirmrand (v3.257): Effekte folgen dem Ei, Wände mit runden Ecken, Neigung draußen', () => {
  const f = r('src/js/39-geraet-form.js'), z = require('./helpers/zerstoerung-src').czSource(), a = r('src/js/65-welt-ausflug.js'), t = r('src/js/65-welt-spielzeug.js');
  assert.match(f, /function formOf\(el\)/); assert.match(f, /function screenWalls\(y, m = 0\)/);
  assert.match(z, /const at = Fm \? Fm\.outline\.at :/, 'Ranken am echten Rand'); assert.match(z, /const Fm = czForm\(el\); return Fm \? Fm\.topY\(x\) : R\.top;/, 'Flammen auf der Rundung (v3.276: über czTopAt)');
  assert.match(a, /\[lo, hi\] = screenWalls\(o\.y - o\.hh \/ 2, o\.m\)/); assert.match(t, /screenWalls\(q\.y, hw\)/);
  assert.match(a, /!o\.act && !\(typeof _cz !== 'undefined' && _cz\) && w\.phase === 'out'\) \{ const tl = walkTilt\(\)/, 'Neigung nur ohne laufende Animation');
});

test('Zerstörung mit mehr Action (v3.257): Laserschwert-Riss, Meteoriten, Wirbel, Farbsauger färbt, Explosion nach der Energiewelle, schneller, öfter', () => {
  const z = require('./helpers/zerstoerung-src').czSource(), a = r('src/js/65-welt-ausflug.js');
  for (const id of ['laser', 'bomber', 'wirbel']) { assert.match(z, new RegExp(`'${id}'`)); assert.match(z, new RegExp(`\\n  ${id}: \\{ dur:`), id); }
  assert.match(z, /function czCutV\(C, el, f\)/); assert.match(z, /function czGlassDraw\(/); assert.match(z, /function czPetFilter\(\)/);
  assert.match(a, /const pf = czPetFilter\(\); if \(pf\) c\.filter = pf;/);
  assert.match(z, /czBoom\(C, ex, hy, 220\)/, 'Energiewelle endet mit Explosion');
  assert.match(z, /C\.next = ts \+ \(C\.mini \? 700 : czWild\(\) \? czR\(\.\.\.CZ_WILD\.pause\) : sz === 'big' \? czR\(1300, 2000\) : sz === 'mid' \? czR\(650, 1150\) : czR\(380, 800\)\)/, 'v3.282: Tempo nach Größe des Angriffs');
  assert.match(z, /WALK_EXTRA\.chaosmini = \{ w: 7, dur: \.1, gap: CZ_CFG\.miniGap/);
});

test('v3.258: Laserschwert kreuz und quer, Risse im festen Displayglas, Beben der ganzen App, Update-Funktionen einklappbar, WILD ohne Stillstand', () => {
  const z = require('./helpers/zerstoerung-src').czSource(), v = r('src/js/43-view-pet.js'), t = r('src/js/67-zufall-takt.js'), st = r('src/js/84-view-settings.js');
  assert.match(z, /return \{ P, i: -1, cuts: new Set\(\)/); assert.match(z, /function czGlassDraw\(C, ts, f, dt\)/); assert.match(z, /function czQuake\(cv, v\)/);
  assert.match(z, /const CZ_WILD = \{ idleMs: 6000/); assert.match(z, /remainingCount === 0 && C\.fires\.length === 0/, 'kein Zeitlimit – läuft bis Bildschirm leer');
  assert.match(v, /function updFnHtml\(\)/); assert.match(v, /foldGet\('updfn', !!S\.walk\)/); assert.doesNotMatch(v.slice(0, v.indexOf('function updFnHtml')), /acts\.push\(\['portal'/, 'Tor nicht mehr zwischen den Bedürfnissen');
  assert.match(t, /function wildOn\(\)/); assert.match(t, /if \(wildOn\(\)\) \{ S\.ui\.rndNext = now\(\) \+ 6000/); assert.match(st, /wildbtn/);
});

test('v3.258: Fußball draußen ohne schwarzen Ring (echter Alphakanal), Galaxie-Fallschirm mit gezeichneten Leinen', () => {
  const art = r('src/js/65-welt-spielzeug-art.js'), a = r('src/js/65-welt-ausflug.js');
  assert.match(art, /const FX_ART = \{\n  "fallschirm": "data:image\/png;base64,/);
  assert.match(a, /function walkChuteImg\(\)/); assert.match(a, /c\.drawImage\(im, -Rw \* 1\.08, -ih \* \.8, Rw \* 2\.16, ih\)/); assert.match(a, /quadraticCurveTo\(\(sx \+ hx2\) \/ 2/);
  assert.match(r('src/js/65-welt-extras.js'), /ic\('rucksack', \['#ff7ab8', '#c94f94', '#ffe14f'\], 26, 1\)\}<\/span>/); /* v3.262: Blase heißt jetzt Rucksack */
});

test('v3.258: Spielzeug nicht mehr färbbar, Migration v6 entfernt alte Spielzeug-Farben', () => {
  assert.match(r('src/js/80-view-shop.js'), /\[\.\.\.ACC_SLOTS, 'shell'\]\.includes\(it\.type\)/);
  const vm = require('vm'), st = r('src/js/30-state.js'), ctx = { ITEM: { ball: { type: 'toy' }, sh_lila: { type: 'shell' } } }; vm.createContext(ctx);
  vm.runInContext(st.slice(st.indexOf('const SCHEMA_V'), st.indexOf('function runMigrations')) + ';this.M = MIGRATIONS;', ctx);
  const m = ctx.M.find(x => x.v === 6), s = { tint: { ball: '#ff0000', sh_lila: '#00ff00' } }; m.run(s); assert.equal(s.tint.ball, undefined); assert.equal(s.tint.sh_lila, '#00ff00'); assert.doesNotThrow(() => m.run({}));
});

test('v3.258: Schwung des Handys (Spielzeug empfindlich, Pixelmonster robust) und Gewichte der Spielzeuge', () => {
  const f = r('src/js/39-geraet-form.js'), t = r('src/js/65-welt-spielzeug.js'), a = r('src/js/65-welt-ausflug.js');
  assert.match(f, /function motionAcc\(min\)/); assert.match(f, /addEventListener\('devicemotion'/);
  assert.match(t, /motionAcc\(1\.2\)/, 'Spielzeug ab 1,2 m/s²'); assert.match(t, /const OT_MASS = \{/); assert.match(t, /\/ otMass\(q\)/);
  assert.match(t, /\(ma - mb\) \* va \+ 2 \* mb \* vb/, 'Stoß mit Gewicht');
  assert.match(a, /const \[ax, ay\] = motionAcc\(6\)/, 'Pixelmonster erst ab 6 m/s²'); assert.match(a, /if \(m > 9 && ts - \(o\.motF \|\| 0\) > 2500\)/); assert.match(a, /if \(walkMotion\(o, w, ts\)\) return;/);
});

test('v3.259: Laserschwert-Risse liegen hinter dem Pixelmonster', () => {
  const css = r('src/css/65-welt-ausflug.css'), z = n => +((css.match(new RegExp('#' + n + '\\{[^}]*z-index:(\\d+)')) || [])[1]);
  assert.ok(z('czglass') < z('walkcv') && z('czglass') > z('czlayer'), 'czlayer < czglass < walkcv');
});

test('v3.259: Schütteln bei offenem Tor startet keine Display-Animation', () => {
  assert.match(r('src/js/62-speech-daily-scenes.js'), /if \(!\(S && S\.walk\)\) triggerShake\('motion'\);/);
});

test('v3.259 Schadensgedächtnis: echte Formen, Schnitt auch von Bruchstücken, Tiefe, Zertrümmern, Spuren hinter der App', () => {
  const d = require('./helpers/zerstoerung-src').czSource(), z = require('./helpers/zerstoerung-src').czSource(), css = r('src/css/65-welt-ausflug.css');
  for (const f of ['czPolySplit', 'czSlice', 'czShatter', 'czDepthDraw', 'czBurnDraw', 'czStarDraw', 'czParts']) assert.match(d, new RegExp('function ' + f + '\\('), f);
  assert.match(z, /czParts\(C\)\.forEach\(T =>/, 'Laser schneidet Teile entlang der Bahn'); assert.match(z, /czShatter\(C, T,/, 'Explosion zertrümmert Beschädigtes');
  assert.match(css, /#czburn\{[^}]*z-index:0\}/, 'Spuren hinter der App');
  const vm = require('vm'), ctx = { Math }; vm.createContext(ctx); vm.runInContext(d.slice(d.indexOf('const czPolyRect'), d.indexOf('const czPolyCss')) + ';this.R = czPolyRect; this.S = czPolySplit; this.A = czPolyArea;', ctx);
  const cut = { t: 1, hot: true }, [L, Rr] = ctx.S(ctx.R(100, 50), { x: 50, y: -10 }, { x: 50, y: 60 }, cut);
  assert.equal(Math.round(Math.abs(ctx.A(L)) + Math.abs(ctx.A(Rr))), 5000, 'Fläche bleibt erhalten'); assert.ok(L.some(p => p.e === cut) && Rr.some(p => p.e === cut), 'Schnittkante markiert');
  const [L2] = ctx.S(L, { x: -10, y: 25 }, { x: 110, y: 25 }, { t: 2 }); assert.ok(L2.length >= 3, 'Teil lässt sich erneut schneiden');
});

test('v3.259: Fenster springen nach einem Tipp nicht mehr (angetipptes Element bleibt stehen), Heil-Hinweis tiefer', () => {
  const u = r('src/js/40-ui-helpers.js');
  assert.match(u, /function modalAnchorGet\(sheet\)/); assert.match(u, /function modalAnchorKeep\(sheet, fresh, A\)/);
  assert.match(u, /sheet\.scrollTop = same \|\| anc \? top : 0; modalPolish\(sheet, title\); modalAnchorKeep\(sheet, fresh, anc\);/);
  assert.match(require('./helpers/zerstoerung-src').czSource(), /yy = otBotY\(\) \+ 4;/);
});

test('v3.262: Stromschlag beim Einstecken des Ladekabels – Display und draußen', () => {
  const s = r('src/js/99-pixel-stromschlag.js'), a = r('src/js/65-welt-ausflug.js');
  assert.match(s, /navigator\.getBattery\(\)\.then\(b =>/); assert.match(s, /if \(b\.charging && !was\) chargeShock\('charger'\)/);
  assert.match(s, /PFX_DEFS\.stromschlag = \{/); assert.match(s, /id: 'rx-stromschlag'/);
  assert.match(s, /if \(S\.walk && typeof _wk !== 'undefined' && _wk && _wk\.o\) \{ [^\n]*_wk\.o\.shock = performance\.now\(\); return true; \}/, 'draußen');
  assert.match(a, /walkShockDraw\(c, o, ts, x, y\)/); assert.match(a, /const sf = walkShockFilter\(o, ts\)/);
});
