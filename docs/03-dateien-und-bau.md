# Dateien, Präfixe, Build und Test

> Alles, was du brauchst, um sicher Code anzulegen, zu bauen, zu prüfen und zu releasen.

---

## 1. Verzeichnisstruktur

```
src/                    ← HIER wird entwickelt
  index.template.html   Seitengerüst
  css/                  Stylesheets (Dateien + Schriften-Einbindung)
  js/                   App-Logik in gut 80 Modulen (Dateikarte: Abschnitt 10) (Daten, Zeichnen, Kern, Ansichten, Patches, Boot)
  data/                 große Daten als JSON (Base64-Bilder: Sticker, Polaroid-Obst, Spielzeug, Effekte) – im JS per `/*@include data/NAME.json*/`, `build.js` setzt sie ein
  fonts/                Pixel-Schriften
  vendor/               fertig gebautes 3D-Schoner-Bündel `sstext3d.min.js` (three.js + Schrift + Texturen, ~1 MB) – von `build.js` UNAUSGEFÜHRT eingebettet
tools/sstext3d/         ← Quelle des Schoner-Bündels (`saver.js`); nur nach Änderungen: `cd tools/sstext3d && npm install && npm run build`
scripts/build.js        ← baut aus src/ die eine Datei www/index.html
scripts/lint.js         ← Qualitäts-Check (doppelte Funktionen, leere catch, neue Wrapper, Versionsnummern)
scripts/patch-inventar.js ← Arbeitsliste zum Abbau der Patch-Wrapper (siehe docs/23-patch-abbau.md)
tests/                  ← automatische Tests (node --test), starten die App in jsdom
www/index.html          ← GENERIERT (nicht von Hand ändern)
```

---

## 2. Wichtig zur Reihenfolge

Alle `src/js/*.js` werden nach Dateinamen sortiert **hintereinander in ein einziges Skript** gesetzt. Sie teilen sich alle globalen Variablen (`S`, `FRAME`, `$`, …), es gibt kein `import`/`export`.

Die Zahl am Dateianfang bestimmt die Ladereihenfolge. Spätere Dateien dürfen frühere Funktionen überschreiben oder ergänzen (genau das tun die `7x-patches-*`-Dateien).

---

## 3. Dateipräfixe (kurz)

| Präfix | Inhalt |
|---|---|
| `00–01` | Grundlagen, Fehlerprotokoll, Hooks |
| `10–14` | Daten: Kategorien, Gegner, Sprites, Items, Monster-Linien |
| `20–24` | Zeichnen: Pixel-Engine, Monster, Hintergründe, Gegner, Wesen, Item-Grafiken |
| `30–35` | Kern: Zustand `S`, Audio, Erinnerungen, Simulation/XP, LCD, Pflege |
| `40–46` | UI + Hauptansichten |
| `50–54` | Statistik, Tagebuch, Schritte, Garten, Lebenskalender, Backup & Widget |
| `60–64` | Fokus, Snake, Tricks/Kuscheln, Sprechblasen, Finanzen, Wetter, Hilfe, Berechtigungen, Sounds |
| `70–76` | Nachträgliche Patches (in Reihenfolge belassen!) |
| `78` | Neue Wesen Fuchs + Roboter (`78-wesen-fuchs-robo.js`, v3.162), Dino + Häufchen (`78-wesen-urzeit-haufen.js`, v3.302) |
| `79` | Spielzeug antippen: Mini-Animation je Spielzeug (`79-toy-tap.js`, v3.165) |
| `80–89` | Ansichten: Shop, Mehr, Aussehen, Statistik, Einstellungen, Spiele, Lebenszyklus, Entwickler |
| `90` | Haupt-Schleife und Start (Boot) |
| `98–99` | Pixelmon-Verhaltenskatalog und Pixel-FX |
| `99-quest-sign.js` | Quest-Schild: Steuerkreuz ↓ = „Was steht an?“, ↓↓ springt zur Quest, ◀ ▶ blättert (v3.143/v3.157; Sprechblase wird beim Beenden abgeräumt, v3.163) |

---

## 4. Neue Datei anlegen

`src/js/NN-mein-feature.js` erstellen (Nummer = Reihenfolge), **eine Zeile in der Dateikarte (Abschnitt 10) ergänzen** und bauen.

---

## 5. Regeln für neuen Code (von `scripts/lint.js` überwacht)

1. **Keine leeren `catch`-Blöcke.** Fehler mit `logErr('kurzer-ort', e)` protokollieren.
2. **Funktionen nicht neu definieren und nicht umwickeln.** Eine bestehende Funktion ändert man dort, wo sie steht. Für den Start: `hooks.before/after('boot', fn)`.
3. **Neue Daten im Spielstand** ergänzen: in `defaultState()` (Standardwert) und – wenn alte Spielstände umgebaut werden müssen – als Eintrag in `MIGRATIONS` plus `SCHEMA_V` erhöhen.
4. **Neue Patch-Dateien (`7x`) vermeiden.** Neue Funktionen gehören in das passende Fachmodul oder in eine eigene Datei mit passender Nummer.
5. Vor dem Hochladen: Build + Lint. Nach jeder Änderung den Nutzer fragen, ob die **betroffenen** Tests laufen sollen; die volle Suite (`npm run verify`) alle paar Änderungen und immer vor dem Hochladen auf `main` (`docs/01-regeln.md`, Abschnitt 0).

---

## 6. Build-Befehle

| Befehl | Zweck |
|---|---|
| `node scripts/build.js` | baut `www/index.html` (generiert – **nie von Hand ändern**) |
| `node scripts/build.js --check` | nur Syntaxprüfung |
| `npm run lint` | `scripts/lint.js`: Dateinamen, neue Doppeldefinitionen/leere `catch`/Wrapper, Dokumentation vollständig, Versionsnummern (package.json, package-lock.json, `APP_VERSION`, Changelog) einheitlich |
| `npm test` | baut und führt alle `tests/*.test.js` aus (jsdom startet die komplette App) – vor jeder Abgabe Pflicht (über `npm run verify`) |
| `node --test tests/x.test.js …` | nur die betroffenen Tests (vorher `node scripts/build.js`) – **nach jeder Änderung anbieten**, nach Ja ausführen |
| `npm run verify` | alles zusammen (Syntax, Lint, alle Tests) – **Pflicht vor jeder Abgabe** (ZIP oder Push auf `main`), ohne Rückfrage; GitHub bricht sonst beim APK-Bau ab |

---

## 7. Tests

- `tests/helpers/app.js`: `bootApp`, `legacyLocal()`, `fakeIdb()` (aus `tests/helpers/fake-idb.js` für IndexedDB-Tests), `a.ready()` wartet auf den asynchronen Start.
- Fixture `tests/fixtures/legacy-3.84/` = echter Spielstand der Vorgängerversion (Kompatibilitätstest).
- Für zeitabhängige Regeln die Uhr einfrieren: `a.ev('Date.now = () => new Date(2026,10,26,12).getTime()')` – `dkey()` hängt nur an `Date.now()`.
- Einzelner Test: `node --test tests/<name>.test.js`.

---

## 8. CI

`build-apk.yml` führt Lint + Tests vor dem APK-Bau aus. Schlägt etwas an, wird keine APK gebaut.

---

## 9. Android (nur im APK, nicht im Browser)

`native/` enthält Java (`MainActivity`, Widget-Provider, zwei Capacitor-Plugins), Layout-XML und die Benachrichtigungs-Icons. Der Workflow kopiert das in das generierte `android/`-Projekt und patcht das Manifest (`native/patch_manifest.py`).

Eigene Methoden von `PixelUi`: `setNavBar`/`getNavBar`, `setSecure`, `getScreenInfo` (v3.289: Eckenradius, Kamera-Ausschnitt, Dichte – alter APK fehlt sie, dann Schätzung).

