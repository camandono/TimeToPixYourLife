# Auftrag: Pixelmon als exakte, einfärbbare und animierbare 3D-Figuren (`pixelmonVoxel.ts`)

Kopiere alles ab der nächsten Trennlinie in die andere KI und hänge **alle Ordner** aus `pixelmon-briefing.zip` an (`bilder/`, `daten/`, `referenz/`). Die KI muss Bilder lesen können.

Die ältere Variante „frei modellierte Low-Poly-Figuren" liegt als `PROMPT_B_handmodelliert.md` bei. Sie sieht den Wesen nur ähnlich und ist nicht pixelgenau. Dieser Prompt hier ist die Variante für „genau wie in der App".

---

## 1. Ziel in einem Satz
Die 8 Pixelmon-Wesen der App (Drache, Qualle, Pilzwesen, Alien, Geist, Kristallwesen, Mondfuchs, Mega-Roboter) sollen im 3D-Rennspiel **genau so aussehen wie in der App**, sich **wie in der App einfärben** lassen (Körperfarbe, Muster, Augenfarbe, Glanz-Variante) und sich **bewegen** können (Arme, Beine, Kopf, Gesichtsausdrücke, Quetschen/Hüpfen).

## 2. Warum Voxel-Extrusion (und kein freihändiges Modellieren)
Die Wesen sind in der App **Pixelkunst**, Pixel für Pixel vom Code gezeichnet. Jede freihändig nachmodellierte 3D-Figur weicht davon ab. Die einzige Methode, die garantiert „genauso" aussieht:

> **Jeder App-Pixel wird zu einem 3D-Würfel (Voxel) mit Tiefe.** Von vorne gesehen (orthografisch) ist das Ergebnis **pixelidentisch** zur App. Die Farben kommen unverändert aus der App, die Bewegungen werden aus den Pixelgruppen (Teile) abgeleitet.

Die Figuren sind dadurch bewusst im Pixel-/Voxel-Look (wie Minecraft-Figuren). Das passt zum Spiel und zur Marke.

## 3. Was du lieferst
**Eine Datei `pixelmonVoxel.ts`** (TypeScript strict, ES-Module, nur `three` als Abhängigkeit, kein `window`/`document` beim Import, Kommentare auf Deutsch). Sie enthält:

1. Die Typen aus Abschnitt 5 (`PixelmonFrame`, `PixelmonPose`, `PixelmonLook`).
2. `framesFromGrid(json, stage, opts)`: wandelt die statischen Gitter aus `daten/` (Abschnitt 5b) in einen `PixelmonFrame` um. Damit kannst du **ohne App** arbeiten und testen.
3. `buildPixelmonRig(frame, options): PixelmonRig`: baut die 3D-Figur (Abschnitt 6) mit allen Teilen und Pivots.
4. `PixelmonRig.setPose(pose)`: bewegt Teile (Abschnitt 7).
5. `PixelmonRig.setFrame(frame)`: tauscht Pixeldaten aus (neuer Gesichtsausdruck, neue Animationsstufe) und baut dabei **nur die geänderten Teile** neu.
6. `verifyFrontView(rig, frame): { total, mismatches }`: der **Exaktheitsbeweis** (Abschnitt 9).
7. `buildPixelmonLineup()`: stellt alle 8 Wesen (aus den statischen Daten) nebeneinander zum Anschauen.

**Nicht dein Auftrag:** Änderungen am Rennspiel (`kartModel.ts`), an der App-Seite (Abschnitt 8) und Zubehör (Hüte, Brillen, Kostüme). Ändere keine bestehende Datei.

