# TECHNICAL_DECISIONS – Wichtige technische Entscheidungen

> Jede Entscheidung mit Ausgangsproblem, Lösung, Begründung, Alternativen und Auswirkungen. Neue Einträge unten anhängen, alte nicht löschen.
> Ältere Grundsatzentscheidungen (ein Skript ohne Module, Spielstand-Migrationen, Release-Schalter, Vorrang-Regel) stehen in `docs/02-architektur.md` und `docs/01-regeln.md`.

## D-001 – Gemeinsamer Spiel-Kern statt Einzellösungen (v3.315)
- **Ausgangsproblem:** Fünf Minispiele mit je eigener Bildschleife (`requestAnimationFrame`), ohne Pause, ohne „Bereit“, mit nur einem Bestwert. Eine Schleife (Pixel-Regen) prüfte nicht, ob ihr Fenster noch offen ist.
- **Lösung:** `src/js/85-spiele-kern.js`. Sitzungen (`GK.tok`), Bildplanung über `gkNext(loop)`, Bereit-/Pause-Schicht als DOM-Element über dem Canvas, Zeitversatz `GK.off`, Statistik `S.gameStats` und Medaillen.
- **Begründung:** Ein Ort für Zustandswechsel macht Pause/Neustart/Schließen für alle Spiele gleich zuverlässig. Die Spielregeln (Andis Prototypen) bleiben unangetastet.
- **Alternativen:** (a) Pause in jedes Spiel einzeln einbauen – fünffacher Code, gleiche Fehler fünfmal. (b) Spiele komplett neu schreiben mit Zustandsmaschine – großes Risiko, verliert das bestehende Spielgefühl. Beide verworfen.
- **Auswirkungen:** Spiele rufen `gkNext` statt `requestAnimationFrame`. `startGame` und `gameResult` öffnen bzw. beenden die Sitzung. Tests müssen erst die Bereit-Schicht antippen.

## D-002 – Pause über DOM-Schicht und Zeitversatz (v3.315)
- **Problem:** Die Spiele rechnen `dt = ts - last`. Eine Pause würde danach einen Zeitsprung erzeugen.
- **Lösung:** Während Bereit/Pause ruft `gkNext` die Schleife nicht auf; danach bekommt sie `ts - GK.off`, wobei `GK.off` die Pausendauer aufsummiert. Das erste Bild wird immer gezeichnet, damit hinter „Bereit?“ das Spielfeld zu sehen ist.
- **Alternative:** Text auf das Canvas malen (80×100 Pixel) – schlecht lesbar, keine Tippfläche. Verworfen.

## D-003 – Medaillen-Bonus einmalig und außerhalb des Tagesdeckels (v3.315)
- **Problem:** Die Ökonomie (`docs/09` §18) deckelt Spiel-Münzen auf 40 am Tag; neue Belohnungen dürfen das nicht aushebeln.
- **Lösung:** Bonus 5/10/20 Münzen nur beim ersten Erreichen einer Medaille je Spiel. Insgesamt höchstens 5 × 35 = 175 Münzen.
- **Alternative:** Bonus bei jedem Rekord – unbegrenzt ausnutzbar. Verworfen.

## D-004 – Patch-Abbau durch Falten der Wrapper in die Originalfunktion (v3.318)
- **Problem:** 29 `window.x = function`-Wrapper in `70–76` ändern Funktionen „von außen“. Wer die Originalfunktion liest, sieht das Verhalten nicht.
- **Lösung:** Den Nachtrag in die Originalfunktion schreiben und den Wrapper löschen. Wo die Originalfunktion früh endet, aber der Wrapper trotzdem lief, sichert `try … finally` dasselbe Verhalten.
- **Begründung:** Kleine, einzeln prüfbare Schritte mit eigenem Test (`tests/patch-abbau.test.js`) statt eines großen Umbaus der Patch-Dateien.
- **Verworfen:** Ganze Patch-Dateien auf einmal zurückfalten (hohe Regressionsgefahr wegen versteckter Abhängigkeiten über die Ladereihenfolge).
- **Bewusst offen gelassen:** Wrapper um `render`, `openModal`, `closeModal`, `scrollTo`, `renderNav`, `petSay`, Spielzeug-Physik, Dev-Menü – zentrale Funktionen mit Ketten aus mehreren Wrappern; erst mit eigenen Tests angehen.

