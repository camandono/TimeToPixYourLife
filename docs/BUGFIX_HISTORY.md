# BUGFIX_HISTORY – Gefundene und behobene Fehler

> Ab der Überarbeitung vom 05.12.2026. Frühere Korrekturen stehen im Versionsarchiv `docs/08-changelog.md`.

## B-001 – Test „Bildschirmschoner“ rot (v3.314, PR 1)
- **Reproduktion:** `npm run verify` auf `main` (v3.313) → `tests/bildschirmschoner.test.js` rot, der APK-Bau auf GitHub bricht ab.
- **Ursache:** Der Test erwartete, dass `appBack()` mit der Zerstörungs-Zeile beginnt; v3.313 setzte die Snake-Zeile davor. Der Test war veraltet, nicht der Code.
- **Korrektur:** Test prüft jetzt die Reihenfolge Zerstörung → Bildschirmschoner, erlaubt Zeilen davor. Datei: `tests/bildschirmschoner.test.js`.
- **Test:** volle Suite 577/577 grün.

## B-002 – Pixel-Regen: Essen fliegt durch das Pixelmonster (v3.315)
- **Reproduktion:** Länger spielen (Tempo steigt) oder auf einem Gerät mit 30 Bildern/s. Teile mit `vy·dt` > 14 Pixel springen in einem Bild über die Fangzone (y 78–92).
- **Ursache:** Die Kollision prüfte nur die Position nach dem Schritt (`o.y > 78 && o.y < 92`), nicht den zurückgelegten Weg. Zusätzlich wuchs das Tempo ohne Grenze (`0,55 + t/900`).
- **Korrektur:** `catchHit(y0, y1, x, px)` prüft, ob der Weg des Bildes die Zone berührt; Tempo-Deckel `CATCH_VMAX` = 3,2. Dateien: `src/js/85-spiele-regen.js` (vorher `85-view-games.js`).
- **Test:** `tests/spiele-kern.test.js` „Fangen prüft den ganzen Weg“ (Sprung 70→95 wird gefangen, daneben/darüber/darunter nicht). Grün.

## B-003 – Pixel-Regen: Schleife läuft nach Fensterwechsel weiter (v3.315)
- **Reproduktion:** `startGame('catch')` zweimal direkt hintereinander (per Code; über die normale Bedienung kaum auslösbar). Ergebnis: 20 statt 10 Energie abgezogen, zwei Schleifen schreiben in dieselbe Punkteanzeige.
- **Ursache:** Die Schleife prüfte nicht, ob ihr Canvas noch existiert; `cancelAnimationFrame` traf nur die zuletzt geplante Schleife.
- **Korrektur:** Sitzungen im Spiel-Kern (`gkNext` beendet Schleifen alter Sitzungen), Doppelstart-Sperre 450 ms. Datei: `src/js/85-spiele-kern.js`, `85-view-games.js`.
- **Test:** „Doppelter Start“ in `tests/spiele-kern.test.js` (Energie nur −10, dieselbe Sitzung, Schließen beendet die Sitzung). Grün.

## B-004 – Minispiele laufen im Hintergrund weiter (v3.315)
- **Reproduktion:** Spiel starten, App wechseln, zurückkommen → Leben verloren oder Runde vorbei.
- **Ursache:** Keine Pause-Logik; Browser drosseln `requestAnimationFrame` nur, beim Zurückkommen läuft das Spiel sofort weiter.
- **Korrektur:** Auto-Pause bei `visibilitychange` (Fenster-Spiele und Snake).
- **Test:** „Bereit-Schicht … Hintergrund pausiert“ und „Pixel-Snake: Pause im Hintergrund“. Grün.

## B-005 – Doppeltes „Rekord“ im Ergebnis-Fenster (v3.315, entstanden und behoben in derselben Version)
- **Ursache:** Die Spiele hängen „– Rekord!“ an die Ergebniszeile, der neue Kern-Block zeigt zusätzlich „NEUER REKORD!“.
- **Korrektur:** `gameResult` entfernt den alten Zusatz, wenn der Kern einen Rekord meldet. Bei der Sichtprüfung per Screenshot gefunden.

## B-007 – Arena: resize-Listener sammeln sich an (v3.321)
- **Reproduktion:** Arena öffnen → KAMPF! → nach dem Sieg „NOCHMAL“ (oder Zurück → KAMPF!) mehrmals → Arena verlassen. Pro weiterem Kampf bleibt ein `resize`-Listener hängen; bei jeder Drehung des Handys läuft `akSize` mehrfach (bei offener Arena mehrfaches Neu-Ausmessen).
- **Ursache:** `akFight` setzte `A.rs` neu, ohne den alten Listener abzumelden; `akClose` entfernte nur den letzten.
- **Korrektur:** `akFight` meldet den alten `A.rs` vor dem neuen ab. Datei: `src/js/45-arena-kampf.js`.
- **Test:** `tests/arena-kampf.test.js` „Mehrere Kämpfe … keine weiteren resize-Listener“ – ohne Korrektur rot (3 statt 1), mit Korrektur grün.

