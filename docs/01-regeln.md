# Verbindliche Arbeitsregeln für PixelYou

> Diese Regeln gelten für alle, die am Code arbeiten – Mensch oder KI. Sie sind die Checkliste, bevor etwas als „fertig“ gilt.

---

## 0. Tests: Pflicht vor jeder Abgabe – nicht weglassen (verbindlich, geändert in v3.160)

> **Zuerst der Arbeitsmodus (`docs/20-arbeitsmodus.md`):** Vor der ersten Änderung einer Sitzung fragt die KI **einmal**: „Nur einbauen (Schnellmodus) oder auch testen (Vollmodus)?“
> - **Schnellmodus** (Standard, wenn keine Antwort kommt): nur Code/Doku in `src/` und `docs/` ändern, **nichts** bauen, linten oder testen. Geänderte Dateien sofort senden, in der Meldung „Tests nicht ausgeführt“ + die betroffenen Tests (Tabelle unten) nennen. Der Inhaber testet später gesammelt.
> - **Vollmodus:** alles in diesem Abschnitt gilt unverändert.
>
> Die Aussagen „ohne Rückfrage“ und „vor jeder Abgabe Pflicht“ unten gelten **im Vollmodus**. Auch im Schnellmodus bleibt Pflicht: Test-Texte/Zähler per `grep` mitändern und die Dateikarte von Hand pflegen. Vor Push auf `main` und vor Release läuft immer die volle Suite (durch den Inhaber oder GitHub).

> **Warum so streng?** GitHub lässt vor dem APK-Bau **alle** Tests laufen und bricht bei **einem einzigen** roten Test ab.
> Früher stand hier „Tests nur nach Rückfrage“ – Folge: Tests wurden ausgelassen und der Bau auf GitHub ist mehrfach rot geworden
> (z. B. v3.159: geänderte Texte, aber die Tests erwarteten noch den alten Satz). Deshalb gilt jetzt:

- **Nach jeder Änderung – die betroffenen Tests, ohne Rückfrage:** Welche das sind, steht in der Tabelle unten. Starten mit
  `node scripts/build.js && node --test tests/look.test.js tests/upgrades.test.js` (erst bauen, die Tests prüfen `www/index.html`).
- **Vor JEDER Abgabe – die volle Suite, ohne Rückfrage, nicht verhandelbar:** vor jedem ZIP an den Nutzer, vor jedem Push/Upload auf `main`.
  Befehl: `npm install` (einmalig) und dann `npm run verify` (Syntax + Lint + alle Tests). **Ist auch nur ein Test rot → nicht abgeben, nicht pushen**, erst reparieren.
- **Wenn die Tests hier nicht laufen können** (z. B. kein Netz für `npm install` → kein `jsdom`): nicht einfach weglassen. Stattdessen
  1. die Tests ohne `jsdom` trotzdem laufen lassen (`node --test tests/dev-content.test.js tests/dev-display.test.js tests/pixel-life.test.js`),
  2. auf einen eigenen Zweig pushen und den Workflow dort von Hand starten (`gh workflow run build-apk.yml --ref ZWEIG`) – GitHub führt dann alle Tests aus; erst wenn der Lauf grün ist, nach `main` übernehmen,
  3. geht auch das nicht: dem Nutzer **deutlich** sagen „Volle Suite NICHT gelaufen – der GitHub-Bau kann rot werden“, nie stillschweigend abgeben.
- **Texte, Zähler, Listen ändern = Tests mitändern:** Wer Sätze, Katalog-Einträge, Dateien oder Items hinzufügt, ändert oder entfernt, sucht in `tests/`
  nach der alten Zeichenkette bzw. Anzahl (z. B. `grep -rn "alter Satz" tests/`, `fxItems.length` in `pixel-fx.test.js`, `existsSync(...)` für gelöschte Dateien) und passt den Test im selben Schritt an.
- **Ohne Rückfrage erlaubt (wie bisher):** `node scripts/build.js` bzw. `--check`, `npm run lint`, Vorschau-Bilder (`scripts/pixel-fx-preview.js`).
- **Neue Tests schreiben** bei Verhaltensänderungen bleibt erwünscht.
- **Ehrlich berichten:** Im Abschlussbericht sagen, welche Tests gelaufen sind (lokal oder auf GitHub) und welche nicht. Nicht gelaufen = „Tests nicht ausgeführt“, nie „grün“ behaupten.

### Welche Tests sind betroffen?

