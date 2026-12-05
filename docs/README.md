# PixelYou – Dokumentation & KI-Navigation

> Pixelmonster-Habit-Tracker im 90er-Pixelstil (Vanilla JS, Capacitor-Android-App).
> Diese Datei ist der **Startpunkt** für alle, die am Projekt arbeiten – Mensch oder KI.

---

## Was ist PixelYou?

Ein Offline-Habit-Tracker mit einem Pixelmonster als Begleiter. Quests abhaken, Monster pflegen, Arena-Kämpfe, Garten, Statistik, Backup und mehr. Alles läuft im Browser bzw. als Android-App (Capacitor). Daten liegen in `localStorage` (Kern) und IndexedDB (Ereignisse/Fotos).

## Wer liest was?

| Wenn du … | Dann lies zuerst … |
|---|---|
| **eine KI**, die neu ins Projekt kommt | `docs/00-kai-lesen-erst.md` (5 Minuten) |
| **Code ändern** willst | `docs/01-regeln.md` + `docs/02-architektur.md` |
| **eine Animation, Reaktion, Szene oder Ausflug-Beschäftigung** registrieren willst | `docs/16-register.md` + `docs/05-dev-animationen.md` |
| **eine neue Datei** anlegen willst | `docs/03-dateien-und-bau.md` |
| **eine DEV-Animation** bauen willst | `docs/05-dev-animationen.md` |
| **Pixelmon-Verhalten** (Animation/Reaktion) ändern willst | `docs/06-pixelmon-verhalten.md` |
| **einen der 16 Display-Effekte** neu bauen willst | `docs/07-display-effekte.md` |
| **am Quest-Bereich** (Quests, Wiederholung, Favoriten, Projekte, Fristen) arbeiten willst | `docs/17-quests.md` |
| **am Retro-PC** (Tastatur, Klangprofile, Röhre, Disketten) arbeiten willst | `docs/18-retro-pc.md` |
| **an den Minispielen** (Regeln, Spiel-Kern, Medaillen, neues Spiel einbauen) arbeiten willst | `docs/24-minispiele.md` |
| **das langfristige Ziel** kennen willst (Story Retro-PC bis 3D, Clean-Quests, Gameboard, Ideenliste, Etappen-Status) | `docs/26-story-konzept.md` |
| **an der PXY-Konsole** (Tasten, Display, Spiele einbauen) arbeiten willst | `docs/21-pxy-konsole.md` |
| **im Play Store veröffentlichen** willst (Schlüssel, Release-Bau, Data Safety, Prüfliste) | `docs/19-release.md` |
| **den Spielstand `S`** verstehen willst | `docs/04-spielstand.md` |
| **die Formeln hinter XP, Quests, Arena & Co.** verstehen willst | `docs/09-algorithmen.md` |
| **bauen, testen, releasen** willst | `docs/03-dateien-und-bau.md` |
| **nur Code einbauen lassen, ohne zu testen** (oder Test-Modus wählen) willst | `docs/20-arbeitsmodus.md` |
| **historische Versionshinweise** suchst | `docs/08-changelog.md` |
| **die geplanten nächsten Features** (Pixel-Update, Sounds, Polaroid, Golf) suchst | `docs/13-konzept-naechste-features.md` |
| **offene Aufgaben, Schwachstellen, ToDos** suchst | `docs/99-todo.md`, `docs/IMPROVEMENTS.md` |
| **einen schnellen Gesamtüberblick** (Architektur, Spielsysteme, Entscheidungen, Fehler, Tests, Protokoll) suchst | `docs/PROJECT_ARCHITECTURE.md`, `docs/GAMEPLAY_SYSTEMS.md`, `docs/TECHNICAL_DECISIONS.md`, `docs/BUGFIX_HISTORY.md`, `docs/TESTING.md`, `docs/DEVELOPMENT_LOG.md` |

## Lese-Reihenfolge für KI

1. `docs/00-kai-lesen-erst.md` — 5-Minuten-Start; danach die **Modus-Frage** (`docs/20-arbeitsmodus.md`)
2. `docs/01-regeln.md` — verbindliche Arbeitsregeln
3. `docs/02-architektur.md` + `docs/03-dateien-und-bau.md` — Architektur, Dateikarte (vom Lint geprüft)
4. `src/README.md` — Quellcode-Regeln, Dateipräfixe
5. `docs/16-register.md` — wo Inhalte registriert werden, Vorrang-Regel
6. Themen-Doku bei Bedarf

> Hinweis: Eine `CLAUDE.md`, `AGENTS.md` oder `ARCHITECTURE.md` im Hauptordner gibt es nicht (alte Verweise in v3.188 entfernt).

---

## Was ist wo? (Datei-Übersicht)

