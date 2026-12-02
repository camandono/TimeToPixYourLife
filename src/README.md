# src/ – Quellcode der Web-App

> **Neue DEV-Animationen:** Vor dem Start `docs/05-dev-animationen.md` lesen (Vorlage + Checkliste „Neue Animation in 10 Minuten“). Dort stehen die verbindlichen Regeln für getrennte Gehäuse-/LCD-Ebenen, scrollfeste Koordinaten, dynamisches Pixelmon-Tracking, Pixelstil, Cleanup und Tests.
> **Pixelmon-Verhalten:** Animationen (geplante Szenen) und Reaktionen (kurze kontextbezogene Antworten) sind getrennte Typen. Die Bewegungsbausteine sollen wiederverwendbar bleiben; Typ/Kategorie und Auslöser müssen später änderbar sein, ohne Bewegungslogik zu duplizieren. Details: `docs/06-pixelmon-verhalten.md`. Katalog mit stabilen IDs: `98-dev-pixel-content.js`; automatische Auslösung im Spiel: `99-pixel-life.js` (Pixelmon-Leben, seit v3.127).

> Dateikarte: [`../docs/03-dateien-und-bau.md`](../docs/03-dateien-und-bau.md) (Abschnitt 10) · Arbeitsregeln: [`../docs/01-regeln.md`](../docs/01-regeln.md) · Register-Stellen: [`../docs/16-register.md`](../docs/16-register.md)

`www/index.html` wird **automatisch** aus diesen Dateien gebaut (`node scripts/build.js`).
Nicht in `www/index.html` editieren – Änderungen gehen beim nächsten Build verloren.

## Wichtig zur Reihenfolge
Alle `js/*.js` werden nach Dateinamen sortiert **hintereinander in ein einziges Skript** gesetzt.
Sie teilen sich also alle globalen Variablen (`S`, `FRAME`, `$`, …), es gibt kein `import`/`export`.
Die Zahl am Dateianfang bestimmt die Ladereihenfolge. Spätere Dateien dürfen frühere Funktionen
überschreiben oder ergänzen (genau das tun die `7x-patches-*`-Dateien).

## js/ – Übersicht
| Präfix | Inhalt |
|---|---|
| `00–01` | Grundlagen: strict mode, Zeitreise-Uhr, Hilfsfunktionen (`$`, `now()` …) · `01`: Fehlerprotokoll (`logErr`) und Hooks |
| `10–14` | **Daten**: Kategorien, Gegner, Sprites, Items, Monster-Linien |
| `20–24` | **Zeichnen**: Pixel-Engine, Monster, Hintergründe, Gegner, die Wesen, Item-Grafiken |
| `25–26` | **Pixel-Art-Hintergründe** (v3.155): `25` generierte Pixeldaten, `26` Metadaten/Szenenbeschreibung/Registrierung – Details: `assets-src/backgrounds/README.md` |
| `30–36` | **Kern**: Zustand `S` (`load`/`save`), Audio, Erinnerungen, Simulation/XP, LCD-Display, Pflege-Aktionen, IndexedDB |
| `39` | **Vorrang-Regel** (v3.189): wer darf wann laufen – `docs/16-register.md` |
| `40–46` | **UI + Hauptansichten**: UI-Helfer, Spiellogik, Kopf/Navigation, Monster-, Quest-, Arena-Ansicht, Deko & Extras |
| `50–54` | Statistik, Tagebuch, Schrittzähler (Health), Garten, Lebenskalender, Backup & Widget |
| `60–64` | Fokus-Modus, Snake, Tricks/Kuscheln, Sprechblasen, Tagebuch-Sperre, Finanzen, Wetter, Hilfe, Berechtigungen, Sounds |
| `65` | **Magische Tür** (v3.172, v3.177 „Leben draußen“): Pixelmon bewegt sich frei in der App, ohne zu stören – `docs/12-welt-ausflug.md` |
| `66` | **Pixel-Update** (v3.184): Geräte-Updates, Programmcode aus Quests, Virus-Flackern – Konzept `docs/13-…` (A) |
| `67-bildschirmschoner` | **Bildschirmschoner** (v3.265, Update 2.0): 3D-Text über dem ganzen Handy – Bündel `src/vendor/sstext3d.min.js` (Quelle `tools/sstext3d/`), wird von `build.js` unausgeführt eingebettet |
| `70–75` | **Nachträgliche Erweiterungen/Patches** nach Version (v2.60 … v3.64) – in Reihenfolge belassen! |
| `76–78` | Fristen (76), Wiederholen/Überspringen (77), neue Wesen Mondfuchs + Mega-Roboter (78, v3.162) |
| `80–89` | Ansichten: Shop, Mehr, Aussehen-Editor, Statistik/Geld/Erfolge, Einstellungen, Spiele, Lebenszyklus, Entwickler |
| `90` | Haupt-Schleife und Start (Boot) |
| `98–99` | Zentraler Pixelmon-Verhaltenskatalog (98) und Pixel-FX: Toolkit, 12 Reaktionen, 12 Alltagsszenen, Display-Effekte (99) · `99-dev-pixel-xfx-atomic.js`: Atomic Apocalypse · `99-dev-pixel-xfx-slime.js`: Schleim-Invasion · `99-dev-pixel-xfx-monster.js`: Monster-Ausbruch · `99-dev-pixel-xfx-chickens.js`: Hühner-Apokalypse · `99-dev-pixel-xfx-power.js` + `99-dev-pixel-shellfx.js`: Energieüberladung/Gehäuse-Toolkit · `99-dev-pixel-xfx-wurm.js`: Virus-Wurm · `99-dev-pixel-xfx-illuminati.js`: Illuminati-Parodie · `99-pixel-lifefx.js`: Display-Effekte im Spiel · `99-pixel-lifesoon.js`: Reaktions-Warteschlange · `99-quest-sign.js`: Quest-Schild (Steuerkreuz ↓, v3.143) |
| `56`, `99-polaroid` | **Polaroid** (v3.182): Sofortbild-Überraschung und „Mich juckt's“ (Obst-Fotos in `56-polaroid-data.js`). `99-…`, weil die Datei beim Laden `PFX_DEFS` braucht – Konzept `docs/13-…` (D) |

