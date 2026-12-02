// Vorrang-Regel „wer darf wann laufen“ (v3.189) – läuft ohne jsdom (Quelltext + kleine VM).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, 'src/js', f), 'utf8');
const src = read('39-vorrang.js');

function load(over = {}) {
  const els = over.els || {};
  const ctx = {
    S: { ui: { tab: 'pet' }, settings: {}, ...over.S }, anim: null, LIFE_SYSTEM: ['evolve', 'hatch', 'death', 'shake'],
    _pfx: null, _fwAnim: null, _pol: null, _say: { text: '', until: 0 }, _popQ: [],
    document: { hidden: false, querySelector: () => null, getElementById: id => els[id] || null, addEventListener() {} },
    modalOpenNow: () => !!over.modal, devAnyAnimationActive: () => !!over.dev, morningAt: () => !!over.morning,
    devPixelContentById: id => ({ 'ax-kochen': { kind: 'animation' }, 'rx-ja': { kind: 'reaction' } })[id] || null,
    now: () => 1e6, Date, logErr(w, e) { throw e; }
  };
  Object.assign(ctx, over.ctx || {});
  vm.createContext(ctx);
  vm.runInContext(src + '\n;this.vrActive = vrActive; this.vrMay = vrMay; this.vrHigher = vrHigher; this.vrWho = vrWho; this.VR_RANK = VR_RANK; this.setInput = t => { _vrInput = t; };', ctx);
  return ctx;
}

test('Rangfolge: System > Fenster > Einführung > DEV > Update > Polaroid > Ausflug > Effekt > Szene > Reaktion > Leerlauf > Blase', () => {
  const R = load().VR_RANK, order = ['system', 'window', 'intro', 'dev', 'update', 'polaroid', 'walk', 'effect', 'scene', 'reaction', 'idle', 'bubble'];
  for (let i = 1; i < order.length; i++) assert.ok(R[order[i - 1]] > R[order[i]], order[i - 1] + ' vor ' + order[i]);
});

test('Ruhe: nichts läuft → alles darf; unbekannte Art nie', () => {
  const c = load();
  assert.equal(c.vrWho(), 'nichts');
  ['effect', 'scene', 'reaction', 'polaroid', 'update'].forEach(k => assert.equal(c.vrMay(k), true, k));
  assert.equal(c.vrMay('quatsch'), false);
});

test('Erkennung: Fenster, Einführung, Update, Polaroid, Ausflug, Spiel-FX nach Spur/Katalog', () => {
  assert.equal(load({ modal: true }).vrWho(), 'window');
  assert.equal(load({ S: { ui: { tab: 'pet', obStep: 'quests' } } }).vrWho(), 'intro');
  assert.equal(load({ ctx: { _fwAnim: { kind: 'burn' }, _pfx: { source: 'game', lane: 3 } } }).vrWho(), 'update', 'Update-FX zählt als Update, nicht als Effekt');
  assert.equal(load({ els: { polov: {} } }).vrWho(), 'polaroid');
  assert.equal(load({ S: { ui: { tab: 'pet' }, walk: {} } }).vrWho(), 'walk');
  assert.equal(load({ ctx: { _pfx: { source: 'game', lane: 3 } } }).vrWho(), 'effect');
  assert.equal(load({ ctx: { _pfx: { source: 'game', lane: 1, lifeId: 'ax-kochen' } } }).vrWho(), 'scene');
  assert.equal(load({ ctx: { _pfx: { source: 'game', lane: 2, lifeId: 'rx-ja' } } }).vrWho(), 'reaction');
  assert.equal(load({ ctx: { _pfx: { source: 'game', lane: 0, lifeId: 'rx-ja' } } }).vrWho(), 'idle');
  assert.equal(load({ ctx: { _pfx: { source: 'dev' } } }).vrWho(), 'dev');
  assert.equal(load({ ctx: { anim: { type: 'evolve' } } }).vrWho(), 'system');
  assert.equal(load({ S: { ui: { tab: 'quests' } }, ctx: { anim: { type: 'evolve' } } }).vrWho(), 'nichts', 'wartende Entwicklung auf anderem Reiter blockiert keine Fenster');
});

