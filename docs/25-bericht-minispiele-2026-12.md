# Bericht: Überarbeitung der Minispiele (v3.314 → v3.317, 05.12.2026)

> Auftrag von Andi: das Projekt analysieren, Schwachstellen finden, eigenständig verbessern, testen und dokumentieren.
> Arbeitsmodus: **Vollmodus** (einbauen + testen). Ausgangsstand gesichert: gearbeitet wurde auf dem Branch `claude/project-thread-p5qhj8`
> auf Basis von PR 1 (v3.314); `main` wurde nicht angefasst. Abgabe als PR 2, ein Commit je Version.

---

## 1. Gesamtbewertung des Ausgangsstands

- **Umfang:** rund 30.000 Zeilen Vanilla-JS in 134 Dateien, 84 Testdateien, 577 Tests – alle grün (nach PR 1). Build, Lint und Tests (`npm run verify`) laufen in etwa 2,5 Minuten.
- **Stärken:** sehr liebevolle Pixel-Grafik, klare Projektregeln (`docs/01`), gute Testabdeckung der Kernlogik, Release-Schalter und Fehlerprotokoll.
- **Schwächen (gesamt):** ~360 KB Nachträge in den Patch-Dateien `70–76` (letzte Definition gewinnt), globaler Zustand ohne Namensräume, viele Module ohne Doku (`docs/99-todo.md` §2).
- **Schwächen (Minispiele):** jedes Spiel mit eigenem Ablauf, kein gemeinsamer Rahmen; keine Pause, kein „Bereit?“, nur ein Bestwert je Spiel, keine Ziele; ein echter Fehler im Pixel-Regen.

## 2. Gefundene Schwachstellen (Minispiele)

| # | Schwachstelle | Schwere | Status |
|---|---|---|---|
| 1 | Pixel-Regen: Fangen prüfte nur die Endposition je Bild. Bei hohem Tempo oder 30 fps (dt bis 3) flog Essen durch das Pixelmonster. | Fehler | ✅ v3.315 |
| 2 | Pixel-Regen: Fallgeschwindigkeit ohne Obergrenze. | Balance | ✅ v3.315 |
| 3 | Pixel-Regen: Spielschleife prüfte nicht, ob das Fenster noch offen ist. Bei doppeltem `startGame` liefen zwei Schleifen und es wurde doppelt Energie abgezogen. Über die normale Bedienung kaum auslösbar. | Robustheit | ✅ v3.315 |
| 4 | Keine Pause; Spiele liefen weiter, wenn die App in den Hintergrund ging. | UX/Fairness | ✅ v3.315 |
| 5 | Spiele starteten sofort beim Öffnen, ohne „Bereit?“. | UX | ✅ v3.315 |
| 6 | Nur ein Bestwert je Spiel, kein Rekord-Feedback, keine Ziele. | Motivation | ✅ v3.315 |
| 7 | Pixel-Regen belohnte nur Fangen, Ausweichen war egal. | Spieltiefe | ✅ v3.316 |
| 8 | Pixel-Regen-Code steckte in der Ansichts-Datei `85-view-games.js`. | Struktur | ✅ v3.316 |
| 9 | Minispiele ohne Doku (`docs/99-todo.md`). | Doku | ✅ v3.317 |

## 3. Behobene Fehler

- Pixel-Regen fängt entlang des ganzen Fallwegs (`catchHit`), Tempo-Deckel `CATCH_VMAX`.
- Alle Fenster-Spiele planen ihr nächstes Bild über `gkNext()`; eine Schleife einer beendeten Sitzung läuft nie weiter. Doppelstart-Sperre (450 ms).

## 4.–6. Spielmechanik, überarbeitete Minispiele, neue Features

- **Spiel-Kern** (`85-spiele-kern.js`): Bereit-Bildschirm, Pause (Knopf, P/Esc, automatisch im Hintergrund), Sitzungen, Statistik `S.gameStats`, Medaillen Bronze/Silber/Gold mit einmaligem Bonus, drei neue Erfolge.
- **Pixel-Regen:** Serie ×2/×3, Herz als Extraleben, aufsteigende Punktzahlen, Wackeln bei Treffer.
- **Stick Bridge:** Perfekt-Serie mit Bonus bis +3.
- **Pixel-Hopser:** Rekord-Linie, „REKORD!“ beim Überholen.
- **Pixel-Snake:** Pause im Hintergrund, Fortsetzen per Tippen, Steuerkreuz oder Enter.
- **Pixel-Schnitt:** nur über den Kern verbessert (Bereit, Pause, Medaillen); Regeln unverändert.

## 7. UI und UX

- Ergebnis-Fenster: „NEUER REKORD“ mit altem Bestwert oder Abstand zum Rekord, neue Medaille mit Bonus, nächstes Ziel; doppeltes „– Rekord!“ entfernt.
- Spielkarten: Medaillen, Rekord, Anzahl Runden, nächstes Ziel. Kopfzeile: Medaillen-Summe „N von 15“.
- Pause-Knopf mit 44 px Mindestbreite, blinkender Starthinweis respektiert `prefers-reduced-motion`.

