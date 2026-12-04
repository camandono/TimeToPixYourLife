/* ================= RESIZE / ORIENTATION CHANGE HANDLER (v3.282) =================
   Zentraler Handler für Fenstergrößen- und Ausrichtungsänderungen.
   - Debounced (~150ms)
   - Aktualisiert --dev-w CSS Variable
   - Triggert Neu-Berechnung in betroffenen Modulen
   - Schließt/positioniert Tooltips & Popovers neu
   - Passt Screensaver (petsky) an
   - Hält Boss-Canvas (Arena) auf 320×256 intern, skaliert per CSS */

let _resizeTimer = 0;
let _lastW = innerWidth;
let _lastH = innerHeight;
// Initiale Orientierung SOFORT anhand Fenstergröße bestimmen (funktioniert auch headless)
let _lastO = innerWidth > innerHeight ? 'landscape' : 'portrait';

function _isLandscape() {
  return innerWidth > innerHeight;
}

function _updateDevW() {
  // --dev-w = min(372px, 94vw) aber in JS berechnet für exakte Werte
  const w = Math.min(372, Math.round(innerWidth * 0.94));
  document.documentElement.style.setProperty('--dev-w', w + 'px');
}

function _closeTooltipsAndPopovers() {
  // pjpop (Projekt-Filter-Popup)
  const pjpop = document.getElementById('pjpop');
  if (pjpop) pjpop.remove();

  // data-tip Tooltips (long-press/hover) - .tipbub Elemente
  document.querySelectorAll('.tipbub').forEach(el => el.remove());

  // Polaroid-Karte
  const polov = document.getElementById('polov');
  if (polov) polov.remove();

  // Generische Modals (außer wenn sie absichtlich offen bleiben sollen)
  // Wir schließen nur Tooltip-artige Overlays, keine echten Modals
}

function _recalcWalkAusflug() {
  if (typeof walkScan === 'function' && _wk && _wk.o) {
    // Erzwingt Neu-Scan der Flächen beim nächsten Frame
    _wk.o.scanT = 0;
    walkScan(_wk.o, performance.now(), true);
  }
}

function _recalcArenaBossCanvas() {
  // Arena-Kampf (akcv) skaliert per CSS, intern bleibt 320×256
  // akSize() wird durch resize-Listener in 45-arena-kampf.js selbst aufgerufen
  if (_ak && _ak.cv && typeof akSize === 'function') {
    akSize();
  }
}

function _adaptPetsky() {
  // Screensaver (petsky) - PSKY.w = 0 erzwingt Neu-Generierung
  if (typeof PSKY !== 'undefined' && PSKY.cv) {
    PSKY.w = 0;
    PSKY.h = 0;
    // pskyInit() wird beim nächsten pskyDraw() automatisch aufgerufen
  }
}

function _notifyOrientationChange() {
  const newO = _isLandscape() ? 'landscape' : 'portrait';
  if (newO !== _lastO) {
    _lastO = newO;
    document.documentElement.dataset.orient = newO;
    // Custom Event für Module, die reagieren wollen
    window.dispatchEvent(new CustomEvent('py:orientchange', { detail: { orientation: newO } }));
  }
}

/**
 * Wendet die Orientierungs-Einstellung an.
 * - 'auto': Kein Lock, App dreht mit dem Gerät (CSS media queries + data-orient funktionieren)
 * - 'portrait': Erzwingt Hochformat via Capacitor plugin (native) + CSS [data-orient="portrait"]
 */