| Wenn du das änderst … | … betroffen sind |
|---|---|
| Spielstand, `defaultState`, Migrationen, Speichern/Laden (`30-state.js`, `36-idb-store.js`) | `state`, `idb`, `backup` |
| Backup, Export/Import (`54-backup-widget.js`) | `backup`, `idb` |
| Zeitablauf, Bedürfnisse, XP, Stufen (`33-simulation-xp.js`) | `core-simulation`, `rules`, `simulation-vm` (ohne jsdom) |
| Verschlüsselung, Backup-Passwort (`37-krypto.js`, `54-backup-krypto.js`) | `krypto` (ohne jsdom), `backup` |
| Kontraste, Tippflächen, Beschriftungen, Zurück-Taste, Akku im Hintergrund (`72-kontrast.css`, `40`, `62`, `74`, `90`) | `bedienung` (ohne jsdom) |
| Münz-Deckel, Abhak-Vorschau, Sparziel/Freundschaft (`33`, `41`, `83`, `85`) | `rules` |
| Release-Schalter, Fehlerprotokoll, Import-Härtung, Manifest, Datenschutzerklärung (`00`, `01`, `30`, `scripts/build.js`, `native/`, `src/privacypolicy.html`) | `haertung`, `dev-umgebung` (ohne jsdom), `state`, `runtime` |
| Münzen, Belohnungen, Regeln (`41-game-logic.js`) | `rules`, `afterchange` |
| Quests, Serien, Abhaken, Zeitpläne (`44-view-quests.js`, `50-…`, `76-deadlines.js`, `77-repeat-skip.js`) | `habits`, `schedule`, `afterchange`, `starterquests`, `questfollow`, `questsign` |
| Mini-Aufgaben | `mini` |
| Gegner, Arena (`45-view-arena.js`) | `foe` |
| Eigene Kategorien | `customcats` |
| Statistik, Überblick (`83-views-…`) | `stats` |
| Items, Shop, Sprites (`12-`, `14-data-items…`, `80-view-shop.js`) | `items`, `upgrades` |
| Start-Einführung, automatische Fenster (`40-ui-helpers.js`: `popupLater`, `86-lifecycle-onboarding.js`, `44-…: starterQuests`) | `popup-flow`, `starterquests`, `notification` |
| Rucksack, Fenster-Rückkehr (`81-view-more.js`: `invModal`, `40-ui-helpers.js`: `modalAfterUse`) | `bag-back`, `items` |
| Spielzeug antippen (`79-toy-tap.js`, `toyTapHit`/`drawToys` in `74-…`) | `toy-tap`, `items` |
| Aussehen-Fenster, Hintergründe, Deko, Upgrades (`82-look-editor.js`, `25-/26-bg-pixelart.js`, `46-pet-extras-deco.js`) | `look`, `upgrades`, `state` (Gratis-Besitz) |
| Pixel-FX, Reaktionen, Alltagsszenen (`99-dev-pixel-*.js`) | `pixel-fx`, `dev-everyday`, `dev-content` |
| Display-Effekte (`99-dev-pixel-vfx.js`, `99-dev-pixel-xfx-*.js`, `94-dev-crazy-events.js`) | `dev-display`, `pixel-fx`, `dev-content` |
| DEV-Katalog, DEV-Menü (`98-dev-pixel-content.js`, `95-dev-pixel-menu.js`) | `dev-content`, `pixel-fx`, `pixel-life` |
| Pixelmon-Leben, Sounds je Verhalten (`99-pixel-life.js`) | `pixel-life` |
| Pixel-Update (`66-pixel-update.js`, `fwOnEvent` in `track()`, Migration v2 in `30-state.js`) | `pixel-update` (ohne jsdom), `state` |
| Polaroid (`99-polaroid.js`, `56-polaroid-data.js`, `57-polaroid.css`) | `polaroid` (ohne jsdom), `walk` |
| Töne, Lautstärke-Stufen, Ruhezone (`31-audio.js`, `PS`/`psnd` in `64-…`, Einstellung in `84-…`) | `sound` (ohne jsdom), `toy-tap`, `pixel-life` |
| Magischer Port / Leben draußen, Golf, DEV-Reiter „Draußen“ (`65-welt-ausflug.js`, `walkCheer` in `grantHabit`, `95-dev-pixel-menu.js`) | `walk` (ohne jsdom), `walk-blase` (ohne jsdom), `habits`, `dev-content` |
| Start, Hooks, Laufzeit (`01-runtime.js`, `90-loop-boot.js`) | `runtime`, `state` |
| Benachrichtigungen, Android-Teile (`native/`, `capacitor.config.json`, Workflow) | `notification` |
| Standort, Berechtigungen, Wetter-Ort (`64-help-permissions-sounds.js`: `geoGet`, `63-…`: Wetter) | `geo` |
| Kopfleiste (Online-Punkt, Münzen, `42-render-shell.js`) | `toptip` |
| Sticker, Bekleben (`71-patches-v2.80.js`, `75-…` eigene Sticker) | `stickers`, `items` |
| Sprechen, Babysprache (`62-speech-daily-scenes.js`: `petSay`/`petVoice`, `99-pixel-lifesoon.js`) | `lifesoon`, `dev-display`, `texte` (ohne jsdom) |
| Vorrang-Regel „wer darf wann laufen“ (`39-vorrang.js`, Aufrufe in `99-pixel-life*.js`, `99-polaroid.js`, `popupTick`, `fwFxStart`) | `vorrang` (ohne jsdom), `lifefx`, `lifesoon`, `popup-flow`, `pixel-life` |
| Unklar / quer durch viele Dateien | volle Suite (`npm run verify`) |

