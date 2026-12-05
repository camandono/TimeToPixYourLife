'use strict';
/* Startet die fertig gebaute App (www/index.html) in jsdom – wie im Browser, nur ohne Bildschirm.
   Die Skripte laufen beim Erzeugen synchron, die App ist danach bereits gebootet. */
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const path = require('path');
const { fakeIdb } = require('./fake-idb');

const ROOT = path.resolve(__dirname, '..', '..');
const HTML = fs.readFileSync(path.join(ROOT, 'www', 'index.html'), 'utf8');
const FX = name => fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', name), 'utf8');

const ctx2d = new Proxy(function () {}, {
  get: (t, k) => k === 'measureText' ? () => ({ width: 8 })
    : (k === 'getImageData' || k === 'createImageData') ? () => ({ data: new Uint8ClampedArray(1600), width: 10, height: 10 })
    : () => ctx2d,
  set: () => true, apply: () => ctx2d,
});

const sleep = ms => new Promise(r => setTimeout(r, ms));

/** local: Objekt {schlüssel: text} – wird vor dem Start in localStorage gelegt · idb: fakeIdb(...) – stellt window.indexedDB bereit (ohne: wie ein Browser ohne IndexedDB) */
function bootApp({ local = {}, idb = null, ...opts } = {}) { // opts.life: Pixelmon-Eigenleben im Test eingeschaltet lassen (sonst aus, damit Tests deterministisch bleiben)
  const jsErrors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => jsErrors.push((e.detail && e.detail.message) || e.message));
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc,
    beforeParse(w) {
      w.HTMLCanvasElement.prototype.getContext = () => ctx2d;
      w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,AAAA';
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
      w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
      if (idb) Object.defineProperty(w, 'indexedDB', { value: idb, configurable: true });
      if (!opts.intro) w.PIXEL_NO_INTRO = true;   // v3.324: ohne Intro (Kapitel 0) starten – nur tests/intro.test.js will es sehen
      for (const [k, v] of Object.entries(local)) w.localStorage.setItem(k, v);
    },
  });
  const w = dom.window;
  return {
    w, jsErrors,
    ev: code => w.eval(code),               // Code im Scope der App ausführen (Zugriff auf S, load, track …)
    ls: k => w.localStorage.getItem(k),
    /** wartet, bis die App gestartet ist (bei IndexedDB-Ständen asynchron) */
    ready: async () => { for (let i = 0; i < 200; i++) { if (w.eval('APP_READY')) { if (!opts.life) w.eval('S.settings.life = false'); return true; } await sleep(10); } throw new Error('App wurde nicht fertig'); },
    close: () => w.close(),
  };
}

/* lastOpen wird auf HEUTE gesetzt: Sonst löst der Willkommen-zurück-Bonus (+30 Münzen ab 3 Tagen Pause) je nach Datum aus und der Test hängt von der Uhr ab. */
const legacyLocal = () => {
  const core = JSON.parse(FX('legacy-3.84/core.json'));
  const d = new Date(), p2 = n => String(n).padStart(2, '0');
  core.lastOpen = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  return { pixelyou_v1: JSON.stringify(core), pixelyou_v1_ev: FX('legacy-3.84/ev.json') };
};

module.exports = { bootApp, legacyLocal, fakeIdb, sleep, FX, ROOT };
