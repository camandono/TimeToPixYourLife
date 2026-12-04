/* ================= KLAPPEN: Quest-Kategorien und Shop-Bereiche (v3.257, Konzept mit Andi abgestimmt) =================
   - Wenige Einträge: aufgeklappt. Viele: zu, damit man erst den Überblick hat.
       Quests: bis FOLD_MANY_Q sichtbare Quests → Kategorien mit offenen Quests auf, erledigte zu (wie bisher).
               mehr → nur die ERSTE Kategorie mit offenen Quests auf, alle anderen zu (Kopf zeigt Fortschritt + nächste offene Quest).
       Shop / Gerät & Design: Bereiche bis FOLD_MANY_SHOP Artikel auf, größere zu.
   - Antippen klappt auf/zu. Die Wahl gilt für den laufenden Tag, solange die App läuft (Minimieren behält alles).
     Nach dem Schließen der App oder am nächsten Tag gilt wieder der Standard. Deshalb NICHT im Spielstand (S.ui.fold war früher dauerhaft).
   Test: tests/bedienung.test.js */
const FOLD_MANY_Q = 8, FOLD_MANY_SHOP = 6;
let _fold = { d: '', m: {} };
function foldMem() { const k = dkey(); if (_fold.d !== k) _fold = { d: k, m: {} }; return _fold.m; }
/** true = offen */
function foldGet(key, def) { const m = foldMem(); return m[key] !== undefined ? m[key] : !!def; }
function foldSet(key, open) { foldMem()[key] = !!open; }