test('Automatisch: höher- oder gleichrangiges blockiert, niedrigeres nicht; Blase blockiert nie', () => {
  const pol = load({ els: { polov: {} } });
  assert.equal(pol.vrMay('effect'), false, 'kein Effekt über dem Polaroid');
  assert.equal(pol.vrMay('polaroid'), false, 'kein zweites Polaroid');
  assert.equal(pol.vrMay('update'), true, 'Update hat Vorrang');
  const walk = load({ S: { ui: { tab: 'pet' }, walk: {} } });
  assert.equal(walk.vrMay('polaroid'), true, 'Polaroid darf auch draußen');
  assert.equal(walk.vrMay('scene'), false);
  const say = load({ ctx: { _say: { text: 'Hallo', until: 2e6 } } });
  assert.equal(say.vrWho(), 'bubble');
  assert.equal(say.vrMay('idle'), true, 'Sprechblase blockiert nichts');
});

test('Automatisch: wartende Fenster, Morgenruhe, frische Berührung, verstecktes Fenster', () => {
  const q = load({ ctx: { _popQ: [{ id: 'tut:pet' }] } });
  assert.equal(q.vrMay('polaroid'), false, 'wartendes Fenster geht vor Überraschung');
  assert.equal(q.vrMay('update'), true, 'Update ist keine Überraschung');
  const m = load({ morning: true });
  assert.equal(m.vrMay('effect'), false); assert.equal(m.vrMay('polaroid'), false); assert.equal(m.vrMay('scene'), true, 'ruhige Morgenszene ok');
  const i = load(); i.setInput(Date.now());
  assert.equal(i.vrMay('effect'), false, 'direkt nach Berührung keine Überraschung');
  assert.equal(i.vrMay('effect', { user: true }), true, 'vom Nutzer ausgelöst: Berührung zählt nicht');
  const h = load(); h.document.hidden = true;
  assert.equal(h.vrMay('scene'), false);
});

test('Vom Nutzer ausgelöst: nur höherrangige Abläufe zählen', () => {
  const r = load({ ctx: { _pfx: { source: 'game', lane: 2, lifeId: 'rx-ja' } } });
  assert.equal(r.vrMay('reaction', { user: true }), true, 'neue Nutzeraktion ersetzt Reaktion');
  assert.equal(load({ modal: true }).vrMay('reaction', { user: true }), false);
  assert.equal(load({ modal: true }).vrMay('update', { user: true, ignore: ['window'] }), true);
});

test('Verdrahtung: alle Abläufe fragen die Vorrang-Regel', () => {
  assert.match(read('99-pixel-life.js'), /vrHigher\('effect', \['window', 'intro', 'bubble'\]\)\) return true;/, 'Pixelmon-Leben');
  const fx = read('99-pixel-lifefx.js');
  assert.match(fx, /!vrMay\('effect'\)\) return false;/, 'Display-Effekte im Spiel');
  assert.match(fx, /_life\.lane = 3; if \(_pfx\) _pfx\.lane = 3;/, 'Effekt auf Spur 3');
  assert.match(read('99-polaroid.js'), /!vrMay\('polaroid'\)\) return;/, 'Polaroid-Automatik');
  assert.match(read('99-pixel-lifesoon.js'), /vrHigher\('reaction', \['window', 'intro', 'bubble'\]\)/, 'Reaktions-Warteschlange');
  assert.match(read('40-ui-helpers.js'), /vrActive\(\)\.some\(a => \['system', 'dev', 'update', 'polaroid'\]\.includes\(a\.who\)\)\) return;/, 'automatische Fenster');
  assert.match(read('66-pixel-update.js'), /vrHigher\('update', \['window', 'intro', 'bubble'\]\)\) return false;/, 'Pixel-Update');
});

test('Retro-PC verdeckt die App (v3.257): Rang „cover“ über allem, nichts aus dem Spiel darf starten', () => {
  const doc = { hidden: false, body: { classList: { contains: c => c === 'rpcopen' } }, querySelector: () => null, getElementById: () => null, addEventListener() {} };
  const c = load({ ctx: { document: doc } });
  assert.equal(c.vrWho(), 'cover');
  ['effect', 'scene', 'reaction', 'polaroid', 'update', 'bubble'].forEach(k => assert.equal(c.vrMay(k), false, k));
});