---

## 1. Arbeiten nur in `src/`

- `www/index.html` ist **generiert** (`node scripts/build.js`) und wird niemals von Hand geändert.
- Alle Quelldateien liegen in `src/js/`, `src/css/`, `src/fonts/`.

## 2. Ein einziges globales Skript

- Alle `src/js/*.js` werden nach Dateinamen sortiert hintereinandergeklebt.
- Es gibt einen **globalen Scope** mit ~650 Funktionen und einem globalen Zustand `S`.
- Bei doppelt definierten Funktionsnamen gewinnt die **letzte Definition**.
- Die lebende Definition finden: `grep -n "^function NAME" src/js/*.js | tail -1` — genau dort ändern.
- Keine neuen `window.x = function`-Wrapper. Für den Start: `hooks.before('boot', fn)` / `hooks.after('boot', fn)`.

## 3. Fehlerbehandlung

- **Keine leeren `catch`-Blöcke.** Immer: `catch (e) { logErr('kurzer-ort', e); }`.
- Fehler landen im Fehlerprotokoll (`pixelyou_errlog`, Ring-Puffer, 60 Einträge).

## 4. Spielstand ist heilig

- Neues Feld im Spielstand → in `defaultState()` (`src/js/30-state.js`) mit Standardwert.
- Alte Spielstände müssen umgebaut werden → Eintrag in `MIGRATIONS` + `SCHEMA_V` erhöhen.
- Nie `localStorage` des Spielstands direkt beschreiben. Immer `save()` oder `saveNow()` nutzen.
- Nutzertexte in HTML immer mit `esc()` einsetzen.

## 5. Neue Dateien

- Neue Funktion → passendes Fachmodul oder **neue Datei** `src/js/NN-name.js` (Nummer = Ladereihenfolge).
- **Keine neuen Patch-Dateien (`7x`).** Bestehende Patch-Dateien nur bei Absicht anfassen.
- Keine Abhängigkeiten oder Bundler einführen, ohne `scripts/build.js` und den Workflow mitzuziehen.

## 6. Vor dem Abgeben (verbindlich)

> Die Punkte 1–4 (Build, Lint, Tests) gelten im **Vollmodus**. Im **Schnellmodus** (`docs/20-arbeitsmodus.md`) entfallen sie; es bleiben die Punkte 5–8, Doku und Dateikarte von Hand pflegen, und die geänderten Dateien werden sofort gesendet.

1. `node scripts/build.js --check` und `npm run lint` (immer, ohne Rückfrage).
2. Betroffene Tests laufen lassen (Abschnitt 0, ohne Rückfrage).
3. **Vor jeder Abgabe (ZIP oder Push auf `main`): volle Suite `npm run verify` – Pflicht.** Geht das lokal nicht: Zweig pushen und GitHub-Lauf abwarten (Abschnitt 0).
4. Ein roter Test = nicht abgeben, nicht pushen.
5. Bei Verhaltensänderungen: Test in `tests/` ergänzen (`tests/helpers/app.js`: `bootApp`, `legacyLocal()`).
6. Versionsnummer erhöhen: `APP_VERSION` in `src/js/01-runtime.js` (der APK-Bau liest sie von dort).
7. Kurzen Eintrag unter „Neu in vX.Y“ im Changelog (`docs/08-changelog.md`) ergänzen.
8. Bei DEV-Animationen zusätzlich: LCD-/Scroll-Verhalten, dynamische Monsterposition, Pixelstil, Exklusivität, vollständiges Cleanup prüfen. Scrollen niemals sperren. Vollbild-Leinwände als `position:fixed; inset:0; width:100%; height:100%` anlegen (nicht `100vw/100vh`) und die Größe jeden Frame mit `innerWidth/innerHeight` abgleichen (`docs/02-architektur.md`).
9. **Benutzerfreundlichkeit:** jede Änderung gegen `docs/28-benutzerfreundlichkeit.md` prüfen (44-px-Tippflächen, reduzierte Bewegung, Ei/Konsole/PXY, Querformat, PXY-Look, keine Emojis in der Pixelwelt).
10. **Bei neuen oder geänderten Fenstern:** Abschnitt 11 „Fenster dürfen nicht springen“ durchgehen (Antippen, Reiter wechseln, Bereich auf-/zuklappen, Neu-Aufbau, Hoch- und Querformat).

