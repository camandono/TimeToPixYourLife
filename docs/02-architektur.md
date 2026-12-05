# Architektur kompakt – PixelYou in 5 Minuten

> Diese Datei fasst die Architektur zusammen. Die Dateikarte steht in `docs/03-dateien-und-bau.md` (Abschnitt 10). Hier steht das Denkmodell, damit du schnell orientiert bist.

---

## 1. Was ist das?

Habit-Tracker im Pixel-Look (Deutsch). **Vanilla JS, kein Framework, kein Bundler, kein `import`/`export`.**

Der Quellcode in `src/` wird von `scripts/build.js` zu **einer** Datei `www/index.html` zusammengesetzt (CSS + JS + Schriften als Base64). Capacitor packt diese Datei als Android-App (`.github/workflows/build-apk.yml`). Alles läuft offline, Daten liegen in `localStorage` (Kern) und IndexedDB (Fotos, Ereignisse).

---

## 2. Das wichtigste Denkmodell: ein einziges Skript

- Alle `src/js/*.js` werden **nach Dateinamen sortiert hintereinandergeklebt** (`NN-name.js`). Es ist ein Skript, ein globaler Scope.
- Es gibt **einen globalen Zustand `S`** (Spielstand) und ~650 globale Funktionen. Dateien rufen sich gegenseitig direkt auf.
- **Bei doppelt definierten Funktionsnamen gilt die LETZTE Definition** (Funktionsdeklarationen werden gehoben). Die frühere ist toter Code.
  Die `7x`-Dateien sind spätere Nachträge, die frühere Funktionen ersetzen. Welche Definition lebt:
  `grep -n "^function NAME" src/js/*.js | tail -1`. Die bekannten Doppeldefinitionen stehen in `scripts/lint-baseline.json`.
- Zusätzlich gibt es 18 `window.x = function …`-Wrapper (Altlast; v3.318 hat 11 davon in ihre Originalfunktionen gefaltet; z. B. `openModal`, `closeModal`; `renderView` (seit v3.98) und `onLcdDown` (seit v3.99) sind wieder je eine einzige Funktion). Für `boot` gibt es stattdessen **Hooks** (siehe 5).

---

## 3. Dateikarte (Nummer = Ladereihenfolge)

| Präfix | Inhalt |
|---|---|
| `00–01` | Grundlagen: strict mode, Dev-Zeitreise, Hilfsfunktionen (`$`, `esc`, `clamp`, …) · `01`: `logErr`, Fehlerprotokoll, `hooks` |
| `10–14` | Daten: Kategorien, Gegner, Sprites, Items, Monster-Linien |
| `20–24` | Zeichnen: Pixel-Engine, Monster, Hintergründe, Gegner, Wesen, Item-Grafiken |
| `30–35` | Kern: Zustand `S` (`load`/`save`), Audio, Erinnerungen, Simulation/XP, LCD-Display, Pflege |
| `40–46` | UI + Hauptansichten: UI-Helfer, Spiellogik, Kopf/Navigation, Monster-, Quest-, Arena-Ansicht, Deko & Extras |
| `50–54` | Statistik, Tagebuch, Schrittzähler, Garten, Lebenskalender, Backup & Widget |
| `60–64` | Fokus-Modus, Snake, Tricks/Kuscheln, Sprechblasen, Tagebuch-Sperre, Finanzen, Wetter, Hilfe, Berechtigungen, Sounds |
| `65` | Außenwelt (Magischer Port, Spielzeug, Battle Controller, Portal) und Zerstörung: 8 Bausteine `65-welt-zerstoerung-*.js` + Ablauf `65-welt-zerstoerung.js` |
| `70–76` | Nachträgliche Erweiterungen/Patches (in Reihenfolge belassen!) |
| `78` | Neue Wesen Mondfuchs + Mega-Roboter (`78-wesen-fuchs-robo.js`, v3.162), Dino + Häufchen (`78-wesen-urzeit-haufen.js`, v3.302) |
| `80–89` | Ansichten: Shop, Mehr, Aussehen-Editor, Statistik/Geld/Erfolge, Einstellungen, Spiele, Lebenszyklus, Entwickler |
| `90` | Haupt-Schleife und Start (Boot) |
| `98–99` | Pixelmon-Verhaltenskatalog (98) und Pixel-FX: Toolkit, Reaktionen, Alltagsszenen, Display-Effekte (99) |
| `99-quest-sign.js` | Quest-Schild (Steuerkreuz ↓): Pixel-FX `quest-sign`, Sprechblase, Sprung ins Quest-Fenster |

