# Pixel You – Time to Pix Your Life

Monster-Habit-Tracker im 90er-Pixelstil (Vanilla JS, verpackt mit Capacitor als Android-App).

## Spielkonzept
Du erledigst echte Gewohnheiten als **Quests** und ziehst damit dein **Pixelmonster** groß – vom Ei bis Stufe 10. Es hat Bedürfnisse (Hunger, Laune, Hygiene, Energie, Gesundheit), will gefüttert, gebadet und bespielt werden. Schlechte Gewohnheiten treten als **Gegner in der Arena** an. Dazu kommen **fünf Minispiele** mit Medaillen (Pixel-Regen, Stick Bridge, Pixel-Snake, Pixel-Schnitt, Pixel-Hopser), Ausflüge durch den Magischen Port, Shop, Deko, Tagebuch, Statistik, Finanzen und Fokus-Timer. Alles offline, Daten bleiben auf dem Gerät.
Mehr: [`docs/GAMEPLAY_SYSTEMS.md`](docs/GAMEPLAY_SYSTEMS.md).

## Schnellstart
- **Voraussetzungen:** Node.js 22, npm. Für Android zusätzlich JDK 21 und Android SDK (oder einfach den GitHub-Workflow nutzen).
- **Installation:** `npm install`
- **Starten:** `npm run build`, dann `www/index.html` im Browser öffnen (Chrome/Chromium empfohlen, Handy-Ansicht in den DevTools).
- **Testen:** `npm run verify` (Syntax, Lint, Build, alle ~590 Tests, ~2,5 Min). Einzeln: `node scripts/build.js && node --test tests/NAME.test.js`. Details: [`docs/TESTING.md`](docs/TESTING.md).
- **Android bauen:** Push auf `main` oder Workflow „APK bauen“ von Hand starten (GitHub → Actions). Lokal: `npx cap add android`, dann die Schritte aus `.github/workflows/build-apk.yml`. Release: [`docs/19-release.md`](docs/19-release.md).

## Überblicks-Dokumente
| Datei | Inhalt |
|---|---|
| [`CHANGELOG.md`](CHANGELOG.md) | Zusammenfassung der Änderungen (vollständig: `docs/08-changelog.md`) |
| [`docs/PROJECT_ARCHITECTURE.md`](docs/PROJECT_ARCHITECTURE.md) | Architektur, Module, Datenflüsse, Schnittstellen |
| [`docs/GAMEPLAY_SYSTEMS.md`](docs/GAMEPLAY_SYSTEMS.md) | alle Spielmechaniken, Minispiele, Zustände |
| [`docs/TECHNICAL_DECISIONS.md`](docs/TECHNICAL_DECISIONS.md) | wichtige Entscheidungen mit Begründung |
| [`docs/BUGFIX_HISTORY.md`](docs/BUGFIX_HISTORY.md) | gefundene Fehler, Ursachen, Korrekturen |
| [`docs/TESTING.md`](docs/TESTING.md) | Tests, Befehle, Ergebnisse |
| [`docs/IMPROVEMENTS.md`](docs/IMPROVEMENTS.md) | Schwachstellen, Vorschläge, Status |
| [`docs/DEVELOPMENT_LOG.md`](docs/DEVELOPMENT_LOG.md) | chronologisches Entwicklungsprotokoll |

## Dokumentation

> **Zuerst (KI):** Vor der ersten Änderung **einmal** fragen: „Nur einbauen (Schnellmodus) oder auch testen (Vollmodus)?“ – Details in [`docs/20-arbeitsmodus.md`](docs/20-arbeitsmodus.md). Im Schnellmodus wird nichts gebaut/getestet und jede fertige Datei sofort gesendet; getestet wird später gesammelt.
>
> **Regel für alle Mitarbeitenden (Mensch/KI) im Vollmodus:** Tests **nie weglassen.** Nach jeder Änderung die **betroffenen** Tests laufen lassen, vor **jeder Abgabe** (ZIP oder Push auf `main`) die **volle Suite** `npm run verify` – Pflicht, ohne Rückfrage. GitHub lässt vor dem APK-Bau alle Tests laufen und bricht bei einem einzigen roten Test ab. Geht `npm install` lokal nicht: Zweig pushen, Workflow dort starten, erst bei Grün nach `main`. Details: [`docs/01-regeln.md`](docs/01-regeln.md), Abschnitt 0.

Alle Projektunterlagen liegen im Ordner `docs/`:

