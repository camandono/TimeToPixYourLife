# Archiv: alte README (bis v3.201)

> Hierher verschoben in v3.202, damit die README im Hauptordner kurz bleibt. Inhalt unverändert: alte Übergaben, „Neu in vX.Y“-Abschnitte, frühere Arbeitsanleitungen. Aktuell gültig ist `docs/` (Einstieg: `docs/README.md`, `docs/00-kai-lesen-erst.md`). Neue Versionen stehen nur noch in `docs/08-changelog.md`.

## ▶ ÜBERGABE · NÄCHSTE SITZUNG (Stand v3.143, 27.11.2026)
**Wo wir stehen:** Pixelmon-Leben (Reaktionen/Alltag im Spiel), Gesichtsteile, DEV-Testpult, 5 neue Display-Effekte (`fx-knabbern`, `fx-glasbruch`, `fx-spiegel` mit Kamera, `fx-flut`, `fx-zoomies`) – Details in „Neu in v3.127 … v3.136“. Restliche 12 Display-Effekte: `docs/07-display-effekte.md`.
**Vor dem nächsten APK-Build:** `npm install` + `npm run verify` (Pflicht, ohne Rückfrage; `docs/01-regeln.md`, Abschnitt 0) (die jsdom-Tests liefen in den letzten Sitzungen mangels Netz nicht; VM-Tests `dev-content`, `dev-display`, `pixel-life` sind grün).

### Nächster Auftrag des Nutzers: Quest-Logik, XP-Verteilung und Statistik verbessern
**Stand:** Punkte 1–6 erledigt – Auftrag „Quest-Logik, XP, Statistik“ abgeschlossen. **Nächstes:** Display-Effekte Gruppe (a) – siehe Pixel-FX-Übergabe unten.

**Item-Durchsicht (v3.141) erledigt** für Essen, Samen, Spielzeug, Outfits, Spezial. **Für später gemerkt (Wunsch des Nutzers):** Sticker, Hintergründe, Gerät (Gehäuse/Display) und Upgrades genauso durchsehen und erweitern.
Erste Durchsicht (noch **nichts geändert**), Fundstellen und Vorschläge – in dieser Reihenfolge angehen, jeweils mit Test:
1. ✅ **ERLEDIGT in v3.137** – **Disziplin steigt zu schnell** (`grantHabit`, `70-patches-v2.60-v2.83.js`): jede erledigte Quest gibt `+40 × pm` Disziplin → nach 2–3 Quests 100. Folge: der XP-Bonus „Disziplin ≥ 75 → +10 %“ (`xpMult`, `33-simulation-xp.js`) ist praktisch immer an, Ermahnen/Loben verlieren Bedeutung. Vorschlag: +8 je Quest (Zähl-Quests anteilig), täglicher Deckel.
2. ✅ **GEPRÜFT in v3.138, bleibt so** – Rechnung mit Pflege-XP (Deckel 30/Tag) und Boni: *wenig* (2 Quests + etwas Pflege ≈ 47 XP/Tag) → Stufe 5 nach ~20 Tagen, Stufe 10 nach ~8 Monaten; *normal* (5 Quests ≈ 120 XP/Tag) → Stufe 5 nach ~8 Tagen, Stufe 10 nach ~3 Monaten; *viel* (10 Quests ≈ 270 XP/Tag) → Stufe 10 nach ~6 Wochen. Das trifft das Ziel. **Achtung:** `STAGE_XP` nie erhöhen – `xpAdjust` stuft Monster zurück, wenn ihre XP unter die Schwelle fallen. Ursprüngliche Notiz: **XP-Kurve prüfen** (`STAGE_XP` in `13-data-monster-lines.js`: 0/60/200/450/900/1700/3000/4800/7500/11500; Quest-XP `RANKS` in `10-data-categories-enemies.js`: E5 D10 C15 B25 A40 …; Serienbonus +2 %/Tag bis +20 %, Mut +50 % bei wenig Energie, XP-Kristall, Ausrüstung, Deckel `XP_MULT_CAP`, Pflege-XP gedeckelt über `PLAY_XP_CAP`). Bei ~5 mittleren Quests/Tag ≈ 75–100 XP → Endstufe nach ~4–5 Monaten. Ziel festlegen (z. B. Stufe 5 nach ~2 Wochen, Stufe 10 nach ~3 Monaten) und mit einer kleinen Simulation (Node, ohne DOM) die Tage je Stufe für „wenig / normal / viel“ ausrechnen, dann `STAGE_XP` anpassen. Spielstand nicht migrieren nötig (Stufe hängt an `p.xp`), aber bestehende Monster nicht zurückstufen.
3. ✅ **ERLEDIGT in v3.138** – Hinweis lautet jetzt „2. Runde heute: ½ Belohnung“ / „3. Runde heute: ¼ Belohnung“. Ursprüngliche Notiz: **Zähl-Quests** (`pm`: 1 → 0,5 → 0,25): sinnvoll, aber im Toast nur als „Wiederholung ×0,25“ – verständlicher: „3. Runde: ¼ Belohnung“. Truhen bei Serien 7/14/30/60/100 nur einmal je Quest (gut).
4. ✅ **GEPRÜFT in v3.138** – Zähl-Quest 3× abgehakt, 3× zurück → XP, Münzen, Disziplin, Zähler, Eigenschaft exakt wie vorher; erneut 3× abgehakt → identische Werte (keine neuen Zufallsbelohnungen). Ursprüngliche Notiz: **Rückgängig/erneut abhaken** bucht exakt zurück (gut, `h.undo`). Prüfen: Zähl-Quests mehrfach zurück + wieder vor.
5. ✅ **ERLEDIGT in v3.139** – siehe „Neu in v3.139“. Ursprüngliche Notiz: **Statistik** (`83-views-stats-diary-money-trophies.js`, `50-quest-calendar-diary-stats.js`): Vorschlag für einen logischeren Aufbau mit Reitern **Heute · Woche · Monat · Gesamt**; oben 3–4 Kennzahlen (erledigt/geplant, Quote, längste Serie, XP), darunter je Kategorie Balken, Wochen-Heatmap (Kalender gibt es schon), „beste/schwächste Quest“, Trend zur Vorwoche (↑/↓), Gegner-Fortschritt, Monster-Werdegang (Stufen mit Datum). Daten kommen aus `S.events` (`track('quest', …)` enthält `hid, cat, rank, xp, coins, low, plus, redo`) – keine neuen Speicherfelder nötig. Für das Dashboard die vorhandenen Ereignisse einmal pro Ansicht aggregieren (Cache wie `questEvents()`).
6. ✅ **ERLEDIGT in v3.140** – Nachmeldungen kommen nacheinander (`questFollow`). Ursprüngliche Notiz: Kleinkram: Fundstück-Chance 8 % je Quest und Schatztruhen-Modal können sich mit dem Quest-Toast überlagern – nacheinander zeigen.

## ▶ ÜBERGABE · Stand der Pixel-FX-Überarbeitung (zuletzt aktualisiert: v3.127)
**Auftrag:** Alle DEV-Animationen und -Reaktionen im einheitlichen 90er-Pixelstil neu bauen (nicht zu grob, gut erkennbar, „einfach schön“), Fehler beheben, und die Architektur so vorbereiten, dass später eine Auswahl an Animationen/Reaktionen im Spiel möglich ist. Es gibt mehrere Monsterlinien (8), Stufen (1–10), Größen und Formen – alles muss zu jedem Monster passen.

**Erledigt**
- ✅ Fundament: `99-dev-pixel-fx.js` (Toolkit + Laufzeit, Geometrie-Anker, Sprites, Schrift, Dither, Auswahl-Vorbereitung `pfxPick`).
- ✅ 12 Reaktionen komplett neu: `99-dev-pixel-reactions.js` (+ neue Gesichter `surprised`/`angry`/`cry` in `23-creatures.js`).
- ✅ 12 Alltagsszenen komplett neu: `99-dev-pixel-scenes.js` (altes `97-dev-everyday.js` entfernt).
- ✅ **v3.126: Alltagsszenen mit Armen, Beinen und Kopfdrehung** (alle 12), Requisiten hängen an Hand und Mund – siehe „Neu in v3.126“.
- ✅ **v3.125: Ersatz-Gliedmaßen für alle 80 Monster** (Qualle, Geist, Baum, Babys …), Elefanten-Ohren als Arme – siehe „Neu in v3.125“.
- ✅ **v3.124: Gliedmaßen und Kopfdrehung in den Reaktionen genutzt** (Arme/Beine links/rechts, `turn`/`nod`), zwei neue Reaktionen `react-no`/`react-yes` – siehe „Neu in v3.124“.
- ✅ Tests: `tests/pixel-fx.test.js` (alle 24 × 8 Linien × Stufen 1/4/7/10 × 3 Positionen), `tests/dev-everyday.test.js`, angepasst `tests/dev-content.test.js`.

- ✅ **v3.127: Pixelmon-Leben** – Reaktionen + Alltag sind im Spiel verdrahtet, Katalog neu sortiert (`rx-…`/`ax-…`), Konflikt-, Neige- und Soundregeln – siehe „Neu in v3.127“. Punkt 3 unten ist damit erledigt.

- ✅ **v3.130: Gesichtsteile (Mund, Augen, Nase, Wangen), DEV-Testpult, `docs/07-display-effekte.md`.** Nächster Schritt: die 16 Display-Effekte einzeln – zuerst die Anleitung lesen.

**Offen (empfohlene Reihenfolge)**
1. ⏳ **15 Display-Effekte** noch im alten Overlay-System (`88`–`96`): Biss von innen (`bite`), Glasbruch (`glass`), Pixelblüte (`garden`), Zoomies, Gewitter (`storm`), Energieüberladung (`power`), Hühner (`chickens`), Flut (`flood`), Glitch, Monster-Ausbruch (`monster`), Atomic. Probleme dort: eigene Canvas/Loop je Effekt, Vektorlinien, Alpha-Verläufe, Systemschrift, Einzeiler-Code. Plan: gleiche Gruppen wie bisher – (a) Natur/Wetter: Aurora, Sternschnuppen, Pixelblüte, Gewitter, Flut; (b) Chaos: UFO, Hühner, Schleim, Meteoriten, Energieüberladung, Glitch, Zoomies; (c) Gehäuse-Effekte, die über das Display hinausgehen: Biss, Glasbruch, Monster-Ausbruch, Atomic. Gruppe (c) braucht evtl. weiterhin ein Overlay **außerhalb** des LCD (Gehäuse), dann Entscheidung dokumentieren; alles innerhalb des Displays als `PFX_DEFS` im LCD-Raster bauen.
2. ⏳ Danach die alten Effekt-Dateien löschen, Katalog (`98`) auf `runner: 'pfx'` umstellen, `devAnyAnimationActive()` aufräumen, Tests/Doku nachziehen.
3. ⏳ Später (nur auf ausdrücklichen Wunsch): Spielanbindung der Auslöser über `pfxPick(trigger, kind)` / `pfxStart(id, {source:'game'})`. Aktuell bewusst **nicht** verdrahtet; die Pose-Prüfung in `render()` ist bereits auf `_devPetPose` ohne `S.dev` gelockert (gesetzt wird sie nur durch `pfxStart`, das `S.dev` für `source:'dev'` verlangt).
4. 💡 Ideen/Feinschliff: Streckstriche (`react-stretch`) sind schwach, Nacht-Dither (`sleep`/`gaming`/`dance`) ist kräftig – bei Bedarf ausdünnen; Stufe-1–2-Monster haben nur Ersatz-Ärmchen (Requisiten „in der Hand“ sitzen an der Armhöhe).

**So arbeitet man weiter**
- Neue Animation = Eintrag in `DEV_PIXEL_CONTENT` (98) mit `runner: 'pfx'` **plus** `PFX_DEFS[id]` mit `dur`, `pose(t,k)`, `back(c,t,a)`, `front(c,t,a)` (optional `sound`, `line`, `endAnim`). `a` = Geometrie-Anker (`a.ox, a.top, a.eye, a.mouth, a.feet, a.left/right, a.hand, a.g, a.h, a.tier`). Alles über `pfxPx/pfxRect/pfxSpr/pfxText/pfxDither` zeichnen (kein `globalAlpha`, keine Systemschrift, keine eigenen Canvas).
- **Vorschau als Bild (sehr empfohlen):** `npm i --no-save @napi-rs/canvas` und dann `node scripts/pixel-fx-preview.js <id> <linie> <stufe> out.png 0.2,0.6,1.0,1.4`. Immer mehrere Linien/Stufen prüfen (z. B. `welle 3`, `funke 6`, `elefant 9`, `baum 10`). Linien: `glut welle spross funke schatten kristall elefant baum`.
- **Stolpersteine:** (1) Test-/Vorschau-Uhr vor `pfxStart` auf 0 setzen, sonst negative Zeit. (2) Große Endstufen haben oben keinen Platz – `pfxSpot` nutzen statt feste Y-Werte; Menüleiste freihalten: Die Zeichenfläche beginnt bei `PFX_TOP` = **9** (Menüleiste = Zeilen 0–7, Trennlinie = Zeile 8) – nie eine nackte 10 als Obergrenze schreiben. (3) Neue Funktionsnamen mit Präfix `pfx`/`PFX_` (Lint verbietet Doppeldefinitionen). (4) Bei neuen/entfernten JS-Dateien `docs/02-architektur.md` (Dateikarte) pflegen, sonst schlägt der Lint an.
- Abschluss: Build + Lint + betroffene Tests; vor der Abgabe die volle Suite `npm run verify` (Pflicht, `docs/01-regeln.md`, Abschnitt 0). **Bekannt rot seit vor v3.122 (nicht von den Pixel-FX):** „Backup einspielen im IndexedDB-Modus“ und „Hooks: alle 8 früheren boot-Wrapper“.

## Neu in v3.169 – Virus-Wurm in vier Ebenen (40,6 s)
- **🪱 Virus-Wurm überarbeitet:** Pixelwelt → LCD flackert und geht aus und bleibt aus (nur die Augen des Pixelmons und das zerbrochene Glas) → Durchbruch → Gehäuse → Umschauen → Sprung auf die App → ruhige Route mit zehn verschiedenen Zerstörungsmethoden → Stille, Klopfen und Durchbruch durch unser Glas → Maul, Schnapp, dunkel, alles heil. Alles nur optisch, Esc/Tab-Wechsel räumt auf, „Bewegung reduzieren“ wird beachtet.

## Neu in v3.168 – Augenfarbe sichtbar, viel mehr Farben, Build-Fix
- **Problem Augenfarbe:** Die Augen sind nur wenige Pixel groß, und fast alle Auswahlfarben waren sehr dunkel (kaum vom Standard zu unterscheiden). Alien-/Geist-/Leucht-Augen (Stile `alien`, `ghost`, `glow`) ignorierten die Wahl, ab Stufe 8 ersetzte die Akzentfarbe die Iris, und bei Pflanzen-Wesen mit 1-Pixel-Pupille deckte der weiße Glanzpunkt die Farbe zu.
- **Jetzt:** Bei gewählter Augenfarbe füllt sie das ganze Auge (nur ein Glanzpunkt, Iris = hellere Variante), gilt bei allen Augen-Stilen und Stufen. Ist sie fast so wie der Körper (z. B. weiß auf weiß), wird sie sichtbar heller/dunkler gezeichnet (`eyeVisible`, `20-…`; die Auswahl bleibt unverändert gespeichert). Ungültige Werte aus alten Backups fallen auf die Standardfarbe zurück.
- **Mehr Farben:** Körper 48 (vorher 15), Augen 28 (vorher 8, jetzt kräftig und weit auseinander) – plus **🎨 freier Farbwähler** für beide (`look.col` / `look.eye` = beliebiges `#rrggbb`, `82-look-editor.js`, Gilt sofort, Rückgängig funktioniert).
- **Build-Fix:** `tests/popup-flow.test.js` „Warteschlange: …“ war rot, weil nach dem Boot schon Tipp/Profil/Wochenrückblick in der Warteschlange standen und bei gleicher Priorität vor dem Test-Fenster `b` drankamen. Der Test leert jetzt `_popQ` im Setup. Der Code der Warteschlange ist unverändert.
- Tests: drei neue Fälle in `tests/look.test.js`.

## Neu in v3.167 – Start-Fenster nacheinander statt durcheinander
- **Problem:** Bei einem neuen Charakter hatten Tipp-Fenster, Berechtigungen, Profil, Quest-/Gegner-Auswahl usw. jeweils eigene Zeitschalter und liefen gleichzeitig; ein neues Fenster ersetzte ein offenes (dessen „geschlossen“-Aktion zählte dann als „erledigt“ → Einführung/Berechtigung wurde still übersprungen).
- **Jetzt:** Eine gemeinsame Warteschlange (`popupLater(id, fn, prio)` + Takt `popupTick`, `40-ui-helpers.js`): immer nur ein automatisches Fenster, nach Priorität (Comeback/Geburtstag 1 → Berechtigungen 2 → Tipp 3 → Profil 4 → Wochenrückblick 6), mit 0,9 s Pause nach jedem Schließen. Die Start-Einführung (Ei → Quests → Gegner) hat Vorrang: der Schritt steht in `S.ui.obStep` (übersteht einen App-Neustart); wer ein Schritt-Fenster mit X wegmacht, bekommt es wieder – ausdrücklich überspringen geht mit „Später – überspringen“ / „Überspringen“. Die Entwicklungs-Anzeige wartet, bis ein offenes Fenster zu ist. Test: `tests/popup-flow.test.js`.

## Neu in v3.166 – Rucksack: nach dem Benutzen zurück in den Rucksack
- **Problem:** Teil im Rucksack antippen → „Benutzen/Füttern/Spielen“ → das Fenster schloss sich, man musste den Rucksack neu öffnen.
- **Jetzt:** Der Rucksack bleibt offen (die Liste aktualisiert sich, verbrauchte Teile verschwinden). Im Teil-Fenster gibt es zusätzlich „‹ Zurück“. Ausnahme: Brutmaschine (das Ei schlüpft) schließt das Fenster. Technik: `modalBackSet` / `modalAfterUse` / `modalBackActive` (`40-ui-helpers.js`), gilt nur für das gerade offene Fenster. Test: `tests/bag-back.test.js`.

## Neu in v3.165 – Spielzeug antippen: kleine, passende Mini-Animation
- Spielzeug, das nach dem Spielen im Zimmer liegt, reagiert aufs Antippen – jedes Stück auf seine Art (0,7–1,3 s): Ball hüpft, Ente quietscht, Keyboard spielt Töne, Rakete startet … Ton nur, wo er passt (Kreisel, Malkasten, Schneekugel … bleiben still).
- Neue Datei `src/js/79-toy-tap.js` (Tabelle `TOYTAP`, 30 Spielzeuge). Eingebaut in `toyTapHit` und `drawToys` (`74-…`); vier neue Töne in `sfx()` (`blub`, `squeak`, `wee`, `drum`). Bei „Bewegung reduzieren“ bleiben nur die Effekte, keine Verschiebung. Nichts davon liegt im Spielstand. Test: `tests/toy-tap.test.js`.

## Neu in v3.164 – Doku zum Quest-Schild
- Nur Dokumentation: Abschnitt „Quest-Schild“ in `docs/10-sprechblasen.md`, Dateikarten ergänzt, `docs/99-todo.md` aktualisiert. Code unverändert (nur `APP_VERSION`).

## Neu in v3.163 – Fix: Quest-Sprechblase blieb im Pixel-Reiter stehen
- **Fehler:** ↓ (Schild) und nochmal ↓ (Sprung zur Quest) beendeten das Schild, aber die Sprechblase („… · ↓ zur Quest · ◀ ▶ blättern“) blieb bis zu 7 s im Sprechzustand `_say`. Wer schnell zum Pixel-Reiter zurückkam, sah die Blase ohne Funktion.
- **Fix:** `qsStop()` (`99-quest-sign.js`) löscht jetzt auch den eigenen Satz des Schilds (`_qsText`); andere Sprüche bleiben. `resetTransientUI()` (`73-…`) ruft `qsStop()` beim Verlassen des Pixel-Reiters auf, damit es auch beim Wechsel über die untere Leiste greift.
- **Tests:** zwei neue Fälle in `tests/questsign.test.js`.

## Neu in v3.162 – Zwei neue Pixelmonster: Mondfuchs und Mega-Roboter
- **🦊 Mondfuchs** (`fuchs`, Element Mond): oranges Fellknäuel mit Spitzohren (linkes Ohr zuckt), helle Schnauze, Backenbart. Ab Stufe 5 Mondsichel auf der Stirn (nachts heller, echte Uhrzeit). Schwänze: 1 (bis 5) · 2 (6–7) · 3 (8–9) · 5 (Stufe 10), jeder mit eigener Kontur und heller Spitze, ab 8 funkeln die Spitzen. Stufe 10: Mondscheibe hinter dem Kopf. Glanz-Variante silberblau.
- **🤖 Mega-Roboter** (`robo`, Element Technik): Helden-Roboter in Rot/Weiß/Gold. Helm mit V-Kamm und trapezförmigem Visier (LED-Augen: Stil `glow`, ab Stufe 10 gold), V-förmiger Oberkörper, Brustschild mit blinkendem Blitz-Emblem (ab 6), goldener Gürtel, Schulterpanzer (ab 5), goldene Fäuste, Umhang (ab 8), Schulterstacheln (ab 9), goldene Flügel (10). Stufe 1–3: Chibi-Helm auf Stiefelchen. Eigene Proportionen über `geo()` (Helm kleiner, Oberkörper höher). Bei Wut Dampf aus dem Helm. Glanz-Variante blau.
- **Neue Datei:** `src/js/78-wesen-fuchs-robo.js` (liegt hinter 62/72, weil `SAY_LINE`, `SCENES` und `STORY_LINES` dort als `const` entstehen). Enthält je Wesen `LINES`, `EMBLEM`, `SPECIES`, Sprüche, Alltagsszenen (Fuchs: „Heult den Mond an“, „Springt in den Schnee“ · Roboter: „Lädt sich auf“, „Wirft sich in Heldenpose“) und 10 Geschichtskapitel.
- **Automatisch dabei:** Ei-Auswahl (10 Eier + Überraschung), Besucher, Hotel, Statistik/Tagebuch, Android-Widget, Aussehen-Editor (Farbe/Muster), alle Items (Anprobe-Test über alle Linien).
- **Test angepasst:** `tests/pixel-fx.test.js` rechnete fest mit 8 Linien (2496 Läufe) – jetzt wird `Object.keys(LINES).length` benutzt (3120 Läufe bei 10 Linien).
- **Doku:** Checkliste „Neues Wesen anlegen“ in `docs/03-dateien-und-bau.md`.

