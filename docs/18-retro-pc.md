# 18 – Retro-PC („Röhren-Schreibtisch“)

> Stand v3.233 (Vollbild-Umbau, tippendes Monster; Klang & Einstellungen unverändert aus v3.232). Code: `src/js/69-retro-pc.js`, Stil: `src/css/69-retro-pc.css`, Tests: `tests/retro-pc.test.js`.
> Ursprung: Briefing von Andi (29.11.2026) und ein klickbarer Prototyp, der danach 1:1 eingebaut wurde.

## 1. Was es ist

Ein **eigener Vollbild-Bereich** („PX-OS“), kein Fenster und kein Schreibtisch mehr: Mehr → App → „Retro-PC“ schaltet einen Röhrencomputer ein, man taucht in eine eigene kleine App ein. Android-Zurück oder „AUS“ oben rechts beendet sie (Punkt fällt zusammen).

| Teil | Was es macht |
|---|---|
| **Einschalten** | Weißer Punkt geht auf (Strich → Fläche), Knistern + dumpfer Ton, dann BIOS-Zeilen (`PX-BIOS 1.0`, Speichertest, Tastatur, Kugelmaus, Pixelmonster-Name) mit leisem Tastenklick pro Zeile, danach der Desktop. **Tippen auf den Bildschirm überspringt den Start.** Bewegung reduzieren: direkt zum Desktop. |
| **Röhre** | Füllt den ganzen Bildschirm: Scanlines, gewölbte Ecken, Grün oder Bernstein (Knopf oben), Brummen solange an (abschaltbar). Obere Leiste: `< DESKTOP` (zurück), Titel, Farbe, `AUS`. |
| **Desktop** | Programme: **Spielwiese** (eigenes Symbol: Rutsche mit Ball), **Schreiben**, **Monster tippt**, **Klang** (Profil wählen und Tasten ausprobieren), **Kugelmaus**. Disketten: **Fotoalbum**, **Tagebuch**, **Notizen**, **Zeitkapsel** (noch leer). Symbole sind selbst gezeichnete Linien-Icons (SVG), das Monster-Programm zeigt das echte Pixelmonster. |
| **Tastatur** | Unten fest eingebaut, nur in Programmen mit Tippen (Schreiben, Monster, Klang). Selbst gezeichnete QWERTZ-Tasten (kein Eingabefeld!), Touch (mehrere Finger gleichzeitig; **Wischen über die Tasten tippt sie der Reihe nach**) und echte Tastatur (`keydown`/`keyup`, nicht solange ein Fenster offen ist). 30 Zeichen pro Zeile, Text unten verankert. |
| **Monster tippt** | Das Pixelmonster hüpft von Taste zu Taste und **tippt wie ein Mensch** (siehe 1a). |
| **Kugelmaus** | Eigenes Programm: **graue** Kugel mit dem Finger rollen (Rollgeräusch aus kurzen Rauschimpulsen, schneller = lauter und dichter), zwei Tasten klicken wie `switch`, „Kugel rausnehmen“: Das Pixelmonster putzt die Flusen aus dem Schacht. Bedient wird PX-OS direkt per Fingertipp (kein Mauszeiger mehr). |
| **Disketten** | Antippen: Klack, Laufwerk-Knattern, „LESE DISKETTE …“, dann öffnet das echte Fenster (`albumModal`, `moodModal`, `notesModal` – deren Schutz greift wie immer). Das Fenster liegt **über** PX-OS (Fenster z-index 50, PX-OS 45); schließt man es, ist man wieder auf dem Desktop. |

**Es wird nichts gespeichert, was getippt wird** – weder im Spielstand noch in `track()`.
Der Bildschirminhalt lebt nur im Speicher (`_rpc.lines`) und wird beim Verlassen eines Programms und beim Beenden geleert.

### 1a. So tippt das Pixelmonster („wie jemand wirklich tippt“)

Logik: `rpcMonNext(st, rnd)` (reine Funktion, ohne DOM, in `tests/retro-pc.test.js` getestet). Antrieb: `rpcMon(on)`.