```
PixelYou/
├── README.md              # Projekt-Portal (kurze Navigation)
├── src/README.md          # Quellcode-Regeln, Dateipräfixe, Build-Regeln
├── docs/                  # Themen-Dokumentation (diese Sammlung)
│   ├── README.md               # Dieser Index
│   ├── 00-kai-lesen-erst.md    # 5-Minuten-Start für neue KI
│   ├── 01-regeln.md            # Verbindliche Arbeitsregeln (ausführlich)
│   ├── 02-architektur.md       # Architektur kompakt (Denkmodell, Spielstand, Ablauf, Schulden)
│   ├── 03-dateien-und-bau.md   # Dateikarte (Abschnitt 10), Präfixe, Build, Lint, Test, APK
│   ├── 04-spielstand.md        # Spielstand S, Migrationen, Speicher, Backups
│   ├── 05-dev-animationen.md   # Neue Animation/Reaktion: Vorlage + Checkliste „in 10 Minuten“
│   ├── 06-pixelmon-verhalten.md # Animation vs Reaktion vs Baustein, Katalog, Tests
│   ├── 07-display-effekte.md   # Display-Effekte (Pixel-FX)
│   ├── 08-changelog.md         # Changelog „Neu in vX.Y“
│   ├── 09-algorithmen.md       # Algorithmen: XP, Münzen, Quests, Arena, Beute
│   ├── 10-sprechblasen.md      # Sprechblasen, Babysprache, Quest-Schild
│   ├── 11-konzept-verbesserungen.md # Älteres Verbesserungskonzept
│   ├── 12-welt-ausflug.md      # Magischer Port / Leben draußen / Golf
│   ├── 13-konzept-naechste-features.md # Konzept A–E (Pixel-Update, Sounds, Polaroid …)
│   ├── 14-arbeitsprotokoll.md  # Protokoll laufender (geplanter) Aufträge
│   ├── 15-offene-fragen.md     # Fragen an Andi aus unbeaufsichtigten Läufen
│   ├── 16-register.md          # Register-Stellen + Vorrang-Regel „wer darf wann laufen“
│   ├── 20-arbeitsmodus.md      # Schnellmodus (nur einbauen) vs. Vollmodus (+ testen), Modus-Frage, Dateilieferung
│   ├── 21-pxy-konsole.md       # PXY-Konsole: Gehäuse, Display 480×272, Tastenbelegung, Spiele einbauen
│   └── 99-todo.md              # Offene Aufgaben, bekannte Schwachstellen, Ideen
├── src/                   # Quellcode (HIER wird entwickelt)
│   ├── js/                # gut 80 Module, nach Dateinamen sortiert in ein Skript gebaut
│   ├── css/               # Stylesheets
│   └── fonts/             # Pixel-Schriften
├── scripts/               # build.js, lint.js, pixel-fx-preview.js
├── tests/                 # Automatische Tests (node --test, teils jsdom)
├── www/                   # Generierte Ausgabe (index.html – nie von Hand ändern)
├── native/                # Android-Teile (Capacitor, Java, Widget, Icons)
├── assets/                # App-Icons, Splash-Screens
├── keystore/              # Debug-Keystore (nur privates Sideloading)
└── .github/workflows/     # build-apk.yml (baut Web-App + APK)
```

---

## Wartungsregel (wichtig)

Die Dokumentation ist nur nützlich, wenn sie stimmt. **Im selben Commit wie eine Code-Änderung:**

- Neue/umbenannte/gelöschte Datei in `src/js/` → Dateikarte in `docs/03-dateien-und-bau.md` (Abschnitt 10) aktualisieren – der Lint prüft das.
- Neuer `localStorage`-Schlüssel, neues Zustand-/Render-/Hook-Muster → `docs/04-spielstand.md` und `docs/02-architektur.md` aktualisieren.
- Neue DEV-Animation oder neuer Display-Effekt → `docs/05-dev-animationen.md` oder `docs/07-display-effekte.md` aktualisieren.
- Neue ToDo, bekannte Schwachstelle oder offene Aufgabe → `docs/99-todo.md` eintragen.
- Versionsnummer erhöht → Eintrag in `docs/08-changelog.md` („Neu in vX.Y“).
- Neue Funktion → prüfen, ob sie zum Story-Konzept passt, und `docs/26-story-konzept.md` (Status, Offene Punkte) mitpflegen.

Behauptungen in der Doku nie aus dem Gedächtnis ändern — immer im Code nachprüfen.

## Archiv
`docs/archiv/readme-bis-v3.201.md` – die frühere lange README (Übergaben, „Neu in“-Abschnitte bis v3.201, alte Arbeitsanleitungen). Nur zum Nachschlagen; gültig ist, was in `docs/` steht.