function applyOrient() {
  // S ist beim IndexedDB-Start (asynchron) noch null, und typeof null === 'object' – deshalb echt auf S prüfen.
  // try/catch fängt zusätzlich die „temporal dead zone“ ab, falls S noch gar nicht deklariert ist.
  let s = { orient: 'auto' };
  try { if (S && S.settings) s = S.settings; } catch (e) { /* S noch nicht bereit → Standard */ }
  const mode = s.orient || 'auto';

  if (mode === 'portrait') {
    // CSS: erzwinge portrait-Darstellung auch bei Querformat-Gerät
    document.documentElement.dataset.orient = 'portrait';

    // Native: Capacitor screen-orientation plugin lock
    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.ScreenOrientation) {
      const ScreenOrientation = Capacitor.Plugins.ScreenOrientation;
      ScreenOrientation.lock({ orientation: 'portrait' }).catch(e => {
        console.warn('[Orient] Capacitor lock failed:', e.message);
      });
    } else if (typeof screen !== 'undefined' && screen.orientation && screen.orientation.lock) {
      // Fallback: Web Screen Orientation API
      try {
        const pr = screen.orientation.lock('portrait'); // Promise (Fehler z. B. ohne Vollbild: ignorieren)
        if (pr && typeof pr.catch === 'function') pr.catch(e => console.warn('[Orient] Web lock failed:', e.message));
      } catch (e) { console.warn('[Orient] Web lock failed:', e.message); }
    }
  } else {
    // 'auto' - System darf drehen
    document.documentElement.dataset.orient = _isLandscape() ? 'landscape' : 'portrait';

    // Native: unlock
    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.ScreenOrientation) {
      const ScreenOrientation = Capacitor.Plugins.ScreenOrientation;
      ScreenOrientation.unlock().catch(e => {
        console.warn('[Orient] Capacitor unlock failed:', e.message);
      });
    } else if (typeof screen !== 'undefined' && screen.orientation && screen.orientation.unlock) {
      // unlock() liefert laut Spezifikation undefined (kein Promise) – deshalb kein .catch darauf
      try { screen.orientation.unlock(); } catch (e) {
        console.warn('[Orient] Web unlock failed:', e.message);
      }
    }
  }
}

function _handleResize() {
  const w = innerWidth;
  const h = innerHeight;

  // v3.306: Solange die PXY offen ist, nichts im Hintergrund neu rechnen (Vollbild-Wechsel flackerte); _lastW/_lastH bleiben alt → beim Schließen wird nachgeholt (pxyClose)
  if (document.body && document.body.classList.contains('pxyopen')) return;

  // Nur reagieren, wenn sich Größe wirklich geändert hat (nicht nur Tastatur)
  if (Math.abs(w - _lastW) < 4 && Math.abs(h - _lastH) < 4) return;

  _lastW = w;
  _lastH = h;

  _updateDevW();
  _closeTooltipsAndPopovers();
  _recalcWalkAusflug();
  _recalcArenaBossCanvas();
  _adaptPetsky();
  _notifyOrientationChange();

  // Hook für weitere Module
  window.dispatchEvent(new CustomEvent('py:resize', { detail: { width: w, height: h } }));
}

function _debouncedResize() {
  clearTimeout(_resizeTimer);
  _resizeTimer = setTimeout(_handleResize, 150);
}

// Initialisierung
function initResizeHandler() {
  _updateDevW();
  _notifyOrientationChange();
  applyOrient(); // Wende gespeicherte Orientierungs-Einstellung an

  window.addEventListener('resize', _debouncedResize, { passive: true });

  // orientationchange ist zuverlässiger auf Mobile
  window.addEventListener('orientationchange', () => {
    // Kurz warten, bis Browser die neuen Maße hat
    setTimeout(() => {
      _debouncedResize();
      _notifyOrientationChange();
    }, 100);
  }, { passive: true });

  // visualViewport für Tastatur/URL-Bar Änderungen
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', _debouncedResize, { passive: true });
  }

  // Auch auf pagehide/saveNow reagieren (App in Hintergrund)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      // App wird wieder sichtbar - Größen prüfen
      setTimeout(_debouncedResize, 50);
    }
  }, { passive: true });
}

// Export für Tests und manuelles Triggern
window.pyResize = {
  trigger: _handleResize,
  debounced: _debouncedResize,
  updateDevW: _updateDevW,
  closeOverlays: _closeTooltipsAndPopovers,
  recalcWalk: _recalcWalkAusflug,
  recalcArena: _recalcArenaBossCanvas,
  adaptPetsky: _adaptPetsky,
  getOrientation: () => _lastO,
  isLandscape: _isLandscape,
  applyOrient
};

// Nach dem Start (bei IndexedDB-Ständen erst nach dem asynchronen Laden) die gespeicherte Orientierung anwenden:
// Der Auto-Init unten läuft schon bei DOMContentLoaded, wenn S evtl. noch null ist.
hooks.after('boot', applyOrient);

// Auto-Init wenn DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initResizeHandler, { once: true });
} else {
  initResizeHandler();
}