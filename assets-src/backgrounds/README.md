# Pixel-Art-Hintergrund-Set (v3.155)

16 gemalte Szenen im Display-Raster **80×64** (5:4). Die Originale (1280×1024 PNG) liegen hier unverändert, ebenso die Gesamtbeschreibung `bildbeschreibungen.txt`.

## Wo steckt was?

| Was | Wo |
|---|---|
| Originalbilder + Beschreibung | `assets-src/backgrounds/*.png`, `bildbeschreibungen.txt` |
| Umwandlung PNG → 80×64 (62 Farben, Octree) | `scripts/import-backgrounds.py` (`pip install pillow`, dann `python3 scripts/import-backgrounds.py`) |
| Erzeugte Pixeldaten (**nicht von Hand ändern**) | `src/js/25-bg-pixelart-data.js` (`BG_PX_DATA`) |
| Name, Preis, gratis/Shop, Szenen- und Layout-Beschreibung, Registrierung, Zeichenfunktion | `src/js/26-bg-pixelart.js` (`BG_PX_SET`) |

Danach immer `node scripts/build.js` (baut `www/index.html`).

## Häufige Anpassungen

- **Preis ändern:** `price` des Eintrags in `BG_PX_SET` (26-bg-pixelart.js).
- **Gratis ↔ Shop tauschen:** `free: true/false` setzen. Gratis-Hintergründe sind bei Neustart und – über die Migration in `applySaved` (`30-state.js`) – auch in bestehenden Spielständen sofort im Besitz und erscheinen nicht im Shop. Ein bereits gekaufter Hintergrund bleibt bei `free: false` im Besitz.
- **Neuen Hintergrund ergänzen:** PNG (5:4) nach `assets-src/backgrounds/`, in `SET` des Python-Skripts eintragen (Dateiname → `bg_px_…`-ID), Skript ausführen, Eintrag in `BG_PX_SET` ergänzen, bauen.
- **Bild austauschen:** PNG mit gleichem Namen ersetzen, Skript ausführen, bauen.

## Zeichnen & Anzeige

- `BG_DRAW[id]` (Registrierung in `24-item-art-extra.js`) kopiert ein vorgerendertes Canvas (`bgPxCanvas`) – kein Pixel-für-Pixel-Zeichnen pro Frame. Gecacht wird je Farbmodus; im Klassik-LCD (`LCD_MODE`) werden die Farben über `C()` auf die LCD-Palette umgefärbt.
- Nacht-Overlay (`drawBG(…, night)`) und Foto-/Vorschau-Funktionen (`bgThumb`, Shop, Aussehen-Editor) funktionieren wie bei den anderen Hintergründen.
- Die Szenen sind **statisch** (keine Animation, anders als die gezeichneten Hintergründe aus `24-item-art-extra.js`).
- Obere **8 Zeilen** verdeckt die Menüleiste; Pixelmon steht auf `GROUND = 56`.

## Szenen

Koordinaten (x von links, y von oben, 80×64) sind ungefähre Orientierung. `Boden` = y der Boden-/Sandkante.