## 4. Die Quellen (was die Dateien bedeuten)
| Ordner/Datei | Inhalt |
|---|---|
| `bilder/00_alle_stufe6.png`, `bilder/<linie>_stufe6.png`, `bilder/<linie>_uebersicht.png` | So sehen die Wesen in der App aus (Stufe 3 / 6 / 10). Ziel-Optik. |
| `bilder/teile-markierung-stufe6.png` | Welche Pixel zu Arm links (rot), Arm rechts (blau), Bein links (gelb), Bein rechts (grün) gehören. Grau = Rumpf/Kopf. |
| `daten/gitter-<linie>.json` | **Die exakten Pixeldaten** je Wesen, Stufe 1–10, nach Ebenen, Farb-Slots, Teilen, Mustern und Gesichtern (Format in 5b). |
| `referenz/20-pixel-engine-monster.js` | `PixBuf`, `shade()`, `petColors()` (so entstehen die Farben), `buildMonster()`. |
| `referenz/23-creatures.js`, `78-wesen-fuchs-robo.js` | Zeichencode der Wesen, Gesichter (`speciesFace`), Gliedmaßen (`speciesArms/Legs`), Kopfdrehung (`faceTurn`). |
| `referenz/13-data-monster-lines.js` | Standardfarben, Muster, Stufennamen. |
| `referenz/98-dev-pixel-content.js`, `05-dev-animationen.md`, `06-pixelmon-verhalten.md` | Wie die App Posen und Animationen beschreibt. |
| `referenz/assetLibrary.ts`, `bake.ts`, `kartModel.ts`, `kartSpecs.ts`, `roster.ts`, `pxy-api.ts`, `67-pxy-spiele.js` | Das Rennspiel und seine Schnittstelle zur App. |
| `referenz/extract-gitter.js` | Skript, das `daten/` aus dem App-Code erzeugt. Nur zur Info. |

## 5. Datenvertrag

### 5a. `PixelmonFrame` (das Zielformat, so liefert später die App live)
Ein Frame ist **ein Standbild** des Wesens, genau wie die App es zeichnet. Die App zeichnet in **vier Ebenen**, die in dieser Reihenfolge übereinander liegen (spätere überdecken frühere):

| Ebene | Inhalt |
|---|---|
| `back` | hinter dem Körper: Flügel, Schwanz, Tentakel, Mähne |
| `body` | Körper, Kopf, Arme, Beine, schwarzer Umriss (`#1a1030`) |
| `face` | Augen, Mund, Wangen, Nase (wird je Stimmung neu gezeichnet) |
| `front` | vor dem Körper: Funken, Flammen, Glanz-Sterne |

```ts
type Px = [x: number, y: number, color: string]; // '#rrggbb'; x nach rechts, y nach unten; (0,0) = Körpermitte
type PartTag = 0 | 1 | 2 | 3 | 4; // 0 Rumpf/Kopf, 1 Arm links, 2 Arm rechts, 3 Bein links, 4 Bein rechts (links = Bildschirmseite links)
interface PixelmonFrame {
  back: Px[]; body: Px[]; face: Px[]; front: Px[];
  bodyParts: PartTag[];   // gleiche Länge wie body, Teilzuordnung je Pixel
  geo: { neckY: number; top: number; bottom: number; hy: number; rx: number; ry: number; brx: number; bry: number; legs: number; eyeX: number; eyeY: number; armY: number; blob?: boolean };
}
```
Alle Farben sind **bereits fertige Hex-Werte** (Körperfarbe, Muster, Augenfarbe, Stufenfärbung, Glanzvariante sind schon eingerechnet). Du rechnest hier **keine Farben selbst aus**.

