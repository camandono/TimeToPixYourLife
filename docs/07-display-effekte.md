# 16 Display-Effekte auf Pixel-FX umbauen

> Status (v3.160): Alle Display-Effekte laufen auf dem `pfx`-Runner – zuletzt kam die Hühner-Apokalypse (`chickens`) aus dem Zweig v3.155 dazu. In `94-dev-crazy-events.js` steckt nur noch der alte Overlay-Zweig `flood` (vom Katalog nicht mehr genutzt, `fx-flut` ersetzt ihn).

## Umgestellt auf `runner: 'pfx'` (fertig)

| ID | Titel | Handler | Datei |
|----|-------|---------|-------|
| `fx-spiegel` | 🪞 Zauberspiegel (Kamera) | `fx-mirror` | `99-dev-pixel-vfx.js` |
| `fx-knabbern` | 🍽️ Monster knabbert das Gehäuse an | `fx-bite` | `99-dev-pixel-vfx.js` |
| `fx-glasbruch` | 🔨 Bildschirm-Glasbruch | `fx-glass` | `99-dev-pixel-vfx.js` |
| `fx-zoomies` | 🐈 Katzen-Zoomies | `fx-zoomies` | `99-dev-pixel-vfx.js` |
| `fx-flut` | 🌊 Bildschirm-Flut | `fx-flood` | `99-dev-pixel-vfx.js` |
| `garden` | 🌸 Pixelblüte | `garden` | `99-dev-pixel-vfx.js` |
| `aurora` | 🌌 Aurora-Portal | `aurora` | `99-dev-pixel-vfx.js` |
| `fx-gewitter` | ⛈️ Pixel-Gewitter | `fx-gewitter` | `99-dev-pixel-vfx.js` |
| `starfall` | ☄️ Sternschnuppen-Regen | `starfall` | `99-dev-pixel-vfx.js` |
| `meteors` | 🪨 Meteoriten-Chaos | `meteors` | `99-dev-pixel-vfx.js` |
| `ufo` | 🛸 UFO-Überflug | `ufo` | `99-dev-pixel-vfx.js` |
| `glitch` | 🌀 Realitätsfehler | `glitch` | `99-dev-pixel-vfx.js` |
| `slime` | 🟢 Schleim-Invasion | `slime` | `99-dev-pixel-xfx-slime.js` |
| `monster` | 👾 Monster-Ausbruch | `monster` | `99-dev-pixel-xfx-monster.js` |
| `atomic` | ☢️ Atomic Apocalypse | `atomic` | `99-dev-pixel-xfx-atomic.js` |
| `power` | ⚡ Energieüberladung | `power` | `99-dev-pixel-xfx-power.js` + Gehäuse-Toolkit `99-dev-pixel-shellfx.js` (Effekt AUSSEN auf dem Gehäuse, bewusst nicht im Pixelstil; LCD bleibt frei) |
| `illuminati` | 👁️ Die Wahrheit ist da draußen?! (20,6 s, v3.170) | `illuminati` | `99-dev-pixel-xfx-illuminati.js` (Mauer → drittes Auge + Pyramide → Matrix + antippbares Fenster OK/ABBRECHEN über `def.tap`/`pfxTap` → Marionetten, Faden zu deinem Daumen → Fäden kappen, Mauer bröckelt → „ZUFALL“ / „ODER?“) |
| `wurm` | 🪱 Virus-Wurm (40,6 s, v3.169: vier Ebenen) | `wurm` | `99-dev-pixel-xfx-wurm.js` (1 Pixelwelt im LCD → LCD samt Menüleiste flackert, geht aus und bleibt aus bis zum Schnapp – man sieht nur die Augen des Pixelmons und das zerbrochene Glas (oberste Ebene `def.top`, Hook `pfxTopLayer` nach `drawMenuBar`) → Durchbruch mit Würfeln und Scherben → 2 realer Wurm auf dem Gehäuse über `shxStart`-Hooks → Umschauen → Sprung auf die App → 3 App: ruhige Route, 10 Zerstörungsmethoden (je Ziel eine, nie zweimal hintereinander; nur optisch, inline-Styles/Masken werden zurückgesetzt) → 4 Stille, Klopfen gegen unser Glas, Glasdurchbruch → Vollbild-Maul + Dunkel) |
| `chickens` | 🐔 Hühner-Apokalypse | `chickens` | `99-dev-pixel-xfx-chickens.js` (10,6 s: Hühner rennen/flattern herein, Eier-Regen als Spiegeleier, Riesenhuhn, Henne brütet auf dem Kopf; Sounds `cluck`/`cackle` in `31-audio.js`) |
| `fx-tv` | 📺 Fernsehabend | `fx-tv` | `99-dev-pixel-vfx.js` (+ `css/64-fx-tv.css`, Videos `src/media/tv/*.mp4` → in die index.html eingebettet; echtes `<video>`-Overlay, bewusste Ausnahme von „kein DOM“) |

## Noch auf altem `display`-Runner (ausstehend)

Keiner mehr (seit v3.160).

## 📺 Fernsehabend: neues Video hinzufügen

Der Fernseher hat eine **Senderliste**. Jede `.mp4` in `src/media/tv/` ist ein Sender; bei jedem Einschalten läuft ein anderes Video als beim letzten Mal.

1. **Video vorbereiten** (klein halten – jedes Video steckt als Base64 in der `index.html`, ≈ 1,33 × Dateigröße):
   `ffmpeg -i quelle.avi -an -vf scale=320:-2 -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart katze-spielt.mp4`
   (ohne Ton, 320 px breit, H.264; ~40 s ≈ 3 MB). Hochformat geht auch – der Rahmen passt sich dem Seitenverhältnis an (`pfxTvHole`).
