# KI-Erstleser: Die ersten 5 Minuten bei PixelYou

> **Allererster Schritt, noch vor jeder Änderung:** Frage den Inhaber **einmal pro Sitzung**: „Nur einbauen (Schnellmodus) oder auch testen (Vollmodus)?“ – Regeln und Lieferung der Dateien in [`docs/20-arbeitsmodus.md`](20-arbeitsmodus.md). Im Schnellmodus wird **nichts** gebaut, gelintet oder getestet; jede fertige Datei/jeder Auftrag wird sofort gesendet.
>
> Lies diese Datei, bevor du Code änderst. Sie lots dich durch die Projektstruktur und sagt dir, welche Datei für welchen Zweck da ist.

---

## 1. Das Projekt in einem Satz

PixelYou ist ein **Vanilla-JS-Habit-Tracker ohne Framework, ohne Bundler, ohne `import`/`export`**. Alle `src/js/*.js`-Dateien werden nach Dateinamen sortiert zu **einem** globalen Skript verklebt (`www/index.html`). Es gibt einen globalen Zustand `S` und ~650 globale Funktionen.

## 2. Die Lese-Reihenfolge

> Es gibt **keine** `CLAUDE.md`, `AGENTS.md` oder `ARCHITECTURE.md` im Hauptordner (alte Verweise wurden in v3.188 entfernt). Alles Verbindliche steht in `docs/`.

1. Diese Datei (5 Minuten). Danach **Modus-Frage** stellen (`docs/20-arbeitsmodus.md`).
2. `docs/01-regeln.md` — verbindliche Regeln (Checkliste vor jedem Commit). **Fenster gebaut oder geändert?** Dann zuerst Abschnitt 11 „Fenster dürfen nicht springen“.
   **Immer:** `docs/28-benutzerfreundlichkeit.md` – Andis Standard für Bedienung, Bewegung, Geräte, Optik und Texte (gilt auch, wenn der Auftrag es nicht erwähnt).
3. `docs/02-architektur.md` — Denkmodell, Spielstand `S`, Ablauf, bekannte Schulden.
4. `docs/03-dateien-und-bau.md` — Dateikarte (Abschnitt 10, vom Lint geprüft), Build, Tests.
5. `src/README.md` — Quellcode-Regeln, Dateipräfixe.
6. `docs/16-register.md` — **wo** Animationen, Reaktionen, Szenen, Ausflug-Beschäftigungen und Abläufe registriert werden.
7. Themen-Doku bei Bedarf (`docs/04`–`13`), offene Aufgaben in `docs/99-todo.md`.
8. Laufende Aufträge: `docs/14-arbeitsprotokoll.md`, Fragen an Andi: `docs/15-offene-fragen.md`.

## 3. Was du tun darfst / was nicht (Kurzfassung von `docs/01-regeln.md`)

| ✅ Darfst du | ❌ Solltest du nicht |
|---|---|
| Nur in `src/` arbeiten | `www/index.html` von Hand ändern (ist generiert) |
| Neue Datei als `src/js/NN-name.js` anlegen | Neue Patch-Dateien (`7x`) erstellen |
| `hooks.before/after('boot', fn)` für Start-Erweiterungen nutzen | Funktionen neu definieren oder mit `window.x = function` umwickeln |
| `logErr('ort', e)` in `catch`-Blöcken nutzen | Leere `catch`-Blöcke hinterlassen |
| `defaultState()` + `MIGRATIONS` + `SCHEMA_V` für neue Spielstand-Felder | `localStorage` des Spielstands direkt beschreiben |
| Nutzertexte in HTML mit `esc()` setzen | Emojis/roh HTML ohne Escaping einbauen |
| Im **Vollmodus** vor dem Abgeben Build + Lint + **volle Testsuite** (`npm run verify`) laufen lassen – Pflicht, ohne Rückfrage (im Schnellmodus entfällt das, siehe `docs/20-arbeitsmodus.md`) | **Tests weglassen** – sonst bricht der APK-Bau auf GitHub ab (`docs/01-regeln.md`, Abschnitt 0) |