### 5b. Statische Gitter (`daten/gitter-<linie>.json`)
Damit du ohne App arbeiten kannst, liegen die Pixel als Textgitter vor:
```
{ name, appColors:{base,belly,acc,shiny},
  stages:{ "1".."10": {
     origin:{x0,y0,w,h},            // linke obere Ecke des Gitters in App-Koordinaten
     geo:{...},                     // wie oben
     legend:{ "<Zeichen>": <Eintrag> },
     layers:{ back:[Zeilen], body:[Zeilen], face:[Zeilen], front:[Zeilen] },  // '.' = leer
     parts:[Zeilen],                // Teile der Body-Ebene: '.' leer, '0' Rumpf, '1'..'4' wie PartTag
     patterns:{ spots|stripes|stars|hearts: [Zeilen] },   // Überlagerung auf der Body-Ebene
     faces:{ idle|happy|surprised|angry|sleep|sad: [Zeilen] }  // komplette Face-Ebene je Stimmung
  }}}
```
**Legende** (jedes Zeichen in den Gittern):
| Eintrag | Bedeutung | Farbe berechnen |
|---|---|---|
| `{from:"base", shades:[]}` (Zeichen `B`) | Körperfarbe | `K.base` |
| `{from:"base", shades:[-0.26]}` (`D`) | dunkler Ton | `shade(K.base, -0.26)` |
| `{from:"base", shades:[-0.5]}` (`E`), `[0.5]` (`L`) | sehr dunkel / hell | analog |
| `{from:"belly", ...}` (`V`, `W`) | Bauchfarbe (und dunkler Bauch) | `K.belly` bzw. `shade(K.belly,-0.12)` |
| `{from:"acc", ...}` (`A`) | Akzentfarbe | `K.acc` |
| `{from:…, shades:[f1,f2]}` | zwei Stufen nacheinander | `shade(shade(K[from],f1),f2)` |
| `{mix:[a,b], t}` | Mischung zweier App-Farben | je Kanal `round(a + (b-a)*t)` |
| `{slot:"ink", hex:"#1a1030"}` (`K`) | Umriss, Standard-Augen | fest |
| `{slot:"fixed", hex:…}` (`G` und Kleinbuchstaben) | feste Farben (Weiß, Wangenrosa, Mund, Gold …) | fest |

`shade` ist **exakt** die App-Funktion: `m = v => clamp(Math.round(f < 0 ? v*(1+f) : v + (255-v)*f), 0, 255)` je Kanal.
`K` (die Palette) hat die Felder `base, dark, deep, light, belly, bellyD, acc, gold, eye`. Für die statische Vorschau reichen `base/belly/acc`; die übrigen Töne ergeben sich aus der Legende. Standardfarben stehen in `appColors`; als **farblose Vorschau** nimm `base:#8a8a8a`, `belly:#e8e8ec`, `acc:#b0b0b8`.

**Bekannte Grenzen der statischen Daten** (die Live-Daten der App haben sie nicht):
- Gitter gelten für **Frame 0** und die Stimmung `idle`. Teile, die von der Animationsnummer abhängen (Flamme, Tentakel, Funken), stehen nur in einer Phase.
- Sie gelten für „Eigenfarbe gesetzt". Ohne Eigenfarbe benutzt der App-Code bei einzelnen Wesen feste Töne (z. B. der Geist ist dann weiß).
- Rund 0,5 % der Pixel weichen bei neuen Farben um **eine Stufe in einem Farbkanal** vom App-Original ab (Rundung).
- Qualle und Geist haben keine Arme/Beine. Beim Kristallwesen sind die Arme nicht markiert; dort Arme wie Rumpf behandeln.
- Das Muster `stripes/spots/stars/hearts` gibt es erst ab Stufe 2. Stufe 1 ist das Baby mit Eierschale (Schale steckt in der Body-Ebene).

## 6. Aufbau der 3D-Figur (Extrusion)
**Maß:** 1 App-Pixel = 1 Würfel mit Kantenlänge `pixelSize`. Option `fitHeight` (Meter) skaliert so, dass die Figur von `geo.top` bis `geo.bottom` genau diese Höhe hat (Stufe 6 ist 31–44 Pixel hoch; Ziel im Kart: **0,9–1,0 m**, Breite höchstens 0,6 m). Koordinaten wie im Spiel: `+X` links, `+Y` oben, `+Z` vorne. Ursprung = Fußpunkt (`geo.bottom`) in der Mitte.

**Ansicht:** Von vorne (orthografisch, entlang `-Z` auf `+Z` gesehen) muss die Figur der App **pixelidentisch** sein (Exaktheitsbeweis, Abschnitt 9). Von der Seite, von hinten und von schräg muss sie **plausibel** aussehen, denn im Rennspiel sieht die Kamera die Figur meist **von hinten**.

