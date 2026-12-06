# TESTING – Tests, Befehle, Ergebnisse

> Verbindliche Testregeln: `docs/01-regeln.md` Abschnitt 0 (Tabelle „Welche Tests sind betroffen?“) und `docs/20-arbeitsmodus.md`.

## 1. Testverfahren

| Befehl | Was passiert | Dauer |
|---|---|---|
| `npm install` | einmalig, holt jsdom & Co. | ~1 Min |
| `node scripts/build.js --check` | Syntax aller Dateien | Sekunden |
| `node scripts/lint.js` | doppelte Funktionen, leere `catch`, Wrapper, Versionsgleichheit, Dateikarte | Sekunden |
| `node scripts/build.js && node --test tests/NAME.test.js` | einzelne Testdatei (vorher bauen, Tests lesen `www/index.html`) | Sekunden bis 1 Min |
| `npm run verify` | alles: Syntax, Lint, Build, alle Tests | ~3,5 Min |

Die Tests laufen mit `node --test`. Viele starten die ganze App in jsdom (`tests/helpers/app.js`: `bootApp()`, `a.ev(code)`, `a.jsErrors`), andere laden nur einzelne Quelldateien in eine VM (ohne jsdom). `tests/landscape-screenshots.spec.js` ist ein Playwright-Test und läuft nicht in `npm run verify`.

## 2. Bestand

- **Stand v3.367: 109 Testdateien, 718 Tests** (`npm run verify` ≈ 3,5 Min). Früher: **95 Testdateien** in `tests/` (Stand v3.341), **663 Tests** (v3.345: +1 `pxy-design.test.js`) (v3.344: 96 Dateien, +6 `pxy-design.test.js`) (v3.343: 656) (v3.342: 657; zwei PXY-Schutz-Tests durch einen Pause-Test ersetzt) (v3.341: 656) (v3.340: 654) (v3.339: 653) (v3.338: 652) (v3.337: 651) (v3.336: 649 Tests) (v3.335: 93 Dateien, 646 Tests) (v3.328: 89 Dateien, 629 Tests) (v3.326: 88 Dateien, 623 Tests) (v3.322: 84 Dateien, 594 Tests). Fresh-Boot-Tests laufen ohne Intro (`PIXEL_NO_INTRO`), nur `intro.test.js` mit `bootApp({intro: true})`. (Ausgangsstand v3.314: 81 Dateien, 577 Tests).
- Abgedeckt: Spielstand/Migrationen/Backup/Krypto, Simulation (deterministisch), Regeln/Münzen, Quests und Zeitpläne, Arena, Items/Shop, Pixelmon-Leben und Pixel-FX, Ausflug/Welt, Vorrang-Regel, Konsole und Spiele, Minispiele und Spiel-Kern, Patch-Abbau.
- Nicht abgedeckt (bekannt): einzelne Fenster (`favModal`, `projModal`, `friendsModal`, `sos*`), Zeichnen (`drawPet`, `drawAway`) nur indirekt, echte Android-Funktionen (Sensoren, Benachrichtigungen, Widget) nur per Code-Prüfung.

## 3. Neue Tests dieser Überarbeitung

| Datei | Tests | Prüft |
|---|---|---|
| `tests/spiele-kern.test.js` (v3.315/316/320) | 9 | Fangen ohne Durchfliegen, Doppelstart, Bereit/Pause/Auto-Pause/Tasten, Statistik + Medaillen + Bonus + Erfolge, Ergebnis-Fenster, Snake-Pause, Serie/Perfekt-Serie/Medaillen-Summe, Pixel-Regen läuft, Spiel des Tages |
| `tests/patch-abbau.test.js` (v3.318) | 5 | keine Wrapper mehr für 11 Funktionen; Besuch weckt bei Licht an; kein Besuch bei Licht aus; Nutzer-Geburtstag ohne Pixelmonster; Spielzeug-Abklingzeit, Medizin |
| `tests/minispiele.test.js` (angepasst v3.315) | 4 | tippt erst „Bereit“ an, prüft dann wie vorher |
| `tests/arena-kampf.test.js` (+1, v3.321) | 1 | kein Ansammeln von resize-Listenern |
| `tests/spiele-kern.test.js` (+1, v3.321) | 1 | „Nochmal“ mit Kosten, gesperrt ohne Energie |
| `tests/listener-lecks.test.js` (v3.322) | 1 | Kuscheln hinterlässt keine Listener |

## 4. Ausgeführte Läufe (alle lokal, Node 22, jsdom)

