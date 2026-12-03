# 21 – PXY-Konsole (Pixel-You-Handheld)

> **Name:** Die Konsole heißt überall **PXY** (Pixel You). „PSP“ ist eine geschützte Marke – nicht in Oberfläche, Code, Dateinamen oder Bildern verwenden.

> Stand v3.296. Code: `src/js/67-pxy-konsole.js`, Stil: `src/css/67-pxy-konsole.css`, Test: `tests/pxy-konsole.test.js` (ohne jsdom).
> Die PXY ist die **Vorbereitung für ein späteres Update**: Darauf laufen später Jump-and-Run-Spiele und ein Kart-Spiel mit eigener, größerer Grafik.

## 1. Was es ist

- Knopf **„PXY“** im Bereich **UPDATE-FUNKTIONEN** (unter den Bedürfnissen), direkt neben „Schoner“ (`updFnList` in `43-view-pet.js`). Immer sichtbar (`pxyUnlocked()` → `true`; später kann man ihn an ein Pixel-Update koppeln).
- Öffnet eine **eigene Vollbild-Ansicht** `#pxy` am `<body>` (wie Schoner und Retro-PC). Ei und Konsole auf dem Pixel-Reiter bleiben unverändert.
- Solange sie offen ist: `body.pxyopen` → `screenCovered()` (`39-vorrang.js`) → im Hintergrund läuft nichts (Rang `cover`). Beim Öffnen werden laufende Szenen/Effekte beendet (`rpcQuietBehind`) und die Android-Leisten ausgeblendet (`saverSysBars`).
- **Schließen:** HOME-Taste, Android-Zurück (`appBack`, `74-patches-v3.33-v3.50.js`), Esc auf einer Tastatur.
- **Querformat:** In der Handy-App sperrt `pxyLock(true)` die Drehung auf Querformat (Capacitor `ScreenOrientation`). Beim Schließen stellt `applyOrient()` die eigene Einstellung wieder her. Klappt das Sperren nicht (Browser), dreht `pxyFit()` das Gehäuse im Hochformat um 90° (`_pxy.rot`, Klasse `#pxy.rot`); Finger-Wege und Neigung werden dann mitgedreht (`pxyLocal`, `pxyTiltMap(…, rot)`).
- Der frühere DEV-Schalter (dunkles Farbschema der ganzen App, `html.psp-mode`, `S.devPsp`) ist entfernt. Im DEV-Pult (Reiter System) öffnet „🎮 PXY öffnen“ jetzt die echte Konsole. Ein altes `S.devPsp` im Spielstand wird nicht mehr gelesen.

## 2. Gehäuse

Klavierlack-Schwarz nach dem klassischer Breitbild-Handheld, Entwurf in 700 × 304 Einheiten (`PXY_CFG.baseW/baseH`), skaliert per `transform`:

- oben **L/R**-Schultertasten (silbern),
- links **Steuerkreuz** (ein Finger, Daumen kann rollen, Diagonalen) und darunter der **Analog-Nub**, Lautsprecher-Gitter,
- Mitte **Display** im schwarzen Rahmen, darunter **HOME · PXY · SELECT · START**,
- rechts die vier **Symboltasten** △ ○ ✕ □ (als SVG, gedämpfte Farben), grüne Strom-LED.

Alle Beschriftungen hell auf dunkel (Kontrast deutlich über WCAG AA). Gedrückte Tasten bekommen `.dn` (eingedrückt, dunkler). Bei „Animationen entfernen“ ohne Übergänge.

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

## 6. Spiel einbauen (z. B. Kart)

```js
pxyRegisterGame('kart', {
  name: 'Pixel-Kart',
  start(api) { /* Strecke laden */ },
  frame(dt, api) { const a = api.axis(); /* … */ api.low.fillRect(0, 0, 240, 136); api.present(); },
  key(k, down, api) { if (k === 'start' && down) { /* Pause */ } },
  stop(api) { /* aufräumen */ }
});
pxyRun('kart');      // nur bei offener PXY; Schleife läuft nur, solange ein Spiel läuft
pxyStopGame();       // zurück zum Platzhalter-Bild
```

`api`: `W/H` (480 × 272), `gameW/gameH` (240 × 136), `ctx` (Display), `low` (Pixel-Ebene), `present()`, `down(k)`, `axis()`. `dt` ist auf 0,05 s begrenzt; bei verstecktem Fenster wird kein Bild berechnet. Fehler im Spiel landen im Fehlerprotokoll und beenden das Spiel.

## 7. Offen

- Freischaltung an ein Pixel-Update koppeln (aktuell immer sichtbar).
- Spiele-Auswahl (XMB-artiges Menü) auf dem Display, sobald es das erste Spiel gibt.
- Lautstärke-/Helligkeitstasten gibt es bewusst nicht.