**Wichtig:** Neue Dateien einfach als `src/js/NN-name.js` anlegen (Nummer = Reihenfolge) und bauen. Kein weiterer Eintrag nötig.

**Ladereihenfolge & `let`/`const` (v3.239):** Alle Dateien laufen als ein Skript. Eine `let`/`const`-Variable ist erst ab ihrer Zeile benutzbar – davor wirft jeder Zugriff „Cannot access … before initialization“ (auch `typeof`). Spätere Dateien (`95`–`99`) deklarieren z. B. `_pfx`, `PFX_DEFS`, `_life`. Alles, was **beim Laden** schon läuft (Schleifen, Timer, `startApp()`), darf deshalb nicht davon abhängen: `renderLoop` in `90-loop-boot.js` startet per `setTimeout(renderLoop, 0)`, also erst nach dem Laden aller Dateien. Neue Dauer-Schleifen genauso starten. Deklaration **nicht** in eine frühere Datei verschieben – einzelne Tests laden nur ausgewählte Quelldateien (`tests/pixel-life.test.js`) und bräuchten sie dann dort.

---

## 4. Der Spielstand `S`

Definiert in `defaultState()` (`src/js/30-state.js`). Wichtige Teile:

- `pet` (aktuelles Monster, Bedürfnisse in `pet.st`), `hotel`/`graves` (weitere/verstorbene Monster)
- `habits` (Quests), `foes` (Arena-Gegner)
- `inv`/`owned`/`deco`/`decoPos` (Besitz), `upgPos`/`upgHide` (Upgrade-Plätze im Zimmer)
- `coins`, `stats`, `settings`, `ui` (aktiver Reiter, Filter), `traits` (Charakter – gehört dem Nutzer)
- `events`, `photos`

**Ereignisprotokoll** `S.events`: jede Aktion ruft `track('art', {...})` auf (max. 40.000). Statistik und Serien werden daraus berechnet.

**Speicherorte:**
| Schlüssel | Inhalt |
|---|---|
| `KEY` (`pixelyou_v1`) | Kern des Spielstands (ohne Ereignisse/Fotos) |
| `KEY_ev` / `KEY_ph` | Ereignisse / Fotos (IndexedDB, sobald Marker `KEY_idb` = `1` steht; sonst `localStorage`) |
| `KEY_idb` | Marker `'1'`: Ereignisse/Fotos liegen in IndexedDB |
| `KEY_prev` (+ `_prevat`) | Sicherheitskopie, höchstens alle 30 Min. |
| `pixelyou_errlog` | Fehlerprotokoll (Ring-Puffer, 60 Einträge) |

**Speichern:** `save()` (verzögert, 250 ms) oder `saveNow()`; ab v3.282 zusätzlich `flushAll()` beim Minimieren und alle 30 s. **Laden:** `load()` → `applySaved()` → `runMigrations()`.

Neue einmalige Umbauten → Eintrag in `MIGRATIONS` + `SCHEMA_V` erhöhen.

---

## 5. Ablauf

**Start** (`src/js/90-loop-boot.js`): `load()` → `boot()`. `boot()` = `hooks.runBefore('boot')` → `bootCore()` → `hooks.runAfter('boot')`.
Neue Start-Erweiterungen: `hooks.before('boot', fn)` / `hooks.after('boot', fn)`.

**Laufzeit:** `setInterval` 120 ms → `FRAME++` und `render()` (LCD-Canvas, nur auf dem Pixel-Reiter); `setInterval` 15 s → `slowTick()` (`simulate()`, Fokus, Ausflüge, Geburtstage, Besucher, Schritte, Bedürfnis-Hinweise, alle 4 Ticks `save()`).

**Zeit:** `simulate()` rechnet die Bedürfnisse in 10-Minuten-Schritten bis „jetzt“ nach – seit v3.255 in einem Zug (höchstens 30 Tage), mit Urlaubsschutz (7 Tage nur geschwächt), Schutz gegen zurückgestellte Uhr und testbarem Zufall (`simRand`/`SIM_RNG`). „Tag“ = `dkey()` (berücksichtigt `S.settings.dayStart`).

**Zeichnen:** Fünf Reiter (`TABS`): `pet`, `quests`, `arena`, `shop`, `more`. `S.ui.tab` bestimmt den Reiter. `renderView()` baut die Ansicht als HTML-String, setzt sie in `#view` und bindet danach Klick-Handler. Dialoge: `openModal()` / `closeModal()`. Meldungen: `toast()`.