## css/ · fonts/
- `css/00-fonts.css` bindet die Schriften per `url(../fonts/…)` ein; der Build bettet sie als Base64 ein.
- `css/10…50` – Basis, lesefreundliches Layout, v2-Komponenten, Spielwelt, v3-Ergänzungen.
- `css/60-quest-hud.css` – Quests-Reiter ab v3.90: HUD-Kopf, Filterleiste, Fristen-Leiste, Fristen-Banner, „!“ in der Navigation.
- `css/61-repeat-skip.css` – „Wie oft?“-Auswahl im Quest-Fenster, Überspringen-Knopf, Wisch-Hinweis (v3.91).
- `css/63-photo-picker.css` – Auswahl-Kacheln im Foto-Dialog: Pose, Position, Pixel-Stil (v3.110).
- `css/64-fx-tv.css` – Overlay der Display-Animation „Fernsehabend“ (Bildfenster, Scanlines, Ein-/Ausschalten, KEIN SIGNAL; v3.157).
- `media/tv/*.mp4` – Videos („Sender“) für „Fernsehabend“; `build.js` bettet jedes als Base64 in die index.html ein. Neues Video hinzufügen: `docs/07-display-effekte.md`.
- `css/62-erziehen.css` – Erziehen: Disziplin-Leiste, Benimm-Momente, Trick-Schule mit A/B/C-Codes (v3.92).
- `fonts/` – `PressStart2P.woff`, `VT323.woff`.

## Neue Datei anlegen
`src/js/NN-mein-feature.js` erstellen (Nummer = Reihenfolge), eine Zeile in der Dateikarte `docs/03-dateien-und-bau.md` (Abschnitt 10) ergänzen – sonst meldet der Lint einen Fehler – und bauen.

## Regeln für neuen Code (werden von `scripts/lint.js` überwacht)
1. **Keine leeren `catch`-Blöcke.** Fehler mit `logErr('kurzer-ort', e)` protokollieren – so tauchen sie im Fehlerprotokoll auf.
2. **Funktionen nicht neu definieren und nicht umwickeln.** Eine bestehende Funktion ändert man dort, wo sie steht (nicht in einer späteren Patch-Datei). Für den Start gibt es `hooks.before('boot', fn)` und `hooks.after('boot', fn)`.
3. **Neue Daten im Spielstand** ergänzen: in `defaultState()` (Standardwert) und – wenn alte Spielstände umgebaut werden müssen – als Eintrag in `MIGRATIONS` plus `SCHEMA_V` erhöhen.
4. **Neue Patch-Dateien (`7x`) vermeiden.** Neue Funktionen gehören in das passende Fachmodul oder in eine eigene Datei mit passender Nummer.
5. Vor dem Hochladen: Build + Lint. Nach jeder Änderung die betroffenen Tests laufen lassen (ohne Rückfrage); volle Suite (`npm run verify`) alle paar Änderungen und immer vor dem Hochladen auf `main` (`docs/01-regeln.md`, Abschnitt 0).