## D-005 – Ein Branch, ein PR, ein Commit je Version (05.12.2026)
- **Problem:** Der Auftrag verlangt Zwischenstände; die Arbeitsumgebung erlaubt nur einen Arbeitsbranch.
- **Lösung:** PR 2 sammelt alle Etappen, jede als eigener Commit mit eigener Versionsnummer und Changelog-Eintrag. So bleibt jeder Schritt einzeln nachvollziehbar und rückgängig zu machen.

## D-007 – Spiel des Tages ohne festen Tages-Zufall (v3.320)
- **Problem:** Eine Tages-Herausforderung soll motivieren, ohne die Ökonomie zu sprengen und ohne alle Spiele umzubauen.
- **Lösung:** Ein Spiel pro Tag (Hash aus dem Datum), Ziel aus dem eigenen Rekord (70 %, Bronze bis Gold), 10 Münzen einmal am Tag.
- **Verworfen:** Gleicher Zufallswert für alle an einem Tag („Seed“). Dafür müssten alle fünf Spiele `Math.random`/`rnd` durch einen eigenen Zufallsgenerator ersetzen; ohne Online-Vergleich bringt das kaum Mehrwert.
- **Ökonomie:** höchstens 10 Münzen am Tag zusätzlich, nur bei Erfolg; das Ziel wächst mit dem Können.

## D-008 – Arena bleibt außerhalb des Spiel-Kerns (v3.321)
- **Problem:** Vorschlag V-08 war, die Arena in den Spiel-Kern (Pause, Statistik) zu holen.
- **Befund:** Der Rundenkampf ist zugbasiert; nichts passiert ohne Eingabe, Pause ist unnötig. Zustände (`intro → menu → act → over`, Finale) sind sauber getrennt, Eingaben nur in `menu` möglich, der Sieg wird genau einmal gewertet, Belohnung einmal je Tag und Gegner.
- **Entscheidung:** nicht einbinden. Stattdessen den gefundenen echten Fehler (resize-Listener-Leck, B-007) beheben.

## D-006 – Neue Doku-Dateien als Einstieg, bestehende Doku bleibt Quelle (v3.319)
- **Problem:** Andi wünscht `README.md`, `CHANGELOG.md` und `docs/PROJECT_ARCHITECTURE.md` usw.; das Projekt hat bereits nummerierte Doku (`docs/00–25`). Doppelte Inhalte würden auseinanderlaufen.
- **Lösung:** Die neuen Dateien fassen zusammen und verweisen auf die Detail-Dateien. `docs/08-changelog.md` bleibt das vollständige Versionsarchiv (der Lint prüft dort die Version); `CHANGELOG.md` im Hauptordner fasst zusammen und verweist darauf.

## D-017 – Fenster-Anker vor dem Klassenwechsel messen (v3.344)
- **Problem:** Beim Neuzeichnen eines offenen Fensters entfernte `openModal` zuerst die Klasse `rd` (lesbare Schrift) und maß dann die Lage des angetippten Elements. Danach setzte `readable()` die Klasse wieder – das Fenster sprang um den Höhenunterschied (Einstellungen: 44–93 px).
- **Lösung:** Scroll-Stand und Anker (`modalAnchorGet`) werden gemessen, bevor Klassen am Blatt geändert werden.
- **Folge:** Sprünge bleiben nur, wo Inhalt wirklich weg- oder dazukommt (Seitenende, Schalter blendet Bereich aus).

## D-016 – PXY: Pause im Vollbild statt Schutz im Modus (v3.343)
- **Problem:** Der Schutz „im PXY-Modus nie krank, kein Verlust“ erlaubte ein Dauer-PXY ohne Folgen (Audit, Vorschlag 3).
- **Lösung (Andi, 05.12.2026):** Im Modus gilt die normale Simulation, Pflege-Knöpfe bleiben. `simulate` hält an, solange `pxyActive()` (Querformat-Vollbild offen) – wie `S.petPause`; `pxyOpen` rechnet vorher bis jetzt. `pxySafeAt` und `flags.pxySince` entfallen.
- **Folge:** Wer die App mit offenem Vollbild schließt, bekommt die Zeit bis zum nächsten Start normal berechnet (das Vollbild ist nach dem Neustart zu).

