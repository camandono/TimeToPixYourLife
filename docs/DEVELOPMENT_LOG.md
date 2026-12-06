# DEVELOPMENT_LOG – Chronologisches Entwicklungsprotokoll

> Neue Einträge unten anhängen. Zeiten in UTC (Andi: Europe/Berlin = UTC+1). Größere Änderungen nach dem Schema
> 1 Änderungs-ID · 2 Datum · 3 Dateien · 4 Ausgangszustand · 5 Problem · 6 Ursache · 7 Änderung · 8 Begründung · 9 Auswirkungen · 10 Tests · 11 Ergebnis · 12 Risiken.

---

## 05.12.2026 – Überarbeitung „umfassend verbessern“ (Auftrag von Andi, Vollmodus)

**11:48 Analysebeginn.** Ausgangsstand gesichert: Arbeitsbranch `claude/project-thread-p5qhj8` auf Basis von PR 1 (v3.314, Test-Reparatur). `main` bleibt unverändert. `npm ci`, dann volle Suite: 577/577 grün.
**Untersuchte Bereiche:** Projektstruktur (134 JS-Dateien, ~30.000 Zeilen), Regeln und Architektur-Doku, Minispiele (`85-*`, Snake, Stick Bridge, Schnitt, Hopser, Regen), Spielablauf (`startGame`, `gameResult`, `setupGameCanvas`), Fenster-Logik (`openModal`), Spielstand (`defaultState`, Laden), Erfolge, Lint/Build/Workflow, Patch-Dateien und Wrapper.
**Gefundene Probleme:** siehe `docs/IMPROVEMENTS.md` §1 (S-01 … S-13).
**Entscheidung:** zuerst die Minispiele (im Auftrag ausdrücklich genannt, klare Fehler), dann Altlasten.

### C-001 – Spiel-Kern (v3.315, ~12:00)
1. C-001 · 2. 05.12.2026 · 3. neu `src/js/85-spiele-kern.js`; geändert `85-view-games.js`, `85-spiele-stick-bridge.js`, `85-spiele-schnitt-hopser.js`, `85-spiele-snake-lcd.js`, `43-view-pet.js`, `30-state.js`, `src/css/20-readable-layout.css`, Tests, Doku
4. Jedes Spiel mit eigener Schleife, Start sofort, keine Pause, nur Bestwert.
5. Essen fliegt bei Pixel-Regen durch (B-002), Spiele laufen im Hintergrund weiter (B-004), Schleife ohne Sitzungsprüfung (B-003), keine Ziele.
6. Kollision nur auf Endposition; keine gemeinsame Zustandsverwaltung.
7. Spiel-Kern mit Sitzung, `gkNext`, Bereit/Pause, `S.gameStats`, Medaillen, Erfolge; `catchHit`, Tempo-Deckel.
8. Siehe `docs/TECHNICAL_DECISIONS.md` D-001 bis D-003.
9. Alle Fenster-Spiele warten nun auf „Tippen zum Starten“; neues Spielstand-Feld `gameStats` (ohne Migration).
10. `npm run verify`, neue `tests/spiele-kern.test.js`, Screenshots. 11. 583/583 grün (vorher ein Test rot wegen Bereit-Bildschirm → Test angepasst, B-006).
12. Auf echtem Android nicht geprüft (Auto-Pause unter Capacitor).
**12:02** PR 2 geöffnet (Basis PR-1-Branch).

### C-002 – Spielgefühl (v3.316, ~12:05)
1. C-002 · 3. neu `85-spiele-regen.js` (Pixel-Regen aus `85-view-games.js` ausgelagert), `85-spiele-stick-bridge.js`, `85-spiele-schnitt-hopser.js`, `85-spiele-kern.js`, `43-view-pet.js`
4./5. Pixel-Regen monoton, Ausweichen unbelohnt; Stick Bridge ohne Belohnung für Können-Serien; Hopser ohne Rekordbezug.
7. Serie ×2/×3, Herz, Punkt-Anzeigen, Wackeln; Perfekt-Serie; Rekord-Linie; Medaillen-Summe. Medaillen-Schwellen Pixel-Regen 12/35/70.
10./11. 585/585 grün; zwei eigene Testfehler behoben (B-006). 12. Balance auf echtem Gerät nicht gespielt.

### C-003 – Doku Minispiele und Bericht (v3.317, ~12:10)
`docs/24-minispiele.md`, `docs/25-bericht-minispiele-2026-12.md`, Verweise. 585/585 grün.

**12:11** Hinweis des Projekt-Koordinators: Auftrag gilt für das ganze Spiel, weitermachen (Patch-Abbau, tägliche Herausforderung, Arena, UI/UX).
**12:13** Andi schickt den vollständigen Auftrag nach (Doku-Dateien README, CHANGELOG, PROJECT_ARCHITECTURE, GAMEPLAY_SYSTEMS, TECHNICAL_DECISIONS, BUGFIX_HISTORY, TESTING, IMPROVEMENTS, DEVELOPMENT_LOG).

### C-004 – Patch-Abbau Schritt 1 (v3.318, ~12:18)
1. C-004 · 3. `35-care-actions.js`, `46-pet-extras-deco.js`, `71-patches-v2.80.js`, `73-…`, `74-…`, `82-look-editor.js`, `83-…`, `85-view-games.js`, `86-…`, `scripts/lint-baseline.json`, neu `tests/patch-abbau.test.js`
4. 29 Wrapper `window.x = function`. 5./6. Verhalten verteilt auf Original + Nachtrag, schwer nachvollziehbar.
7. 11 Wrapper in die Originalfunktionen gefaltet (`try … finally` bei frühen Ausstiegen). 8. D-004.
9. `moneyModal`/`lookModal`: Extras nur noch bei geöffnetem Fenster (bewusst). 10./11. 590/590 grün.
12. Zentrale Wrapper (`render`, `openModal`, `closeModal` …) bleiben vorerst.
**12:20** GitHub-Workflow „APK bauen“ für den Branch gestartet (Android-Bau prüfen). **~12:35 Ergebnis: grün** – Lint, alle Tests, Capacitor-Android-Bau und APK erfolgreich (Lauf 47519019135, Stand v3.318).