- **Echte Sätze** aus `RPC_MON_TEXT` (nur Zeichen, die es auf der Tastatur gibt). Nach jedem Satz: Enter, dann Denkpause 0,9–1,6 s.
- **Tempo-Gänge** (`RPC_GEARS`), Wechsel alle 4–12 Tasten zufällig: *flow* 80–135 ms (Flurry), *steady* 140–230 ms, *careful* 260–470 ms pro Taste.
- **Menschliche Feinheiten:** nach Leerzeichen etwas länger, nach Komma deutlich länger; benachbarte Tasten gehen schneller, weite Sprünge langsamer; in 6 % der Fälle kurzes Stocken; in *steady*/*careful* selten ein **Vertipper** (Nachbartaste, kurze Pause, Backspace, richtige Taste). Nie schneller als 70 ms.
- **Sprung:** Jede Taste wird angesprungen (Position relativ zur Tastatur, Sprungdauer 55–150 ms je nach Tempo, kleiner Hüpfbogen per Web Animations API), dann gedrückt; die Taste bleibt je nach Tempo 50–120 ms unten. Bewegung reduzieren: kein Hüpfbogen, kein Übergang.
- Der Tastenklang ist der gewählte Klang (`rpcKey`), also hört man „jemanden tippen“.

## 2. Klang (wichtigster Teil)

Alles wird mit Web Audio erzeugt (`tone()`, eigenes `rpcNoise()` mit Hochpass, keine Audiodateien).
Alle Töne laufen über `sfxGain` → respektieren **Ton aus**, **Alles stumm**, Lautstärke und Effekt-Lautstärke.

Klangprofile in `RPC_KEYSETS = {id: {name, unlock, play(kind, row)}}`:

| id | Name | Klang | `unlock` (geplant) |
|---|---|---|---|
| `klack` | **Pflege-Klack** (Standard) | Exakt das Klacken der Pflege-Tasten (`keyClick()` in `75-patches-v3.51-v3.64.js`): Anschlag + „Thock“ beim Drücken, leises Rückfedern beim Loslassen. Pro Reihe minimal andere Tonlage, große Tasten tiefer und satter. | start |
| `soft` | Weich | Der App-Knopfton `sfx('sel')`: Dreieck 880 Hz, 40 ms, Tonhöhe 0,96–1,04, Pegel 0,5. Leertaste = `switch` tiefer, Enter = `ok`, Backspace = `no` (kürzer). | start |
| `mech` | Mechanisch | Rauschklick 8 ms + 1400 Hz 15 ms. | shop |
| `typer` | Schreibmaschine | Rauschen + dumpfer Schlag (~180 Hz), Klingel 2200 Hz 5 Zeichen vor Zeilenende, Wagenrücklauf bei Enter. | ach |
| `dome` | Gummikuppel | Dumpf, ~400 Hz, 30 ms, wenig Rauschen. | souvenir |
| `home` | Heimcomputer | Pulswelle p25, ~660 Hz, 25 ms. | shop |

Tastenarten (`RPC_KINDS`): `key`, `space`, `enter`, `back` und jeweils `…up` fürs Loslassen (nur der Pflege-Klack nutzt `…up`), dazu `bell` (Schreibmaschine).
Variation: `RPC_ROWF` (Reihe 0–4 = 1,06 … 0,94) plus Zufall pro Anschlag.
Vibration 6 ms (Buchstaben) bzw. 10 ms (große Tasten), nur wenn „Vibration“ an ist.

**Ruhe-Regel bleibt intakt:** Das Fenster hat kein Eingabefeld, deshalb greift `soundQuiet()` dort nicht. Falls sie doch greift (z. B. Fenster aus dem Quest-Reiter geöffnet), gibt es nur Vibration statt Ton – `rpcPlay`/`rpcKlack`/`rpcHumStart` fragen `soundQuiet()` ab.

## 3. Einstellungen (Einstellungen → Klang)

| Feld | Standard | Bedeutung |
|---|---|---|
| `S.settings.keyset` | `'klack'` | Gewähltes Klangprofil (auch im Retro-PC oben über die Chips). Unbekannte Werte fallen auf `klack` zurück (`rpcKeysetId`). |
| `S.settings.keysetGlobal` | `false` | „Tastenklang für alle Knöpfe“: `sfx('sel')` spielt dann den Tastenklang (Druck + Loslassen) – Haken in `sfx()` (`31-audio.js`), nicht in der Ruhezone. |
| `S.settings.rpcHum` | fehlt = an | „Röhre brummt leise“. |

Neue Felder kommen über `defaultState()` und **Migration v4** (`SCHEMA_V = 4`) auch in alte Spielstände.

## 4. Technik

- Zustand nur im Speicher: `_rpc` (`power`, `app` = null/Desktop oder `write|mon|klang|maus`, `lines`, `disk`, `booting`, Timer). Wird beim Beenden aufgeräumt (`rpcStopAll`).
- Öffnen: `rpcModal()` (Name bleibt wegen der Mehr-Kachel) hängt `#rpc` an `document.body` (Klasse `rpcopen` sperrt das Scrollen). Beenden: `rpcExit()`; `appBack()` (`74-patches…`) ruft es nach geöffneten Fenstern auf (Android-Zurück).
- Ablauf: `rpcBoot()` → `rpcBootDone()` → `rpcGo(app)` → `rpcRender()`. Ein Klick-Handler auf `#rpcscr` verteilt `data-app`, `data-disk`, `data-ks`.
- Echte Tastatur: globale `keydown`/`keyup`-Listener, nur wenn `#rpc` im DOM ist, ein Tipp-Programm läuft, **kein Fenster (`#mod`) offen** ist und kein Eingabefeld den Fokus hat.
- Pixelmonster: `icPet()` + `hydrate()`; ohne lebendes Monster ein Platzhalter-Smiley.
- Ruhe-Regel: `rpcKey`/`rpcPlay`/`rpcHumStart` fragen `soundQuiet()` ab (nur Vibration statt Ton).
- Logging: `track('rpc_open')`, `track('rpc_keyset', {id})`, `track('rpc_disk', {id})`, `track('rpc_mon')`, `track('rpc_fluff')` – nie Text.
- DEV-Pult → Abschnitt **RETRO-PC**: öffnen, einschalten (Start), ausschalten, Monster tippt, Kugel-Gag, Diskette einlegen, Klingel (`rpcDevSec`/`rpcDev`; schließt dafür ein offenes Fenster).

## 4a. Spielwiese (v3.277, Prototyp)
Programm „Spielwiese“ (erste Kachel in PX-OS, `69-spielwiese.js`): Der PC schließt sich, `#view` wird zur leeren Vollbild-Fläche (`body.playopen`, keine Reiter-Leiste, Android-Leisten aus). Elemente mit echten App-Klassen (`.btn`, `.mt`, `.shopit`, `.panel`, `.chip`) erzeugen und verschieben, dann Pixelmonster (👾) und Battle Engine (🎮) darauf loslassen. Startet immer leer; „↺“ lädt die zuletzt verlassene Szene. Die Werkzeugleiste `.playbar` ist nie Ziel (`CZ_SKIP`). Offen: eigene Elemente benennen, Größen wählen, Szenen speichern.
Vollbild: `rpcModal` blendet die Android-Leisten aus, `rpcExit` stellt sie wieder her (außer die Spielwiese ist offen).

## 5. Offen / nächste Schritte (Etappen aus dem Briefing)

| Etappe | Stand |
|---|---|
| 1. Fenster in Mehr, Tastatur + Röhre, Klang | ✅ v3.232 |
| 2. Mehrere Klangprofile + Einstellung „Tastenklang“ | ✅ v3.232 – **Freischalten fehlt noch** (alle Profile offen; `unlock` ist nur vorgemerkt: Mischung aus Shop, Erfolgen, Ausflugs-Souvenirs) |
| 3. Kugelmaus mit Rollgeräusch und Flusen-Gag | ✅ v3.232 |
| 4. Tipp-Meditation, Pixelmonster auf der Tastatur | ✅ v3.232, in v3.233 als Vollbild-Programme; Monster tippt jetzt wie ein Mensch |
| 7. Retro-PC als eigener Bereich (PX-OS) | ✅ v3.233 |
| 5. Sorgen-Fresser- und Zeitkapsel-Anbindung | offen – beide Features gibt es noch nicht (siehe `docs/99-todo.md` §10) |
| 6. Disketten | ✅ Grundgerüst: öffnen die echten Fenster. Offen: Inhalte direkt auf der Röhre als „Datei-Fenster“ zeigen (Fotos als Pixel-Vorschau, Tagebuch nach Freigabe), Polaroid-Diskette, Zeitkapsel-Briefe |

Weitere offene Punkte:
- **Andi gefallen die Profile Mechanisch, Schreibmaschine, Gummikuppel, Heimcomputer noch nicht.** Vorschlag: neu als Abwandlungen des Pflege-Klacks bauen (heller/dumpfer/kürzer), statt eigener Synthese.
- Modem-Einwahl-Gag: nur optional und kurz (Vorschlag aus dem Briefing, noch nicht gebaut).
- Sprechblasen des Pixelmonsters mit sehr leisem Tastenklang pro Buchstabe (optional aus dem Briefing).
- Eigene Daten-Disketten optisch klar von den Pixel-Update-Datenträgern (Kassette/Mini-Diskette, `66-pixel-update.js`) unterscheiden – aktuell große 3,5"-Disketten mit Etikett.
- Hinweis Dateinummer: Das Briefing nannte `69-retro-pc.js` „nach 66-pixel-update“; 67/68/69 waren da schon belegt (Reiter-Animationen, Zufalls-Takt, Seiten-Hintergründe, Papierkorb). `69-retro-pc.js` sortiert hinter `69-papierkorb-entwuerfe.js` – das passt, weil es nur Funktionen nutzt.


## v3.285 (Andi)
- Tipp-Meditation entfernt. Spielwiese hat ein eigenes Symbol, das „Monster tippt“-Symbol ist grün bzw. bernstein wie der Bildschirm.
- Leiste oben (‹ DESKTOP · GRÜN/BERNSTEIN · AUS) schlanker. Kugelmaus groß, als Maus von unten mit Kabel. Disketten-Symbol detaillierter.
- **Konsole** unten auf dem Desktop (`rpcConHtml`, `rpcConStart`, `rpcConCmd`): lustige Codes/Hinweise laufen durch, Eingabe mit Befehlen HILFE, VER, ZEIT, DATUM, NAME, CLS – Platzhalter für spätere Funktionen. Nichts wird gespeichert.

## v3.297 (Andi): wie ein echter alter PC
- **Aufbau** (`rpcModal`): Fenster-Titelleiste `.rpcwin` (blau wie Windows 3.x, Titel `#rpctitle`, **X** `#rpcx` = `rpcExit`) · beiger Röhrenmonitor `.rpcmonc` mit dickem Rahmen um `#rpcglass` · Knopfleiste `.rpcctl` **unten am Monitorrahmen**: ‹ DESKTOP · GRÜN/BERNSTEIN · Typenschild „PIXEL YOU / PX-OS“ · Drehregler (Deko) · Betriebs-LED · AUS/EIN · darunter das Rechnergehäuse `.rpcbase` mit zwei 5¼"-Laufwerken, Plakette „Consuetudo IA 13“ und rotem Netzschalter `#rpcpwr` · Tastatur wie bisher. Vorbild: IBM PC 5150 (Monitor auf dem Gehäuse, Netzschalter rechts, beige).
- **AUS** schaltet den PC jetzt aus (`rpcPower(false)`, Knopf heißt dann **EIN**), der rote Netzschalter ebenso. Schließen nur noch über **X** oder Android-Zurück.
- **Fehler behoben:** Die alte Leiste hieß `.rbar` – dieselbe Klasse ist global ein Fortschrittsbalken (`30-v2-components.css`, `background:#fff`). Darum lagen GRÜN und AUS auf Weiß. Die Klasse gibt es im Retro-PC nicht mehr (Test prüft das).
- **Kontrast:** Knöpfe dunkler Kunststoff mit heller Schrift, Typenschild/Plakette dunkel auf Beige, Titel weiß auf Blau – alles ≥ 4,5:1 (Test `retro-pc` rechnet die WCAG-Werte nach).
- **Konsole** (C:\PX>) nimmt 45 % der Bildschirmhöhe ein (mind. 120 px); bei wenig Höhe (Querformat) 40 %, Rechnergehäuse ausgeblendet.
- Sperren, Einstellungen und Mehr-Kachel unverändert (`rpcModal`, IDs `#rpc`, `#rpcglass`, `#rpcscr`, `#rpcback`, `#rpcphos`, `#rpcoff`, `#rpctitle` bleiben).


## v3.324 – Intro „Das leere Gerät“ (Story-Kapitel 0, `86-intro-vm.js`)

- Der **allererste Start** öffnet den Retro-PC im Intro-Modus (`_rpc.intro`, Klasse `#rpc.intro`): X, DESKTOP, GRÜN und AUS sind ausgeblendet, der Netzschalter reagiert nicht, Android-Zurück ist gesperrt (`appBack` → `introActive()`), `rpcExit` geht nicht.
- Ablauf: Einschalten wie immer (`rpcBoot`) → statt Desktop `introRun`: Konsole tippt `VM LIST` („Keine virtuelle Maschine gefunden“), `VM NEU PIXEL-VM`, `VM START PIXEL-VM` → Fenster **PIXEL-VM** springt im Schirm auf (Windows-3.x-Rahmen, darin Pixel OS in Lila/Gelb) → Setup mit 20 Balken-Segmenten und Treiber-Sprüchen → Neustart-Zeilen → **„Pixel OS wurde installiert – JETZT STARTEN“** (wackelndes Ei, pulsierender Knopf).
- **B2 Zoom:** `introGo` skaliert das ganze `#rpc` um die Mitte des Röhrenschirms (Variablen `--izs/--izx/--izy`), kurz vor dem Ende blendet die Phosphor-Schicht `#introflash` auf (eigene Ebene am `<body>`, nicht im skalierten Bereich), darunter schließt sich der Retro-PC, dann blendet die Schicht ab → Onboarding (`welcome`).
- **Überspringen** (Knopf unten rechts) springt zu „JETZT STARTEN“; starten muss man selbst. **Bewegung reduzieren:** alle Zeilen sofort, kein Aufspringen, kein Zoom – kurzes Ausblenden.
- Dauer ohne Überspringen etwa 12 Sekunden (BIOS ~2,5 s, Konsole ~4 s, Setup ~4 s, Neustart ~1,5 s) plus Zoom 1,3 s.
- DEV: Retro-PC-Pult → „Intro … abspielen“ (`rpcDev('intro')` → `introStart({replay: true})`, ändert den Spielstand nicht).

## v3.325 – Updater und Wiedergabe (Story S3, `69-retro-pc-updater.js`)

- Zwei neue Programme auf dem Desktop: **Updater** (`upd`, Symbol 5¼″-Diskette, rotes „!“ wenn `fwShowBtn()`) und **Wiedergabe** (`rep`, Film mit Play). `rpcRender` gibt sie an `updRender`/`repRender` weiter, Knöpfe tragen `data-upd` (Klick-Verteilung in `rpcModal`).
- `_rpc.after = {app, then}`: Programm, das nach dem Einschalten statt des Desktops startet (`rpcBootDone`). So öffnet `updOpen()` den PC direkt im Updater; `fwModal()` ruft nur noch `updOpen()`.
- **Brennen:** `fwBurn` → `updBurnScene` → Diskette ins Laufwerk A (`.upddisk` im ersten `.rpcslot`, CSS-Fahrt in 9 Stufen), Tastatur an, `rpcMon(true, {list, alive})` tippt Programmcode (eigene Satzliste der Reihe nach, sonst wie „Monster tippt“), Balken 20 Stufen über 7,2 s, Laufwerkslampe (`.rpcslot.busy`) + Knattern, Auswurf mit grünem Etikett → `fwBurnDone`.
- **Installieren:** `fwInstall` → `updInstallScene` → Diskette ins Laufwerk B, PIXEL-VM-Fenster (gleiche Klassen `.ivm` wie das Intro), nervöses Pixelmonster unten links, Neustart-Zeilen → `fwInstallDone(true)` (zeigt dann kein Fenster, gibt den Story-Schritt zurück).
- **Freischalt-Szenen** stehen in `UPD_SCENES` (Schlüssel = `STORY_STEPS[].scene`). Bisher `upd_saver`: Röhre dunkelt ab (Zzz), Schoner-Text schwebt 5,2 s drehend über den Schirm, dann Karte mit „JETZT ANSEHEN“/„WEITER“. Schritte ohne eigene Szene zeigen ihr altes Fenster nach dem Verlassen.
- Während einer Szene: `#rpc.updbusy` blendet X/DESKTOP/AUS aus, `rpcExit` geht nicht, „ÜBERSPRINGEN ›“ und Android-Zurück (`appBack` → `updSkip`) springen ans Ende des Abschnitts. Querformat: Gehäuse wird für die Szene schmal eingeblendet, Überspringen sitzt oben.
- `rpcTyping()` ersetzt die Abfrage `RPC_TYPING.includes(app)`: beim Brennen tippt die Tastatur auch im Updater.
- DEV-Pult Retro-PC: Updater öffnen, Szene Brennen/Installieren/Schoner (alle als Wiedergabe, ändern nichts).

## v3.326 – Kapitel 2 im Updater (Fehl-Update, Trojaner, Port)

- Ist der Story-Schritt `fails` (Update 2), bleibt der Installer bei 99 % stehen: `updStall` (Block zuckt, `#rpcglass.updglitch`, rote Paket-Zeile, Pixelmonster `.scared`) → `updHorse` (Holzpferd `.updhorse` springt per CSS-Bogen von Laufwerk B in die VM, Ziel über `--hx/--hy`) → `updError` (FEHLER 0x02, hier wird `fwInstallDone(true)` aufgerufen) → `updPort` (32×32-Canvas mit `walkPortalDraw`, vierfach vergrößert) → `updPortEnd` (Karte). Zeiten in `UPD_FAIL_MS`.
- Überspringen/Zurück in jeder dieser Phasen → `updPortEnd` (holt das Installieren nach, wenn es noch nicht passiert ist). Kurzfassung bei „Bewegung reduzieren“: direkt die Karte mit stehendem Port, kein Pferd.
- Konsole: Zeilen aus `trojanConLines()` mischen sich nach Kapitel 2 unter `RPC_CON_LINES`; Befehle PFERD, TROJANER, HOLZPFERD, PORT (`trojanConCmd`).