| ID | Name | Status | Stimmung | Boden | Szene |
|---|---|---|---|---|---|
| `bg_px_mondnacht` | Mondnacht | **gratis** (von Anfang an) | nacht | 54 | Dunkelvioletter Sternenhimmel, Sichelmond, sanfte Hügel und ein kleines Häuschen am Rand. |
| `bg_px_windmuehlenhuegel` | Windmühlenhügel | **gratis** (von Anfang an) | tag | 50 | Grüne Hügel, kleine Windmühle, Zaun und weiter blauer Himmel. |
| `bg_px_bauernhof` | Bauernhof | **gratis** (von Anfang an) | tag | 46 | Rote Scheune, Silo, Heuballen und grüne Wiese. |
| `bg_px_regenbogenhimmel` | Regenbogenhimmel | **gratis** (von Anfang an) | tag | 46 | Bunter Regenbogen, Wolken und ein ruhiger lavendelfarbener Boden. |
| `bg_px_blumenzaun` | Blumenzaun | **gratis** (von Anfang an) | tag | 47 | Bunte Blumen, Büsche und weißer Gartenzaun vor hellem Himmel. |
| `bg_px_sonnige_wiese` | Sonnige Wiese | Shop · 100 Münzen | tag | 54 | Obstbaum, Zaun, Sonnenblumen und kleine Blumen vor blauem Himmel. |
| `bg_px_waldlichtung` | Waldlichtung | Shop · 120 Münzen | tag | 50 | Großer Baum, Büsche, Pilze und ruhige grüne Wiese. |
| `bg_px_goldener_herbst` | Goldener Herbst | Shop · 140 Münzen | tag | 54 | Oranger Baum, fallende Blätter, Zaun und warmer Sandboden. |
| `bg_px_felsige_huegel` | Felsige Hügel | Shop · 160 Münzen | tag | 48 | Violette Felsformationen, kleine Büsche und grüne Ebene. |
| `bg_px_tropischer_strand` | Tropenstrand | Shop · 160 Münzen | tag | 53 | Palmen, Meer, Sand, Muschel und Seestern. |
| `bg_px_kirschblueten_garten` | Sakura-Garten | Shop · 180 Münzen | tag | 46 | Rosa Blütenbaum, fallende Blütenblätter und Blumen am Wiesenrand. |
| `bg_px_wuestenlandschaft` | Wüstenlandschaft | Shop · 180 Münzen | tag | 47 | Kakteen, Sonne, Felsen und warme Sandflächen. |
| `bg_px_schneelandschaft` | Schneelandschaft | Shop · 200 Münzen | tag | 52 | Schneeflocken, Tannen, Schneemann und heller Schnee. |
| `bg_px_unterwasserwelt` | Unterwasserwelt | Shop · 220 Münzen | tag | 47 | Blaues Wasser, Luftblasen, Wasserpflanzen und Korallen über sandigem Meeresboden. |
| `bg_px_weltraum` | Weltraum | Shop · 240 Münzen | nacht | 50 | Ringplanet, Sterne, kleine Rakete und violetter Mondboden. |
| `bg_px_geisterstunde` | Geisterstunde | Shop · 260 Münzen | nacht | 47 | Dunkle Silhouetten von Baum und Haus vor violettem Nachthimmel mit leuchtenden Fenstern. |

## Layout der Motive (für Deko, Effekte, Anpassungen)

