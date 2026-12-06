# 21 – PXY-Konsole (Pixel-You-Handheld)

> **Name:** Die Konsole heißt überall **PXY** (Pixel You). „PSP“ ist eine geschützte Marke – nicht in Oberfläche, Code, Dateinamen oder Bildern verwenden.

> Stand v3.296. Code: `src/js/67-pxy-konsole.js`, Stil: `src/css/67-pxy-konsole.css`, Test: `tests/pxy-konsole.test.js` (ohne jsdom).
> Die PXY ist die **Vorbereitung für ein späteres Update**: Darauf laufen später Jump-and-Run-Spiele und ein Kart-Spiel mit eigener, größerer Grafik.

> **PXY-Modus (v3.336/v3.337, Story S5):** Seit Update 3 schaltet der Knopf „PXY“ zuerst den **PXY-Modus** ein (`67-pxy-modus.js`): modernes Gerät im Pixel-Reiter, Reiter-Leiste als CD-Regal mit echten, schillernden CDs, Pixelmon lebt normal weiter (v3.343); solange diese Vollbild-Konsole offen ist, hält das Pixelmon an (`simulate`). Im Modus heißt der Knopf „Spiele“ und öffnet diese Vollbild-Konsole wie bisher. Ab v3.338 gibt es im Modus den **Gaming-Room** (`67-pxy-gaming-room.js`): Szene im Display, Antippen des Bildschirms öffnet ebenfalls diese Konsole.

## 1. Was es ist

- Knopf **„PXY“** im Bereich **UPDATE-FUNKTIONEN** (unter den Bedürfnissen), direkt neben „Schoner“ (`updFnList` in `43-view-pet.js`). Sichtbar ab Update 3 (`pxyUnlocked()` → `storyUnlocked('pxy')`, Story-Tabelle `STORY_STEPS`, v3.323). Wer die PXY vorher schon geöffnet oder gespielt hat, behält den Knopf (`S.saga.flags.keep_pxy`, Migration v8).
- Öffnet eine **eigene Vollbild-Ansicht** `#pxy` am `<body>` (wie Schoner und Retro-PC). Ei und Konsole auf dem Pixel-Reiter bleiben unverändert.
- Solange sie offen ist: `body.pxyopen` → `screenCovered()` (`39-vorrang.js`) → im Hintergrund läuft nichts (Rang `cover`). Beim Öffnen werden laufende Szenen/Effekte beendet (`rpcQuietBehind`) und die Android-Leisten ausgeblendet (`saverSysBars`).
- **Schließen:** HOME-Taste, Android-Zurück (`appBack`, `74-patches-v3.33-v3.50.js`), Esc auf einer Tastatur.
- **Querformat:** In der Handy-App sperrt `pxyLock(true)` die Drehung auf Querformat (Capacitor `ScreenOrientation`). Beim Schließen stellt `applyOrient()` die eigene Einstellung wieder her. Klappt das Sperren nicht (Browser), dreht `pxyFit()` das Gehäuse im Hochformat um 90° (`_pxy.rot`, Klasse `#pxy.rot`); Finger-Wege und Neigung werden dann mitgedreht (`pxyLocal`, `pxyTiltMap(…, rot)`).
- Der frühere DEV-Schalter (dunkles Farbschema der ganzen App, `html.psp-mode`, `S.devPsp`) ist entfernt. Im DEV-Pult (Reiter System) öffnet „🎮 PXY öffnen“ jetzt die echte Konsole. Ein altes `S.devPsp` im Spielstand wird nicht mehr gelesen.

## 2. Gehäuse

Klavierlack-Schwarz nach dem klassischer Breitbild-Handheld, Entwurf in 700 × 304 Einheiten (`PXY_CFG.baseW/baseH`), skaliert per `transform`:

- oben **L/R**-Schultertasten (v3.300: flache, abgerundete Leisten in Gehäusefarbe, auf dem geraden Teil der Oberkante – nicht mehr silbern und über die Gehäuse-Rundung hinaus),
- links **Steuerkreuz** (ein Finger, Daumen kann rollen, Diagonalen) und darunter der **Analog-Nub**, Lautsprecher-Gitter,
- Mitte **Display** im schwarzen Rahmen, darunter **HOME · PXY · SELECT · START**,
- rechts die vier **Symboltasten** △ ○ ✕ □ (als SVG, gedämpfte Farben), grüne Strom-LED.