| Zeitpunkt (UTC, ca.) | Stand | Befehl | Ergebnis |
|---|---|---|---|
| 05.12. 11:55 | v3.314 (PR 1, Ausgangsstand) | `npm run verify` | 577/577 grün, 2 min 25 s |
| 05.12. 12:00 | v3.315 | `npm run verify` | 583/583 grün |
| 05.12. 12:05 | v3.316 | `npm run verify` | 585/585 grün |
| 05.12. 12:10 | v3.317 | `npm run verify` | 585/585 grün |
| 05.12. 12:18 | v3.318 | `npm run verify` | 590/590 grün |
| 05.12. 12:20 | v3.318 | GitHub-Workflow „APK bauen“ (Lint, alle Tests, Capacitor-Android-Bau, APK) auf dem Branch | **grün** (Lauf 47519019135) |
| 05.12. 12:28 | v3.319 | `npm run verify` | 590/590 grün |
| 05.12. 12:36 | v3.320 | `npm run verify` | 591/591 grün |
| 05.12. 12:48 | v3.321 | Arena-Test ohne Korrektur (Reproduktion) | 1 rot (3 statt 1 Listener) – erwartet |
| 05.12. 12:50 | v3.321 | `npm run verify` | 593/593 grün |
| 05.12. 12:58 | v3.322 | Kuschel-Test ohne Korrektur (Reproduktion) | 1 rot (3 statt 0 Listener) – erwartet |
| 05.12. 13:00 | v3.322 | `npm run verify` | 594/594 grün |
| 05.12. 15:20 | v3.323 | `npm run verify` | 604/604 grün (neu: `saga.test.js`, 10 Tests; `bildschirmschoner`, `pxy-konsole` angepasst) |
| 05.12. 16:30 | v3.324 | `npm run verify` | 611/611 grün (neu: `intro.test.js`, 7 Tests) |
| 05.12. 17:30 | v3.325 | `npm run verify` | 617/617 grün (neu: `updater.test.js`, 6 Tests; `pixel-update` angepasst) |
| 05.12. 18:30 | v3.326 | `npm run verify` | 623/623 grün (neu: `trojaner.test.js`, 6 Tests) |
| 05.12. 19:00 | v3.327 | `npm run verify` | 628/628 grün (neu: `spiele-register.test.js`, 5 Tests) |
| 05.12. 19:20 | v3.328 | `npm run verify` | 629/629 grün (+1 Gameboard-Test) |
| 05.12. 17:25 | v3.329 | `npm run verify` | 634/634 grün (+5 `quests-clean.test.js`) |
| 05.12. 17:55 | v3.330 | `npm run verify` | 635/635 grün (+1 Q2-Test, Reihenfolge jetzt exakt inkl. Einklappen) |
| 05.12. 18:25 | v3.331 | `npm run verify` | 636/636 grün (+1 Q3-Test) |
| 05.12. 18:55 | v3.332 | `npm run verify` | 637/637 grün (+1 Q4-Test) |
| 05.12. 19:25 | v3.333 | `npm run verify` | 639/640, `trojaner.test.js` an Update-Start-Eintrag angepasst, Datei danach grün |
| 05.12. 19:50 | v3.334 | `npm run verify` | 643/643 grün (+3 `build-log.test.js`) |
| 05.12. 20:20 | v3.335 | `npm run verify` | 646/646 grün (+3 `holzpferd.test.js`) |
| 05.12. 21:00 | v3.336 | `npm run verify` | 649/649 grün (+3 `pxy-modus.test.js`) |
| 05.12. 22:00 | v3.337 | `npm run verify` | 651/651 grün (+2 `pxy-modus.test.js`: Hochfahren, CD-Laufwerk) |
| 05.12. 22:40 | v3.338 | `npm run verify` | 652/652 grün (+1 `pxy-modus.test.js`: Gaming-Room) |
| 05.12. 23:10 | v3.339 | `npm run verify` | 653/653 grün (+1 `pxy-modus.test.js`: 3D-Scan) |
| 05.12. 23:40 | v3.340 | `npm run verify` | 654/654 grün (+1 `pxy-modus.test.js`: Finale) |
| 06.12. 09:05 | v3.347 | `npm run verify` | 663/663 grün (nur Texte) |
| 06.12. 10:40 | v3.348 | `npm run verify` | 668/668 grün (+5 `geraet-design.test.js`; 3 Quelltext-Tests auf die neue Datei umgestellt) |
| 06.12. 10:45 | v3.349 | `npm run verify` | Welle 2: neue `tests/einrichtung.test.js` (4), angepasst `starterquests`, `v3275`, `notification`, `geraet-design` |
| 06.12. 11:40 | v3.350 | `npm run verify` | Welle 3: neue `tests/clean-quests-w3.test.js` (4) |
| 06.12. 12:40 | v3.351 | `npm run verify` | Welle 4a: neue `tests/pxy-welle4.test.js` (5) |
| 06.12. 13:30 | v3.352 | `npm run verify` | Welle 4b: `tests/pxy-welle4.test.js` um 2 Tests erweitert (7) |
| 06.12. 14:10 | v3.353 | `npm run verify` | C3: neuer `tests/jojo-art.test.js` (1 Test) |
| 06.12. 11:40 | v3.354 | `npm run verify` | Welle 5 Schritt 1: neuer `tests/kampfschule.test.js` (2 Tests) |
| 06.12. 11:35 | v3.355 | `npm run verify` | Welle 5 Schritt 2: `tests/kampfschule.test.js` um 4 Tests erweitert (6) |
| 06.12. 11:55 | v3.356 | `npm run verify` | Welle 5 Schritt 3: neuer `tests/arena-set.test.js` (3 Tests) |
| 06.12. 12:05 | v3.357 | `npm run verify` | Dojo/Alltag: Tests in `tests/kampfschule.test.js` neu gefasst (6) |
| 06.12. 12:20 | v3.358 | `npm run verify` | Trainingspuppe: `tests/arena-set.test.js` +1 Test (4), `tests/arena-kampf.test.js` Kachelzahl angepasst |
| 06.12. 12:15 | v3.359 | `npm run verify` | Ausdauer und Kraftzirkel: `tests/ausdauer.test.js` (3 Tests) |
| 06.12. 15:20 | v3.360 | `npm run verify` | Shop-Wurf und Spielzeug-Ziel: `tests/zerstoerung-spielzeug.test.js` (3 Tests), `tests/zerstoerung-module.test.js` angepasst (33 Aktionen, Ladereihenfolge) |
| 06.12. 15:20 | v3.361 | `npm run verify` | Kein neuer Test (reine Darstellung); geprüft per Bildschirmfoto Hoch- und Querformat, PXY und normal |
| 06.12. 15:30 | v3.362 | `npm run verify` | Schild und Zurückrufen: `tests/port-schild.test.js` (2 Tests) |
| 06.12. 15:45 | v3.363 | `npm run verify` | Freunde einladen: `tests/freunde-besuch.test.js` (4 Tests) |
| 06.12. 16:00 | v3.364 | `npm run verify` | PXY-Wechsel und Dojo-Symbol: `tests/port-schild.test.js` +2 Tests (4) |
| 06.12. 16:10 | v3.365 | `npm run verify` | Besuche: `tests/freunde-besuch.test.js` +1 Test (5); `tests/pxy-welle4.test.js` an den CD-Anlauf angepasst |
| 06.12. 15:53 | v3.366 | `npm run verify` | tests/tagebuch-welle7.test.js (4 Tests: Vollbild, Ruhe, Blättern/Woche/Springen/Wischen, mehrere Bilder + Sicherung); tagebuch.test.js und tagebuch-v2.test.js an dfull/diaryPhx angepasst. |
| 06.12. 16:11 | v3.367 | `npm run verify` | tests/flackern-k1.test.js (5 Tests: Display-Ruhe, Neubau nur bei Änderung, Canvas-Vorschau, Vorschau bei reduzierter Bewegung, Holzpferd) |
| 06.12. 16:18 | v3.368 | `npm run verify` | keine neuen Tests (nur Doku); volle Suite zur Sicherheit |
| 06.12. 17:09 | v3.369 | `npm run verify` | keine neuen Tests (nur Doku) |
| 06.12. 05:10 | v3.346 | `npm run verify` | 663/663 grün (nur Grafik der Feder; per Screenshot geprüft) |
| 05.12. 21:30 | v3.345 | `npm run verify` | 663/663 grün (+1 PXY-Leiste/Symbole/Anzeigen; PXY-Name und Reihenfolge) |
| 05.12. 20:10 | v3.344 | `npm run verify` | 662/662 grün (+6 `pxy-design.test.js`: introwait, pxypet, PXY-Design, Migration v10, Clean-Fenster) |
| 05.12. 19:40 | v3.343 | `npm run verify` | 656/656 grün (PXY: normal + Vollbild-Pause statt Schutz; Kurve mit neuen Diskettenpreisen) |
| 05.12. 19:20 | v3.342 | `npm run verify` | 657/657 grün (+1 `pxy-modus.test.js`: Mindest-Tage; `audit-kurve` prüft Update-Tage) |
| 06.12. 00:10 | v3.341 | `npm run verify` | 656/656 grün (+1 `audit-kurve.test.js`, +1 `pxy-modus.test.js`: Schutz nur bei sichtbarem Modus) |
| 05.12. 13:15 | v3.322 | GitHub-Workflow „APK bauen“ auf dem Branch | **grün** (Lauf 47521060662) |

Zusätzlich Sichtprüfung in Chromium (Playwright, 400×800): Bereit-Schicht, Pause, Ergebnis-Fenster, Spielkarten, Pixel-Regen, Pixel-Hopser – keine JS-Fehler.

## 5. Bekannte Einschränkungen

- Kein echtes Android-Gerät in der Arbeitsumgebung: Neigungssensor, Vibration, Hintergrund-Pause unter Capacitor und echte Bildraten sind nicht auf Hardware geprüft.
- jsdom zeichnet kein Canvas; Grafik wird nur per Screenshot in Chromium geprüft.
