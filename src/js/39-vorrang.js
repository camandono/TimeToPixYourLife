/* ================= VORRANG-REGEL (v3.189): Wer darf wann laufen? =================
   Viele Abläufe wollen das Display oder den Bildschirm: Fenster, Start-Einführung, DEV-Tests, Pixel-Update, Polaroid, Ausflug,
   Display-Effekte im Spiel, Alltagsszenen, Reaktionen, Leerlauf, Sprechblasen. Früher prüfte jeder Ablauf selbst ein paar Dinge –
   jeder etwas anderes (z. B. kam ein Polaroid mitten in die Start-Einführung, ein Fenster sprang mitten in den Update-Brennvorgang).
   Jetzt gilt EINE Rangfolge (hoher Rang gewinnt, Gleichrangiges startet nicht doppelt):

     cover  110  Vollbild verdeckt die App (Retro-PC) – v3.257: dann läuft im Hintergrund NICHTS (keine Effekte, Szenen, Töne, Sprechblasen)
     system 100  Schlüpfen, Entwicklung, Tod, Schütteln (anim.type in LIFE_SYSTEM, im Pixel-Reiter)
     window  90  offenes Fenster oder Morgenruhe-Bild
     intro   85  Start-Einführung (S.ui.obStep)
     dev     80  DEV-Testpult-Animation, verrückte DEV-Ereignisse, Bluescreen
     update  70  Pixel-Update (Brennen, Einstecken, Installieren)
     polaroid 60 Sofortbild-Überraschung
     walk    50  Magischer Port / Ausflug (inkl. Golf und Szenen draußen)
     effect  40  Display-Effekt im Spiel (99-pixel-lifefx.js)
     scene   30  Alltagsszene (Pixelmon-Leben, Spur 1, kind 'animation')
     reaction 20 Reaktion (Spur 1–2)
     idle    10  Leerlauf-Reaktion (Spur 0)
     bubble   5  Sprechblase

   Zusätzlich für AUTOMATISCHE Abläufe (nicht vom Nutzer angetippt):
     - nicht bei verstecktem Fenster (App im Hintergrund),
     - nicht in den ersten VR_INPUT_QUIET ms nach einer Berührung (Rang ≤ polaroid),
     - nicht, solange automatische Fenster warten (popupLater) – die sind wichtiger als Überraschungen (Rang ≤ polaroid),
     - Morgenruhe: keine lauten Überraschungen (effect, polaroid).
   Quests haben Vorrang: der Quest-Reiter ist Ruhezone (soundQuiet in 31-audio.js); Pixelmon-Abläufe laufen dort ohnehin nicht (pfxCanRun).
   Toasts sind keine Abläufe: sie dürfen immer, liegen aber nie über dem Display (CSS).
   Doku: docs/16-register.md. Test: tests/vorrang.test.js (ohne jsdom). */
const VR_RANK = { cover: 110, snake: 105, system: 100, window: 90, intro: 85, dev: 80, update: 70, polaroid: 60, walk: 50, effect: 40, scene: 30, reaction: 20, idle: 10, bubble: 5 };
const VR_INPUT_QUIET = 4000;
const VR_MORNING_OFF = ['effect', 'polaroid'];
let _vrInput = 0;
/** v3.257: Ist die App gerade von einem Vollbild verdeckt (Retro-PC) oder verborgen? Dann braucht niemand Animationen im Hintergrund. */
function screenCovered() { const b = typeof document !== 'undefined' && document.body; return !!(b && (document.hidden || b.classList.contains('rpcopen') || b.classList.contains('pxyopen') || b.classList.contains('dpxopen') || b.classList.contains('SS3dTextActive') || !!document.getElementById('akov') || (typeof diaryOpen === 'function' && diaryOpen())));   /* v3.366 (G2): Tagebuch im Vollbild */   /* v3.261: auch hinter dem Arena-Kampf */ }

