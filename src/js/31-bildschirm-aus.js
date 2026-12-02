/* ================= BILDSCHIRM AUS = STILL (v3.242, Wunsch von Andi 30.11.2026) =================
   Geht der Handy-Bildschirm aus (oder die App in den Hintergrund), soll die App weder Töne machen noch vibrieren.
   - Töne: sfx() bricht ab, solange document.hidden (Zeile in 31-audio.js). Zusätzlich wird der AudioContext angehalten
     (AC.suspend), damit auch schon geplante Töne/Melodien sofort verstummen; die Musik stoppt wie bisher (90-loop-boot.js).
     Beim Zurückkommen startet audio() den Context beim nächsten Ton von selbst wieder.
   - Vibration: EINE zentrale Sperre statt Änderungen an ~20 Aufrufstellen – navigator.vibrate bekommt eine eigene Eigenschaft,
     die bei verborgener App nichts tut (gibt false zurück) und eine laufende Vibration beim Verbergen abbricht.
   - Erinnerungen (Android-Benachrichtigungen) sind NICHT betroffen: die kommen vom System und folgen dessen Ton-/Stumm-Einstellung.
   Test: tests/bildschirm-aus.test.js (ohne jsdom). */
/* v3.282 (Andi): Vibration abschaltbar – S.settings.vib === false sperrt jede Vibration (0 = Stopp geht immer) */
const vibOff = () => { try { return typeof S !== 'undefined' && !!S && !!S.settings && S.settings.vib === false; } catch (e) { return false; } };
const appHidden = () => typeof document !== 'undefined' && (document.hidden || document.visibilityState === 'hidden');
function screenOffVibGuard(N) {
  try {
    if (!N || typeof N.vibrate !== 'function' || N.vibrate._pyGuard) return false;
    const orig = N.vibrate.bind(N), g = p => (appHidden() || (p && vibOff()) ? false : orig(p));   /* v3.282: auch die Einstellung „Vibration aus“ gilt zentral für alle Aufrufe */ g._pyGuard = 1;
    Object.defineProperty(N, 'vibrate', { configurable: true, writable: true, value: g }); return true;
  } catch (e) { logErr('31b:vib', e); return false; }
}
function screenOffApply() {
  try {
    if (appHidden()) { screenOffStopBuzz(); if (typeof AC !== 'undefined' && AC && AC.state === 'running') AC.suspend(); }
  } catch (e) { logErr('31b:apply', e); }
}
function screenOffStopBuzz() { try { const d = Object.getOwnPropertyDescriptor(Navigator.prototype, 'vibrate'); if (d && typeof d.value === 'function') d.value.call(navigator, 0); } catch (e) { logErr('31b:stop', e); } }
if (typeof navigator !== 'undefined') screenOffVibGuard(navigator);
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', screenOffApply); window.addEventListener('pagehide', screenOffApply); }