| Dokument | Inhalt |
|---|---|
| [`docs/README.md`](docs/README.md) | Übersicht aller Dokumentationsdateien und wofür sie da sind |
| [`docs/00-kai-lesen-erst.md`](docs/00-kai-lesen-erst.md) | KI-Erstleser: 5-Minuten-Anleitung, bevor Code geändert wird |
| [`docs/01-regeln.md`](docs/01-regeln.md) | Verbindliche Arbeitsregeln (nur `src/`, keine leeren `catch`-Blöcke, `esc()`, `save()`/`saveNow()`, …) |
| [`docs/02-architektur.md`](docs/02-architektur.md) | Architektur, State `S`, Lebenszyklus, bekannte Schulden |
| [`docs/03-dateien-und-bau.md`](docs/03-dateien-und-bau.md) | Dateikarte (Abschnitt 10, vom Lint geprüft), Präfixe, Build-Befehle, CI |
| [`docs/04-spielstand.md`](docs/04-spielstand.md) | State `S`, Speicherorte, Backups, Migrationen |
| [`docs/05-dev-animationen.md`](docs/05-dev-animationen.md) | DEV-Animationen: 8-Schritte-Anleitung, Pixel-FX-Toolkit, Spuren/Prioritäten |
| [`docs/06-pixelmon-verhalten.md`](docs/06-pixelmon-verhalten.md) | Animation vs. Reaktion vs. Baustein, Katalog, LIFE_LEGACY, Neige-Regeln, Sounds |
| [`docs/07-display-effekte.md`](docs/07-display-effekte.md) | Die 16 Display-Effekte auf Pixel-FX umbauen, `pfxLayer`, `PFX_DEFS` |
| [`docs/08-changelog.md`](docs/08-changelog.md) | Changelog „Neu in vX.Y“ als Archiv |
| [`docs/09-algorithmen.md`](docs/09-algorithmen.md) | Detaillierte Algorithmen: `simulate`, XP, Münzen, Bindung, Quests, Arena, Loot, Garten, Wetter, Fokus, Tagebuch, Backup, … |
| [`docs/11-konzept-verbesserungen.md`](docs/11-konzept-verbesserungen.md) | **Konzept v3.157:** geprüfte Bewertung des Fremdkonzepts + Plan (Pixelmon-Auslöser anbinden, Display-Effekte im Spiel, Lebendigkeit-Regler, Quests runder) |
| [`docs/10-sprechblasen.md`](docs/10-sprechblasen.md) | Sprechblasen, Babysprache, Quest-Schild |
| [`docs/12-welt-ausflug.md`](docs/12-welt-ausflug.md) | Magischer Port, Leben draußen, Golf |
| [`docs/13-konzept-naechste-features.md`](docs/13-konzept-naechste-features.md) | Konzept A–E (Pixel-Update, Sounds, Polaroid, Golf, Ausflug) |
| [`docs/14-arbeitsprotokoll.md`](docs/14-arbeitsprotokoll.md) | Protokoll laufender (geplanter) Aufträge |
| [`docs/15-offene-fragen.md`](docs/15-offene-fragen.md) | Offene Fragen an Andi mit Annahmen |
| [`docs/16-register.md`](docs/16-register.md) | Wo Inhalte registriert werden + Vorrang-Regel |
| [`docs/20-arbeitsmodus.md`](docs/20-arbeitsmodus.md) | Arbeitsmodus: Schnellmodus (nur einbauen, nicht testen) vs. Vollmodus, Modus-Frage, sofortige Dateilieferung |
| [`docs/99-todo.md`](docs/99-todo.md) | Offene Aufgaben und Ideen |
| [`docs/archiv/`](docs/archiv/) | Alte README (Übergaben, „Neu in“-Abschnitte bis v3.201) |

## Struktur
```
src/            ← HIER wird entwickelt (Einstieg: src/README.md); js/ wird nach Dateinamen sortiert verklebt
scripts/        build.js (src/ → www/index.html), lint.js (Qualitäts-Check gegen lint-baseline.json)
tests/          automatische Tests (node --test; ein Teil braucht jsdom)
www/index.html  GENERIERT – nie von Hand ändern
native/         Android-Teile (MainActivity, Widget, Icons, Manifest-Patch)
assets/         App-Icon und Splash
docs/           Dokumentation (siehe Tabelle oben)
.github/workflows/build-apk.yml   Lint + alle Tests + APK
```

## Bauen und testen
- Lokal: `node scripts/build.js`, dann `www/index.html` im Browser öffnen. Prüfen: `node scripts/lint.js`, `npm run verify` (alle Tests).
- Versionsnummer: `APP_VERSION` in `src/js/01-runtime.js` (+0.01 je Änderung), Eintrag in `docs/08-changelog.md`.

## APK holen
GitHub → **Actions** → letzter grüner Lauf „APK bauen“ → unten unter **Artifacts** die APK.