## Neu in v3.161 – Standort-Freigabe hängt nicht mehr, Babysprache überall, Hinweise in der Kopfleiste
- **Problem:** Am Handy hing „Standort erlauben“ (Knopf blieb auf „…“, im Wetter-Fenster „Standort wird abgefragt …“ ohne Ende). Ursache: Der Standort kam über den WebView (`navigator.geolocation`); dessen Standortdienst liefert auf manchen Handys (z. B. Xiaomi/HyperOS) nie eine Position, im Wetter-Fenster gab es keine echte Zeitgrenze, und der stille Abgleich konnte eine zweite Abfrage parallel starten.
- **Lösung:** Neues Plugin `@capacitor/geolocation` (Google-Standortdienst, eigener Android-Dialog „Ungefährer Standort“). Eine Stelle für alles: `geoGet()` in `64-help-permissions-sounds.js` – immer mit Zeitgrenze (20 s), nie zwei Abfragen gleichzeitig, klare Meldung je Fall (nicht erlaubt → Android-Einstellungen · Standort am Handy aus · kein Signal → Stadt suchen). Erlaubt, aber noch kein Signal, zählt trotzdem als erlaubt. Manifest: zusätzlich `ACCESS_FINE_LOCATION` deklariert (Plugin-Vorgabe; abgefragt wird nur der ungefähre Standort).
- Test `tests/geo.test.js` (erlaubt, abgelehnt, kein Signal/Zeitgrenze, Doppelklick).
- **Stimme je Stufe gilt jetzt überall:** Display-Effekte (Flut, UFO, Glitch, Gewitter, Fernseher …) schrieben ihre Sätze direkt in die Sprechblase und umgingen so Babysprache/Kindersatz. Neu: eine zentrale Funktion `petVoice(text)` (`62-speech-daily-scenes.js`) – Stufe 1–2 Babysprache, Stufe 3 kurzer Kindersatz, ab Stufe 4 ganzer Satz; `petSay` und alle Display-Effekte laufen darüber. Ausnahme bewusst: das Quest-Schild (Steuerkreuz ↓) zeigt den Quest-Namen unverändert.
- **Sticker bekleben – Fach blättert jetzt:** Bei vielen Stickern zeigte „Alle“ scheinbar nicht alle: Das Fach ist 3 Reihen hoch, und am Anfang wurde „nach oben wischen“ (= weiterblättern) als „Sticker aufs Gerät ziehen“ gewertet – man kam nie an die unteren. Neu: **wischen = blättern** (beide Richtungen), **kurz halten (0,22 s) und ziehen = platzieren** (Sticker hebt sich an, kurze Vibration), seitlich herausziehen geht weiter, **antippen = direkt aufkleben**. Hinweistext im Fach angepasst.
- **Sticker-Kategorien:** „Meme · Aktuell“ in „Meme“ zusammengelegt (die Trennung war unnötig). Test `tests/stickers.test.js`.
- **Deko verschieben – die andere springt nicht mehr mit:** Beim Aufstellen oder Wegnehmen einer Deko wurden alle automatisch platzierten Items derselben Ebene (Wand/Decke/Boden) neu verteilt → die andere sprang. Außerdem landete neue Deko genau auf einer anderen, und beim Greifen erwischte man dann die obere (die „falsche“ bewegte sich). Jetzt: alle anderen behalten ihren Platz (`decoFreeze` in `decoToggle`), neue Deko bekommt einen freien Platz (`decoFreePos`), und die ausgewählte Deko gewinnt beim Greifen. „Platzieren“ aus dem Shop wählt die Deko selbst aus. Test in `tests/look.test.js`.
- **Hinweise in der Kopfleiste:** Online-Punkt (grün/rot) und Münzen antippen → kleines Fenster erklärt, wofür sie stehen (online/offline: was geht ohne Internet, wann das Wetter zuletzt geladen wurde; Münzen: wofür man sie bekommt und ausgibt, heute verdient). Nochmal tippen, daneben tippen oder 6 s → zu. Code: `topTip()` in `42-render-shell.js`. Test `tests/toptip.test.js`.

## Neu in v3.160 – Sticker-Paket, Hühner, Wurm fürs Ei, Fernseher ohne Blasen, Tests Pflicht
- **🎟️ Sticker-Paket „Retro Pixel-Pet“ (28 Motive):** Greenscreen freigestellt, Bruchstücke der Nachbarmotive entfernt, 180 px WebP. Im Sticker-Shop **sortiert**: Kategorien in fester Folge (Süß · Meme · Anime/Manga · Retro · Musik · Essen · Dark · Album/Holo), darin nach Seltenheit (Gewöhnlich → Holo), dann Preis. Neue Sticker tragen ein **NEU**-Abzeichen, bis man sie hat; die Detailansicht zeigt die Beschreibung. Preise: Gewöhnlich 45 · Selten 65 · Episch 90 · Holo 160 M. IDs `sticker_047`–`sticker_074`, alte Sticker unverändert (`71-patches-v2.80.js`: `STK_CAT_ORDER`, `stkOrder`).
- **🐔 Hühner-Apokalypse** (`chickens`) aus dem Zweig v3.155 übernommen: Pixel-FX im 80×64-Raster (`99-dev-pixel-xfx-chickens.js`, ~10,6 s) statt altem Overlay; Töne `cluck`/`cackle`; zählt bei „Wild“ zu den Chaos-Effekten. Damit laufen alle Display-Effekte auf Pixel-FX.
- **🪱 Virus-Wurm fürs Ei repariert:** Beim Ei-Gehäuse lief der Wurm zur ausgeblendeten LED (= Bildschirmecke oben links) und biss in leere Rechteck-Ecken. Jetzt eigener Weg fürs Ei (Rahmen → Knöpfe → Eiboden → Flanke), alle Punkte liegen in der runden Form (`shxInside` in `99-dev-pixel-shellfx.js`). **Neue Effekte:** Comic-Laute (KNUSPER!/MAMPF!/CRUNCH!), angebissene Knöpfe sitzen schief, Schleimtropfen + Pfützen, Rülpser „BÖRPS!“ beim Überlegen, wachsende Glasrisse, Bildstörungs-Streifen. Neue Töne `burp`, `splat`.
- **📺 Fernsehabend ohne Störung:** Solange das Bild an ist, legen sich keine Pixelmon-Meldungen (Bedürfnisse, Wetter, Quest-Sprüche …) mehr als Blase über das Video; eine offene Blase verschwindet beim Einschalten (`pfxTvBusy`).
- **Pixelmon reagiert auf Aktionen (wieder eingebunden):** `99-pixel-lifesoon.js` (Warteschlange `lifeSoon`, Quest-Sprüche je Kategorie, Babysprache passend zum Inhalt) war im Repo, aber durch einen Upload abgehängt – alle Anschlüsse (Entwicklung, Kauf, Baden, Spielzeug, Schnee, Quest, Babysprache) sind wieder da.
- **Doku – Tests sind jetzt Pflicht:** „Tests nur nach Rückfrage“ ist abgeschafft; vor jeder Abgabe läuft die volle Suite (`docs/01-regeln.md`, Abschnitt 0). Zwei veraltete Tests (Schlusssatz-Varianten) angepasst – sie hatten den GitHub-Bau von v3.159 rot gemacht. Dazu `lifefx`: der Test „Start als Spiel-Effekt“ hing an der echten Uhrzeit (zwischen 14 und 21 Uhr zufällig rot) – Zufall im Test jetzt fest.
- **ToDo:** Fernseh-Modus in den Einstellungen mit eigenen Videos (nach Freischaltung) – `docs/99-todo.md`, Abschnitt 6.

## Neu in v3.159 – Archiv, Serienbonus sichtbar, Kitzeln/Kippen, Textvarianten
- **📦 Archiv:** Im Quest-Fenster „Archivieren“ (neben „Löschen“). Archivierte Quests stehen nicht mehr an (`schedRule` → false), reißen keine Serie und tauchen nur im Filter **📦 ARCHIV** auf (dort „Zurückholen“). Kein neues Pflichtfeld: `h.archived` (Archivierungstag) ist optional.
- **🔥 Serienbonus sichtbar:** „🔥 7 Tage · +14 % XP“ an der Quest-Karte und im Abhak-Hinweis (+2 % je Tag, höchstens +20 %). Berechnung und Text kommen aus `streakBonusPct()` / `streakBonusTxt()`.
- **Auslöser:** Kitzeln (4× schnell streicheln → `pet_tickle`, Lachen) und starkes Kippen / Anstoßen an die Wand (`tilt_hard` / `tilt_wall`).
- **Textvarianten:** jede der 12 Alltagsszenen hat 5 Schlusssätze (`PFX_SCENE_LINES` in `99-dev-pixel-scenes.js`).

## Neu in v3.158 – Display-Effekte kommen von selbst (Konzept docs/11, Pakete A2 + A3)
- Bisher liefen 19 von 20 Display-Effekten nur übers DEV-Pult. Jetzt kommen sie **selten und passend** im echten Spiel (`src/js/99-pixel-lifefx.js`): ⛈️ Gewitter bei echtem Gewitter/Starkregen · 🌌 Aurora / ☄️ Sternschnuppen am Abend nach einem Perfekten Tag · 📺 Fernsehabend abends an Ruhetag/Schonmodus · 🌸 Pixelblüte tagsüber im Frühling oder nach einem Perfekten Tag · 🍽️ Knabbern bei großem Hunger · 🌊 Flut bei schlechter Hygiene · ⚡ Energieüberladung an einem Power-Tag (≥ 5 Quests) · 🔨 Glasbruch bei großer Langeweile · 🐈 Zoomies / 🛸 UFO als seltener Besuch.
- **Regler „Lebendigkeit“** (Einstellungen → Pixelmonster, unter „✨ Eigenleben“): 😌 Ruhig (keine Display-Effekte) · 🙂 Normal (Standard, höchstens 1 pro Tag) · 🤪 Wild (2 pro Tag, dazu Chaos-Effekte Schleim/Meteoriten/Atomic/Monster/Glitch/Wurm höchstens 1× pro Woche). Zauberspiegel und Bluescreen nie automatisch.
- Nie störend: nur im Pixel-Reiter, Pixelmon wach, kein Dialog, nicht in den ersten 3 Min. nach dem Öffnen, nicht während man tippt (15 s Ruhe), nicht in den ersten 30 Min. nach dem Schlüpfen. Prüfung alle 45 s mit 25 % Chance.
- Spielstand: `S.settings.lifeFx` (Standard `'normal'`, alte Stände fallen automatisch auf normal zurück) und `S.lifeFxLog` {day, n, chaos} – keine Migration nötig. Test: `tests/lifefx.test.js`. Geprüft in Chrome (Regler, Auswahl je Situation, Start als Spiel-Effekt, Budget).

## Neu in v3.157 – Fernsehabend (`fx-tv`) mit Senderliste + Bluescreen im DEV-Pult
- **Fernsehabend** aus v3.153 übernommen: Pixel-Fernbedienung drückt „An“ → Bildröhren-Einschalten → das ganze Display ist ein Röhrenfernseher und spielt ein Video im Original (nicht gepixelt, `<video muted playsinline>`-Overlay im `#lcdslot`) → Bildpunkt-Ausschalten → Pixelmon hüpft zurück. Antippen schaltet früher aus. Ton live per Web Audio (Klack, Einschalten, Rauschen, Knistern), Stumm-Einstellung wird beachtet. Ohne Video: „KEIN SIGNAL“.
- **Neu gegenüber v3.153 – mehrere Videos:** `src/media/tv/*.mp4` = Senderliste; jedes Video wird eingebettet (`<script class="mediaTv" data-tv="NAME">`), bei jedem Einschalten läuft ein anderes. Sätze je Video in `PFX_TV_SHOWS`, Schlusssatz je Lauf über `st.line` (Pixel-FX-Laufzeit). Anleitung: `docs/07-display-effekte.md` → „Neues Video hinzufügen“. Erstes Video: `spazieren.mp4` (aus `spazieren_mit_hund.AVI`, 320×240, 41 s, 3,3 MB). Die `index.html` wächst dadurch auf ≈ 6,6 MB.
- **Bluescreen-Streich** (`bsod`) als Display-Effekt im DEV-Pult: startet aus dem Pult, ohne es zu schließen; ■ Stopp beendet ihn ohne Lach-Reaktion und ohne Easter-Egg-Münzen; zählt als laufende Animation. Der alte Knopf „Easter Egg: Bluescreen“ unter Entwicklermodus → „ANIMATIONEN & SPASS“ ist entfernt (Start nur noch übers Pult); „Bluescreen zurücksetzen“ bleibt.
- **Hintergründe geordnet:** Die 16 Pixel-Art-Hintergründe (`bg_px_…`, detailreich, ohne Animation) heißen jetzt „… HD“ (z. B. „Mondnacht HD“); die klassischen (animiert) bleiben unverändert. Gleiche Kategorie „Hintergrund“, aber überall gleich geordnet (Shop „Zuhause“, Aussehen-Fenster → Zimmer, Album, Schlüpfen): erst klassisch, dann HD, dazwischen eine dezente Zwischenzeile „HD · detailreiche Pixel-Art“; in jeder Gruppe gratis zuerst, dann nach Preis (im Shop gilt die gewählte Sortierung innerhalb jeder Gruppe). Kacheln zeigen den Namen ohne „HD“ plus ein HD-Abzeichen. Code: `bgIsHd`, `bgOrder`, `bgGridHtml` in `26-bg-pixelart.js`; IDs/Spielstände unverändert.
- **Eigene Foto-Hintergründe auch im Shop:** Shop → „Zuhause“ zeigt oben „Eigene Hintergründe · x/3 · aus deinen Fotos“ – aufgebaut wie „Eigene Sticker“ im Sticker-Shop: „+ Foto“ öffnet den Foto-Editor, Kachel antippen = als Hintergrund nutzen (✓), × löscht mit Rückfrage, leere Plätze mit „+“. Der Editor kehrt dorthin zurück, wo er geöffnet wurde (Shop oder Aussehen-Fenster, `_pbgFrom`/`pbgBack`). Code: `pbgShopHtml` in `74-patches-v3.33-v3.50.js`.
- **Neu: 🪱 Virus-Wurm** (`wurm`, 40,6 s seit v3.169, DEV-Pult → Display): frisst Löcher in die Pixelwelt (Pixelmon flüchtet) → bricht durchs Glas aus und wird „echt“ (glänzender, schattierter Wurm) → zerbeißt Rahmen, LED, Knöpfe, Steuerkreuz, Lautsprecher (Bissspuren, Risse, Krümel, Wackeln) → überlegt („?“) → verlässt die Konsole: beißt Buttons an (verdreht) und boxt einen Text (Buchstaben fallen) → dreht sich zu uns, das Maul füllt den Bildschirm, SCHNAPP, dunkel → alles wieder heil. App-Schäden nur optisch (inline `rotate`/`translate`, beim Schnappen und im `cleanup` zurückgesetzt), Spielstand unberührt, „Bewegung reduzieren“ ohne Wackeln/Zoom. Datei `99-dev-pixel-xfx-wurm.js`, nutzt das Gehäuse-Toolkit.
- **Energieüberladung** (`power`) aus dem Zweig v3.156 übernommen (1:1): Die Konsole überlädt von selbst – Funken, Lichtbögen über Rahmen/LED/Tasten, Qualm, Stille, KNALL, der B-Knopf springt heraus und schnappt zurück; ~13 s. Läuft AUSSEN auf dem Gehäuse (eigener Canvas, bewusst nicht im Pixelstil), das LCD bleibt frei, das Pixelmon reagiert darin. Neu: Gehäuse-FX-Toolkit `99-dev-pixel-shellfx.js` (`shxStart`/`shxStop`/`shxMeasure`, wiederverwendbar für Strom-/Defekt-/Blitz-Anlässe), Effekt `99-dev-pixel-xfx-power.js`, Test `tests/dev-power.test.js`. Alter Overlay-Zweig `power` aus `94-dev-crazy-events.js` entfernt.
- **Steuerkreuz ↓ ↓ springt zur Quest:** ↓ zeigt wie bisher das Schild mit der nächsten offenen Quest (◀ ▶ blättert); ↓ nochmal **hakt nicht mehr ab**, sondern öffnet das Quest-Fenster, klappt die Kategorie auf, scrollt zur Quest und lässt sie kurz aufleuchten (`qsGoto`, CSS `.qcard.qjump`). Versteckt ein Filter die Quest, wird er zurückgesetzt. Test `questsign` umgeschrieben.
- **Pixelblüte** (`garden`) aus v3.146 übernommen: riesige Regenbogen-Blume neben dem Monster (Samen, Stängel, Blätter, Blüte poppt auf), lachende Sonne, bunte Wiese, Schmetterlinge, Blütenkonfetti, Herzchen, ~10,5 s. Ersetzt die schlichtere Pixelblüte; Obergrenze an `PFX_TOP` angepasst.
- Tests: Fernsehabend-Test übernommen und auf die Senderliste angepasst; Zähler Pixel-FX 44, Display-Gruppe 19. In `dev-content` liefen die Prüfungen für Alltag (12) und Reaktion (20) nie (standen hinter `//`) – jetzt aktiv.
- Geprüft im Browser (Chrome): DEV-Pult → Display zeigt beide Kacheln, Video spielt (Blob), Senderwechsel, KEIN SIGNAL, Stopp räumt auf, Bluescreen Start/Stopp/Antippen, keine Konsolenfehler. Build + Lint grün. Hintergrund-Ordnung und Pixelblüte ebenfalls im Browser geprüft (Glut 1, Welle 5, Baum 10). Tests: nicht ausgeführt.

## Neu in v3.156 – Monster-Ausbruch als Pixel-FX (`monster`) + Aussehen-Fix
- Neu im 80×64-Raster (`src/js/99-dev-pixel-xfx-monster.js`, ~10,4 s): Das **echte** Pixelmon springt in zwei Zoomstufen ganz nah an die Scheibe (ganzzahlig 2× → 3× bzw. 4× bei kleinen Stufen, Pixel bleiben im Raster; das Zimmer wird dahinter neu gemalt). Gesicht an der Scheibe mit beschlagenem Atemfleck und Glanzstreifen, zwei Fäuste in Körperfarbe (`buildMonster().K`) klopfen viermal („KLOPF!“, Gehäuse wackelt, Rissterne), Luft holen, „BUH!“ in doppelter Schrift mit Blitz und Spinnennetz-Rissen, Sprung zurück, neue Scheibe wischt die Risse weg, Lachen. Bei „Bewegung reduzieren“ ohne Blitz, Wackeln und Zittern.
- Alter Zweig in `94-dev-crazy-events.js` und Start-Handler entfernt; Katalog `runner: 'pfx'`, Töne in `LIFE_META['monster']`. Neuer Test in `tests/dev-display.test.js`.
- **Fix:** Im Aussehen-Fenster startet der Abschnitt „Hintergrund“ immer aufgeklappt (`foldSec(…, defOpen)`) – seit den 5 Gratis-Hintergründen sind es mehr als 8, der Abschnitt war eingeklappt und die Tests `upgrades`/`look` schlugen fehl.

## Neu in v3.155 – 16 Pixel-Art-Hintergründe (5 gratis, 11 im Shop)
Neues Set gemalter Szenen im 80×64-Raster (`type: 'bg'`, IDs `bg_px_…`). **Gratis von Anfang an (5):** Mondnacht, Windmühlenhügel, Bauernhof, Regenbogenhimmel, Blumenzaun – bei neuem Spielstand sofort im Besitz, für bestehende Spielstände über die Migration in `applySaved` (`30-state.js`: `free` gilt jetzt auch für `bg`) nachgereicht. **Shop (11):** Sonnige Wiese 100 · Waldlichtung 120 · Goldener Herbst 140 · Felsige Hügel 160 · Tropenstrand 160 · Sakura-Garten 180 · Wüstenlandschaft 180 · Schneelandschaft 200 · Unterwasserwelt 220 · Weltraum 240 · Geisterstunde 260 Münzen.
- **Dateien:** `src/js/25-bg-pixelart-data.js` (GENERIERT, indizierte Pixeldaten) · `src/js/26-bg-pixelart.js` (Name, Preis, `free`, Szenen-/Layout-Beschreibung je Hintergrund in `BG_PX_SET`, Registrierung, Zeichenfunktion `bgPxCanvas`) · `scripts/import-backgrounds.py` (PNG → 80×64, 62 Farben Octree) · `assets-src/backgrounds/` (Originale 1280×1024, `bildbeschreibungen.txt`, **`README.md` mit Szenentabelle und Motiv-Layout für spätere Anpassungen**).
- **Preis/gratis ändern:** nur `price`/`free` in `BG_PX_SET`. Neue Hintergründe: siehe `assets-src/backgrounds/README.md`.
- Szenen sind statisch; Nachtszenen (Mondnacht, Weltraum, Geisterstunde) bekommen zusätzlich das normale Nacht-Overlay. Im Klassik-LCD werden die Farben über `C()` auf die LCD-Palette umgefärbt (Cache je Palette).
- Geprüft: Build + Lint ok; Rauchtest (nicht die Projekt-Testsuite): 16 Items registriert, 5 gratis im Besitz bei neuem und migriertem Spielstand, 11 im Shop, alle zeichnen ohne Fehler. **Offen:** `npm run verify` (Tests nur nach Rückfrage) und Sichtprüfung im Gerät/Browser.

