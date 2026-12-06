# ToDo / Schwachstellen – PixelYou

> Offene Aufgaben, bekannte Schwachstellen und nachzuholende Dokumentation.  
> Diese Datei ist der zentrale Sammelort für alles, was noch nicht erledigt ist.  
> Alle Einträge stammen aus der Code-Analyse oder aus offenen Aufgaben im Projekt.

---

## 1. Fehlende Dokumentation

✅ Erledigt (v3.188): `docs/05`–`08` gibt es; tote Verweise auf `CLAUDE.md`/`AGENTS.md`/`ARCHITECTURE.md` entfernt; die Dateikarte steht jetzt in `docs/03-dateien-und-bau.md` (Abschnitt 10) und wird vom Lint geprüft.

---

## 2. Nicht dokumentierte Quellmodule

Die folgenden `src/js/`-Module sind noch nicht in `docs/09-algorithmen.md` oder anderen Docs beschrieben:

| Modul | Verantwortung | Dokumentation |
|---|---|---|
| `src/js/36-idb-store.js` | IndexedDB-Speicher für Ereignisse/Fotos (XMODE `idb`) | ❌ nicht dokumentiert |
| `src/js/50-quest-calendar-diary-stats.js` | Quest-Kalender, Tagebuch, Statistik-Ansichten | ❌ nicht dokumentiert |
| `src/js/51-steps-health.js` | Schrittzähler, Gesundheits-Statistik | ❌ nicht dokumentiert |
| `src/js/52-garden-case-prints.js` | Garten, Hülsenfrüchte, Prints | ❌ nicht dokumentiert |
| `src/js/53-life-calendar.js` | Lebenskalender | ❌ nicht dokumentiert |
| `src/js/54-backup-widget.js` | Backup & Widget (Text-Backup, parse/restore) | ⚠️ nur in `docs/04-spielstand.md` angerissen |
| `src/js/55-photo-pixelfx.js` | Fotos + Pixel-FX | ❌ nicht dokumentiert |
| `src/js/60-focus-snake.js` | Fokus-Modus (Snake liegt seit v3.313 in `85-spiele-snake-lcd.js`) | ❌ Fokus nicht dokumentiert; Snake ✅ in `docs/24-minispiele.md` (v3.317) |
| `src/js/61-training-cuddle.js` | Training, Kuscheln, Dojo (früher Erziehen) | ✅ Grundzüge in `09-algorithmen.md` §9 (v3.286) |
| `src/js/62-speech-daily-scenes.js` | Sprechblasen, Alltagsszenen | ❌ nicht dokumentiert |
| `src/js/63-lock-finance-weather-misc.js` | Finanzen, Wetter, Sonstiges | ❌ nicht dokumentiert |
| `src/js/64-help-permissions-sounds.js` | Hilfe, Berechtigungen, Sounds | ❌ nicht dokumentiert |
| `src/js/76-deadlines.js` | Deadlines | ❌ nicht dokumentiert |
| `src/js/77-repeat-skip.js` | Wiederholungs-/Überspringen-Regeln (`schedRule`) | ❌ nicht dokumentiert |
| `src/js/80-view-shop.js` | Shop-Ansicht | ❌ nicht dokumentiert |
| `src/js/81-view-more.js` | Mehr-Ansicht | ❌ nicht dokumentiert |
| `src/js/82-look-editor.js` | Aussehen-Editor | ❌ nicht dokumentiert |
| `src/js/84-view-settings.js` | Einstellungen, Versionsnummer | ❌ nicht dokumentiert |
| `src/js/85-view-games.js` + `85-spiele-*.js` | Minispiele, Spiel-Kern | ✅ `docs/24-minispiele.md` (v3.317) |
| `src/js/86-lifecycle-onboarding.js` | Lebenszyklus, Onboarding | ❌ nicht dokumentiert |
| `src/js/90-loop-boot.js` | Hauptschleife, Boot | ⚠️ in `docs/02-architektur.md` angerissen |
| `src/js/91-dev-garden.js` ... `99-dev-pixel-reactions.js` | DEV-Module (Menü, Katalog, FX, Szenen, Reaktionen) | ⚠️ in `docs/05`–`07` geplant |
| `src/js/99-quest-sign.js` | Quest-Schild (Steuerkreuz ↓, Pixel-FX `quest-sign`) | ✅ in `docs/10-sprechblasen.md` (Abschnitt „Quest-Schild“), `docs/03-dateien-und-bau.md`, FAQ im Spiel |

---

## 3. Bekannte Code-Schwachstellen & Risiken

> ✅ Erledigt in v3.177: Zähler in `tests/dev-content.test.js` auf 33 (Illuminati) korrigiert.

### a) ✅ (v3.255) `simulate()` / `stepSim` – harte Schritt-Grenze
**Datei:** `src/js/33-simulation-xp.js:19`  
Die Simulation läuft maximal **3000 Schritte à 10 Minuten** (≈ 50 Stunden) pro Aufruf. Öffnet ein Nutzer die App nach längerer Pause (> 50 Std.), wird der Rest der Zeit nicht nachgerechnet. Bedürfnisse, Häufchen, Krankheit etc. bleiben zurück.  
**Risiko:** Monster ist nach langer Pause nicht korrekt zustandsaktualisiert.  
**ToDo:** Grenze prüfen, ggf. auf „Zeitblöcke“ statt Einzelschritte umstellen oder mehr Schritte zulassen.

