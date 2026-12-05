/* ================= AUSSEN-ARTEN: FRIEDLICH · ZERSTÖRUNG (v3.269) =================
   Wunsch von Andi: Die Animationen DRAUSSEN (Magischer Port) sollen nach Art getrennt und je Art ein- und ausschaltbar sein –
   auch für spätere Updates. Es gibt dafür EINE Stelle (diese Datei); die Animationen selbst bleiben, wo sie sind.
   Arten:
     basis        – Laufen, Springen, Gesten (walk, hop2, look, wave, sit, yawn, hop, stretch, scratch, whistle, edge, gaze, count,
                    read, hide, cheer …): immer erlaubt, kein Schalter. Ohne sie stünde die Figur nur herum.
     friedlich    – Beschäftigungen (Schmetterling, Kaffee, Tanz, Nickerchen, Alltagsszenen, Golf, Putzen, Zettel, Münzen, Hausmeister,
                    Quest-Zettel, Klopfen, Trampolin). Schalter: S.settings.walkPeace (Standard an, `!== false`).
     zerstoerung  – Chaos/Zerstörung (chaos, chaosmini, cz_*), Bazooka, Gegner-Alarm mit Laser (zap), Knabbern (Bissspuren).
                    Schalter: S.settings.chaos (gab es schon, Standard an).
   Regeln:
     - Der Schalter steuert nur, was von SELBST startet (walkThink, walkExtraStart ohne force). Das DEV-Testpult („Draußen“) und
       Dinge, die du selbst auslöst (Spielzeug zuwerfen, Hochnehmen), laufen immer.
     - Eine Animation gehört genau einer Art; nicht eingetragen = basis. Neue Außen-Animation: Namen in WALK_KIND eintragen
       (Präfix cz_ = immer zerstoerung). Neue Art: Eintrag in WALK_KINDS (Schalter-Schlüssel) + Zeile in WALK_KIND + Schalter in
       84-view-settings.js. Doku: docs/12-welt-ausflug.md „Arten“, docs/16-register.md. */
const WALK_KINDS = {
  friedlich: { ico: '🌼', name: 'Friedliche Animationen', key: 'walkPeace' },
  zerstoerung: { ico: '💥', name: 'Zerstörungs-Animationen', key: 'chaos' }
};
const WALK_KIND = {
  friedlich: ['butterfly', 'coffee', 'dance', 'nap', 'scene', 'golf', 'putzen', 'zettel', 'muenzen', 'muenzwurf', 'hausmeister', 'questpin', 'klopfen', 'trampolin'],
  zerstoerung: ['chaos', 'chaosmini', 'bazooka', 'zap', 'nibble']
};
/* Art einer Außen-Animation: 'basis' | 'friedlich' | 'zerstoerung' */
function walkKindOf(n) {
  if (typeof n !== 'string') return 'basis';
  if (n.startsWith('cz_')) return 'zerstoerung';
  for (const k in WALK_KIND) if (WALK_KIND[k].includes(n)) return k;
  return 'basis';
}
/* Ist diese Art eingeschaltet? (basis und unbekannte Arten: immer) */
function walkKindOn(kind) {
  const K = WALK_KINDS[kind]; if (!K) return true;
  return !(typeof S !== 'undefined' && S && S.settings && S.settings[K.key] === false);
}
/* Darf diese Animation von selbst starten? */
function walkActAllowed(n) { return walkKindOn(walkKindOf(n)); }