### C-005 – Doku-Dateien nach Andis Vorgabe (v3.319)
`README.md` erweitert, neu `CHANGELOG.md`, `docs/PROJECT_ARCHITECTURE.md`, `docs/GAMEPLAY_SYSTEMS.md`, `docs/TECHNICAL_DECISIONS.md`, `docs/BUGFIX_HISTORY.md`, `docs/TESTING.md`, `docs/IMPROVEMENTS.md`, dieses Protokoll. Entscheidung D-006.

### C-006 – Spiel des Tages (v3.320)
1. C-006 · 2. 05.12.2026 · 3. `85-spiele-kern.js`, `43-view-pet.js`, `30-state.js`, `20-readable-layout.css`, `tests/spiele-kern.test.js`, Doku
4. Keine Tagesmotivation in den Minispielen. 5. Langzeitmotivation fehlt (IMPROVEMENTS V-07).
7. Spiel des Tages mit Ziel nach Können, Bonus 10 Münzen einmal am Tag, Erfolg „Tagesform“. 8. D-007.
9. `gkRecord` liefert zusätzlich `daily`; Tests der Medaillen setzen das Spiel des Tages fest (sonst vom Datum abhängig).
10. neuer Test + Screenshot „Spielen“-Fenster (360×740). 11. 591/591 grün. 12. Ökonomie nur geschätzt, nicht mit `scripts/oekonomie-sim.js` simuliert.

### C-007 – Arena-Prüfung, Listener-Leck, Ergebnis-Fenster (v3.321)
1. C-007 · 2. 05.12.2026 · 3. `45-arena-kampf.js`, `85-view-games.js`, `20-readable-layout.css`, `tests/arena-kampf.test.js`, `tests/spiele-kern.test.js`
4. Arena: Auswahl → Rundenkampf → Ergebnis; Ergebnis-Fenster mit „Nochmal“ ohne Kostenhinweis. 5. resize-Listener-Leck (B-007); „Nochmal“ führte bei leerer Energie nur zu einer Fehlermeldung.
7. Listener vor dem Neuanlegen abmelden; „Nochmal (−10 Energie)“, gesperrt mit Hinweis; Bereit-Schicht lesbarer. 8. D-008.
10. Neuer Arena-Test (vorher rot reproduziert, danach grün), neuer Ergebnis-Test, Screenshot 360×640. 11. 593/593 grün.

### C-008 – Zweite Prüfrunde: Timer und Listener (v3.322)
**Untersucht:** alle `setInterval` und alle `window`/`document`-Listener, die innerhalb von Funktionen angemeldet werden (39 Stellen). **Befund:** ein echtes Leck (Kuscheln, B-008), alle anderen beenden sich selbst oder werden paarweise abgemeldet.
1. C-008 · 3. `61-training-cuddle.js`, neu `tests/listener-lecks.test.js` · 7. Listener meldet sich nach dem Schließen ab · 10./11. Test vorher rot reproduziert, danach grün; volle Suite siehe TESTING.

**~13:15 Abschlusskontrolle:** volle Suite 594/594 grün, Lint ohne neue Altlasten (Wrapper 18), Android-Bau auf GitHub grün (Lauf 47521060662). Abschlussbericht: `docs/25-bericht-minispiele-2026-12.md`.

## 05.12.2026 – Story „Retro-PC bis 3D“, Clean-Quests, Gameboard (Auftrag von Andi, Gesamtprompt)

**14:30 Start.** Arbeitsbranch `claude/project-thread-7pt0pj` auf Basis der Minispiel-Überarbeitung (`claude/project-thread-p5qhj8`, v3.322), weil sich das Gameboard mit `GAME_META`/`S.gameStats` überschneidet.
**K – Konzeptdatei:** `docs/26-story-konzept.md` angelegt (Nummer 26, da 24/25 belegt): Bestand, Entscheidungen, Story, Technik, Animationen, Clean-Quests, Gameboard, vollständige Ideenliste, Status-Tabelle, Fertig-Kriterien, Abgleich mit dem Code, Offene Punkte. Verlinkt in `docs/00`, `docs/README.md`; Regel in `docs/01` §8 ergänzt. Reine Doku, keine Versionsänderung. Lint grün.

### S1 – Story-Tabelle, Freischaltungen, Migration, Namen (v3.323, ~15:20)
1. S1 · 2. 05.12.2026 · 3. neu `src/js/66-saga.js`, `tests/saga.test.js`; geändert `66-pixel-update.js`, `30-state.js`, `43-view-pet.js`, `65-welt-portal.js`, `67-bildschirmschoner.js`, `67-pxy-konsole.js`, `67-pxy-spiele.js`, `69-retro-pc.js`, `src/games/pixel-hopper/game.js` (+ Quelle in `tools/games/pixel-hopper`), Texte in ~25 Dateien, Doku
4. Stufen und Freischaltungen verteilt, PXY/3DPX immer an, alte Namen. 7. `STORY_STEPS`, `storyUnlocked`, `S.saga`, Migration v8, Umbenennungen. 8. D-009.
9. Neue Spieler bekommen Schoner/Port/PXY/3DPX erst mit Update 1/2/3/4; bestehende behalten alles. Update 2 öffnet bis S4 den Port ohne Trojaner-Szene.
10. `npm run verify` 604/604 grün; Plakette im Retro-PC per Playwright bei 360×640, 390×844, 844×390 angesehen. 12. Spiel-Datei `pixel-hopper/game.js` nur im Text geändert (nicht neu gebaut, damit sich der Rest nicht ändert).

### S2 – Intro Kapitel 0 (v3.324, ~16:30)
1. S2 · 2. 05.12.2026 · 3. neu `src/js/86-intro-vm.js`, `src/css/69-retro-pc-intro.css`, `tests/intro.test.js`; geändert `69-retro-pc.js` (`_rpc.intro`, `rpcBootDone`, `rpcExit`, DEV), `86-lifecycle-onboarding.js` (`welcome`), `74-patches-v3.33-v3.50.js` (`appBack`), `tests/helpers/app.js`
4. Erster Start = Willkommen-Fenster. 7. Intro im Retro-PC vor dem Onboarding (B1, B2). 9. Neue Spieler sehen ~12 s Intro (überspringbar); bestehende nie.
10. `npm run verify` 611/611; Playwright-Frames in drei Größen und mit „Bewegung reduzieren“ (Protokoll in `docs/26` §9). Gefunden und behoben: Start-Knopf ohne Funktion (Ei-Sprite ohne Farben warf beim Zeichnen), Intro startete während des Boots vor dem Laden späterer Module (jetzt per setTimeout), halbe Balken-Blöcke, Wortbruch bei 360 px, Text-Überblendung beim Aufdecken.
12. Echtes Handy nicht geprüft (Zoom-Leistung, Töne, Zurück-Taste nativ).