Alle Beschriftungen hell auf dunkel (Kontrast deutlich über WCAG AA). Gedrückte Tasten bekommen `.dn` (eingedrückt, dunkler). Bei „Animationen entfernen“ ohne Übergänge.

**Vollbild (v3.300):** Knopf oben links (`.pxyfs`) → `pxyFull()` setzt `#pxy.full`: Gehäuse, Schultertasten und Systemtasten verschwinden, nur das Display füllt den Bildschirm (`pxyScaleFull`, ganzzahlig, sonst so groß wie möglich). Der Knopf bleibt (halbtransparent) und beendet das Vollbild. Im Browser zusätzlich `requestFullscreen`. Im Vollbild liegt eine halbtransparente Tastenauswahl (`.pxyov`) über dem Display: ▲◀▶▼, ✕, □, △, START (gleiche Tasten-IDs wie sonst, daher kein Spiel-Umbau nötig). Die Tasten sind verschiebbar: Knopf ✥ (`pxyEdit`) → ziehen → Position und Größe in `S.pxy.pad[taste] = { x, y, s }` (x/y Bruchteile 0..1 des Displays, `pxyPadClamp`; Größe 0,6–1,8 per `scale`, `pxyPadScale`), Sichtbarkeit aller Tasten in `S.pxy.padOp` (0,3–1, `pxyPadOpacity`); Bedienfeld oben mittig mit zwei Reglern; ↺ (`pxyPadReset`) setzt zurück. **Analog-Stick im Vollbild (v3.304):** Spiele mit `stick: true` in `PXY_GAME_LIST` (aktuell Pixel Racing) bekommen im Vollbild statt ▲◀▶▼ einen runden Analog-Stick (`.pxyst`, Klasse `#pxy.stick` wird in `pxyRun` gesetzt, in `pxyStopGame` entfernt). Er liefert die Achsen wie der Nub (`pxyAxis()`, Totzone 0,1) und löst ab halbem Ausschlag zusätzlich die Richtungstasten aus (Menüs, ▼ = Bremse). Er ist wie die anderen Tasten verschieb- und skalierbar (`S.pxy.pad.stick`, Bearbeiten-Modus, Anzeige „STICK“) und wird mit ↺ zurückgesetzt. HOME/SELECT/L/R gibt es nur im Normalmodus; zusätzlich Gamepad/Tastatur und Tippen ins Display.

## 3. Display (Zeichenfläche)

| | Größe | Zweck |
|---|---|---|
| `#pxycv` | **480 × 272** (Breitbild 30:17) | feine Grafik, Hintergründe, Text |
| Pixel-Ebene (`pxyGameCtx()`) | **240 × 136** | Pixel-Art; `pxyPresent()` zieht sie **ganzzahlig 2×** auf das Display |

- Die Zeichenfläche ist **fest** und wird **nie** aus der Bildschirmgröße berechnet (gleiche Regel wie Arena 320 × 256, `docs/02-architektur.md`). Die Anzeige skaliert per CSS mit `image-rendering: pixelated`.
- `pxyScale(w, h, dpr)` wählt den Gehäuse-Maßstab so, dass das Display eine **ganze Zahl Gerätepixel je Pixel der Pixel-Ebene** bekommt (sonst wären Pixel unterschiedlich breit, vgl. `docs/99-todo.md` „Pixel-Treue“). Dafür wird die PXY höchstens ein paar Prozent kleiner.
- Spiele können also ohne Umbau größere Grafik (480 × 272) und eigene Hintergründe tragen.
- Platzhalter: `pxyWallpaper()` – ruhiger Blauverlauf mit Lichtbändern und „PXY“. Wird **einmal** gezeichnet, ohne Schleife. START lässt das Bild kurz aufleuchten.

## 4. Glas-Spiegelung (Neigung)