Zugriff aus JS: `capP('Filesystem'|'Share'|'App'|'PixelWidget'|'PixelUi'|'NativeBiometric')`, `isNativeApp()`. Immer prüfen, ob das Plugin existiert – im Browser/Test fehlt es.

Signiert wird mit `keystore/debug.keystore` (nur für privates Sideloading; für den Play Store braucht es einen Release-Key).

---

## 9b. Neues Wesen (Pixelmonster-Linie) anlegen – Checkliste

Beispiel: `src/js/78-wesen-fuchs-robo.js` (Fuchs, Roboter) und `78-wesen-urzeit-haufen.js` (Dino, Häufchen). Zusätzlich je neues Wesen ein 3D-Bauteil in `67-3dpx-viewer.js` (`DPX_LINES`, `DPX_COL`, `LINES`, `build…`, `BUILDERS`). Neue Wesen gehören in eine **eigene Datei hinter `72`**, weil `STORY_LINES` (72) sowie `SAY_LINE`/`SCENES` (62) als `const` erst dort existieren.

1. **`LINES.<id>`** – `name`, `elem`, `base`, `belly`, `acc`, `shiny`, `egg: [hell, dunkel]`, `desc`. Die Reihenfolge der Einträge bestimmt die Reihenfolge der Eier in der Auswahl.
2. **`EMBLEM.<id>`** – 5×5-Symbol (`'#'`/`'.'`).
3. **`SPECIES.<id>`** – `{face, geo(g, s), build(L, g, K, s, o, f, sq)}`:
   - Ebenen `back` · `body` · `front` zeichnen; das Gesicht malt `speciesFace` (Stil `face`: `round`, `dot`, `fang`, `alien`, `ghost`, `glow`, `gem`). Alle Farben aus `K` (nie fest), sonst wirken Farbwahl/Glanz nicht.
   - `g.eyeY`, `g.eyeX`, `g.top`, `g.rx/ry`, `g.brx/bry`, `g.armY`, `g.bottom` sind Anker für Brille, Hut, Blasen, Widget. Ändert man die Proportionen, **alle** abhängigen Felder in `geo()` mitziehen (siehe `SPECIES.robo`).
   - Arme/Beine über `speciesArms`/`speciesLegs` (unterstützen `armL/armR/legL/legR`); fehlen sie, springt `limbFallback` ein. Rückgabe: `{hcx, hcy, top, rx, ry}`.
   - Stufe 1 bekommt automatisch die Eierschale auf dem Kopf; Umriss (`OUT`) für `back`/`body` setzt die Engine.
4. **`SAY_LINE.<id>`** (≥ 2 Sprüche mit Reaktionsname) und **`SCENES.push(...)`** (danach `SCENES.forEach(s0 => { if (!SCENE[s0.id]) SCENE[s0.id] = s0; })`).
5. **`STORY_LINES.<id>`** – **genau 10** Kapitel (Index = Stufe − 1).
6. Sonderfall Nase/Rüssel: `pfxAnchor()` in `99-dev-pixel-fx.js` (`trunk`) – nur nötig, wenn das Wesen statt einer Nase etwas anderes hat.
7. **Nicht nötig:** Ei-Auswahl, Besucher, Hotel, Statistik, Widget, Aussehen-Editor und Item-Anprobe laufen über `Object.keys(LINES)` bzw. `speciesGeo` automatisch.
8. **Tests:** `pixel-fx` (alle Reaktionen/Szenen × alle Linien, Kopfdrehung, Gliedmaßen) und `items` (jedes Rücken-Item auf jedem Wesen ≥ 15 % sichtbar) prüfen neue Linien automatisch. Nie die Linien-Anzahl fest in Tests eintragen. Danach `npm run verify`.
9. **Vorschau:** Kontaktbogen mit dem echten Renderer (`tests/helpers/app.js` + `@napi-rs/canvas`, siehe `scripts/pixel-fx-preview.js`) – Stufen 0–10, Glanz, Stimmungen, Eigenfarbe, Hut/Brille/Rücken-Item.
10. **Ökonomie (v3.256):** `node scripts/oekonomie-sim.js 365` spielt mit der echten App (Playwright + Chromium, nicht im CI) vier Spielertypen ein Jahr durch und zählt Münzen/XP je Quelle.

---

## 10. Dateikarte (wird von `scripts/lint.js` geprüft)

> Jede Datei in `src/js/` muss hier stehen, und hier darf keine Datei stehen, die es nicht mehr gibt – sonst bricht `node scripts/lint.js` ab.
> (Bis v3.187 prüfte der Lint eine `ARCHITECTURE.md` im Hauptordner, die es nicht gibt – die Prüfung lief deshalb nie. Seit v3.188 ist diese Tabelle die Dateikarte.)
> Beschreibung = Kopfkommentar der Datei; bei neuen Dateien eine Zeile ergänzen.

