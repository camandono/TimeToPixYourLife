/* ================= PRIVATE FENSTER: keine Vorschau im App-Umschalter (v3.255) =================
   Solange ein Fenster mit privatem Inhalt offen ist (Tagebuch, Notizen, Geld/Finanzen, Fotos, Firewall …), setzt die App
   über das eigene Android-Plugin PixelUi.setSecure das Fenster-Flag FLAG_SECURE: Android zeigt im App-Umschalter dann nur
   eine leere Fläche, Bildschirmfotos sind in dieser Zeit gesperrt. Schließt sich das Fenster, wird das Flag wieder entfernt
   (Bildschirmfotos vom Pixelmonster bleiben also möglich).
   Erkennung über die Fenster-Überschrift (PRIV_TITLE) – neue private Fenster: Wort in PRIV_TITLE ergänzen.
   Alte APKs ohne setSecure: nichts passiert (ein Eintrag im Fehlerprotokoll). Im Browser: nichts. */
const PRIV_TITLE = /tagebuch|notiz|geld|finanz|konto|schatzhort|foto|album|firewall|alarm|polaroid|stimmung|sparziel|backup|passwort|wiederherstell/i;
let _privOn = false;
function privPlugin() {
  try {
    if (!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return null;
    const P = (window.Capacitor.Plugins && window.Capacitor.Plugins.PixelUi) || (window.Capacitor.registerPlugin ? window.Capacitor.registerPlugin('PixelUi') : null);
    return P && typeof P.setSecure === 'function' ? P : null;
  } catch (e) { logErr('priv:plugin', e); return null; }
}
function privSecure(on) {
  on = !!on; if (on === _privOn) return; _privOn = on;
  const P = privPlugin(); if (!P) return;
  try { Promise.resolve(P.setSecure({on})).catch(e => logErr('priv:secure', e)); } catch (e) { logErr('priv:secure2', e); }
}
/** true, wenn gerade ein Fenster mit privatem Inhalt offen ist */
function privOpen() {
  const t = [...document.querySelectorAll('#modalRoot h2')].map(h => h.textContent || '').join(' ');
  return PRIV_TITLE.test(t);
}
function privCheck() { try { privSecure(privOpen()); } catch (e) { logErr('priv:check', e); } }
hooks.after('boot', () => {
  const root = document.getElementById('modalRoot'); if (!root || root._privObs) return privCheck();
  root._privObs = new MutationObserver(privCheck); root._privObs.observe(root, {childList: true, subtree: true, characterData: true});
  privCheck();
});