- `deviceorientation` (beta/gamma) → `pxyTiltMap` (Achsen je Bildschirm-Drehung) → relative Neigung zur Ruhelage → `pxyLowPass` (Glättung) → `pxyGlareCss` → `transform`/`opacity` eines Lichtstreifens `.pxyglare` über dem Display. Dazu ein fester, schwacher Glanz `.pxygloss`.
- **Dezent:** Deckkraft `glareMin` 0,05 bis `glareMax` 0,16; Weg höchstens `shiftX/shiftY` % (alles in `PXY_CFG`). Die Ruhelage wandert langsam mit (`recenter`): Hält man das Handy anders, beruhigt sich der Reflex wieder.
- **Akku:** Der Sensor ist nur angemeldet, solange die PXY offen **und** sichtbar ist (`visibilitychange`). Gezeichnet wird nur, solange sich etwas ändert (`requestAnimationFrame` stoppt unter `eps`). Nur `transform`/`opacity` → kein Neuzeichnen des Displays.
- **Aus:** Schalter `S.settings.pxyGlare` (Einstellungen → Gerät, **fehlt = an**, `!== false`) oder „Animationen entfernen“ (`pfxReduced`). Dann `#pxy.still`: fester, ruhiger Reflex, kein Sensor.

## 5. Tasten und Belegung

Ein Eingabe-Modell für **Touch, Tastatur und Bluetooth-Gamepad** – Spiele fragen nur dieses Modell ab:

- `pxyKey(k, down, src)` – setzt den Zustand (doppelte Meldungen zählen einmal), meldet an Zuhörer und an das laufende Spiel.
- `pxyDown(k)` – ist die Taste gedrückt?
- `pxyAxis()` – `{x, y}` −1..1: Nub bzw. Gamepad-Stick, sonst das Steuerkreuz.
- `pxyOnInput(fn)` – Zuhörer `fn(k, down, src)`, gibt eine Abmelde-Funktion zurück.

| Taste | id | Bedeutung in Spielen | Gamepad | Tastatur |
|---|---|---|---|---|
| ▲ ▼ ◀ ▶ | `up` `down` `left` `right` | Bewegen; ▲ Springen, ▼ Ducken | Kreuz 12–15 | Pfeile / WASD |
| ✕ | `cross` | Springen / Bestätigen / Gas | 0 (A) | K, Enter |
| ○ | `circle` | Zurück / Abbrechen / Bremse | 1 (B) | L |
| □ | `square` | Angriff / Item benutzen | 2 (X) | J |
| △ | `triangle` | Menü / Item wechseln | 3 (Y) | I |
| L / R | `l` `r` | Wechseln / Drift | 4/6, 5/7 | Q / E |
| SELECT | `select` | Ansicht / Karte | 8 | Shift |
| START | `start` | Pause | 9 | Leertaste |
| HOME | `home` | PXY schließen (beim Loslassen) | 16 | Esc |
| Nub | – | analog über `pxyAxis()` | linker Stick | – |

Tastenklick leise (`keyClick`, Ruhezone beachtet), kurze Vibration nur bei `S.settings.vib`. Das Gamepad wird nur abgefragt, solange eines verbunden ist (`pxyGpStart/pxyGpPoll`).

## 6. Spiele (v3.299)

Die PXY öffnet mit dem **Startbildschirm** (`67-pxy-spiele.js`): Kacheln, ◀ ▶ oder L R wählen, ✕/START startet, HOME schließt die Konsole (im Spiel: HOME = zurück zum Startbildschirm). Die letzte Kachel „BALD MEHR“ ist ein Platzhalter.

**Aufbau – ein Spiel = ein Ordner:**

| Ort | Inhalt |
|---|---|
| `tools/games/<id>/game.json` | Steckbrief: `id`, `name`, `libs` (z. B. `["three"]`), `entry` |
| `tools/games/<id>/src/` | Quellcode (TypeScript), Einstieg ruft `pxyRegisterGame(id, def)` auf |
| `tools/games/<id>/assets/` | Modelle/Bilder – liegen nur hier; `scripts/build.js` kopiert sie nach `www/games/<id>/assets/` |
| `tools/games/libs/<lib>.js` | gemeinsame Bibliothek (einmal geladen, für alle Spiele) |
| `src/games/<id>/game.js`, `src/games/lib/<lib>.js` | **fertig gebaut und eingecheckt** (der GitHub-Bau braucht kein npm für Spiele) |
| `PXY_GAME_LIST` in `67-pxy-spiele.js` | Eintrag für den Startbildschirm (id, Name, Untertitel, libs, Kachelfarben) |