| Datei | Inhalt |
|---|---|
| `00-core-utils.js` | Grundlagen: strict mode, Zeitreise-Uhr (Dev), `$`, `now()`, `dkey()` |
| `01-runtime.js` | LAUFZEIT-GRUNDLAGEN: Fehlerprotokoll + Hooks (v3.85) |
| `02-resize-handler.js` | RESIZE / ORIENTATION CHANGE HANDLER (v3.282): zentraler Handler für Fenstergrößen- und Ausrichtungsänderungen, debounced (~150ms), --dev-w, py:resize/py:orientchange Events, `applyOrient()` für Capacitor ScreenOrientation |
| `02-takt.js` | ZENTRALER TAKT (v3.243): ein `requestAnimationFrame` für alle Bild-Schleifen über der App (`taktAdd`/`taktDel`), steht bei verborgener App still; `taktRect` (Messung einmal pro Bild), Leistungsmesser `taktStats`/`taktMeter` |
| `10-data-categories-enemies.js` | KATEGORIEN & EIGENSCHAFTEN |
| `11-data-sprites.js` | SPRITES (10x10) |
| `12-data-items.js` | ITEMS |
| `13-data-monster-lines.js` | MONSTER-LINIEN & AUSSEHEN |
| `14-data-items-extra.js` | NEUE ITEMS (Dez. 2026): je Kategorie 15+ – passend zu Drache, Qualle, Pilz, Alien, Geist, Kristall |
| `15-data-sticker-pixel.js` | PIXEL-STICKER im Code gezeichnet (16×16-Raster + Farben, `STK_PX`); Bild entsteht in `stkPxImg` (71) |
| `20-pixel-engine-monster.js` | PIXEL ENGINE |
| `21-backgrounds.js` | HINTERGRÜNDE |
| `22-enemy-drawing.js` | GEGNER |
| `23-creatures.js` | 8 WESEN – jeweils 10 sichtbar verschiedene Entwicklungsstufen |
| `24-item-art-extra.js` | ZEICHNUNGEN DER NEUEN ITEMS |
| `25-bg-pixelart-data.js` | GENERIERT von scripts/import-backgrounds.py – nicht von Hand ändern! |
| `26-bg-pixelart.js` | PIXEL-ART-HINTERGRÜNDE (v3.155) |
| `27-deko-sammlung.js` | DEKO-SAMMLUNG + SHOP-ORDNUNG (v3.210): 36 neue (teils lebendige) Deko-Stücke, Deko-Themen, Untergruppen für Spielzeug/Spezial, neue Getränke |
| `28-hintergrund-leben.js` | HINTERGRÜNDE: Preise (`BG_PRICE`), Tageszeit-Licht, bewegte Ebenen, nachgezeichnete und neue Szenen, Jahreszeit |
| `30-state.js` | STATE |
| `31-audio.js` | AUDIO (8-Bit) |
| `31-bildschirm-aus.js` | BILDSCHIRM AUS = STILL (v3.242): kein Ton und keine Vibration, solange die App verborgen ist (`appHidden`, Vibrations-Sperre, `AC.suspend`) |
| `32-reminders.js` | ERINNERUNGEN |
| `33-simulation-xp.js` | SIMULATION |
| `34-lcd.js` | let lcd  null, lctx  null, anim  null, fx  [], mode  'normal', menuSel  -1, pointer  null, cleanState  null, wave  null; |
| `35-care-actions.js` | PFLEGE-AKTIONEN |
| `36-idb-store.js` | EXTRA-SPEICHER (IndexedDB) – v3.107 |
| `37-krypto.js` | KRYPTO (v3.255): verschlüsselte Backups – Tresor (`kVaultCreate`/`kVaultOpen`/`kVaultRepass`), `kEncryptText`/`kDecryptText`, Wiederherstellungsschlüssel. Format siehe `docs/04-spielstand.md` |
| `38-privat-fenster.js` | PRIVATE FENSTER (v3.255): FLAG_SECURE über `PixelUi.setSecure`, solange Tagebuch/Geld/Fotos/Backup offen sind (`PRIV_TITLE`) |
| `39-vorrang.js` | VORRANG-REGEL (v3.189): wer darf wann laufen? `VR_RANK`, `vrActive`, `vrHigher`, `vrMay`, `vrWho` – siehe `docs/16-register.md` |
| `39-geraet-form.js` | v3.257: GERÄTEFORM – `formOf(el)` (echter Rand von Ei/Konsole aus CSS-Radien: `inside`, `project`, `topY/botY`, `outline.at`, Fixpunkte `anchors`), `screenFrame`/`screenWalls` (runde Handy-Ecken, sichere Ränder; v3.289: echte Werte über `PixelUi.getScreenInfo` + `screenNativeRefresh`, ohne Plugin Schätzung), v3.259 `motionAcc` (Schwung des Handys) |
| `40-ui-helpers.js` | UI HELPERS |
| `41-game-logic.js` | QUESTS: LOGIK |
| `42-render-shell.js` | RENDER: TOP + NAV (v3.289: `viewAnchorGet`/`viewAnchorKeep` – angetipptes Element behält beim Neuaufbau seine Bildschirm-Lage) |
| `43-view-pet.js` | VIEW: MONSTER |
| `44-view-quests.js` | VIEW: QUESTS (v3.329: `questFilter`/`questSort` als gemeinsame Quelle für Pixel- und Clean-Ansicht; v3.330: `questSort(k, 'proj')` auch für `viewQuestsByProject`) |
| `44-view-quests-clean.js` | v3.329 (Q1) + v3.330 (Q2) + v3.331 (Q3: Checkliste, Schnellknöpfe, Schonmodus, `qcMiniHtml`, `qcWinsHtml`) + v3.332 (Q4: Fokus-Rückgabe `qcFocusBack`, Schalter in `84-view-settings.js`): QUEST-REITER IM CLEAN-DESIGN (`viewQuestsClean`, `qcRow`, `qcGroups`, `qcGroupHtml`, `qcArchRow`, Segment-Menü und Filterfeld `qcFilterHtml`, Fristen-Leiste `qcDueHtml`), Akzent aus der Pixelmon-Linie mit Kontrast ≥ 4,5 (`qcAccent`, `qcAccentOf`, `qcContrast`), Linien-Symbole (`qcIcon`), Schalter `qcOn`/`qcToggle` (`S.settings.questDesign`) |
| `45-view-arena.js` | VIEW: ARENA |
| `45-arena-kampf.js` | ARENA-KAMPF (Prototyp): Arena-Bild oben antippen → Boss-Auswahl → Vollbild-Kampf mit den Zerstörungs-Animationen (`akOpen`, `akPick`, `akFight`, `akAtk`); nur Optik, ändert den Spielstand nicht |
| `45-arena-moves.js` | ARENA-RUNDENKAMPF Daten (Update 5): Status (`RK_STATUS`), Fähigkeiten je Rasse (`RK_MOVES`), Boss-Sets je Gegner-Aussehen (`RK_BOSS`), Item-Regeln (`RK_TOY_FX`, `RK_SPECIAL_FX`) |
| `45-arena-rundenkampf.js` | ARENA-RUNDENKAMPF Logik (Update 5): Werte aus Eigenschaften, Runden/Status/Items/Boss-Phasen, Finale mit Freunden (Kamehameha), Menü (`rkStart`, `rkStep`, `rkDraw`, `rkFx`) |
| `46-pet-extras-deco.js` | DEKO |
| `46-freunde-besuch.js` | FREUNDE EINLADEN (v3.363, D1/D2): `guestInvite`, `guestSend`, `guestsLeave` (Port), Zeichnen `drawGuests` mit Mimik `guestFace`, Register `GUEST_MOMENTS` (gemeinsame Momente), `guestTap`, Freundebuch-Knopf `guestBtnHtml` |
| `46-upgrades.js` | UPGRADES: 8 neue Upgrades (Pinnwand, Glöckchen, Serien-Schild, Tagebuch-Feder, Sprüche-Buch, Album-Deluxe, Kletterseil, Jukebox) mit Bildern; `upgUse` zählt Wirkung und meldet sie (`S.upgUse`) |
| `50-quest-calendar-diary-stats.js` | QUEST-KALENDER (Planer + Rückblick) |
| `50-tagebuch-seiten.js` | Tagebuch: Blättern nach Woche/Monat, Springen, Wischen (G3), mehrere Bilder je Eintrag `phx` (G4), `diaryOpen()` für Ruhe beim Schreiben (G2) – v3.366 |
| `51-steps-health.js` | SCHRITTZÄHLER (Health Connect) |
| `52-garden-case-prints.js` | PIXEL-GARTEN |
| `53-life-calendar.js` | LEBENS-KALENDER (Quests + Tagebuch + Stimmung + Schritte + Arena) |
| `40-klappen.js` | KLAPPEN (v3.257): Auf-/Zuklappen von Quest-Kategorien und Shop-/Design-Bereichen – Standard nach Menge, Wahl gilt nur heute (`foldGet`/`foldSet`) |
| `54-backup-krypto.js` | BACKUP-VERSCHLÜSSELUNG – Oberfläche (v3.255): Einrichten, Schlüssel bestätigen, Passwort ändern/vergessen, Entsperren (`bkOpenText`), Klartext-Dateien aufräumen |
| `54-backup-widget.js` | AUTO-BACKUP & HANDY-WIDGET (v3.255: `bkPayload` verschlüsselt Datei/Teilen/Code, Import-Grenzen) |
| `55-photo-pixelfx.js` | PIXEL-STIL FÜR FOTOS (Tagebuch) |
| `56-polaroid-data.js` | (Bilddaten seit v3.312 in `src/data/polaroid-obst.json`) v3.182 Polaroid „Mich juckt's“: Obst-Fotos von Andi (Banane, Pfirsich, Birne – je mit einem Haar). Zugeschnitten auf den Fotoinhalt, |
| `60-focus-snake.js` | FOKUS-MODUS: DAS MONSTER LERNT (Snake ist seit v3.313 in `85-spiele-snake-lcd.js`) |
| `61-ausdauer.js` | AUSDAUER (v3.359): Wert 0–100 aus der Quest-Historie berechnet (`stamCalc`: Fitness +2 max 3/Tag, andere +0,5 max +2/Tag, Training +1/Tag, Wochenziel 15 Quests +5, Tag ohne Quest −1), `stamWalkMs` verlängert den Ausflug um bis zu 60 Minuten, Anzeige `stamHtml` |
| `61-kampfschule.js` | KAMPFSCHULE (v3.355): 22 Attacken in 9 Kategorien (`ATK_CATS`, `ATK_NAMES`), Stufen 0–3 in `p.atk`, Merkspiel mit wachsenden Codes (`atkCode`), Bühne `ksStage`, Freigabe draußen `atkOutOk`, Kampf-Trank `atkPotion` |
| `61-training-cuddle.js` | DOJO (früher Erziehen): ALLTAG 1×/Woche (v3.286, Momente neu v3.354, Antworten je Moment v3.357), Fenster `discModal` (Reiter „Attacken lernen“ zuerst), Kraftzirkel/Yoga (v3.359), KUSCHELN mit Lieblingsstelle |
| `62-speech-daily-scenes.js` | SPRECHBLASEN: DAS MONSTER REDET |
| `62-sprueche.js` | SPRÜCHE: zusätzliche Sprüche je Anlass und Wesen, Auswahl mit Gedächtnis (`sayPick`, `S.sayMem`), Platzhalter `{name}`/`{pet}` (`sayFill`), Gesprächigkeit (`TALK_LVL`), neue Anlässe (`sayContexts`, `sayQuestKey`) |
| `63-lock-finance-weather-misc.js` | TAGEBUCH-SPERRE (Fingerabdruck / Gesicht / Geräte-PIN) |
| `64-help-permissions-sounds.js` | Hilfe: FAQ nach Themen + komplettes Handbuch |
| `65-welt-arten.js` | AUSSEN-ARTEN (v3.269): friedlich · Zerstörung – `WALK_KINDS` (Art → Schalter), `WALK_KIND` (Animation → Art), `walkKindOf`, `walkKindOn`, `walkActAllowed`; nicht eingetragen = basis (immer an) |
| `65-welt-ausflug.js` | WELT-AUSFLUG „MAGISCHER PORT“ (v3.172 Prototyp, v3.177 „Leben draußen“; bis v3.322 „Magischer Port“/„Magischer Port“) |
| `65-welt-ausbruch.js` | v3.308 (v3.310: lebendige 3D-Figur mit Szenen, Mimik, Emotes, Sprechblasen; v3.311: neues Auftauchen aus dem Loch): AUSBRUCH IN DIE ECHTE WELT (nur DEV, Reiter „Draußen“): Pixelmon springt aufs Glas zu, Risse, Glasbruch, Loch, kommt als 3D-Figur (3DPX-Bauteile) heraus (`walkAusbruchStart`, `AUSB`) |
| `65-welt-extras.js` | AUSSEN-ANIMATIONEN (v3.224): `WALK_EXTRA` (putzen, bazooka, zettel, muenzen, muenzwurf, hausmeister, questpin, klopfen), Fixpunkte `walkAnc`, `walkExtraStart`; Rucksack-Blase `_bub` und Pixelmonster-in-der-Blase (v3.264: `walkBubble*`) |
| `65-welt-knabbern.js` | KNABBERN, KRÜMEL & TRAMPOLIN (v3.241): `WALK_EXTRA.nibble` (Bissspur als Maske am Element, `el._wb`), Krümel-Physik (`o.cr`, `walkCrumbTick/Draw`), `WALK_EXTRA.trampolin` auf Gummi-Knöpfen |
| `65-welt-battle-pad.js` | BATTLE CONTROLLER (v3.298, komplett neu; CSS `65-welt-battle-pad.css`; ersetzt Battle Engine, alten Controller und Pilot): schwebendes Spiel-Pad `#btlpad` (`btOpen/btClose/btTick`, Lage/Deckkraft in `S.settings.bc`). Steuerkreuz: ▲ Sprung/Doppelsprung (`btUp`, `btAbove`), ◀ ▶ laufen + Kante = nächste Fläche (`btWalk`, `btSide`), ▼ eine Ebene tiefer (`btDown`, `btBelow`). RPG-Menü `BT_CATS` (KAMPF/MAGIE = Zerstörung `czStart({mini, only})` aufs Ziel in Blickrichtung `btPickTarget`; AKTION = friedlich `walkDevGo`; ITEM = Wurf `fling` / Spielzeug). Arten-Schalter über `walkKindOn`. Rucksack-Menü `walkBagMenu`. |
| `65-welt-spielzeug.js` | SPIELZEUG DRAUSSEN (v3.229): zugeworfenes Spielzeug bleibt auf der Oberfläche (`S.outToys`), Physik (Schwerkraft, Aufprall, Rollen, mitscrollen), Antippen wie im Zimmer (TOYTAP), Aufräumen über `toyTidy` |
| `65-welt-zerstoerung-config.js` | ZERSTÖRUNG (v3.274 modular): Zahlen & Listen – `CZ_CFG`, `CZ_WILD`, `czWild`, `CZ_SEL`, `CZ_ACTS`, `CZ_NAMES`, `CZ_SAY`, `CZ_DMG`, Helfer `czE`, `czR`; Material-Reaktionen `CZ_MAT` (Bruchstückzahl, Glas-Sprung, Funken, Fasern, Feuer-Zähigkeit) + `CZ_MAT_ACT` (je Aktion) und `czMatCfg(mat, act)` |
| `65-welt-zerstoerung-geometry.js` | ZERSTÖRUNG: Polygon-Mathematik ohne DOM-Änderung – `czPolyRect`, `czPolyArea`, `czPolySplit`, `czPolyCss`, `czPartFrame`, `czToLocal`, `czToScreen`, `czPointIn` |
| `65-welt-zerstoerung-dom.js` | ZERSTÖRUNG: Elemente optisch verändern und genau zurücksetzen – `czRec`, `czNudge`, `czRecApply`, `czRecReset`; Kopie mit eingefrorenen Stilen `czDeepClone`, Ebene `#czlayer` (`czLayer`) |
| `65-welt-zerstoerung-targets.js` | ZERSTÖRUNG: Zielwahl – Farbe/Art (`czColorOf`, `czColorKind`, `czKindOfHsl`), Kandidaten `czTargets`/`czPickNear`, semantische Ebenen `czSemanticLayer` (0–5) + `czPickTarget`, Stehflächen `czPlatsFor`/`czSurf`, Form-Cache `czForm` |
| `65-welt-zerstoerung-parts.js` | ZERSTÖRUNG: Schadensgedächtnis – Teile (`czPartOfRec/El/Piece`, `czParts`, `czDamaged`, `czPartFor`), Schnitt `czSlice`, `czCut`, `czCutV`, Zertrümmern `czShatter`; v3.274 Material-Reaktion je Schnitt `czMatOnCut` (Funken, Fasern, Glas springt weiter); v3.276 echte Oberkante `czTopAt`/`czTopSpan` |
| `65-welt-zerstoerung-actions.js` | ZERSTÖRUNG: die 19 Aktionen `CZ_DO` (`messer` … `splitter`, je `{ dur, start, step, draw? }`), Zauber-Strahl `czCast`, WILD-Extraknall `czExtraBoom`, Explosion `czBoom` |
| `65-welt-zerstoerung-lernen.js` | Vier Lern-Attacken für draußen (v3.355): `heilregen`, `aura`, `flammenwand`, `dornen`, Helfer `czHealAround`; trägt sie in `CZ_ACTS`/`CZ_NAMES` ein |
| `65-welt-zerstoerung-spielzeug.js` | Shop-Wurf und Spielzeug-Ziel (v3.360, C1/C2): `shopwurf` wirft Shop-Spielzeug echt hinaus (vorübergehend, `t.tmp`, `czShopToySweep`), sonst nur das Bild; `spielzeugkick` zertrümmert Spielzeug draußen, es kommt nach `CZ_TOY_BACK` heil zurück |
| `65-welt-zerstoerung-draw.js` | ZERSTÖRUNG: Zeichnen & Beben – `czDraw` (Ebenen `under`/`over`), Werkzeuge (`czKnife`, `czBlade`, `czBucket`, `czOrb`, `czBeam`, `czBolt`, `czFlame`, `czVine`, `czWhirlDraw`), Materialseite/Glut `czDepthDraw`, Laser-Spuren `#czburn` (`czBurnDraw`), Glas-Sprünge `#czglass` (`czGlassDraw`, `czStarDraw`), `czPieceShadow`, `czPetFilter`, Beben `czQuakeInit/Flash/Update`, `czRewindFx`; v3.276 Eis (`czIceAdd/Frost/Burst/Step/Draw`), Ranken-Lebenszyklus (`CZ_VINE`, `czVineStep`), Wasser-Zeichnung auf schräger Kante |
| `65-welt-zerstoerung-physik.js` | v3.270: BRUCHSTÜCK-PHYSIK – Starrkörper mit echter Form: `czPiecePhys` (bewegtes Stück: Schwerpunkt/Trägheit aus dem Polygon, Ecken und Auflage-Kanten stoßen auf Boden, Stehflächen, Elemente, liegende Stücke; Aufprall mit Drehimpuls, Reibung, Abprall nach Material, Wände), `czRestCheck` (liegendes Stück: Auflage weg → fällt wieder), Material `czMaterial`/`CZ_MTL`, Schwerkraft `CZ_G`; Aufruf aus `czWorld` |
| `65-welt-spielzeug-art.js` | (seit v3.312 nur noch die Hülle, Daten in `src/data/spielzeug-art.json` und `fx-art.json`) v3.257: Spielzeug-Grafiken (`OT_ART`, data-URLs) – erzeugt von `scripts/spielzeug-bilder.js` aus `assets/toys/*.svg` (Fußball als PNG) und `assets/fx/*.png` (`FX_ART`, z. B. Fallschirm), nicht von Hand ändern |
| `65-welt-portal.js` | v3.257: MAGISCHER PORT – Pixel-Tor im Display (`walkPortalDraw`), echtes Tor draußen (`walkPortalOverlay`), Einsaugen/Herausfallen, Freischaltung mit Pixel OS 1.0 (`portalUnlocked`), Freischalt-Fenster |
| `65-welt-zerstoerung.js` | ZERSTÖRUNG DRAUSSEN „PIXEL-CHAOS“ (v3.242, modular seit v3.274): Ablauf – nach Leerlauf nimmt das Pixelmonster den Bildschirm auseinander, Tippen spult alles zurück (`_cz`, `czStart`, `czTick`, `czNextAct`, `czWorld`, `czFx`, `czIgnite`, `czImpulse`, `czRestore`, `czHold`); Mini-Fassung `chaosmini`, DEV-Einträge `cz_*`. Bausteine: -config, -geometry, -dom, -targets, -parts, -physik, -actions, -draw |
| `66-build-log.js` | BUILD-LOG (v3.334, Ideen-Runde 1 · D3.2): Wochenbericht Sonntag ab 18 Uhr aus `weekStats` (`buildDueMon`, `buildReport`, `buildTick` aus `fwTick`), Logbuch-Eintrag, Desktop-Karte (`buildDeskCard`, `buildSeen`); Stand in `S.saga.flags.buildWeek/buildLast/buildSeen` |
| `67-pxy-design.js` | PXY-DESIGN (v3.344): `PXY_SHELLS` (6 Gehäuse mit Akzent), `PXY_BGS` (Standard + 4 Platzhalter, `img` für Andis Bilder), `pxyShellCur`, `pxyBgCur`, `pxyBgCss`, `pxyLookApply` (CSS-Variablen am body, aus `pxyModeSync`), `pxyDesignHtml`/`pxyDesignBind` (Bereich „PXY“ in `designSheet`); v3.345 `PXI`, `pxIcon`, `pxCatIcon`, `pxLook` (moderne Symbole im PXY-Modus) |
| `67-pxy-hintergruende.js` | Drei selbst gezeichnete PXY-Hintergründe als SVG (`PXY_BG_ART`: Neon-Stadt, Kosmos, Tiefsee, v3.352); trägt sie beim Laden in `PXY_BGS` ein (Kennungen p1–p3, p4 entfällt). Austausch: SVG/Bild hier ersetzen. |
| `67-pxy-gaming-room.js` | GAMING-ROOM (v3.338, Story S5c · B9): `pxyRoomOn`, `pxyRoomToggle`, `pxyRoomMount` (aus `bindView`), `pxyRoomStop`, `pxyRoomPose` (zocken/jubeln/ärgern), `pxyRoomGeo`, `pxyRoomDraw` (Pixel-Ebene 120 × Display) |
| `67-pxy-modus.js` | PXY-MODUS (v3.336, Story S5a): `pxyModeOn`, `pxyModeSet` (Ein/Aus, Logbuch beim ersten Mal), `pxyModeSync` (body.pxymode, v3.344 body.pxypet, aus `renderNav`), `pxySafeAt` (Schutz in `stepSim`), `pxyModeBar` (Leiste im Pixel-Reiter); v3.337 Hochfahren B6–B8 (`pxyBootPlay`, `pxyBootDraw`, `pxyBootPixels`, `pxyBootQuiet`, `pxyBootOn`, `pxyBootEnd`) |
| `66-holzpferd.js` | VERSTECKTES HOLZPFERD (v3.335, Ideen-Runde 1 · D2.1): 12 Orte (`HORSE_PLACES`, `horsePlace`), Plan 1×/Tag (`horseDue`, `horsePlan`, `horseTick` alle 3 s), Anzeige (`horseShow`, `horseGone`), Fund/Belohnung (`horseTap`, `horseFound`), DEV `horseDev`, Erfolg `horses12` |
| `66-pixel-update.js` | PIXEL-UPDATE (v3.184 · Konzept A, Schritt 1: Logik, Fenster, Virus-Flackern; v3.323: `STORY_STEPS` = einzige Quelle für Stufen, Code, Preis, Freischaltung, `fwOs`, `fwTeaser`); v3.342 Mindest-Spieltage (`STORY_STEPS[].minDay`, `fwPlayDay`, `fwWaitDays`) |
| `66-saga.js` | RETRO-PC-STORY (v3.323, S1): `sagaState` (`S.saga`), `storyUnlocked(key)` – eine Stelle für alle Freischaltungen (saver, port, pxy, dpx, finale) aus `STORY_STEPS`, `sagaOnInstall(n)` nach jedem Update. Konzept: `docs/26-story-konzept.md` |
| `66-trojaner.js` | DER TROJANER (v3.326, Story S4): Holzpferd-Bild (`TROJAN_ART`, `trojanIcon`), Besuche im Display (`trojanTick` aus `fwTick`, `trojanLcdDraw` aus `fwLcdDraw`, eigene Flacker-Variante), Konsolen-Zeilen und -Befehle (`trojanConLines`, `trojanConCmd`) |
| `67-bildschirmschoner.js` | BILDSCHIRMSCHONER (v3.265, Update 2.0): Knopf „Schoner“ neben dem Port (`updFnList`), Fenster mit Text/Bewegung/Tempo (`saverModal`), Vollbild-3D-Text über dem ganzen Handy (`saverStart`, Bündel aus `src/vendor/sstext3d.min.js` wird beim ersten Start geladen: `saverLoad`), Freischaltung ab `S.fw.ver >= 2` (`saverUnlocked`), Hinweis-Fenster `saverUnlockShow`, FAQ. CSS: `css/67-bildschirmschoner.css` |
| `67-pxy-konsole.js` | PXY-KONSOLE (v3.296, CSS `67-pxy-konsole.css`): Knopf „PXY“ neben dem Schoner (`updFnList`), eigene Vollbild-Ansicht `#pxy` (`pxyOpen/pxyClose`, `body.pxyopen` → `screenCovered`), Breitbild-Handheld-Gehäuse, Display fest 480 × 272 + Pixel-Ebene 240 × 136 (`pxyGameCtx`, `pxyPresent`, `pxyScale` ganzzahlig), Eingabe-Modell für Touch/Tastatur/Gamepad (`PXY_KEYS`, `pxyKey/pxyDown/pxyAxis/pxyOnInput`), Vollbild nur Display + halbtransparente Tasten (v3.300: `pxyFull`, `pxyScaleFull`, `.pxyfs`, `.pxyov`), Spiele-Schnittstelle (`pxyRegisterGame/pxyRun/pxyStopGame`), Glas-Reflex per Neigung (`pxyTilt*`, Schalter `S.settings.pxyGlare`). Doku: `docs/21-pxy-konsole.md` |
| `67-pxy-spiele.js` | PXY-SPIELE (v3.299): Spiele-Liste `PXY_GAME_LIST` (+ Platzhalter-Kachel „BALD“), Startbildschirm der PXY (`pxyHomeDraw/pxyHomeKey/pxyHomeTap`), Nachladen aus `www/games/` (`pxyLaunch`, Bibliotheken einmal je Sitzung), Brücke zur App (`pxyApiExtra`: Pixelmonster-Gesicht, Gegner, Speicher `S.pxy.games[id]`, Belohnung `pxyReward` im Spiele-Münzlimit). Spiele selbst liegen in `tools/games/<id>/`. Doku: `docs/21-pxy-konsole.md` §6 |
| `67-3dpx-viewer.js` | 3DPX (v3.301): Knopf „3DPX“ bei den Bedürfnissen (`updFnList`, `doAction` in `43-view-pet.js`), Vollbild `#dpx` (`dpxOpen`/`dpxClose`) mit den 3D-Figuren aller 8 Linien (Bauteile aus `pixelmonDrivers.ts`, in `dpxMakeDriver` gekapselt; three.js lazy aus `games/lib/three.js`), Drehen/Zoomen per Finger, Tasten Linie/Stufe/Auto-Drehen/Reset. CSS: `css/67-3dpx-viewer.css` |
| `67-reiter-anim.js` | REITER-ANIMATIONEN (v3.204): je Reiter eine seltene Pixelmon-Animation über der App (Bazooka, Fähnchen, Schaufenster, Hausmeister) + Gehäuse putzen (Pixel-FX `putzen`, Glanz) |
| `67-zufall-takt.js` | ZUFALLS-TAKT & STOPP-KNOPF (v3.226): `rndTick` (alle 15–30 Min eine Animation – draußen, Pixel-Reiter oder Reiter), `animStopSync` (■ Stopp für längere automatische Animationen) |
| `68-seiten-hintergruende.js` | SEITEN-HINTERGRÜNDE (v3.219): drei weitere Hintergründe hinter Ei/Konsole – Pixelwald, Retro-Stadt, Kirschblüten (`PSKY_EXTRA`, `PSKY_EXTRA_NAMES`) |
| `69-retro-pc.js` | RETRO-PC (v3.233): Vollbild-Bereich „PX-OS“ aus Mehr (Start-Sequenz, Desktop, Programme, Tastatur, tippendes Pixelmonster `rpcMonNext`, graue Kugelmaus, Disketten); Klangprofile `RPC_KEYSETS` (Standard Pflege-Klack), `rpcModal`, `rpcKeyGlobal`, DEV `rpcDevSec`/`rpcDev` – Stil `src/css/69-retro-pc.css`, Doku `docs/18-retro-pc.md` · v3.297: Gehäuse wie echter PC (Titelleiste `.rpcwin` mit X `#rpcx`, Monitor `.rpcmonc`, Knöpfe unten `.rpcctl`, Rechnergehäuse `.rpcbase` mit Netzschalter `#rpcpwr`) |
| `69-retro-pc-logbuch.js` | LOGBUCH (v3.333, Ideen-Runde 1 · D1.3): Programm `log` im Retro-PC zeigt `S.saga.log` als LOGBUCH.TXT (`logRender`, `logEntries`, `logStamp`, Holzpferd-Zähler `logHorseN`); Einträge schreibt `sagaLog` (66-saga.js) |
| `69-retro-pc-updater.js` | UPDATER + WIEDERGABE (v3.325, Story S3, B3): Programme `upd`/`rep` im Retro-PC; Brenn-Szene (`updBurn`), Installations-Szene (`updInstall`), Freischalt-Szene Schoner (`updSaverScene`), Überspringen (`updSkip`), Einstieg `updOpen` (aus `fwModal`), Wiedergabe (`repRender`, `updReplay`), DEV `updDev` ; v3.337 B5 CD-Laufwerk (`updPxyScene`, `updPxyEnd`, `updCdDrive`); v3.339 B10 3D-Scan (`updDpxScene`, `updDpxDraw`, `updDpxPixels`, `updDpxEnd`) ; v3.340 Finale (`updFinaleScene`, `updFinaleEnd`, `UPD_RIDDLE`) |
| `69-spielwiese.js` | SPIELWIESE (v3.277, Prototyp): Programm im Retro-PC – leere Vollbild-Fläche in `#view` (`playOpen/Close/Render`, `renderView` → `playRender`), Elemente erzeugen (`PLAY_KINDS`, `playAdd`, 🎲 ×10), verschieben, Pixelmonster holen, Battle Engine öffnen, letzte Szene (`S.ui.playLast`). CSS in `css/69-retro-pc.css` |
| `69-firewall.js` | FIREWALL (v3.238, Prototyp): Fehlversuch an Tagebuch/Finanzen/Fotoalbum → heimliches Frontkamera-Foto (`firewallFail` aus 63/84, `firewallCapture`, `firewallShot`), Alarm-Liste „Mehr → Firewall“ hinter der Geräte-Sperre (`firewallModal`, `firewallOk`), Hinweis an den Besitzer erst nach dem Entsperren (`firewallOwnerNote`). Daten `S.firewall`. Test `tests/firewall.test.js` |
| `69-papierkorb-entwuerfe.js` | PAPIERKORB, ENTWÜRFE & FENSTER-SCHUTZ (v3.221): `trashPut`/`trashRestore`/`trashModal`, `delAsk`, `draftSave`/`draftGet`/`draftDrop`, `modalDismiss`, `modalParentSet`, `modalGuard` |
| `70-patches-v2.60-v2.83.js` | v2.60: Rettung, Comeback, Tageszeiten, Wochenrückblick |
| `71-patches-v2.80.js` | v2.80: Sticker für Ei und Konsole (Bilddaten seit v3.312 in `src/data/sticker-images.json`, eingesetzt per `@include`) |
| `72-patches-v3.13-v3.23.js` | v3.13: Kampfring-Hintergrund für Gegner-Fenster |
| `73-patches-v3.24-v3.38.js` | v3.24: Zwei neue Pixelmonster – Elefant (Steppe) und Baum (Jahreszeiten) |
| `74-patches-v3.33-v3.50.js` | v3.33: Eigene Foto-Hintergründe „Bei dir“ – max. 3, von Anfang an frei |
| `75-patches-v3.51-v3.64.js` | v3.51: Reiter-Leiste als echte Spielkassetten mit Pixel-Cover |
| `76-deadlines.js` | v3.71: Fristen – Hinweise vor, an und nach dem Fälligkeitsdatum (Quests & Projekte) |
| `77-repeat-skip.js` | v3.91: Flexible Wiederholung (X× pro Woche, alle X Tage, monatlich, jährlich) & Überspringen / Verschieben |
| `78-wesen-fuchs-robo.js` | v3.162: Zwei neue Wesen – Fuchs (Element Mond) und Roboter (Element Technik) |
| `78-wesen-urzeit-haufen.js` | v3.302: Zwei neue Wesen – Dino (Element Urzeit) und Häufchen (Element Kompost) |
| `79-toy-tap.js` | v3.165: Spielzeug antippen  kleine, passende Mini-Animation |
| `80-sticker-sammlung.js` | STICKER: Sammelsets (`STK_SETS`, Erfolge + Set-Bonus), Belohnungs-Sticker (`stkRewardCheck`), Pixel-Look (`stkPixelImg`), Reaktion aufs Bekleben (`stkReact`) |
| `80-view-shop.js` | VIEW: SHOP |
| `81-view-more.js` | VIEW: MEHR |
| `82-look-editor.js` | AUSSEHEN & OUTFIT |
| `83-views-stats-diary-money-trophies.js` | STATISTIK & VERLAUF |
| `84-geraet-design.js` | v3.348: Gerät & Design (`designSheet`, klappbare Bereiche `dsFold`, eigene Fotos `dsPbgHtml`, Sticker-Sammlung, Pixel-Update) – vorher in `74-patches-v3.33-v3.50.js` |
| `84-view-settings.js` | EINSTELLUNGEN |
| `85-view-games.js` | SPIELE: `startGame`, `gameResult`, `setupGameCanvas` (Pixel-Regen liegt seit v3.316 in `85-spiele-regen.js`) |
| `85-spiele-kern.js` | v3.315: SPIEL-KERN für alle Minispiele: Sitzung (`gkBegin`/`gkEnd`, `gkNext` statt `requestAnimationFrame`, Doppelstart-Sperre), Bereit-/Pause-Schicht (`gkPause`/`gkResume`, Auto-Pause im Hintergrund), Statistik `S.gameStats` und Medaillen Bronze/Silber/Gold (`GAME_META`, `gkRecord`) |
| `85-spiele-register.js` | v3.327 (G1) + v3.328 (G2): SPIELE-REGISTER und GAMEBOARD (`gameBoardHtml`, `gameRowHtml`, `gameSpark`, Bereich „Spiele“ der Statistik); aus `GAME_META` + `PXY_GAME_LIST` + `GAME_RETIRED` (`gameRegistry`, `gameReg`), Altdaten-Zuordnung (`GAME_ALIAS`, `gameIdOf`), Auswertung (`gameEvents`, `gameBest`, `gameHistory`, `gamePlays`, `gameBoardData`) |
| `85-spiele-regen.js` | v3.316: PIXEL-REGEN (`gameCatch`, vorher in `85-view-games.js`): Fangen entlang des Fallwegs (`catchHit`), Tempo-Deckel, Serie mit ×2/×3 (`catchMult`/`catchGain`), Herz als Extraleben |
| `85-spiele-schnitt-hopser.js` | MINISPIELE (Andis Prototypen, v3.263): Pixel-Schnitt (Fruit-Slice, `gameSlice`) und Pixel-Hopser (Doodle-Hüpfen mit Neigung, `gameDoodle`); Rekorde `S.stats.bestSlice`/`bestDoodle` |
| `85-spiele-stick-bridge.js` | v3.309: STICK BRIDGE (`gameStickBridge`, ersetzt Pixel-Pong): Stock wachsen lassen, Brücke über den Abgrund, Pixelmon als Läufer mit Camping-Rucksack (`sbPack`/`sbRunner`), Inseln (`sbIsland`), roter „Perfekt“-Punkt; Rekord `S.stats.bestBridge` |
| `85-spiele-snake-lcd.js` | v3.313: SNAKE auf dem Gerätedisplay (`gameSnake`, durchsichtige Schicht über dem LCD von Ei/Konsole, Wischen/Steuerkreuz, `snkNew/snkStep`, Sperre außerhalb via `body.snakeplay`); Rekord `S.stats.bestSnake` |
| `86-lifecycle-onboarding.js` | LEBENSZYKLUS & ONBOARDING |
| `86-intro-vm.js` | INTRO „DAS LEERE GERÄT“ (v3.324, Story S2, Kapitel 0): erster Start im Retro-PC – Konsole, PIXEL-VM, Pixel-OS-Installation, „JETZT STARTEN“, Zoom in die Röhre, dann Onboarding (`introStart`, `introRun`, `introVm`, `introReady`, `introGo`, `introFinish`, `introNeeded`, `introActive`) |
| `87-dev-testprofile.js` | ENTWICKLER / TESTKONTO |
| `89-dev-aurora.js` | DEV: gemeinsame LCD-Geometrie (innere Glasfläche + Rundungen) für die noch nicht umgebauten Overlay-Effekte. |
| `90-loop-boot.js` | LOOP & BOOT |
| `91-dev-garden.js` | DEV-EFFEKT: Pixelblüte – ein kleines Stück Spielwelt wächst |
| `94-dev-crazy-events.js` | DEV-EFFEKTE: verrückte Mini-Ereignisse. Alle Zeichnungen bleiben im gerundeten LCD-Glas. |
| `95-dev-pixel-menu.js` | DEV-Testpult (v3.130): ein einheitliches Bedienfeld im Pixel-Reiter für alle Pixelmon-Inhalte. |
| `98-dev-pixel-content.js` | Pixelmon-Verhaltenskatalog: stabile IDs, Kategorie und Ausführung getrennt halten. |
| `99-dev-pixel-fx.js` | DEV PIXEL-FX · gemeinsames Toolkit + Laufzeit für Pixelmon-Animationen und -Reaktionen |
| `99-dev-pixel-reactions.js` | DEV Pixel-FX · REAKTIONEN (kurze, kontextbezogene Antworten des echten Pixelmons) |
| `99-dev-pixel-scenes.js` | DEV Pixel-FX · ALLTAGSSZENEN (9,2 s, mit Abschlusszeile des Pixelmons) |
| `99-dev-pixel-shellfx.js` | DEV: GEHÄUSE-FX-TOOLKIT (v3.156) |
| `99-dev-pixel-vfx.js` | Display-Effekte im Pixel-FX-System (v3.132+; Dateiname „vfx“, damit sie NACH 99-dev-pixel-fx.js lädt). Anleitung: ANLEITUNG-DISPLAY-EFFEKTE. |
| `99-dev-pixel-xfx-atomic.js` | DEV Pixel-FX · ☢️ ATOMIC APOCALYPSE |
| `99-dev-pixel-xfx-chickens.js` | DEV Pixel-FX · 🐔 HÜHNER-APOKALYPSE |
| `99-dev-pixel-xfx-illuminati.js` | DEV Pixel-FX · 👁️ DIE WAHRHEIT IST DA DRAUSSEN?!  (v3.170, Idee des Nutzers) – augenzwinkernde Verschwörungs-Parodie |
| `99-dev-pixel-xfx-monster.js` | DEV Pixel-FX · 👾 MONSTER-AUSBRUCH |
| `99-dev-pixel-xfx-power.js` | DEV-ANIMATION: ENERGIEÜBERLADUNG (v3.156) |
| `99-dev-pixel-xfx-slime.js` | DEV Pixel-FX · 🟢 SCHLEIM-INVASION |
| `99-dev-pixel-xfx-wurm.js` | DEV Pixel-FX · 🪱 VIRUS-WURM (v3.157, Idee des Nutzers – docs/99-todo.md Abschnitt 6) · v3.169: vier Ebenen |
| `99-pixel-life.js` | Pixelmon-Leben (v3.127): zentraler Verhaltens-Controller für Reaktionen und Alltagsszenen im Spiel. |
| `99-pixel-lifefx.js` | Pixelmon-Leben · Display-Effekte im echten Spiel (v3.158, Konzept docs/11 Paket A2 + A3) |
| `99-pixel-lifesoon.js` | Pixelmon-Leben · reagiert auf das, was du tust (v3.159, Konzept docs/11 Pakete A1 + A4 + Kategorie-Sprüche) |
| `99-pixel-stromschlag.js` | v3.262: STROMSCHLAG beim Einstecken des Ladekabels (`navigator.getBattery`, `chargingchange`) – Display-Animation `PFX_DEFS.stromschlag` (DEV: Reaktion „⚡ Stromschlag“), draußen `walkShockDraw`/`walkShockFilter` (Lichtbögen, Zittern, Ruß) |
| `99-polaroid.js` | POLAROID (v3.182 · Konzept D + Andis Idee „Mich juckt's“) |
| `99-quest-sign.js` | v3.143: Steuerkreuz ↓  „Was steht an?“ |

CSS v3.244: `src/css/66-fenster-bereiche.css` – Bereichs-Kopfzeilen für alle Fenster (`data-area` aus `modalPolish` in `40-ui-helpers.js`), Knopf-Rolle `okrole`, Leer-Zustände.
CSS v3.249: `src/css/67-geraet.css` – Gehäuse: Knopf- und Schriftzug-Kontrast (Variablen aus `shellContrast` in `43-view-pet.js`), ab v3.251 Gehäuse-Effekte und Charakter-Muster.
CSS Prototyp: `src/css/58-arena-kampf.css` – Arena-Bild antippbar, Boss-Auswahl und Vollbild-Kampf (`.akov`, `.akexit` = unsichtbare Verlassen-Fläche).

## CSS-Dateien (vollständig, v3.261)
Die Stylesheets werden in Dateinamen-Reihenfolge verklebt. Bisher nicht einzeln erwähnte Dateien:

| Datei | Inhalt |
|---|---|
| `00-fonts.css` | Schriften |
| `10-base.css` | Grundstile |
| `20-readable-layout.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `30-v2-components.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `40-game-world.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `50-v3-additions.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `51-tagebuch-seiten.css` | Tagebuch im Vollbild (`.sheet.dfull`), Blätterleiste, Bildergitter – v3.366 |
| `57-polaroid.css` | Polaroid-Foto |
| `60-quest-hud.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `61-repeat-skip.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `62-erziehen.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `63-photo-picker.css` | Grundstile / ältere Bereiche (siehe Kommentar am Dateianfang) |
| `64-fx-tv.css` | TV-/Display-Effekte |
| `65-welt-ausflug.css` | Außenwelt / Magischer Port: Overlay-Leinwand `#walkcv`, Zerstörungs-Ebenen `#czlayer` (25), `#czglass` (26), `#czburn` (0, hinter der App); (Battle Controller seit v3.298 in `65-welt-battle-pad.css`) |
| `65-welt-battle-pad.css` | Battle Controller (v3.298): Pad `#btlpad` im RPG-Look – Kopfzeile, Steuerkreuz, Kategorien/Liste, A-Knopf, Hinweiszeile |
| `66-pixel-update.css` | Pixel-Update (Diskette, Terminal im Shop) |
| `67-pxy-konsole.css` | PXY-Konsole (v3.296): Vollbild `#pxy`, Gehäuse, Steuerkreuz aus einem Stück, Nub, Symboltasten, Display mit Glas-Reflex; v3.300: Schultertasten, Vollbild-Knopf und Vollbild-Tasten |
| `69-retro-pc-intro.css` | Intro Kapitel 0 (v3.324): `#rpc.intro`, VM-Fenster `.ivm` (seit v3.325 auch vom Updater genutzt), Segment-Balken, Start-Knopf, Zoom `.izoom`, Phosphor-Blitz `#introflash`, Kurzfassung `.ifade` |
| `67-pxy-look.css` | PXY-Look (v3.344): `body.pxypet` – ganzer Pixel-Reiter dunkel, Systemschrift, runde Flächen; Vorschau/Kacheln des PXY-Bereichs in „Gerät & Design“ (`.pxydsprev`, `.dsf3`) |
| `67-pxy-modus.css` | PXY-Modus (v3.336): `body.pxymode` – Gerät als moderne PXY, CD-Regal-Nav (v3.337 echte CDs mit Glanz/Glitzer), `.pxybar`, `.pxyboot`, `.pxyfold`, `body.pxyin`, v3.338 `.pxyroom` |
| `68-geraet-design.css` | Gerät & Design (v3.348): klappbare Bereiche `.dsfold`, eigene Fotos `.dspbg`, Shop-Bereiche als kleine Knöpfe je Obergruppe `.shopcats/.shopcat/.shopcc` (v3.349), Hinweis-Karte `.shopds` |
| `67-pxy-politur.css` | PXY-Feinschliff Welle 4 (v3.351): eine gemeinsame Breite im Pixel-Reiter, moderne Hinweis-Punkte an CDs und Pflege-Knöpfen, Aufräumen-Knopf, Update-Funktionen-Kopf, lesbare Display-Blasen, dicke Pflege-Knöpfe wie das Steuerkreuz, Infozeile Entwicklung. Lädt nach `67-pxy-look/-modus` (Name bewusst so gewählt). |
| `68-einrichtung.css` | Welle 2 (v3.349): Aussehen-Reiter `.looktabs.lt3`, Muster-Leiste `.lkpat/.lkp/.lkpi`, Farbkasten vor dem Pfeil (`.lkfold`), Einrichtung/Onboarding `.obsheet/.obpro/.oblist/.obrow/.obsw`, Ei-Raster `.eggpick2`, Profil `.pfgrid/.pfsleep`, Quest-Raster `.sqgrid/.sqcat/.sqlist` |
| `66-ruhe-hinter-fenstern.css` | Welle 8 K1 (v3.367): hinter offenem Fenster (`body.mopen`) pausieren alle Dauer-Animationen von Ansicht und Leiste |
| `66-holzpferd.css` | Holzpferd (v3.335): `.hrs` (Wippen, Wegspringen `.hop`, Fund `.got`), still bei reduzierter Bewegung |
| `69-retro-pc-logbuch.css` | Logbuch (v3.333): `.logm-wrap`, `.loglist`, `.logrow`, Bericht-Karte `.logbuild`; v3.334 Desktop-Karte `.rbuild` |
| `69-retro-pc-updater.css` | Updater + Update-Szenen (v3.325): `#rpc.updbusy`, `#updskip`, rotes `!` (`.rdue`), Updater-Schirm `.updm`, Diskette am Laufwerk `.upddisk`, Laufwerkslampe, Schoner-Szene `.updsv`, Wiedergabe `.reprow`, Kopf-Hinweis `.updfndue` |
| `44-quests-clean.css` | Clean-Quests (v3.329): hell, Systemschrift, Präfix `.qc-`, Variablen `--qc-*`, Reiter-Symbol `.qc-nav` |
| `85-gameboard.css` | Gameboard (v3.328): Kopfkarte `.gbsum`, Zeilen `.gbrow`, Säulen-Verlauf `.gbspark`, Archiv `.gbarch` |
| `70-firewall.css` | Firewall-Minispiel |
| `71-krypto.css` | Privat-Fenster / Verschlüsselung (v3.255) |
| `72-kontrast.css` | v3.256: Kontrast der Knöpfe (WCAG), größere Tippflächen, reduzierte Bewegung |
| `73-quests-neu.css` | v3.257: Quest-Bereich neu (eckig, Kategorie-Köpfe, Tastatur-Tasten), Gehäusemuster-Kacheln |
| `74-mehr-kacheln.css` | v3.257: Reiter „Mehr“ – gleich hohe Kacheln mit Pixel-Motiven (erzeugt von scripts/mehr-motive.py) |
| `75-koepfe.css` | v3.257/v3.258: einheitliche Reiter-Köpfe, Vorlagen-Knöpfe, Aussehen-Stufe, Update-Funktionen, WILD-Knopf |
| `95-dev-pult.css` | DEV-Pult |
