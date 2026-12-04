# Auftrag: Pixelmon-Fahrer als 3D-Asset (`pixelmonDrivers.ts`) für Pixel Racing

Kopiere alles ab der nächsten Zeile in die andere KI und hänge die Ordner `bilder/` und `referenz/` an (am besten alles aus `pixelmon-briefing.zip`). Die KI muss Bilder lesen können; sonst sind die Beschreibungen in der Tabelle die einzige Vorlage.

---

## Rolle
Du bist ein erfahrener TypeScript-/three.js-Entwickler und Low-Poly-Designer. Du baust ein neues, **prozedurales 3D-Asset** (keine Bilddateien, keine GLB-Importe), das im selben Stil und mit denselben Hilfsfunktionen funktioniert wie die vorhandene Datei `assetLibrary.ts`.

## Hintergrund
„Pixel You" ist eine Monster-Habit-Tracker-App. Die Spielfigur heißt **Pixelmon** (Pixelmonster). Darin steckt das Rennspiel **Pixel Racing** (TypeScript, three.js r186, läuft auf dem Handy in einer kleinen WebView, ca. 480×272 px Display).

Bisher sitzen im Kart **Tierkostüm-Fahrer** (`buildAnimalDriver`), die vorne eine runde Öffnung haben, aus der das 2D-Gesicht des Pixelmon schaut. Jetzt sollen stattdessen **echte Pixelmon-Figuren** (die Spielwesen der App) als 3D-Fahrer entstehen.

