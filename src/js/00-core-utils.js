"use strict";
/* Release-Bau (node scripts/build.js --release, v3.255): setzt PX_RELEASE = true in einem eigenen <script> vor dem App-Skript.
   Dann sind Entwicklermodus, Testprofil und Zeitreise nicht erreichbar (Exploit- und Datenschutz). Tests/Debug-APK: false. */
const IS_RELEASE = typeof PX_RELEASE !== 'undefined' && PX_RELEASE === true;
/* Entwickler-Zeitreise: verschiebt die App-Uhr – seit v3.255 NUR im getrennten Testprofil (vorher galt sie auch im echten Profil weiter,
   wenn man den Entwicklermodus nach einer Zeitreise verlassen hat) und nie im Release-Bau. */
const _RealDate = Date; let DEV_OFF = 0; try { if (!IS_RELEASE && localStorage.getItem('pixelyou_prof') === 'dev') DEV_OFF = +(localStorage.getItem('pixelyou_devoff') || 0) || 0; } catch (e) { logErr('00:3', e); }
if (DEV_OFF) { class PDate extends _RealDate { constructor(...a) { if (a.length) super(...a); else super(_RealDate.now() + DEV_OFF); } static now() { return _RealDate.now() + DEV_OFF; } } window.Date = PDate; }

/* ================= SEEDABLE PRNG (for reproducible testing) ================= */
/* LCG (Linear Congruential Generator) - fast, deterministic, good enough for game randomness */
class SeedablePRNG {
  constructor(seed = Date.now()) { this.state = seed >>> 0; }
  // Returns [0, 1)
  next() { this.state = (this.state * 1664525 + 1013904223) >>> 0; return this.state / 4294967296; }
  // Returns integer in [min, max]
  int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); }
  // Returns float in [min, max)
  float(min, max) { return min + this.next() * (max - min); }
  // Pick random element from array
  pick(arr) { return arr[this.int(0, arr.length - 1)]; }
  // Set seed
  seed(s) { this.state = s >>> 0; }
  // Get current state for save/restore
  getState() { return this.state; }
}

/* Global PRNG instance - can be seeded for testing */
let _globalPRNG = new SeedablePRNG();
function setGlobalPRNGSeed(seed) { _globalPRNG.seed(seed); }
function getGlobalPRNGState() { return _globalPRNG.getState(); }

/* Override Math.random for testability - only in test environment */
if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'test') {
  Math.random = () => _globalPRNG.next();
}

/* ================= LRU CACHE (for icon/item caches) ================= */
class LRUCache {
  constructor(maxSize = 200) {
    this.maxSize = maxSize;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  set(key, val) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.maxSize) {
      const firstKey = this.map.keys().next().value;
      this.map.delete(firstKey);
    }
    this.map.set(key, val);
    return val;
  }
  has(key) { return this.map.has(key); }
  clear() { this.map.clear(); }
  get size() { return this.map.size; }
}

/* ================= TIME SOURCE (for testable time manipulation) ================= */
/* Abstraction over time - allows tests to control time flow */
class TimeSource {
  constructor() { this._offset = 0; this._scale = 1; this._paused = false; this._pauseBase = 0; }
  now() { if (this._paused) return this._pauseBase + this._offset; return Date.now() * this._scale + this._offset; }
  // Set fixed offset from real time (ms)
  setOffset(ms) { this._offset = ms; }
  // Set time scale (1 = normal, 0 = paused, 2 = 2x speed, etc.)
  setScale(scale) { this._scale = scale; }
  // Pause at current moment
  pause() { if (!this._paused) { this._pauseBase = Date.now(); this._paused = true; } }
  // Resume from pause
  resume() { if (this._paused) { this._offset += Date.now() - this._pauseBase; this._paused = false; } }
  // Advance time by ms (for testing)
  advance(ms) { this._offset += ms; }
  // Reset to real time
  reset() { this._offset = 0; this._scale = 1; this._paused = false; this._pauseBase = 0; }
}

/* Global time source instance */
let _timeSource = new TimeSource();
function getTimeSource() { return _timeSource; }
function setTimeSource(ts) { _timeSource = ts; }

/* now() uses TimeSource - can be overridden in tests */
const now = () => _timeSource.now();
const pad = n => String(n).padStart(2, '0');

/* ================= UTILS ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + _globalPRNG.next() * (b - a);
const rint = (a, b) => _globalPRNG.int(a, b);
const pick = arr => _globalPRNG.pick(arr);
const fmtD = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dkey = d => fmtD(d || new Date(Date.now() - ((typeof S !== 'undefined' && S && S.settings) ? (S.settings.dayStart || 0) : 0) * 36e5));
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const kAdd = (k, n) => fmtD(addDays(fromKey(k), n));
const daysBetween = (a, b) => Math.round((fromKey(fmtD(b)) - fromKey(fmtD(a))) / 864e5);
const kDays = (a, b) => Math.round((fromKey(b) - fromKey(a)) / 864e5);
const deDate = k => k.split('-').reverse().join('.');
function weekKey(d = fromKey(dkey())) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return t.getUTCFullYear() + '-W' + pad(Math.ceil(((t - y0) / 864e5 + 1) / 7));
}
const uid = () => Math.random().toString(36).slice(2, 9);
const fmtEUR = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('de-DE', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' €';
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const numIn = s => { let t = String(s).trim().replace(/[€\s]/g, ''); t = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t; const v = parseFloat(t); return isNaN(v) ? 0 : v; };