**Tiefe (Kissenprofil):**
- Body-Ebene: Pixel am Rand sind dünn, in der Mitte dick. Tiefe in Würfeln = `clamp(1 + abstandZumRand * 0.6, 1, maxTiefe)` mit `maxTiefe ≈ 0,45 × Breite des Wesens`, symmetrisch um die Ebene `z = 0`. Der Abstand ist die Pixeldistanz zur Silhouette (Distanztransformation über die Body-Ebene).
- Arme und Beine: gleichmäßig dick, etwa die halbe Rumpftiefe.
- `back`-Ebene (Flügel, Schwanz, Tentakel): flache Platte, 2–3 Würfel dick, **hinter** dem Körper (`z` negativ), Tentakel und Schwanz leicht gestaffelt.
- `face`-Ebene: **eine** Würfeldicke, sitzt bündig auf der Vorderfläche des Kopfes (also auf der Oberfläche des Kissenprofils, nicht in einer festen Ebene), damit sie bei jeder Kopfform anliegt und beim Kopfdrehen mitgeht.
- `front`-Ebene (Funken, Flammen): freischwebende Würfel oder Platten vor dem Körper.

**Farben der Flächen:**
- Vorderseite jedes Pixels: **exakt** die Farbe aus dem Frame.
- Seitenflächen: dieselbe Farbe, um 12 % abgedunkelt (`shade(c, -0.12)`).
- **Rückseite** (Blick von hinten): Pixel in Bauch-Tönen (`belly`/`bellyD`) bekommen die Körperfarbe `base` bzw. `dark`, denn der Bauch ist vorne. Der Umriss bleibt Umriss. Keine Gesichtsdetails auf der Rückseite. Rückseite sonst wie Vorderseite, um 8 % abgedunkelt.

**Teile (für die Bewegung):** Die Figur besteht aus getrennten Gruppen, jede mit eigenem Pivot:
| Teil | Pixel | Pivot |
|---|---|---|
| `torso` | Body-Pixel mit Tag 0 und `y > geo.neckY` | Fußmitte |
| `head` | Body-Pixel mit Tag 0 und `y <= geo.neckY`, plus die Face-Ebene | `(0, geo.neckY)` |
| `armL`, `armR` | Tag 1, Tag 2 | oberster, rumpfnächster Pixel des Arms (Schulter) |
| `legL`, `legR` | Tag 3, Tag 4 | oberster Pixel des Beins (Hüfte) |
| `back` | Back-Ebene | Rumpfmitte |
| `face` | Face-Ebene (Kind von `head`) | wie `head` |
| `front` | Front-Ebene | Rumpfmitte |

Wesen ohne Hals/Gliedmaßen (Qualle, Geist): `head` = `torso`, es gibt keine Arm-/Beinteile. Sie bewegen sich über Wippen (`bob`) und Quetschen (`squash`).

## 7. Animation: das gleiche Vokabular wie die App
Die App beschreibt jede Pose mit diesen Werten (siehe `buildSpecies`/`speciesArms`/`faceTurn` in `referenz/`). **Bewege die Teile über genau diese Werte**, damit später jede App-Animation 1:1 übernommen werden kann:

```ts
interface PixelmonPose {
  armL?: number; armR?: number;  // 0..1, 1 = Arm ganz oben (Hurra). Beide gleich: "armsUp"
  legL?: number; legR?: number;  // Beinhub in Pixeln: 0 Boden, 1 leicht angehoben, 2+ Tritt. "step" = Beine im Wechsel
  squash?: number;               // 0..2 Pixel: Körper wird flacher und breiter (Landen, Hüpfen)
  turn?: number;                 // -1..1 Kopf/Blick nach links(-)/rechts(+)
  nod?: number;                  // -1..1 Kopf in den Nacken(-)/Kinn auf die Brust(+)
  bob?: number;                  // Pixel, vertikales Wippen des ganzen Wesens (Schweben, Hüpfen)
}
```
| Wert | Umsetzung in 3D |
|---|---|
| `armL/armR` | Arm-Teil dreht um die Schulter nach oben, `rotation.z = ±lerp(0, 120°, wert)` (links/rechts gespiegelt). Bei 0: App-Ruhelage. |
| `legL/legR` | Bein-Teil wird um `wert * pixelSize` angehoben. Im Rennspiel sitzt die Figur: dann ist das ein Beinwippen (Tritt auf Gas/Bremse). |
| `squash` | `torso` und `head` skalieren in Y auf `1 - 0,06*squash`, in X/Z auf `1 + 0,04*squash`, Füße bleiben am Boden. |
| `turn` | `head` dreht um die Hochachse bis ±35°. **Wichtig:** Die App verschiebt dafür die Gesichtspixel. In 3D soll stattdessen der Kopf **wirklich** drehen. Hole die Face-Ebene daher mit `turn = 0` und drehe das 3D-Teil. |
| `nod` | `head` kippt um die Querachse, ±20°. |
| `bob` | ganze Figur wird um `bob * pixelSize` verschoben. |