### b) ✅ (v3.255, `simRand`/`SIM_RNG`, Tests in `tests/simulation-vm.test.js`) Nicht-deterministische Zufallslogik in `stepSim`
**Datei:** `src/js/33-simulation-xp.js:36, 42–43, 46`  
Krankheit (0,015), Häufchen (poopT), Fake-Anrufe (0,012) nutzen `Math.random()` pro Schritt. Das ist nicht reproduzierbar und erschwert automatische Tests erheblich.  
**Risiko:** Fehler in der Simulation sind nur manuell spielbar, nicht automatisiert abgedeckt.  
**ToDo:** Bei Bedarf Seed-basierte Zufallslogik oder Test-Hooks einführen.

### c) Nicht getestete Kernfunktionen
**Datei:** `docs/02-architektur.md:106` (Bekannte Schulden)  
`simulate`/`stepSim`, einzelne Ansichten und Modale (`favModal`, `projModal`, `friendsModal`, `sos*`, `drawPet`, `drawAway`) haben keine Tests.  
**Risiko:** Änderungen an Kernlogik können Regressionen verursachen.  
**ToDo:** Tests für `simulate`/`stepSim`, `xpAdjust`, `grantHabit`, `damageFoe` (✔ alle in `tests/core-simulation.test.js`) ergänzt.

### d) Doppelte Funktionsdefinitionen / Patch-Dateien
**Datei:** `src/js/70-…`–`75-…` (siehe `docs/02-architektur.md`, Bekannte Schulden)  
Die `7x`-Patch-Dateien überschreiben ältere Funktionsfassungen („letzte Definition gewinnt“). Das ist absichtlich, aber für neue Entwickler schwer nachvollziehbar.  
**Risiko:** Eine Änderung an einer „alten“ Definition kann tot sein, ohne dass es auffällt.  
**ToDo:** In `docs/00-kai-lesen-erst.md` oder `docs/01-regeln.md` einen Hinweis auf `grep -n "^function NAME" src/js/*.js | tail -1` ergänzen (bereits teilweise vorhanden).

### e) `checkAch()` prüft alle Erfolge bei jeder Zustandsänderung
**Datei:** `src/js/83-views-stats-diary-money-trophies.js:71`  
`afterChange()` ruft `checkAch()` auf, das **alle** `ACHIEVEMENTS` durchgeht. Bei wachsender Liste wird das teuer.  
**Risiko:** Performance-Einbußen bei vielen Erfolgen.  
**ToDo:** Nur betroffene Erfolge prüfen oder Ergebnisse cachen.

### f) `saveNow()` schreibt Kerndaten synchron in `localStorage`
**Datei:** `src/js/30-state.js:114`  
Bei großen Spielständen (viele Ereignisse, Fotos) kann `localStorage.setItem` blockieren und das Quota überschreiten.  
**Risiko:** „Speicher voll“-Toast, Datenverlust beim Schreiben.  
**ToDo:** IndexedDB-Migration (`XMODE idb`) vollständig abschließen, lokaleStorage nur als Fallback.

### g) `www/index.html` ist generiert und wird versehentlich editiert
**Datei:** `docs/01-regeln.md:9`  
Die Datei ist explizit als „nie von Hand ändern“ markiert, steht aber im Repo.  
**Risiko:** Manuelle Änderungen gehen beim nächsten Build verloren.  
**ToDo:** `.gitignore` für `www/index.html` prüfen oder Hinweis im Repo-Root verstärken.

---

## 4. Mögliche alte TODOs aus älteren Versionen

Die gezielte Suche nach `TODO`/`FIXME`/`HACK` in `src/js/` lieferte **keine echten Code-TODOs** – nur Platzhalter-Texte in HTML-Inputs (z. B. `placeholder="z. B. ..."`).  
Alte TODOs könnten aber als Kommentare oder in nicht durchsuchten Dateien (z. B. `native/`, `scripts/`, `.github/`) existieren.

**ToDo:** Gezielt in `native/`, `scripts/`, `.github/workflows/` nach Kommentaren wie `// TODO`, `// FIXME`, `// HACK` suchen und hier eintragen.

---

## 5. Empfohlene nächste Schritte (Priorität)

1. `docs/09-algorithmen.md` um die Module aus Abschnitt 2 erweitern (Pflege, Erfolge, Garten, Finanzen, Wetter, Fokus, Snake).
2. Seed-Zufall für `stepSim` (Abschnitt 3b), danach Simulationstests ausbauen.
3. Größerer Umbau der Pixelmon-Inhalte: nur nach Plan in `docs/16-register.md` (Abschnitt „Späterer Umbau“).

---

*Hinweis: Diese ToDo-Liste sollte bei jedem größeren Commit überprüft und erledigte Einträge entfernt oder als erledigt markiert werden.*

---

## 5b. Pixelmon-Leben: nicht angebundene Auslöser – ✅ erledigt in v3.205 (alle angebunden, Geburtstag über `bday`)

Der Katalog kennt diese Auslöser, das Spiel sendet sie aber nie: `praise`/`scolded` (Loben/Schimpfen laufen über alte Gesten), `birthday`, `visitor`/`visitor_cat`, `surprise`/`loud_event`, `weather_storm`, `failed_action`, `bad_item`, `confirmed`, `button_press`.
ToDo: an der jeweiligen Stelle `lifeSoon('…')` ergänzen (je mit Test), oder Auslöser aus dem Katalog streichen.

---

## 7. Zukunft aus Auftrag „Grundlagen“ (v3.188–v3.193)