/* Welche Abläufe laufen gerade? → [{ who, rank }] (ohne Doppelte) */
function vrActive() {
  const L = [], add = w => { if (!L.some(x => x.who === w)) L.push({ who: w, rank: VR_RANK[w] }); };
  try {
    // System-Ablauf zählt nur, solange er sichtbar läuft (Pixel-Reiter) – eine Entwicklung „wartet“ sonst im anim, bis man zurückkommt
    if (screenCovered()) add('cover');
    if (typeof snkActive === 'function' && snkActive()) add('snake');   // v3.313: Snake auf dem Gerät – keine Szenen, Reaktionen, Blasen
    if (typeof anim !== 'undefined' && anim && typeof LIFE_SYSTEM !== 'undefined' && LIFE_SYSTEM.includes(anim.type) && S && S.ui && S.ui.tab === 'pet') add('system');
    if (typeof modalOpenNow === 'function' ? modalOpenNow() : !!document.querySelector('#modalRoot .modal, #mornov')) add('window');
    if (S && S.ui && S.ui.obStep) add('intro');
    const fx = typeof _pfx !== 'undefined' ? _pfx : null;
    if ((fx && fx.source !== 'game') || (typeof devAnyAnimationActive === 'function' && devAnyAnimationActive())) add('dev');
    if (typeof _fwAnim !== 'undefined' && _fwAnim) add('update');
    if ((typeof _pol !== 'undefined' && _pol) || document.getElementById('polov')) add('polaroid');
    if (S && S.walk) add('walk');
    if (fx && fx.source === 'game' && !(typeof _fwAnim !== 'undefined' && _fwAnim)) add(vrLaneKind(fx));
    if (typeof _say !== 'undefined' && _say && _say.text && _say.until > now()) add('bubble');
    if (typeof pxyBootOn === 'function' && pxyBootOn()) add('scene');   // v3.337: PXY fährt hoch (67-pxy-modus.js, B7/B8)
  } catch (e) { logErr('vr:active', e); }
  return L;
}
/* laufendes Spiel-Pixel-FX → Art (Spur 3 = eigener Ablauf/Effekt, Spur 0 = Leerlauf, Katalog-Art entscheidet Szene/Reaktion) */
function vrLaneKind(fx) {
  if (!fx.lifeId || fx.lane === 3) return 'effect';
  if (fx.lane === 0) return 'idle';
  const it = typeof devPixelContentById === 'function' ? devPixelContentById(fx.lifeId) : null;
  return it && it.kind === 'animation' ? 'scene' : 'reaction';
}
/* Läuft etwas mit HÖHEREM Rang als kind? ignore = Liste von Abläufen, die hier nicht zählen sollen */
function vrHigher(kind, ignore = []) {
  const r = VR_RANK[kind] ?? 0;
  return vrActive().some(a => a.rank > r && !ignore.includes(a.who));
}
/* Darf kind JETZT starten? opts.user = vom Nutzer ausgelöst (dann zählen nur höherrangige Abläufe), opts.ignore wie bei vrHigher */
function vrMay(kind, opts = {}) {
  const r = VR_RANK[kind]; if (r == null) return false;
  try {
    const ignore = opts.ignore || [];
    if (!opts.user) {
      if (document.hidden) return false;
      if (r <= VR_RANK.polaroid && Date.now() - _vrInput < VR_INPUT_QUIET) return false;
      if (r <= VR_RANK.polaroid && typeof _popQ !== 'undefined' && _popQ.length && !ignore.includes('window')) return false;
      if (VR_MORNING_OFF.includes(kind) && typeof morningAt === 'function' && morningAt(new Date())) return false;
      return !vrActive().some(a => a.rank >= r && a.who !== 'bubble' && !ignore.includes(a.who));
    }
    return !vrHigher(kind, ignore);
  } catch (e) { logErr('vr:may:' + kind, e); return false; }
}
/* Für DEV/Fehlersuche: was läuft gerade? (Konsole: vrWho()) */
function vrWho() { // + Zusatz „arbeitet“, wenn der Nutzer gerade dran ist
  if (vrUserBusy()) return (vrActive().sort((a, b) => b.rank - a.rank).map(a => a.who).join(' > ') || 'nichts') + ' (Nutzer arbeitet)'; return vrActive().sort((a, b) => b.rank - a.rank).map(a => a.who).join(' > ') || 'nichts'; }
