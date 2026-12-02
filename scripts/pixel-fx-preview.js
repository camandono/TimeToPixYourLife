#!/usr/bin/env node
/*
 * Pixel-FX-Vorschau: rendert eine Reaktion/Szene mit dem ECHTEN Renderer (jsdom + echter Canvas) als Kontaktbogen (PNG).
 *   npm i --no-save @napi-rs/canvas        (nur für dieses Werkzeug, nicht Teil der App)
 *   node scripts/pixel-fx-preview.js <id> <linie> <stufe> <ausgabe.png> [zeiten,kommagetrennt]
 *   Beispiel: node scripts/pixel-fx-preview.js react-happy glut 5 /tmp/happy.png 0.2,0.6,1.0,1.4
 * Wichtig: Die Uhr wird vor dem Start auf 0 gesetzt, sonst laufen die Zeiten negativ.
 */
'use strict';
const fs = require('fs'), path = require('path');
const { bootApp } = require(path.join(__dirname, '..', 'tests', 'helpers', 'app.js'));
const { createCanvas } = require('@napi-rs/canvas');
const [, , id, line, stage, out, times] = process.argv;
if (!id || !line || !stage || !out) { console.error('Aufruf: node scripts/pixel-fx-preview.js <id> <linie> <stufe> <ausgabe.png> [zeiten]'); process.exit(1); }
(async () => {
  let T = 0;
  const a = bootApp(); await a.ready(); a.w.performance.now = () => T * 1000;
  const wrap = c => new Proxy(c, { get(t, k) { if (k === 'drawImage') return (i, ...r) => t.drawImage(i && i.__n ? i.__n : i, ...r); const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; }, set(t, k, v) { t[k] = v; return true; } });
  a.w.HTMLCanvasElement.prototype.getContext = function () { if (!this.__n || this.__n.width !== this.width || this.__n.height !== this.height) { this.__n = createCanvas(this.width || 300, this.height || 150); this.__c = wrap(this.__n.getContext('2d')); } return this.__c; };
  const cv = createCanvas(80, 64); a.w.__ctx = wrap(cv.getContext('2d'));
  a.ev(`_petCache.clear(); lctx = __ctx; S.dev = true; S.ui.tab = 'pet'; mode = 'normal'; null`);
  a.ev(`(() => { const p = newPet(${JSON.stringify(line)}); p.stage = ${+stage}; p.x = 40; p.born = now(); p.lastTick = now(); S.pet = p; anim = null; return 1; })()`);
  if (!a.ev(`pfxStart(${JSON.stringify(id)})`)) { console.error('Start fehlgeschlagen (ID richtig?)'); process.exit(2); }
  const ts = (times || '0.1,0.3,0.6,1.0,1.5,2.0,3.0,4.0').split(',').map(Number), sc = 3, cols = 4, w = 80 * sc, h = 64 * sc, rows = Math.ceil(ts.length / cols);
  const sheet = createCanvas(cols * (w + 4), rows * (h + 14)), o = sheet.getContext('2d'); o.fillStyle = '#222'; o.fillRect(0, 0, sheet.width, sheet.height); o.imageSmoothingEnabled = false;
  ts.forEach((t, i) => { T = t; a.ev(`FRAME = ${i * 5 + 5}; render(); null`); const f = createCanvas(80, 64); f.getContext('2d').drawImage(cv, 0, 0); const x = (i % cols) * (w + 4), y = Math.floor(i / cols) * (h + 14); o.drawImage(f, x, y + 12, w, h); o.fillStyle = '#fff'; o.font = '10px sans-serif'; o.fillText(`${id} ${line}${stage} t=${t}`, x + 2, y + 9); });
  fs.writeFileSync(out, sheet.toBuffer('image/png')); console.log('geschrieben:', out, 'JS-Fehler:', JSON.stringify(a.jsErrors)); a.close();
})();