## v3.119 – Scrollen während Atomic Apocalypse
Die Animation sperrt das Scrollen nicht mehr. Das Overlay bleibt `position:fixed` im Viewport und liest die aktuelle LCD-Geometrie in jedem Frame neu aus; dadurch bleibt es am LCD verankert, während die Seite normal scrollbar bleibt. Keine Änderungen an `html`-/`body`-Styles und kein erzwungenes `window.scrollTo()`.

## v3.118 – Atomic Apocalypse
Die abschließende Rußmaske ist an die echte Pixelmonster-Geometrie im LCD gebunden (`S.pet.x`, `speciesGeo`, `g.eyeY`) und wird pro Frame neu positioniert. Dadurch sitzt sie auf dem Gesicht statt frei im Bildschirm zu schweben.

## v3.120 – Pixelmon Alltag
Neue DEV-Kategorie mit zwölf Alltagsszenen. Die Effekte verwenden ein viewport-festes, nicht interaktives Canvas-Overlay, messen die LCD-Geometrie und die Monsterposition pro Frame neu und blockieren Scrollen nicht. Abbruch per Escape; Canvas und Listener werden zuverlässig entfernt.


## v3.121 – Pixelmon-Animationen und -Reaktionen
Die DEV-Auswahl ist in geplante Szenen und kurze Pixelmon-Reaktionen getrennt. Alltagsszenen steuern zusätzlich die echte Pixelmon-Pose im LCD-Renderer. Katzen-Zoomies animiert das vorhandene Pixelmon statt eine Ersatzkatze zu zeichnen. Der Katalog liegt in `js/98-dev-pixel-content.js`; `kind` kann später geändert werden, ohne den Handler zu kopieren.


## v3.122 – Pixel-FX: neue Reaktionen im LCD-Raster
Neues Toolkit `js/99-dev-pixel-fx.js` (Laufzeit, Geometrie-Anker, Sprites, Schrift, Auswahl-Vorbereitung) und `js/99-dev-pixel-reactions.js` (zwölf neu gebaute Reaktionen). Effekte zeichnen nativ im 80×64-Raster über `pfxLayer`-Hooks in `render()`. Neue Gesichtsausdrücke `surprised`, `angry`, `cry`. Die zwölf Alltagsszenen (`99-dev-pixel-scenes.js`) ersetzen das alte `97-dev-everyday.js`. Die 16 Display-Effekte (88–96) sind noch im alten Overlay-System und werden schrittweise auf Pixel-FX umgestellt.

## Atomic Apocalypse als Pixel-FX (ersetzt die Overlay-Version aus v3.118/v3.119)
`js/96-dev-atomic-apocalypse.js` ist entfernt. Der Effekt liegt jetzt in `js/99-dev-pixel-xfx-atomic.js` als `PFX_DEFS['atomic']` (Katalog: `runner: 'pfx'`, Sounds in `LIFE_META['atomic']`). Er zeichnet nativ im 80×64-LCD-Raster über `pfxLayer` (`back`/`front`) – kein Overlay-Canvas, kein `devLcdClip`, Scrollen bleibt frei, Esc/■ beendet über `pfxEnd`.
- **Ablauf (12,8 s):** Alarm + Rakete → Blitz (10 Bilder, bei „Bewegung reduzieren“ nur Dither) → Feuerball/Atompilz (Glut kühlt gelb → grau) → Druckwelle (Ring + Staubwelle, wirft das Pixelmon zurück) → Qualm dunkelt das Display ab (oben fast schwarz) → Husten → Ruß im Gesicht (weiße Augen blinzeln) → Abschütteln → „Puuuuh …“.
- **Pixelmon spielt mit:** Pose (`pose`) und Gesicht (`face`) kommen aus dem Pixel-FX-System; Monster bleibt im Qualm sichtbar, weil Rauch in `back` liegt. Ruß, Augen und Hustenwölkchen werden aus der echten Geometrie (`pfxAnchor`: `eye`, `mouth`, `eyeL/eyeR`) abgeleitet.
- **Einschlagstelle** liegt auf der dem Pixelmon abgewandten Seite (x = 62 oder 17); Zeitpunkt der Druckwelle am Pixelmon = `wave + Abstand / speed`.
- Alle Zeiten stehen gesammelt in `PFX_ATOM`, Text in `PFX_ATOM_SAY`. Die Menüleiste bleibt frei: Zeichenfläche ab `PFX_TOP` = 9 (nicht 10).