## 4. Die wichtigsten Dateien auf einen Blick

| Aufgabe | Datei |
|---|---|
| Spielstand `S`, `defaultState`, Migrationen | `src/js/30-state.js` |
| LCD-Render, `render()`, Monster zeichnen | `src/js/34-lcd.js` |
| Hauptansichten (`viewPet`, `viewQuests`, …) | `src/js/43–45-view-*.js`, `80–86-view-*.js` |
| DEV-Katalog (stabile IDs, `kind`, `runner`) | `src/js/98-dev-pixel-content.js` |
| Pixel-FX-Toolkit + Laufzeit | `src/js/99-dev-pixel-fx.js` |
| DEV-Testpult (Menü, Start, Stopp) | `src/js/95-dev-pixel-menu.js` |
| Pixelmon-Leben (Verhaltens-Controller) | `src/js/99-pixel-life.js` |
| Build (aus `src/` → `www/index.html`) | `scripts/build.js` |
| Lint (Doppelte Funktionen, leere `catch`) | `scripts/lint.js` |
| Tests | `tests/*.test.js` |

## 5. Wenn du etwas baust

1. Lies `docs/01-regeln.md` und `docs/02-architektur.md`.
2. Prüfe die **lebende** Definition einer Funktion: `grep -n "^function NAME" src/js/*.js | tail -1` — dort steht die aktuelle Fassung.
3. Arbeite nur in `src/`.
4. **Vollmodus:** Nach jeder Änderung die betroffenen Tests laufen lassen (Tabelle in `docs/01-regeln.md`, Abschnitt 0). **Vor jeder Abgabe (ZIP/Push) die volle Suite `npm run verify` – Pflicht, nicht weglassen.** Ohne Netz für `npm install`: Zweig pushen und den GitHub-Lauf abwarten.
5. Dokumentation im selben Commit aktualisieren (siehe `docs/README.md`, Wartungsregel).

## 6. Wo finde ich Hilfe?

- `docs/01-regeln.md` — Verbindliche Arbeitsregeln
- `docs/03-dateien-und-bau.md` — Dateien, Präfixe, Build, Test
- `docs/05-dev-animationen.md` — Neue DEV-Animationen entwickeln
- `docs/06-pixelmon-verhalten.md` — Animation vs Reaktion vs Baustein
- `docs/07-display-effekte.md` — Die 16 Display-Effekte neu bauen
- `docs/02-architektur.md` + `docs/03-dateien-und-bau.md` — Architektur und Dateikarte
- `docs/16-register.md` — Register-Stellen für Pixelmon-Inhalte und die Vorrang-Regel
- `docs/17-quests.md` — der Quest-Bereich komplett: Datenmodell, Planung, Abhaken, Ansicht, Fenster, Erweitern
- `docs/18-retro-pc.md` — Retro-PC: Klangprofile, Röhre, Kugelmaus, Disketten, offene Etappen
- `docs/24-minispiele.md` — Minispiele: Regeln, Spiel-Kern (`gkNext`, Bereit/Pause), Medaillen, neues Spiel einbauen
- `docs/26-story-konzept.md` — **Langfristiges Ziel:** Story „Retro-PC bis 3D“, Clean-Quests, Gameboard, Ideenliste, Etappen-Status. Neue Funktionen daran prüfen.
- `docs/27-abschluss-audit.md` — Abschluss-Audit der Story (XP-/Münzquellen, Kurve gegen die Update-Stufen, Zusammenspiel, Vorschläge). Rechnung: `tests/audit-kurve.test.js`.
- `docs/21-pxy-konsole.md` — PXY-Konsole: Tastenbelegung, Display-Raster 480×272, Spiele-Schnittstelle (`pxyRegisterGame`)
- `docs/20-arbeitsmodus.md` — Schnellmodus (nur einbauen) vs. Vollmodus (einbauen + testen), Modus-Frage, sofortige Lieferung der Dateien
- `docs/19-release.md` — Play-Store-Release: Upload-Schlüssel, Release-Workflow, Datenschutz-/Data-Safety-Angaben, Prüfliste, Rückweg