Bauen: `cd tools/games && npm install && npm run build` (oder `node build.mjs pixel-racing`, `--dev` = lesbar). Danach wie immer `node scripts/build.js`. Lizenzen der Fremdteile: `src/games/THIRD-PARTY.md` (three.js MIT, Kenney-Modelle CC0).

**Schnittstelle (`api` im Spiel):** Tasten wie oben (`down`, `axis`, `key`-Rückruf), eigenes Bild einhängen (`mount(el)` – liegt im Display unter Glas und Reflex), `petName()`, `petLine()` (Linie des Pixelmonsters, v3.303), `petFace(size)` (Pixelmonster als Pixel-Bild), `rivals(n)` (deine aktiven Gegner zuerst, `boss: true`, dann die Gewohnheits-Bosse ohne Sucht-Monster; je mit `face(size)`), `store.get/set` (eigener Speicher `S.pxy.games[id]`, max. 20 KB), `reward({coins, fun, xp, score})` (Münzen im täglichen Minispiel-Limit), `sound()`/`volume()`/`reduced()`, `asset(pfad)`, `quit()`.

**Neues Spiel hinzufügen:** Ordner `tools/games/<id>/` mit `game.json` anlegen → bauen → Eintrag in `PXY_GAME_LIST` → `tests/pxy-spiele.test.js` prüft automatisch, dass Liste, Quelle und Bau zusammenpassen.

### 6.1 Pixel Racing

Kart-Rennen im Pixelmon-Universum auf dem **Pixelwald-Ring** (rund 860 m). Bild in 240 × 136 (GROB) oder 480 × 272 (FEIN) mit Retro-Filter (Farbstufen, Bayer-Raster, Vignette, Tempo-Streifen).

- **Fahrer (ab v3.303):** 3D-Pixelmon statt Tierkostüm – du fährst mit der Linie deines Pixelmonsters (`api.petLine()`), die Gegner sind die übrigen Linien der Reihe nach. **Keine Bosse und keine Kronen mehr.** Die Figuren sind dieselben wie in 3DPX (`kart/pixelmonDrivers.ts`, Kopie von `dpxMakeDriver` in `67-3dpx-viewer.js` – bei Änderungen an den 3D-Modellen beide Stellen angleichen); Fahrerfeld in `kart/roster.ts`, Einbau in `kart/kartModel.ts`. Die Tierkostüme der Asset-Bibliothek bleiben ungenutzt im Code.
- **Welt:** eigener Himmel (zwei Monde, Polarlicht, Sterne, vier Stimmungen: Sternendämmerung, Glutnacht, Bonbon-Morgen, Zauberhimmel), Sternen-Asphalt, Regenbogen-Randsteine und -Bogen, Riesenpilze, Zauber- und Kristallbäume, schwebende Inseln mit Wasserfällen nach oben, Geisterschiffe, Riesen-Würfeltiere am Horizont, hüpfende Fans, Sternensee mit Piratenbucht, Pilz-Kathedrale, Glühwürmchen (`track/scenery.ts`, `render/environment.ts`).
- **Leistung:** Modelle werden beim Laden „gebacken“ (`world/bake.ts`): einfarbige Teile wandern als Eckfarbe in einen gemeinsamen Topf, Wiederholtes wird instanziert, Einzelstücke verschmolzen. Richtwert im Rennen: ca. 200–300 Zeichenaufrufe inkl. Schatten.
- **Menü:** PIXELPOKAL (Rennen), ZEITJAGD (gegen die Uhr und deinen Geist), OPTIONEN (Runden, Gegner, Stärke, Himmel, Kamera, Pixel GROB/FEIN, Auto-Gas), ZUR PXY.
- **Kamera „Kostüm-Blick“:** Blick aus dem Kostüm (Kostüm unsichtbar, auch beim Zurückschauen); die Kamera nutzt `body.updateWorldMatrix(true, false)`, weil das Kart-Modell erst beim Rendern seine Weltmatrix bekommt.
- **Steuerung:** ✕ Gas, □ oder ▼ Bremse, Nub/Kreuz lenken (im Vollbild: Analog-Stick, nach unten = Bremse), L Blick zurück, △ zurücksetzen, SELECT Kamera, START Pause.
- **Belohnung:** 8–30 Münzen je nach Platz (im Tageslimit der Minispiele), Bestzeit im Spiel-Speicher.