### S3 – Updates am Retro-PC (v3.325, ~17:30)
1. S3 · 2. 05.12.2026 · 3. neu `src/js/69-retro-pc-updater.js`, `src/css/69-retro-pc-updater.css`, `tests/updater.test.js`; geändert `66-pixel-update.js` (`fwModal`, `fwBurn`, `fwInstall`, `fwInstallDone(viaRpc)`, `fwMedium`, Diskette), `69-retro-pc.js` (`_rpc.after`, Programme, `rpcMon(on, opt)`, `rpcTyping`, `rpcExit`, DEV), `43-view-pet.js` (Knopf „Update“), `11-data-sprites.js` (`floppy`), `74-patches-v3.33-v3.50.js` (`appBack`), `69-retro-pc-intro.css` (`.ivm`), `66-pixel-update.css` (altes Fenster entfernt)
4. Update-Fenster + LCD-Animationen. 7. Updater-Programm mit Szenen B3 und Wiedergabe. 8. D-010.
9. Update-Wege führen in den Retro-PC; nach Update 1 kommt statt Fenster die Schoner-Szene. Spieler, die Update 1 schon haben, können sie in der Wiedergabe ansehen.
10. Playwright-Frames hoch/quer/klein/reduziert (Protokoll `docs/26` §9). Gefunden und behoben: Kurzfassung der Schoner-Szene wurde überschrieben, Überspringen über der Prozentzahl, Wortbruch in Karte und Updater bei 360 px.
12. Echtes Handy nicht geprüft (Töne der Laufwerke, Zurück-Taste nativ).

### S4 – Trojaner, Fehl-Update, Port (v3.326, ~18:30)
1. S4 · 2. 05.12.2026 · 3. neu `src/js/66-trojaner.js`, `tests/trojaner.test.js`; geändert `69-retro-pc-updater.js` (Fehl-Szene), `69-retro-pc-updater.css`, `66-saga.js` (`sagaLog`, `sagaOnInstall`), `66-pixel-update.js` (`fwOsTag`, Meldung bei Fehlschlag, `trojanTick`/`trojanLcdDraw` eingehängt, DEV), `69-retro-pc.js` (Konsole, DEV), `86-intro-vm.js` (Logbuch), `95-dev-pixel-menu.js`
4. Update 2 installierte normal und öffnete den Port per Fenster. 7. Fehl-Szene B4, Trojaner-Besuche im Display, Logbuch-Texte. 8. D-011.
9. Spieler mit fälligem Update 2 erleben das Scheitern; wer Update 2 schon hat, kann es in der Wiedergabe ansehen. Der Trojaner besucht nur Spielstände, die Kapitel 2 erlebt haben (`S.saga.trojan`).
10. Playwright hoch/quer/klein/reduziert (Protokoll `docs/26` §9). Behoben: Wortbruch im Paketnamen und Fehlertext, Karte über dem Pixelmonster, quer Karte über dem Port. Zwischendurch hatte ein Hilfsskript die Updater-Datei geleert; aus dem letzten Commit wiederhergestellt und die Änderungen neu eingespielt.
12. Echtes Handy nicht geprüft. Bestehende Spielstände mit `trojan = true` aus Migration v8 (Update 2 schon drauf) bekommen ab jetzt ebenfalls Besuche (erster nach 10 Minuten).

### G1 – Spiele-Register (v3.327, ~19:00)
1. G1 · 2. 05.12.2026 · 3. neu `src/js/85-spiele-register.js`, `tests/spiele-register.test.js`; geändert `85-view-games.js` (Ereignis), `67-pxy-spiele.js` (Ereignis, `scoreKind`/`unit`), `85-spiele-kern.js` (Kommentar)
4. Rekorde nur als `S.stats.bestX`/`S.gameStats` für Minispiele, Ereignis ohne stabile ID. 7. Abgeleitetes Register, einheitliches Ereignis, Zuordnung alter Namen. 8. D-012.
9. Keine sichtbare Änderung (das Gameboard kommt mit G2). Alte Ergebnisse gehen nicht verloren.
10. Alte Titel per Git-Geschichte geprüft: nur „Pixel-Regen/-Schnitt/-Hopser/-Snake/-Pong“ und „Stick Bridge“ kamen je in `gameResult` vor. Ältere Namen vor v3.284 sind im Repo nicht mehr nachweisbar; sie landen notfalls als „alt:…“ im Archiv statt verloren zu gehen.

## 06.12.2026 – Sammelauftrag (Wellen 0–8, Vollmodus)

Branch `claude/project-thread-c68r4p` von main (v3.346). Ausgangslage: `npm run verify` 663/663 grün.

### v3.369 – Regel gegen springende Fenster

Andi: Bei neuen oder geänderten Fenstern ändert sich immer wieder die Fenstergröße. Ursachen aus Changelog und Code gesammelt (v3.344 Messen nach Klassenwechsel, v3.348 Neu-Aufbau statt Umschalten, Start-Fenster-Etikett, v3.367 Bild-Vorschau) und als Regel mit Prüfschritten in `docs/01-regeln.md` §11 festgehalten.

### v3.368 – Doku-Abgleich

Suche nach veralteten Begriffen (Erziehen, Sanduhr, alte Wesen-Namen, alter Repo-Name) und nach neuen Systemen ohne Doku (Dojo, Ausdauer, Freunde, Tagebuch-Seiten, PXY-Wechsel, Zerstörung Shop/Spielzeug, Ruhe hinter Fenstern). Alte Wesen-Namen: keine Treffer mehr. Konzept- und Archiv-Dateien (11, 13, archiv/) bleiben als Historie unverändert.

