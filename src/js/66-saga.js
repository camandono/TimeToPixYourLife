/* ================= RETRO-PC-STORY „SAGA“ (v3.323, Etappe S1) =================
   Die Story „Retro-PC bis 3D“ (docs/26-story-konzept.md): Im Keller steht der Retro-PC „Consuetudo IA 13“, darauf läuft eine
   virtuelle Maschine mit Pixel OS, und dort lebt das Pixelmonster. Alles, was sich später verändert, kommt als Pixel-Update.
   - Die Stufen, Preise und Freischaltungen stehen NUR in STORY_STEPS (66-pixel-update.js). Hier wird daraus gelesen.
   - Spielstand: S.saga = {chapter, trojan, port, pxyMode, introDone, log, horses, flags} (sagaDefault in 30-state.js, Migration v8).
     NICHT S.story: das ist das Story-Buch („Die Geschichte deines Pixelmonsters“, stState in 72-patches-v3.13-v3.23.js).
   - storyUnlocked(key): eine Stelle für alle Freischaltungen (saver, port, pxy, dpx, finale). Entwicklermodus: alles offen.
     Wer etwas vor der Story schon hatte, behält es (S.saga.flags.keep_<key>, gesetzt von Migration v8).
   - sagaOnInstall(n): nach der Installation von Update n (fwInstallDone) Kapitel weiterzählen und die Freischaltung setzen. */

function sagaState() {
  if (!S.saga || typeof S.saga !== 'object') S.saga = sagaDefault();
  const G = S.saga, D = sagaDefault();
  Object.keys(D).forEach(k => { if (G[k] === undefined || G[k] === null) G[k] = D[k]; });
  if (!Array.isArray(G.log)) G.log = []; if (!Array.isArray(G.horses)) G.horses = []; if (typeof G.flags !== 'object') G.flags = {};
  return G;
}
/* Erste Zeile der Story-Tabelle, die diesen Schlüssel freischaltet (oder null) */
function storyStep(key) { return STORY_STEPS.find(s => s.unlock === key) || null; }
function storyUnlocked(key) {
  if (typeof S === 'undefined' || !S) return false; if (S.dev) return true;
  const st = storyStep(key); if (!st) return false;
  const G = sagaState(); if (G.flags['keep_' + key]) return true;
  if (key === 'port') return !!G.port || ((S.stats && S.stats.walks) || 0) > 0;   // Port: offen seit Kapitel 2 – wer schon draußen war, behält ihn
  return !!(S.fw && S.fw.ver >= st.ver);
}
function sagaOnInstall(n) {
  const st = STORY_STEPS[n - 1]; if (!st) return null; const G = sagaState();
  G.chapter = Math.max(G.chapter || 0, n);
  if (st.unlock === 'port') { G.port = true; G.trojan = true; }   // ab S4: eigene Trojaner-Szene (Update scheitert bei 99 %)
  return st;
}