2. **Datei ablegen:** `src/media/tv/katze-spielt.mp4`. Dateiname nur aus `a–z`, `0–9`, `-` (sonst bricht `build.js` mit Hinweis ab). Name ohne `.mp4` = Sender-ID.
3. **Optional Sätze eintragen** in `PFX_TV_SHOWS` (`src/js/99-dev-pixel-vfx.js`):
   `'katze-spielt': { title: 'Katze spielt', hi: 'Fernsehzeit! 📺', after: 'Die Katze war süß! 🐈', line: 'Ich will auch so ein Wollknäuel! 🧶' }`
   Ohne Eintrag gelten die Standard-Sätze (`PFX_TV_DEFAULT`).
4. `node scripts/build.js` – meldet „Fernsehabend: N Video(s) eingebettet“. Gezielt ansehen (DEV, Browser-Konsole): `pfxTvPlay('katze-spielt')`.
5. Betroffener Test: `tests/dev-display.test.js` (prüft u. a., dass jedes Video in `src/media/tv/` eingebettet ist).

## Sonder-Effekte (DOM, bleiben bewusst so)

| ID | Titel | Handler | Datei |
|----|-------|---------|-------|
| `bsod` | 💙 Bluescreen-Streich (Easter Egg) | `triggerBsod(true)` | `46-pet-extras-deco.js` · im Spiel einmalig in den ersten 30 Min. nach dem Schlüpfen; aus dem DEV-Pult ohne Pult-Schließen, ■ Stopp beendet ohne Belohnung (`bsodEnd`) |

## Portierreihenfolge (empfohlen)

**Gruppe (a) Natur/Wetter:** Aurora (✅ neu gebaut in v3.146) → Sternschnuppen (✅ v3.147) → Sturm → (Flut schon erledigt)

**Gruppe (b) Weltraum/Sci-Fi:** UFO (✅ v3.151) → Meteoriten (✅ v3.150) → Glitch (✅ v3.152) → Atomic

**Gruppe (c) Chaos/Tiere:** Power (✅ v3.157, aus Zweig v3.156) → Chickens → Slime (✅ v3.154) → Monster (✅ v3.156)

## Was beim Portieren zu beachten ist

1. Alte `devXxxStart()`-Funktion entfernt aus `devAnyAnimationActive()` und `devPultStop()` in `95-dev-pixel-menu.js` und `98-dev-pixel-content.js`.
2. Katalog-Eintrag in `98-dev-pixel-content.js` auf `runner: 'pfx'`, `handler: <pfx-key>` umstellen.
3. Neue `PFX_DEFS[<key>]` in `99-dev-pixel-vfx.js` mit `pose`, `face`, `back`, `front`, optional `cleanup`.
4. Alles nativ im 80×64-LCD-Raster zeichnen (`pfxPx`, `pfxRect`, `pfxSpr`, `pfxText`), kein Fullscreen-Canvas-Overlay mehr.
5. Positionen aus echter Monster-Geometrie (`pfxAnchor`) ableiten.
6. **Raster-Maße:** 80×64 Pixel. Menüleiste = Zeilen 0–7, Trennlinie = Zeile 8, Zeichenfläche = Zeile `PFX_TOP` (= **9**) bis 63. Obergrenze immer über `PFX_TOP` schreiben, nie als nackte Zahl; volle Flächen `H - PFX_TOP` hoch (55 Zeilen).
7. `line` (Abschluss-Satz) und `endAnim` (Animation danach) definieren.
8. `cleanup` für eventuelle DOM-Elemente.
9. **Granulare Bewegung respektieren:** In jedem Effekt `const red = pfxReduced(); const part = red && (red.all || red.particles); const shake = red && (red.all || red.screenShake);` nutzen. System-Setting `prefers-reduced-motion` hat Vorrang.
10. Build + Lint laufen lassen; betroffene Tests nach jeder Änderung, vor der Abgabe die volle Suite `npm run verify` – Pflicht (`docs/01-regeln.md`, Abschnitt 0).

## Granulare Bewegungskontrolle (v3.313+)

Einstellungspfad: **Einstellungen → Animationen & Effekte** (8 Schalter) + **System: „Animationen entfernen“ (Android Bedienungshilfen)**.

| Schalter (`S.settings`) | Pixel-FX Property | Betrifft |
|---|---|---|
| `m_petIdle` | `pfxReduced().petIdle` | Leerlauf-Atmung, Blickbewegungen, sanftes Wiegen |
| `m_uiTrans` | `pfxReduced().uiTrans` | Panel/Tab/Modal-Ein-/Ausblenden (`scrollIntoView({behavior})`) |
| `m_particles` | `pfxReduced().particles` | Funken, Sternchen, Blasen, Konfetti, Partikel in Effekten |
| `m_screenShake` | `pfxReduced().screenShake` | Bildschirm-Wackeln (`shxShake`, `view.zapshake`) |
| `m_combatFx` | `pfxReduced().combatFx` | Arena-Angriffsanimationen, Schadenszahlen, Status-Effekte |
| `m_destruction` | `pfxReduced().destruction` | Magisches Tor: Zerstörung draußen (Bazooka, Laser, Knabbern) |
| `m_3dSaver` | `pfxReduced().saver3d` | Three.js-Bildschirmschoner |
| `m_tv` | `pfxReduced().tv` | Fernsehabend: Video-Rauschen, Scanlinien |

**Abfrage-Muster in Effekten:**
```js
const red = typeof pfxReduced === 'function' && pfxReduced();
const part = red && (red.all || red.particles);
const shake = red && (red.all || red.screenShake);
if (part) { /* reduzierte Partikel */ }
if (shake) { /* kein Wackeln */ }
```

Der Helper `pfxReducedAny()` prüft, ob **irgendeine** Kategorie reduziert ist.