**Gesichtsausdrücke** (`mood`, `blink`, `lid`, `wink`, `gazeX/Y`, `mouth`, `mouthOpen`, `cheek`, `nose`): Das passiert **nicht** über 3D-Transformationen, sondern durch **Austausch der Face-Ebene**. Die App zeichnet das Gesicht je Ausdruck neu; die Moods sind `idle, happy, sleep, dead, sick, tired, sad, surprised, angry, cry, chomp, yawn, eat`, Münder `o, wide, smile, grin, flat, frown, whistle, tongue`. `setFrame(frame)` ersetzt nur die Face-Würfel (billig). Halte einen kleinen Zwischenspeicher (Schlüssel = Ausdruck) für wiederkehrende Gesichter, damit nicht jedes Bild neu gebaut wird.

**Animationsfortschritt (`frame`, ganzzahlig):** Manche Wesen haben Teile, die sich pro Tick ändern (Schwanzflamme, Tentakelwellen, Funken, Schweben). Das sind Pixelunterschiede in `back`/`front`. `setFrame()` vergleicht je Ebene einen Hash der Pixel und baut nur geänderte Ebenen neu; der Rest wird wiederverwendet. Richtwert: höchstens **10 Neubauten pro Sekunde** je Figur (Animationstakt, nicht Spielbildrate). Die tatsächliche Tick-Rate der App-Animation steht in `02-takt.js` und wurde nicht geprüft.

**Übergänge:** Kein Überblenden zwischen Frames nötig. Poseänderungen (`armL` usw.) glättest du selbst mit `lerp`, damit Armbewegungen flüssig laufen, obwohl die Werte sprunghaft kommen.

**Beispiele, die das Rennspiel später braucht:** Fahren (Ruhe, `bob` leicht), Lenken links/rechts (`turn ±1`, `armL/armR` vorne/seitlich), Gas (`legR 1`), Boost/Sieg (`armL=armR=1`, Gesicht `happy`), Unfall (Gesicht `surprised`, `squash 2`), Niederlage (Gesicht `cry`, `nod 1`).

## 8. Integration (Vertrag zur App; **nicht** dein Auftrag, aber dein Typ-Vertrag)
Damit die Figur **exakt** so aussieht wie das echte Pixelmon des Spielers (seine Linie, Stufe, Farbe, Muster, Augenfarbe, Glanz), liefert die App den `PixelmonFrame` **live**. Dazu braucht die App-Seite (später, durch Andi/eine andere KI nach `docs/01-regeln.md`):
1. `PixBuf` (in `20-pixel-engine-monster.js`) merkt sich optional ein Teil-Tag je Pixel (`this.tag`), gesetzt in `speciesArms`/`speciesLegs` und in `limbFallback`.
2. `pxyApiExtra` (in `67-pxy-spiele.js`) bekommt `petPixels(opts)` und für Gegner/Bosse `rival.pixels(opts)`. Sie rufen `buildSpecies(line, stage, opts)` mit `{mood, frame, look, shiny, squash …}` auf und geben die vier Ebenen als `Px[]` zurück.
3. `PxyApi` in `pxy-api.ts` bekommt die entsprechenden Typen.
4. **Offene Entscheidung:** `rivals()` liefert heute **Gegner/Gewohnheits-Bosse** (`look` = Gegner-ID, gezeichnet über `foeThumb`), also **nicht** die 8 Pixelmon-Linien. Für das Rennen gibt es zwei Wege: (a) Gegner fahren als Pixelmon-Linien in zufälligen Farben (wie `roster.ts`), (b) die Gegner-Grafiken bekommen später dieselbe Pixel-Schnittstelle. Dein Code ist für beides gleich (er frisst nur `PixelmonFrame`).

