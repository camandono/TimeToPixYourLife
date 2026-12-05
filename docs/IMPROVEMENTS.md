# IMPROVEMENTS – Schwachstellen, Vorschläge, Umsetzung

> Status: ✅ umgesetzt · 🔜 geplant · ❌ bewusst verworfen. Nutzen: hoch/mittel/gering. Aufwand: S/M/L.

## 1. Identifizierte Schwachstellen (Analyse 05.12.2026)

| ID | Bereich | Schwachstelle | Kritikalität | Spielerlebnis | Technik | Priorität | Aufwand | Status |
|---|---|---|---|---|---|---|---|---|
| S-01 | Pixel-Regen | Essen fliegt durch das Monster (B-002) | hoch | unfair | Kollision | 1 | S | ✅ v3.315 |
| S-02 | Pixel-Regen | Tempo ohne Grenze | mittel | unspielbar spät | – | 2 | S | ✅ v3.315 |
| S-03 | alle Spiele | keine Pause, Hintergrund läuft weiter (B-004) | hoch | Frust | Zustände | 1 | M | ✅ v3.315 |
| S-04 | alle Spiele | Start ohne „Bereit?“ | mittel | Fehlstart | – | 2 | S | ✅ v3.315 |
| S-05 | Pixel-Regen | Schleife ohne Sitzungsprüfung (B-003) | mittel | – | Race | 2 | S | ✅ v3.315 |
| S-06 | alle Spiele | nur Bestwert, keine Ziele | mittel | Motivation | – | 3 | M | ✅ v3.315 |
| S-07 | Pixel-Regen | Ausweichen ohne Belohnung, monoton | mittel | Tiefe | – | 3 | S | ✅ v3.316 |
| S-08 | Struktur | Pixel-Regen in der Ansichts-Datei | gering | – | Wartung | 4 | S | ✅ v3.316 |
| S-09 | Architektur | 29 Wrapper in Patch-Dateien | mittel | – | Wartung, versteckte Abhängigkeiten | 3 | L | 🔜 11 ✅ v3.318, 18 offen |
| S-10 | Architektur | ~1 MB Patch-Dateien `70–76` (davon ~700 KB Sticker-Bilder in `71`) | mittel | – | Wartung, Ladezeit | 4 | L | 🔜 |
| S-11 | Performance | `checkAch()` prüft alle Erfolge bei jeder Änderung | gering | – | CPU | 5 | M | 🔜 |
| S-12 | Doku | viele Module ohne Doku (`docs/99-todo.md` §2) | mittel | – | Einarbeitung | 3 | M | 🔜 teilweise (Minispiele ✅) |
| S-14 | Arena | resize-Listener sammeln sich je Kampf an (B-007) | gering | – | Speicher | 3 | S | ✅ v3.321 |
| S-15 | Kuscheln | mouseup-Listener je Runde bleibt hängen (B-008) | gering | – | Speicher | 3 | S | ✅ v3.322 |
| S-13 | Minispiele | Ergebnis kommt auch, wenn man in den 0,5 s nach Spielende schließt | gering | kaum | – | 6 | S | ❌ bewusst so (Belohnung bleibt) |

## 2. Eigene Vorschläge

| ID | Vorschlag | Nutzen | Aufwand | Status |
|---|---|---|---|---|
| V-01 | Spiel-Kern mit Bereit/Pause/Sitzung | hoch | M | ✅ v3.315 |
| V-02 | Medaillen Bronze/Silber/Gold mit einmaligem Bonus, Ziele auf den Spielkarten | hoch | M | ✅ v3.315 |
| V-03 | Rekord-Vergleich im Ergebnis (alter Bestwert, Abstand) | mittel | S | ✅ v3.315 |
| V-04 | Pixel-Regen: Serie ×2/×3 und Herz | hoch | S | ✅ v3.316 |
| V-05 | Stick Bridge: Perfekt-Serie | mittel | S | ✅ v3.316 |
| V-06 | Pixel-Hopser: Rekord-Linie | mittel | S | ✅ v3.316 |
| V-07 | Tägliche Herausforderung: Spiel des Tages mit Ziel nach Können und kleinem Bonus | hoch (Langzeitmotivation) | M | ✅ v3.320 (ohne „gleicher Zufall pro Tag“ – das hätte alle Spiele auf einen festen Zufallsgenerator umstellen müssen, siehe D-007) |
| V-08 | Arena-Rundenkampf in den Spiel-Kern (Pause, Statistik) | gering (zugbasiert) | M | ❌ nach Prüfung verworfen (D-008); Listener-Leck behoben (B-007) |
| V-15 | Ergebnis: Kosten auf „Nochmal“, gesperrt ohne Energie | mittel | S | ✅ v3.321 |
| V-16 | Bereit-/Pause-Schicht besser lesbar | mittel | S | ✅ v3.321 |
| V-09 | Schwierigkeitsstufen je Spiel | mittel | M | 🔜 |
| V-10 | Pixel-Schnitt: Herz und Zeitlupen-Frucht | mittel | S | 🔜 |
| V-11 | Pixel-Hopser: Münzen und Jetpack in der Luft | mittel | M | 🔜 |
| V-12 | Globale Bestenliste online | gering (Offline-App, Datenschutz) | L | ❌ verworfen |
| V-13 | Spiele komplett mit neuer Zustandsmaschine neu schreiben | gering ggü. Risiko | L | ❌ verworfen (D-001) |
| V-14 | Bonus bei jedem neuen Rekord | gering, ausnutzbar | S | ❌ verworfen (D-003) |