- **Mondnacht** (`bg_px_mondnacht`): Sichelmond oben links (x 5–22, y 2–22), gelbe Sternchen verteilt; violette Hügel am Horizont (y 46–53); Häuschen mit beleuchtetem Fenster rechts (x 62–80, y 33–53); Gras ab y 54.
- **Windmühlenhügel** (`bg_px_windmuehlenhuegel`): Wolken oben (x 8–28 und 55–72, y 6–20); Hügelkette y 37–50; weißer Zaun links (x 0–25, y 39–48); Windmühle rechts (x 58–70, y 22–42); Gras ab y 50.
- **Bauernhof** (`bg_px_bauernhof`): Rote Scheune ganz links (x 0–22, y 22–46), Silo daneben (x 24–34, y 15–46), kleiner Zaun (x 36–48); Heuballen rechts (x 66–80, y 35–46); eine Wolke oben rechts (x 58–72, y 5–13); Gras ab y 46 (große freie Wiese).
- **Regenbogenhimmel** (`bg_px_regenbogenhimmel`): Regenbogen-Bogen rechts oben (x 48–80, y 0–44); Wolkenbänke links (x 0–20, y 28–44) und rechts unter dem Regenbogen (x 42–80, y 34–44); zwei gelbe Sterne links oben; lavendelfarbener Boden ab y 46.
- **Blumenzaun** (`bg_px_blumenzaun`): Blaue und lila Blütenbüsche links (x 0–22, y 25–47); weißer Gartenzaun rechts (x 60–80, y 30–47); runde Büsche dazwischen (y 38–47); Wolken oben (x 12–26 und 60–78, y 5–15); Gras ab y 47, kleine Blümchen am unteren Rand.
- **Sonnige Wiese** (`bg_px_sonnige_wiese`): Obstbaum links (x 0–20, y 18–54) mit Holzzaun davor (x 8–24); zwei Sonnenblumen rechts (x 58–78, y 34–54); Wolken oben links (x 5–26, y 8–18) und rechts (x 60–76, y 4–14); Gras ab y 54 mit Gänseblümchen.
- **Waldlichtung** (`bg_px_waldlichtung`): Großer Laubbaum rechts (x 55–80, y 8–50); kleiner Baum und roter Fliegenpilz links (x 0–14, y 20–50); Büsche am Stamm; Mitte offen; Gras ab y 50.
- **Goldener Herbst** (`bg_px_goldener_herbst`): Oranger Laubbaum links (x 0–38, y 8–55); einzelne Blätter fallen rechts (x 50–78, y 5–35); Holzzaun rechts (x 62–80, y 45–54); creme-farbener Himmel; warmer Sandboden ab y 54 mit Laubhäufchen.
- **Felsige Hügel** (`bg_px_felsige_huegel`): Große violette Felsformation rechts (x 54–80, y 8–48); kleiner Felsen mit Moos links (x 0–10, y 33–48); Büsche (y 40–48); Wolken oben links und rechts; Gras ab y 48.
- **Tropenstrand** (`bg_px_tropischer_strand`): Palme rechts (x 52–80, y 2–53); Wolken links oben (x 0–25, y 5–32); Meer als Band y 42–52 mit weißen Wellenstrichen; Sandstrand ab y 53 mit Muschel (x 8–20, y 56–61) und Seestern (x 66–76, y 56–62).
- **Sakura-Garten** (`bg_px_kirschblueten_garten`): Rosa Blütenbaum links (x 0–30, y 4–50); fallende Blütenblätter in der Mitte/rechts (x 38–76, y 15–35), eine rosa Wolke rechts oben; Blumen am Wiesenrand (links x 2–14, rechts x 66–80, y 55–62); Gras ab y 46.
- **Wüstenlandschaft** (`bg_px_wuestenlandschaft`): Sonne oben Mitte-rechts (x 48–62, y 4–18); großer Kaktus links (x 0–18, y 30–55); Tafelberg/Felsen rechts hinten (x 52–80, y 20–45); kleiner Kaktus rechts vorn (x 60–76, y 48–58); Sand ab y 47.
- **Schneelandschaft** (`bg_px_schneelandschaft`): Verschneite Tanne links (x 0–18, y 25–52); Schneemann mit Hut und Schal rechts (x 62–78, y 30–52); Schneeflocken verteilt über den Himmel (y 8–40); heller Schnee ab y 52 mit blauen Schattenflecken.
- **Unterwasserwelt** (`bg_px_unterwasserwelt`): Hohe grüne Algen links (x 0–14, y 20–47); rosa Koralle rechts (x 56–72, y 32–47); Luftblasen oben (x 20–62, y 5–30); Seestern im Sand (x 36–46, y 55–60); Sandboden ab y 47.
- **Weltraum** (`bg_px_weltraum`): Ringplanet oben links (x 4–24, y 8–22); Sterne und Kreuz-Funkeln verteilt; kleine Rakete rechts (x 66–80, y 30–55); dunkle Hügel y 46–52; violetter Mondboden ab y 50 mit Kratern.
- **Geisterstunde** (`bg_px_geisterstunde`): Kahler Baum links (x 0–25, y 8–45); Spukhaus mit Türmchen und leuchtenden Fenstern rechts (x 60–80, y 12–47); Zaun davor (x 52–68, y 38–47); violetter Verlauf-Himmel, Boden ab y 47 dunkel-lila.
