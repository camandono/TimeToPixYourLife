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
  upd_start: ['Update {n} wird eingespielt. Laufwerk B dreht. Bitte nicht am Stecker wackeln.', 'Starte Installation von Update {n}. Kaffee wäre jetzt gut.'],
  stage: ['{name} hat Stufe {stage} erreicht ({sn}). Speicher reicht noch. Knapp.', 'Meilenstein: {name} ist jetzt {sn} (Stufe {stage}).', 'Stufe {stage}: {name} braucht ein größeres Fenster. Wird gemacht.'],
  horse: ['Holzpferd gefunden ({n}/12). Es hatte sich {ort} versteckt.', 'Holzpferd {n}/12 {ort} entdeckt. Es tat so, als wäre es ein Möbelstück.'],
  horse_all: ['Alle 12 Holzpferde gefunden. HOLZPFERD.EXE ist beeindruckt und ein bisschen beleidigt.'],
  build: ['{txt}'],
  pxy_on: ['PXY-Modus erstmals aktiviert. Der Retro-PC tut so, als wäre er nicht eifersüchtig.'],
  pxy_off: ['PXY-Modus beendet. Zurück zur Hardware-Hülle.'],
  dpx: ['3DPX freigeschaltet. Pixel haben jetzt Tiefe. Der Staub auch.'],
  finale: ['PIXEL OS 5.0 installiert. Alles, was als Ei begann, ist jetzt eine Sage.'],
  trojan_say: ['HOLZPFERD.EXE: Hab ich gesehen. Nicht schlecht.', 'HOLZPFERD.EXE: Ich hätt\'s schneller gekonnt. Wahrscheinlich.', 'HOLZPFERD.EXE: Notiert. Mit Hufabdruck.', 'HOLZPFERD.EXE: Wieher. Das heißt Bravo.'],
  trojan: ['HOLZPFERD.EXE: Hallo! Ich wohn jetzt hier. Nett hier.', 'Der Trojaner ist durchs Display galoppiert. Nichts kaputt, nur Spuren im Staub.',
    'HOLZPFERD.EXE hat {name} zugewunken.', 'Im Speicher wiehert es leise. Der Trojaner sagt: nur kurz zu Besuch.',
    'HOLZPFERD.EXE hat ein Pixel verschoben und wieder zurückgelegt.', 'Trojaner war da. Hat {name} einen Gruß dagelassen.']
};
/* v3.333 (Ideen-Runde 1, Logbuch): Kapitel-Einträge bleiben immer, sonst fallen die ältesten heraus (höchstens SAGA_LOG_MAX). */
const SAGA_LOG_KEEP = ['intro', 'upd', 'trojan_in', 'port', 'pxy_on', 'dpx', 'finale', 'horse_all'];
const SAGA_LOG_TEASE = ['upd', 'stage', 'build', 'horse'];
function sagaLogTrim(L) {
  let over = L.length - SAGA_LOG_MAX; if (over <= 0) return L;
  for (let i = 0; i < L.length && over > 0;) { if (!SAGA_LOG_KEEP.includes(L[i] && L[i].k)) { L.splice(i, 1); over--; } else i++; }
  if (over > 0) L.splice(0, over);   // nur noch Kapitel übrig (praktisch nie)
  return L;
}
function sagaLog(k, vars = {}) {
  try {
    const L = SAGA_LOG_TXT[k]; if (!L) return null; const G = sagaState();
    const nm = String((S.pet && S.pet.name) || 'Dein Pixelmonster').slice(0, 24);
    const txt = pick(L).replace(/\{(\w+)\}/g, (m, v) => v === 'name' ? nm : vars[v] != null ? String(vars[v]) : '').slice(0, SAGA_LOG_LEN);
    G.log.push({ t: now(), k, txt }); sagaLogTrim(G.log);
    if (G.trojan && SAGA_LOG_TEASE.includes(k) && Math.random() < .4) { G.log.push({ t: now() + 1, k: 'trojan_say', txt: pick(SAGA_LOG_TXT.trojan_say) }); sagaLogTrim(G.log); }   // v3.333: der Trojaner kommentiert frech
    return txt;
  } catch (e) { logErr('saga:log', e); return null; }
}