**Scroll-Lage beim Neuaufbau (v3.289):** `renderView()` und `openModal()` bauen bei jedem Tipp alles neu auf. Das angetippte Element wird deshalb vorher gemerkt und danach an derselben Bildschirm-Stelle gehalten (`viewAnchorGet`/`viewAnchorKeep`, `modalAnchorGet`/`modalAnchorKeep`; die Fenster-Nachkorrektur stoppt, sobald gescrollt wird). Listen mit Auswahl (z. B. `starterQuests`) schalten Haken und Zähler direkt um, statt `draw()` neu aufzurufen. Auf `#view`, `.sheet`, `#mbody` ist `overflow-anchor:none` gesetzt.

**Vollbild-Leinwand (v3.289):** Overlay-Leinwände über der ganzen App immer als `position:fixed; inset:0; width:100%; height:100%` (nicht `100vw/100vh`) und Pixelgröße aus `innerWidth × innerHeight` – nie aus `screen.*`. Hoch-/Querformat und Fenstergröße über die Fensterbreite erkennen, Handy-Ränder über `screenFrame()`.

**Querformat-Support (v3.294):**
- **CSS:** `src/css/76-querformat.css` – zentrale Media Queries `@media (orientation:landscape) and (max-height:500px):not([data-orient="portrait"])` für Handys, separate Regeln für Tablets/Foldables (`min-width:600px`) und sehr schmale Handys (`max-height:360px`)
- **CSS Variable `--dev-w`:** ersetzt `min(372px,94vw)` in `10-base.css` und `30-v2-components.css`; Portrait-Wert in `:root`, Querformat-Wert `--dev-w-landscape` berechnet aus verfügbarer Höhe (100dvh minus Safe-Areas minus Nav-Höhe)
- **Alle `vh` → `dvh` mit `vh` Fallback** + `env(safe-area-inset-*)` für Notches/Home-Indikator (20-readable-layout.css, 50-v3-additions.css, 57-polaroid.css, 65-welt-ausflug.css, 95-dev-pult.css, 76-querformat.css)
- **JS:** `src/js/02-resize-handler.js` – debounced Resize/Orientation-Handler (~150ms), aktualisiert `--dev-w`, triggert `walkScan` (Walk-Ausflug), `akSize` (Arena), `PSKY` (Screensaver), schließt Tooltips/Popovers, dispatcht `py:resize` / `py:orientchange`
- **Arena:** feste 320×256 interne Auflösung (`IW`/`IH` in `45-arena-kampf.js`), CSS-Transform-Skalierung
- **Portrait-Override:** `[data-orient="portrait"]` auf `<html>` deaktiviert ALLE Querformat-CSS-Regeln (Einstellung „Nur Hochformat“, Step 5)

---

## 6. Wo ändere ich was?

| Aufgabe | Ort |
|---|---|
| Neues Item/Shop-Angebot | `src/js/12-data-items.js` / `14-…`, Grafik in `24-…` |
| Neue Quest-Kategorie | `CATS` in `src/js/10-data-categories-enemies.js` |
| Neues Feld im Spielstand | `defaultState()` in `src/js/30-state.js` (+ `MIGRATIONS`, `SCHEMA_V`) |
| Neuer Reiter-Inhalt | `viewXxx()` in `src/js/43–45` / `80–81`, Reiter in `TABS` (`42`) |
| Einstellung hinzufügen | `src/js/84-view-settings.js` + Standardwert in `defaultState().settings` |
| Neue Funktion | Passendes Fachmodul oder neue Datei `NN-name.js`; **keine neue Patch-Datei** |
| Bestehende Funktion ändern | Dort, wo die **lebende** (letzte) Definition steht |
| Version erhöhen | Text „Pixel You · Version x.y“ in `src/js/84-view-settings.js` |

---

### Zentraler Takt (v3.243)
`02-takt.js`: Bild-Schleifen über der App melden sich mit `taktAdd(id, fn)` an (Ausflug `walk`, Spiel-Blase `bub`, Spielzeug `toys`, Reiter-Animation `reiter`) und mit `taktDel(id)` ab. Neue Schleifen bitte genauso – kein eigener `requestAnimationFrame`. `taktRect(el)` statt `getBoundingClientRect`, wenn mehrere Module dasselbe Element im selben Bild messen.

### Vorrang + „Nutzer arbeitet“ (v3.243)
Eingaben nur noch über `39-vorrang.js` (`vrInput`, `vrOnInput(fn)`); `vrUserBusy()` sagt, ob der Nutzer gerade dran ist. Draußen: Ruhe-Modus (`WALK_CALM`), Quest-Jubel unterbricht Spaß. Zustandswechsel der Figur über `walkSet(o, st, data)`.