- **Vorrang-Regel weiter anbinden:** `petSay` (Sprechblasen) und Golf/Szenen draußen fragen noch nicht `vrMay` – heute unkritisch (Blase blockiert nichts, Ausflug hat eigene Regeln). Neue Abläufe immer anbinden (`docs/16-register.md`, Abschnitt 4).
- ✅ **DEV-Anzeige „Läuft gerade“** (v3.207).
- ✅ **Toast unter der Kopfleiste** (v3.207).
- **Emojis in Sprechblasen** – Entscheidung offen (`docs/15-offene-fragen.md`, F3).
- ✅ **Projekt-README gekürzt** (v3.202, Alt-Inhalt in `docs/archiv/`).
- **Späterer Umbau Pixelmon-Inhalte** (nur Plan): `docs/16-register.md`, Abschnitt 5.
- ✅ **Nicht angebundene Auslöser** (v3.205).

---

## 6. Ideen für neue Animationen

### Nächste Features aus Andis Notizen (29.11.2026) – **Konzept fertig, Entscheidungen eingearbeitet (v3.176), bereit zum Bauen**
Ausgearbeitet in `docs/13-konzept-naechste-features.md`. Reihenfolge: C (✅ v3.177/178) → E (✅ v3.179) → B (✅ v3.180/181/197) → D (✅ v3.182) → A (✅ fertig: v3.184/186/187).
- **A – Pixel-Update (Schritt 1 ✅ v3.184):** gehört zum **Gerät** (Pixelmon hilft nur beim Brennen), fällig bei Stufe 2/4/6/8/9, 3 Tage Schonfrist; Code durch Quests (von Anfang an auf Vorrat), Kassette (Konsole) / Mini-Diskette (Ei) im Shop; XP-artiger Installationsbildschirm (eigene Pixel-Wiese). Update schützt vor Virus; Virus = **nur Optik**, zuerst dauerhaftes, maßvolles Flackern im LCD (≤ 3 Wechsel/s).
- **B – Soundkatalog + Ruhe-Regel (✅ v3.180 Ruhezone/Pegel, ✅ v3.181 neue Geräusche + Prüfliste, ✅ v3.197 Wetter draußen):** Ruhezone Quest-Reiter + Bearbeitungsfenster (Vibration ok), Abhak-Ton bleibt, aber leiser; häufige Geräusche allgemein chilliger/leiser; neue Geräusche mit Varianten.
- **C – ✅ gebaut in v3.177 (Gerätetest am Handy offen):** freie Bewegung in der App, Stehpunkte mit Typ (Boden/Kante/Sockel/Aussicht/Versteck), Tabu-Bereiche (Eingaben, Abhak-Knöpfe), kleine Umgebungs-Interaktionen, nichts abfangen, feste Liste erlaubter Alltags-Animationen (`WALK_ACTS`).
- **D – ✅ gebaut in v3.182 (+ „Mich juckt's“, auch draußen) – Polaroid:** echtes Frontkamera-Foto mit Berechtigung, sonst plumpes Strichmännchen; nur als Überraschung, in den Einstellungen abschaltbar; Vollbild-Blitz; Speichern ins Tagebuch.
- **E – ✅ gebaut in v3.179 – Golf:** kein Spiel, sondern Beschäftigung während des Ausflugs (startet von selbst), kreuz und quer, 5 halbtransparente Löcher (4 Randbereiche zufällig + Mitte).

### 🎬 Eine eigene Animation pro Reiter – ✅ gebaut in v3.204 (`67-reiter-anim.js`, Übersicht in `docs/12-welt-ausflug.md`)
Je Reiter (Pixel, Quests, Arena, Shop, Mehr) eine eigene, seltene Pixelmon-Animation, die nur dort auftaucht. Vorbild: der Ausflug (`65-welt-ausflug.js`) – Figur über der App, **Bedienung bleibt frei** (`pointer-events: none`), stumm auf dem Quest-Reiter (Ruhezone), Fenster/Reiterwechsel brechen ab, im DEV-Pult (Reiter „Draußen“ oder eigener Reiter) einzeln startbar.
- **Gehäuse putzen:** Pixelmon putzt irgendwann mit einem Tuch das Gehäuse; wo es geschrubbt hat, glänzt es danach (Glanz-Spur auf dem Gehäuse, verblasst langsam). Reiter: **Pixel** (geklärt mit Andi, 29.11.2026).
- **Arena:** Bosse und Gegner tauchen auf, das Pixelmon zieht ohne zu zögern eine Bazooka und schießt sie ab (comichaft, Pixel-Explosionen, keine echten Waffen-Details; nutzt die vorhandenen Gegner-Sprites aus `22-enemy-drawing.js`).
- **Quests:** offen – Andi überlegt noch (ruhig halten, Ruhezone!).
- **Shop:** offen.
- **Mehr:** offen.

### 📺 Fernseh-Modus in den Einstellungen – eigene kleine Videos (Wunsch des Nutzers, 28.11.2026 – **später, erst besprechen**)
- **Freischalten im Spiel:** Der Fernsehabend (`fx-tv`) wird im Spiel freigeschaltet (Weg noch offen: z. B. erster automatischer Fernsehabend über `99-pixel-lifefx.js`, ein Shop-Item „Fernseher“ oder ein Erfolg).
- **Danach:** In den Einstellungen erscheint ein eigener Platz **„📺 Fernseh-Modus“** (vorher unsichtbar).
- **Dort:** eigene kurze Videos hinzufügen (Datei-Auswahl/Kamera), Senderliste ansehen, Videos löschen, Lieblingssender wählen, ggf. eingebaute Sender (`src/media/tv/`) ein-/ausblenden.
- **Noch zu überlegen (mit dem Nutzer):** Speicherort (IndexedDB wie Tagebuch-Fotos, `36-idb-store.js`) und Grenzen (Länge, Größe, Anzahl), Format/Umwandlung (Handy-Videos sind oft groß/hochkant – Rahmen kommt über `pfxTvHole` mit jedem Seitenverhältnis klar), Backup (Videos mitsichern oder bewusst nicht), Ton.
- Spielstand: neues Feld erst mit `defaultState()` + Doku (`docs/04-spielstand.md`).

### 🪱 Virus-Wurm: frisst sich von der Pixelwelt über das Gehäuse bis in die App (Idee des Nutzers, 28.11.2026)

> ✅ **Umgesetzt in v3.157** als `wurm` (`src/js/99-dev-pixel-xfx-wurm.js`, DEV-Pult → Display). Nach dem Dunkel: App blendet ein, alles heil, Pixelmon: „Was … war das?! 😵“. Dauer 22,4 s, nur im Entwicklermodus. ✅ v3.198: taucht im Spiel einmal je Version auf, wenn das Pixel-Update verschlafen wurde (Virus beginnt).

**Idee:** Ein Virus/Wurm taucht in der Pixelwelt des Pixelmons auf und frisst sich durch alles durch. Dann bricht er plötzlich aus dem Bildschirm aus und wird dabei „echt“. Am Ende verlässt er sogar die Konsole und richtet Schaden in der App an.

**Ablauf in drei Welten (Stil wechselt mit der Welt):**
1. **Pixelwelt (im LCD, Pixel-FX):** Der Wurm ist ein Pixel-Sprite und frisst sich durch die Pixelwelt: Löcher in Hintergrund, Boden und Deko, angeknabberte Menüleisten-Symbole, Glitch-Spuren hinter ihm. Alles geht kaputt. Das Pixelmon flüchtet, versteckt sich, schimpft.
2. **Ausbruch aufs Gehäuse (realistisch):** Plötzlich frisst er sich durch das Display-Glas nach außen. Beim Übergang von der Pixelwelt in die „reale“ Welt wechselt er den Stil: Er wird **realer** (weiche Schattierung, glänzender Körper, echte Bewegung statt Pixelschritte). Er macht das **ganze Gehäuse** kaputt: Bissspuren im Rahmen, Risse, angefressene Tasten, abgeplatzter Lack, Funken an der LED.
3. **Kurz überlegen:** Er hält an, schaut sich um, „überlegt“ (Pause, Kopf schief, Fragezeichen).
4. **Raus aus der Konsole, rein in die App:** Er verlässt plötzlich das Gerät und richtet in der App-Oberfläche Schaden an: **frisst Buttons an** (Bissränder, Krümel), **boxt gegen Texte** (Zeilen verrutschen, Buchstaben fallen runter, wackeln), knabbert Karten-Ecken an.
5. **Ende – der große Bissen (festgelegt):** Der Wurm dreht sich plötzlich **zur Kamera** (zu uns, den Zuschauern), reißt das Maul auf und **verschlingt uns mit einem großen Bissen**: Das Maul wächst, bis es **den gesamten Bildschirm** ausfüllt (Zähne am Rand, Rachen in der Mitte), schnappt zu – und dann wird alles **dunkel**.
   - Umsetzung: bildschirmfüllendes Overlay über der ganzen App (nicht nur Konsole), Maul wächst aus der Wurmposition auf Vollbild, dann Schwarz. Realistischer Stil (er ist zu diesem Zeitpunkt in der „realen“ Welt).
   - Danach (Vorschlag, noch offen): kurze Dunkelheit, dann blendet die App wieder ein und alle Schäden sind weg – das Pixelmon wacht auf / schaut verwirrt („Was … war das?“).

**Technische Hinweise (beim Bauen):**
- Phase 1 als Pixel-FX im 80×64-Raster (`PFX_DEFS`), Fressspuren ähnlich **Knabbern** (`fx-knabbern`) und **Glitch**; Obergrenze `PFX_TOP`.
- Phase 2 mit dem **Gehäuse-Toolkit** `99-dev-pixel-shellfx.js` (`shxStart`/`shxStop`, Anschlusspunkte `g.hot`, bewusst nicht im Pixelstil – wie die Energieüberladung). Durchbruch durchs Glas: Ideen aus **Glasbruch** (`fx-glasbruch`).
- Phase 4 ist neu: Effekte auf echten App-Elementen (Buttons, Texte, Karten). Nur **vorübergehend und rein optisch** (Overlay bzw. Inline-Styles/Klassen, die `cleanup` vollständig zurücknimmt), nie echte Klicks auslösen, Eingaben stören oder den Spielstand ändern. Am besten nur Elemente im sichtbaren Bereich nehmen und Anzahl begrenzen.
- Das Vollbild-Maul und das Schwarz: bei „Bewegung reduzieren“ ohne schnelles Heranzoomen (z. B. kurzes Überblenden), und das Dunkel nie länger als ~1–2 s; Antippen/Esc beendet sofort.
- Pflicht: Esc/■/Tab-Wechsel bricht sauber ab und stellt alles wieder her; „Bewegung reduzieren“ = kein Wackeln/Stroboskop, weniger Teilchen; erst nur im Entwicklermodus (DEV-Pult → Display).
- Neuer Gehäuse-/App-Teil sollte als wiederverwendbares Toolkit entstehen (z. B. Präfix `appfx`), damit spätere Effekte (Wurm, Käfer, Monster in der App) darauf aufbauen.
- Offene Fragen: Was passiert nach der Dunkelheit (Vorschlag oben)? Wie lang darf es dauern (Vorschlag ~15–20 s)? Darf er im Spiel von selbst auftauchen (selten, Easter Egg) oder nur per DEV/Auslöser?

## 8. Items (Stand v3.210)
- ✅ Deko 44 → 80 (36 neue, Themen im Shop), Getränke 9 → 14, Spielzeug/Spezial in Untergruppen.
- Offen/Ideen: Kostüme sind mit 7 die kleinste Outfit-Gruppe; Upgrades (30) prüfen, ob alle Gruppen (Baden/Klo/Pflege/Boni) ausgewogen sind; Preise insgesamt einmal gegen die Münz-Einnahmen pro Tag abgleichen (Balance).


---

## 9. Freunde & Besucher neu denken (Idee aus Andis Sitzung, Stand v3.221 – noch nicht umgesetzt)

Heute (`maybeVisitor`/`greetVisitor` in `46-pet-extras-deco.js`, `friendsModal` in `72-patches`): Besucher kommen nur im Pixel-Reiter mit ~4 % je Prüfung, höchstens 2 am Tag, zufälliger Name/Art/Stufe/Farbe, bleiben 3 Minuten, antippen = Münzen oder Futter + Laune +15, Eintrag im Buch. Kein Bezug zum Gewohnheiten-Tracking, leicht verpasst, alle gleich.

Vorschlag, nach Wirkung sortiert (Start mit 1–3):
1. **Freunde kommen wegen deiner Gewohnheiten.** Jeder Freund gehört zu einer der 9 Kategorien (z. B. Sportler nach Fitness-Quest oder gehaltener Serie). Zufall nur als Überraschung dazu.
2. **Besuch wartet bis Mitternacht** – kleines „Besuch wartet“-Symbol im Pixel-Reiter statt 3 Minuten.
3. **Freundebuch als Sammlung** mit „???“-Plätzen und Hinweis („kommt nach einer Fitness-Quest“), Steckbrief (Lieblingskategorie, Lieblingsessen, erstes Treffen), Freundschaftsstufen Bekannter → Kumpel → bester Freund mit besseren Geschenken.
4. **Mehr als antippen:** füttern, spielen oder Foto (landet im Polaroid-Album); jeder Freund mag etwas anderes.
5. **Alltags-Impulse:** „Lust auf 5 Minuten Spazieren?“ – nutzt Mini-Versionen der Quests, freiwillig, Bonus beim Mitmachen.
6. **Später:** Freunde helfen in der Arena (anfeuern, ein kleiner Treffer).

Wichtig: Freunde werden **nie traurig und gehen nie**, wenn Tage verpasst werden („Motivation ohne Druck“, `docs/11`). Braucht neue Felder im Spielstand (`defaultState`, `MIGRATIONS`, `SCHEMA_V`) und angepasste Tests (`state`, `habits`).


## 10. Offene Ideen und Todos (Stand v3.232, vor der Pause)

**Retro-PC** (Details: `docs/18-retro-pc.md` §5)
- Klangprofile außer Pflege-Klack und Weich gefallen Andi noch nicht → als Abwandlungen des Pflege-Klacks neu bauen.
- Freischalten der Klangprofile (Mischung aus Shop, Erfolgen, Ausflugs-Souvenirs) – Feld `unlock` ist vorgemerkt, derzeit alles offen.
- Disketten: Inhalte direkt auf der Röhre zeigen (Foto-Vorschau in Pixeln, Polaroid-Diskette), Zeitkapsel-Diskette befüllen.
- Optional: Modem-Einwahl-Gag (kurz), Sprechblasen mit leisem Tastenklang pro Buchstabe.

**Neue Features aus dem Retro-PC-Briefing (noch nicht konzipiert)**
- **Sorgen-Fresser:** Sorge am Retro-PC tippen, Enter schickt sie ab, das Pixelmonster „frisst“ sie. Sorge wird nicht gespeichert (oder nur auf Wunsch). Konzept fehlt noch.
- **Zeitkapsel:** Brief an das zukünftige Ich schreiben (am Retro-PC), öffnet sich erst an einem gewählten Datum. Braucht neue Felder (`defaultState`, `MIGRATIONS`, `SCHEMA_V`) und Schutz wie Tagebuch.

**Weiter offen aus früheren Runden**
- Freunde & Besucher neu denken (§9) – nur Konzept.
- Fernseh-Modus und Virus-Wurm (§6) – später, erst besprechen.
- [ ] **Hochnehmen/Werfen/Physik (v3.239/v3.240) auf dem echten Handy prüfen:** Haltedauer (380 ms), Wurftempo, Federn, Rutschen, Hindernisse – Werte in `WALK_CFG`. Danach `docs/12-welt-ausflug.md` („Bekannte Grenzen“) anpassen.
- [ ] jsdom-Tests (29 Dateien, u. a. Smoke-Test) lassen sich ohne Netz nicht lokal laufen: nach jeder Abgabe den GitHub-Lauf prüfen (`docs/01-regeln.md`, Abschnitt 0).
- [ ] **Sammelauftrag v3.347–v3.367 auf dem Handy prüfen** (Prüfliste §8 in Andis `PixelYou_Sammelauftrag.md`): besonders Welle 8 – Ruhe hinter Fenstern und Geräte-Vorschau ohne Aufblitzen im Android-WebView; Tagebuch-Vollbild mit Notch/Gestenleiste; Wischen im Tagebuch; Mehrfachauswahl in der Galerie.
- [ ] **v3.249–v3.254 auf dem Handy prüfen:** Tageszeit-Licht (abends/nachts) auf mehreren Hintergründen, bewegte Ebenen (Akku/Ruckeln?), Gehäuse-Effekte (Hologramm, Gold, Galaxie, Lava), Pixel-Look der Sticker, Wand-Upgrades nicht zu voll, Gesprächigkeit „normal“ angenehm?


## 11. Offen nach der Release-Runde v3.255

**Sicherheit / Datenschutz**
- [ ] **Vollverschlüsselung des App-Speichers** (Spielstand, IndexedDB, `_prev`/`_corrupt`/`_prerestore`): Entsperr-Bildschirm vor `load()`, asynchrone Schreib-Warteschlange („letzter Stand gewinnt“, zwei Slots, Flush bei `pagehide`), Entsperren per Biometrie mit an den Android-Keystore gebundenem Schlüssel (`@capgo/capacitor-native-biometric` kann nur Zugangsdaten speichern → eigenes kleines Plugin nötig), Sperre nach Hintergrund-Timeout. Bausteine liegen bereit (`37-krypto.js`). Grund für den Aufschub: berührt jeden Lese-/Schreibweg (≈ 30 Stellen mit `localStorage.getItem(KEY…)`, Profilwechsel, Widget, Rettungskopien) und ist ohne Gerätetest zu riskant für „kein Datenverlust, niemals“.
- [ ] `ACCESS_FINE_LOCATION` streichen (die App fragt nur „ungefähr“ ab) – erst nach Gerätetest, ob `@capacitor/geolocation` ohne FINE zuverlässig liefert.
- [ ] Datenschutzerklärung: Name/Anschrift/Kontakt eintragen und öffentlich hosten (Play verlangt eine URL).
- [ ] Release-Workflow einmal mit echten Secrets laufen lassen (Java-Teile `MainActivity`/`PixelUiPlugin` sind nur im Debug-Bau geprüft; targetSdk 36 nur im Release-Bau).
- [ ] Vollständiger `innerHTML`-/`esc()`-Durchgang über alle ~100 Dateien (gezielt geprüft und behoben: Fenstertitel, Kategorien, Sprechblasen, Toasts mit Namen).

**Spiel / UX (aus dem Release-Auftrag, noch nicht angefasst)**
- [x] (v3.256) Ökonomie-Simulation 30/100/365 Tage je Spielertyp (`scripts/oekonomie-sim.js`), Exploits geschlossen – Ergebnis `docs/09-algorithmen.md` §18.
- [ ] `checkAch()` nur betroffene Erfolge prüfen (§3e).
- [x] (v3.256) Kontraste der Knöpfe, Tippflächen, Farbfeld-Beschriftungen, reduzierte Bewegung.
- [ ] Rest Barrierefreiheit: weiße Pixel-Schrift mit Kontur auf hellen Farbflächen (Reiter-Namen, Abzeichen) misst rechnerisch unter 4,5 : 1, ist durch die dunkle Kontur aber lesbar – auf dem Gerät mit TalkBack und großer Systemschrift prüfen. Die Android-WebView übernimmt die Systemschriftgröße nicht automatisch (`setTextZoom`) – nur mit Gerätetest einbauen.
- [x] (v3.256) Sprite-Durchlauf 17.400 Kombinationen ohne Fehler. Offen (kosmetisch): Stufe 10 von 7 Wesen ragt mit hohen Hüten 1–4 px oben aus dem Display (Zauberhut am weitesten).
- [ ] Pixel-Treue: Das Display wird je nach Handy mit 7,6–8,7 Gerätepixeln je Display-Pixel gezeigt, Pixel sind dadurch bis zu 1 Gerätepixel unterschiedlich breit. Ganzzahlig würde es 7–13 % kleiner – bewusst so gelassen.
- [ ] Ungetestete Modale (`favModal`, `projModal`, `friendsModal`, `sos*`).
- [ ] Uhr-Manipulation vorwärts (Comeback-Bonus, Quests an „neuen“ Tagen) lässt sich offline nicht verhindern – bewusst hingenommen (Ehrlichkeits-Prinzip einer Gewohnheits-App).

**Pixel-Updates: Was schaltet Update 2–5 frei? (Andi, 30.11.2026 – später gemeinsam entscheiden)**
Update 1.0 schaltet seit v3.258 den Magischen Port frei. Für die weiteren Updates (fällig bei Stufe 4, 6, 8, 9) noch offen – Ideen zum Besprechen:
- [ ] Update 2.0 (Stufe 4): z. B. Zerstörungsmodus draußen (heute gleich mit dem Tor an) oder Spielzeug draußen zuwerfen.
- [ ] Update 3.0 (Stufe 6): z. B. Golf draußen, Seil & Haken, Sprungfeder/Fallschirm.
- [ ] Update 4.0 (Stufe 8): z. B. Laserschwert & Meteoriten als „Profi-Chaos“, Gegner-Alarm draußen.
- [ ] Update 5.0 (Stufe 9): z. B. zweites Pixelmonster aus dem Hotel darf mit durchs Tor.
- [ ] Bestandsschutz klären: Wer eine Funktion schon kennt (wie beim Tor), behält sie.
- [ ] Gerätetest (v3.289): Neue APK mit `PixelUi.getScreenInfo` bauen und auf Andis Xiaomi prüfen, ob `screenFrame().real` wahr ist und Pixelmonster/Spielzeug an den Ecken und am Kamera-Loch richtig abprallen (ohne Plugin gilt weiter die Schätzung ≈ 10 % der kurzen Seite).
- [ ] Gerätetest (v3.289): Quests auswählen (Erststart) und Abhaken in der Quest-Liste auf dem Xiaomi: kein Springen, flüssiges Scrollen?

---

## Nachtrag (01.12.2026, v3.269)

- [ ] **Doku-Lücke v3.264–v3.268:** `docs/14-arbeitsprotokoll.md` endet bei v3.263; v3.268 fehlt auch im Changelog und in der Dateikarte (v3.266/v3.267 nur im Changelog). Nachtragen, sobald klar ist, was v3.268 geändert hat.
- [x] **Physik der Bruchstücke** eingebaut (v3.270): `czWorld` ruft `czPiecePhys`/`czRestCheck`, Dateikarte und Doku gepflegt.
- [x] **`CZ_DMG.dissolveArea`** ergänzt (80 px², v3.270).
- [ ] **Außen-Arten (v3.269) auf dem Handy prüfen:** beide Schalter einzeln und gemeinsam aus; eine laufende Animation endet normal; Zuordnung von `zap`, `bazooka`, `nibble` zu „Zerstörung“ passt?
- [ ] **Bruchstück-Physik (v3.270) auf dem Handy prüfen:** Kippen/Rutschen/Liegenbleiben fühlt sich richtig an? Auflage weggeschnitten → Stück fällt? Ruckeln bei vielen Stücken (Last: Stücke × Ecken × Teilschritte)? Werte in `CZ_MTL` und `CZ_G` anpassen.

---

## 12. Zerstörung & Pixelmonster – geplante Phasen (Stand v3.274, 01.12.2026)

> Aus Andis Auftrag „umfassendes Update der Physik, Animationen und des Verhaltens“ (01.12.2026). Grundlage ist die saubere Aufteilung der Zerstörung in v3.274 (Bausteine siehe `docs/02-architektur.md`). Erst Bugfixes, dann diese Phasen nacheinander – jede mit eigenen Tests und eigenem Commit.

| Phase | Inhalt | Dateien | Stand |
|---|---|---|---|
| 1 | **Material-Reaktionen**: Glas splittert mehr und springt weiter, Metall sprüht Funken und bricht in weniger Stücke, Pappe franst aus und brennt zäher | `-config` (`CZ_MAT`, `CZ_MAT_ACT`, `czMatCfg`), `-parts` (`czMatOnCut`, `czShatter`), `65-welt-zerstoerung.js` (`czIgnite`) | ✅ v3.274 |
| 2 | **Kombos / Sequenzen**: mehrere Aktionen als eine Folge, z. B. „Messerschnitt → Explosion → Frost“. Idee: `C.combo = [ids]` in `czNextAct`, nächste Aktion startet direkt nach `done` auf dasselbe Ziel (`C.nextTarget`); eigene Einträge in `CZ_NAMES`/Battle Engine | `-actions`, `65-welt-zerstoerung.js`, `65-welt-battle-engine.js` | ✅ v3.275 als Combo-Pad (Battle Engine): `czStart` mit `opt.seq`, Bonus-Übergänge `BE_COMBOS`. Offen: Kombos auch in der automatischen Zerstörung |
| 3 | **Schnittkanten-Effekte ausbauen**: Material-Farbe an Kanten (Metall blank, Glas hell, Pappe faserig), Rauch/Glut je Material, Staubwolke beim Aufprall großer Stücke. Funken/Fasern am Schnitt gibt es seit Phase 1, Glut/Rauch/Tropfen schon seit v3.259 | `-draw` (`czDepthDraw`), `-parts`, `-physik` (Aufprall) | ◐ teilweise |
| 4 | **Pixelmonster reagiert auf die Zerstörung**: beim Start Vorfreude/Übermut, bei großen Explosionen Erschrecken/Ducken, bei Feuer neben sich Wegspringen, nach `czRestore` Erleichterung/Winken; passende Sprüche über `sayPick` (eigene Töpfe) | `65-welt-zerstoerung.js` (`czPose`, `czStart`, `czRestore`), `98-wesen-verhalten.js`, `62-sprueche.js` | ☐ offen |
| 5 | **Pixelmonster-Verhalten allgemein** (eigener Strang, ohne Kampf): Leerlauf/Laufen/Neugier verfeinern, neue kleine Animationen, Reaktionen auf Umgebung (Flächen, Kanten, Spielzeug) | `98-wesen-verhalten.js`, `99-pixel-fx.js`, `65-welt-ausflug.js` | ☐ offen |

Hinweise für später:
- Aktionen behalten ihre Form `{ dur, start, step, draw? }` – keine Sofort-Hüllen (das hat v3.273 kaputt gemacht). `tests/zerstoerung-module.test.js` prüft das.
- Material-Werte nur in `CZ_MAT`/`CZ_MAT_ACT` ändern; neue Reaktion = Wert + Auswertung in `czSlice`/`czShatter`/`czIgnite`.
- v3.287 (02.12.2026): Teil von Phase 2 vorgezogen – kleine Folge-Geschichten (`CZ_FOLLOW`: Feuer → Wasser, Blitz → Energie …), gewichtete Angriffswahl ohne Wiederholungen (`czPickAct`), Tempo nach Größe (`CZ_SIZE`). Feste Kombo-Folgen (`C.combo`) bleiben offen.
- Gerätetest Phase 1 auf dem Xiaomi offen: Sind Funken/Glas-Sprünge gut sichtbar, ruckelt es bei vielen Glas-Scherben (`CZ_DMG.pieceMax`)?

Weitere Punkte (Stand v3.276, 02.12.2026):
- [ ] **Größenklassen in der Physik** (Andis Idee): Elemente und Bruchstücke nach Größe einordnen (S/M/L/XL) – Gewicht, Flugweite, Drehung, Bruchverhalten, Geräusch, Beben. Andi: „das Verhalten schauen wir uns später nochmal an“.
- [ ] **Spielwiese ausbauen** (v3.277 Prototyp): auf dem Handy testen; ggf. Größen/Texte wählbar, mehrere Szenen speichern.
- [ ] **Bilder klauen / Buchstabensalat / Bildschirm aus** (v3.277) auf dem Handy prüfen.
- [ ] CI-Ergebnis von v3.276/v3.277 prüfen (Andi: Fehler später gemeinsam ansehen).
- [ ] **Neue Animationen (Idee 02.12.):** Bilder auf Knöpfen erkennen und wegschleudern; Buchstaben erkennen und durcheinanderwürfeln – nur bei unbeschädigten Elementen, auch in der Battle Engine.
- [ ] **Geräte-Display kaputt:** Wird Ei/Konsole getroffen, soll der ganze Bildschirm einheitlich aus sein (heute: schwarz am Gerät, abgebrochene Teile zeigen noch das Bild).
- [ ] **Ebenen-Wechsel auf dem Handy prüfen:** Wird Regal/Leiste im Shop nach den Items getroffen? Schwelle `CZ_LAYER.done` (70 %) passend?

## Auf dem Handy prüfen (v3.296 – v3.299, 03.12.2026)

**PXY-Konsole (v3.296)**
- [ ] Knopf „PXY“ in den Update-Funktionen neben „Schoner“ sichtbar, öffnet die Konsole im Vollbild.
- [ ] Handy-App dreht beim Öffnen ins Querformat, nach dem Schließen gilt wieder die eigene Einstellung (auch „Nur Hochformat“).
- [ ] Alle Tasten reagieren (L/R, Steuerkreuz inkl. Diagonalen und Kippen, Nub, △ ○ ✕ □, HOME/SELECT/START); mehrere Finger gleichzeitig.
- [ ] Glas-Reflex beim Neigen: dezent, ruckelt nicht, beruhigt sich beim Halten; mit „Animationen entfernen“ steht er still; Schalter in Einstellungen → Gerät.
- [ ] Akku: nach dem Schließen keine Sensor-/Gamepad-Abfrage mehr (Akku-Verbrauch in Android-Einstellungen nach 10 Min. PXY offen ansehen).
- [ ] Display scharf: Pixel gleich breit, keine verwaschenen Kanten.
- [ ] Zurück-Taste und HOME schließen; dahinter laufen keine Animationen; keine automatischen Fenster über der Konsole.
- [ ] Bluetooth-Gamepad (falls vorhanden) bedient die Tasten.

**PXY-Spiele / Pixel Racing (v3.299)**
- [ ] PXY öffnet mit dem Startbildschirm; ◀ ▶ und L R wechseln zwischen „Pixel Racing“ und „BALD MEHR“; ✕ startet, HOME zurück.
- [ ] Erster Start: Ladebalken, danach Titel; zweiter Start deutlich schneller (Welt bleibt erhalten).
- [ ] Ruckelt es im Rennen? GROB und FEIN vergleichen (Optionen → PIXEL), Handy wird nicht heiß.
- [ ] Gesichter in der Kostüm-Öffnung erkennbar (Startaufstellung, beim Überholen, Blick zurück mit L); Bosse mit Krone.
- [ ] Ton: Motor, Musik und Effekte nur, wenn die App-Töne an sind.
- [ ] Münzen nach dem Rennen landen im Minispiel-Limit; Bestzeit bleibt nach App-Neustart.

**Retro-PC (v3.297)**
- [ ] Titelleiste mit X oben, X schließt; Knöpfe ‹ DESKTOP / GRÜN / AUS unten am Monitor gut lesbar (kein Weiß dahinter).
- [ ] AUS schaltet aus (Knopf wird EIN), roter Netzschalter schaltet ein/aus.
- [ ] Konsole C:\PX> knapp halber Bildschirm; Eingabe mit Handy-Tastatur funktioniert, Desktop-Symbole bleiben scrollbar.
- [ ] Querformat: Gehäuse ohne Rechnerteil, alles passt.
- [ ] Sperren, Einstellungen und Mehr-Kachel funktionieren wie vorher.

**Battle Controller (v3.298)**
- [ ] Rucksack → „Battle Controller“ öffnet das Pad; verschieben, Deckkraft, „_“ und „✕“ gehen; Lage bleibt nach Neustart.
- [ ] ▲ springt, ▲ in der Luft = Doppelsprung, ◀ ▶ halten = laufen und an der Kante hinüberspringen, ▼ fällt eine Ebene.
- [ ] Pixelmonster läuft nicht von selbst weg, solange das Pad offen ist; nach dem Schließen wieder normal.
- [ ] Kategorien KAMPF / MAGIE / AKTION / ITEM wählbar, Liste scrollt; A führt aus; Zerstörung trifft das Element in Blickrichtung und heilt sich.
- [ ] Mit „Zerstörung“ aus (Einstellungen) sind KAMPF/MAGIE gesperrt; mit „Friedliche Animationen“ aus ist AKTION gesperrt.
- [ ] Wurf (ITEM) schleudert das Pixelmonster, es landet sauber; Spielzeug öffnet die Auswahl.
- [ ] Tippen auf das Pad lässt nichts ausweichen/hochnehmen und heilt keine laufende Zerstörung.
