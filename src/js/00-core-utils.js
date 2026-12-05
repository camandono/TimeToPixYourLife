"use strict";
/* Release-Bau (node scripts/build.js --release, v3.255): setzt PX_RELEASE = true in einem eigenen <script> vor dem App-Skript.
   Dann sind Entwicklermodus, Testprofil und Zeitreise nicht erreichbar (Exploit- und Datenschutz). Tests/Debug-APK: false. */
const IS_RELEASE = typeof PX_RELEASE !== 'undefined' && PX_RELEASE === true;
/* Entwickler-Zeitreise: verschiebt die App-Uhr – seit v3.255 NUR im getrennten Testprofil (vorher galt sie auch im echten Profil weiter,
   wenn man den Entwicklermodus nach einer Zeitreise verlassen hat) und nie im Release-Bau. */
const _RealDate = Date; let DEV_OFF = 0; try { if (!IS_RELEASE && localStorage.getItem('pixelyou_prof') === 'dev') DEV_OFF = +(localStorage.getItem('pixelyou_devoff') || 0) || 0; } catch (e) { logErr('00:3', e); }
if (DEV_OFF) { class PDate extends _RealDate { constructor(...a) { if (a.length) super(...a); else super(_RealDate.now() + DEV_OFF); } static now() { return _RealDate.now() + DEV_OFF; } } window.Date = PDate; }
/* ================= UTILS ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const now = () => Date.now();
const pad = n => String(n).padStart(2, '0');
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

