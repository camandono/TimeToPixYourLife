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
  if (st.unlock === 'port') {   // v3.326 (S4): Update 2 scheitert, der Trojaner zieht ein, der Port bleibt offen
    G.port = true; if (!G.trojan) { G.trojan = true; G.flags.trojanAt = now(); sagaLog('trojan_in'); sagaLog('port'); }
  } else sagaLog('upd', { n, os: st.os });
  return st;
}

/* ---------- Logbuch-Texte (v3.326, S4) ----------
   S.saga.log = [{t, k, txt}] – feste Texte aus diesem Katalog, höchstens 160 Zeichen, höchstens 200 Einträge (die ältesten fallen heraus).
   Gespeichert wird Klartext (auch der Name des Pixelmonsters): Wer ihn anzeigt (Logbuch-Programm, Ideen-Runde 1), MUSS esc() benutzen. */
const SAGA_LOG_MAX = 200, SAGA_LOG_LEN = 160;
const SAGA_LOG_TXT = {
  intro: ['PIXEL OS 0.9 in der PIXEL-VM installiert. Ein Ei liegt bereit.'],
  upd: ['Update {n} installiert. PIXEL OS läuft jetzt mit Version {os}.'],
  trojan_in: ['Update 2 abgebrochen bei 99 %. Unbekanntes Paket HOLZPFERD.EXE im System.'],
  port: ['Neuer Anschluss gefunden: MAGISCHER PORT. Er lässt sich nicht schließen. {name} findet das spannend.'],
  trojan: ['HOLZPFERD.EXE: Hallo! Ich wohn jetzt hier. Nett hier.', 'Der Trojaner ist durchs Display galoppiert. Nichts kaputt, nur Spuren im Staub.',
    'HOLZPFERD.EXE hat {name} zugewunken.', 'Im Speicher wiehert es leise. Der Trojaner sagt: nur kurz zu Besuch.',
    'HOLZPFERD.EXE hat ein Pixel verschoben und wieder zurückgelegt.', 'Trojaner war da. Hat {name} einen Gruß dagelassen.']
};
function sagaLog(k, vars = {}) {
  try {
    const L = SAGA_LOG_TXT[k]; if (!L) return null; const G = sagaState();
    const nm = String((S.pet && S.pet.name) || 'Dein Pixelmonster').slice(0, 24);
    const txt = pick(L).replace(/\{(\w+)\}/g, (m, v) => v === 'name' ? nm : vars[v] != null ? String(vars[v]) : '').slice(0, SAGA_LOG_LEN);
    G.log.push({ t: now(), k, txt }); if (G.log.length > SAGA_LOG_MAX) G.log.splice(0, G.log.length - SAGA_LOG_MAX);
    return txt;
  } catch (e) { logErr('saga:log', e); return null; }
}
