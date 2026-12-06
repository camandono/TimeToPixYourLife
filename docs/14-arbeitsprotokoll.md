# Arbeitsprotokoll – Auftrag „Grundlagen“ (Zweig `auftrag-grundlagen`)

> Geplanter, unbeaufsichtigter Auftrag von Andi (29.11.2026). Startstand v3.187 (`main`).
> Jeder Lauf: hier den **nächsten Schritt** lesen, ausführen, abhaken (mit Version), nächsten Schritt eintragen, committen, pushen.
> Fragen an Andi stehen in `docs/15-offene-fragen.md` (es wird mit der vernünftigsten Annahme weitergearbeitet).

## Auftrag (Kurzfassung)
1. Struktur: zentrale Register-Stellen, Vorlage + Checkliste „Neue Animation in 10 Minuten“, gemeinsame Helfer, Daten/Verhalten trennen; großer Umbau nur als Plan. Keine 7x-Dateien auflösen.
2. Leben des Pixelmonsters: Auslöser (Tageszeit, Bedürfnisse, Quests, Gegner, Wetter, Wochentag, Ereignisse), Abwechslung, lebhaft aber nicht nervig.
2.3 Texte: alle Pixelmon-Texte durchgehen, ergänzen, verbessern (kindgerecht, keine Emojis in der Pixelwelt, Babysprache beachten).
3. Tests und Bau grün, neue Logik mit Tests.
4. Zukunft: Grundlegendes direkt, Rest in `docs/99-todo.md`.
5. Benutzerfreundlichkeit: zentrale Vorrang-Regel „wer darf wann laufen“, alle Abläufe anbinden, im Browser prüfen.
6. Protokoll & Doku: Veraltetes entfernen, Doku-Struktur bewerten.

## Checkliste (geplante Schritte)
- [x] **S1 · v3.188 – Doku-Grundlage (Punkt 6):** Protokoll + Fragen-Datei angelegt; tote Verweise auf `CLAUDE.md`/`AGENTS.md`/`ARCHITECTURE.md` entfernt; Dateikarte aller 83 Dateien in `docs/03-dateien-und-bau.md` (Abschnitt 10); `scripts/lint.js` prüft jetzt diese Dateikarte (vorher prüfte er eine nicht vorhandene Datei = nie); `docs/99-todo.md` Abschnitt 1 + 5 bereinigt; `docs/16-register.md` (Register-Stellen) angelegt.
- [x] **S2 · v3.189 – Vorrang-Regel (Punkt 5):** neue Datei `39-vorrang.js` (`VR_RANK`, `vrActive`, `vrHigher`, `vrMay`); anbinden: Pixelmon-Leben (`lifeBusy`), Display-Effekte im Spiel (`lifeFxReady`, Spur 3), Polaroid (`polFree`), Reaktions-Warteschlange (`lifeSoonFree`), automatische Fenster (`popupTick`), Pixel-Update (`fwFxStart`); Test `tests/vorrang.test.js` (ohne jsdom); Doku `docs/16-register.md`.
- [x] **S3 · v3.190 – Struktur (Punkt 1):** `docs/05-dev-animationen.md` neu: Vorlage + Checkliste „Neue Animation in 10 Minuten“ (Katalog → PFX_DEFS → LIFE_META → Auslöser → Test), gemeinsame Helfer dokumentieren; Plan für späteren Umbau in `docs/16-register.md`.
- [x] **S4 · v3.191 – Leben (Punkt 2):** Auslöser prüfen und ergänzen (Wochentag, Gegner, Quest-Fortschritt, Wetter), Abwechslung (keine Wiederholung derselben Reaktion hintereinander), Test.
- [x] **S5 · v3.192 – Texte (Punkt 2.3):** Sprüche durchgehen/ergänzen (`SAY`, `SAY_LINE`, `LIFE_CAT_SAY`, `WX_SAY`, `PFX_SCENE_LINES`, Ausflug), Emojis in der Pixelwelt prüfen, Tests anpassen.
- [x] **S6 · v3.193 – Browser-Prüfung (Punkt 5) + Zukunft (Punkt 4):** Überschneidungen im Browser prüfen (Playwright), Funde beheben, Rest in `docs/99-todo.md`.
- [x] **S7 – Abschluss:** GitHub-Lauf 124 für v3.193 grün (Lint, alle Tests, APK): https://github.com/camandono/pixelyou/actions/runs/46246401932 · Fast-Forward nach `main`. (Hinweis: Das Repo heißt heute `camandono/TimeToPixYourLife`; der Link ist historisch.)