## 8. Technische Optimierungen

- Gemeinsame Sitzungs- und Schleifensteuerung statt fünf Einzellösungen; Zeitversatz nach Pausen, kein Sprung beim Fortsetzen.
- Neue Datei statt neuer Patch-Datei; keine neuen Abhängigkeiten; keine Migration nötig (`gameStats` als neues Top-Feld mit Standard `{}`).

## 9. Geänderte und neue Dateien

- **Neu:** `src/js/85-spiele-kern.js`, `src/js/85-spiele-regen.js`, `tests/spiele-kern.test.js`, `docs/24-minispiele.md`, dieser Bericht.
- **Geändert:** `src/js/85-view-games.js`, `85-spiele-stick-bridge.js`, `85-spiele-schnitt-hopser.js`, `85-spiele-snake-lcd.js`, `43-view-pet.js`, `30-state.js`, `01-runtime.js`, `src/css/20-readable-layout.css`, `tests/minispiele.test.js`, `docs/00`, `03`, `04`, `08`, `99`, `README.md`, `package.json`, `package-lock.json`, `www/index.html` (generiert).

## 10. Wichtige Entscheidungen

- **Rahmen statt Neuschreiben:** Die Regeln der Spiele (Andis Prototypen) bleiben; der Kern legt sich nur darum. So bleiben bestehende Rekorde, Erfolge und das Spielgefühl erhalten.
- **Medaillen-Bonus außerhalb des Tagesdeckels, aber einmalig:** höchstens 5 × 35 = 175 Münzen insgesamt – belohnt Fortschritt, ohne die Ökonomie (`docs/09` §18) zu kippen.
- **Ein Branch, ein PR, ein Commit je Version:** Die Umgebung erlaubt nur einen Arbeitsbranch.
- **Test-Anpassung offen benannt:** `tests/minispiele.test.js` tippt jetzt zuerst den Bereit-Bildschirm an (gewollte Verhaltensänderung); keine Prüfung wurde abgeschwächt.

## 11.–12. Tests und Build

- Lokal ausgeführt: `npm run verify` (Syntax, Lint, Build, alle Tests) nach jeder Version: v3.315 **583/583**, v3.316 **585/585**, v3.317 **585/585**.
- Sichtprüfung im Chromium (Playwright): Bereit-Schicht, Pause, Ergebnis-Fenster, Spielkarten, Pixel-Regen im Spiel, Rekord-Linie im Hopser; keine JS-Fehler.
- **Nicht getestet:** auf einem echten Android-Gerät (Neigungssensor, Hintergrund-Pause unter Capacitor, Bildrate im Stromsparmodus). Der APK-Bau auf GitHub läuft erst nach dem Merge bzw. per Workflow-Start.

## 13. Dokumentation

`docs/24-minispiele.md` (neu: Regeln, Zahlen, Kern-API, Anleitung für neue Spiele), Changelog v3.315–v3.317, Dateikarte, Spielstand-Doku, ToDo-Tabelle, Einstiege in `docs/00` und `docs/README.md`.

## 14. Noch offene Probleme

- Ergebnis-Fenster erscheint auch, wenn man das Spiel in den 0,5 s nach dem Spielende schließt (Belohnung bleibt erhalten – bewusst so gelassen).
- Pixel-Schnitt und Pixel-Hopser nutzen Canvas-Text in 5–7 px, auf kleinen Displays leicht unscharf.
- Außerhalb der Minispiele unverändert: Patch-Dateien `70–76`, `checkAch()` prüft bei jeder Änderung alle Erfolge (`docs/99-todo.md` §3e), viele Module ohne Doku.

## 15. Nicht umgesetzte Vorschläge (für spätere Etappen)

- Tägliche Herausforderung je Minispiel (fester Zufallswert pro Tag, alle spielen dieselbe Runde).
- Schwierigkeitsstufen (leicht/normal/schwer) über `GAME_META`.
- Pixel-Schnitt: Herz-Teil und Zeitlupen-Frucht; Pixel-Hopser: Jetpack/Münzen in der Luft.
- Arena-Rundenkampf in den Spiel-Kern aufnehmen (Pause/Statistik).
- Patch-Dateien `70–76` weiter zurückfalten (`docs/23-patch-abbau.md` fehlt in `main`, siehe Changelog v3.312).

## 16. Eigene Qualitätsbewertung

Die Minispiele sind deutlich robuster (Pause, Sitzungen, Fang-Fehler behoben) und motivierender (Medaillen, Serien, Rekord-Feedback), sauber getestet und dokumentiert. Das ist eine echte, aber **auf die Minispiele begrenzte** Qualitätssteigerung. Die größte Altlast des Gesamtprojekts, die Patch-Dateien, ist nicht angefasst. Das braucht eigene Etappen mit viel Testabsicherung.