## Neu in v3.154 – Schleim-Invasion als Pixel-FX (`slime`)
- Neu im 80×64-Raster (`src/js/99-dev-pixel-xfx-slime.js`, ~10,6 s): Schleimsaum hängt bündig unter der Menüleiste (ab `PFX_TOP`), Tropfsträhnen lösen Tropfen, die am Boden spritzen; sechs bunte Schleimlinge hüpfen von beiden Seiten herein („BLORP!"), ein großer Schleim springt auf den Kopf und lässt Schleim übers Gesicht laufen, vom Boden steigt ein Schleimpegel (Blasen) über die Füße. Danach Abschütteln, Pegel sinkt, alle hüpfen hinaus.
- Alter Zweig in `94-dev-crazy-events.js` und Start-Handler entfernt; Katalog `runner: 'pfx'`, Töne in `LIFE_META['slime']`. Neuer Test in `tests/dev-display.test.js`; Tests an die korrigierte Grenze (`PFX_TOP`) angepasst.

## Neu in v3.153 – Effekte reichen bündig bis an die Menüleiste (`PFX_TOP`)
- **Ursache:** Die Menüleiste belegt im 80×64-Raster Zeile 0–7, Zeile 8 ist die Trennlinie. Die Pixel-FX klemmten aber bei y < 10, Zeile 9 blieb leer (sichtbar bei Atomic als schmaler Streifen über Alarm-Himmel/Qualm/Blitz).
- **Korrekt:** Zeichenfläche = Zeile **9 bis 63** (55 Zeilen), definiert als `PFX_TOP = 9` in `99-dev-pixel-fx.js`. Volle Flächen: `pfxRect/pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, …)`. Die alte Angabe „54 Zeilen ab y = 10" ist falsch.
- **Umgestellt:** Atomic, Gewitter, Glitch, Meteoriten, UFO, Aurora, Sternschnuppen, Pixelblüte, Biss, Reaktionen, Szenen und `pfxSpot` nutzen jetzt `PFX_TOP` statt der festen 10. Tick-Raten wie `pfxTick(t, 10)` sind keine Y-Werte und blieben unverändert; das Monster selbst behält 1 Zeile Abstand zur Leiste (`pfxPose`).
- Nicht geprüft: die alten Overlay-Effekte (`88`–`96`) – sie nutzen die Display-Innenfläche statt des Rasters.

## Neu in v3.152 – Realitätsfehler als Pixel-FX (`glitch`) + DEV-Testpult startet auf „Display“
- Echter Glitch: Streifen des fertigen LCD-Frames verrutschen (Snapshot + `drawImage`, Wrap-around), Geisterkanten in Cyan/Pink, Rauschen, Fehlertexte, Mini-Absturzfenster „ERROR 404 / REBOOT“, Neustart-Balken von oben nach unten. Alter Zweig in `94-dev-crazy-events.js` entfernt (dort bleiben power/chickens/slime/flood/monster).
- Das DEV-Testpult öffnet standardmäßig den Reiter „Display“ (`DEV_PULT.tab` in `95-dev-pixel-menu.js`).

## Neu in v3.151 – UFO-Überflug als Pixel-FX (`ufo`)
- Traktorstrahl hebt das Pixelmon an, Geschenk-Sternchen, Speedlines. `src/js/93-dev-arcade-chaos.js` ist gelöscht.

## Neu in v3.150 – Meteoriten-Chaos als Pixel-FX (`meteors`)
- Anders als die Sternschnuppen: schwere Felsbrocken + rote Bodenwarnung + Einschlag (Blitz, Staub, Trümmer) + bleibende, qualmende Krater; das Pixelmon weicht aus. Alter Zweig in `94-dev-crazy-events.js` entfernt (Datei bleibt für power/chickens/slime/flood/glitch/monster).

## Neu in v3.149 – Sternschnuppen sehen jetzt wie Sternschnuppen aus
- `starfall`: Funkelkreuz als Kopf, langer Farbschweif statt weißer Klötzchen.

## Neu in v3.148 – Sternschnuppen ohne Nacht-Dither
- `starfall` dunkelt den Raum nicht mehr per Dither ab; Sterne sind farbig. Aurora unverändert.

## Neu in v3.147 – Sternschnuppen-Regen als Pixel-FX (`starfall`)
- Ersetzt den alten Overlay-Effekt: Sterne, neun fallende Sternschnuppen mit Funken-Einschlag, großer Wunschstern neben dem Pixelmon, Freudenhüpfer. Ton über `LIFE_META.starfall`. `src/js/90-dev-stardust.js` ist gelöscht.

## Neu in v3.146 – Aurora-Portal neu gebaut (`aurora`)
- Ersetzt die Drei-Ringe-Aurora aus v3.144 durch einen ausgebauten Pixel-FX (~11,4 s): Abend dunkelt per Dither ein, Sterne funkeln, zwei Polarlicht-Vorhänge wehen ein, Pixelmon staunt (Pose/Gesicht/Sprechblasen), Sternschnuppe, kreisende Glitzerringe als Portal, Freudenhüpfer. Ton über `LIFE_META.aurora`.
- Alter Overlay-Code aus `src/js/89-dev-aurora.js` entfernt; die Datei behält nur `devLcdInnerRect()`/`devLcdClip()` (werden von 90/91/93/94/96 noch gebraucht).
- Nächster Natur/Wetter-Kandidat: Sturm.

## Neu in v3.143 – Steuerkreuz ↓: „Was steht an?“
- **↓** (vorher nur Ducken): Das Pixelmonster hält seitlich ein Pixel-Schild hoch – links das Symbol der Kategorie der nächsten offenen Quest, rechts die Zahl aller offenen Quests (ab 5 rot). Der Name steht in der Sprechblase, z. B. „„Steuer“ (1/3) · ↓ abhaken · ◀ ▶ blättern“.
- Solange das Schild oben ist (7 s, jede Taste verlängert): **↓ nochmal = abhaken** (Zähl-Quests: +1 Runde, Fortschritt „1/3 Gläser“ in der Blase), **◀ ▶ = blättern** statt Laufen. Nach dem Abhaken: normale Quest-Belohnung + Freude-Reaktion, „Geschafft! 💪 Noch 2 offen“. Nichts mehr offen → Schild mit grünem Haken.
- Reihenfolge: überfällig/heute fällig → heute geplant → Frist später → ohne Termin, dann Tageszeit und Favoriten. Archivierte, übersprungene und verschobene Quests zählen nicht.
- Die Blase erscheint auch, wenn „Plappern“ aus ist (der Nutzer hat ja gefragt). FAQ-Eintrag ergänzt.
- Neue Datei `src/js/99-quest-sign.js`, Pixel-FX `quest-sign`; Test `tests/questsign.test.js` (3/3 im echten Chrome) und Bedienung im Browser mit dem Konsolen-Rahmen durchgeklickt.

## Neu in v3.142 – Aussehen sofort gespeichert, Training-Reaktion, Entwickler-Menü aufgeräumt
- **Aussehen & Outfit:** Ein einziges Speicher-Modell für Monster und Zimmer. Vorher galten Deko und Upgrades sofort, Outfit/Farbe/Hintergrund aber erst nach „Outfit speichern“ (und gingen beim Schließen verloren). Jetzt gilt **jede Änderung sofort** (Hinweis „✓ Wird sofort gespeichert“), der Name speichert beim Verlassen des Felds/Enter. **„↺ Rückgängig“** stellt den kompletten Stand vom Öffnen wieder her (Outfit, Farben, Name, Hintergrund, Deko, Upgrade-Plätze). Beim Schließen nach Änderungen: „✨ Aussehen gespeichert!“. Code: `lookSnap`, `lookLive`, `lookCommit`, `lookChanged` in `82-look-editor.js`. Test `tests/look.test.js` (3/3 im echten Chrome).
- **Reaktion „🏋️ Training“** (`rx-training`) war nur ein unsichtbares Federn der alten Engine. Neu als Pixel-FX `react-train` (`99-dev-pixel-reactions.js`): Hocke, Hantel greifen, drei Wiederholungen mit „1! 2! 3!“ (Hantel über dem Kopf, ab der 2. Wiederholung Schweiß und rote Wangen), Hantel abstellen mit Staub, Muskel-Pose mit Glitzer und „STARK!“. Läuft auch im Spiel nach dem Trainieren (`LIFE_LEGACY.train → trained`, Sounds in `LIFE_META`). Geprüft mit Bildfolgen (Spross 6, Glut 3, Elefant 9, Qualle 2).
- **Mehr → Entwickler:** Abschnitt „DEV-EFFEKTE (NEU)“ entfernt – alle Display-Effekte, Alltagsszenen und Reaktionen startet man im DEV-Testpult im Reiter Pixel.

## Neu in v3.141 – Items geprüft, verbessert und erweitert
**Geprüft:** alle 150 Outfit-Teile automatisch auf allen 80 Monstern (8 Linien × 10 Stufen) plus Kontaktbögen, alle Sprites, jedes Spezial-Item auf eine echte Wirkung, alle Samen auf echte Ernte.
**Behoben:**
- **Rücken-Teile** (Flügel, Jetpack, Panzer, UFO-Scheibe, Quallen-Schleier, Rucksack …) waren bei großen Monstern (Drache ab Stufe 5, Geist, Kristall, Alien) fast komplett hinter dem Körper verschwunden. `accBackFit()` (72) schiebt sie jetzt bei Bedarf nach außen, bis sie sichtbar sind – auf allen 80 Monstern mindestens 15 % sichtbar (Test).
- **Vampirzähne** saßen bei Qualle, Baum, Elefant usw. neben dem Mund und waren kaum zu sehen: Gesichts-Teile kennen jetzt den echten Mund der Art (`accFaceGeo()`), die Zähne haben eine Kontur.
- Bekannt und so gelassen: Beim Elefanten liegt der Rüssel vor Hals-Teilen (Krawatte, Orden …) – sie sind halb verdeckt, aber sichtbar.
**Neu (31 Items, alle mit Wirkung):**
- Essen: **Wasser** (gratis), Gemüse-Spieß, Beeren-Bowl, Zimtschnecke, Mochi.
- Samen: **Erdbeeren** (→ Erdbeeren), **Kräuterbeet** (→ Kräutertee), **Bananenstaude** (→ Bananen), **Glühpilze** (→ Glühpilz-Suppe + Münzen), mit eigener Pflanzen-Grafik in 4 Wachstumsstufen.
- Spielzeug (Spielzeug kann jetzt auch Gesundheit, Energie und Bindung geben): Springseil (+Gesundheit), Kartenspiel (+Disziplin), Kuscheldecke (+Energie, +Bindung), Xylophon.
- Outfits: Sport-Stirnband, Haarfeder, Heldenmaske, Herz-Wangen, Pfadfinder-Halstuch, Verdienstorden, Surfbrett, Schneckenhaus, Lupe, Zuckerwatte, Aura „Schmetterlinge“, Aura „Pixel-Code“.
- Spezial: **Gewitter-Bombe** (25 Schaden am stärksten Arena-Gegner), **Münz-Säckchen** (nächste 3 Quests doppelte Münzen, `S.coinBoost`), **Regenwolke** (gießt alle Beete voll), **Putzfee-Staub** (Häufchen, Schmutz und Spielzeug weg, Hygiene +20). Wird ein Item gerade nicht gebraucht (kein Gegner, nichts zu gießen, schon sauber), wird es nicht verbraucht.
- Test `tests/items.test.js` (jsdom; hier offline im echten Chrome: 7/7 grün), Spieltest im Browser (füttern, spielen, Spezial benutzen, Shop, Garten) ohne Fehler.

## Neu in v3.140 – Quest-Nachmeldungen nacheinander
- Nach dem Abhaken einer Quest überlagern sich keine Meldungen mehr: Treffer, Fundstück und Wunderbohne erscheinen als Hinweise **nacheinander** (je ~1,9 s nach der Quest-Meldung), danach kommen Fenster wie **Schatztruhe** und **Boss besiegt**. Ein Fenster wartet, bis kein anderes Fenster mehr offen ist; nach 60 s Wartezeit kommt es stattdessen als Hinweis, damit nichts verloren geht. Vorher konnte der Quest-Hinweis von zwei Nachmeldungen verdrängt werden, und die Truhe öffnete sich über anderen Fenstern.
- Warteschlange `questFollow(kind, fn, alt)` / `questFollowRun()` in `70-patches-v2.60-v2.83.js`; genutzt von `grantHabit`, `gardenOnQuest` (52) und `damageFoe` (41, nur bei Quelle `quest`). Der Treffer-Hinweis entfällt, wenn der Gegner dabei besiegt wird (dann kommt das Sieg-Fenster).
- Test `tests/questfollow.test.js` (jsdom; hier offline im echten Chrome: 3/3 grün) und Live-Lauf im Browser mit echter Zeit, keine JS-Fehler.

## Neu in v3.139 – Statistik: Heute · Woche · Monat · Gesamt
- **Zeitraum** oben ist jetzt ein Kalender-Abschnitt statt „7 T / 30 T / 90 T / 1 J / Alles“: **Heute · Woche (Mo–So) · Monat · Gesamt**, mit ◀ ▶ blättern (Gestern, Letzte Woche, Oktober …) und „↺ Jetzt“. Nicht vor den ersten Eintrag und nicht in die Zukunft. Alter gespeicherter Zeitraum wird übernommen (7 T → Woche, Alles/1 J → Gesamt, sonst Monat). Alle bisherigen Reiter (Verlauf, Rhythmus, Quests, Projekte …) nutzen den gewählten Abschnitt.
- **Neuer Reiter „Überblick“** (Standard beim Öffnen aus „Mehr“): 4 Kennzahlen (Erledigt/geplant, Quote, Serie aktuell + Rekord bzw. längste Serie im Abschnitt, XP) mit ↑/↓ zum vorherigen Abschnitt und einem Satz zum Trend; je Abschnitt eine passende Ansicht (Heute: Quest-Liste mit Häkchen · Woche: Balken Mo–So · Monat: Kalender · Gesamt: Heatmap + Quests je Monat); Kategorien mit Veränderung; beste/schwächste Quest; Gegner-Fortschritt; Pixelmonster-Werdegang (aktuelle Stufe, XP bis zur nächsten, Stationen mit Datum).
- **Fairer Vergleich:** verglichen wird mit gleich vielen Tagen am Anfang des vorherigen Abschnitts (Mo–Fr mit Mo–Fr der Vorwoche); im laufenden Abschnitt zählt der letzte Vergleichstag nur bis zur gleichen Uhrzeit („gestern um diese Zeit“).
- Das frühere anpassbare Dashboard heißt jetzt **„Mein Board“** und bleibt unverändert. Aggregation wird pro Ansicht zwischengespeichert (`stAggMemo`), keine neuen Speicherfelder (nur `S.settings.stat.per/off`).
- Funktionen: `stPeriod`, `stPrevDays`, `stCanBack`, `stAggMemo`, `stOverview` (+ `stOv…`) in `50-quest-calendar-diary-stats.js`. Test `tests/stats.test.js` (jsdom; hier offline im echten Chrome ausgeführt: 7/7 grün), Bildkontrolle aller vier Abschnitte ohne JS-Fehler.

## Neu in v3.138 – Quest-Balance Schritt 2 + 3
- XP-Kurve durchgerechnet (Ergebnis in der Übergabe oben): passt zum Ziel, bleibt unverändert.
- Zähl-Quests: Der Toast sagt jetzt verständlich „2. Runde heute: ½ Belohnung“ bzw. „3. Runde heute: ¼ Belohnung“ statt „Wiederholung ×0.5“.

## Neu in v3.137 – Quest-Balance Schritt 1: Disziplin
- Erledigte Quests geben jetzt **+8 Disziplin** (Zähl-Runden anteilig ½ bzw. ¼) statt +40, **höchstens +30 pro Tag** aus Quests (`QUEST_DISC`, `QUEST_DISC_DAY`, `questDiscToday()` in `70-patches-v2.60-v2.83.js`). Der Tageswert wird aus den heutigen Belohnungslisten berechnet, darum bleibt er auch nach Rückgängig/erneut Abhaken stimmig. Loben/Ermahnen und Erziehen behalten ihr Gewicht, der XP-Bonus ab Disziplin 75 muss wieder verdient werden.
- Geprüft im Browser: 5 Quests → 28/36/44/50/50, Rückgängig + erneut Abhaken unverändert, keine Fehler. Neuer Test in `tests/habits.test.js` (jsdom, beim nächsten `npm run verify` mitlaufen lassen).

## Neu in v3.136 – Display-Effekt: 🐈 Katzen-Zoomies (neu, wie ursprünglich gedacht)
**Katalog:** `fx-zoomies` (vorher `zoomies`, bei dem seit v3.121 das Pixelmon selbst herumraste – die eigentliche Idee war eine Katze), Handler `fx-zoomies` in `99-dev-pixel-vfx.js`, 9,6 s. `92-dev-zoomies.js` gelöscht.
**Die Katze:** eigene Pixel-Katze, orange getigert (~17×10 px rennend, ~11×15 sitzend): runder Körper mit Streifen und hellem Bauch, Kopf mit Ohren (rosa innen), grünen Augen, Schnauze, Nase, Schnurrhaaren, buschiger Schwanz; Galopp in 2 Bildern (gestreckt/angezogen), Speedlines und Staubwölkchen.
**Ablauf (Wege passen sich der Position des Pixelmons an):** rast von links quer durchs Zimmer → rutscht mit Staub an die Wand → rast zurück → rutscht → springt dem **Pixelmon auf den Kopf** und stößt sich ab (Pixelmon wird plattgedrückt, Augen zu, Maul auf) → drei Zickzack-Hüpfer → **lauert** mit zuckendem Schwanz → stürzt sich → **setzt sich**, putzt die Pfote (Zunge) → **„MIAU“** → flitzt aus dem Bild. Das Pixelmon bleibt stehen, folgt der Katze mit Blick und Kopf, findet sie im Sitzen süß (rote Wangen) und ist am Ende schwindelig (Sternchen) und lacht: „Was … war … DAS?! 😵‍💫“.
**Sound:** Tapsen, Rutschen (`swoosh`), Sprünge, `boing` beim Kopf-Absprung, neues `meow`, Kichern.
**Geprüft:** Bildfolgen im Browser (Spross 6, Glut 3, Elefant 9), keine JS-Fehler; Test „Zoomies (v3.136)“ in `dev-content.test.js` ersetzt den alten Test „Zoomies zeichnet das echte Pixelmon“.

## Neu in v3.135 – Display-Effekt: 🌊 Bildschirm-Flut (komplett neu)
**Katalog:** `fx-flut` (vorher `flood` im alten Chaos-Overlay `94-dev-crazy-events.js`; dort ist der Flut-Zweig jetzt toter Code und fliegt beim Umbau der Chaos-Gruppe raus), Handler `fx-flood` in `99-dev-pixel-vfx.js`, ~17,5 s.
**Ablauf:** Regen setzt ein (Pixel-Tropfen, spritzen an der Oberfläche), das Monster schaut skeptisch hoch. Das Display läuft voll Wasser – **klar und gedithert vor dem Monster**, mit Lichtstreifen, welliger Oberfläche und Schaum. Unter Wasser paddelt das Monster mit Armen und Beinen, wippt, schaut sich mit vollen Backen um. Dann sagt es **nacheinander**, jede Zeile so lange wie nötig: „Hello..“ → „I am unda the woter.“ → „Plz help me.“ → „There is too much raining!“ → „Weeeeh!“ (weint, Maul weit auf). Die Sätze werden genau so angezeigt, auch bei Baby-Stufen (keine Babysprache).
**Luftblasen:** ständig vom Boden aufsteigend (drei Größen, wackeln, platzen an der Oberfläche), bei jedem Satz ein **Schwall aus dem Mund**, während es spricht deutlich mehr, dazwischen einzelne Atemblasen. Mund bewegt sich beim Sprechen. Ein Fisch schwimmt vorbei.
**Ende:** Regen hört auf, **Strudel** in der Mitte, Wasser läuft gurgelnd ab, Monster schüttelt sich trocken: „Puh … gerettet! Danke! 😮‍💨“. **Neigen** kippt die Wasseroberfläche (schwappt), das Monster bleibt stehen.
**Sound:** Regen, Platschen, `blub` (Blasen je Satz), `wee` (Weeeeh), `drain` (Abfluss).
**Geprüft:** Bildfolgen mit Sprechblasen im Browser (Spross 6, Funke 2), keine JS-Fehler. Test in `tests/dev-display.test.js` (Sätze exakt und in Reihenfolge, Lesezeit, Wasser oben beim Sprechen, am Ende leer).

## Neu in v3.134 – Neuer Display-Effekt: 🪞 Zauberspiegel (Frontkamera)
**Katalog:** `fx-spiegel`, Handler `fx-mirror` in `99-dev-pixel-vfx.js`, ~14 s, Neige-Regel `lock`.
**Ablauf:** Das Monster läuft zum rechten Rand und **zieht rückwärts einen rollbaren Spiegel** herein (goldener Rahmen mit Krönchen, Ständer, quietschende Rollen), der unter einem **roten Samtvorhang** (Falten, Goldborte, Quaste) steckt. Es zwinkert und fragt: „Willst du das Wertvollste und Schönste der Welt sehen? ✨“ – **Trommelwirbel** – der Vorhang **fällt** und bleibt als Haufen am Boden liegen, Fanfare. Im Spiegel siehst du **dich selbst**: Frontkamera live, gespiegelt wie ein echter Spiegel, im LCD-Raster verpixelt (6 Farbstufen; im Retro-LCD-Modus in den LCD-Farben), Glanzstreifen. Monster klatscht, hüpft, rote Wangen: „Tadaaa! DU! 💖“. Herzen und Glitzer steigen neben dem Rahmen auf. Dann wird der Vorhang wieder hochgezogen, das Monster schiebt den Spiegel hinaus.
**Ohne Kamera/Berechtigung** (abgelehnt, nicht vorhanden, Fehler): Der Spiegel zeigt Bildrauschen, blinkendes rotes **ERROR**, **404** und eine Laufschrift **„HIER KÖNNTE DEINE WERBUNG STEHEN“**. Das Monster staunt, schaut dann genervt: „Hä?! … da läuft ja nur Werbung. 🙄“ (Pixelschrift um `W`, `Ö`, `V`, `X`, `J` ergänzt.)
**Datenschutz:** Das Kamerabild wird nur live ins Display gezeichnet, nie gespeichert oder gesendet; die Kamera geht beim Ende, beim Abbruch (■/Esc) und bei jedem Fehler sofort aus (`def.cleanup`). Der Effekt startet **nie automatisch** (Auslöser `user_request` wird nirgends gefeuert).
**Sound:** Rollen-Quietschen (`squeak`), Trommelwirbel (`drum`), Vorhang (`swoosh`), Fanfare, Freude.
**Geprüft:** Bildfolgen im Browser mit einem in der Seite gemalten Test-Videobild (statt echter Kamera) für Spross 6 und Glut 3 sowie ohne Kamera für Qualle 4; Kamera-Element nach dem Ende entfernt; keine JS-Fehler. Test in `tests/dev-display.test.js`. **Auf dem Handy prüfen:** Berechtigungsabfrage beim ersten Mal, Bildausschnitt/Helligkeit.

## Neu in v3.133 – Display-Effekt 2/16: Bildschirm-Glasbruch (komplett neu)
**Katalog:** `fx-glasbruch` (vorher `glass`), Handler `fx-glass` in `99-dev-pixel-vfx.js`. Altes `89-dev-glassbreak.js` (grobes Overlay über dem ganzen Bildschirm) gelöscht. Läuft komplett im LCD-Raster als Glasscheibe **vor** dem Monster, ~9 s.
**Ablauf:** Monster läuft etwas zur Mitte und holt mit einem **Pixel-Hammer** aus (Holzstiel, Metallkopf; beim Ausholen seitlich, beim Schlag frontal = kommt auf uns zu). Gesicht: Zähne zusammen, rote Wangen, Nase gerümpft; beim Einschlag Augen zu, Maul auf.
- **Der Einschlag liegt genau am Hammerkopf.** Schlag 1: kleiner Stern mit Milchglas-Fleck. Schlag 2: längere Risse + erste Ringe. Schlag 3 (im Sprung, also höher): Spinnennetz bis zum Rand. Risse wachsen sichtbar heraus, Hauptrisse mit dunkler Bruchkante, Seitenrisse dünner, Aufblitzen am Einschlag, Gerät wackelt (Handy vibriert, wenn erlaubt).
- **Schlag 4** (beidhändig, großer Sprung): Die Scheibe zerspringt in ~26 Scherben (Pixel-Voronoi, nahe am Einschlag kleiner) mit weißen Bruchkanten und schrägem Glanz; die Stücke nahe am Einschlag fallen zuerst, alle fallen nach unten aus dem Display. Glasstaub bleibt am Boden. Monster staunt (Maul „O“, Blick nach unten), grinst dann.
- **Neue Scheibe** schiebt sich mit Glanzkante und Spiegelung von oben ein, Glitzer; Monster schaut skeptisch hoch, dann zufrieden. Abschlusszeile wie bisher.
**Sound:** neue Töne `clink` (Hammer auf Glas), `crack` (Knistern), `shatter` (Zerspringen mit Klirren). Neige-Regel `lock`.
**Geprüft:** Bildfolgen im Browser (Spross 6, Glut 2, Elefant 9, Kristall 8, Qualle 4), Live-Lauf über das Testpult inkl. Abbruch, keine JS-Fehler. Test in `tests/dev-display.test.js` (Risse beginnen am Einschlag, werden je Schlag länger, Scherben, Töne).

## Neu in v3.132 – Display-Effekt 1/16: Monster knabbert das Gehäuse an (komplett neu)
**Katalog:** `fx-knabbern` (vorher `bite`), Pixel-FX-Handler `fx-bite` in der neuen Datei `src/js/99-dev-pixel-vfx.js` (Sammeldatei für alle neuen Display-Effekte; lädt nach `99-dev-pixel-fx.js`). Altes `88-dev-biteout.js` gelöscht.
**Ablauf** (Dauer passt sich dem Monster an, ~12–14 s): drei Stellen abwechselnd links/rechts, **auf drei Höhen** – stehend auf Mundhöhe, halbe Sprunghöhe, ganz oben. Bei höheren Stellen springt das Monster hoch und **hält sich mit beiden Armen fest**, Beine baumeln. Kopf zur Wand gedreht, Blick zur Wand, Nase gerümpft, Maul abwechselnd weit auf / Zähne zu, kleiner Ruck zur Wand bei jedem Biss, Gerät wackelt.
**Bisse:** beginnen **an der Display-Kante genau auf Mundhöhe** (der erste Biss nimmt ein Stück Display-Rand mit) und wandern Biss für Biss nach außen durch Rahmen und Gehäuse. Jeder Biss = Kern + Zahnabdrücke rundherum (wellige Keks-Bisskante), Größe nach Maulgröße des Monsters, leicht versetzt. Noch nicht durch → dunkles Geräteinneres mit vereinzelten Platinen-Pixeln und Schnittkanten im Material (Rahmen dunkel, Gehäuse in Gehäusefarbe). **Durchbruch** → echtes Loch (CSS-Maske), Krümel fliegen raus, Ton `hit`. Im Display fallen Brösel auf den Boden und bleiben liegen. Danach: neugieriger Blick durchs Loch. Am Ende wächst alles in 8 Schritten wieder zu (Glitzern), Monster schmollt kurz und streckt dann die Zunge raus, Abschlusszeile.
**Technik:** Plan je Monster (`pfxBitePlan`), Biss-Zellen im LCD-Raster (`pfxBiteChomp`), Overlay + Maske im Gerät (`pfxBiteRedraw`), Neuaufbau der Ansicht wird nachgezogen (`pfxBiteSync`), `def.reach` lässt das Monster bis an die Wand, neues `def.cleanup` (von `pfxEnd` aufgerufen) räumt Maske/Overlay/Krümel immer weg. Neuer Ton `crunch`. Neige-Regel `lock`.
**Geprüft:** Kontaktbögen im echten Browser (Spross 6 Ei, Glut 2 Ei, Elefant 9 Konsole), Lauf über das Testpult bis zum Ende inkl. Aufräumen, keine JS-Fehler. Neuer Test `tests/dev-display.test.js` (Bisse starten innen auf Mundhöhe, wandern nach außen, Durchbruch, Menüleiste heil, Aufräumen).

## Neu in v3.131 – Testpult springt zum Display
- Beim Start einer Kachel im DEV-Testpult scrollt die Ansicht einmal sanft zum Display (`devPultShowLcd`, mittig; bei „weniger Bewegung“ ohne Animation). Ist das Display schon ganz sichtbar, passiert nichts. Das Scrollen bleibt frei. Im Browser geprüft für Reaktion, Alltag und Display-Effekt.

## Neu in v3.130 – Gesichtsteile, DEV-Testpult, Anleitung Display-Effekte
**Gesichtsteile für alle 80 Monster** (`23-creatures.js`, wirken auch bei Stufe 1–2, Geist, Alien, Kristall, Elefant):
1. **Mund** als eigenes Teil: `mouth` = `o | wide | smile | grin | flat | frown | whistle | tongue`, `mouthOpen` 1–3 (überschreibt den Stimmungsmund nur während der Pose).
2. **Augen:** Blick `gazeX/gazeY` (−1…1, Kopf bleibt), Lider `lid` (halb ≥ 0,4 / zu ≥ 0,85), `wink` (ein Auge).
3. **Nase** als Ankerpunkt in der Gesichtsmitte (`faceNoseY`, Anker `a.nose`): `nose` = `sniff` (zuckt) · `scrunch` (gerümpft) · `red` · `drip` (Tropfen). `a.clown` erkennt die Clownsnase (Item oder Kostüm), `a.trunk` den Elefanten.
4. **Wangen:** `cheek` 1/2, `cheekCol:'hot'` für Anstrengung/Wut.
Pixel-FX liefert sie über `face(t, pose)` neben `pose(t)`; der Zeichen-Cache berücksichtigt sie.

**Reaktionen verbessert:** alle 15 Pixel-FX-Reaktionen haben jetzt einen Gesichtsablauf (z. B. Niesen: Nase rümpfen, Augen zu, Spray aus der **Nase**, danach Tropfen; Neugierig: schnüffeln, Blick folgt, „hm“-Mund; Schmollen: Schnute, rote Wangen; Wutanfall: Zähne, glühende Wangen). **Clownsnase spielt mit:** blinkt, glüht bei Wut und **hupt** („HUP!“ seitlich auf Nasenhöhe + neuer Ton `honk`) bei Niesen, Erschrecken, Lachen, Freude, Ja. Auch die 12 Alltagsszenen haben Gesichter (kauen, pusten, Zeilen lesen, Zunge rausstrecken im Regen, konzentriert zocken …).

**DEV-Testpult** (`95-dev-pixel-menu.js`, ersetzt die drei Auswahllisten): Reiter 🖥️ Display / 🏠 Alltag / 💬 Reaktion, Kacheln antippen = Start, ■ Stopp (beendet jetzt auch die alten Display-Effekte), ↻ Nochmal, 🎲 Zufall, Monster-Schnellwahl (Art, Stufe, ◀ ▶) und 🤡 Clownsnase. Behoben: alte Display-Effekte starteten aus dem Menü nicht, wenn vorher ein Fenster offen war (Neuaufbau der Ansicht → `_devPixelMenuLaunching`).

**Neu:** `docs/07-display-effekte.md` – kurze Übergabe für die Überarbeitung der 16 Display-Effekte (Bestand, Werkzeuge, Regeln, Vorgehen, Prüfen, Stolpersteine).

**Geprüft:** Kontaktbögen aller 8 Linien × Stufen 2/6/10 × 15 Gesichtsvarianten, Reaktionen mit Clownsnase (Kontaktbogen), Testpult im Browser durchgeklickt (Reaktion, Alltag, Display-Effekt, Stopp, Nochmal, Art/Stufe, Clownsnase) – keine JS-Fehler. Neuer Test in `dev-content.test.js` (Gesichtsabläufe vorhanden, Renderer/Cache kennen die Teile).

## Neu in v3.129 – DEV-Menü: Display-Effekte und Alltag getrennt
- Neues Katalogfeld `group` (`98-dev-pixel-content.js`, Liste `DEV_PIXEL_GROUPS`): `display` (16 Display-Effekte), `alltag` (12 Alltagsszenen `ax-…`), `reaktion` (20 Reaktionen `rx-…`). `kind` bleibt Animation/Reaktion; Umgruppieren = nur `group` ändern.
- DEV-Menü im Pixel-Reiter hat jetzt drei Bereiche: 🖥️ DEV-DISPLAY-EFFEKTE (`#pxdevfx`/`#pxdevfxplay`), 🏠 DEV-ALLTAG (`#pxdevanim`/`#pxdevplay`), 💬 DEV-REAKTIONEN (`#pxdevreaction`/`#pxdevreact`).
- Tests getrennt: Display-Effekte/Gruppen in `tests/dev-content.test.js` („DEV-Menü-Gruppen“), Alltag in `tests/dev-everyday.test.js`, Reaktionen in `tests/pixel-fx.test.js`, Spielanbindung in `tests/pixel-life.test.js`. Für die Überarbeitung der 16 Display-Effekte bitte einen eigenen Test `tests/dev-display.test.js` anlegen.
- Im Browser geprüft: alle drei Menüs starten ihren Eintrag (Reaktion, Alltag, Display-Effekt), Listenlängen 20/12/16.

## Neu in v3.128 – Pixelmon-Leben: Fehler aus dem Gesamttest behoben
Gesamttest im echten Browser (Chrome headless, Playwright): Nutzeraktionen, alle 32 Reaktionen/Szenen × 4 Monster (glut 1, welle 4, kristall 7, baum 10) als Spielverhalten, Neigen, Tab-/Schlaf-/Monsterwechsel während einer Szene, Testprofil, freies Eigenleben, Sound-Überlappung – keine JS-Fehler, Fehlerprotokoll leer.
- **Behoben:** Lief gerade eine automatische Reaktion/Szene, wurden DEV-Tests und DEV-Display-Effekte mit „Bitte erst die laufende Animation beenden“ blockiert. Jetzt zählt nur ein DEV-Verhalten als „läuft“; automatisches Verhalten macht DEV-Tests sofort Platz und endet, wenn ein Display-Effekt startet.
- **Behoben:** Quest erledigt führte immer zum Freudensprung, Lachen immer zum Lachkrampf (es gewann stets die höchste Priorität). Auswahl ist jetzt gewichtet zufällig über alle passenden Einträge (`lifePick`).
- **Behoben:** Auf eine Nutzeraktion kam manchmal nur die alte Mini-Animation, weil die neue Reaktion noch im Cooldown war. Nutzeraktionen ignorieren jetzt den Cooldown.
- Leerlauf-Gesten: statt „Ducken“ (wirkte grundlos) dezentes Kopfdrehen/Winken der Engine.
- Test `tests/pixel-life.test.js`: +1 (DEV verdrängt automatisches Verhalten).

## Neu in v3.127 – Pixelmon-Leben: Reaktionen und Alltag im Spiel
**Schwerpunkt:** Das Pixelmon lebt selbst. Neue Datei `src/js/99-pixel-life.js` (Controller), Katalog `98` neu sortiert, Sounds je Verhalten, Neige-Physik je Verhalten, Konfliktregeln. Schalter: Einstellungen → PIXELMONSTER → „✨ Eigenleben“ (`S.settings.life`, Standard an).

### 1. Alle Reaktionen sortiert, eindeutig umbenannt, Alt + Neu zusammengelegt
Schema: Reaktionen `rx-…`, Alltagsszenen `ax-…` (Display-Effekte behalten ihre IDs bis zur Überarbeitung). `handler` bleibt der interne Schlüssel (`PFX_DEFS` bzw. Engine-Typ) – Umbenennen ändert keine Bewegungslogik.

| Gruppe | Neue ID | Läuft über | Ersetzt / übernimmt |
|---|---|---|---|
| Freude | `rx-freude-huepfen` | `react-happy` | alt `happy`, `pet`, `quest` (alle „hüpft mit Herzchen“) |
| Freude | `rx-freudensprung` | `react-spinjump` | alt `spinjump` |
| Freude | `rx-lachen` | `react-laugh` | – |
| Freude | `rx-lachkrampf` | `react-laughfloor` | alt `laugh` (Wälzen am Boden) |
| Freude | `rx-taenzchen` | Engine `dance` | bleibt (kurz, anders als Szene „Tanzpause“) |
| Freude | `rx-geburtstag` | Engine `bday` | bleibt (einzigartig) |
| Pflege | `rx-glitzern` | Engine `sparkle` | bleibt (Baden/Medizin) |
| Pflege | `rx-training` | Engine `train` | bleibt |
| Schreck | `rx-erschrecken` | `react-surprise` | – |
| Schreck | `rx-ducken` | Engine `duck` | bleibt (Neigen/Steuerkreuz) |
| Neugier | `rx-neugierig` | `react-curious` | alt `look` |
| Ärger | `rx-schmollen` | `react-grumble` | alt `grumble` |
| Ärger | `rx-wutanfall` | `react-rage` | alt `rage` |
| Sozial | `rx-nein` | `react-no` | alt `no` |
| Sozial | `rx-ja` | `react-yes` | – |
| Sozial | `rx-winken` | `react-wave` | alt `wave` |
| Bewegung | `rx-huepfer` | `react-hop` | alt `hop` |
| Müde | `rx-gaehnen` | `react-yawn` | alt `yawn` |
| Müde | `rx-strecken` | `react-stretch` | alt `stretch` |
| Körper | `rx-niesen` | `react-sneeze` | alt `sneeze` |

Alltag: `ax-gute-nacht`, `ax-aufwachen`, `ax-fruehstueck`, `ax-zaehneputzen`, `ax-kaffeepause`, `ax-duschen`, `ax-lesestunde`, `ax-fitness`, `ax-tanzpause`, `ax-regentag`, `ax-zocken`, `ax-kochen`.
Nicht im Katalog, weil System-Abläufe: `eat`, `evolve`, `hatch`, `death`, `shake`, `grad` und gelernte Tricks.

### 2. Wie die alten Reaktionen integriert sind
Alle ~50 Stellen, die `anim = {type: …}` setzen, bleiben unverändert. `render()` ruft im ersten Frame `lifeUpgrade()`: ist der Typ in `LIFE_LEGACY`, wird über den Katalog-Auslöser (`pfxPick`) die neue Reaktion gestartet und `anim` gelöscht. Geht das gerade nicht (anderer Reiter, Modal-Zustand, Sperre), läuft wie bisher die alte Engine-Animation (Fallback). Typen mit `dance`-Markierung (Disco-Choreografie) und aus `pfxEnd` (`_lv`) werden nie umgeleitet.

### 3. Konfliktregeln – nichts läuft gleichzeitig
- **Ein Verhalten zur Zeit.** Spuren: 3 System (Entwicklung, Schlüpfen, Tod, Schütteln) › 2 Nutzeraktion (streicheln, füttern, Quest, Wut-Taste) › 1 Ereignis/Kontext (Szenen, Wetter, Wiederkehr, Neigen-Schmollen) › 0 Leerlauf.
- Höhere Spur unterbricht (ohne Abschlusszeile), gleiche/niedrigere wird **verworfen, nicht gestapelt**. Ausnahme: neue Nutzeraktion ersetzt eine laufende Nutzeraktion.
- Engine-Aktionen ohne neue Entsprechung (Fressen, Training, Glitzern) beenden ein laufendes Verhalten; System-Abläufe sperren den Takt (`lifeBusy`).
- Gesperrt außerdem bei: alter Tagesszene (`62`), Disco, Bluescreen, Tanz-Choreografie, Display-Effekten, Modal offen, krank, schlafend, Pause, Ausflug, Fokus, anderer Reiter, 4 s nach jeder Berührung, während Neigen.
- Alte Tagesszenen starten nicht neben einer Reaktion und erst 20 s nach deren Ende; umgekehrt genauso.
- **DEV-Tests** (`source:'dev'`) werden nie automatisch verdrängt oder vom Neigen gestört.
- Szenen: frühestens alle 6 min, dieselbe Szene frühestens nach 45 min, nicht während einer Sprechblase. Leerlauf-Reaktionen alle 14–35 s.

### 4. Neige-Physik je Verhalten (`LIFE_META[id].tilt`)
| Regel | Verhalten | Gilt für |
|---|---|---|
| `yield` | Neigen bricht ab, Monster rutscht wie gewohnt | kleine Reaktionen (Hüpfer, Winken, Neugier, Ja/Nein, Gähnen …) |
| `hold` | hält ~1,6 s fest (Requisiten bleiben am Monster), dann Abbruch + `rx-schmollen` | alle Alltagsszenen |
| `lock` | Neigen wird ignoriert, bis es vorbei ist | Lachkrampf (liegt), Wutanfall, Freudensprung (in der Luft), Erschrecken |
Wand-Anstoßen beim Rutschen löst weiter Schmollen aus (jetzt die neue Reaktion).

### 5. Sound
- Jede Reaktion/Szene hat eine **zeitlich geplante Geräuschliste** passend zur Bewegung (`LIFE_META[id].snd`, z. B. Landungen = `boing`, Wecker, Schrubben, Brutzeln, Seiten blättern, Beat). Neue Töne in `sfx()`: `happy, boing, swoosh, gasp, hmm, grr, rage, yes, hi, stretch, zz, clock, page, beat, sizzle`; Pixelmon-Geräusche aus `PS` werden wiederverwendet.
- Geplante Töne werden beim Ende/Abbruch **sofort gestoppt** (keine Nachzügler).
- Hat der Aufrufer gerade selbst einen Ton gespielt (z. B. `sfx('pet')`), entfällt der Startton der Reaktion. `sfx()` spielt denselben Ton nicht zweimal innerhalb von 90 ms.
- Umgebungsgeräusche (Fliegen, Schnarchen, Krank, Regen, Schritte) schweigen während eines Verhaltens (`lifeQuiet`).
- Leerlauf-Reaktionen spielen nur einen kurzen Ton, kein Dauergepiepse. Alles respektiert Ton aus/stumm.

### 6. Auslöser (eingebaut)
- Nutzeraktionen: über die alten Engine-Typen (siehe 2) → `joy, pet_tap, quest_done, curious, declined, laugh, grumble, hop, greeting, tired, woke_up, sneeze, big_win, rage_button`.
- Eigenständig (`lifeTick`, alle 3 s): `idle` / `tired` (abends, wenig Energie), Szenen nach `hygiene_low, low_energy, fun_low, weather_rain, music, morning, afternoon, evening, bedtime, idle_long` (Bedürfnisse zuerst). 25 % der Leerlauf-Momente bleiben kleine Engine-Gesten und gelernte Tricks.
- App: `app_open` (Winken nach dem Start), `app_return` (nach > 3 min weg).
- Für neue Ereignisse im Code: `lifeEvent('trigger', lane)`.
- Vorbereitet im Katalog, aber noch ohne Quelle: `new_item, visitor, level_up, streak, weather_cold, bsod, joke, praise …` (einfach `lifeEvent` an der passenden Stelle aufrufen).

**Geprüft:** `build --check`, `lint` grün; neuer Test `tests/pixel-life.test.js` (VM, ohne DOM: Katalog/IDs, Umleitung ohne Doppel-Sound, Spuren, DEV-Vorrang, Neige-Regeln, Takt, Ruhe) grün; `dev-content.test.js` grün. Tests mit `bootApp` schalten das Eigenleben aus (`bootApp({life:true})` schaltet es ein), damit sie deterministisch bleiben. **Nicht ausgeführt:** die jsdom-Tests (`npm test`), weil hier kein Netz für `npm install` war → vor dem nächsten Build `npm run verify` laufen lassen.

**🔎 Auf dem Gerät prüfen:** Häufigkeit (zu viel/zu wenig Leben? Werte in `LIFE_CFG`), Lautstärke/Charakter der neuen Töne, Neigen während Szenen, Szenen zur richtigen Tageszeit.

## Neu in v3.126 – ZWISCHENSTAND: Alltagsszenen mit Gliedmaßen und Kopf
**Schwerpunkt:** Die 12 Alltagsszenen (`99-dev-pixel-scenes.js`) nutzen jetzt `armL`/`armR`, `legL`/`legR`, `turn`/`nod` statt nur `armsUp`/`step`. Requisiten hängen an der echten Hand bzw. am echten Mund und folgen der Kopfdrehung.

**Neue Bausteine (Kopf der Datei):** `pfxHand(a, seite, r)` (Handposition bei Armhebung), `pfxFace(a, pose)` (Augen-/Mundversatz bei Drehung/Nicken, gleiche Formel wie `faceTurn`), `pfxLine` (Pixellinie), `pfxAlt(t, fps)` (0/1 im Takt), `pfxCupK` (Tassenhub), `pfxFitK` (Hantelhub).

**Szenen**
- **Gute Nacht:** gähnt mit Armen nach oben, streckt sich, legt sich hin, Kopf dreht zum Kissen, Kinn auf die Brust.
- **Aufwachen:** tastet mit der rechten Hand zum Wecker und haut drauf (Funken, Klingeln stoppt), streckt sich auf Zehenspitzen, drei Hüpfer mit Armen hoch und angezogenen Beinen, Kopf dreht pro Hüpfer.
- **Frühstück:** Toast in der linken Hand wandert zum Mund und wird mit jedem Biss kleiner; Saftglas wandert zum Mund, Kopf im Nacken, Glas wird leer.
- **Zähneputzen:** Griff läuft von der rechten Hand zum Mund, Arm schrubbt, Kopf wechselt die Seite (Bürste folgt dem Mund), linke Hand hält den Becher zum Ausspülen, am Ende Daumen hoch.
- **Kaffeepause:** reibt sich die Augen, Tasse in der rechten Hand (Arm hebt mit), Kopf in den Nacken beim Schluck, später Koffein-Zittern an Armen und Beinen.
- **Duschen:** Hände fangen Wasser, beide Arme schrubben abwechselnd mit Kopfdrehung, abspülen mit Wasser-Tänzchen (Beine), Trockenschütteln.
- **Lesestunde:** beide Hände halten das Buch, Blick wandert Zeile für Zeile, rechte Hand blättert, Aha mit erhobenem Finger; Brille folgt Drehung und Nicken.
- **Fitness:** beide Arme heben die Hantel, Kopf im Nacken, Beine zittern, am Ende Bizeps-Pose.
- **Tanzpause:** Arme wechseln im Takt, Füße tanzen abwechselnd, Kopf wiegt, Finale mit Sprüngen und Armen hoch.
- **Regentag:** Hände über dem Kopf, dann Schirm in der rechten Hand (Griff endet an der Hand), linke Hand fängt Tropfen, Kopf schaut umher, Pfützenhüpfer mit Armen/Beinen.
- **Zocken:** beide Hände halten die Konsole (Breite wächst mit dem Monster), Daumen und Fuß tippen, Arme sinken bei Lebensverlust, beim Sieg wird die Konsole wie ein Pokal hochgehalten.
- **Kochen:** linke Hand rührt mit der Kelle im Topf, rechte Hand ruckt die Pfanne beim Wenden, Kopf schaut mit, Servieren mit beiden Armen.

**Geprüft:** Kontaktbögen mit echtem Renderer für alle 12 Szenen (je eine Linie/Stufe, u. a. Qualle 4, Funke 3/6, Glut 4/5, Spross 5/7, Schatten 6, Kristall 7/8, Elefant 9, Baum 10), keine JS-Fehler. `npm test`: 163 von 167 grün; neu: Test „Alltag (v3.126)“ (alle Szenen nutzen Arme + Kopf, Werte im Bereich). Zwei veraltete Zähler in `tests/pixel-fx.test.js` (26 Reaktionen+Szenen, 27 Katalogeinträge) korrigiert. **Weiter rot, nicht von dieser Änderung:** „Backup einspielen im IndexedDB-Modus“ und „Hooks: alle 8 früheren boot-Wrapper“.

**🔎 SPÄTER NOCHMAL TESTEN (nicht ausführlich geprüft, um Aufwand zu sparen)**
- Alle 12 Szenen auf einem **echten Gerät** in Bewegung ansehen (nur Standbilder bewertet): Takt von Armen/Beinen/Kopf, Ruckeln, Lesbarkeit auf kleinem Display.
- Je Szene **mehr Linien und Stufen** (nur je 1–2 pro Szene angeschaut): besonders Stufe 1–2 (Ersatz-Ärmchen), Qualle/Geist/Baum (Beinheben nur 1–2 px), Elefant (Ohren = Arme: Zähneputzen, Kaffee, Zocken).
- Requisiten bei **sehr breiten/hohen Endstufen**: Zocken-Konsole als Pokal (kann den Kopf teilweise überdecken), Kochen-Kelle/Pfanne am Rand, Frühstück-Toast bei kleinen Monstern hinter dem Tisch.
- Zähneputzen: Bürste folgt dem Mund bei Kopfdrehung nur näherungsweise (Formel aus `faceTurn`).
- Lesen: Brille bei weit gedrehtem Kopf (Fernauge verschwindet „um die Ecke“, Brillenring bleibt).

**Offen:** 16 Display-Effekte (siehe Übergabe, Punkt 1). Körper-Neigung (Lean) und Augen-Blickrichtung ohne Kopfdrehung weiter nicht gebaut.

## Neu in v3.125 – ZWISCHENSTAND: Gliedmaßen wirken bei allen 80 Monstern
**Messung zuerst:** Für 8 Linien × Stufen 1–10 wurde geprüft, ob `armL`/`armR`/`legL`/`legR`/`turn`/`nod` die Pixel ändern. `turn`/`nod` wirkten überall. Wirkungslos waren Arme bei Qualle (alle Stufen), Elefant (alle), Stufen 1–3 mehrerer Linien und Geist 1/3; Beine bei Qualle, Geist, Baum (alle), Funke 3/7–10 und den kleinen Stufen.

**Lösung (`23-creatures.js`, vor dem Outline in `buildSpecies`)**
- `limbCaps(line, stage)` findet per Probe-Build selbst heraus, welche Gliedmaßen eine Art/Stufe wirklich hat (je Linie+Stufe einmal, Rekursionsschutz über `o._probe`).
- `limbFallback()`: **Arm ≥ 0.3 ohne eigenen Arm** → kleines Ärmchen wächst aus der Körperkante der jeweiligen Zeile (Größe nach Stufe, höher = weiter oben). **Bein ≥ 1 ohne eigenes Bein** → die Körperunterkante dieser Seite hebt sich um 1–2 px (Geist: Saum, Baum: Wurzeln, Qualle: Schirmrand/Tentakel). Wirkt **nur während einer Pose**, das Ruhebild bleibt pixelgleich.
- **Elefant:** die **Ohren sind die Arme** (`73-patches-…`): `armL`/`armR` heben und spreizen sie (bis 3 px hoch, 2 px nach außen).
- Neuer Test: `tests/pixel-fx.test.js` „Gliedmaßen“ (80 Monster × 4 Glieder). Außerhalb von jsdom gemessen: danach 0 wirkungslose Fälle.

**Grenzen / Ideen:** Ersatz-Ärmchen sind bewusst schlicht (Stummel mit Schatten/Hand). Beinheben bei Blobs ist nur 1–2 px und wirkt zusammen mit `dy`/Hüpfen. Gesichts-Zubehör bleibt am Kopf; Hörner, Ohren (außer Elefant), Hut, Kappe bewegen sich bei Kopfdrehung nicht mit. Nächste Schritte wie bei v3.124 (Alltagsszenen mit Gliedmaßen, Display-Effekte).

## Neu in v3.124 – ZWISCHENSTAND: Reaktionen mit Armen, Beinen und Kopfdrehung
**Schwerpunkt:** Reaktionen eindeutiger machen. Die in v3.123 vorbereiteten Einzelgliedmaßen werden jetzt benutzt, dazu eine neue Kopfdrehung.

**Neu: Kopfdrehung `turn` / Nicken `nod`** (`faceTurn()` in `23-creatures.js`, aufgerufen von `buildSpecies`)
- Pose-Felder: `turn` −1 (links) … +1 (rechts), `nod` −1 (Kopf in den Nacken) … +1 (Kinn runter). Ohne die Felder ist alles pixelgleich wie vorher.
- Es wandert nur das **Gesicht** (Augen voll, Mund/Wangen zu zwei Dritteln → wirkt räumlich); was über den Kopfrand hinausliefe, wird abgeschnitten, das ferne Auge verschwindet „um die Ecke“. Versatz 2–4 px je nach Kopfbreite, Nicken 1 px (ab Stufe 8: 2 px). Funktioniert für alle 8 Linien (Geometrie `g.rx`, `g.eyeY`).
- Brillen & Co. im Slot `face` folgen der Drehung (`m.faceDx` in `drawPet`, `72-patches-…`). Cache-Schlüssel in `drawPetCached` um `turn`/`nod` erweitert. `render()` (`34-lcd.js`) reicht `turn`/`nod` aus der Pose durch.
- Die alten Idle-Animationen `look` (Umschauen) und `no` (Kopfschütteln) bewegen jetzt den **Kopf** statt den ganzen Körper.

**Reaktionen überarbeitet** (`99-dev-pixel-reactions.js`; Baustein `pfxStompLegs` für abwechselndes Aufstampfen)
- Freude: Arme hoch in der Luft/runter beim Landen, Beine angezogen, Kopf dreht pro Hüpfer (L/R/Mitte). · Erschrecken: Rückwärtssprung, Blick zur Gefahr, Hände abwehrend. · Neugierig: **Kopf** dreht links→rechts, Füße tippeln, am Ende „Aha“-Arm.
- Schmollen: wendet sich ab (Kopf links), stampft abwechselnd links/rechts. · Lachen: Bauch halten (Arme tief, klopfend), Kopf in den Nacken, Füße tippeln. · Lachkrampf am Boden: Kopf im Nacken beim Strampeln.
- Hüpfer: Kopf duckt beim Anlauf, Beine angezogen, Arme schwingen. · Winken: **ein** Arm (rechts) winkt hoch/halbhoch, Kopf dreht zur Winkseite. · Gähnen: Arme heben sich langsam, Kopf in den Nacken, danach müdes Nicken.
- Strecken: Zehenspitzen, Arme senkrecht, Kopf im Nacken, kräftigere Streckstriche (zwei je Seite). · Niesen: Kopf zurück beim Luftholen, schnellt nach vorn, Arme zucken. · Freudensprung: Arme hoch, Beine angezogen, Kopf „kreist“. · Wut: Fäuste im Wechsel, abwechselnd stampfen, Kopf schüttelt sich.
- **Zwei neue Reaktionen:** `react-no` (Kopfschütteln, eine Hand wehrt ab, „X“-Blase) und `react-yes` (zweimal Nicken, Haken-Blase); neue Blasen-Glyphen `X` und `V` (`PFX_GLYPH`). Katalog: Trigger `declined`/`failed_action`/`bad_item` bzw. `confirmed`/`good_item`/`quest_check` (nicht verdrahtet).
- Wo es keine Arme/Beine gibt (Qualle, Elefant ohne Arme, Stufe 1–2), bleibt die Reaktion über Gesicht, Kopf, Hüpfen und Requisiten lesbar.

**Geprüft (nur ausgewählt, um Aufwand zu sparen)**
- Außerhalb von jsdom mit einem VM-Harness: alle 15 Reaktionen × 8 Linien × Stufen 1/2/4/7/10 im 0,04-s-Raster (32.000 Posen + Zeichenfunktionen) ohne Fehler, Werte im Bereich; `turn`/`nod` über 8 Linien × Stufen 1/3/6/10 (Gesicht bleibt ≥ 55 % erhalten, Pixel auf dem Kopf); Kontaktbögen mit Pixel-Rendering für Grumble, Curious, No, Yes, Wave, Laugh, Sneeze, Stretch, Spinjump, Rage.
- `build --check` und `lint` grün. **Nicht ausgeführt:** `npm test`/`npm run verify` (kein `jsdom`/Netzwerk). Neu/angepasst: `tests/pixel-fx.test.js` (Liste +2, neuer Test „Kopfdrehung“), `tests/dev-content.test.js` (26 Reaktionen).

**Offen / nächste Schritte**
- Gliedmaßen in den **Alltagsszenen** (`99-dev-pixel-scenes.js`) und in den alten Engine-Animationen nutzen (z. B. Zähneputzen: Arm hin/her, Fitness: Arme/Beine, Kochen).
- ~~Fehlende Arm-/Beinseiten bei einzelnen Arten~~ → erledigt in v3.125 (Ersatz-Gliedmaßen).
- Noch nicht gebaut: Körper-Neigung (Lean) als Pose-Feld, Augen-Blickrichtung ohne Kopfdrehung.
- Weiter offen wie in der Übergabe: 16 Display-Effekte auf Pixel-FX umstellen.

## Neu in v3.123 – ZWISCHENSTAND: Lachkrampf am Boden, alte Reaktionen testbar, Gliedmaßen-Vorbereitung, zwei neue Gegner
**Ordnername:** Das ZIP enthält jetzt den Ordner `PixelYou` (früher fälschlich `pixelyou_cat`; der Name stand nirgends im Projekt, nur im ZIP).

**Neu / geändert**
- **Reaktion `react-laughfloor` („🤣 Lachkrampf am Boden“)** in `99-dev-pixel-reactions.js`: kippt um, wälzt sich, Beine strampeln, Arme trommeln (nutzt die neuen Einzelgliedmaßen), „HA“, Tränen, Staub, steht wieder auf. Der **Bluescreen-Streich** (`bsodPrank`, `46-pet-extras-deco.js`) startet sie über `pfxStart(…, {source:'game'})`; fällt `pfxCanRun()` aus, läuft wie früher die alte Engine-Animation `laugh`.
- **Liegepose:** Pose-Feld `rot` (Radiant) → `render()` (`34-lcd.js`, Zweig `lie`) dreht das Monster um die Körpermitte; Geometrie in `pfxLie()` (`99-dev-pixel-fx.js`). Bei `prefers-reduced-motion` wird `rot` auf 0 gesetzt.
- **Alte Reaktionen im Testmenü:** neuer Runner `anim` im Katalog (`98-dev-pixel-content.js`, `devLegacyAnimStart`). Einträge `legacy-laugh`, `-duck`, `-look`, `-happy`, `-quest`, `-pet`, `-train`, `-no`, `-bday`, `-sparkle`, `-dance` (Titel „🕰️ … (alt)“). Das alte Boden-Wälzen von `laugh` steckt weiter in `34-lcd.js` und wird auch von Tricks/Kuscheln genutzt.
- **Gliedmaßen links/rechts (nur vorbereitet, Aussehen unverändert):** optionale Felder `armL`/`armR` (0…1 Armhebung) und `legL`/`legR` (Beinhub in px) in der Pose und in den Optionen von `drawPetCached`/`buildMonster`. Helfer `limbArm`, `limbLeg`, `limbArmLift` in `23-creatures.js`; Cache-Schlüssel in `21-backgrounds.js` erweitert; `render()` reicht sie durch. „L“ = linke Bildschirmseite. Ohne die Felder gilt weiter `armsUp`/`step` (1.280 Kombinationen vor/nachher pixelgleich geprüft).
  Wirkt nur, wo es Gliedmaßen gibt: Welle ohne; Elefant ohne Arme; Stufe 1–3 teils ohne Beine; Funke/Baum ab Stufe 8 Tentakel/Wurzeln statt Beine. **Später ansetzen:** Pose-Funktionen (`PFX_DEFS[id].pose`) liefern `armL/armR/legL/legR`; fehlende Seiten in den Arten (`23-creatures.js`, Aufrufe von `speciesArms`/`speciesLegs`, Sonderfälle Schatten/Kristall) nachziehen.
- **Zwei neue Gegner** (`10-data-categories-enemies.js`, `22-enemy-drawing.js`): `social` **Follower-Fürst** (Gewohnheits-Boss, Kategorie Geist, 200 HP) und `film` **Schmuddelfilm-Schleicher** (Sucht-Monster, Einheit „Filme“, jugendfrei dargestellt). Beide passen ins 80×64-Display.
- Test `tests/dev-content.test.js`: Reaktionen jetzt 24.

**Nicht geprüft / offen**
- `npm test`/`npm run verify` ließen sich in der Entwicklungsumgebung nicht ausführen (kein `jsdom`, kein Netzwerk) – bitte lokal `npm i` und `npm run verify` laufen lassen.
- UI-Test der neuen Gegner in der Arena (Anlegen über den Dialog, Detailansicht) steht aus; nur das Zeichnen ist geprüft.
- Durchlauf aller alten/neuen Reaktionen über alle 8 Linien × Stufen fehlt; geprüft ist `react-laughfloor` an 8 Monstern.
- Die Wälz-Animation des Bluescreens wurde im echten Ablauf geprüft, der neue Start über `pfxStart` im Bluescreen-Streich noch nicht komplett von Anfang bis Ende.
- Weiter offen wie in der Übergabe oben: 16 Display-Effekte auf Pixel-FX umstellen.

## Neu in v3.122 – Pixel-FX: zwölf Reaktionen komplett neu, gemeinsames Pixel-Toolkit
- **Warum neu?** Die Reaktionen aus v3.121 bewegten das Pixelmon nur um 1–3 Pixel; Gesichtsausdruck, Requisiten, Boden und Hintergrund blieben unverändert, daher wirkten die meisten wie „nichts passiert“. Die alten Display-Effekte (88–96) waren Einzeiler mit eigener Canvas/eigenem Loop je Effekt, Vektorlinien, glatten Verläufen und Systemschrift – das passte nicht zum Pixelstil.
- **Neu:** `src/js/99-dev-pixel-fx.js` (Toolkit + Laufzeit) und `src/js/99-dev-pixel-reactions.js` (12 Reaktionen). Effekte zeichnen **nativ im 80×64-LCD-Raster** (Hooks `pfxLayer(…,'back'|'front')` in `render()`), also im selben Pixelraster wie die Monster-Sprites, automatisch mit den runden LCD-Ecken geclippt, scroll-/resize-fest und im LCD-Farbmodus korrekt. Kein Overlay, kein Scroll-Lock.
- **Alle Monster:** Alle Positionen kommen aus `speciesGeo` + der echten Frame-Position (Kopfhöhe, Augen, Mund, Breite). Bubbles sitzen über dem Kopf oder seitlich, wenn bei großen Endstufen kein Platz ist; Sprünge werden durch die freie Höhe begrenzt; Bewegung bleibt im Display. Getestet über alle 8 Linien × Stufen 1/4/7/10 × drei Startpositionen (1.152 Läufe).
- **Neue Gesichtsausdrücke** (`surprised`, `angry`, `cry`) in `speciesFace`, auch für Alien-/Geist-/Leucht-/Kristall-Stile.
- **Die 12 Reaktionen:** Freude (3 Hüpfer, Herzchen, Staub), Erschrecken („!“-Blase, Schocklinien, Schweißtropfen), Neugierig („?“-Blase, Blick links/rechts), Schmollen (Stampfen, Zornsymbol, Dampf), Lachen („HA“, Freudentränen), Kleiner Hüpfer, Winken (Schwung-Bögen), Gähnen (Tränchen, schwebendes „Z“), Strecken (Streckstriche), Niesen (Einatmen, Rückstoß, Tröpfchen), Freudensprung (kreisendes Glitzern, Druckwelle), Wutanfall (Zornsymbole, Dampf, Funken, rotes Dither-Fenster).
- **Auswahl für später vorbereitet:** Katalogeinträge haben jetzt `tags`, `trigger`, `weight`, `cooldown`, `priority`. `pfxPick(trigger, kind)` wählt daraus; `pfxMarkPlayed(id)` setzt Cooldowns. **Nicht ans Spiel angeschlossen** – die Auslöser sind dokumentiert, aber nur manuell im DEV-Menü startbar.
- **Bewegungsreduktion:** Bei `prefers-reduced-motion` entfällt die Verschiebung; Gesicht und Symbole bleiben, das rote Dither-Fenster entfällt.
- **Die 12 Alltagsszenen** (Gute Nacht, Aufwachen, Frühstück, Zähneputzen, Kaffeepause, Duschen, Lesestunde, Fitness, Tanzpause, Regentag, Zocken, Kochen) sind ebenfalls komplett neu in `99-dev-pixel-scenes.js`: Bett mit Decke und Nacht-Dither, gedeckter Tisch, Regenschirm, Disco-Kugel, Kochmütze, Konsole mit Minispiel usw. – Größe und Position kommen aus der Monster-Geometrie. Nach regulärem Ende sagt das Pixelmon seine Abschlusszeile (bei Escape nicht). Das alte Overlay-System `97-dev-everyday.js` ist entfernt.
- **Noch offen:** Die 16 Display-Effekte (Aurora, Glasbruch, UFO, Gewitter, …) laufen weiter im alten Overlay-System und sollen als nächste Gruppe auf Pixel-FX umgestellt werden. Der Spiel-Reaktionscontroller ist weiterhin nicht gebaut.
- Tests: `tests/pixel-fx.test.js` (Reaktionen getrennt von den Animationstests).


## Neu in v3.121 – Pixelmon-Verhalten: Animationen und Reaktionen getrennt testen
- DEV-Auswahl in zwei klar getrennte Bereiche aufgeteilt: **DEV-ANIMATIONEN** (geplante Szenen/Displayeffekte) und **DEV-REAKTIONEN** (kurze Bewegungs-/Gesichtsausdrücke des echten Pixelmons).
- Neuer stabiler Katalog `src/js/98-dev-pixel-content.js`: IDs, `kind`, `runner`, Titel und Handler sind getrennte Metadaten. Eine spätere Umklassifizierung ändert `kind`, nicht die Bewegungslogik.
- 12 vorhandene Pixelmon-Reaktionen aus der Render-Engine sind einzeln manuell testbar; Escape beendet den Test. DEV-Reaktionstests lösen keine automatischen Spielereignisse aus.
- Alltagsszenen steuern jetzt zusätzlich die echte Pixelmon-Pose über einen temporären DEV-Pose-Zustand (Mood, Arme, Schritt, Hüpfen/Neigen). Es werden keine Pet-Daten oder gespeicherten Werte verändert.
- **Katzen-Zoomies** wurde auf das echte Pixelmon umgestellt: Lauf-/Sprungbewegung wird im normalen Monster-Renderer dargestellt; das Overlay zeigt nur noch passende Bewegungspixel. Keine Ersatzkatze mehr.
- Bestehende Displayeffekte bleiben eigene Szenen und werden weiterhin auf die LCD-Innenfläche begrenzt. Scrollen bleibt aktiv; Gehäuse-/LCD-Trennung, dynamische Monstergeometrie und Cleanup bleiben verbindlich.
- Tests: neue Katalog-/Zuordnungsprüfungen und getrennte Reaktionstest-Prüfungen; Alltagstest prüft zusätzlich die echte Pose-Anbindung.


> **Neu im Projekt (Mensch oder KI)?** → [`docs/02-architektur.md`](docs/02-architektur.md) (Überblick in 5 Minuten) und [`docs/01-regeln.md`](docs/01-regeln.md) (Arbeitsregeln, Pflege der Doku).

## Arbeitsanleitung: Neue DEV-Animationen entwickeln (bei jedem Neustart zuerst lesen)

**Wenn der Nutzer sagt, dass wir mit weiteren Animationen weitermachen, ist dieser Abschnitt der verbindliche Startpunkt.** Nicht bei null anfangen und keine frühere Erkenntnis erneut verlieren. Das jeweils neueste vollständige Projektarchiv ist die Basis. Vorhandene Animationen, Hilfsfunktionen und die aktuelle Menüverdrahtung zuerst im Code prüfen; diese README allein ersetzt keine Codeprüfung.

### 1. Vor dem ersten Code-Schritt

1. `docs/02-architektur.md`, `docs/01-regeln.md` und diese README lesen. Danach `src/README.md` für die Dateireihenfolge und Build-Regeln prüfen.
2. Die bestehende Animations-Infrastruktur untersuchen: insbesondere `src/js/89-dev-aurora.js` (LCD-Geometrie/Clip), `src/js/95-dev-pixel-menu.js` (Auswahl und Start), `src/js/96-dev-atomic-apocalypse.js` (mehrphasiger Display-Effekt) sowie passende bestehende Effekte. Dateinamen und Funktionen vor der Verwendung im aktuellen Projekt verifizieren.
3. Die echte DOM-Struktur und CSS-Geometrie von Gerät, Gehäuse/Bezel, LCD-Slot und Pixelmonster nachverfolgen. Nicht aus Screenshots oder geschätzten Prozentwerten ableiten.
4. Eine neue Animation als eigenständige DEV-Animation planen. Bestehende Effekte nicht unbemerkt verändern. Gemeinsame Helfer wiederverwenden, statt leicht abweichende zweite Geometrie-Systeme einzuführen.

### 2. Zwei getrennte visuelle Bereiche: Gehäuse und LCD

Das Konsolengehäuse und der Bildschirm sind **zwei eigenständige Ebenen mit eigener Geometrie**. Diese Trennung ist wichtig, damit die Effekte räumlich glaubwürdig wirken:

- **Gehäuse-Ebene:** äußere Schale, Rahmen/Bezel, Knöpfe und Bereiche außerhalb des Glases. Effekte wie Kratzer, Risse, Bissspuren, Krümel oder Lichtreflexe dürfen auf dieser Ebene liegen.
- **LCD-Ebene:** ausschließlich die tatsächliche innere Displayfläche inklusive ihrer abgerundeten Ecken. Display-Effekte müssen an der inneren LCD-Fläche geclippt werden und dürfen nicht versehentlich auf den Rahmen oder das Gehäuse malen.
- Effekte, die beide Bereiche verbinden (z. B. ein Monster, das aus dem Display durch das Gehäuse bricht), brauchen getrennte Layer und eine bewusst geplante Tiefen-/z-index-Reihenfolge. Der Übergang muss an der echten Innen- bzw. Außenkante sitzen.
- Nicht einen einzigen Clip für alles verwenden: Ein LCD-Clip würde Gehäuse-Effekte abschneiden; ein unbeschnittener Geräte-Layer würde Display-Effekte über den Rahmen hinauszeichnen.

### 3. Koordinaten und Scroll-Verhalten: keine schwebenden oder verrutschenden Layer

Die Position der Animation muss **innerhalb ihres Zielbereichs stabil** sein. Eine einmal beim Start aus `getBoundingClientRect()` gelesene Bildschirmposition darf nicht unbesehen für die gesamte Laufzeit verwendet werden.

- Zuerst festlegen, in welchem Koordinatensystem gezeichnet wird: lokale Geräte-Koordinaten, lokale LCD-Koordinaten oder Viewport-Koordinaten. Diese Systeme niemals ohne explizite Umrechnung mischen.
- Für LCD-Effekte ein lokales Koordinatensystem der inneren LCD-Fläche verwenden. Die Fläche und ihre Rundungen aus den echten DOM-Maßen bzw. den vorhandenen Geometrie-Helfern ableiten, nicht mit geratenen `left`-/`top`-Werten.
- Bei einem `position: fixed`-Overlay Viewport-Koordinaten verwenden und die aktuelle Position/Größe des Zielbereichs **in jedem Animationsframe** neu über `getBoundingClientRect()` messen. Bei einem Overlay im Geräte-DOM lokale Koordinaten verwenden und dessen Positionierung/Containing Block prüfen.
- **Scrollen bleibt während LCD- und Gehäuse-Animationen immer aktiv.** Niemals `overflow:hidden` auf `html`/`body` setzen, den `body` auf `position:fixed` stellen oder `window.scrollTo()` zum Festhalten/Wiederherstellen der Seite verwenden, nur damit ein Overlay am Display bleibt. Stattdessen das Overlay im Viewport führen und die aktuelle Zielgeometrie pro Frame neu messen; so scrollt die Seite normal und der Effekt bleibt relativ zum LCD verankert.
- `pointer-events:none` für rein dekorative Overlay-Canvas verwenden, damit Wischen/Scrollen und Bedienelemente darunter nicht blockiert werden.
- Resize, Orientierung, Zoom, wechselnde Displaygrößen, Tab-/Ansichtswechsel und Gerätewechsel berücksichtigen. Bei einer Änderung Geometrie neu bestimmen oder die Animation kontrolliert abbrechen.
- Keine Scroll- oder Layout-Abhängigkeit über eine feste Pixelposition relativ zum gesamten Dokument erzeugen. Das Overlay muss dem LCD bzw. Gehäuse folgen – nicht zufällig an einer Stelle der Seite kleben.

### 4. Pixelmon-bezogene Effekte müssen das echte Monster verfolgen

Wenn ein Effekt das Pixelmon berührt (Ruß im Gesicht, Hut, Laser-Augen, Treffer, Blitze, Partikel an Händen/Füßen usw.), dürfen Position und Größe **nicht fest im Bildschirm codiert** werden.

- Die tatsächlichen Monsterdaten und Zeichen-Geometrie der laufenden Engine verwenden. Vorhandene Beispiele sind u. a. `S.pet.x`, `speciesGeo(...)`, `g.eyeY`, `GROUND`, `W` und `H` – aber vor jeder Nutzung prüfen, welche Werte im aktuellen Renderpfad wirklich gelten.
- Die Koordinaten aus derselben Geometrie ableiten, mit der das Monster tatsächlich gezeichnet wird. Den Versatz/Scale zwischen Spielwelt, Monster-Canvas, LCD und Viewport ausdrücklich umrechnen.
- Monsterposition, Blickrichtung, Größe/Entwicklungsstufe, Spezies und Animation (z. B. Idle-Bob oder Bewegung) während **jedes Animationsframes** bzw. bei jeder relevanten Renderaktualisierung neu berücksichtigen. Eine einmalige Messung beim Start reicht nicht.
- Gesichtseffekte an echten Augen-/Kopf-/Mundkoordinaten ausrichten, nicht an einer pauschalen Bildschirmmitte. Prüfen, ob die Maske bei verschiedenen Spezies und Entwicklungsstufen passt.
- Das Monster nicht nur für einen visuellen Effekt dauerhaft verändern. Bevorzugt einen temporären Overlay-Layer verwenden. Falls eine Bewegung des Monsters Teil der Animation ist, ursprüngliche Werte sichern und anschließend zuverlässig zurücksetzen; keinen Spielstand versehentlich speichern.
- Bei Effekten, die das Monster verdecken oder verändern, Layer-Reihenfolge gegenüber Monster-Canvas, LCD und Glasreflexen gezielt festlegen.

### 5. Bildsprache: Pixelstil passend zu Pixel You

Alle neuen Animationen sollen sich möglichst nahtlos in den 90er-Pixel-Art-Stil der App einfügen:

- Pixelraster und klare, harte Kanten; Canvas bei Bedarf mit `image-rendering: pixelated` darstellen.
- Pixelgrößen, Konturen und Detailgrad an vorhandene Sprites und die Displayauflösung anpassen. Möglichst auf einem kleinen logischen Raster zeichnen und kontrolliert skalieren.
- Begrenzte, bewusst gewählte Farbpalette passend zu App, Monster und Gerätegehäuse; Schattierung in klaren Pixelstufen.
- Keine beliebigen hochauflösenden Stock-/Vektor- oder Emoji-Grafiken als Hauptmotiv. Keine weichen Verläufe oder Blur-Effekte, außer sie sind sparsam und bewusst als Licht-/Energieeffekt eingesetzt und stören den Pixelstil nicht.
- Effekte müssen auch bei der tatsächlichen kleinen LCD-Darstellung lesbar sein. Nicht nur in einer großen Browseransicht beurteilen.

### 6. Aufbau, Laufzeit und Sicherheit

- Jede Animation erhält einen eindeutigen Namen, eine eigene Datei `src/js/NN-dev-name.js` mit passender Ladereihenfolge und einen Eintrag in der DEV-Auswahl. Vorhandene Nummern und die tatsächliche Menüregistrierung prüfen.
- Vorhandene Exklusiv-/Busy-Sperre verwenden: keine zwei DEV-Animationen gleichzeitig starten lassen.
- Einen zentralen Start-, Frame-, Ende- und Abbruchpfad vorsehen. `requestAnimationFrame`, Timer, Listener, Canvas, DOM-Knoten und temporäre CSS-Klassen/-Stile bei Erfolg, Abbruch, Tabwechsel und Fehlern aufräumen. Keine Scroll-Locks einführen.
- Abbruch muss jederzeit möglich sein. Animation bei fehlendem Pixelmon, falscher Ansicht oder nicht vorhandenem LCD kontrolliert beenden und eine verständliche Meldung ausgeben.
- Keine dauerhaften Änderungen an `S`, Monsterdaten, Inventar, Quests oder gespeichertem Spielstand, sofern der Nutzer nicht ausdrücklich eine echte Spielmechanik verlangt. Rein visuelle DEV-Effekte bleiben temporär.
- Performance beachten: Partikelzahl begrenzen, keine unnötigen DOM-Elemente pro Frame erzeugen, Canvas-Flächen passend dimensionieren und bei `devicePixelRatio`/Resize sauber skalieren.
- Wenn möglich `prefers-reduced-motion` respektieren oder eine reduzierte/abbrechbare Darstellung vorsehen. Keine grellen Vollbildblitze unnötig lange stehen lassen.

### 7. Test- und Abnahme-Checkliste für jede Animation

Vor dem Liefern jeden Punkt prüfen und offene Punkte ehrlich benennen:

- [ ] Animation startet über die richtige DEV-Auswahl und kollidiert nicht mit anderen Effekten.
- [ ] Gehäuse und LCD sind getrennt; jeder Effekt liegt auf der richtigen Ebene und hat den richtigen Clip.
- [ ] LCD-Effekt bleibt innerhalb der inneren Glasfläche einschließlich abgerundeter Ecken.
- [ ] Beim Scrollen bleibt die Animation korrekt am Zielbereich verankert; keine verschobenen, schwebenden oder abgeschnittenen Ansichten.
- [ ] Bei Pixelmon-Bezug folgt der Effekt der echten Position und Geometrie – auch bei Bewegung, Idle-Bob und unterschiedlichen Monstergrößen.
- [ ] Ei- und Konsolen-/Geräteform, kleine und große Viewports sowie mobile und Desktop-Ansicht prüfen.
- [ ] Resize/Orientierungswechsel, Ansichtswechsel und Abbruch während jeder Phase testen.
- [ ] Nach Ende/Abbruch sind Canvas, Listener, Timer, Styles und Scrollposition wieder sauber; kein Effekt bleibt zurück.
- [ ] Spielstand und Monsterzustand sind unverändert, sofern nicht ausdrücklich anders vereinbart.
- [ ] Pixelstil ist auf der echten Displaygröße stimmig und gut erkennbar.
- [ ] `node scripts/build.js --check`, `npm run lint`, betroffene Tests und vor der Abgabe die volle Suite `npm run verify` (Pflicht, `docs/01-regeln.md`, Abschnitt 0). Nicht ausgeführte Tests ausdrücklich als offen angeben.

### 8. Nach jeder neuen Animation: Projekt vollständig und Dokumentation aktuell halten

1. Die Änderung im vollständigen Originalprojekt durchführen; niemals ein reduziertes ZIP nur mit der neuen Animation erzeugen.
2. Versionsnummer in `src/js/84-view-settings.js` nach den Projektregeln erhöhen, wenn es eine App-Code-Änderung ist.
3. Diesen README-Abschnitt um den konkreten Effekt/Dateinamen und einen kurzen Eintrag „Neu in vX.Y“ ergänzen. Auch `src/README.md`, `docs/02-architektur.md` und `docs/01-regeln.md` aktualisieren, wenn Dateikarte, Geometrie-Helfer, Architektur oder Arbeitsregeln betroffen sind.
4. `www/index.html` mit `node scripts/build.js` neu generieren. Es ist eine Build-Ausgabe und darf nicht manuell bearbeitet werden.
5. Das **gesamte** Projekt inklusive `www/index.html`, `src/`, `scripts/`, `tests/`, `assets/`, `native/`, Konfigurationsdateien und Dokumentation als ZIP liefern. Vor dem Link den ZIP-Inhalt kontrollieren und sicherstellen, dass `www/index.html` enthalten ist.
6. Dem Nutzer genau sagen, welche Prüfungen tatsächlich liefen und welche Browser-/Gerätetests noch von ihm durchgeführt werden müssen. Keine erfolgreiche Sichtprüfung behaupten, wenn sie nicht stattgefunden hat.

**Startsatz für die nächste Sitzung:** „Bitte lies zuerst die Arbeitsanleitung für neue DEV-Animationen in der README sowie docs/02-architektur.md und docs/01-regeln.md. Arbeite auf Basis des neuesten vollständigen Projekt-ZIPs weiter. Wir entwickeln die nächste Animation im Pixelstil und halten Gehäuse, LCD-Koordinaten und dynamische Pixelmon-Geometrie strikt getrennt.“

---

## Pixelmon-Verhalten: Animationen und Reaktionen bewusst getrennt verwalten

**Diese Trennung ist eine verbindliche Vorbereitung für die nächste Entwicklungsphase.** Wir wollen sowohl neue Bewegungsabläufe des Pixelmons als auch kurze, situationsabhängige Reaktionen erstellen. Beide können später im Review neu zugeordnet werden. Deshalb dürfen ihre Implementierung, ihre Auslöser und ihre Menü-/Testdarstellung nicht fest miteinander verdrahtet sein.

### 1. Die beiden Begriffe

| Typ | Bedeutung | Typischer Ablauf | Typischer Start |
|---|---|---|---|
| **Animation** | Ein bewusst gestalteter, meist längerer Bewegungsablauf oder eine kleine Szene des Pixelmons. | Mehrere aufeinander abgestimmte Posen/Phasen, z. B. hinlaufen, hinsetzen, schlafen und wieder aufstehen. | Manuell im DEV-Menü zum Anschauen/Testen; später eventuell über einen bewusst festgelegten Spielauslöser. |
| **Reaktion** | Eine kurze Antwort des Pixelmons auf einen Zustand, eine Eingabe oder ein Ereignis. | Ein kurzer Ausdruck oder Bewegungsimpuls, z. B. erschrecken, freuen, schmollen, gähnen oder neugierig den Kopf neigen. | Durch ein Ereignis/einen Zustand ausgelöst; zusätzlich immer einzeln im DEV-Test aufrufbar. |

**Merksatz:** Eine Animation ist eine geplante Szene bzw. Bewegungsfolge. Eine Reaktion ist eine kontextbezogene Antwort. Eine Reaktion kann später als eigenständige Animation gezeigt werden; eine Animation kann umgekehrt kurze Reaktionen enthalten. Das macht sie aber nicht automatisch zum selben Typ.

### 2. Inhalte und Auslöser voneinander entkoppeln

Die technische Umsetzung trennt drei Dinge:

1. **Darstellung/Bewegungsbausteine:** wiederverwendbare Posen und Aktionen des echten Pixelmons (z. B. gehen, hüpfen, landen, gähnen, blinzeln, Kopf neigen, Augen schließen, atmen). Diese Bausteine sollen nicht für jede Szene neu kopiert werden.
2. **Ablauf bzw. Reaktionslogik:** beschreibt, welche Bausteine in welcher Reihenfolge, Dauer und Kombination abgespielt werden. Eine Szene kann mehrere Bausteine und Reaktionen kombinieren.
3. **Katalog, Kategorie und Auslöser:** entscheidet, ob ein Inhalt als „Animation“ oder „Reaktion“ geführt wird, wo er im DEV-Menü erscheint und wodurch er später im normalen Spiel ausgelöst werden darf.

Die Zuordnung läuft über Metadaten/Registrierung, nicht durch Umschreiben oder Duplizieren der Bewegungslogik. Der DEV-Katalog ist seit v3.121 vorhanden. Seine Felder sind:

- `id`: dauerhafte eindeutige Kennung, unabhängig vom Anzeigenamen.
- `kind`: `animation` oder `reaction` – die bewusst änderbare Klassifizierung.
- `title` und `description`: Name und kurze Erklärung im DEV-Menü.
- `tags`: z. B. `movement`, `emotion`, `sleep`, `daily`, `surprise`, `social`.
- `runner`: stabiler Ausführungsweg (`display`, `scene` oder `pose`), unabhängig von der Kategorie.
- `handler`: Verweis auf den eigentlichen Ablauf/Bewegungsbaustein.
- `devTest`: legt fest, wie der Inhalt einzeln gestartet und getestet wird.
- `trigger`: optionale spätere Spielauslöser für Reaktionen bzw. reguläre Abläufe.

Seit v3.121 ist der erste Teil umgesetzt: ein zentraler DEV-Katalog mit stabilen IDs/veränderbarem `kind`, getrennte DEV-Animationen-/Reaktionen-Auswahl, manuelle Reaktionstests und ein temporärer Pose-Helfer für Alltagsszenen. **Noch nicht umgesetzt** ist die automatische Reaktions-Engine mit echten Spielauslösern. Vor deren Bau zuerst den bestehenden Renderpfad und Ereignis-/Input-Fluss untersuchen. Keine parallele zweite Monster-Engine und keine ungesicherten Änderungen am Spielzustand einführen.

### 3. Späteres Umklassifizieren muss einfach bleiben

Der Nutzer möchte Animationen und Reaktionen nach dem Anschauen eventuell neu sortieren oder vertauschen. Daher gilt:

- Die stabile ID, `runner` und die eigentliche Bewegungs-/Ablauflogik bleiben gleich, wenn nur die Kategorie wechselt.
- Eine Änderung von `kind` im Katalog soll genügen, damit ein Inhalt im DEV-Menü unter „Animationen“ statt „Reaktionen“ (oder umgekehrt) erscheint.
- Ein Inhalt darf nicht doppelt implementiert werden, nur weil er in einer anderen Kategorie gezeigt wird.
- DEV-Teststart und späterer Spielauslöser sind getrennte Wege. Das manuelle Testen darf nicht versehentlich eine reguläre Reaktion oder einen Spielstand-Effekt auslösen.
- Wenn ein Inhalt sowohl als Reaktion automatisch auftreten als auch manuell als vollständige Szene abgespielt werden soll, werden diese Nutzungen als getrennte Einträge/Modi auf dieselbe wiederverwendbare Sequenz abgebildet.
- Umklassifizieren darf keine gespeicherten Monsterdaten oder Nutzereinstellungen stillschweigend verändern. Falls später individuelle Zuordnungen gespeichert werden sollen, braucht das eine ausdrücklich geplante Migration und Tests.

### 4. DEV-Menü und Tests müssen die Typen getrennt ausweisen

Die DEV-Oberfläche hat zwei klar getrennte Bereiche:

- **DEV-ANIMATIONEN:** vollständige Szenen und längere Bewegungsfolgen, manuell startbar.
- **DEV-REAKTIONEN:** kurze Gesichtsausdrücke und situationsbezogene Reaktionen, einzeln und reproduzierbar auslösbar.

Ein gemeinsamer Such-/Filterbereich ist möglich, aber jeder Eintrag muss seinen Typ sichtbar anzeigen. Die Trennung gilt auch in der Dokumentation und in den Testberichten. Keine gemischte Sammelzeile „Animationen getestet“, wenn nur eine der beiden Gruppen geprüft wurde.

**Eigene Test-Checkliste für Animationen**
- [ ] Jede Animation ist einzeln im DEV-Animationsbereich startbar.
- [ ] Bewegungsphasen laufen in der richtigen Reihenfolge und mit plausiblen Übergängen.
- [ ] Start, Ende, Abbruch und erneuter Start funktionieren.
- [ ] Die Animation folgt der echten Monsterposition, Größe, Spezies und aktuellen Rendergeometrie.
- [ ] LCD-/Gehäuse-Ebenen, Scrollen, Pixelstil, Resize und mobile Darstellung sind geprüft.
- [ ] Es bleiben keine Timer, Listener, Canvas, temporären Posen oder Styles zurück.
- [ ] Kein unbeabsichtigter Spielstand- oder Bedürfniswert wird verändert.

**Eigene Test-Checkliste für Reaktionen**
- [ ] Jede Reaktion ist einzeln im DEV-Reaktionsbereich testbar – ohne auf den echten Auslöser warten zu müssen.
- [ ] Der vorgesehene Auslöser und die dazugehörigen Bedingungen sind dokumentiert.
- [ ] Die Reaktion tritt bei passendem Ereignis auf und bei unpassenden Bedingungen nicht.
- [ ] Häufigkeit, Cooldown und Priorität verhindern nerviges Dauer-Auslösen oder konkurrierende Reaktionen.
- [ ] Reaktion unterbricht keine wichtige Aktion und lässt sich sicher beenden bzw. durch wichtigere Zustände ersetzen.
- [ ] Die echte Monsterposition und -geometrie werden dynamisch verwendet; keine fest codierten Gesichts-/Körperpositionen.
- [ ] Keine ungewollte Änderung am Spielstand; falls eine Reaktion bewusst einen Spielwert beeinflusst, ist das separat spezifiziert und getestet.

**Gemeinsame Zuordnungs-/Regressionstests**
- [ ] Jeder Katalogeintrag hat eine eindeutige, stabile ID und genau einen aktuellen Typ.
- [ ] Einträge erscheinen in der richtigen DEV-Kategorie; keine fehlenden oder doppelten Einträge.
- [ ] Ein Test ändert die Klassifizierung eines Beispieldatensatzes von Animation zu Reaktion und zurück, ohne den Handler/Sequenz und Ausführungsweg (`runner`)code zu ändern.
- [ ] DEV-Manuellstart und automatische Auslösung bleiben getrennt.
- [ ] Gemeinsame Bewegungsbausteine funktionieren sowohl in Szenen als auch in Reaktionen.
- [ ] Konflikte/Prioritäten sind definiert, wenn eine Reaktion während einer laufenden Animation ausgelöst werden soll.

### 5. Inhaltliche Leitlinien für das Pixelmon

- Bewegungen sollen das vorhandene Pixelmon lebendig machen: z. B. laufen, hüpfen, landen, sich ducken, hinsetzen, hinlegen, aufstehen, strecken und tanzen.
- Reaktionen sollen Charakter zeigen: z. B. freuen, erschrecken, neugierig sein, schmollen, traurig sein, verlegen werden, gähnen oder stolz reagieren.
- Animationen und Reaktionen verwenden möglichst dieselbe passende Pixel-Art-Sprache wie der Rest der App: klares Pixelraster, begrenzte Palette, harte Kanten und auf echter LCD-Größe lesbare Formen.
- Wenn das Pixelmon selbst bewegt oder verformt wird, muss die Umsetzung mit der echten Monsterdarstellung abgestimmt sein. Keine frei schwebende Ersatzgrafik über dem Monster als vermeintliche Eigenbewegung ausgeben.
- Bestehende Idle-Bewegung, Blickrichtung, Ausdruck, Entwicklungsstufe und Spezies berücksichtigen. Bewegungen sollen nicht gegen den normalen Renderloop kämpfen.
- Die neuen Verhaltensabläufe zunächst im DEV-Modus vorbereiten und einzeln prüfen. Erst nach ausdrücklicher Entscheidung in den normalen Spielablauf integrieren.

### 6. Startanweisung für die nächste Sitzung

Wenn der Nutzer sagt, dass wir Pixelmon-Bewegungen, Reaktionen oder Alltagsszenen weiterentwickeln, zuerst diesen Abschnitt, die allgemeine Arbeitsanleitung für DEV-Animationen, `docs/02-architektur.md`, `docs/01-regeln.md` und `src/README.md` lesen. Dann im aktuellen Code den echten Monster-Renderpfad, Idle-/Bewegungslogik, Eingabeereignisse, DEV-Menü und Tests prüfen. Vor der Implementierung klären und dokumentieren, ob ein neuer Inhalt eine **Animation**, eine **Reaktion** oder ein gemeinsamer Bewegungsbaustein ist. Die Zuordnung muss später ohne Neuschreiben der Bewegungslogik änderbar bleiben.

---

## Animations-Prototypen – Vorbereitung für die spätere Integration

Die folgenden Effekte sind derzeit bewusst **Prototypen im versteckten Entwicklermenü**. Sie dienen dazu, Ideen, Bildsprache, Timing und das Zusammenspiel von Pixelmonster, LCD-Display und Konsolengehäuse auszuprobieren. Sie sind noch keine regulären Spielmechaniken und werden nicht automatisch im normalen Spielablauf gestartet. Eine spätere KI bzw. ein Entwickler soll sie anhand dieser Dokumentation gezielt in das eigentliche Spiel integrieren, überarbeiten oder verwerfen können.

### Wo sind die Animationen zu finden?

Entwicklermodus einschalten (7× auf das Logo tippen). Die Animationen sind weiterhin im Fenster **Entwickler → DEV-EFFEKTE** erreichbar. Zusätzlich gibt es direkt im **Pixel-Reiter** unter dem Gerät ein Dropdown **DEV-ANIMATIONEN**. Dort eine Animation auswählen und **Sofort starten** drücken: Dieser Direktstart überspringt den 5-Sekunden-Countdown. Im separaten Entwicklerfenster bleibt der bisherige Countdown samt Abbruch durch Antippen erhalten. Benötigt wird ein sichtbares, geschlüpftes Pixelmonster. Die Effekte verändern absichtlich **keinen gespeicherten Spielstand**. Sie zeichnen temporäre Overlays und räumen diese nach Ende bzw. Abbruch wieder auf.

| Effekt | Quelldatei | Idee und aktueller Prototyp-Umfang |
|---|---|---|
| **Monster knabbert das Gehäuse an** (seit v3.132 neu) | `src/js/99-dev-pixel-vfx.js` (`fx-bite`) | Das Pixelmonster läuft im Display zur jeweiligen Bissstelle. Die Bissspur beginnt an der inneren LCD-Kante und arbeitet sich nach außen durch die Gehäusewand. Zunächst entsteht eine dunkle Höhle, danach ein Gang/Riss und schließlich eine gezackte Öffnung am Außenrand. Kleine Krümel fliegen beim Durchbruch nach außen; das Gerät wackelt. Anschließend wachsen die Stellen rückwärts wieder zu. Die gezackte Kontur entsteht technisch aus drei versetzten, pixelig gerasterten Rundformen. Die Richtungsvektoren zeigen von der Display-Innenseite nach außen. **Bei der späteren Integration besonders prüfen:** Die Zahn-/Bisskontur muss optisch eindeutig so ausgerichtet sein, dass das Monster von innen nach außen nagt; die innere Kante muss sichtbar der Startpunkt sein. Form und Position müssen für Ei- und Konsolen-Gehäuse stimmen. |
| **Glasbruch** | `src/js/89-dev-glassbreak.js` | Das Monster schlägt gegen die Scheibe: mehrere Schläge erzeugen zunehmend Risse; der finale Schlag lässt pixelige Glassplitter auseinanderfliegen. Danach setzt sich die Scheibe wieder zusammen. Der Effekt liegt als Overlay über dem Display und greift nicht in Spieldaten ein. |
| **Aurora-Portal** | `src/js/89-dev-aurora.js` | Ein leuchtendes Portal mit Lichtwellen und Pixelsternen öffnet sich im Display. Die Datei stellt außerdem die gemeinsame Geometrie-Hilfe `devLcdInnerRect()` und den Clip `devLcdClip()` bereit. Sie berücksichtigen die innere Glasfläche und deren abgerundete Ecken. |
| **Pixelblüte** | `src/js/91-dev-garden.js` | Ein Samen fällt in die Spielwelt, landet, treibt einen Stängel und Blätter aus und öffnet eine Blüte. Pollenpixel schweben umher. Während des Aufblühens reagiert der Displayrahmen mit einem dezenten Lichtschein. |
| **Katzen-Zoomies** | `src/js/92-dev-zoomies.js` | Eine Pixelkatze rast in wilden Zickzack-Bewegungen durchs Display, springt hin und her und wirbelt Pixel/Staub auf. Die Bewegung ist als kurze, eigenständige Spaßanimation gedacht. |
| **Energieüberladung** | `src/js/94-dev-crazy-events.js` | Ein Energieball pulsiert in der Displaymitte, elektrische Zickzack-Blitze laufen nach außen und farbige Energiepixel kreisen darum. |
| **Hühner-Apokalypse** | `src/js/94-dev-crazy-events.js` | Eine Horde kleiner Pixelhühner rennt in mehreren Bahnen durchs Display; dazu erscheint eine kurze „POK POK POK!“-Einblendung. |
| **Schleim-Invasion** | `src/js/99-dev-pixel-xfx-slime.js` | Schleimsaum und Tropfen unter der Menüleiste, bunte Schleimlinge hüpfen herein, ein großer Schleim sitzt auf dem Kopf, Schleimpegel steigt vom Boden (Pixel-FX seit v3.154). |
| **Bildschirm-Flut** | `src/js/94-dev-crazy-events.js` | Eine animierte Wasserlinie steigt von unten auf; Blasen und kleine schwimmende Pixelwesen treiben im Wasser. |
| **Realitätsfehler** | `src/js/94-dev-crazy-events.js` | Kurze horizontale Glitch-Bänder, Farbverschiebungen und Pixelblöcke simulieren einen digitalen Fehler, ohne den echten Spielzustand zu verändern. |
| **Monster-Ausbruch** | `src/js/99-dev-pixel-xfx-monster.js` | Das echte Pixelmon kommt groß an die Scheibe, haucht sie an, klopft mit zwei Fäusten („KLOPF!“), brüllt „BUH!“ (Blitz, Spinnennetz-Risse), springt zurück; die Scheibe heilt, es lacht (Pixel-FX seit v3.156). |
| **Atomic Apocalypse** | `src/js/96-dev-atomic-apocalypse.js` | Eine grelle Pixel-Explosion löst eine Druckwelle aus; daraus wächst ein Atompilz. Anschließend füllt dichter, animierter Qualm die gesamte gerundete LCD-Fläche. Beim Abziehen des Rauchs wird das Pixelmonster kurz mit einer groben schwarzen Ruß-Pixelmaske im Gesichtsbereich gezeigt. Der Effekt ist rein visuell, läuft ausschließlich im Entwicklermodus und verändert weder Monsterbild noch Spielstand. |
| **Pixelmon Alltag (12 Szenen)** | `src/js/99-dev-pixel-scenes.js` (seit v3.122; vorher `97-dev-everyday.js`) | Zwölf kurze Alltagsszenen: Gute Nacht/ins Bett, Aufwachen, Frühstück, Zähneputzen, Kaffeepause, Duschen, Lesestunde, Fitness, Tanzpause, Regentag mit Schirm, Zocken und Kochen. Kleine Requisiten werden als temporäre Pixelgrafik um die echte, pro Frame neu ermittelte Pixelmon-Position gezeichnet. Die Szenen laufen einzeln, sind mit Escape abbrechbar, scrollen nicht sperrend mit dem LCD und verändern keine gespeicherten Monsterdaten. |

### Direktstart im Pixel-Reiter (neu)

- Im Entwicklermodus erscheint unter dem Konsolen-/Ei-Gerät ein kompaktes Dropdown **DEV-ANIMATIONEN**. Es listet die 16 bisherigen Display-Effekte sowie 12 neue Alltagsszenen (insgesamt 28 Einträge). Die Alltagsszenen sind im Dropdown mit „Alltag · …“ gruppiert: Gute Nacht, Aufwachen, Frühstück, Zähneputzen, Kaffeepause, Duschen, Lesestunde, Fitness, Tanzpause, Regentag, Zocken und Kochen.
- **Sofort starten** startet die gewählte Animation direkt. Es gibt hier bewusst keinen 5-Sekunden-Countdown. Die alten Startknöpfe im Fenster **Entwickler → DEV-EFFEKTE** behalten ihr bisheriges Verhalten mit Countdown.
- Die UI wird nur bei aktivem Entwicklermodus und vorhandenem, geschlüpftem Pixelmonster angezeigt. Die eigentlichen Animationen bleiben Dev-Prototypen; der Direktstart ist kein Produktionsauslöser.
- Technisch: `src/js/95-dev-pixel-menu.js` erzeugt die Auswahl und routet zu den bestehenden Startfunktionen. Diese haben dafür einen optionalen `immediate`-Parameter erhalten. Die Auswahl wird in `src/js/43-view-pet.js` gerendert und dort gebunden; Styling liegt in `src/css/50-v3-additions.css`.

### Gemeinsame technische Leitplanken für die spätere Integration

- **LCD ist die sichtbare Spielwelt:** Effekte dürfen nicht über die tatsächliche innere Glasfläche hinausmalen – weder auf den schwarzen Displayrand noch auf das Konsolengehäuse. Die abgerundeten Displayecken müssen berücksichtigt werden. Für neue Canvas-Effekte nach Möglichkeit `devLcdInnerRect()` und `devLcdClip()` aus `89-dev-aurora.js` wiederverwenden.
- **Scrollen und Layoutänderungen:** Partikel und Animationen müssen an der Displayfläche bleiben, wenn die Seite scrollt oder sich die Position des Geräts verändert. Nicht mit festen Bildschirmkoordinaten arbeiten, ohne die Bewegung der LCD-Fläche nachzuführen.
- **Bildschirm, Konsole und Spielwelt als ein Gerät behandeln:** Lichtreflexe oder Erschütterungen am Gehäuse sind erlaubt, aber nur gezielt und passend zum Effekt. Die eigentliche Animation bleibt innerhalb des Glases.
- **Keine Überschneidungen:** Die Dev-Effekte prüfen gegenseitig, ob bereits eine Animation oder ein Countdown läuft. Diese Exklusivität muss bei neuen Effekten erhalten bleiben; beim Abbruch müssen Canvas, Timer, CSS-Klassen und temporäre Styles zuverlässig entfernt/zurückgesetzt werden.
- **Spielstand unangetastet lassen:** Reine Show-Effekte dürfen keine Quest-, Monster-, Inventar- oder Statistikdaten verändern. Falls eine spätere echte Spielmechanik daraus werden soll, muss die Zustandsänderung separat und ausdrücklich entworfen werden.
- **Produktintegration ist noch offen:** Vor einer Übernahme in den normalen Spielablauf mit der anderen KI entscheiden: Auslöser (zufällig, Aktion, Tageszeit, Belohnung oder manuell), Häufigkeit/Cooldown, Dauer, Abbruchverhalten, Barrierefreiheit/Bewegungsreduktion, Sound-Lautstärke, Performance auf schwächeren Geräten und ob der Effekt für Ei- und Konsolenansicht gleichermaßen passt. Dev-Menü-Startfunktionen nicht einfach ungeprüft als Produktionsauslöser übernehmen.
- **Dateien und Lade-Reihenfolge:** Alle `src/js/*.js` werden alphabetisch in ein gemeinsames Skript gebaut. Die Effekte sind globale Funktionen und teilen sich den App-Kontext. Änderungen müssen zu `docs/02-architektur.md`, `src/README.md` und dem Build-System passen. `www/index.html` bleibt generierte Datei.

### Hinweise für die nächste KI / den nächsten Entwicklungsschritt

1. Zuerst `docs/01-regeln.md`, `docs/02-architektur.md` und diesen Abschnitt lesen. Danach die oben genannten Effektdateien sowie `src/js/87-dev-testprofile.js` (Menüeinträge und Start-Verkabelung) öffnen.
2. Nicht davon ausgehen, dass ein Dev-Prototyp bereits eine fertige Produktionsanimation ist. Erst den bestehenden Code und seine Aufräum-/Abbruchpfade nachvollziehen.
3. Die Biss-Animation auf einem echten Gerät und in beiden Geräteformen prüfen: Start wirklich an der LCD-Innenseite, sichtbare Nagerichtung nach außen, korrekte Kontur/Orientierung, keine falschen Überstände. Die aktuelle Kontur ist pixelig/gezackt und muss visuell beurteilt werden.
4. Alle Animationen mit verschiedenen Displaygrößen, Scrollpositionen und nach schnellem Abbruch testen. Besonders die gerundeten Ecken und die Grenzen zwischen Glas, Bezel und Gehäuse kontrollieren.
5. Die sieben neuen Chaos-Effekte liegen gemeinsam in `src/js/94-dev-crazy-events.js` und sind im Dev-Menü einzeln anwählbar. Sie verwenden einen temporären Canvas-Layer und die gerundete LCD-Clipfläche. Im klassischen Dev-Fenster läuft der Countdown; das neue Dropdown im Pixel-Reiter ruft dieselben Effekte ohne Countdown auf. Die Effekte laufen nacheinander, nicht gleichzeitig. Die Glitch-Animation verwendet bewusst wechselnde Pixelbänder; für reproduzierbare visuelle Tests kann später ein Seed statt `Math.random()` eingesetzt werden.
6. Nach Änderungen `node scripts/build.js --check`, `npm run lint` ausführen; betroffene Tests nach jeder Änderung, vor der Abgabe die volle Suite `npm run verify` – Pflicht (`docs/01-regeln.md`, Abschnitt 0) (mit installierten Abhängigkeiten). Fehlende Test-Abhängigkeiten dokumentieren; einen erfolgreichen Syntax-/Lint-Check nicht mit einem vollständigen Gerätetest verwechseln.

**Status dieser Vorbereitung:** Die Effekte sind im Entwicklermenü verdrahtet und als getrennte Quelldateien vorhanden. Die README hält Zweck, Dateien, Grenzen und offene Integrationsentscheidungen fest. Eine endgültige Einbindung in den regulären Spielablauf ist ausdrücklich noch Aufgabe eines späteren Entwicklungsschritts.

## Struktur
```
src/                    ← HIER wird entwickelt (siehe src/README.md)
  index.template.html     Seitengerüst
  css/                    Stylesheets (Dateien + Schriften-Einbindung)
  js/                     App-Logik in 55 Modulen (Daten, Zeichnen, Kern, Ansichten, Patches, Boot)
  fonts/                  Pixel-Schriften
scripts/build.js        ← baut aus src/ die eine Datei www/index.html
docs/02-architektur.md         ← Architektur-Überblick (Pflicht-Lektüre vor Änderungen)
docs/01-regeln.md   ← Arbeitsregeln für KI-Agenten und Entwickler
scripts/lint.js         ← Qualitäts-Check (doppelte Funktionen, leere catch, neue Wrapper) gegen lint-baseline.json
tests/                  ← automatische Tests (node --test), starten die App in jsdom; tests/fixtures = alter Spielstand
www/index.html          ← GENERIERT (nicht von Hand ändern)
www/privacypolicy.html  Datenschutz-Seite für Health Connect (Schrittzähler)
native/                 Android-Teile: MainActivity, Widget (Java/XML), Benachrichtigungs-Icons, Manifest-Patch
assets/                 icon-only.png, icon-foreground.png, icon-background.png, splash.png, splash-dark.png
keystore/debug.keystore fester Schlüssel, damit Updates ohne Deinstallieren gehen
.github/workflows/      build-apk.yml – baut erst die Web-App, dann die APK
package.json, capacitor.config.json, .gitignore, README.md
```

## APK holen
Reiter **Actions** → letzter Lauf „APK bauen“ → unten **PixelYou-APK**.

## Update / Weiterentwickeln
1. Geänderte Dateien in `src/` (z. B. `src/js/46-pet-extras-deco.js`) ins Repo hochladen/ersetzen.
2. GitHub führt automatisch `node scripts/build.js` aus und baut die APK – `www/index.html` muss nicht mitgeliefert werden.
3. Lokal testen: `node scripts/build.js`, dann `www/index.html` im Browser öffnen. Nur Syntax prüfen: `node scripts/build.js --check`. Alles prüfen (Syntax, Qualität, Tests): `npm install` und danach `npm run verify` – **die Tests nur nach Rückfrage beim Nutzer**.

Die Versionsnummer steht weiterhin im Text „Pixel You · Version x.y“ (aktuell in `src/js/84-view-settings.js`), der Workflow liest sie beim Bauen aus.

## Dokumentationsvorbereitung – Pixelmon-Animationen und -Reaktionen getrennt verwalten
- README-Arbeitsanleitung ergänzt: klare Definition von **Animation** (geplante Bewegungsfolge/Szene) und **Reaktion** (kurze kontextbezogene Antwort).
- Vorgaben für stabile IDs, getrennte Katalog-/Auslöser-/Ablauflogik und spätere Umklassifizierung ohne Duplizieren oder Umschreiben des Bewegungs-Codes ergänzt.
- Separate DEV-Menü- und Test-Checklisten für Animationen, Reaktionen sowie gemeinsame Zuordnungs-/Regressionstests aufgenommen.
- **Teilweise umgesetzt in v3.121:** DEV-Katalog, getrennte Testbereiche, manuelle Reaktionstests und temporäre Pixelmon-Pose-Steuerung sind vorhanden. Automatische Reaktionsauslöser im normalen Spielablauf bleiben ausdrücklich aus.

## Neu in v3.120 – Kategorie „Pixelmon Alltag“ (12 neue Szenen)
- Neue Datei `src/js/97-dev-everyday.js` (seit v3.122 ersetzt durch `99-dev-pixel-scenes.js`) mit zwölf einzeln startbaren Alltagsszenen: Gute Nacht, Aufwachen, Frühstück, Zähneputzen, Kaffeepause, Duschen, Lesestunde, Fitness, Tanzpause, Regentag, Zocken und Kochen.
- Im DEV-Dropdown sind die Szenen als „Alltag · …“ gekennzeichnet. Jede Szene dauert rund neun Sekunden und zeigt kleine, eigens gezeichnete Pixel-Requisiten.
- Requisiten folgen der echten Pixelmon-Position (`S.pet.x`, `speciesGeo`, `GROUND`) und werden in jedem Animationsframe neu innerhalb der aktuellen LCD-Geometrie ausgerichtet. Gehäuse und LCD bleiben getrennte Ebenen.
- Scrollen bleibt jederzeit aktiv; das Overlay verwendet `position:fixed`, `pointer-events:none` und die aktuelle LCD-Viewport-Geometrie. Escape bricht eine Szene ab; bei Ende, Abbruch oder Ansichtswechsel werden RAF, Tastatur-Listener und Canvas entfernt.
- Alle Szenen sind rein visuelle DEV-Prototypen. Es werden keine Bedürfnisse, Inventarwerte oder gespeicherten Monsterdaten verändert. Die vorhandene gegenseitige Animationssperre wurde erweitert.
- Pixelgrafik mit begrenzter Palette und harten Kanten; keine externen Bildassets.

## Neu in v3.119 – Atomic Apocalypse: Scrollen bleibt während der Animation aktiv
- **Scroll-Lock vollständig entfernt:** Die Animation verändert weder `html`- noch `body`-Overflow/Position und springt nach dem Ende nicht mehr auf eine gespeicherte Scrollposition zurück.
- **LCD bleibt trotzdem das Ankerziel:** Das Overlay ist viewport-fest und `devLcdInnerRect()`/`devLcdClip()` lesen die aktuelle LCD-Position pro Animationsframe erneut aus `getBoundingClientRect()`. Beim Scrollen bewegt sich der Effekt dadurch mit dem LCD, während die Seite normal bedienbar bleibt.
- **Allgemeines Learning für alle künftigen Animationen:** Scrollen niemals sperren, nur um ein Overlay auszurichten. Zielgeometrie pro Frame neu messen und dekorative Overlays mit `pointer-events:none` so gestalten, dass sie keine Touch-/Scroll-Gesten abfangen.

## Neu in v3.118 – Atomic Apocalypse: Rußmaske folgt dem Pixelmonster
- **Gesichtsposition aus echter Spielgeometrie:** Die Rußmaske wird nicht mehr an einer festen Prozentposition im LCD gezeichnet. Sie verwendet `S.pet.x`, `speciesGeo(...)`, `g.eyeY`, `GROUND`, `W` und `H` und projiziert diese LCD-Koordinaten auf die sichtbare Displayfläche.
- **Ruß sitzt auf dem Gesicht:** Eine kompakte, pixelige Rußfläche bedeckt Augen- und Mundbereich des tatsächlich gerenderten Pixelmonsters; zusätzliche Spritzer sitzen an den Wangen. Der Effekt bleibt rein visuell und verändert weder Monsterdaten noch Spielgrafik dauerhaft.
- **Bewegung berücksichtigt:** Die Position wird pro Animationsframe neu ausgelesen; der normale Idle-Bob wird mit berücksichtigt, damit die Maske nicht losgelöst neben oder über dem Monster schwebt.

## Neu in v3.117 – Atomic Apocalypse: Sichtbarkeit und Scroll-Fix
- **Animationsdarstellung verbessert:** Atompilz mit klarer konturierter Wolkenform und dichterem Qualm; die Rauchphase ist stärker und füllt die LCD-Fläche sichtbarer.
- **Historischer Zwischenstand (in v3.119 korrigiert):** Zunächst wurde Scrollen gesperrt, um das feste Canvas am LCD zu halten. Das war ein Bedienbarkeitsfehler; v3.119 entfernt diese Sperre und richtet das Overlay stattdessen pro Frame anhand der aktuellen LCD-Viewport-Geometrie aus.

## Neu in v3.116 – Atomic Apocalypse
- **Neue DEV-Animation „Atomic Apocalypse“** (`src/js/96-dev-atomic-apocalypse.js`): heller Explosionsblitz und Druckwelle, wachsender Atompilz, Qualm über der gesamten LCD-Innenfläche und zum Schluss ein kurzer Ruß-Effekt auf dem Pixelmonster-Gesicht. Alle Phasen werden als temporäres Canvas-Overlay innerhalb des gerundeten LCD-Clips gezeichnet; das Monsterbild und der gespeicherte Spielstand bleiben unverändert.
- Im Dropdown **DEV-ANIMATIONEN** ergänzt; die gegenseitige Sperre verhindert, dass eine andere Dev-Animation gleichzeitig startet.

## Neu in v3.115 – Sofortstart im Pixel-Reiter stabilisiert

- Der Direktstart der Dev-Animationen im Pixel-Reiter überspringt jetzt das Schließen eines nicht benötigten Modals und den unnötigen Ansichtswechsel.
- Die bisherigen Startwege im Entwickler-Einstellungsfenster behalten ihr bisheriges Verhalten inklusive Countdown.
- Ziel: Animationen, die über „Sofort starten“ ausgelöst werden, sollen nicht durch einen zusätzlichen UI-/Modal-Lifecycle unterbrochen werden.

## Neu in v3.114 – Dev-Effekt: Monster zerschlägt das Bildschirmglas
- Nur im Entwicklermodus (Dev-Menü → DEV-EFFEKTE, startet nach 5 Sekunden): 3 Schläge mit wachsenden Rissen, beim 4. springt das Glas in Splitter, die herausfallen; danach ist das Glas wieder ganz. Overlay-Canvas (grob gepixelt) über dem Display, nichts im Spielstand. Neue Datei `js/89-dev-glassbreak.js`. Nicht automatisch getestet.

## Neu in v3.113 – Dev-Effekt: Monster nagt sich von INNEN aus dem Gerät
- Die Bisse kommen jetzt von innen (Gerät = Gefängnis): Das Monster läuft im Display zur Seite des Bisses. In der Gehäusewand entsteht erst eine dunkle Höhle (Pixel-Overlay im Gerät, Rand oben links dunkel, unten rechts hell), dann ein Riss, dann bricht sie am Außenrand durch (Kerbe per CSS-Maske, Krümel fliegen nach außen). 6 Bisse an den Seiten und oben, danach wächst alles wieder zu.
- Die Form von Ei und Konsole wird aus den CSS-Eckenradien nachgerechnet (`devBiteInside`), damit die Durchbrüche genau auf dem Rand sitzen.
- Nicht automatisch getestet – bitte auf dem Handy ansehen.

## Neu in v3.112 – Quest abhaken: flüssiger und kürzer
- Haken-Knopf: weicher Pop (0,28 s, glatte Kurve) statt 4-stufigem Ruckeln (0,45 s). Karte färbt sich in 0,3 s grün statt 0,65 s.
- Die Quest bleibt nach dem Antippen nur noch 320 ms sichtbar (vorher 650 ms), bevor sie gebucht wird und die Liste neu aufgebaut wird.
- Monster-Hüpfer im Display: 1,18 s statt 1,6 s (drei saubere Hopser, Landung am Boden). Trophäen-Pop im Quest-Kopf 0,55 s statt 0,9 s.
- Nicht automatisch getestet – bitte auf dem Handy ansehen. Falls es noch ruckelt: Hauptverdächtiger ist das komplette Neuzeichnen der Liste (`renderView`) direkt nach dem Abhaken.

## Neu in v3.111 – Dev-Effekt: Pixelmonster frisst sich aus dem Gerät
- **Nur im Entwicklermodus**: Dev-Menü → „DEV-EFFEKTE“ → „Monster frisst sich aus dem Gerät“. Das Menü schließt sich, nach 5 Sekunden (Zähler, Antippen = Abbrechen) beißt das Monster 6× ins Gehäuse von Ei oder Konsole: Pixel-Kerben, Krümel, Wackeln, Mampf-Ton und Mampf-Animation im Display. Danach wächst das Gehäuse Biss für Biss wieder zu.
- Technik: Bisse sind eine CSS-Maske (`mask-image`) aus einem Canvas, Krümel ein Overlay-Canvas. Nichts davon landet im Spielstand. Neue Datei `js/88-dev-biteout.js`.
- Nicht automatisch getestet (kein jsdom in der Umgebung) – bitte auf dem Handy ansehen.

## Neu in v3.110 – Tagebuch-Foto: übersichtliche Pose-Kacheln und Pixel-Stil zur Auswahl
- **Foto-Dialog**: Pose und Position sind jetzt gleichfarbige Kacheln (Symbol + Name) in einem Raster statt einer weißen Reihe.
- **Pixel-Stil** fürs Tagebuch-Foto: Original, Pixel, Grob, Game Boy, Bunt 90er. Gilt für „Foto mit Pixelmonster“ und „Normales Foto“; die Wahl wird gemerkt (`S.settings.photoFx`). Neue Datei `js/55-photo-pixelfx.js`, `css/63-photo-picker.css`.
- Album-Selfies (Pixel-Gerät) bleiben wie sie waren.

## Neu in v3.109 – Fotos mit höherer Auflösung
- **Tagebuch-Selfie mit Monster**: wird jetzt in 640×640 statt 320×320 gespeichert (JPEG-Qualität 0,88 statt 0,72). Die Kamera nahm schon in 640 px auf, gespeichert wurde bisher nur die Hälfte. Das Monster wird dabei als Pixelbild hochskaliert und bleibt gestochen scharf.
- **Foto ohne Filter** (Tagebuch): längste Kante 1920 px statt 1280 px, Qualität 0,86 statt 0,82.
- Gilt nur im IndexedDB-Modus (`hiResPhotos()` in `36`). Ohne IndexedDB bleibt es bei den kleinen Größen, sonst wäre der ~5-MB-Speicher schnell voll.
- Unverändert: Pixel-Fotos aus dem Display und die Album-Selfies (160×128, bewusst Pixelkunst).
- Hinweis: Fotos ohne Filter haben keine Obergrenze (das Album hält höchstens 40). Mit größeren Bildern wächst das schneller – im Blick behalten, vor allem bei der Backup-Datei.

## Neu in v3.108 – Speicher & Sicherung: Kopie auch für Fotos/Verlauf, neue Anzeige
- **Sicherheitskopie für Ereignisse und Fotos** (`36`): Im IndexedDB-Modus legt die App höchstens alle 30 Minuten (und nur nach Änderungen) eine Kopie unter `KEY_ev_prev` / `KEY_ph_prev` ab, Zeitpunkt in `KEY_xprevat`. Die Kopie entsteht aus dem schon geschriebenen Stand, nie aus halb Geschriebenem.
- **Wiederherstellung beim Start**: Fehlt `_ev` oder `_ph` in IndexedDB (z. B. weil das System aufgeräumt hat), lädt die App die Kopie und zeigt einen Hinweis; die Hauptdaten werden beim nächsten Speichern neu geschrieben.
- **„Alles zurücksetzen“ und Testprofil-Kopie** löschen auch diese Kopien, damit keine alten Fotos heimlich liegen bleiben.
- **Neue Anzeige „Speicher & Sicherung“** (Einstellungen → Backup, `storagePanelHTML`/`storageInfoHTML` in `54`): ein Satz („Alles sicher abgelegt“ oder „Bitte kurz prüfen“) plus Gründe: Speicherort, Anzahl Ereignisse/Fotos und belegter Platz, letzte automatische Kopie, letzte Backup-Datei (Handy-App: Warnung ab 10 Tagen), ob das System den Speicher von selbst löschen darf.
- Tests: `tests/idb.test.js` um Wiederherstellung aus der Kopie und die Anzeige erweitert.

## Neu in v3.107 – Speicher: Fotos und Ereignisse in IndexedDB (kein 5-MB-Limit mehr)
- Ereignisse (bis 40.000) und Fotos liegen nicht mehr in `localStorage` (~5 MB), sondern in IndexedDB. Der Kern des Spielstands (`pixelyou_v1`) und die Sicherheitskopie bleiben in `localStorage`, weil `load()` synchron startet.
- **Einmalige, abgesicherte Migration** (neue Datei `src/js/36-idb-store.js`): ca. 2,5 s nach dem Start wird in IndexedDB geschrieben, zurückgelesen und verglichen. Erst wenn alles übereinstimmt, wird der Marker `pixelyou_v1_idb` gesetzt und die alte Kopie in `localStorage` gelöscht. Klappt etwas nicht, bleibt alles wie es ist und es wird beim nächsten Start erneut versucht.
- **Rückfall**: Gibt es kein IndexedDB, läuft alles wie bisher in `localStorage`. Ist IndexedDB markiert, lässt sich aber nicht lesen, schreibt die App Ereignisse/Fotos in dieser Sitzung gar nicht (Modus `hold`), damit kein guter Stand mit einem leeren überschrieben wird.
- Start: Liegt der Spielstand schon in IndexedDB, startet die App erst nach dem (asynchronen) Laden (`startApp` in `90`, `APP_READY`). Sonst startet sie weiter sofort und synchron.
- Testprofil-Wechsel, „Alles zurücksetzen“ und Backup einspielen kennen beide Speicherorte. Beim Profilwechsel wird nicht gespeichert, solange Schlüssel und Stand nicht zusammenpassen (`SAVE_LOCK`).
- Die App bittet das System zusätzlich, den Speicher dauerhaft zu behalten (`navigator.storage.persist`).
- Neu: `tests/idb.test.js` (mit `tests/helpers/fake-idb.js`). Außerdem wurde der Umbau einmalig in echtem Chromium geprüft (Migration, 30 MB Fotos, Neustart, Backup, Zurücksetzen, ohne IndexedDB, `hold`, Testprofil) – das Skript gehört nicht ins Repo, weil es eine zusätzliche Abhängigkeit bräuchte.

## Neu in v3.106 – Quest-Auswahl: eigene Quest erstellen
- Im Dialog „Quests auswählen“ (leere Quest-Liste und Start-Einrichtung) gibt es jetzt unten den Button „＋ Eigene Quest erstellen“, nicht nur die Vorlagen. Schon angehakte Vorlagen werden dabei übernommen, danach öffnet das normale „Neue Quest“-Fenster.
- Start-Einrichtung: Nach dem Speichern **oder** Abbrechen der eigenen Quest geht es wie gewohnt mit der Gegner-Auswahl weiter (`habitModal` hat dafür einen optionalen dritten Parameter `onDone`, der beim Schließen des Fensters aufgerufen wird).
- Neu: `tests/starterquests.test.js` (9 Tests): Button vorhanden, Vorlagen bleiben erhalten, speichern, abbrechen, leerer Name, Onboarding-Ablauf (Gegner genau einmal), bisherige Buttons unverändert.

## Neu in v3.105 – Aufräumen: die letzten 12 doppelten Funktionen entfernt (Verhalten unverändert)
- `catColRow`, `deleteCustomCat`, `drawAway`, `drawPet`, `favModal`, `friendsModal`, `projList`, `projModal`, `registerCustomCats`, `resetTransientUI`, `sosDone` und `sosStart` standen je zweimal im Code; nur die letzte Definition war lebendig. Die toten Fassungen (in `21`, `40`, `42`, `45`, `46`, `64` und `70`) sind gelöscht, es wurde nichts umgeschrieben (72 Zeilen weg, 0 neu). Geprüft: Jede der 12 lebenden Fassungen ist Zeichen für Zeichen identisch mit vorher.
- Die toten Fassungen waren nicht alle eine Teilmenge der lebenden, sondern teils ein älteres Design, das bewusst abgelöst wurde: `deleteCustomCat` (alt: Löschen bei benutzten Kategorien verboten, jetzt: Quests werden verschoben), `projModal` („Auflösen“ ist jetzt „Abschließen“ bzw. „Löschen“ in `projDetail`), `sosStart` (der 3-Minuten-Atemkreis steckt unverändert in `sosBreath`), `favModal` (Löschen steckt in `favDetail`), `resetTransientUI` (`discoStop` statt Inline-Code). Nichts davon ging verloren.
- Neu: `tests/customcats.test.js` (12 Tests) für die zwei Funktionen, die den Spielstand anfassen: `registerCustomCats` (eigene, archivierte und versteckte Kategorien, mehrfacher Aufruf, alter Spielstand) und `deleteCustomCat` (Grundkategorien geschützt, Archiv und `hiddenCats`, Quests und Gegner wandern ins gewählte Ziel, kein Doppel-Eintrag beim zweiten Löschen, übersteht Speichern und Neustart). Gegengeprüft: absichtliche Fehler in der Logik lassen die Tests rot werden.
- Zwei Tests in `tests/upgrades.test.js` waren schon vorher rot und sind repariert (nur der Test, nicht die App): Der Zeichen-Test übergab `{}` statt eines Canvas-Kontexts und stürzte je nach Animationsframe an `ctx.fillRect` ab (jetzt ein Kontext, der Aufrufe schluckt). Dahinter stand ein zweiter Fehler: Arrays aus dem jsdom-Fenster haben einen anderen Prototyp, `assert/strict` wertete sie deshalb als „ungleich“ (jetzt vor dem Vergleich mit `[...x]` kopiert).
- Lint-Baseline: doppelte Funktionen 12 → 0. Neue Dubletten schlagen ab jetzt sofort an.

## Neu in v3.104 – Aufräumen: `afterChange` nur noch einmal (Verhalten unverändert)
- `afterChange` stand zweimal im Code; nur die spätere (aus `70`, mit „Perfekter Tag“-Check) war lebendig. Die tote Fassung in `41-game-logic.js` ist entfernt.
- Neu: `tests/afterchange.test.js` (12 Tests): Reihenfolge der Schritte (Achievements, Speichern, Kopfzeile, Ansicht, Erinnerungen), Fehler im Perfekter-Tag-Check bricht nichts ab, Perfekter-Tag-Bonus (ab 3 geplanten Quests, XP-Deckel 40, nur einmal pro Tag, archivierte/einmalige zählen nicht), exakte Rücknahme inkl. Monster-Wechsel, kein Farming.
- Lint-Baseline: doppelte Funktionen 13 → 12.

## Neu in v3.103 – Aufräumen: `resistFoe` nur noch einmal (Verhalten unverändert)
- `resistFoe` stand dreimal im Code; nur die letzte (aus `70`, mit Combo, Letzter-Schlag-Bonus und Rückgängig inkl. Vortags-Stand) war lebendig. Die beiden toten Fassungen (`41-game-logic.js` und der frühere Beleg-Stand in `70`) sind entfernt.
- Neu: `tests/foe.test.js` (13 Tests): Schaden/XP/Bindung, Combo (+20 % je Tag, Deckel ×2), Combo-Abbruch bei Lücke, Letzter-Schlag-Bonus bei ≤ 25 % HP, exaktes Rückgängig inkl. Vortags-Stand, alter Spielstand ohne Beleg, Monster-Wechsel, Sieg ohne Beleg, kein Farming.
- Lint-Baseline: doppelte Funktionen 14 → 13.

## Neu in v3.102 – Aufräumen: `markMini` nur noch einmal (Verhalten unverändert)
- `markMini` stand zweimal im Code; nur die spätere (aus `70`, mit Beleg `S.miniRew`) war lebendig. Die tote Fassung in `41-game-logic.js` ist entfernt.
- Neu: `tests/mini.test.js` (11 Tests): Belohnung, exaktes Rückgängig nach Beleg, alter Spielstand ohne Beleg, Monster-Wechsel, Münzen nie unter 0, kein Münz-/XP-Farming. Festgehalten ist auch eine bekannte Eigenheit: Das Zurücknehmen zieht den Spaß-Bonus (+5) nicht wieder ab.
- Lint-Baseline: doppelte Funktionen 15 → 14.

## Neu in v3.101 – Aufräumen: `grantHabit` und `ungrantHabit` nur noch einmal (Verhalten unverändert)
- Beide Funktionen standen zweimal im Code; nur die spätere (aus `70`, mit Belegen und exaktem Rückgängig) war lebendig. Die tote Fassung in `41-game-logic.js` ist entfernt.
- Neu: `tests/habits.test.js` (21 Tests) sichert `streakOf`, `grantHabit` und `ungrantHabit` ab: Serien-Regeln, Belohnung nach Rang, Serien-/Mut-Bonus, Serien-Truhen, Gegner-Schaden, exaktes Rückgängig, Wieder-Abhaken ohne neue Extras.
- Lint-Baseline: doppelte Funktionen 17 → 15.

## Neu in v3.100 – Aufräumen: vier doppelte Spielregel-Funktionen aufgelöst (Verhalten unverändert)
- `addCoins`, `gainXP`, `evolve` und `needs` waren je zweimal definiert; nur die spätere (aus `70` bzw. `73`) war lebendig, die frühere toter Code. Die lebende Fassung steht jetzt dort, wo sie fachlich hingehört (`src/js/33-simulation-xp.js`, `src/js/34-lcd.js`), die Dubletten sind gelöscht. Mit umgezogen: `petLive`, `takeCoins`, `xpAdjust`, `xpMult`, `devolve`. Die Funktionstexte sind im laufenden Bundle vorher/nachher identisch.
- Neu: `tests/rules.test.js` (19 Tests) hält das Verhalten fest: Münzmagnet +5 %, XP-Multiplikator (Disziplin ≥ 75, Kristall, Ausrüstung bis +30 %, Boost ×2), Entwicklung bei XP-Schwellen (auch mehrere Stufen auf einmal), Rückentwicklung nie unter Stufe 1, Glanz-Würfel (35 % ab Stufe 3) mit gemerktem Ergebnis, Tages-Topf 30 XP, Bindungsstufen, Bedürfnis-Grenzwerte und Sperren (Fokus, Pause, unterwegs …).
- Lint-Baseline: doppelte Funktionen 21 → 17.

## Neu in v3.99 – Aufräumen: `onLcdDown` ohne Wrapper (Verhalten unverändert)
- Die drei Wrapper um `onLcdDown` (Tanz beenden, Spielzeug antippen, Fokus-Sperre) sind in die eine Funktion `onLcdDown()` in `src/js/34-lcd.js` zurückgefaltet. Die Reihenfolge der Prüfungen ist wie vorher: erst Tanz (`danceTapStop`), dann Spielzeug (`toyTapHit`, beide in `74`), dann Fokus-Sperre, dann das normale Antippen.
- Lint-Baseline: Wrapper 32 → 29.
- Neu: `tests/schedule.test.js` (16 Tests) sichert `schedRule()` & Co. ab: Wochengrenzen (Mo–So, Monats-/Jahreswechsel), „X× pro Woche“, „alle X Tage“ (2–60), monatlich am 31., jährlich am 29.2., Überspringen, Verschieben, Tagesstart. Die Uhr wird dafür eingefroren. Einzeln: `node --test tests/schedule.test.js`.

## Neu in v3.98 – Aufräumen: `renderView` ohne Wrapper (Verhalten unverändert)
- Die drei Funktions-Wrapper um `renderView` (Scroll-Positionen der Chips/Reiter, Fokus-Sperre, Disco-/Banner-/Spielzeug-Knopf) sind in die eine Funktion `renderView()` in `src/js/42-render-shell.js` zurückgefaltet. Reihenfolge der Schritte wie vorher. Das ungenutzte `window._lastRV` entfällt.
- Lint-Baseline: Wrapper 35 → 32.

## Neu in v3.97 – Menüleiste im Monster-Display bündig
- Die Auswahl-Markierung der Icon-Leiste (A-Taste) ist jetzt pro Icon 10 px breit statt 9 px. Dadurch sitzt sie beim ersten Icon genauso bündig am linken Rand wie beim letzten am rechten (vorher blieb links 1 px Lücke).

## Neu in v3.96 – Upgrades im Zimmer übersichtlicher, Funktion überall sichtbar
- Der Abschnitt **Upgrades** im Zimmer-Reiter ist neu aufgebaut: pro Upgrade eine Zeile mit Bild, Name und **Beschreibung der Funktion**, daneben ein Schalter „sichtbar/versteckt“ (und ↺ Platz, wenn du es verschoben hast).
- Tippe auf eine Zeile, um das Upgrade im Vorschaubild zu markieren und zu verschieben – umgekehrt wird die Zeile markiert, wenn du das Bild im Vorschaubild anfasst.
- Upgrades ohne Zimmer-Bild (Gartenschlauch, Schaufel, Klo-Training …) stehen jetzt unter „Wirken ohne Zimmer-Bild“ mit ihrer Funktion.
- Beim Drüberfahren mit der Maus zeigen Hintergründe, Deko, Accessoires und Upgrades ihre Beschreibung als Tooltip (`itemTip()`).

## Neu in v3.95 – Aussehen-Fenster mit Reitern „Monster“ und „Zimmer“
- **Aussehen & Outfit** ist jetzt in zwei Reiter geteilt: **Monster** (Name, Körperfarbe, Augen, Muster, Accessoires) und **Zimmer** (Hintergrund, Deko, Upgrades im Zimmer). Vorschau und Speicherleiste bleiben oben und gelten für beide Reiter.
- Neue Kachel **Zimmer** im „Mehr“-Reiter öffnet das Fenster direkt im Reiter „Zimmer“ (`lookModal('room')`). Auch „Platzieren“ bei Deko und Foto-Hintergründe landen dort.
- Die Upgrade-Karten sind besser lesbar: zwei Spalten, Name und Status in einer Systemschrift neben dem Bild statt gequetscht in vier Spalten.

## Neu in v3.94 – Upgrade-Bilder einzeln verschieben & ausblenden
- Neuer Abschnitt **Aussehen & Outfit → „Upgrades im Zimmer“**: Jedes Upgrade-Bild (Klee, Kristall, Napf, Nachtlicht, Sessel, Futterautomat, Erste-Hilfe-Kasten) lässt sich einzeln ausblenden. Im Vorschaubild antippen & ziehen verschiebt es – genau wie Deko. Der Putzroboter fährt selbst durchs Zimmer und ist nur ein-/ausblendbar.
- Der Gesamt-Schalter aus v3.93 bleibt. „Positionen zurücksetzen“ stellt die Standardplätze wieder her. Die Wirkung der Upgrades ändert sich nie, nur das Bild (`S.upgPos`, `S.upgHide`; werden sofort gespeichert).

## Neu in v3.93 – Upgrades im Zimmer ein-/ausblenden
- Neuer Schalter unter **Einstellungen → Gerät & Display → „Upgrades im Zimmer anzeigen“**. Aus = Klee, Kristall, Napf, Nachtlicht, Sessel, Futterautomat, Erste-Hilfe-Kasten und Putzroboter verschwinden aus dem Pixel-Bild; ihre Wirkung bleibt immer aktiv.
- Fix: Der (bisher versteckte) Schalter wurde von der Hälfte der Bilder ignoriert. Das Zeichnen steckt jetzt in einer einzigen Funktion `drawUpgrades` (zwei Patch-Wrapper entfernt).

## Neu in v3.92 – Erziehen neu: Benimm-Momente & Trick-Schule mit Codes
- **Benimm-Momente:** Jeden Tag 3 Alltagssituationen (18 verschiedene, z. B. „bettelt am Tisch“, „hat Angst vorm Gewitter“). Du wählst die Reaktion – Loben, Ermahnen, Ablenken, Ignorieren oder Trösten – und bekommst eine kurze Erklärung. Richtig: Disziplin +8, Bindung, XP; alle 3 richtig: +10 Münzen.
- **Trick-Schule ohne Würfelglück:** Jeder Trick hat einen Kommando-Code aus A/B/C (Sitz = A·A … Kreisel = 6 Tasten). Bis 33 % siehst du den Code, bis 66 % nur kurz, danach musst du ihn auswendig können – dafür gibt es mehr Fortschritt. Falsche Taste = das Monster macht einen anderen Trick.
- **Vorführ-Modus:** Codes gelernter Tricks einfach eintippen wie Cheat-Codes – ohne Energie.
- Disziplin als Pixel-Leiste oben; Quengeln wird wie bisher im Hinweis mit „Ermahnen“ beantwortet. Die freien Knöpfe Loben/Ermahnen entfallen.
- Code in `src/js/61-training-cuddle.js`, Stil in `src/css/62-erziehen.css`. Gespeichert pro Monster in `pet.manners`.

## Neu in v3.91 – Flexible Wiederholung & Überspringen
- **„Wie oft?“ im Quest-Fenster** (für Regelmäßig und Zählen): Wochentage (wie bisher), **X× pro Woche** (an beliebigen Tagen, zählt Mo–So; Ziel erreicht = Rest der Woche frei; verpasst erst, wenn die Woche ohne Ziel endet), **alle X Tage** (ab dem letzten Erledigen, 2–60), **monatlich** am Tag X (ab dann offen bis erledigt; 31. → letzter des Monats) und **jährlich** (Tag + Monat).
- **Heute überspringen:** Im Quest-Fenster oder per **Wischen nach links** auf einer Quest-Karte. Zählt nicht als verpasst, die Serie bleibt. Rückgängig im Quest-Fenster („Doch heute machen“).
- **Auf morgen schieben** für einmalige Quests: verschwindet für heute aus „Offen“, Frist bleibt unverändert.
- Quest-Karten zeigen z. B. „3× pro Woche · 1/3“, „Alle 3 Tage“, „· wieder morgen“, „· Wochenziel erreicht“, „· heute übersprungen“.
- Alle Ansichten (Serien, Kalender, Statistik, Erinnerungen, Widget) nutzen dieselbe Regel `schedRule()` in `src/js/77-repeat-skip.js`; `isSched()` in `41-game-logic.js` ruft sie auf. Alte Quests ohne `rep` verhalten sich wie bisher.

## Neu in v3.90 – Quests-Reiter aufgeräumt & Fristen wegklickbar
- **Kopfbereich als HUD:** Zähler im dunklen LCD-Kasten („5 von 14“), Segmentbalken aus Pixel-Kästchen in der Fortschrittsfarbe, ＋ und ⭐ als gleich große Knöpfe mit eigenen Pixel-Icons statt Emojis.
- **Icons exakt mittig:** `ic(name, cols, size, 1)` schneidet leere Sprite-Ränder ab und zentriert den sichtbaren Teil (`trimIcon()` in `src/js/40-ui-helpers.js`). Neue Sprites `plus`, `hourglass`, `closex` in `src/js/11-data-sprites.js`.
- **Schnellkacheln** mit Farbleiste oben je Kachel.
- **Filterleiste einheitlich:** alle Chips gleich hoch, dunkel mit farbiger Unterkante, aktiver Chip gefüllt. „+ PROJEKT“ so hoch wie die Umschaltung Kategorien/Liste.
- **Fristen:** Im Pixel-Reiter hat der Hinweis jetzt „ANSEHEN“ und ✕ (wie der Check-in). Ausgeblendet bleibt er weg, bis es dringender wird (`S.ui.dueHide`). Im Quests-Reiter ersetzt eine schmale Fristen-Leiste den großen Kasten – antippen filtert auf Fristen. Neuer Filter-Chip **FRISTEN** mit Zähler und ein kleines **„!“** am Quests-Reiter unten (blinkt rot bei abgelaufener Frist).
- Stil in `src/css/60-quest-hud.css`, Logik in `src/js/44-view-quests.js`, `76-deadlines.js`, `43-view-pet.js`, `42-render-shell.js`.

## Neu in v3.89 – Quests-Schnellkacheln einheitlich
- Die vier Kacheln **Fokus · Sieg · Kalender · Schwerer Tag** sehen jetzt gleich aus: gleicher Verlauf-Hintergrund (weiß → helles Lila), gleicher dunkelvioletter Icon-Kasten und vier Pixel-Icons im selben Stil (Uhr, Pokal, Kalender, Mond) statt gemischter Emojis und vier verschiedener Farben. Aktiver Schonmodus bleibt dunkel mit hellem Mond. Stil in `src/css/50-v3-additions.css`, Icons in `src/js/44-view-quests.js`.

## Neu in v3.88 – Quests-Schnellkacheln
- **Fokus** ist jetzt violett (vorher knallig cyan) und zeigt eine weiße Pixel-Uhr, die auf dem Hintergrund gut zu erkennen ist (vorher dunkles Emoji auf blau). **Kalender** ist orange statt grün. Farben stehen als `--tc` in `src/js/44-view-quests.js`.

## Neu in v3.87 – Erinnerungen gleich beim Start einrichten
- **Statt „Soll ich dich einmal am Tag erinnern?“ (fest 19 Uhr) gibt es jetzt eine gebündelte Einrichtung** (`askReminders()` in `src/js/86-lifecycle-onboarding.js`, erscheint wie bisher nach dem ersten Pixelmonster). Alle Erinnerungsarten aus Einstellungen → Erinnerungen sind als antippbare Chips in vier Gruppen (Quests, Pixelmonster, Alltag, Ruhe) zusammengefasst, je Gruppe mit „alle an/aus“. Für aktive Erinnerungen erscheint darunter die Uhrzeit, für „Trinken“ das Intervall.
- Die Auswahl ist ein Entwurf: Erst **Speichern** übernimmt sie, fragt die Android-Berechtigung ab und plant die Erinnerungen. „Keine Erinnerungen“ lässt alles aus.

## Neu in v3.86 – Eigenes Benachrichtigungs-Icon & klarere Beschriftung
- **Erinnerungen mit Pixel-PY.** Statt des Android-Standardsymbols (Ausrufezeichen) zeigen die Benachrichtigungen jetzt ein weißes Pixel-„PY“ in der Statusleiste (`ic_stat_pixelyou`, Akzentfarbe gelb) und ein buntes 90er-„PY“ als großes Bild (`ic_large_pixelyou`). Dateien liegen in `native/notification/res/`, der Workflow kopiert sie ins Android-Projekt, `smallIcon` steht in `capacitor.config.json`.
- **Quests-Reiter:** Die Kachel „Schwer / sanft“ heißt jetzt **„Schwerer Tag / Schonmodus“**. Ist der Modus aktiv, steht dort weiterhin „Schonmodus / läuft“.

## Neu in v3.85 – Robustheit & Aufräumen (keine neuen Funktionen, Verhalten unverändert)
- **Fix: Ereignisse gingen verloren.** Ab 40.000 Einträgen blieb die Listenlänge gleich, deshalb wurden neue Ereignisse (Statistik, Serien, Verlauf) nie mehr gespeichert. Jetzt Fingerabdruck + „geändert“-Markierung.
- **Defekter Spielstand wird nicht mehr überschrieben.** `load()` rettet das Original unter `pixelyou_v1_corrupt`, lädt die automatische Sicherheitskopie (`_prev`, wird alle 30 Min. aus einem *lesbaren* Stand erzeugt) und zeigt einen Hinweis. Gleiches gilt für kaputte Ereignis-/Fotolisten.
- **Backup einspielen mit Netz.** Strengere Prüfung (Formate, Schema-Version, kaputte Quests), der alte Stand wird vorher als `_prerestore` gesichert, und bei einem Fehler geht die App automatisch auf den alten Stand zurück.
- **Fehlerprotokoll** (`src/js/01-runtime.js`): `logErr('wo', e)` statt leerer `catch`-Blöcke (171 Stellen umgestellt), dazu `window.onerror` und `unhandledrejection`. Einstellungen → Backup → **🪲 Fehlerprotokoll kopieren**; nach einer Rettung außerdem **🛟 Geretteten Stand kopieren**.
- **Hooks statt Funktions-Wrapper**: Die 8 `boot`-Wrapper sind jetzt `hooks.before('boot', fn)` / `hooks.after('boot', fn)` – gleiche Reihenfolge, aber jeder Hook ist einzeln abgesichert.
- **Migrationssystem**: Spielstand hat `schema`; neue einmalige Umbauten kommen als Eintrag in `MIGRATIONS` (`src/js/30-state.js`).
- **Tests & Qualitäts-Check**: `npm test` (18 Tests, u. a. Laden eines echten Altstands, Backup-Rückfall, 40.000er-Regression), `npm run lint`, `npm run verify`. Der Workflow führt beides vor dem APK-Bau aus; schlägt etwas an, wird keine APK gebaut.

## Neu in v3.72
- **Kuscheln begrenzt & mit 4 Modi**: Pro Tag 5 Kuschel-Runden (danach „satt gekuschelt“ bis morgen). Modi: Streicheln (ausgewogen, Tagesform), Kraulen (Kopf, sanft, viel Bindung), Spielerisch (Bauch, schnell, viel Laune, −8 Energie), Einkuscheln (Seite, ruhig, +Energie, abends mehr). Eigene Sprüche, Effekte, Farbstimmung; erster Einsatz eines Modus am Tag = +1 Bindung. Das Antippen des Monsters auf dem Display (`doPet`) ist unverändert.

## Neu in v3.71
- **Fristen-Hinweise** (neue Datei `src/js/76-deadlines.js`): farbige Chips an Quests (einmalig mit Frist) und Projekten – 🟢 mehr als 3 Tage, 🟡 1–3 Tage, 🟠 heute, 🔴 überfällig. Hinweis-Banner im Quests-Reiter und auf der Monster-Seite, das Pixelmonster erwähnt Fristen in einer Sprechblase (1× pro Lage/Tag).
- **Push-Nachrichten** (Einstellungen → Benachrichtigungen → ⏰ Fristen, standardmäßig an): 3 Tage vorher (9 Uhr), 1 Tag vorher (18 Uhr), am Fälligkeitstag (9 Uhr) und einmal nach Ablauf. Mehrere Fristen am selben Tag werden zu einer Nachricht gebündelt.

## Neu in v3.70
- **Mein Profil**: Schlafrhythmus („Ins Bett“ / „Aufstehen“) direkt im Profil einstellbar – gleiche Daten wie in Einstellungen → Schlaf & Tag (dort bleiben auch die Wochenend-Zeiten).

## Neu in v3.69
- Meldungen (Toasts) und das Glückstruhen-Fenster schließen sich jetzt auch per Antippen, nicht nur über das X bzw. nach Ablauf der Zeit.

## Neu in v3.68
- Quest-Filter „JETZT“ ersetzt durch **✅ ERLEDIGT** (zeigt, was heute abgehakt ist, mit Zähler-Banner). Hilfetexte angepasst.

## Neu in v3.67
- Deko-Position wird jetzt **sofort** gespeichert (beim Loslassen, beim Auswählen/Abwählen, beim Zurücksetzen und bei „Platzieren“ im Shop). Vorher ging sie verloren, wenn man den Aussehen-Editor schloss, ohne „Outfit speichern“ zu drücken.

## Neu in v3.66
- Deko frei platzieren: Im Aussehen-Editor die Deko im Vorschaubild antippen & ziehen (Drag & Drop). Im Shop-Fenster gibt es dafür den Button „📍 Platzieren“. Position wird gespeichert (`S.decoPos`), bleibt im Bild und lässt sich zurücksetzen.
- Projekt-Umbau: Quellcode in `src/` aufgeteilt, `www/index.html` wird gebaut.

## Neu in v3.65
- Tastatur-Komfort: Enter schließt die Tastatur, Tippen auf freie Fläche ebenso, das Eingabefeld bleibt sichtbar (App-Fläche schrumpft über die Tastatur, `native/MainActivity.java` + `windowSoftInputMode` im Manifest)

## Neu in v2.19
- `native/widget/` – Startbildschirm-Widget (Java + Layout), wird im Workflow automatisch eingebaut
- `package.json` – neue Plugins `@capacitor/filesystem` und `@capacitor/share` für Auto-Backup