## B-008 – Kuscheln: mouseup-Listener sammeln sich an (v3.322)
- **Reproduktion:** Kuscheln mehrmals öffnen und schließen. Pro Runde bleibt ein `mouseup`-Listener an `window` hängen (mit Verweis auf Canvas und Runden-Zustand).
- **Ursache:** `cuddleRun` meldete `window.addEventListener('mouseup', up)` an, aber nie ab.
- **Korrektur:** Listener prüft `cv.isConnected` und meldet sich nach dem Schließen selbst ab. Datei: `src/js/61-training-cuddle.js`.
- **Test:** `tests/listener-lecks.test.js` – ohne Korrektur rot (3 statt 0), mit Korrektur grün.

## B-009 – K1: Unruhe und Flackern bei offenen Fenstern (v3.367, Sammelauftrag Welle 8)
- **Messung:** Playwright mit CDP-Bild-für-Bild-Aufnahme (jedes gezeichnete Bild), Zählung der Canvas-Neuzeichnungen je Fläche, Layout-Verschiebungen (`layout-shift`), laufende Animationen (`document.getAnimations()`), DOM-Neubauten (MutationObserver). Szenarien: Pixel-Reiter ohne Fenster, Einstellungen, Gerät & Design (öffnen, Kacheln, Muster, Ei/Konsole), Aussehen, Anprobe im Shop, Garten, Tagebuch, PXY-Modus, Hoch- und Querformat.
- **Fund 1 – Hinter jedem Fenster lief alles weiter:** Display ~8 Bilder/s, dazu 9–15 Dauer-Animationen (Schwach-Puls, Banner-Wackeln, 5× Aktions-Puls, Punkt-Puls, Blinken, im PXY-Modus CD-Drehen/Glitzer). Durch die Abdunklung sichtbar, zusammen mit einer stehenden Vorschau im Fenster unruhig. **Fix:** `lcdCalm()` (39-vorrang.js) – `renderLoop` zeichnet nicht, solange ein Fenster offen ist (Ausnahme `data-lcdlive`); `66-ruhe-hinter-fenstern.css` pausiert alle Animationen in `#app` und `nav` bei `body.mopen`. Nachher: 0 laufende Animationen, 0 Display-Bilder hinter Fenstern.
- **Fund 2 – Periodischer Komplett-Neubau:** `slowTick` baute etwa jede Minute die ganze Pixel-Ansicht neu, obwohl das HTML gleich war (2 Neubauten in 32 s gemessen). Dabei starteten alle Puls-/Blink-Animationen neu (sichtbares Zucken) und das Gerät wurde neu eingesetzt. **Fix:** `renderViewSoft()` (42-render-shell.js) vergleicht mit dem zuletzt gebauten HTML und baut nur bei Änderung neu. Nachher: 0 Neubauten in 32 s.
- **Fund 3 – Geräte-Vorschau als Daten-URL-Bild:** In Einstellungen und Gerät & Design wurde die Vorschau bei jeder Wahl neu als `<img src="data:…">` eingesetzt; das Bild erscheint erst nach dem Dekodieren (auf Android kurz leer). **Fix:** `devicePreview` setzt das Standbild-Canvas direkt ein. Nebenbei fehlte `logErr` im catch (ergänzt).
- **Fund 4 – Holzpferd über fremdem Fenster:** Ein Pferd vom Pixel-Reiter blieb bis zu 3 s (Takt) über einem frisch geöffneten Fenster sichtbar (z. B. Gerät & Design). **Fix:** `horseRecheck` reagiert sofort auf Fensterwechsel (MutationObserver auf `#modalRoot`).
- **Fund 5 – Vorschauen ohne Rücksicht auf Bewegung:** Aussehen- und Anprobe-Vorschau liefen auch bei „Bewegung reduzieren“ und im Hintergrund weiter. **Fix:** `previewStill()`; dann bleibt das erste Bild stehen.
- **Geprüft ohne Befund:** Öffnen der Fenster (genau ein Hochfahren, kein Doppelstart), Einstellungen-Schalter (kein Sprung der Scrollposition), Tagebuch-Vollbild, Querformat-Layouts, Shop- und Quest-Reiter (0 Neubauten in 32 s).
- **Test:** `tests/flackern-k1.test.js` (5 Tests).

## B-006 – Test-Fehlschläge während der Arbeit (dokumentiert, keine Spielfehler)
- v3.315: `tests/minispiele.test.js` „Stick Bridge … Absturz zeigt Ergebnis“ rot – das Spiel wartete jetzt im Bereit-Bildschirm. Test angepasst: tippt zuerst die Bereit-Schicht an (prüft weiter Absturz, Ergebnis, Rekord).
- v3.316: eigener Test erwartete noch „Silber ab 25“ nach der Schwellen-Änderung auf 35 → angepasst. Ein Vergleich von Objekten aus dem jsdom-Fenster schlug mit `deepEqual` fehl (anderes Realm) → Vergleich über `JSON.stringify`.