## Nächster Schritt
**AUFTRAG ABGESCHLOSSEN** (29.11.2026, v3.193). Offene Fragen: `docs/15-offene-fragen.md` (F1–F3). Zukunft: `docs/99-todo.md`, Abschnitte 5b und 7.

## Lauf-Notizen
- Lauf 1 (29.11.2026): Zweig neu von `main` (v3.187) angelegt. S1 erledigt. S2 erledigt (lokal: VM-Tests grün; volle Suite auf GitHub angestoßen). S3–S6 erledigt (v3.190–v3.193). Browser-Prüfung S6: alle Vorrang-Fälle ok, keine JS-Fehler.
- Release-Runde (30.11.2026, Zweig `release-qualitaet`, v3.255–v3.256): Auftrag „Pixel You auf Veröffentlichungs-Niveau“. Erledigt: Release-Blocker (Release-Bau ohne Entwicklermodus, signierter AAB-Workflow, Manifest, Datenschutzerklärung, Fehlerprotokoll, Import-Härtung), verschlüsselte Backups, Zeitlogik (simulate, Urlaubsschutz, Uhr zurück, Seed-Zufall, Zahlen-Hygiene), Balance (Ökonomie-Simulation, Deckel, Exploits, Abhak-Vorschau), Bedienung (Kontraste, Tippflächen, Beschriftungen, reduzierte Bewegung, Zurück-Taste), Akku im Hintergrund, Sprite-Durchlauf. Prüfung lokal ohne jsdom + Browser-Durchläufe (Chromium/Playwright, Skripte nicht im Repo außer `scripts/oekonomie-sim.js`); volle Suite über `build-apk.yml` auf dem Zweig. Offen: `docs/99-todo.md` §11 (u. a. Vollverschlüsselung des App-Speichers, Gerätetests, Kontaktangaben der Datenschutzerklärung). Noch nicht nach `main` übernommen – wartet auf Andis Gerätetest.

## v3.257 – Feinschliff nach Andis Liste (30.11.2026)
Quests neu gestaltet (Tasten-Werkzeuge, Kategorie-Köpfe, Klappregel pro Tag), Gehäusemuster je Gerät, Pixel-Update-Terminal, SELECT = Alltagsszenen, Zerstörungs-Ebenen, `cover`-Vorrang (Retro-PC/verborgene App), Mehr-Kacheln mit Pixel-Motiven, einheitliche Reiter-Köpfe, Vorlagen-Knöpfe, Spielzeug-Grafiken draußen. Alles im Chromium per Screenshot geprüft. Offen: Gerätetest durch Andi, dann Übernahme nach main.

## v3.258 – Magisches Tor, Aussehen-Stufe, Geräteform, mehr Action (30.11.2026)
Tor (Pixel im Display, echt draußen, Freischaltung mit PIXEL-OS 1.0), Aussehen-Stufe mit Frage bei Entwicklung, `formOf` für Ei/Konsole, Handy-Rahmen und Neigung draußen, drei neue Zerstörungs-Aktionen. Alle Abläufe im Chromium durchgespielt (Screenshots), keine Fehler im Fehlerprotokoll. Offen: Gerätetest durch Andi, Entscheidung Update 2–5.

## v3.259 – Feinschliff nach dem Build (30.11.2026)
Fußball draußen ohne schwarzen Ring (echter Alphakanal), Spiel-Blase mit Fußball, Galaxie-Fallschirm mit gezeichneten Leinen, Spielzeug nicht mehr färbbar (Migration v6), Schwung des Handys für Spielzeug und Pixelmonster, Spielzeug-Gewichte, Sticker-Pixelstil standardmäßig aus, Laserschwert-Risse hinter dem Pixelmonster. Im Chromium geprüft (Sensor mit künstlichen Bewegungsdaten). Offen: Gefühl der Schwung-Schwellen und Bildschirmecken auf Andis Xiaomi.

## v3.260 – Zerstörung mit Tiefe (30.11.2026)
Konzept mit Andi abgestimmt („gib ihm“). Schadensgedächtnis, echte Schnitte, Materialseite, Glut, Schatten, Stapeln, Zertrümmern, Laser-Spur hinter der App, Glas-Stern. Im Chromium geprüft (Laser über Ei und Karten, Messer-Kette, Bombe auf Bruchstücke), keine Fehler im Fehlerprotokoll. Offen: Leistung auf dem Handy bei vielen Bruchstücken beobachten (Grenze 56).