## 7. Pixelmon-Animationen und -Reaktionen

Vor einer neuen Verhaltensfunktion festlegen, ob es eine **geplante Animation**, eine **kontextbezogene Reaktion** oder ein **wiederverwendbarer Bewegungsbaustein** ist.

- Menü-Kategorie und Auslöser dürfen nicht fest in die Bewegungslogik eingebaut werden.
- Stabile IDs und veränderbare Typ-Metadaten (`kind`: `animation` / `reaction`) vorsehen, damit Inhalte später ohne Code-Duplikate umklassifiziert werden können.
- DEV-Manuellstart und automatische Spielauslösung strikt trennen.
- DEV-Tests für Animationen und Reaktionen getrennt aufführen.

## 8. Dokumentation pflegen (nicht optional)

Im **selben Commit** wie die Code-Änderung:

- Datei in `src/js/` hinzugefügt/umbenannt/gelöscht → Dateikarte in `docs/03-dateien-und-bau.md` (Abschnitt 10) aktualisieren. `npm run lint` bricht sonst ab.
- Neuer `localStorage`-Schlüssel, neues Zustand-/Render-/Hook-Muster → `docs/04-spielstand.md` und `docs/02-architektur.md` aktualisieren.
- Schuld abgebaut oder neu geschaffen → Abschnitt „Bekannte Schulden“ in `docs/02-architektur.md` aktualisieren, `node scripts/lint.js --update` laufen lassen (Baseline kleiner, nie größer).
- Behauptungen in der Doku nie aus dem Gedächtnis ändern — im Code nachprüfen.
- **Neue Funktionen prüfen, ob sie zum Story-Konzept passen, und das Konzept bei Änderungen mitpflegen** (`docs/26-story-konzept.md`: Status-Tabelle, Offene Punkte, Ideenliste).

## 9. Einheitliche Begriffe (Glossar)

Vor dem Schreiben neuer UI-Texte oder Kommentare prüfen, welcher Begriff passt:

| Bereich | Begriff (UI) | Begriff (intern im Code) | Anmerkung |
|---------|-------------|--------------------------|-----------|
| Wesen | Pixelmonster | `pet`, `S.pet` | Nie `Tamagotchi`, nie bloß „Monster“ im UI |
| Visuelles Spektakel | Animation | `kind: 'animation'`, `runner: 'pfx'` | 5–15 s, DEV-Menü oder `user_request` |
| Kurze Antwort auf Ereignis | Reaktion | `kind: 'reaktion'`, `runner: 'pfx'` | 0.8–2.2 s, auf Spielereignis |
| Alltagsszene | Alltagsszene | `kind: 'animation'`, `group: 'alltag'` | 8–12 s, Tageszeit/Wetter/Bedürfnis |
| Bedürfnis | Hunger/Laune/Hygiene/Energie/Krank/Häufchen | `hunger`, `fun`, `hygiene`, `energy`, `sick`, `poop` | `st` = Bedürfnis-Zustand (intern) |
| Fortschritt | Stufe | `stage`, `S.pet.stage` | Nie `level` im UI |
| Gegner | Gegner | `foes`, `S.foes` | `addict` = Sucht-Monster, sonst Gewohnheits-Boss |
| Gewohnheit → Quest | Quest | `habits`, `grantHabit()`, `ungrantHabit()` | `habits` ist der technische Name, „Quest“ das UI-Wort |
| Anzeige | Display | `LCD` (technisch, 80×64 Raster) | Nie „Bildschirm“ für das LCD |
| Geräte-Hülle | Gehäuse | `Gehäuse`, `Device` | `Bezel` = Rahmen um das Display |

**Regel:** Funktionennamen (`grantHabit`, `damageFoe`, `petSay` …) und Test-Namen werden nicht umbenannt – sie sind öffentliche API. Nur UI-Texte, Kommentare und Dokumentation werden vereinheitlicht.