Dein Code bekommt am Ende **nur `PixelmonFrame`-Objekte** und muss nicht wissen, woher sie stammen.

## 9. Exaktheitsbeweis und Prüfungen (Pflicht)
1. `verifyFrontView(rig, frame)`: Aus den erzeugten Würfeln die **Vorderansicht rekonstruieren** (für jedes (x,y) die Farbe des vordersten sichtbaren Würfels) und mit dem **Verbund der vier Ebenen des Frames** vergleichen (Reihenfolge `back → body → face → front`, spätere überdecken frühere). Ergebnis `{ total, mismatches }`. Für alle Linien × Stufen 1–10 aus `daten/` muss `mismatches === 0` sein. (Die Gitter stimmen mit der App bis auf die 0,5 % Rundung in 5b überein, das ist hier egal, denn du vergleichst gegen die Gitter, nicht gegen die App.)
2. Mit zwei verschiedenen Paletten (knallrot, Hellgelb) zeigt dieselbe Figur dieselbe Form.
3. Farbwechsel ohne Neuaufbau der Geometrie: `rig.recolor(frame)` setzt nur die Vertexfarben neu, wenn sich die Pixelpositionen nicht geändert haben.
4. Posen (`armL=1`, `turn=1`, `squash=2`) lassen keine Lücken oder Überschneidungen zwischen Teilen sichtbar werden: Pivot-Punkte so wählen, dass Arm am Rumpf und Kopf am Hals hängen bleiben.
5. Qualität im Kart: Rückansicht (Kamera hinter der Figur) sieht ordentlich aus; Silhouette von vorne bleibt auf kleiner Anzeige (480×272) erkennbar.

## 10. Technische Randbedingungen (verbindlich)
- **Performance:** höchstens ca. **8 000 Dreiecke je Figur** (Stufe 6), bis zu 12 Figuren gleichzeitig. Verdeckte Flächen nicht erzeugen (nur Außenflächen von Würfelgruppen). Gleichfarbige, direkt benachbarte Flächen zusammenfassen (Greedy Meshing). Je Teil **eine** `BufferGeometry` mit Vertexfarben, **ein** gemeinsames `MeshStandardMaterial` (`vertexColors: true`, `flatShading: true`, wie `FLAT` in `bake.ts`). Leuchtende Teile (Augenglühen, Kern, Flamme) dürfen in ein zweites Material `MeshBasicMaterial` mit Vertexfarben (wie `GLOW`).
- **Keine** Texturen, Shader, Bilddateien. Keine Abhängigkeit außer `three` (Import wie in `bake.ts`: `import * as THREE from 'three'`).
- Geometrie freigeben: `rig.dispose()`.
- Der Frame-Zugriff darf nicht ständig neue Objekte erzeugen (Speicherdruck auf dem Handy): wiederverwendete `Float32Array`-Puffer.
- **Glanzvariante (`shiny`):** kommt als andere Farben im Frame, plus `front`-Funken. Keine Sonderbehandlung nötig.
- **Eierstufe (Stufe 0):** nicht im Umfang. Stufe 1 (Baby mit Schale) ist normaler Frame.
- Hilfsfunktionen aus `assetLibrary.ts` sind nicht exportiert; schreibe deine eigenen.

## 11. Abgabe
1. `pixelmonVoxel.ts` vollständig und lauffähig (keine Platzhalter, kein „…").
2. Kurze Tabelle: Linie → Anzahl Würfel, Dreiecke (Stufe 3, 6, 10).
3. Das Ergebnis von `verifyFrontView` für alle 80 Kombinationen (Linie × Stufe).
4. Eine Liste der Entscheidungen, die du bei der Tiefe, den Pivots und den Rückseiten getroffen hast, und was nicht umgesetzt ist.

**Reihenfolge der Arbeit (bitte einhalten):** Erst nur den **Drachen** (`glut`, Stufe 6) komplett fertigstellen (Extrusion, Teile, Posen, Rückseite, `verifyFrontView`) und mir zeigen. Nach meiner Freigabe die übrigen sieben Wesen mit demselben Code.