### v3.367 – K1 Flackern und Grafikfehler (Welle 8)

Messskripte (Playwright + CDP-Screencast) zählten je Fenster Display-Bilder, Animationen, Neubauten und Layout-Verschiebungen. Fünf Funde, alle behoben (B-009). Neue Funktionen `lcdCalm`, `previewStill` (39-vorrang.js), `renderViewSoft` (42-render-shell.js), `horseRecheck` (66-holzpferd.js), neue CSS-Datei `66-ruhe-hinter-fenstern.css`.

### v3.366 – Tagebuch: Vollbild, Ruhe, Blättern, mehrere Bilder (Welle 7)

Neue Dateien `50-tagebuch-seiten.js` (diaryPg, diaryPageRange, diaryPagerHtml/Bind, diaryPageGo, diaryPhx, diaryRawPhotos, diaryOpen) und `51-tagebuch-seiten.css`. `diaryLimit`/#dmore entfernt. openModal entfernt `dfull` beim nächsten Fenster. Kein neues Spielstand-Feld mit Migration: `phx` ist optional (docs/04).

### v3.365 – Besuche und CD-Anlauf

`visitAllowed` (`VISIT_GAP`, `S.visitLast`), `VISIT_CHANCE` 1,5 % je 15-s-Takt. `drawVisitor` gibt an `visitorDraw` (46-freunde-besuch.js) ab: `visitorX` (herein/hinaus), Mimik `guestFace`, Momente über `guestMomentTick(t, 1, _vs)`. `guestLine` ersetzt unbekannte Arten. CSS: `pxycdup` (Parabel per cubic-bezier, endet bei 1134°) und `pxycdfast` (ab 54°, 0,5 s).

### v3.364 – PXY-Wechsel und Dojo-Symbol

`pxyPetPixels()` zeichnet das Pixelmon mit `drawPetCached` an `p.x`/Boden auf eine 80×64-Leinwand (LCD-Raster); Hoch- und Herunterfahren nutzen diese Pixel statt einer zentrierten Vorschau. `pxyPetHoldSet` blendet das Pixelmon im `render` aus (`pxyPetHidden`) und hält es an (`pxyPetHold`). `pxyNeedHome(next)` in `pxyModeSet`/`pxyModeExit` ruft `walkClose('pxy')` und startet den Wechsel nach der Heimkehr. `walkStart` wartet, solange `pxySwitching()`. Neues Sprite `gi`, PXI-Linie `gi`, LCD-Menü-Glyphe `disc`, `NEED_ICON.disc`.

### v3.363 – Freunde einladen

Neue Datei `46-freunde-besuch.js` (`guestInvite`, `guestSend`, `guestsLeave`, `drawGuests`, `guestFace`, `guestMomentTick`, Register `GUEST_MOMENTS`, `guestTap`, `guestBtnHtml`/`guestBind`). Migration 13 (`S.guests`, `S.guestFun`). Hooks: `render` (34-lcd) zeichnet Gäste nach `drawVisitor`, `onLcdDown` fragt `guestTap`, `walkStart` ruft `guestsLeave('port')`, `maybeVisitor` pausiert bei Gästen, `friendsModal` zeigt die Knöpfe.

### v3.362 – Schild und Port-Eintritt

`walkBtnDraw` zeichnet das Schild (`WALK_BTN` 13×16, Mitte x 40), Füllstand = verstrichene Zeit, Farbzonen je Drittel. `walkLcdTap` ruft `walkRecallTap` (Doppeltipp-Fenster `WALK_DBL` 340 ms, sonst `walkRecallAsk`). `walkRoomTick` zeichnet das Pixelmon über `front()` nach dem Port und clippt die zweite Sog-Hälfte auf die Port-Öffnung. PXY-Stil für `.sheet[data-nm=bath|klo]` in `67-pxy-look.css`.

### v3.361 – PXY-Pflegeleisten

`67-pxy-look.css`: `.cleanpanel`/`.poopanel` unter `body.pxypet` neu gestaltet (der helle Innenkasten aus `40-game-world.css` blieb sonst stehen). Klo-Leiste hat die Klasse `poopanel`. `toolPick(title, opts, go, theme)` ruft `themeSheet('bath'|'klo')`. `.bagit b` nutzt `var(--rf, var(--pf))`, weil `--rf` nur in `.sheet.rd` gesetzt ist. `pxyModeBar()` steht in `viewPet` jetzt vor `weakBanner/banners`.

### v3.360 – Shop-Wurf und Spielzeug-Ziel

Neue Datei `65-welt-zerstoerung-spielzeug.js` mit `CZ_DO.shopwurf` und `CZ_DO.spielzeugkick`. Shop-Spielzeug läuft über `outToyAdd` mit `tmp: 1`; `outToys()` filtert es, sobald `czShopToyKeep()` falsch ist, `czShopToySweep()` (alle 2 s aus `otFrame`) räumt die Leinwände mit einer Wolke weg. Zertrümmern setzt `q.brk` (Leinwand unsichtbar) und `q.realT0` (Funkeln beim Wiederkommen). `czPickAct` gewichtet `shopwurf` im Shop ×3 und `spielzeugkick` bei Spielzeug draußen ×2.

### v3.359 – Ausdauer

Neue Datei `61-ausdauer.js` (`stamCalc`, `stamWalkMs`, `stamTrainDone`, `stamHtml`). `stamCalc` rechnet höchstens 150 Tage aus `h.rew[Tag].n` und `S.stamina.tr` nach und merkt sich das Ergebnis, bis sich Tag, Quest-Zähler oder Trainingstage ändern. `walkStart` nutzt `stamWalkMs()`. `EXERCISES` hat nur noch `kraft` und `yoga`, `kzMode(i)` legt die Takte fest.

### v3.358 – Trainingspuppe

`AK_DUMMY` (look `dummy`, neu in `buildFoe`), wird in `akOpen` an die Liste gehängt. `rkIsBoss` ist für die Puppe immer falsch, `rkChoose` lässt den Gegnerzug weg, `rkAdvance` füllt die Puppe unter 20 % wieder auf, `rkRender` zeigt einen Zurück-Knopf. Gewohnheits-HP bleiben unberührt (`rnd: true`).