## 11. Fenster dürfen nicht springen (verbindlich, Andi 06.12.2026)

Andi sieht immer wieder, dass sich ein Fenster beim Bedienen in der Größe ändert oder springt. Das passiert fast jedes Mal neu, wenn ein Fenster dazukommt oder umgebaut wird. Deshalb gilt diese Regel bei **jedem** neuen oder geänderten Fenster.

**Warum es so leicht passiert:** Ein Fenster (`.sheet`, `20-readable-layout.css`) hat keine feste Höhe. Es ist so hoch wie sein Inhalt (höchstens 90 % des Bildschirms) und steht unten am Bildschirmrand. Wird der Inhalt höher oder niedriger, wandert die **Oberkante** mit – für Andi „springt“ das Fenster.

**Typische Ursachen (alle schon vorgekommen):**
1. **Inhalt neu aufbauen statt umschalten:** Fenster bei jedem Tipp mit `openModal`/`innerHTML` komplett neu zeichnen. Besser: nur die Markierung umsetzen (`classList.toggle('on')`), wie in Gerät & Design (v3.348, `dsFold`).
2. **Reiter/Unterseiten mit unterschiedlicher Höhe:** Reiter A ist kurz, Reiter B lang → Fenster wächst und schrumpft. Lösung: gemeinsame Mindesthöhe für den Inhaltsbereich (`min-height`) oder alle Reiter gleich hoch anlegen.
3. **Elemente, die erst später erscheinen:** Zähler, Etiketten, Hinweise, Fehlermeldungen, die bei 0 fehlen und dann dazukommen. Lösung: Platz immer freihalten (unsichtbar statt weg, feste Mindestbreite/-höhe), wie „N GEWÄHLT“ im Start-Fenster.
4. **Bilder und Vorschauen ohne feste Größe:** `<img>` bekommt erst nach dem Laden seine Höhe. Lösung: Größe vorgeben (`width`/`height` oder `aspect-ratio`) oder ein Canvas direkt einsetzen (v3.367, Geräte-Vorschau).
5. **Messen nach dem Umbau:** Lage oder Scroll-Stand erst messen, nachdem Klassen/Schrift schon geändert sind (v3.344: Schriftklasse `rd`). Immer **vorher** messen, dann ändern, dann zurücksetzen.
6. **Schrift wechselt:** Klassen wie `rd` (lesbare Schrift) oder PXY-Stil ändern Zeilenhöhen. Beim Austausch des Inhalts dieselben Klassen sofort wieder setzen.
7. **Auf-/Zuklappen:** ein aufklappender Bereich schiebt alles darunter weg – das ist gewollt. Aber: Der angetippte Kopf muss **unter dem Finger** bleiben (`modalAnchorGet`/`modalAnchorKeep` in `openModal`).
8. **Querformat:** dort ist das Fenster niedriger; was im Hochformat passt, rutscht ins Scrollen. Immer auch im Querformat prüfen.

**So prüfst du ein Fenster (vor dem Abgeben):**
- Jeden Knopf, Schalter und Reiter im Fenster einmal antippen: Oberkante und angetippter Knopf bleiben an ihrer Stelle (Ausnahme: gewolltes Aufklappen, dann bleibt der Kopf unter dem Finger).
- Fenster einmal ganz nach unten scrollen und dort etwas antippen: Scroll-Stand bleibt.
- Hoch- und Querformat, Ei/Konsole und PXY-Modus.
- Mit Playwright: Oberkante `document.querySelector('#modalRoot .sheet').getBoundingClientRect().top` vor und nach jedem Tipp vergleichen (Abweichung über 2 px = Fehler), Layout-Verschiebungen über `PerformanceObserver('layout-shift')` (Messskript-Muster siehe `docs/BUGFIX_HISTORY.md` B-009).

**Wenn ein Fenster trotzdem springen muss** (z. B. Inhalt wird wirklich viel länger): lieber innerhalb des Fensters scrollen lassen, als die Fensterhöhe zu ändern.

## 10. Was du NICHT tun solltest

- Keine großflächigen Umbauten ohne Tests (die Patch-Dateien `70–76` haben versteckte Abhängigkeiten über die Ladereihenfolge).
- Keine Abhängigkeiten oder Bundler einführen, ohne `scripts/build.js` und den Workflow mitzuziehen.
- Keinen Dev-Code, Schlüssel oder Passwörter ins Repo legen (der Debug-Keystore ist bewusst nur für privates Sideloading).