## D-015 – Story-Tempo über Mindest-Spieltage statt langsamerer Entwicklung (v3.342)
- **Problem:** Das Audit (docs/27) zeigt: Updates kommen etwa doppelt so schnell wie das Zielbild (Update 1 am 1.–2. Tag).
- **Lösung:** `STORY_STEPS[].minDay` (3/12/35/70/90); `fwTick` macht ein Update erst fällig, wenn Stufe und Spieltag (`fwPlayDay`, Tag 1 = `S.created`) erreicht sind. `STAGE_XP` bleibt, damit sich das Wachsen des Pixelmons und bestehende Stände nicht ändern.
- **Entschieden:** Andi am 05.12.2026 (Entscheidungskarte, Option „Mindest-Tage zusätzlich“). Ohne `S.created` und im Entwicklermodus keine Wartezeit.

## D-014 – Holzpferd: „nie in Fenstern“ heißt „in keinem Fenster außer den genannten Orten“ (v3.335)
- **Problem:** §6.3 nennt 12 Orte, darunter Statistik, Tagebuch, Erfolge, Einstellungen, Hotel, Fotoalbum und Gameboard – das sind in der App Fenster. Gleichzeitig steht dort „nie in … Fenstern“.
- **Lösung:** Die genannten Orte sind ausdrücklich erlaubt, jedes andere Fenster (Quest anlegen, Spiele, Bestätigungen, Tutor …) nicht. Erkannt wird der Ort über den Fenstertitel (`modalTitle`), die Reiter (`S.ui.tab`) und den Retro-PC-Zustand (`_rpc`). Öffnet sich über dem Pferd ein anderes Fenster, verschwindet es beim nächsten Takt leise (ohne Belohnung, zählt als Tageserscheinung).
- **Bestätigt:** Andi am 05.12.2026 („ja passt“).

## D-013 – Clean-Quests: eine Quelle für Filter und Sortierung (v3.329)
- **Problem:** Die Clean-Ansicht muss dieselben Quests in derselben Reihenfolge zeigen. Filter (`qf`) und Sortierung standen inline in `viewQuests`; eine Kopie würde irgendwann abweichen.
- **Lösung:** `questFilter(k)` und `questSort(k, 'cat'|'list')` in `44-view-quests.js`; `viewQuests` und `viewQuestsClean` rufen beide auf. Die Clean-Karten nutzen dieselben `data-q`/`data-inc`/`data-dec`/`data-edit`-Attribute, darum bindet `bindQuests` beide Ansichten ohne zweite Logik. Die Weiche sitzt nur in `renderView`. Akzent = Linienfarbe, schrittweise um 8 % abgedunkelt, bis der Kontrast zu `QC_BG` ≥ 4,5 : 1 ist (damit auch weiße Schrift auf dem Akzent).

## D-012 – Spiele-Register abgeleitet, Altdaten beim Lesen zuordnen (v3.327)
- **Problem:** Das Konzept nennt ein `GAME_REGISTRY`; `GAME_META` (Minispiele) und `PXY_GAME_LIST` gibt es schon. Alte Spiel-Ereignisse haben nur einen Titel.
- **Lösung:** `gameRegistry()` leitet die Einträge aus beiden Listen plus `GAME_RETIRED` ab – ein neues Spiel bleibt ein Eintrag an der gewohnten Stelle. Entfernte Spiele kommen nicht in `GAME_META`, weil dort jeder Schlüssel bei Medaillen, „Allrounder“ und Spiel des Tages zählt. Alte Ereignisse werden beim Lesen über `GAME_ALIAS` zugeordnet statt per Migration: nichts wird umgeschrieben, Fehler in der Tabelle lassen sich später ohne Datenverlust korrigieren.

## D-011 – Fehl-Update 2 zählt als installiert (v3.326)
- **Problem:** Das Konzept sagt „S.fw.ver steigt nicht normal“. Bleibt `ver` aber bei 1, wäre Update 2 für immer fällig (Virus nach 3 Tagen) und Update 3 nie erreichbar.
- **Lösung:** Die Szene läuft als Fehlschlag, im Spielstand gilt Update 2 trotzdem als erledigt (`ver = 2`). Der Unterschied steckt nur in der Anzeige: `fwOsTag()` hängt „· BESCHÄDIGT“ an, Pixel-OS-Version bleibt 1.0 (`STORY_STEPS[1].os`). Port und Trojaner setzt wie bisher `sagaOnInstall`.

