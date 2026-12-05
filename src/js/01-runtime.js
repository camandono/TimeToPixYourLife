/* ================= LAUFZEIT-GRUNDLAGEN: Fehlerprotokoll + Hooks (v3.85) ================= */

/* ----- Fehlerprotokoll -----
   Statt Fehler stumm zu verschlucken (`catch (e) {}`) landen sie hier in einem kleinen Ring-Puffer
   (max. 60 verschiedene Einträge, gleiche Fehler werden hochgezählt). Das Protokoll liegt in
   localStorage und lässt sich in Einstellungen → Backup kopieren. */
const APP_VERSION = '3.313';
const ERRKEY = 'pixelyou_errlog', ERR_MAX = 60;
const ERRLOG = (() => { try { const a = JSON.parse(localStorage.getItem(ERRKEY) || '[]'); return Array.isArray(a) ? a.slice(-ERR_MAX) : []; } catch (e) { return []; } })();
let _errSaveT = 0;
/* v3.255: Das Fehlerprotokoll wird geteilt (Einstellungen → Backup) und darf nichts Privates enthalten. Fehlermeldungen
   zitieren manchmal Eingaben (z. B. JSON.parse: „"Liebes Tagebuch…" is not valid JSON“) – Zitate mit Leerzeichen oder
   ab 25 Zeichen und Data-URLs (Fotos) werden deshalb durch „…“ ersetzt. Kurze Bezeichner wie 'name' bleiben lesbar. */
const errScrub = s => String(s).replace(/data:[^\s"')]+/g, 'data:…').replace(/"([^"]*)"|'([^']*)'|„([^“]*)“/g, (m, a, b, c) => { const t = a ?? b ?? c ?? ''; return /\s/.test(t) || t.length >= 25 ? '"…"' : m; });
function logErr(where, e) {
  try {
    const msg = errScrub(String((e && e.message) || e || 'unbekannt')).slice(0, 200);
    const w = errScrub(String(where)).slice(0, 60), last = ERRLOG.find(x => x.w === w && x.m === msg);
    if (last) { last.n++; last.t = Date.now(); }
    else {
      ERRLOG.push({t: Date.now(), w, m: msg, n: 1, s: errScrub(String((e && e.stack) || '').split('\n').slice(1, 4).map(l => l.trim().slice(0, 120)).join(' | '))});
      if (ERRLOG.length > ERR_MAX) ERRLOG.splice(0, ERRLOG.length - ERR_MAX);
    }
    if (typeof console !== 'undefined' && !last) console.warn('[PixelYou]', where, msg);
    if (!_errSaveT) _errSaveT = setTimeout(() => { _errSaveT = 0; try { localStorage.setItem(ERRKEY, JSON.stringify(ERRLOG)); } catch (x) {} }, 5000);
  } catch (x) {}
}
function errLogText() {
  const ver = (document.getElementById('ver') || {}).textContent || 'Pixel You';
  const head = `${ver}\n${new Date().toISOString()}\n${(navigator.userAgent || '').slice(0, 140)}\nEinträge: ${ERRLOG.length}\n`;
  return head + ERRLOG.map(x => `\n[${new Date(x.t).toISOString()}] ${x.w} ×${x.n}\n  ${x.m}${x.s ? '\n  ' + x.s : ''}`).join('');
}
window.addEventListener('error', ev => logErr('window.onerror', ev.error || ev.message));
window.addEventListener('unhandledrejection', ev => logErr('unhandledrejection', ev.reason));

/* ----- Online-/Offline-Status -----
   Kleiner Indikator in der Topbar, damit der Nutzer sieht,
   ob Backup-Teilen, Wetter und andere Netz-Funktionen funktionieren. */
let _online = navigator.onLine !== false;
window.addEventListener('online', () => { _online = true; if (typeof renderTop === 'function') renderTop(); });
window.addEventListener('offline', () => { _online = false; if (typeof renderTop === 'function') renderTop(); });

/* ----- Hooks -----
   Ersetzt das bisherige Umwickeln von Funktionen (`const _old = window.boot; window.boot = function …`).
   hooks.before('boot', fn)  läuft vor dem Start   (in umgekehrter Registrierungsreihenfolge – genau wie die alten Wrapper)
   hooks.after('boot', fn)   läuft nach dem Start  (in Registrierungsreihenfolge)
   Jeder Hook ist einzeln abgesichert: ein Fehler wird protokolliert und blockiert die anderen nicht. */
const hooks = (() => {
  const B = {}, A = {};
  const add = (m, n, f) => { (m[n] || (m[n] = [])).push(f); return f; };
  const run = (list, name, args) => list.forEach(f => { try { f(...args); } catch (e) { logErr('hook:' + name, e); } });
  return {
    before: (n, f) => add(B, n, f),
    after: (n, f) => add(A, n, f),
    runBefore: (n, ...a) => run((B[n] || []).slice().reverse(), n, a),
    runAfter: (n, ...a) => run((A[n] || []).slice(), n, a),
    count: n => (B[n] || []).length + (A[n] || []).length,
  };
})();

/* Central timer/RAF registry for cleanup on unload/hide */
window._pyTimers = [];
window._pyIntervals = [];
window._pyRAF = [];

/* Helpers for modules to register timers/RAF for automatic cleanup */
function pySetTimeout(fn, ms) { const id = setTimeout(fn, ms); window._pyTimers.push(id); return id; }
function pySetInterval(fn, ms) { const id = setInterval(fn, ms); window._pyIntervals.push(id); return id; }
function pyRequestAnimationFrame(fn) { const id = requestAnimationFrame(fn); window._pyRAF.push(id); return id; }
function pyClearTimeout(id) { clearTimeout(id); const i = window._pyTimers.indexOf(id); if (i >= 0) window._pyTimers.splice(i, 1); }
function pyClearInterval(id) { clearInterval(id); const i = window._pyIntervals.indexOf(id); if (i >= 0) window._pyIntervals.splice(i, 1); }
function pyCancelAnimationFrame(id) { cancelAnimationFrame(id); const i = window._pyRAF.indexOf(id); if (i >= 0) window._pyRAF.splice(i, 1); }
