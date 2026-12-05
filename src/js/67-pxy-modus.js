/* ================= PXY-MODUS (v3.336, Story S5a · Design und Schutz) =================
   docs/26-story-konzept.md §3 Kapitel 3, §4 „PXY-Modus“. Ab Update 3 (pxyUnlocked) schaltet der Knopf „PXY“ den Modus ein:
   S.saga.pxyMode. Der Pixel-Reiter zeigt das Gerät als moderne PXY, die Reiter-Leiste wird zum CD-Regal, alle Hauptreiter
   bekommen einen leichten PXY-Stil (body.pxymode, nur CSS). Pflege-Knöpfe sind im Modus ausgeblendet.
   SCHUTZ (eigene Regel, kein petPause): Bedürfnisse sinken weiter, aber solange der Modus läuft, wird das Pixelmon nicht krank,
   verliert keine Gesundheit, macht keine Pflegefehler und stirbt nicht (pxySafeAt in stepSim, 33-simulation-xp.js).
   Verlassen jederzeit (Leiste im Pixel-Reiter). Das Vollbild der PXY-Konsole (pxyOpen) bleibt als „Spiele“ erreichbar. */
function pxyModeOn() { return !!(typeof S !== 'undefined' && S && S.saga && S.saga.pxyMode) && typeof pxyUnlocked === 'function' && pxyUnlocked(); }
function pxySafeAt(t) { const G = typeof S !== 'undefined' && S && S.saga; return !!(G && G.pxyMode && (+t || 0) >= (+((G.flags || {}).pxySince) || 0)); }
function pxyModeSync() { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('pxymode', pxyModeOn()); }
function pxyModeSet(on) {
  on = !!on; if (on && !(typeof pxyUnlocked === 'function' && pxyUnlocked())) return false;
  const G = sagaState(); if (!!G.pxyMode === on) return on;
  if (typeof simulate === 'function') simulate();   // bis jetzt normal rechnen, ab jetzt geschützt (bzw. wieder normal)
  G.pxyMode = on; G.flags.pxySince = on ? now() : 0;
  if (on && !G.flags.pxyFirstOn) { G.flags.pxyFirstOn = now(); sagaLog('pxy_on'); }
  if (!on && !G.flags.pxyFirstOff) { G.flags.pxyFirstOff = now(); sagaLog('pxy_off'); }
  track('pxy_mode', {on: on ? 1 : 0}); sfx('sel'); save(); pxyModeSync();
  if (typeof renderNav === 'function') renderNav(); if (typeof renderView === 'function') renderView();
  toast(on ? 'PXY-Modus an. Bedürfnisse sinken weiter, aber dein Pixelmon wird hier nicht krank und verliert nichts.' : 'PXY-Modus aus. Zurück im gewohnten Gerät.', 4200);
  return on;
}
/* Leiste im Pixel-Reiter (nur im Modus) */
function pxyModeBar() {
  if (!pxyModeOn()) return '';
  return `<div class="pxybar" role="region" aria-label="PXY-Modus"><div class="pxybt"><b>PXY-MODUS</b><span>Bedürfnisse sinken weiter. Dein Pixelmon wird hier nicht krank und verliert nichts.</span></div><div class="pxybb"><button type="button" class="pxyb pri" data-act="pxy">Spiele</button><button type="button" class="pxyb" data-act="pxyend">PXY beenden</button></div></div>`;
}