### v3.357 – Dojo und Alltag pro Woche

`MANNERS` mit `g` (schöner Moment) und `o: [{t, ok, r}]`; `mannersToday` ersetzt durch `mannersWeek` (Woche ab Montag `mnWeek`, fester Tag und Moment je Woche per `mnHash`, Verlauf `recent`), `mannersDue`, `mnOpts` (feste Mischung je Woche). Alter Stand (`manners.day/done`) wird beim ersten Aufruf auf die Woche umgestellt, Zähler bleiben. `DISC_ACTS` und `MN_GOOD` entfallen. Titel `Dojo` (Bereich pixel, Thema disc bleibt über `discModal`).

### v3.356 – Welle 5 Schritt 3

`atkArenaMoves` + `ATK_ARENA`/`ATK_POW`/`ATK_CD` in 61-kampfschule.js. In 45-arena-rundenkampf.js: `RK_SET_N`, `rkAvailMoves`, `rkDefaultSet`, `rkSetIds`, `rkSetMoves`, `rkSetPut`; `rkPetMoves` = Rempler + Set. `rkDraw` zeichnet keine HP-Zahlen/Chips mehr, sondern ruft `akHud`. In 45-arena-kampf.js: `akPick` neu (+ `akPickKeep` ohne Springen), `AK_K = 2` mit `akBig` (ganzzahlige Vergrößerung), `akPos` angepasst, Abstand `IW * .46`, DOM-Anzeige `akHud`/`akHudPlace`, Canvas-Balken und Namen entfernt.

### v3.355 – Welle 5 Schritt 2

Neue Dateien `61-kampfschule.js` (ATK_CATS, ATK_NAMES, atkState/atkOpen/atkOutOk/atkCode, Oberfläche ksRender/ksPick/ksKey/ksResult, Bühne ksStage, atkPotion) und `65-welt-zerstoerung-lernen.js` (CZ_DO heilregen/aura/flammenwand/dornen, czHealAround). Die alte Trick-Schule (TRICKS, trickPick … trickButtons) ist aus 61-training-cuddle.js entfernt; `trickIdlePool` nutzt jetzt gelernte Attacken. `czNextAct` nimmt die Größen aus `CZ_SIZE` (keine Kopie mehr) und filtert den Pool mit `atkOutOk`, ebenso der Ersatz-Versuch und `btEntries`. Migration 12 legt die neuen Felder an. PXI-Symbole bomb, sword, drop ergänzt.

### v3.354 – Welle 5 Schritt 1

`MANNERS` in 61-training-cuddle.js neu (24 Einträge), `MN_GOOD` wird aus `a === 'lob'` abgeleitet. `mannersToday` löscht `manners.live`, wenn die ID nicht mehr existiert. `discModal` setzt `S.ui.discTab` bei jedem Öffnen auf `tricks` (oder `manners` bei wartendem Moment). Die Kampfschule zeigt noch die alten Tricks, die Attacken kommen in Schritt 2.

### v3.353 – C3 Jo-Jo

`assets/toys/jojo.svg` neu (alle Kreise auf x = 256, Schnur senkrecht), `node scripts/spielzeug-bilder.js` erzeugt `src/js/65-welt-spielzeug-art.js` neu. Bewegung (`79-toy-tap.js`, `OT_MASS`) unverändert, sie war nicht die Ursache. Konzept für den Rest von Welle 5 liegt Andi zur Bestätigung vor.

### v3.352 – Welle 4b

`pxyModeExit`/`pxyShutDraw`/`pxyShutSwitch`/`pxyShutEnd` in 67-pxy-modus.js (Knopf `pxyend` ruft `pxyModeExit`; `pxyModeSet(false)` bleibt sofort, z. B. für Tests). `pxyReattach` hängt Boot- und Shut-Canvas bei Neuzeichnen ins neue `#lcdslot`. Neue Datei `src/js/67-pxy-hintergruende.js` (SVG-Quellen, ~66 KB).

### v3.351 – Welle 4a

