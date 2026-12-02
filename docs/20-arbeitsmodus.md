# Arbeitsmodus: Schnell (nur einbauen) oder Voll (einbauen + testen)

> **Für jede KI verbindlich, bevor die erste Änderung gemacht wird.** Diese Datei regelt, *wie viel Aufwand* eine KI pro Auftrag treiben darf.
> Sie ergänzt `docs/01-regeln.md` (Abschnitt 0 und 6): Dort steht, *was* getestet werden muss – hier steht, *wann* überhaupt getestet wird.

---

## 1. Warum es zwei Modi gibt

Tests, Builds, Lint und Vorschau-Bilder fressen in einer KI-Sitzung viel Zeit und Volumen (die volle Suite braucht mehr als 5 Minuten, `npm install` und ein Build mit rund 10 MB kommen dazu). Wer nur Code bearbeiten lassen will, soll damit nicht aufgehalten werden.
Der Projektinhaber testet und baut bei Bedarf **selbst, gesammelt**, nachdem mehrere Änderungen eingebaut sind.

## 2. Die Modus-Frage (immer zu Beginn)

**Vor der ersten Änderung einer Sitzung stellt die KI genau eine kurze Frage**, z. B.:

> „Nur die Änderung einbauen (Schnellmodus) oder auch testen (Vollmodus)?“

Regeln dazu:

- **Eine Frage pro Sitzung**, nicht pro Auftrag. Die Antwort gilt bis zum Ende der Sitzung oder bis der Inhaber den Modus wechselt („jetzt testen“, „mit Tests“, „wieder ohne Tests“).
- Steht die Antwort schon im ersten Auftrag („ohne Tests“, „bau nur ein“, „ich teste selbst“), **nicht nochmal fragen** – das gilt als Antwort.
- Kommt keine Antwort oder ist sie unklar, gilt der **Schnellmodus**, und die KI sagt das in einem Satz dazu.
- Die Frage ist kurz: eine Zeile, zwei Antworten, kein Vortrag. Gibt es ein Auswahl-Werkzeug (Tipp-Buttons), das dafür nehmen.

## 3. Schnellmodus – „nur einbauen“

**Ziel:** Reine Code- und Dokubearbeitung, so wenig Nebenaufwand wie möglich.

**Erlaubt**

- Gezielt lesen (`grep`, `view` mit Zeilenbereich), nicht ganze große Dateien einlesen.
- Ändern in `src/` (Regeln aus `docs/01-regeln.md` Abschnitte 1–5 und 7 gelten weiter: keine leeren `catch`, `esc()`, `defaultState()` + `MIGRATIONS` bei neuen Spielstand-Feldern usw.).
- Doku im selben Schritt pflegen (Dateikarte in `docs/03`, Changelog, `APP_VERSION` +0.01 laut `01-regeln.md` Abschnitt 6, Punkte 6 und 7). Das ist reine Textarbeit und kostet fast nichts.
  - Achtung: Weil der Lint im Schnellmodus nicht läuft, **Dateikarte von Hand prüfen** – jede neue, umbenannte oder gelöschte JS-Datei muss in `docs/03-dateien-und-bau.md`, Abschnitt 10, stehen, sonst bricht der GitHub-Bau ab.
- **Alte Texte/Zähler in den Tests mitziehen, ohne die Tests auszuführen:** `grep -rn "alter Satz" tests/` (bzw. betroffene Zähler, `existsSync(...)` für gelöschte Dateien) und die Testdatei per Textänderung anpassen. Das ist billig und verhindert die häufigste Ursache für rote Bauläufe.
- Optional, höchstens **ein** Befehl: `node --check datei.js` für die geänderten JS-Dateien (Syntaxfehler früh finden, kostet Sekunden).

**Nicht tun**

- Kein `npm install`, kein `node scripts/build.js`, kein `npm run lint`, kein `node --test`, kein `npm run verify`.
- Keine Vorschau-Bilder, keine Screenshots, kein Browser/Chromium, keine Simulationsskripte.
- `www/index.html` nicht neu bauen und nicht von Hand ändern.
- Keine ganzen Dateien zur „Kontrolle“ zurücklesen oder im Chat ausgeben, keine langen Code-Wiederholungen in der Antwort.
- Kein Gesamt-ZIP, außer der Inhaber verlangt es ausdrücklich.