## v3.261 – Arena-Kampf übernommen, GitHub aufgeräumt (30.11.2026)
Andi hatte den Arena-Kampf direkt in `main` hochgeladen – auf den alten Stand v3.254, ohne die Arbeit von v3.255–v3.260. Beide Linien zusammengeführt (Merge, kein Datenverlust), `temp.txt` entfernt, Arena-Kampf pausiert die Hintergrund-Animationen.

## v3.262 – Stromschlag beim Ladekabel (30.11.2026)
Display-Animation und Außen-Variante, Auslöser über `navigator.getBattery` (in Android-WebView vorhanden – auf Andis Gerät noch zu prüfen). Im Chromium beide Varianten per Screenshot geprüft.

## v3.263 – Minispiele Pixel-Schnitt und Pixel-Hopser (30.11.2026)
Andis ZIP mit geänderten Dateien beruhte auf v3.254: nur seine Änderungen (neue Datei, zwei Karten, Spielstart, Test, Doku-Zeilen) in den aktuellen Stand übernommen. Beide Spiele im Chromium gestartet, keine Fehler.

## v3.269 – Außen-Animationen nach Art getrennt (01.12.2026)
Wunsch von Andi: friedliche und zerstörerische Animationen draußen trennen, je Art ein Schalter, als Grundlage für spätere Updates. Umsetzung ohne Umbau der Animationen: eine Tabelle `WALK_KIND` (`65-welt-arten.js`), Prüfung `walkActAllowed(n)` an den drei Start-Stellen (Auswahl in `walkThink`, `walkExtraStart` ohne `force`, Zufalls-Auslöser). Neuer Schalter `S.settings.walkPeace`, bestehender `chaos` heißt jetzt „Zerstörung draußen“. Test `tests/welt-arten.test.js` neu, `tests/zerstoerung.test.js` (Schalter-Text) angepasst. Schnellmodus: Build und Suite nicht gelaufen; nur die zwei genannten Testdateien einzeln. Außerdem: Tests `bedienung` (petTalkTick mit `pixelWorldPaused()`) und `firewall` (vier `firewallFail` in den Einstellungen) an den Code angepasst. Die Protokoll-Einträge v3.264–v3.268 fehlen noch.

## v3.270 – Bruchstück-Physik eingebaut (01.12.2026)
Die Physik-Datei aus dem vorigen Lauf (`65-welt-zerstoerung-physik.js`, Dateikopf noch v3.269) war fertig geschrieben, aber nie in `src/js/` und nie aus `czWorld` aufgerufen – der alte Kasten-Fall lief weiter. Jetzt eingebaut: Datei übernommen (Kopf auf v3.270), in `czWorld` die alte Fall-Logik (17 Zeilen: Schwerkraft, Boden-/Stapel-Prüfung, Abprall, Ruhe) durch `czPiecePhys` ersetzt und bei liegenden Stücken `czRestCheck` vor dem Liegenbleiben aufgerufen. `pieceStacks` bleibt (Wasser in `czFx` nutzt es). `CZ_DMG.dissolveArea` ergänzt. Alle Abhängigkeiten der Datei (`czPolyRect`, `czSurf`, `czToLocal`, `czPointIn`, `czSlice`, `czPartOfPiece`, `taktRect`, …) im Projekt vorhanden, keine Namenskonflikte. Neuer Test mit echten Fallversuchen in einer VM. Schnellmodus: Build/Lint/Syntax gelaufen, Suite nicht; einzeln gelaufen: `zerstoerung-physik`, `zerstoerung`, `welt-arten`.

## Sammelauftrag 06.12.2026 (v3.347–v3.367, Branch `claude/project-thread-c68r4p`, PR #7 gemergt, PR #8)
57 Punkte in Wellen 0–8 nach Andis `PixelYou_Sammelauftrag.md`, Vollmodus. Ein Commit je Version, nach grünen Tests kurzer Bericht und weiter. Zusätzliche Wünsche während der Arbeit (PXY-Look für Baden/Klo, PXY-Leiste, Belohnungen-Link, Defender-Schild, PXY-Wechsel mit echtem Pixelmon, Dojo-Symbol, seltenere und lebendige Besuche, CD-Anlauf) sind eingearbeitet. Welle 7 Tagebuch = v3.366, Welle 8 Flackern = v3.367 (Messung und Funde: `docs/BUGFIX_HISTORY.md` B-009). Abschluss: Doku-Abgleich aller `docs/` (v3.368). Merge von PR #8 nur mit Andis Ja.