### 6.2 Pixel Runner (v3.307 als „Pixel Hopper“, angezeigter Name seit v3.323; ID bleibt `pixel-hopper`)

Zweites Spiel: Endlos-Läufer in **drei Spuren** (Original „Super Hopper“ von Andi, auf Pixel You umgestellt). Quelle `tools/games/pixel-hopper/src/` (`pxy-main.ts` Ablauf, `hud.ts` Menüs/HUD mit Präfix `ph-`, `sfx.ts` Töne); Renderer, 3D-Figur und Typen kommen aus `tools/games/pixel-racing/src/…`.

- **Figur:** dein Pixelmonster (`buildPixelmonRacer(api.petLine())`), blickt nach vorn; **Hindernisse:** deine Gegner (`api.rivals(8)` → Gesicht als Billboard, bei Treffer erscheint der Name); **Sterne** +25 m.
- **Steuerung:** ◀ ▶ Spur (auch Nub/Stick, sie lösen Richtungstasten aus) · ✕ / ▲ Sprung · ▼ schnell landen · START/○ Pause.
- **Welt:** fünf Themen (BONBON, NEON, ABENDROT, MINZE, MITTERNACHT), Bild in GROB (240 × 136) oder FEIN (480 × 272), Menüpunkt PIXEL.
- **Belohnung/Speicher:** `api.reward({coins: 3 + m/50 (max 30)})` ab 30 m; `api.store` = `{ best, pixel }`.
- Bauen: `cd tools/games && node build.mjs pixel-hopper --skip-libs` (oder normal mit `npm install && npm run build`).

## 7. Offen

- Freischaltung an ein Pixel-Update koppeln (aktuell immer sichtbar).
- Lautstärke-/Helligkeitstasten gibt es bewusst nicht.

## 8. Änderungen v3.306

- Symboltasten tiefer, Strom-LED darüber; HOME rund mit Haus-Symbol; Nub-Fläche größer (`nubR` 30, Ring `::before`); Nub und Vollbild-Stick (150 px) lösen zusätzlich Richtungstasten aus (`mkDirs`).
- Vollbild: SELECT-Taste links neben START (`.pxyob.select`).
- Wechsel Vollbild ↔ Normal: `#pxy.swap` (`pxySwap`), `#app`/`nav` bei `pxyopen` unsichtbar, Resize-Handler pausiert.
- Startmenü: Cover-Kacheln 106 × 150, Pixel Racing mit eigenem Cover (`pxyCoverRacing`).

## 9. Änderungen im Sammelauftrag (v3.361–v3.367)
- **Fenster im PXY-Look (v3.361/362):** Baden- und Klo-Fenster sowie die Werkzeug-Auswahl (`toolPick` → `themeSheet('bath'|'klo')`) haben im PXY-Modus einen eigenen dunklen Stil (`67-pxy-look.css`, `40-game-world.css`). Regel (Andi): Fenster, die im Pixel-Reiter auftauchen, bekommen im PXY-Modus den PXY-Look.
- **PXY-Leiste (v3.361):** „Gaming-Room · Spiele · PXY beenden“ sitzt direkt unter der Konsole (`pxyModeBar()` vor den Bannern).
- **Ein-/Ausschalten (v3.364, D-018):** nur mit dem Pixelmon im Gerät (`pxyNeedHome` holt es sonst über den Port zurück). Die Animation nutzt die echten Pixel an der echten LCD-Position (`pxyPetPixels`), das echte Pixelmon ist währenddessen ausgeblendet (`pxyPetHidden`) und eingefroren (`pxyPetHold`).
- **CD in der Leiste (v3.365):** startet im bisherigen Tempo und läuft sanft auf CD-Tempo hoch (`pxycdup` 2,4 s, dann `pxycdfast` 0,5 s je Umdrehung), ohne Ruck beim Übergang.
- **Ruhe hinter Fenstern (v3.367):** CD-Drehen und Glitzer pausieren, solange ein Fenster offen ist.