## 4. Lieferung: nach jedem Auftrag sofort senden

Sobald eine Datei oder ein Auftrag fertig ist, **schickt die KI die Dateien sofort** – nicht erst am Ende der Sitzung und nicht erst auf Nachfrage.

- **Nur geänderte oder neue Dateien**, keine unveränderten.
- **Ordnerstruktur ab Projektwurzel erhalten** (`src/js/…`, `src/css/…`, `docs/…`, `tests/…`), damit der Inhaber sie 1:1 über das Projekt kopieren kann.
- Bis zu 3 Dateien: einzeln senden. Mehr als 3: ein kleines ZIP `aenderung-vX.YY.zip` nur mit den geänderten Dateien (Pfade ab Projektwurzel) senden.
- Mehrere kleine Aufträge nacheinander: nach **jedem** Auftrag liefern, auch wenn dieselbe Datei später noch einmal geändert wird (die neueste Lieferung gewinnt).

### Kurzmeldung nach jeder Lieferung

Höchstens wenige Zeilen, in dieser Reihenfolge:

1. Was wurde geändert (ein bis zwei Sätze).
2. Welche Dateien (Name genügt, Pfade stehen im ZIP/an der Datei).
3. Neue Version (`APP_VERSION`), falls erhöht.
4. **Ehrlicher Teststatus:** im Schnellmodus immer „Tests nicht ausgeführt“ – nie „grün“ behaupten.
5. **Betroffene Tests** laut Tabelle in `docs/01-regeln.md` (Abschnitt 0), damit der Inhaber später gezielt testen kann, z. B.: „Später testen: `walk`, `habits`, `dev-content`“.

## 5. Gesammelt testen (später, durch den Inhaber)

Der Inhaber testet, wenn mehrere Änderungen eingebaut sind. Dafür gilt:

- Die Listen „Betroffene Tests“ aus den Kurzmeldungen zusammenzählen – das ist die Mindest-Testmenge.
- Vor jedem Push auf `main` und vor jedem Release: volle Suite `npm run verify` (GitHub macht das vor dem APK-Bau ohnehin und bricht bei einem roten Test ab).
- Praxis-Tipps aus Sitzungen, in denen die Suite in einer KI-Umgebung lief:
  - Die volle Suite dauert dort länger als 5 Minuten → Testdateien **einzeln** und im Hintergrund laufen lassen, Ergebnisse in eine Logdatei schreiben.
  - Hängt `node --test` nach dem Ende einer Datei, hilft `node --test --test-force-exit tests/NAME.test.js`.
  - Erst bauen (`node scripts/build.js`), dann testen – die Tests lesen `www/index.html`. Während Tests laufen, nicht neu bauen.

## 6. Vollmodus – „einbauen und testen“

Gilt nur, wenn der Inhaber ihn wählt oder ausdrücklich verlangt („jetzt testen“, „mit Tests“). Dann greift unverändert `docs/01-regeln.md`:

- nach jeder Änderung die **betroffenen** Tests (Tabelle Abschnitt 0),
- vor jeder Abgabe die **volle Suite** `npm run verify`,
- ein roter Test = nicht abgeben,
- ehrlich berichten, was gelaufen ist und was nicht.

Auch im Vollmodus gilt Abschnitt 4 dieser Datei (sofort liefern, kurze Meldung).

## 7. Kurzübersicht

| | Schnellmodus | Vollmodus |
|---|---|---|
| Code in `src/` ändern | ✅ | ✅ |
| Doku, Dateikarte, Changelog, Version | ✅ von Hand | ✅ |
| Test-Texte/Zähler mit `grep` mitändern | ✅ | ✅ |
| `node --check` auf geänderte Dateien | ✅ optional, 1 Befehl | ✅ |
| `npm install`, Build, Lint | ❌ | ✅ |
| Tests ausführen | ❌ (Inhaber später) | ✅ betroffene + vor Abgabe volle Suite |
| Vorschau-Bilder, Browser, Screenshots | ❌ | nur wenn nötig |
| Dateien nach jedem Auftrag senden | ✅ sofort, nur Geändertes | ✅ sofort |
| Teststatus in der Meldung | „Tests nicht ausgeführt“ + betroffene Tests | was gelaufen ist |