### Bildschirm aus = still (v3.242)
`31-bildschirm-aus.js` hängt EINE Sperre an `navigator.vibrate` (eigene Eigenschaft, tut bei verborgener App nichts) statt ~20 Aufrufstellen zu ändern; `sfx()` und `psOk()` brechen bei `document.hidden` ab, `audio()` weckt den angehaltenen AudioContext dann nicht auf. Bewusste Ausnahme von „keine Wrapper“ (kein `window.x = function`).

### Zerstörung draußen (v3.242, modular seit v3.274)
Echte Elemente werden nur über inline `transform`/`filter`/`clip-path` verändert (vorher gemerkt) und Kopien liegen in `#czlayer`. Solange `czHold()` gilt, wird die Pixel-Ansicht nicht neu gebaut (`90-loop-boot.js`) und der Rücksprung nach langer Pause (`73-…`) wartet.

Der Code ist auf **9 Dateien** `src/js/65-welt-zerstoerung*.js` verteilt – Ladereihenfolge = Dateiname, ein gemeinsamer Scope (kein `import`/`export`, kein `window.x = …`). Die Funktionen sind **1:1** aus dem letzten funktionierenden Stand (v3.271) verschoben; neu ist nur die Material-Reaktion.

| Datei | Verantwortung |
|---|---|
| `65-welt-zerstoerung-actions.js` | Die 19 Aktionen `CZ_DO` (je `{ dur, start, step, draw? }`), `czCast`, `czExtraBoom`, `czBoom` |
| `65-welt-zerstoerung-config.js` | `CZ_CFG`, `CZ_WILD`, `CZ_SEL`, `CZ_ACTS`, `CZ_NAMES`, `CZ_SAY`, `CZ_DMG`, `czE`, `czR`; Material-Reaktionen `CZ_MAT`/`CZ_MAT_ACT`, `czMatCfg` |
| `65-welt-zerstoerung-dom.js` | `czRec`, `czNudge`, `czRecApply`, `czRecReset`, `czDeepClone`, `czLayer` |
| `65-welt-zerstoerung-draw.js` | `czDraw` (Ebenen `under`/`over`), Werkzeuge, Tiefe/Glut, Laser-Spuren, Glas-Sprünge, Schatten, `czPetFilter`, Beben `czQuake*` |
| `65-welt-zerstoerung-geometry.js` | Polygone und Lage: `czPolyRect`, `czPolyArea`, `czPolySplit`, `czPolyCss`, `czPartFrame`, `czToLocal`, `czToScreen`, `czPointIn` |
| `65-welt-zerstoerung-parts.js` | Schadensgedächtnis: Teile, `czSlice`, `czShatter`, `czCut`, `czCutV`, `czMatOnCut` |
| `65-welt-zerstoerung-physik.js` | Starrkörper der Bruchstücke (`czPiecePhys`, `czRestCheck`, `czMaterial`, `CZ_MTL`) |
| `65-welt-zerstoerung-targets.js` | Farbe/Art, `czTargets`, `czSemanticLayer`, `czPickTarget`, `czPlatsFor`, `czSurf`, `czForm` |
| `65-welt-zerstoerung.js` | Ablauf: `czCanStart`, `czStart`, `czTick`, `czNextAct`, `czWorld`, `czFx`, `czIgnite`, `czRestore`, `czCleanup`, Anmeldung (`chaosmini`, `cz_*`) |

**Material-Reaktion (v3.274):** `czMaterial(el)` (Physik) liefert Kunststoff/Karte/Glas/Metall, `czMatCfg(material, aktion)` die Reaktion: `czShatter` skaliert die Stückzahl (`shatterK`), `czSlice` ruft `czMatOnCut` (Funken, Fasern, Glas springt weiter), `czIgnite` nimmt die Feuer-Zähigkeit (`fireHp`). Die aktuelle Aktion steht in `C.actId`. Neue Reaktion = Wert in `CZ_MAT` + Auswertung an einer dieser drei Stellen – die Aktionen bleiben unverändert.

Tests laden alle Module zusammen über `tests/helpers/zerstoerung-src.js`; `tests/zerstoerung-module.test.js` prüft, dass alles, was andere Dateien aufrufen (z. B. `czDraw` – die Aufrufer prüfen nur `typeof`), wirklich existiert.