## D-010 – Updates nur noch über den Updater am Retro-PC (v3.325)
- **Problem:** Die Story (Kapitel 1) verlangt Brennen und Installieren am Retro-PC. Es gab aber vier Einstiege (Symbol im Zimmer, Shop, Rucksack, Mehr) ins kleine Update-Fenster und die Animationen liefen im Geräte-LCD.
- **Lösung:** `fwModal()` bleibt der eine Einstieg und öffnet jetzt `updOpen()` (Programm „Updater“). `fwBurn`/`fwInstall` fragen zuerst `updBurnScene`/`updInstallScene`; nur wenn es die nicht gibt (Einzeltest lädt nur `66-pixel-update.js`), laufen die alten LCD-Animationen. Logik, Preise und Schonfrist bleiben in `66-pixel-update.js`. Freischalt-Szenen hängen über `STORY_STEPS[].scene` an `UPD_SCENES`.
- **Folge:** Datenträger immer 5¼″-Diskette. Während einer Szene ist der Retro-PC nicht verlassbar, nur überspringbar – so bleibt nie ein halber Zustand.

## D-009 – Story-Tabelle und eigenes Objekt `S.saga` (v3.323)
- **Problem:** Stufen, Preise und Freischaltungen der Pixel-Updates standen verstreut (`FW_STAGES` usw., `ver >= 1/2` in drei Dateien, PXY/3DPX immer an). Die Story „Retro-PC bis 3D“ braucht eine Stelle, an der Zwischenupdates und neue Zuordnungen ohne Umbau gehen.
- **Lösung:** `STORY_STEPS` in `66-pixel-update.js` (dort, weil die alten Konstanten daraus abgeleitet werden und der Test `pixel-update` die Datei allein lädt). Freischaltung nur über `storyUnlocked(key)` (`66-saga.js`). Story-Zustand in `S.saga`, weil `S.story` schon das Story-Buch ist.
- **Bestandsschutz:** Migration v8 setzt `flags.keep_<key>` statt die Regel aufzuweichen; die Regel selbst bleibt sauber an der Tabelle.

## D-018 – PXY-Wechsel nur mit dem Pixelmon im Gerät (v3.364, Andi)
- **Ausgangsproblem:** Die Ein-/Ausschalt-Animation lief losgelöst vom echten Pixelmon; kurz waren zwei Pixelmon zu sehen. War das Pixelmon draußen, passte die Animation gar nicht.
- **Lösung:** `pxyNeedHome(next)` holt das Pixelmon zuerst über den Port zurück (`walkClose('pxy')`), danach läuft die Animation mit den echten Pixeln an der echten LCD-Position (`pxyPetPixels`); das echte Pixelmon ist währenddessen ausgeblendet und eingefroren (`pxyPetHold`).
- **Begründung:** Andi wollte die Regel appweit, nicht nur in der Animation.
- **Alternativen:** Wechsel sperren, solange das Pixelmon draußen ist – wäre für den Spieler ein unverständliches „geht nicht“.
- **Auswirkungen:** Während des Wechsels startet kein Ausflug (`pxySwitching`).

## D-019 – Ruhe hinter Fenstern statt Einzelkorrekturen (v3.367, K1)
- **Ausgangsproblem:** Unruhe/Flackern bei Fenstern mit Display-Vorschau. Messung: hinter jedem Fenster liefen Display und 9–15 Dauer-Animationen weiter, dazu ein Komplett-Neubau etwa jede Minute.
- **Lösung:** Eine zentrale Regel: Solange `body.mopen`, zeichnet `renderLoop` nicht (`lcdCalm`) und CSS-Animationen in `#app`/`nav` pausieren. Regelmäßiges Auffrischen baut nur bei geändertem HTML neu (`renderViewSoft`).
- **Begründung:** Ein Ort statt vieler Einzelschalter je Animation; „paused“ statt „none“, damit beim Schließen nichts springt.
- **Alternativen:** Display hinter Fenstern nur verlangsamen – bleibt unruhig. Jede Animation einzeln an Fenster koppeln – fehleranfällig.
- **Auswirkungen:** Fenster, die bewusst das echte Display zeigen wollen, markieren sich mit `data-lcdlive`. Spiel-Logik läuft unverändert weiter.