Neue Datei `src/css/67-pxy-politur.css` (lädt nach 67-pxy-look/-modus). `moreSort`/`MORE_ORDER` in 81-view-more.js, `DEV_INFO` + Klick-Handler in 43-view-pet.js, PXI-Symbole für Schritte/Wetter in 67-pxy-design.js. Kontrast-Scan per Playwright (alle Textknoten in #view/#nav gegen den nächsten deckenden Hintergrund).

### v3.350 – Welle 3 (J1–J9)

`qcCatIc` in 44-view-quests-clean.js (pxCatIcon bei pxLook), `#projq` neben Favoriten, `ckEditRow` + Editor im habitModal (sync liest `.ckin` + offene Eingabe). Stil in 44-quests-clean.css (Abschnitt v3.350) und 60-quest-hud.css (Checklisten-Editor Pixel). Emoji aus `todField`, `projPicker`, Erinnerung und Archivieren entfernt.

### v3.349 – Welle 2 (H1–H4)

Look-Reiter dreigeteilt, `lookPatRow` neu, `.lkfold`-Pfeil ohne `margin-left:auto` (zwei Auto-Ränder hatten den Kasten mittig gesetzt). Onboarding: `eggModal`, `profileModal`, `starterQuests` (zwei Ebenen, Inhalt wird getauscht + `hydrate`), `askReminders`, `permModal` (PERMS jetzt `[id, icon, name, text, farbe]`). Alte `.permrow/.permfoot`-Optik entfällt im Fenster. Shop: `.shopsup` → `.shopcats`. Messung per Playwright: scrollHeight = clientHeight bei allen Einführungs-Fenstern außer „Es ist geschlüpft“ (E-40).

### W1 – Shop und Gerät & Design (v3.348)
1. F1–F8 · 3. neu `src/js/84-geraet-design.js`, `src/css/68-geraet-design.css`, `tests/geraet-design.test.js`; geändert `80-view-shop.js` (`SHOP_SUPER`), `12-data-items.js`, `71-patches-v2.80.js` (Sticker je Gerät, `stkShopHtml`), `74-…` (`designSheet` entfernt, `pbgBack` 'design', Shop-Fotos raus), `75-…` (`ownStkProcess`, Verschieben), `43-view-pet.js` (`deviceMarkup` 5. Parameter), `84-view-settings.js`, `30-state.js` (v11), CSS `67-pxy-modus.css`
4. Shop mischte Gerät-Sachen; G&D baute bei jeder Auswahl neu; PXY ohne Sticker; Rand pixelig.
6. F1: im Browser und mit Touch-Emulation (Foto wählen, speichern, Anzeige) fehlerfrei – Ursache auf Android nicht nachstellbar, Rückfrage an Andi. F7 PXY: CSS `body.pxymode … [class*=stklayer]{display:none}` und nur zwei Fächer (egg/console).
10. Playwright 390×844 und 844×390: Shop, G&D, Klappen/Auswahl (0 px Versatz gemessen), PXY-Sticker setzen → neu laden → bleibt, Ei getrennt; eigener Sticker mit Stern-Form.

### W0 – Namen (v3.347)
1. E1 · 3. `13-data-monster-lines.js`, `73-patches-v3.24-v3.38.js`, `78-wesen-fuchs-robo.js`, `78-wesen-urzeit-haufen.js` (Kommentar), `23-creatures.js`, `67-3dpx-viewer.js`, `46-pet-extras-deco.js`, Spiele-Bündel `src/games/*/game.js` + Quelle `tools/games/pixel-racing/src/*`, Doku 02/03/10, `src/README.md`
7. Reines Umbenennen, Schlüssel bleiben. In `docs/10` stand bei `spross` fälschlich „Baumwesen“ – jetzt „Pilz“.
10. Suche nach den alten Namen: nur noch Changelog-Historie und Archiv.

### N3 – Sprungfeder (v3.346, 06.12.)
1. Nachtrag · 2. 06.12.2026 · 3. geändert `99-dev-pixel-shellfx.js` (neu `shxSpringFront`), `99-dev-pixel-xfx-power.js` (`pfxPwrUnder`)
4. Feder lag seitlich als Zickzack in der Fassung. 7. Andi: „Sprungfeder falsch herum“ – jetzt Spirale, die zum Betrachter heraussteht.
9. Nur Grafik. 10. Playwright-Ausschnitt bei 7,2 s und 7,6 s der Animation „power“ (Konsole) angesehen.

### N2 – PXY-Modus digital (v3.345, ~21:30)
1. Nachträge · 2. 05.12.2026 · 3. geändert `43-view-pet.js` (Reihenfolge `updFnList`, PXY-Leiste über den Bedürfnissen, Symbole/Anzeigen im Modus), `46-pet-extras-deco.js` (Erleben-Symbole), `67-pxy-modus.js` (`pxyModeBar` aufklappbar), `67-pxy-design.js` (`PXI`, `pxIcon`, `pxCatIcon`, `pxLook`), CSS `67-pxy-look.css`, `67-pxy-modus.css`
4. Pixel-Symbole und Pixel-Balken auch im PXY-Modus; Leiste im Bedürfnis-Kasten. 7. Andis Wünsche; Pflege-Symbole bleiben (Andi: benutzerfreundlich).
9. Nur im PXY-Modus sichtbar. Nichts fällt weg.
10. Playwright 390×844: Bedürfnisse zu/auf mit Hinweis, Pflege-Tasten, Erleben, Entwicklung, Charakter.

### N1 – Andis Nachträge nach dem Merge (v3.344, ~20:10)
1. Nachträge · 2. 05.12.2026 · 3. neu `67-pxy-design.js`, `67-pxy-look.css`, `tests/pxy-design.test.js`; geändert `86-intro-vm.js` (`introWait`), `90-loop-boot.js`, `67-pxy-modus.js` (`pxypet`, CD-Startzustand), `74-patches-v3.33-v3.50.js` (`designSheet`: Knopf PXY), `30-state.js` (Migration v10), `40-ui-helpers.js` (Messung vor dem Klassenwechsel), `44-view-quests-clean.js` (`qcModalMark`), `44-view-quests.js`, `70-patches-v2.60-v2.83.js`, CSS `44-quests-clean.css`, `67-pxy-modus.css`, `69-retro-pc-intro.css`
4. Pixel-Reiter flimmerte vor dem Intro; PXY-Stil nur am Gerät; keine PXY-Gestaltung; Quest-Fenster nur im Pixel-Stil; CDs kurz sichtbar; Fenster sprangen. 7. Andis Wünsche, Messfehler in `openModal` als Ursache des Springens (D-017).
9. Neuer Knopf „PXY“ in „Gerät & Design“ ab Update 3. Nichts fällt weg.
10. Playwright 390×844: Pixel-Reiter im PXY-Look, Design-Fenster, Clean-Fenster, CD-Deckkraft je Frame, Mess-Skript für Sprünge in allen Einstellungs-Unterseiten (vorher bis 93 px, jetzt 0 px außer am Seitenende und wenn ein Schalter Inhalt ein-/ausblendet).

### A3 – Andis Audit-Entscheidungen (v3.343, ~19:40)
1. Nach dem Audit · 2. 05.12.2026 · 3. geändert `66-pixel-update.js` (Preise), `33-simulation-xp.js` (Schutz raus, Pause bei `pxyActive`), `67-pxy-konsole.js` (`simulate` vor dem Öffnen), `67-pxy-modus.js`, `43-view-pet.js` (Pflege-Knöpfe bleiben), `85-view-games.js` (Fokus-XP), Texte, Doku 26/27/21/09
4. Schutz-Regel, teure Disketten, hohe Fokus-XP. 7. Andis Vorgaben (D-016), Fokus-Wert nach eigenem Ermessen (≈ 2–3 Quests).
9. Pixelmon im PXY-Modus wieder verwundbar; Pflege-Knöpfe dort sichtbar. Nichts fällt weg.
10. Rechnung: Disketten aktiv 1,0–2,1 Tage, gelegentlich 2,4–5,1 Tage Münzen.

### A2 – Story-Tempo und „Pixel OS“ (v3.342, ~19:20)
1. Nach dem Audit · 2. 05.12.2026 · 3. geändert `66-pixel-update.js` (`minDay`, `fwPlayDay`, `fwWaitDays`, Fälligkeit), `69-retro-pc-updater.js` (Anzeige), Schreibweise in 5 Dateien, Tests
4. Updates kamen zu früh. 7. Mindest-Spieltage (D-015), Schreibweise nach O9.
9. Updates kommen später, das Pixelmon wächst gleich schnell. Nichts fällt weg.
10. Rechnung zeigt Update-Tage aktiv 3/12/35/70/90.

### A – Abschluss-Audit (v3.341, ~00:10)
1. Abschluss-Audit · 2. 05./06.12.2026 · 3. neu `docs/27-abschluss-audit.md`, `tests/audit-kurve.test.js`; geändert `67-pxy-modus.js` (`pxySafeAt`), `60-focus-snake.js` (Limit-Text)
4. Kein Gesamtbild der Belohnungen. 7. Rechnung als Test aus den echten Code-Werten, damit sie bei jeder Änderung mitläuft.
9. Zwei kleine Fehler behoben; Balance nur als Vorschlag.
10. Ergebnis: Spiel ist etwa doppelt so schnell wie das Zielbild in docs/26 §8 (FAQ „3–4 Monate“ passt zum Code).

### S7 – Finale Kapitel 5 (v3.340, ~23:40)
1. S7 · 2. 05.12.2026 · 3. geändert `69-retro-pc-updater.js` (Finale, Logbuch dpx/finale), `69-retro-pc.js` (DEV-Knopf), CSS, `tests/pxy-modus.test.js`
4. Update 5 hatte keine Szene, Logbuch-Kataloge „dpx“/„finale“ wurden nie geschrieben. 7. Story-Szene ohne Ausbruch, Ausbruch nur als DEV-Knopf.
9. Neue Szene, nichts fällt weg. Neues Flag `S.saga.flags.finaleScene` (vorhandenes Objekt).
10. Playwright 390×844, 844×390, 360×640 und reduziert, Bildserien siehe §9.

### S6 – 3D-Scan bei Update 4 (v3.339, ~23:10)
1. S6 · 2. 05.12.2026 · 3. geändert `69-retro-pc-updater.js` (B10, `UPD_SCENES.upd_dpx`), `69-retro-pc.js` (DEV-Knopf), CSS, `tests/pxy-modus.test.js`
4. Update 4 hatte keine Szene, 3DPX-Knopf war schon an Update 4 gekoppelt. 7. Scan als Voxel-Zeichnung auf Canvas (ohne three.js, startet sofort).
9. Neue Szene, nichts fällt weg. Neues Flag `S.saga.flags.dpxScene` (vorhandenes Objekt).
10. Playwright 390×844, 844×390, 360×640 und reduziert, Bildserien siehe §9.

### S5c – Gaming-Room (v3.338, ~22:40)
1. S5c · 2. 05.12.2026 · 3. neu `67-pxy-gaming-room.js`; geändert `67-pxy-modus.js` (Knopf in der Leiste, Ende mit dem Modus), `43-view-pet.js` (`pxyroom`, Einhängen in `bindView`), CSS
4. Spiele nur über das Vollbild. 7. Kleine Szene im Display, echter Knopf über dem gemalten Bildschirm.
9. Neuer Knopf im PXY-Modus, nichts fällt weg. Kein Speicherfeld.
10. Playwright 390×844, 844×390, 360×640 (reduziert); Klick auf den Bildschirm öffnet die PXY im Hochformat und klein geprüft.

### S5b – Echte CDs, Hochfahren, CD-Laufwerk (v3.337, ~22:00)
1. S5b · 2. 05.12.2026 · 3. geändert `67-pxy-modus.js` (B6–B8), `67-pxy-modus.css` (CDs, Umbau), `69-retro-pc-updater.js` (B5, `UPD_SCENES.upd_pxy`), `69-retro-pc.js` (Laufwerk im Gehäuse, DEV-Knopf), `39-vorrang.js` (Rang „scene“ beim Hochfahren), `docs/21-pxy-konsole.md`
4. CDs waren flache graue Scheiben; Update 3 hatte keine eigene Szene. 7. Andis Wunsch „CDs richtig realistisch mit Glitzer“ umgesetzt; Szenen nach §4 B5–B8.
9. Sichtbar schöner, nichts fällt weg. Ein neues Flag `S.saga.flags.cdScene` (in vorhandenem Objekt, keine Migration nötig).
10. Playwright 390×844, 844×390, 360×640 und reduzierte Bewegung, Bildserien siehe §9 in docs/26.

### S5a – PXY-Modus: Design und Schutz (v3.336, ~21:00)
1. S5a · 2. 05.12.2026 · 3. neu `67-pxy-modus.js`, `67-pxy-modus.css`, `tests/pxy-modus.test.js`; geändert `33-simulation-xp.js` (`pxySafeAt` in `stepSim`), `42-render-shell.js` (`pxyModeSync` in `renderNav`), `43-view-pet.js` (Knopf PXY schaltet den Modus, Leiste statt Pflege)
4. PXY war nur Vollbild-Konsole. 7. Eigener Modus mit eigener Schutzregel statt `petPause` (Bedürfnisse sinken weiter).
9. Ab Update 3 sieht die App im Modus moderner aus; das Pixelmon ist dort geschützt. Nichts fällt weg, Konsole bleibt unter „Spiele“.
10. Playwright 390×844, 844×390, 360×640 mit reduzierter Bewegung angesehen; Kette, Aufdruck und Knöpfe des Geräts ausgeblendet, CD-Namen lesbar gemacht. Clean-Quests im Modus geprüft (unverändert).

### R1c – Holzpferd (v3.335, ~20:15)
1. Ideen-Runde 1 · 2. 05.12.2026 · 3. neu `66-holzpferd.js`, `66-holzpferd.css`, `tests/holzpferd.test.js`; geändert `95-dev-pixel-menu.js` (DEV-Knöpfe)
4. Trojaner nur im Display und Logbuch. 7. Kleine Suche über 12 Orte mit Mini-Belohnung, ohne XP.
9. Ab Kapitel 2 taucht gelegentlich ein Holzpferd auf. Nichts fällt weg.
10. Playwright 390×844 (Shop, Gameboard, Pixel-Reiter, Fund, Wegspringen) und 844×390 (reduzierte Bewegung) angesehen; Lage über der Reiter-Leiste behoben. Auslegung „nie in Fenstern“: siehe D-014.

### R1b – Build-Log (v3.334, ~19:45)
1. Ideen-Runde 1 · 2. 05.12.2026 · 3. neu `66-build-log.js`, `tests/build-log.test.js`; geändert `66-pixel-update.js` (`buildTick` in `fwTick`), `69-retro-pc.js` (Desktop-Karte), `69-retro-pc-logbuch.js` (gelesen-Markierung), CSS
4. Kein Wochenbericht außer dem Wochenrückblick-Fenster. 7. Bericht im Retro-PC-Ton, gleiche Datenquelle `weekStats`.
9. Sonntags ab 18 Uhr erscheint still ein Bericht. Nichts fällt weg.
10. Playwright 390×844, 844×390 angesehen; Karte war zu hoch (schob die Programme unter die Konsole) – auf eine Zeile verkleinert.

### R1a – System-Logbuch (v3.333, ~19:20)
1. Ideen-Runde 1 · 2. 05.12.2026 · 3. neu `69-retro-pc-logbuch.js`, `69-retro-pc-logbuch.css`, `tests/logbuch.test.js`; geändert `66-saga.js` (Kataloge, `sagaLogTrim`), `69-retro-pc.js` (Programm `log`), `69-retro-pc-updater.js` (Update-Start), `33-simulation-xp.js` (Meilenstein)
4. `S.saga.log` wurde seit S4 geschrieben, aber nirgends angezeigt. 7. Programm „Logbuch“ am Retro-PC, Kapitel-Schutz beim Kürzen.
9. Neues Symbol „Logbuch“ auf dem Retro-PC-Desktop. Nichts fällt weg.
10. Playwright 390×844 und 844×390 angesehen; Wörter brachen mitten im Wort um (geerbtes `word-break`) – behoben.

### Q4 – Clean-Quest Feinschliff (v3.332, ~18:50)
1. Q4 · 2. 05.12.2026 · 3. geändert `44-view-quests-clean.js` (Fokus-Rückgabe), `44-quests-clean.css` (44-px-Ziele), `84-view-settings.js` (Schalter), `tests/quests-clean.test.js`
4. Clean nur im DEV-Pult. 7. Schalter für alle in den Einstellungen; Zugänglichkeit gemessen statt geschätzt (Playwright misst alle Knöpfe, Test prüft Kontraste aus dem CSS).
9. Spieler können jetzt zwischen Pixel und Clean wählen. Standard bleibt Pixel.
10. Fokus ging nach Tastatur-Abhaken verloren, wenn die Gruppe zuklappte – jetzt Überschrift als Ersatzziel.

### Q3 – Clean-Quest Rest-Funktionen (v3.331, ~18:20)
1. Q3 · 2. 05.12.2026 · 3. geändert `44-view-quests-clean.js`, `44-quests-clean.css`, `77-repeat-skip.js` (Wisch-Bindung auch für `.qc-card`), `tests/quests-clean.test.js`
4. Clean ohne Checkliste, Wischen, Mini-Quests, Siege, Schonmodus. 7. Alles über die bestehenden IDs/`data-*` und `bindQuests` – keine zweite Logik.
9. Clean hat jetzt den Funktionsumfang des Pixel-Reiters. Pixel-Ansicht unverändert.
10. Playwright 390×844, 844×390, 360×640 (reduzierte Bewegung), Schonmodus + wenig Energie, Wischen vor/nach dem Loslassen angesehen.

### Q2 – Clean-Quest Filter und Gruppen (v3.330, ~17:50)
1. Q2 · 2. 05.12.2026 · 3. geändert `44-view-quests-clean.js`, `44-quests-clean.css`, `44-view-quests.js` (`questSort` 'proj', `#qcfilt` in `bindQuests`), `71-patches-v2.80.js` (`viewQuestsByProject` nutzt `questSort`), `tests/quests-clean.test.js`
4. Clean zeigte nur Kategorien/Liste ohne Filter. 7. Filter, Projekte, Fristen, Archiv, Einklappen – alles über die vorhandenen `S.ui`-Felder und `bindQuests`.
9. Pixel-Ansicht unverändert. Einklapp-Zustand gilt in beiden Ansichten.
10. Playwright 390×844, 844×390, 360×640 (reduzierte Bewegung) in sechs Zuständen angesehen; zwei Fehler gefunden und behoben (Knopf-Innenabstand, Querformat-Kopf).

### Q1 – Clean-Quest Grundgerüst (v3.329, ~17:20)
1. Q1 · 2. 05.12.2026 · 3. neu `44-view-quests-clean.js`, `44-quests-clean.css`, `tests/quests-clean.test.js`; geändert `44-view-quests.js` (`questFilter`/`questSort`), `42-render-shell.js` (Weiche), `30-state.js` (Feld + Migration v9), `75-patches-v3.51-v3.64.js` (Reiter-Symbol), `95-dev-pixel-menu.js` (Schalter)
4. Nur Pixel-Quest-Reiter. 7. Zweite Ansicht im Clean-Design mit derselben Logik; Filter/Sortierung aus einer Quelle, damit beide nie auseinanderlaufen.
9. Für Spieler unverändert (Standard „pixel“). Filter, Gruppierung und Einklappen bleiben in `S.ui`.
10. Playwright 390×844, 844×390, 360×640, reduzierte Bewegung angesehen. Archiv, Fristen-Farben, Mini-Quests, Siege, Schonmodus kommen in Q2/Q3.

### G2 – Gameboard (v3.328, ~19:20)
1. G2 · 2. 05.12.2026 · 3. geändert `85-spiele-register.js` (Gameboard-Baustein), `50-quest-calendar-diary-stats.js` (Bereich „Spiele“); neu `src/css/85-gameboard.css`
4. Spiele-Ergebnisse nur im Spielen-Fenster und als Zähler „Minispiele“ unter Pflege. 7. Eigener Bereich mit Rekord, Verlauf, Runden, Archiv.
9. Neuer Knopf „Spiele“ in der Statistik. Nichts fällt weg.
10. Playwright 390×844 und 844×390 (Kopf, Gruppen, Archiv offen) angesehen. Medaillen vorläufig gezeigt (O4).