### Sprüche mit Gedächtnis (v3.248)
`62-sprueche.js`: Sprüche immer über `petSayFrom(key)` bzw. `sayPick(key, liste)` wählen – das merkt sich je Topf die letzten Sätze (`S.sayMem`). Platzhalter `{name}`/`{pet}` füllt `sayFill`. Neue Anlässe in `sayContexts`, Gesprächigkeit über `talkLvl()`.

### Hintergrund-Leben (v3.250)
`28-hintergrund-leben.js`: Nach `drawBG` ruft das Display `bgLife(ctx, id, FRAME)` – erst Jahreszeit-Schneekappen (`bgSeasonGround`), dann Tageszeit-Licht pro Pixel (`bgShade`, Art aus `BG_KIND`), dann bewegte Ebenen (`BG_LIFE` → `BG_FX`). Neue Hintergründe: Zeichnung in `BG_DRAW`, Art in `BG_KIND` eintragen (sonst „draußen“), optional Ebenen in `BG_LIFE` und Ort in `BG_THEME` (62). Nie im LCD-Modus.

### Gehäuse-Effekte (v3.251)
`deviceMarkup` setzt `data-shell` (Gehäuse-id) und `data-night`; die Schicht `.shellfx` wird nur per CSS gestaltet (`67-geraet.css`). Neues Gehäuse mit Effekt = Eintrag in den Daten + eine CSS-Regel `.device[data-shell="…"] .shellfx`. Kontrast der Knöpfe kommt aus `shellContrast`.

### Upgrades und Sticker (v3.252/v3.253)
An Stellen, an denen ein Upgrade WIRKT, `upgUse(id)` statt `has(id)` verwenden (zählt und meldet). Sichtbare Wand-/Boden-Plätze in `UPG_VIS`/`upgSlots` (74). Sticker: Bild-Getter in `71` (Pixel-Sticker aus Raster, gezeichnete wahlweise im Pixel-Look), Sets/Belohnungen in `80-sticker-sammlung.js`; aussortierte Sticker bekommen `alt: 1` statt gelöscht zu werden.

## 7. Bekannte Schulden (Stand der Dokumentation)

- ~360 KB Logik in `70–76` (+ ~200 KB Sticker-Bilder in `71`) sind Nachträge. Ziel: in die Fachmodule zurückfalten.
- Globaler Zustand ohne Namespaces; manche Zeilen >300 Zeichen.
- Dev-Code (`87-…`, `9x-dev-*`) steckt weiter im Bundle (viele `99-dev-pixel-*`-Effekte laufen auch im Spiel), ist im Release-Bau (`build.js --release`, `IS_RELEASE`) aber **nicht erreichbar**: kein Entwicklermodus, kein Testprofil, keine Zeitreise. Release-Signierung: `release-aab.yml` + `docs/19-release.md` (v3.255).
- Der Spielstand selbst liegt **unverschlüsselt** im App-Speicher (Schutz durch die Android-Sandbox, Cloud-Sicherung ist aus). Verschlüsselt sind seit v3.255 die **Backups**. Vollverschlüsselung des App-Speichers (Entsperr-Bildschirm vor `load()`, asynchrone Schreib-Warteschlange) ist geplant, siehe `docs/99-todo.md` §11.
- Die Tagebuch-/Finanz-/Foto-Sperre schützt die Oberfläche, nicht die gespeicherten Daten.
- Balance (v3.256): Münzquellen und Deckel stehen in `docs/09-algorithmen.md` §18; vor Änderungen an Belohnungen `node scripts/oekonomie-sim.js` laufen lassen und die Tabelle dort nachziehen.
- Kontrast (v3.256): Knopf-Farben mit weißer Schrift über `--acc-btn`/`--bad-btn`/`--ok-btn` (`72-kontrast.css`), nicht über `--acc` – der Test `bedienung` misst sie.
- Nicht getestet: einzelne Ansichten und Modale (`favModal`, `projModal`, `friendsModal`, `sos*`, `drawPet`, `drawAway`). `simulate`/`stepSim` haben seit v3.255 VM-Tests mit festem Zufall (`tests/simulation-vm.test.js`).

---

## 8. Pflege dieser Datei

Wer Code ändert, aktualisiert bei Bedarf **im selben Commit** diese Datei bzw. die Dateikarte in `docs/03-dateien-und-bau.md`:
- Neue/umbenannte/gelöschte Datei in `src/js/` → Dateikarte (Abschnitt 3).
- Neuer `localStorage`-Schlüssel, neues Muster für Zustand/Render/Hooks → Abschnitte 4–5.
- Schuld beseitigt oder neu entstanden → Abschnitt 7.

Behauptungen nie „aus dem Gedächtnis“ ändern: im Code nachsehen.