## Deine Aufgabe
Erstelle **eine einzelne neue Datei `pixelmonDrivers.ts`** mit 3D-Fahrern für die **8 Wesen-Linien** der App (siehe Abschnitt „Die 8 Wesen"). Zubehör (Hüte, Brillen, Rucksäcke, Umhänge …) ist **nicht** Teil des Auftrags und soll weggelassen werden.

### Wichtigste Vorgabe: farblos, später einfärbbar
Die App erlaubt dem Spieler, jedem Pixelmon eine **freie Körperfarbe** (`#rrggbb`), Augenfarbe und ein Muster zu geben. Deshalb:

1. Entwirf die Figuren **in neutralem Weiß/Hellgrau/Grau** (nur Helligkeitsstufen, kein Farbton), damit Form und Schattierung ohne Farbe gut lesbar sind.
2. Jedes Teil gehört zu genau **einem Farb-Slot**:
   | Slot | Bedeutung | Entspricht in der App |
   |---|---|---|
   | `base` | Hauptkörper, Kopf, Gliedmaßen | `K.base` |
   | `belly` | Bauch, Schnauze, Innenohren, Pfoten | `K.belly` |
   | `accent` | Hörner, Flecken, Kristalle, Leuchtpunkte, Antenne | `K.acc` |
   | `dark` | Schatten-/Kontrastteile (automatisch aus `base` abgeleitet) | `K.dark` |
   | `ink` | feste Details: Augen, Nasen, Nähte, Krallen (nicht einfärbbar) | fix `#1a1030` |
   | `glow` | feste Leuchtteile (emissive), z. B. Kern, Augen-Glühen | fest oder `accent` |
3. Die Einfärbung muss **vor** dem Backen passieren (siehe „Technische Randbedingungen"). Darum bekommt jeder Builder eine Palette als Parameter:

```ts
export interface PixelmonPalette {
  base: number;    // z. B. 0xe8503a
  belly: number;
  accent: number;
  eye?: number;    // optional, sonst ink
}
export const NEUTRAL_PALETTE: PixelmonPalette = { base: 0xd9d9de, belly: 0xf4f4f6, accent: 0xa8a8b0 };
export function paletteFromHex(base: string, belly?: string, accent?: string, eye?: string): PixelmonPalette;
export function buildPixelmonDriver(line: PixelmonLine, palette?: PixelmonPalette, options?: { stage?: number }): THREE.Group;
export type PixelmonLine = 'glut' | 'welle' | 'spross' | 'funke' | 'schatten' | 'kristall' | 'fuchs' | 'robo';
```

   - Ohne Palette: `NEUTRAL_PALETTE` (die farblose Version).
   - `dark` wird intern abgeleitet: `base` um ca. 26 % abdunkeln (wie `shade(base, -0.26)` in `20-petColors-auszug.js`).
   - Abgeleitete Farben nie hart einkodieren, immer aus der Palette berechnen.
4. Zusätzlich eine Funktion `retintPixelmon(group, palette)`, die eine schon gebaute Figur umfärbt (über `userData.slot` an jedem Mesh: `'base' | 'belly' | 'accent' | 'dark' | 'ink' | 'glow'`). Für die Vorschau/Showroom-Ansicht.

## Die 8 Wesen – Vorlagen sind die Bilder im Ordner `bilder/`
**Schau dir zuerst die Bilder an.** Sie sind direkt aus dem Zeichencode der App erzeugt (also exakt so, wie die Wesen im Spiel aussehen) und zeigen jede Linie in den Stufen 3, 6 und 10:

- `bilder/00_alle_stufe6.png` – Übersicht aller 8 Wesen in der Ziel-Stufe
- `bilder/<linie>_stufe6.png` – jedes Wesen groß
- `bilder/<linie>_uebersicht.png` – Stufe 3 / 6 / 10 nebeneinander

Die Vorlage ist die **Stufe 6 („Erwachsen")**. Die Bilder sind 2D-Pixelart; du baust daraus **3D-Low-Poly-Figuren**, die dieselbe Silhouette, Proportionen und Erkennungsmerkmale haben. Die Farben auf den Bildern sind die Standardfarben der Wesen und **nicht** in die Modelle zu übernehmen (die Modelle sind farblos, siehe oben). Merke dir aber, welche Teile in den Bildern welche Farbe haben, denn daraus ergibt sich der Slot (z. B. Drache: roter Körper = `base`, beiger Bauch = `belly`, Hörner/Flamme = `accent`).

Die Dateien `referenz/23-creatures.js` und `referenz/78-wesen-fuchs-robo.js` enthalten den Zeichencode. Daraus kannst du Proportionen und Details ablesen (Kopfgröße `rx/ry`, Körper `brx/bry`, Hörner, Flügel, Ohren). Du musst den Code nicht verstehen oder portieren; die Bilder reichen als Vorlage. Nutze den Code nur, wenn ein Detail auf dem Bild unklar ist.

| Linie | Name | Was man auf dem Stufe-6-Bild sieht (Wiedererkennung) |
|---|---|---|
| `glut` | Drache | Rundlich, breiter Kopf mit zwei kleinen hellen Hörnchen, beige Bauchplatten mit Querstreifen, zwei Fledermausflügel seitlich am Rücken, kurze Stummelarme, Schwanz mit kleiner Flamme (Flamme = `glow`) |
| `welle` | Qualle | Große halbrunde Glocke mit Rüschenrand, ein sternförmiger Kern in der Glockenmitte (`accent`), Leuchtpunkte, viele wellige Tentakel und zwei längere Mundarme. Keine Beine, schwebt |
| `spross` | Pilzwesen | Roter Fliegenpilz-Hut mit großen weißen Punkten (Punkte = `belly`, Hut = `accent`), darunter ein cremefarbenes Gesicht/Körper, grüne Moos-Hände, kleine Pilzfüße. Der Körper ist hell, der Hut ist die Akzentfarbe |
| `funke` | Alien | Sehr großer, runder Kopf, zwei dünne Antennen mit weißen Kugeln, halbtransparenter Glashelm-Rand (als hellen Ring modellieren, nicht transparent), kleiner schmaler Körper, Armstummel |
| `schatten` | Geist | **Auf Stufe 6 ein Kapuzen-Umhang**, kein Laken: spitze Kapuze, dunkles Gesicht-Loch mit zwei leuchtenden Augen (`glow`), glatter Umhang, ausgefranste Zipfel unten, keine Beine. (Stufe 3 ist das klassische weiße Gespenst, Stufe 10 trägt Krone und Sterne; beides optional) |
| `kristall` | Kristallwesen | Grauer Stein-Körper mit Armstummeln, darauf ein Kopf mit Kristall-Helm aus eckigen Facetten, ein leuchtender Kern in der Brust (`glow`/`accent`), Gesicht mit kleinen Augen |
| `fuchs` | Mondfuchs | Orange Fellknäuel, sehr breiter Kopf mit zwei spitzen Ohren, kleine Mondsichel an der Stirn (`accent`), cremefarbener Bauch und Schnauze, großer buschiger Schwanz mit heller Spitze, Arme vorne |
| `robo` | Mega-Roboter | Roter Helm mit zwei gelben V-Antennen/Kamm und dunklem Visier mit zwei LED-Augen (`glow`), weiße Schulterplatten, V-förmiger Oberkörper mit rundem Brustemblem, gelber Gürtel, gelbe Hände/Stiefel (`accent`) |

Pro Linie **eine** Form ist genug (entspricht „Erwachsen", Stufe 6). Optionaler Bonus: `options.stage` 1–10 skaliert Größe und blendet Details ein; das ist nicht Pflicht.

Stil: **Chibi/Plüsch**, großer Kopf (ca. 45 % der Figurhöhe), runde Formen, flache Schattierung, passend zu den vorhandenen Tierkostümen. Es muss auf einem winzigen Display bei Tempo noch **an der Silhouette** erkennbar sein: klare, übertriebene Formen, keine Feinheiten unter ca. 2 cm.

## Technische Randbedingungen (verbindlich)
**Koordinaten und Maße** (aus `assetLibrary.ts`)
- `+X` = links, `+Y` = oben, `+Z` = vorne. Einheiten: Meter.
- Ursprung der Figur = Sitzpunkt am Boden des Fahrers, Blick nach `+Z`.
- Höhe wie die Tierkostüme: Kopfoberkante bei ca. **0,95–1,0 m**, Breite höchstens **0,6 m**, Tiefe höchstens **0,5 m** (sitzt im Kart-Cockpit, `driver-socket`; Kart ist 1,82 × 1,16 m).
- Figuren sitzen: kurze Beine nach vorne, Arme nach vorne zum Lenkrad. Schwebende Wesen (`welle`, `schatten`) „sitzen" auf einem Schwebe-Ansatz knapp über dem Sitz.

**Backen (wichtig, sonst bricht die Performance ein)** – siehe `bake.ts`
- Alles Einfarbige muss ein `THREE.MeshStandardMaterial` **ohne** `map`, **ohne** `transparent`, **ohne** `alphaTest`, **nicht** `DoubleSide` sein, dann wird es verschmolzen. Das Material-Cache-System `material()` aus `assetLibrary.ts` nachbauen (Cache nach Farbe), `flatShading: true`.
- Leuchtteile: `emissive` gesetzt und `emissiveIntensity > 0.6` → landet im `GLOW`-Topf.
- `bake()` liest die Farbe aus `material.color`. Darum **muss die Palette beim Bauen** angewendet werden, nicht erst danach.
- Durchsichtiges (Geist-Laken, Qualle) nur sparsam: transparente Teile werden nicht verschmolzen. Besser: helle Vollfarbe plus Dither-/Streifenoptik über Geometrie statt Transparenz.

**Budget pro Figur**
- höchstens ca. 60 Meshes und 4 000 Dreiecke; Kugeln 8–16 Segmente. Bis zu 12 Fahrer plus Geisterauto gleichzeitig.
- Keine Texturen, keine Shader, keine Bilddateien, keine Abhängigkeiten außer `three`.

**Benennung**
- Jedes Mesh bekommt einen sprechenden `name` und `userData.slot`.
- Die Stirnmitte bekommt ein leeres `THREE.Object3D` namens **`face-slot`** (Position vorne am Kopf). Das Spiel kann dort bei Bedarf das 2D-Gesicht des Spielers als Kreis-Textur einsetzen. Die Figur soll aber **auch ohne** Gesichtstextur gut aussehen (eigene Augen aus `ink`/`glow`-Teilen).
- Nur Gesicht und Kopf dürfen später animiert werden: Kopf als eigene Gruppe **`head`**, Arme als **`arm-left` / `arm-right`**, damit das Spiel sie wippen lassen kann.

**Code-Stil**
- TypeScript `strict`, ES-Module, `import * as THREE from 'three';`.
- Kommentare auf Deutsch, kurz (so wie in den vorhandenen Dateien).
- Hilfsfunktionen (`group`, `mesh`, `box`, `sphere`, `cylinder`, `cone`, `torus`) sind in `assetLibrary.ts` **nicht exportiert**. Kopiere sie in deine Datei (oder exportiere sie nicht neu, sondern definiere eigene mit gleicher Signatur). **Ändere `assetLibrary.ts` nicht.**
- Keine globalen Seiteneffekte beim Import, keine `window`-/`document`-Zugriffe.

## Einbindung (nur als Hinweis, nicht deine Aufgabe)
- Das Spiel ruft heute in `kartModel.ts` `buildAnimalDriver(livery.animal)` auf und setzt ein Gesicht auf eine runde Öffnung. Später ersetzt es das durch `buildPixelmonDriver(line, paletteFromHex(look.col, …))`.
- Die Linie und `look.col` kommen aus der App (Spielstand). Für Gegner/Bosse nimmt das Spiel die Basisfarbe der Linie aus `LINES[line].base`.
- Bosse bekommen im Spiel eine goldene Krone; das machst du **nicht**.

## Abgabe
1. Die vollständige Datei `pixelmonDrivers.ts` (lauffähig, ohne Platzhalter und ohne „…").
2. Eine kurze **Showroom-Funktion** `buildPixelmonLineup(palette?)`, die alle 8 Figuren nebeneinander (Abstand 1,2 m) in eine `THREE.Group` stellt, damit ich sie anschauen kann.
3. Eine Tabelle: Linie → Anzahl Meshes, geschätzte Dreiecke.
4. Eine kurze Liste, was du nicht umsetzen konntest oder wo du etwas vereinfacht hast.

**Qualitätsprüfung vor Abgabe** (bitte selbst durchgehen und bestätigen):
- [ ] Alle 8 Linien bauen ohne Fehler, auch mit `NEUTRAL_PALETTE`.
- [ ] Jedes Mesh hat `name` und `userData.slot`.
- [ ] Keine Transparenz/Texturen außer ausdrücklich begründet.
- [ ] Maße im Rahmen (Höhe ≤ 1,0 m, Breite ≤ 0,6 m).
- [ ] Mit einer knallroten und einer gelben Palette bleibt die Figur gut lesbar (Kontrast Base ↔ Belly ↔ Accent).
- [ ] Datei hat keine Importe außer `three`.
- [ ] Jede Figur ist neben ihrem Bild `bilder/<linie>_stufe6.png` sofort wiederzuerkennen (gleiche Silhouette, gleiche Merkmale).