/* ---------- v3.243: EINE Quelle für „du bist gerade dran“ ----------
   Früher erfasste jedes Modul Eingaben selbst (67-zufall-takt: _rndInput, 65-welt-zerstoerung: _czIn) – jetzt nur noch hier.
   _vrInput = Zeitpunkt der letzten Eingabe (Tippen, Taste, Wischen, Scrollen – auch Scrollen IN einem Fenster), _vrInputKind = Art.
   Andere Module hängen sich mit vrOnInput(fn) an (fn(zeit, art)), statt eigene Listener zu setzen.
   vrUserBusy() = „Nutzer arbeitet gerade“: Eingabe vor < VR_BUSY_MS, ein Eingabefeld hat den Fokus oder die Tastatur ist offen.
   Dann bleibt das Pixelmonster ruhig (draußen: nur ruhige Gesten, kein Herumspringen; keine Überraschungen, keine Auto-Fenster). */
const VR_BUSY_MS = 6000, VR_EDIT_SEL = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]), textarea, select, [contenteditable="true"]';
let _vrInputKind = '';
const _vrSubs = [];
function vrOnInput(fn) { if (typeof fn === 'function') _vrSubs.push(fn); }
function vrInput(kind) { _vrInput = Date.now(); _vrInputKind = kind; for (const f of _vrSubs) { try { f(_vrInput, kind); } catch (e) { logErr('vr:sub', e); } } }
function vrEditing() { try { const a = document.activeElement; if (a && a.matches && a.matches(VR_EDIT_SEL)) return true; const vv = typeof window !== 'undefined' && window.visualViewport; return !!(vv && vv.height < innerHeight - 120); } catch (e) { logErr('vr:edit', e); return false; } }
function vrUserBusy(ms = VR_BUSY_MS) { return Date.now() - _vrInput < ms || vrEditing(); }
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, e => { if (e && e.target && e.target.closest && e.target.closest('#btlpad')) return; vrInput(ev); }, { passive: true, capture: true }));   // v3.298: Tasten des Battle Controllers zählen nicht als „Nutzer arbeitet“
document.addEventListener('scroll', () => vrInput('scroll'), { passive: true, capture: true });   // capture: auch Scrollen in Fenstern/Listen

/* v3.367 (Welle 8, K1): Ruhe hinter Fenstern. Solange ein Fenster offen ist (body.mopen), steht das Display dahinter still
   und CSS-Animationen der Ansicht pausieren (66-ruhe-hinter-fenstern.css). Gemessen: hinter jedem Fenster liefen das Display mit
   ~8 Bildern/s plus 9–15 Dauer-Animationen weiter – zusammen mit einer Vorschau im Fenster wirkte das unruhig.
   Spiel-Logik läuft normal weiter; nur das Zeichnen pausiert. Ausnahme: Fenster mit data-lcdlive (zeigen bewusst das echte Display). */
function lcdCalm() {
  try { const b = typeof document !== 'undefined' && document.body; if (!b || !b.classList.contains('mopen')) return false; return !document.querySelector('#modalRoot [data-lcdlive]'); }
  catch (e) { logErr('39:calm', e); return false; }
}
/* v3.367 K1: Fenster-Vorschauen (Aussehen, Anprobe) laufen nur, wenn Bewegung erwünscht ist; sonst bleibt das erste Bild stehen. */
function previewStill() {
  try { return typeof pfxReduced === 'function' && pfxReduced(); } catch (e) { logErr('39:still', e); return false; }
}
