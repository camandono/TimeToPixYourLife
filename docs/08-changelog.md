# Changelog – PixelYou

> Archiv der Versionshinweise „Neu in vX.Y". Einträge werden im selben Commit wie die Code-Änderung und die Versionsnummer-Erhöhung (`APP_VERSION` in `src/js/01-runtime.js`) ergänzt. Alle Aussagen stammen direkt aus den Patch-Dateien (`src/js/7x-patches-*.js`).

---

## v3.369 – Regel: Fenster dürfen nicht springen (Doku) (06.12.2026)

- Neue verbindliche Regel `docs/01-regeln.md` Abschnitt 11 (Andis Wunsch): warum Fenster ihre Größe ändern (Höhe folgt dem Inhalt, Fenster steht unten), 8 typische Ursachen mit bewährter Lösung, Prüfschritte für jedes neue oder geänderte Fenster.
- Neuer Leitfaden `docs/28-benutzerfreundlichkeit.md` (Andis Wunsch): alle Punkte, die bisher in jedem Prompt standen (Fenster, 44-px-Tippflächen, reduzierte Bewegung, Ruhe, Ei/Konsole/PXY, Querformat, Einstellungen pro Gerät, PXY-Look, keine Emojis in der Pixelwelt, Texte, Datensicherheit, Prüfschritte). Gilt auch ohne Erwähnung im Auftrag.
- Verweise in der Abgabe-Checkliste (Abschnitt 6, Punkte 9 und 10) und im Einstieg `docs/00-kai-lesen-erst.md`.
- Kein Code geändert außer der Versionsnummer.

## v3.368 – Doku-Abgleich zum Abschluss des Sammelauftrags (06.12.2026)

- Alle `docs/` gegen den Stand v3.367 geprüft (Andis Wunsch). Aktualisiert: GAMEPLAY_SYSTEMS (neuer Abschnitt Sammelauftrag), PROJECT_ARCHITECTURE (Ruhe hinter Fenstern, neue Schnittstellen), TECHNICAL_DECISIONS (D-018 PXY-Wechsel, D-019 Ruhe hinter Fenstern), TESTING (109 Dateien, 718 Tests), 09-algorithmen (Dojo statt Erziehen), 12-welt-ausflug (Schild-Farben, PXY-Regel, Sanduhr als Altstand), 16-register (CZ_DO/CZ_SIZE, MANNERS, EXERCISES, RK_MOVES), 21-pxy-konsole (PXY-Look, Leiste, Wechsel, CD-Anlauf), 22-arena (Set, Puppe, Attacken), 03/04/99 (Dojo-Bezeichnung, Handy-Prüfliste), 14-arbeitsprotokoll (Sammelauftrag, Hinweis zum alten Repo-Namen).
- Kein Code geändert außer der Versionsnummer.

## v3.367 – Ruhiger und flüssiger: Flackern und Grafikfehler (Welle 8, K1) (06.12.2026)

- Erst gemessen (Bild-für-Bild-Aufnahme, Neuzeichnen, Neubauten, Animationen), dann behoben – Liste mit Ursache und Fix in docs/BUGFIX_HISTORY.md B-009.
- Hinter offenen Fenstern steht das Display still und alle Dauer-Animationen pausieren (`lcdCalm`, `66-ruhe-hinter-fenstern.css`).
- Die Pixel-Ansicht wird beim regelmäßigen Auffrischen nur noch neu gebaut, wenn sich etwas geändert hat (`renderViewSoft`).
- Geräte-Vorschau in Einstellungen und Gerät & Design als Canvas statt nachladendem Bild (kein Aufblitzen).
- Holzpferd verschwindet sofort, wenn ein anderes Fenster aufgeht.
- Aussehen- und Anprobe-Vorschau stehen bei „Bewegung reduzieren“ und im Hintergrund.

## v3.366 – Tagebuch im Vollbild, Blättern, mehrere Bilder (Welle 7, G1–G4) (06.12.2026)

- G1: Tagebuch und Schreibseite öffnen im Vollbild (`.sheet.dfull`, Sicherheitsabstände für Notch/Gestenleiste, Kopf bleibt beim Scrollen oben, Schließen-Knopf 44 px).
- G2: Solange das Tagebuch offen ist (`diaryOpen()`), keine Sprechblasen (auch keine erzwungenen), keine Töne (Vibration wie in der Ruhezone, unabhängig von quietEdit), `screenCovered()` meldet verdeckt.
- G3: Das Buch zeigt eine Woche oder einen Monat statt endloser Liste. ‹ › blättert und springt über leere Zeiten, Datumsfeld springt direkt, Wischen links/rechts blättert. Frisch geöffnet = neueste Seite; Zurück aus dem Schreiben bleibt auf der Seite.
- G4: Bis zu 4 Bilder je Eintrag aus der Galerie (Mehrfachauswahl). Hauptbild `ph`, weitere in `phx`; im Buch als Bildergitter, im Editor einzeln entfernbar. Bilder liegen in `S.photos` und sind damit in der Sicherung.

## v3.365 – Seltene, lebendige Besuche; CD läuft an wie eine echte (06.12.2026)

- **Andi (Besuche):** Zufällige Besuche kommen seltener: höchstens einer alle 2 bis 3 Tage, vorher bis zu zwei am Tag. Der Gast läuft von links herein, hat Mimik (schaut, blinzelt, lacht, winkt), tröstet das Pixelmon, wenn es traurig, krank oder hungrig ist, gähnt abends und hat ab und zu einen gemeinsamen Moment mit ihm. Am Ende läuft er wieder hinaus, statt einfach zu verschwinden. Antippen begrüßt ihn wie bisher.
- **Andi:** Freunde aus älteren Spielständen mit einer Pixelmon-Art, die es nicht mehr gibt, werden als aktuelle Art gezeichnet.
- **Andi (PXY-CDs):** Die gewählte CD startet im bisherigen Tempo und beschleunigt in 2,4 Sekunden gleichmäßig auf 0,5 Sekunden je Umdrehung, ohne Sprung beim Übergang.

## v3.364 – PXY-Wechsel mit dem echten Pixelmon, Defender-Schild, Dojo-Symbol (06.12.2026)

- **Andi (PXY-Wechsel):** Die Ein- und Aus-Animation geht jetzt vom echten Pixelmon aus: gleiche Stelle im Display, gleiche Stimmung, gleiches Outfit. Die Animation liegt deckungsgleich über dem Display, und solange sie läuft, ist das Pixelmon im LCD unsichtbar und bleibt stehen. Es gibt nie mehr zwei Pixelmon gleichzeitig.
- **Andi (Regel in der App):** Den PXY-Modus gibt es nur mit Pixelmon im Gerät. Ist es draußen, holt der Port es zuerst zurück, dann läuft der Wechsel. Das gilt für Ein- und Ausschalten und für jeden Weg dorthin. Während des Wechsels bleibt der Port zu.
- **Andi (Schild):** Das Schild hat die breite Form eines Defender-Schilds, zweifarbig geteilt. Die ganze Füllung hat die Farbe der Phase: erst rot, dann ganz gelb, am Ende ganz grün mit Haken.
- **Andi (Dojo):** Neues Symbol für das Dojo, überall in der App: ein Kampfanzug mit Gürtel (Pflege-Knopf, Bedürfnis-Blase, LCD-Menü, PXY).
- Freundebuch: Die Knöpfe stehen in allen Karten auf gleicher Höhe.

## v3.363 – Freunde einladen und gemeinsame Momente (06.12.2026)

- **D1:** Im Freundebuch steht bei jedem Freund „Einladen“. Er kommt ins Display und bleibt bis 21 Uhr. Wer nach 19 Uhr einlädt, hat ihn bis zum nächsten Abend. Höchstens zwei Freunde gleichzeitig, nur drinnen. Die Gäste schauen, blinzeln, lachen und winken, lösen aber selbst nichts aus. Antippen: Der Freund winkt zurück. „Nach Hause“ schickt ihn heim. Geht das Pixelmon durch den Magischen Port hinaus, gehen die Freunde nach Hause. Freunde sind nie traurig.
- **D2:** Ab und zu haben Pixelmon und Gast einen kurzen gemeinsamen Moment: Herzchen, Jubeln, Abklatschen, Kichern oder Winken. Das gibt höchstens fünfmal am Tag +2 Laune, sonst ändert sich nichts.
- Solange Gäste da sind, kommt kein zufälliger Besuch dazu.

## v3.362 – Port: Schild statt Sanduhr, echter Eintritt; PXY-Auswahlfenster; Belohnungen-Link (06.12.2026)

- **I1:** Eintritt in den Magischen Port wirkt echter. Das Pixelmon steht jetzt vor dem Port und verschwindet beim Einsaugen in der Port-Öffnung. Vorher lief es erst dahinter und sprang beim Einsaugen plötzlich nach vorn.
- **I2 (Andi):** Die Sanduhr ist durch ein **Schild** ersetzt, mitten im Display und nur solange das Pixelmon draußen ist. Es ist erst farblos und füllt sich mit der Zeit von unten: rot, dann gelb, oben grün. Ist es voll und grün, schließt sich der Port. In der letzten Minute blinkt der Rand. **Doppelt tippen** (Schild oder Port) holt das Pixelmon sofort zurück, **einmal tippen** fragt nach.
- **Andi (PXY):** Die Auswahlfenster „Womit baden?“ und „Aufräumen – womit?“ sind im PXY-Modus dunkel im PXY-Stil.
- **Andi (Shop):** Die grüne Überschrift „Belohnungen“ ist weg. Belohnungen ist jetzt ein kleiner Link-Knopf rechts, klar anders als die Bereichs-Kacheln (Tippfläche weiter 44 px).

## v3.361 – PXY: Baden, Klo und PXY-Leiste sauber; Belohnungen-Knopf schlichter (06.12.2026)

- **Andi (PXY):** Die Bade- und Klo-Leiste unter der Konsole war im PXY-Modus nicht lesbar (helle Schrift auf hellem Kasten). Beide haben jetzt einen eigenen dunklen PXY-Stil mit farbigem Kopf (Bad türkis, Klo braun), gut lesbarer Schrift und 44 px hohen Knöpfen.
- **Andi (PXY):** Die Leiste mit Gaming-Room, Spiele und PXY beenden steht jetzt direkt unter der Konsole, vor den Hinweisen, mit Abstand und sicher über dem Konsolenschatten.
- Die Auswahl-Fenster „Womit baden?“ und „Aufräumen – womit?“ haben eigene Themen (Badfliesen, Holzdielen) wie Füttern und Medizin, und ihre Beschreibungen sind nicht mehr in übergroßer Pixelschrift.
- **Andi (Shop):** „Belohnungen“ ist ein kleiner, schlichter Knopf neben der Überschrift statt einer breiten, fetten Kachel.

## v3.360 – Shop-Wurf und Spielzeug als Ziel draußen (06.12.2026)

- **C1:** Ist das Pixelmon draußen und der Shop-Reiter offen, greift es sich sichtbare Artikel. **Spielzeug** wirft es richtig hinaus: es liegt dann draußen wie zugeworfenes Spielzeug, kostet nichts und gehört dir nicht. Verlässt du den Shop-Reiter oder endet der Ausflug, verschwindet es wieder. Bei allen anderen Artikeln fliegt nur das Bild heraus, Aufräumen holt es zurück. Liegt dasselbe Spielzeug schon draußen oder sind schon fünf draußen, fliegt nur das Bild, damit nie ein echtes Spielzeug verdrängt wird.
- **C2:** Spielzeug, das draußen liegt, ist jetzt ein Angriffsziel. Das Pixelmon hüpft hin und zertrümmert es, Splitter fliegen in den Farben des Spielzeugs. Nach gut zwei Sekunden taucht es funkelnd und heil wieder auf. Nichts geht verloren.
- Spielstand-Doku (docs/04) um die Felder aus Welle 5 ergänzt.

## v3.359 – Ausdauertraining: Kraftzirkel, Yoga und Ausdauer (06.12.2026)

- **B1:** Hanteln und Seilspringen sind jetzt ein Spiel, der **Kraftzirkel**: 12 Wiederholungen, immer zwei Hantel- und zwei Seil-Takte im Wechsel. Treffer in Folge bauen eine Combo auf, alle 5 Treffer wird es schneller. Yoga bleibt. Keine Emojis mehr in den Meldungen.
- **B2 (Andi):** Neue **Ausdauer** (0–100). Fitness-Quest +2 (höchstens 3 am Tag), jede andere Quest +0,5 (höchstens +2 am Tag), Wochenziel 15 Quests +5, Kraftzirkel oder Yoga +1 am Tag, ein Tag ganz ohne Quest −1. Jeder Punkt verlängert die Zeit draußen um 0,6 Minuten, also bis zu 60 Minuten mehr (insgesamt bis 70). Die Ausdauer wird aus dem Verlauf berechnet, zurückgenommene Haken zählen also nicht. Anzeige oben im Training.
- Training: Übungs-Knöpfe gut lesbar, im Querformat nebeneinander, Trainingsbühne passt ins Querformat.

## v3.358 – Trainingspuppe in der Arena (06.12.2026)

- **Andi:** In der Arena-Auswahl steht neben den Gegnern immer eine **Trainingspuppe**. Sie greift nie an und fällt nie um: Unter 20 % Leben wird sie neu gestopft. Es gibt keine Belohnung und keinen Gewinner. So kann man Attacken, Abklingzeiten und Zustände in Ruhe ausprobieren. „◀ Zurück zur Auswahl“ im Kampfmenü und das ✕ führen jederzeit hinaus.
- Kampfmenü: Das Rucksack-Emoji beim Item-Knopf ist durch ein Pixel-Zeichen ersetzt.

## v3.357 – Dojo statt Erziehen, Alltag einmal pro Woche mit passenden Antworten (06.12.2026)

- **Andi:** „Erziehen“ heißt jetzt **Dojo** (Knopf und Fenster), die Reiter heißen „Attacken lernen“ und „Alltag“.
- **Andi:** Ein Alltags-Moment kommt nur noch **einmal pro Woche** an einem zufälligen Tag (vorher drei am Tag). Vorher steht dort: „Diese Woche passiert noch etwas.“ Die Meldung erscheint nur an diesem Tag und nur einmal. Die letzten 8 Momente kommen nicht gleich wieder.
- **Andi:** Statt der immer gleichen Knöpfe (Loben, Ermahnen, Ablenken …) hat jeder Moment **drei eigene Antworten**, die zur Szene passen, jede mit eigener Reaktion. Danach steht die Erklärung und bei falscher Wahl die bessere Antwort. Richtig: Disziplin +8 und +10 Münzen.

## v3.356 – Sammelauftrag Welle 5, Schritt 3: Arena mit Attacken-Set, Kampfwerten und größerem Kampfbild (06.12.2026)

- **A5:** In der Kampfschule gelernte Attacken gelten auch in der Arena, zusätzlich zu den Attacken der Rasse. Stärke nach Stufe: Schaden 12/17/22, Heilung 18/23/28 %, mit passenden Zuständen (z. B. Feuer brennt nach, Eis verlangsamt, Natur vergiftet). Die Boss-Sets bleiben unverändert.
- **A6:** Das Auswahlfenster ist neu aufgebaut: Gegner mit Leben, Angriff und Abwehr, darunter die Kampfwerte deines Pixelmons (Leben, Angriff, Abwehr, Volltreffer) und das Attacken-Set mit 4 Plätzen. Platz antippen, dann darunter eine Attacke wählen (Rasse bis zur aktuellen Stufe oder aus der Kampfschule). Der Pixel-Rempler ist immer zusätzlich dabei. Das Set wird gespeichert; ohne Wahl gibt es ein sinnvolles Standard-Set. „KAMPF!“ bleibt unten immer sichtbar. Querformat: zweispaltig.
- **A7:** Im Kampf stehen Pixelmon und Gegner weiter auseinander und sind doppelt so groß. Name, Stufe, Lebensbalken mit Zahl und Zustände stehen in einer großen Anzeige über dem Bild statt klein in der Ecke.

## v3.355 – Sammelauftrag Welle 5, Schritt 2: Attacken lernen in der Kampfschule (06.12.2026)

- **A3:** Die Kampfschule lehrt jetzt 22 Attacken in 9 Kategorien (Heilen, Feuer, Bomben, Schneiden, Blitz & Energie, Eis & Wasser, Wucht & Wind, Natur, Magie & Chaos) statt Sitz, Pfote & Co. Jede Attacke hat Stufe 0–3 (Sterne). In einer Kategorie wird die nächste Attacke erst lernbar, wenn die vorige gelernt ist. Draußen setzt das Pixelmon Lern-Attacken erst ein, wenn sie gelernt sind und der Port offen ist; Bilder, Buchstaben, Kritzeln, Farbe, Schraube, Kratzer, Funken, Pixelstaub und Sanft bleiben frei. Gilt auch für den Battle Controller. Vier neue Attacken draußen: Heilregen, Schutz-Aura, Flammenwand, Dornenfalle.
- **A2:** Das Merkspiel wird mit jeder Stufe schwerer: Code 4/5/6 Zeichen, Zeigezeit 1,6/1,2/0,9 s, 3/4/5 Runden bis zur nächsten Stufe, ab Stufe 3 mit vierter Taste D. Pro Attacke zählen höchstens 3 gewonnene Runden am Tag.
- **Andi (Bild):** Die Kampfschule zeigt einen Boxring mit Trainingspuppe, der Kopf des Erziehen-Fensters eine Dojo-Holzwand mit Lampion und rotem Gurt statt der Tafel, der Grund helle Matten statt Schulheft-Linien.
- Shop: Trick-Trank heißt Kampf-Trank (+25 % auf alle lernbaren Attacken), Trick-Pfeife heißt Kampf-Pfeife (schneller lernen).
- Spielstand Schema 12: `pet.atk`, `pet.atkDay`, `pet.rkSet`, `stamina` (Arena-Set und Ausdauer folgen in den nächsten Schritten).

## v3.354 – Sammelauftrag Welle 5, Schritt 1: Kampfschule vorne, neue Alltag-Momente (06.12.2026)

- **A4:** Im Erziehen-Fenster steht die Kampfschule (bisher „Trick-Schule“) jetzt als erster Reiter und ist beim Öffnen gewählt. Wartet gerade ein Alltags-Moment, öffnet das Fenster wie bisher dort.
- **A1:** Alle 18 kindlichen Benimm-Momente sind ersetzt durch 24 neue Momente mit Erwachsenen-Humor, strikt jugendfrei (z. B. WLAN-Passwort geändert, siebenmal Schlummern, Topf „weicht nur kurz ein“, Brief vom Amt). Antworten und Ablauf bleiben (3 Momente am Tag). Ein noch wartender Moment aus der alten Liste wird verworfen, damit das Achtung-Symbol nicht hängen bleibt.

## v3.353 – Sammelauftrag Welle 5 (vorgezogen): Jo-Jo draußen (06.12.2026)

- **C3:** Das Jo-Jo sah in der Außenwelt falsch aus. Ursache: Die Vorlage `assets/toys/jojo.svg` zeigte zwei Kreise nebeneinander (blau und pink) mit einer Schnur schräg nach unten – das wirkte wie zwei Bälle. Neu gezeichnet als ein Jo-Jo von vorn: Scheibe mit pinkem Ring, Achse in der Mitte, Schnur mit Fingerschlaufe nach oben. Das Bild ist unten bündig, liegt also beim Aufprall, Hochnehmen und Werfen richtig auf dem Boden. Im Zimmer bleibt die Pixel-Fassung.

## v3.352 – Sammelauftrag Welle 4b: Herunterfahren der PXY, drei PXY-Hintergründe (06.12.2026)

- **L1:** „PXY beenden“ fährt jetzt mit kurzer Animation herunter (etwa 1,9 s), spiegelverkehrt zum Hochfahren: Das Pixelmon zerfällt in Pixel, das PXY-Logo blinkt kurz auf, das Gerät klappt zu, und im gewohnten Gerät (Ei oder Konsole) setzen sich dieselben Pixel wieder zum Pixelmon zusammen. Beim Hoch- und Herunterfahren wird der aktuelle Stand verwendet (Stimmung, Outfit, Farben). Antippen, Esc oder App-Wechsel brechen sauber ab; „Bewegung reduzieren“ = ohne Animation. Wird der Reiter zwischendurch neu gezeichnet, läuft die Animation im neuen Display weiter (galt auch fürs Hochfahren).
- **L11:** Ursache des Wechsel-Fehlers: Das alte Fenster „Gerät & Design“ hat die PXY-Kacheln nie mit einer Aktion verbunden (`pxyDesignBind` wurde nicht aufgerufen) – Antippen tat nichts, auch nicht „Standard“. Mit dem Neubau in v3.348 behoben, jetzt per Test abgesichert. Neu: drei selbst gezeichnete Hintergründe (Vektorgrafik): Neon-Stadt, Kosmos, Tiefsee. Sie ersetzen die Platzhalter 1–3 (gespeicherte Wahl bleibt), Platzhalter 4 entfällt (→ Standard). Austausch jederzeit in `src/js/67-pxy-hintergruende.js`.
- **L9:** Status: Die digitale LED-Bedürfnisleiste ist seit v3.345 gebaut (leuchtende Segmente, Ziffern in Monospace) – entspricht der gewünschten Richtung, keine Änderung nötig.

## v3.351 – Sammelauftrag Welle 4a: PXY-Feinschliff, „Mehr“-Reihenfolge, Erklärungen in „Entwicklung“ (06.12.2026)

Bestand geprüft (v3.344/3.345): LED-Bedürfnisleiste, PXY-Tasten-Optik der Pflege-Knöpfe und moderne Symbole waren schon da; Schritt-/Wetter-Stil griff nur in der Kopfleiste, nicht über dem Gerät.

- **L2:** Schrittzähler und Wetter über dem Gerät im PXY-Look (Karte, Systemschrift, Linien-Symbole statt Emoji) – Ei, Konsole, Querformat.
- **L3:** Pixel-Reste im PXY-Modus modernisiert: Neuigkeiten-Punkte und Zahlen an den CDs (rund, leuchtend), Achtung-Marke an Pflege-Knöpfen (rund, kein Blinken), Aufräumen-Knopf im Display, Kopf „Update-Funktionen“, Meldungen (Toasts), Status-Punkt der Bedürfnisse. Gefundene Stellen: `#nav .dot/.num/.ddot`, `.act.arc.hot:after`, `.toytidy`, `.updfnhead`, `.toast`, `.nstat i`, `.stepchip/.wxchip` in `.devtop`.
- **L4:** Ursache: Die Lach-Blase nach dem Bluescreen (`.lcdbubble`) hatte keine eigene Schriftfarbe und erbte im PXY-Modus das helle PXY-Weiß (Kontrast 1,2 : 1) und lag zusätzlich über der normalen Sprechblase. Jetzt dunkle Schrift für alles im Display, Sprechblase pausiert solange, Emoji entfernt. Kontrast-Scan aller Texte im PXY-Pixel-Reiter: keine Stelle mehr unter 3 : 1 (auch „Spiele“-Knopf und LV-Pille nachgeschärft).
- **L5:** Konsole, PXY-Leiste und alle Kästen im Pixel-Reiter haben eine gemeinsame Breite (die der Konsole), auch im Querformat (vorher 372 / 456 / 480 px).
- **L6:** Nur der Aufdruck der CD dreht sich (1,6 s pro Umdrehung), Schale, Spiegelung und Beschriftung stehen still. Bewegung reduzieren = still.
- **L7:** „Mehr“: PX-OS vor System, System ganz unten; darin Daten · Firewall / Hilfe & FAQ · Einstellungen (alle Modi).
- **L8:** Runde Kästen nur noch im Pixel-Reiter des PXY-Modus; „Mehr“ bleibt eckig (Regel griff vorher für jeden Reiter).
- **L10:** Pflege-Knöpfe dick wie das Steuerkreuz: Kunststoff-Verlauf, hohe Kante, beim Drücken tiefer mit Farblicht.
- **K2:** Pflege-Symbole werden nach ihrem sichtbaren Inhalt zentriert (Glühbirne saß 1 Pixel links; galt in allen Darstellungen).
- **K3:** „Entwicklung“: Antippen einer Anzeige (Stufen, XP-Leiste, Digitalanzeige, nächste Form, alle Kacheln) erklärt sie in einer Infozeile fester Höhe; keine neuen Knöpfe.
- Shop: gewählter Bereich mit dunkler Schrift (Kontrast).

## v3.350 – Sammelauftrag Welle 3: Clean-Quests „sauber, aber deutlich“ (06.12.2026)

Status vorab geprüft: „Neue Quest“ war seit v3.344 schon farbig (J2 erledigt); Stern grau, Schalter-Knopf eckig, Kategorien nur als Punkt, „Projekt anlegen“ nur im Filter.

- **J1:** Kategorie-Köpfe kräftig: Farbfläche, Rand links in Kategoriefarbe, Symbol-Kachel. Quests darin sanft in derselben Farbe (leichte Tönung, farbiger Rand links).
- **J3:** Favoriten-Stern gelb (Knopf, Markierung an der Quest, Fenster „Als Favorit merken“).
- **J4:** Gewählte Segmente (Alle/Offen/Erledigt, Art, Rang, Tageszeit) in Akzentfarbe mit weißer Schrift; gewählte Kategorie in ihrer eigenen Farbe; ungewählte ruhiger.
- **J5:** Quest-Fenster ohne Emoji (Tageszeit, Projekt, Erinnerung, Archivieren); Kontrast-Test unverändert grün.
- **J6:** „Als Favorit merken“-Schalter rund wie ein System-Schalter (grün, runder Knopf).
- **J7:** Neuer Knopf „Projekte“ direkt neben „Neue Quest“ und „Favoriten“.
- **J8:** Checkliste beim Anlegen/Bearbeiten als eine Zeile je Punkt mit Entfernen-Knopf und Hinzufügen-Zeile (Enter oder „+ Punkt“), in Pixel- und Clean-Fenster. Bestehende Checklisten bleiben unverändert nutzbar; ein noch nicht bestätigter Punkt wird beim Speichern mitgenommen.
- **J9:** Clean-Ansicht: Kategorie-Symbole im modernen PXY-Stil (wie „Charakter“), in der Liste und in „Neue Quest“ – im PXY-Modus und auch ohne, weil Clean grundsätzlich keine Pixel-Grafik zeigt.

## v3.349 – Sammelauftrag Welle 2: Aussehen, „Es ist geschlüpft“, Einrichtung, Onboarding (06.12.2026)

- **H1:** Aussehen & Outfit hat drei eigens gestaltete Reiter: Monster (Name, Farben, Muster, lila), Klamotten (Outfit-Teile, pink), Zimmer (gelb). Je Reiter Symbol, Name und Kurzinfo; auf schmalen Handys Symbol über dem Namen.
- **H4:** Muster-Leiste lesbar: sechs kleine Knöpfe mit gezeichneter Muster-Vorschau (CSS, kein Emoji) und Namen in normaler Schrift, eine Reihe. Farbkasten bei Körper- und Augenfarbe sitzt ganz rechts direkt vor dem Pfeil – gleich im Schlüpf-Fenster und in Aussehen & Outfit.
- **H2/H3:** Einrichtung und Onboarding ohne Scrollen (geprüft 390×844 und 360×740): Ei-Auswahl als kleines Raster mit Beschreibungszeile und Bestätigen; Profil mit Name/Geburtstag nebeneinander und Schlafzeiten in einer Zeile; Quest-Auswahl in zwei Ebenen (3×3-Kategorien, dann 8 Vorlagen mit Zurück, Fenster wird nur einmal geöffnet); Erinnerungen und Freigaben sachlich wie System-Einstellungen (Zeilen mit Symbol-Kachel, Uhrzeit und Schalter bzw. „Erlauben“). Neue Datei `src/css/68-einrichtung.css`.
- **Shop (Andi-Rückmeldung zu Welle 1):** Keine großen Obergruppen-Karten mehr – alle Bereiche als kleine farbige Knöpfe sofort sichtbar, unter einer schmalen Überschrift je Obergruppe.
- **F1:** Andi bestätigt: Die Knöpfe im Shop gingen nicht; durch den Umzug nach Gerät & Design behoben.

## v3.348 – Welle 1: Shop und Gerät & Design (06.12.2026)

- **Shop = reiner Shop (F8):** drei Obergruppen über den Bereichen: **Pixelmon** (Essen, Spielzeug, Outfit, Spezial), **Zuhause & Gerät** (Zuhause, Deko, Upgrades, Gerät), **Belohnungen**. Der zuletzt gewählte Bereich je Obergruppe bleibt (`S.ui.shopLast`). In „Zuhause“ und „Gerät“ führt eine Karte nach Gerät & Design.
- **Gerät & Design neu (F2–F5):** eigene Datei `84-geraet-design.js` (vorher in `74-…`). Alle Bereiche klappbar (`dsFold`), klappen an Ort und Stelle; Auswahl markiert nur um – das Fenster wird nicht neu aufgebaut und springt nicht. Reihenfolge: Gehäuse, Display, Display-Hintergrund (direkt darunter **Eigene Fotos** mit „+ Foto“/Löschen), Gehäusemuster, Außen-Hintergrund, **Sticker** (Überschrift, „Sticker bekleben“, „Mehr im Shop“, eigene Sticker, Sammlung), **Pixel-Update** ganz unten. Wer in ein Unterfenster geht (Sticker kaufen, Foto, Update), übernimmt vorher den Entwurf und kommt danach an dieselbe Stelle zurück. Querformat: Vorschau scrollt mit.
- **Sticker-Kategorien klappbar (F6):** in Gerät & Design und im Sticker-Fenster.
- **Sticker auf der PXY (F7):** eigene Gestaltung je Gerät (Ei, Konsole, PXY; `S.stk.pxy`, Migration v11). Im PXY-Modus zeigt die Bearbeiten-Leiste „PXY“, im PXY-Bereich von Gerät & Design gibt es „Sticker bekleben“. Die PXY blendete Sticker vorher per CSS aus.
- **Eigene Sticker (F7):** glatter weißer Rand aus der glatten Form (128 px statt 64 px, weiche Kante, leichter Schatten), „Pixel-Look“ verpixelt nur noch das Motiv und ist standardmäßig aus. Das Bild lässt sich jetzt mit dem Finger verschieben (vorher nur Zoom).
- **Eigener Hintergrund (F1):** im Browser (auch mit Touch) einwandfrei – Ursache auf dem Handy noch offen, siehe Abgabe.
- Texte/FAQ: Wege „Shop → Sticker/Gerät“ zeigen auf Gerät & Design. Test: `tests/geraet-design.test.js` (5 Tests).

## v3.347 – Welle 0: Namen der Pixelmon vereinheitlicht (06.12.2026)

- **Namen (E1):** Pilzwesen heißt jetzt **Pilz**, Kristallwesen **Kristall**, Baumwesen **Baum**, Mega-Roboter **Roboter**, Mondfuchs **Fuchs** – in Einrichtung, Kopfleiste, Legenden-Texten, 3DPX-Betrachter (`DPX_LINES`), Pixel Racing/Runner (Fahrernamen) und Doku. Interne Schlüssel (`spross`, `kristall`, `baum`, `robo`, `fuchs`) bleiben.
- **„Es ist geschlüpft“:** Satz grammatisch neutral („Dein Pixelmonster ist da: **Pilz** (Wald)!“), weil „Ein kleiner …“ bei Qualle und Häufchen falsch wäre.

## v3.346 – Sprungfeder beim B-Knopf richtig herum (06.12.2026)

- **Strom-Animation (Konsole/Ei):** Wenn der B-Knopf nach dem Stromschlag herausspringt, ragt die Feder jetzt aus der Fassung zum Betrachter heraus (Spirale in leichter Schrägsicht, `shxSpringFront`), statt als seitlich liegende Zickzack-Feder in der Fassung zu stecken. Sie federt nach und zieht sich beim Zurückkehren des Knopfs ein.

## v3.345 – PXY-Modus digital: Anzeigen, Tasten, Symbole (05.12.2026)

- **CD-Leiste:** Die gewählte CD hebt sich wie bisher an und dreht sich zusätzlich langsam (6 s je Umdrehung, still bei reduzierter Bewegung).
- **Update-Funktionen:** Reihenfolge wie die Story: PX-OS, Schoner, Port, PXY (dann 3DPX). Der PXY-Knopf heißt immer „PXY“ (vorher im Modus „Spiele“).
- **PXY-Leiste:** eigener, aufklappbarer Bereich über den Bedürfnissen (Klappe `pxybar`, Standard offen) mit Gaming-Room, Spiele, PXY beenden.
- **Bedürfnisse im PXY-Modus:** digitale LED-Anzeigen (Säulen mit Zahl, aufgeklappt LED-Leisten), Hinweis-Kasten dunkel statt Pixel-Kasten.
- **Pflege-Knöpfe im PXY-Modus:** kräftiger Rahmen wie Tasten einer PXY (Kante, Druck, Farbkante); Symbole bleiben.
- **Erleben, Entwicklung, Charakter im PXY-Modus:** moderne Linien-Symbole (`PXI`, `pxIcon` in `67-pxy-design.js`) statt Pixel-Symbolen; Entwicklung mit digitaler Anzeige XP/Ziel/Fortschritt; Charakter mit LED-Leiste und digitaler Stufe („LV 01“).
- Test: `tests/pxy-design.test.js` +1, `tests/pxy-modus.test.js` angepasst (Name „PXY“, Reihenfolge).

## v3.344 – Andis Nachträge: PXY-Look, PXY-Designs, Clean-Fenster, kein Springen (05.12.2026)

- **Kein Aufblitzen vor dem Intro:** Beim allerersten Start war kurz der Pixel-Reiter zu sehen, bevor der Retro-PC aufging. Die App bleibt jetzt unsichtbar (`body.introwait`), bis das Intro abhebt.
- **PXY-Look im ganzen Pixel-Reiter:** Im PXY-Modus ist der komplette Pixel-Reiter dunkel und modern (Systemschrift, runde Flächen, feine Linien, Akzentfarbe des Gehäuses). Andere Reiter behalten den leichten PXY-Stil.
- **PXY in „Gerät & Design“:** Ab Update 3 gibt es neben Ei und Konsole den Knopf „PXY“ mit 6 Gehäusen (Graphit, Mitternacht, Titan, Polar, Aurora, Glut) und Hintergründen für den Pixel-Reiter. Die Hintergründe sind vorerst 4 Platzhalter, Andis Bilder folgen. Im PXY-Modus öffnet das Fenster direkt den PXY-Bereich.
- **Clean-Quests:** Die Fenster „Neue Quest“/„Quest bearbeiten“, „Favoriten“ und „Favorit“ erscheinen in der Clean-Ansicht im Clean-Stil.
- **CD-Leiste:** Beim Einschalten des PXY-Modus waren die CDs kurz komplett zu sehen, bevor sie einfuhren. Jetzt starten CDs und Gerät sofort im Anfangszustand der Animation.
- **Fenster springen nicht mehr:** Beim Antippen eines Schalters (z. B. in den Einstellungen) sprang das Fenster um bis zu 90 px. Ursache: die Lage des angetippten Elements wurde gemessen, nachdem die Schriftklasse kurz entfernt war. Jetzt wird vorher gemessen.
- Spielstand: `S.settings.pxyShell`, `S.settings.pxyBg` (Migration v10, Schema 10). Test: `tests/pxy-design.test.js` (6 Tests).

## v3.343 – Andis Entscheidungen zum Audit: Disketten, PXY normal, Fokus-XP (05.12.2026)

- **Disketten günstiger:** Update 3/4/5 kosten jetzt 130/150/170 Münzen (vorher 160/200/250). Update 1 und 2 bleiben 80/120.
- **PXY-Modus ohne Sonderregel:** Das Pixelmon verhält sich im PXY-Modus ganz normal wie bei Ei und Konsole (Bedürfnisse, Krankheit, Pflegefehler); die Pflege-Knöpfe bleiben neben der PXY-Leiste. Nur solange die PXY im **Querformat-Vollbild** läuft (dort spielt man), hält alles an wie bei der Pause – die Zeit davor zählt normal. Die alte Schutz-Regel (`pxySafeAt`) ist entfernt.
- **Fokus-XP:** Minuten ÷ 3 statt ÷ 2, höchstens **40 XP am Tag** (Fokus-Lampe 60) statt 60/90 – etwa so viel wie zwei bis drei Quests. Texte in Hilfe, Shop und Ergebnis angepasst.

## v3.342 – Story-Tempo und Schreibweise „Pixel OS“ (05.12.2026)

- **Andis Entscheidung zum Audit:** Update 1–5 werden erst fällig, wenn die Stufe erreicht ist **und** seit dem ersten Start mindestens **3 / 12 / 35 / 70 / 90 Tage** vergangen sind (`STORY_STEPS[].minDay`). Die Entwicklung des Pixelmons bleibt unverändert, Programmcode sammelt sich weiter im Vorrat. Updater und Shop-Feld zeigen „frühestens in n Tagen“. Schon fällige oder installierte Updates bleiben, alte Stände ohne Startdatum und der Entwicklermodus warten nicht.
- **Schreibweise (O9):** überall „Pixel OS“, in Großbuchstaben-Schirmen „PIXEL OS“ (statt „PIXEL-OS“). „PX-OS“ (System des Retro-PCs) bleibt.

## v3.341 – Abschluss-Audit der Story (05.12.2026)

- Neu `docs/27-abschluss-audit.md` und `tests/audit-kurve.test.js`: alle XP- und Münzquellen mit Deckeln, Kurve gegen die Update-Stufen aus den Code-Werten, Zusammenspiel der Pixelmon-Funktionen, Vorschläge.
- Behoben: PXY-Schutz galt auch, wenn der Modus nicht (mehr) freigeschaltet war – jetzt nur bei sichtbarem Modus. Fokus-Ergebnis nennt das richtige Tageslimit (90 mit Fokus-Lampe).

## v3.340 – Story S7: Finale Kapitel 5 (05.12.2026)

- Nach der Installation von **Update 5** (einmal, Wiedergabe jederzeit): **PIXEL OS 5.0 · ALLE SYSTEME BEREIT**. Das Holzpferd trabt herein und stellt ein freundliches Rätsel („Es hat einen Port, aber keinen Hafen …“), verrät die Antwort („… dein Handy!“) und trabt hinaus. Hinter dem Pixelmon leuchtet der Port, Pixel steigen auf. Etwa 6,6 s, überspringbar, bei „Bewegung reduzieren“ gleich die Karte.
- Karte „PIXEL OS 5.0“: Kapitel 5 geschafft. Der **Ausbruch bleibt Entwicklermodus**: nur mit DEV zeigt die Karte „AUSBRUCH (DEV)“. Das Spiel geht danach normal weiter.
- Logbuch: Kapitel-Einträge „3DPX“ (Update 4) und „Finale“ (Update 5) werden jetzt wirklich geschrieben (Kataloge gab es schon). DEV: „Finale Kapitel 5 (Wiedergabe)“.

## v3.339 – Story S6: 3D-Scan bei Update 4 (05.12.2026)

- **B10 Scan zu 3D:** Nach der Installation von Update 4 (einmal, Wiedergabe jederzeit) zeigt der Retro-PC „SCANNER · 3D“: Ein Laser läuft über dein Pixelmon, darüber werden die Pixel zu kleinen Würfeln, dann dreht sich die Figur als Voxel-Figur (4 Würfel tief) einmal um sich selbst. Etwa 5 s, überspringbar, bei „Bewegung reduzieren“ gleich die Karte.
- Karte **„3DPX“** mit **3DPX ÖFFNEN** (öffnet den Viewer) oder **WEITER**. Der 3DPX-Knopf erscheint weiterhin erst ab Update 4. DEV: „3D-Scan-Szene (Wiedergabe)“.

## v3.338 – Story S5c: Gaming-Room (05.12.2026)

- Neu `67-pxy-gaming-room.js`: Im PXY-Modus hat die Leiste den Knopf **Gaming-Room**. Im Display sitzt das Pixelmon dann auf einem Gaming-Stuhl vor einem Bildschirm (LED-Leiste, Poster, Regal) und zockt ein kleines Rennspiel; es **jubelt** ab und zu (Sterne, Siegerleiste im Spiel) oder **ärgert sich** (Wolke mit Blitz). **Bildschirm antippen** öffnet das PXY-Spielemenü mit **Pixel Racing** und **Pixel Runner**. Nochmal „Gaming-Room“ schließt ihn, mit dem Modus endet er auch.
- 8 Bilder pro Sekunde, nur sichtbar im Pixel-Reiter; bei „Bewegung reduzieren“ ein ruhiges Standbild. Der Bildschirm ist ein echter, beschrifteter Knopf (mindestens 44 px).

## v3.337 – Story S5b: echte CDs, PXY fährt hoch, CD-Laufwerk am Retro-PC (05.12.2026)

- **CD-Regal wie echte CDs** (Andis Wunsch): silberne Datenseite mit Regenbogen-Schimmer, feine Rillen, klarer Innenring mit Loch, das Reiter-Bild als runder Aufdruck, ein wandernder Lichtglanz und kleine Glitzerpunkte. Name unter der CD, aktiver Reiter mit blauem Leuchtring. Bei „Bewegung reduzieren“ steht der Glanz still.
- **B6 Umbau:** Beim Einschalten klappt das Gerät zur PXY um, die CDs gleiten drehend ins Regal.
- **B7 Hochfahren:** Im Display ruhige Wellen und ein eigenes Pixel-Logo „PXY“ (keine fremden Marken). **B8:** Die Pixel des Pixelmons fliegen verstreut zusammen, dann blendet das Zimmer ein. Zusammen ca. 4 s, Antippen überspringt; nur im Pixel-Reiter, still bei reduzierter Bewegung, Snake, Fokus und Intro. Vorrang „scene“, solange es läuft.
- **B5 CD-Laufwerk:** Nach der Installation von Update 3 (einmal, Wiedergabe jederzeit) schraubt das Pixelmon im Schirm ein CD-Laufwerk zusammen, die Schublade fährt mit einer CD aus. Das Laufwerk sitzt danach dauerhaft am Gehäuse des Retro-PCs. Karte „PXY“ mit **PXY STARTEN** (schaltet den Modus ein) oder **WEITER**. DEV: „CD-Laufwerk-Szene (Wiedergabe)“.

## v3.336 – Story S5a: PXY-Modus (Design und Schutz) (05.12.2026)

- Neu `67-pxy-modus.js` + `67-pxy-modus.css`: Ab Update 3 schaltet „PXY“ im Funktionsmenü den **PXY-Modus** ein (`S.saga.pxyMode`). Das Gerät im Pixel-Reiter wird zur flachen, modernen PXY (ohne Kette, Aufdruck, Knöpfe), die Reiter-Leiste wird zum **CD-Regal** (runde Scheiben mit lesbaren Namen), alle Hauptreiter bekommen einen leichten PXY-Ton.
- **Schutz**: Bedürfnisse sinken weiter, aber solange der Modus läuft, wird das Pixelmon nicht krank, verliert keine Gesundheit, macht keine Pflegefehler und stirbt nicht (`pxySafeAt` in `stepSim`, zählt erst ab dem Einschalten).
- Im Modus ersetzt eine Leiste „PXY-MODUS“ die Pflege-Knöpfe: **Spiele** (PXY-Konsole) und **PXY beenden**. Erstes Ein- und Ausschalten steht im Logbuch. Clean-Quests bleiben im Modus unverändert.

## v3.335 – Ideen-Runde 1: Verstecktes Holzpferd (05.12.2026)

- Neu `66-holzpferd.js` + `66-holzpferd.css`: Ab Kapitel 2 versteckt sich das Holzpferd **höchstens 1× pro Tag** (die ersten 3 Tage nach dem Trojaner täglich, danach alle 2–3 Tage) an einem von **12 Orten**: Pixel-Reiter (Rand), Shop, Mehr, Statistik, Gameboard, Tagebuch, Erfolge, Einstellungen, Hotel, Fotoalbum, Retro-PC-Desktop, Update-Fenster. Neue Orte werden bevorzugt.
- Klein, sanftes Wippen, ~8 s sichtbar, dann hüpft es verschmitzt weg (bei „Bewegung reduzieren“ still). Verschwindet leise, wenn ein Fenster aufgeht oder der Ort wechselt.
- Antippen: **+5 Münzen** (erstes Pferd **+10**), höchstens **2 Belohnungen pro Tag**, kein XP. Logbuch-Eintrag je neuem Fundort, Zähler „HOLZPFERDE x/12“, bei 12/12 Logbuch-Eintrag und Erfolg **„Pferdeflüsterer“**.
- Nie im Quest-Reiter, in Spielen, Fokus, Snake, Intro, PXY oder anderen Fenstern. DEV-Pult (System): „Jetzt zeigen“, „Fundorte leeren“.

## v3.334 – Ideen-Runde 1: Build-Log (Wochenbericht) (05.12.2026)

- Neu `66-build-log.js`: Jeden **Sonntag ab 18:00** (oder beim ersten Öffnen danach) entsteht ein Bericht für Mo–So aus `weekStats`: **BUILD ERFOLGREICH** (≥ 80 % der geplanten Tage vollständig), **BUILD TEILWEISE** (50–79 %), **BUILD MIT WARNUNGEN** (< 50 %), in Wochen mit Schonmodus/Ruhetag statt Fehler **WARTUNGSFENSTER**. Zeile „x/7 Tage · n Warnungen“ (verpasster Tag oder überfällige einmalige Quest), immer ein motivierender Schlusssatz.
- Anzeige im Logbuch (Eintrag `build`, Bericht-Karte oben) und als **ruhige Karte auf dem Retro-PC-Desktop**, bis das Logbuch geöffnet wurde. Nie als Popup; während Snake, Fokus oder Intro wird nichts erzeugt (wird nachgeholt). Ein Bericht pro Woche, keiner für Wochen vor der ersten Quest.

## v3.333 – Ideen-Runde 1: System-Logbuch LOGBUCH.TXT am Retro-PC (05.12.2026)

- Neues Retro-PC-Programm **„Logbuch“** (`69-retro-pc-logbuch.js`, CSS `69-retro-pc-logbuch.css`): zeigt `S.saga.log` als LOGBUCH.TXT, neueste zuerst, mit Datum/Uhrzeit und Zeichen je Art (`*` Kapitel, `!` Fehler, `~` Trojaner, `+` Holzpferd, `#` Bericht). Zähler „HOLZPFERDE x/12“, sobald der Trojaner da ist. Ruhig: kein Popup, kein Ton.
- `sagaLog` (66-saga.js): neue Kataloge `upd_start`, `stage`, `horse`, `horse_all`, `build`, `pxy_on`, `pxy_off`, `dpx`, `finale`, `trojan_say`. Höchstens 200 Einträge, **Kapitel-Einträge bleiben immer** (`sagaLogTrim`, `SAGA_LOG_KEEP`). Nach Update, Meilenstein, Bericht oder Holzpferd kommentiert der Trojaner manchmal frech (40 %).
- Eingetragen werden jetzt auch der **Start jedes Updates** (`updInstall`) und **Stufen-Meilensteine** ab Stufe 2 (`evolve`, nur beim ersten Erreichen).

## v3.332 – Clean-Quest Q4: Feinschliff, Zugänglichkeit, Schalter in den Einstellungen (05.12.2026)

- **Einstellungen → Gerät & Display → „Quest-Ansicht“**: Pixel oder Clean, für alle Spieler (vorher nur DEV-Pult). Ereignis `quest_design`.
- **Zugänglichkeit**: alle Bedienelemente mindestens 44 × 44 px (Segment-Menü, Filter-Pillen, „Zurückholen“ vergrößert), jeder Knopf hat Text oder `aria-label`, Zustände über `aria-pressed`/`aria-expanded`. Textfarben (Schrift, Untertitel, Frist-Farben, Favoriten-Stern) haben ≥ 4,5 : 1 auf Karte und Fläche (Test).
- **Fokus**: Wer per Tastatur oder Screenreader abhakt, bleibt nach dem Neuaufbau auf demselben Knopf; klappt die Gruppe nach dem letzten Haken zu, landet der Fokus auf ihrer Überschrift.

## v3.331 – Clean-Quest Q3: Checkliste, Wischen, Mini-Quests, Kleine Siege, Schonmodus, Schnellknöpfe (05.12.2026)

- **Schnellknöpfe** unter dem Kopf: Fokus, Sieg, Kalender, Ruhetag (gefüllt, solange der Schonmodus läuft) – gleiche IDs wie die Pixel-Ansicht.
- **Schonmodus**: ruhige Karte „Schonmodus ist an“ mit den drei Regeln und „Schonmodus beenden“, sanftere Motivationssätze, Mini-Quests rücken nach oben. Hinweis bei wenig Energie bzw. Ruhemodus; bei wenig Energie zeigt die Karte die Mini-Version.
- **Checkliste** an der Karte (Kästchen, ≥ 44 px hoch, „x von y Punkten“ in der Infozeile); bei erledigter Quest ausgeblendet.
- **Wischen nach links** = heute überspringen: `bindQuestSwipe` bindet jetzt auch `.qc-card`, Hinweis „Überspringen“ rechts.
- **Mini-Quests** (aufklappbar, Bearbeiten, eigene hinzufügen) und **Kleine Siege heute** (Liste, „Sieg eintragen“, Archiv) als ruhige Abschnitte.

## v3.330 – Clean-Quest Q2: Filter, Gruppierung, Fristen, Favoriten, Projekte, Archiv (05.12.2026)

- Ruhiges **Segment-Menü** Alle / Offen / Erledigt plus Knopf **Filter**: Feld mit Fristen, Favoriten, Kategorien, Archiv, Projekt und Gruppierung (Kategorien / Liste / Projekte), Link „Projekte verwalten“. Aktive Zusatzfilter stehen als entfernbare Pille unter dem Menü.
- **Gruppen einklappbar** mit derselben Regel und demselben Zustand (`S.ui.fold`) wie die Pixel-Ansicht; eingeklappt steht „x offen · als Nächstes: …“.
- **Projekte**: Gruppen je Projekt mit Ziel, Aufgaben-Stand und Frist, darunter „Quest in …“ und „Projekt-Details“. Reihenfolge über `questSort(k, 'proj')`, das jetzt auch `viewQuestsByProject` nutzt.
- **Fristen**: Leiste oben (antippen → Filter Fristen), Frist-Text an der Karte farbig (abgelaufen, heute, bald) mit ausreichendem Kontrast.
- **Favoriten**: kleiner Linien-Stern am Namen. **Archiv**: eigene Liste mit „Zurückholen“.
- Alle Knöpfe binden über `bindQuests` (`data-qc`, `data-qp`, `data-qg`, `data-fold`, `data-unarch`, `data-pjnew`, `data-pjd`, `#projman`), neu nur `#qcfilt` (Filterfeld auf/zu, `S.ui.qcPanel`).

## v3.329 – Clean-Quest Q1: Grundgerüst des Quest-Reiters im Clean-Design (05.12.2026)

- Neue Ansicht `viewQuestsClean()` (`44-view-quests-clean.js`, CSS `44-quests-clean.css`): hell, Systemschrift, keine Bilder, Sprites, Pixelschrift oder Emojis, nur gezeichnete Linien-Symbole (inline SVG).
- Kopf: „Heute“ mit Datum, Fortschrittsring „x von y“, Motivationssatz, Balken, Knöpfe **Neue Quest** und **Favoriten**.
- Karten: großer runder Haken links (Zähl-Quests: Plus, rechts Minus), Name, eine Zeile Zusatzinfo (Wiederholung bzw. Frist, Zählstand, Kategorie mit Farbpunkt), rechts die Serie. Antippen öffnet die Quest. Gruppen nach Kategorie oder als Liste (`S.ui.qGroup`).
- Akzentfarbe aus der Pixelmon-Linie, automatisch abgedunkelt bis Kontrast ≥ 4,5 : 1 (alle 12 Linien geprüft).
- Gleiche Quests, gleiche Reihenfolge, gleiche Logik: Filter und Sortierung jetzt als `questFilter`/`questSort` in `44-view-quests.js`, beide Ansichten nutzen sie; Abhaken/Zählen über `bindQuests` → `toggleHabit`/`incHabit`.
- Neues Speicherfeld `S.settings.questDesign` (`'pixel'` Standard | `'clean'`), Migration v9. Schalter vorerst nur im DEV-Pult (System). Reiter-Kassette „Quests“ zeigt bei Clean ein Linien-Symbol.
- Gameboard: Medaillen-Reihe bleibt (Andi, O4 entschieden).

## v3.328 – Gameboard G2: Bereich „Spiele“ im Statistik-Fenster (05.12.2026)

- Neuer Bereich **„Spiele“** in der Statistik (`ST_TABS`), Inhalt aus `gameBoardHtml()` (`85-spiele-register.js`, CSS `85-gameboard.css`) im Stil der Statistik-Karten.
- Kopfkarte **Gameboard**: Gesamtzahl gespielter Spiele, getrennt nach Minispielen und PXY-Konsole.
- Je Spiel: **Rekord** (mit Einheit, Pixel Racing als „Platz“), **Verlauf** der letzten 10 Ergebnisse als kleine Säulen (älteste links, Rekord dunkler, Werte einer alten Skala schraffiert), Anzahl Runden und letztes Ergebnis. Medaillen bei den Minispielen. Ungespielte Spiele stehen blass mit „noch nicht gespielt“ dabei.
- **Archiv** (eingeklappt): Ergebnisse entfernter Spiele wie Pixel-Pong und nicht zuordenbarer alter Namen.
- Rekorde gelten für alle Zeiten, unabhängig vom gewählten Zeitraum. Alles lokal.
- Tests: `tests/spiele-register.test.js` +1 (Gameboard), `stats.test.js` läuft über den neuen Bereich mit.

---

## v3.327 – Gameboard G1: Spiele-Register, stabile IDs, Altdaten (05.12.2026)

- **Spiele-Register** (neu `85-spiele-register.js`): `gameRegistry()` baut aus `GAME_META` (Minispiele), `PXY_GAME_LIST` (PXY) und `GAME_RETIRED` (entfernte Spiele, z. B. Pixel-Pong) ein gemeinsames Verzeichnis mit `id`, `name`, `group`, `scoreKind`, `unit`, `retired`, `scoreVer`. Kein zweites Register: ein neues Spiel ist weiterhin genau ein Eintrag in `GAME_META` bzw. `PXY_GAME_LIST`.
- **Einheitliches Ereignis** `track('game', {id, name, score, coins, ver})` aus `gameResult` und `pxyReward`.
- **Altdaten:** Alte Ergebnisse (nur Titel, z. B. „Pixel-Regen“, „Pixel-Pong“) werden beim Lesen über `GAME_ALIAS` der stabilen ID zugeordnet, unbekannte Namen landen im Archiv. Der Spielstand wird nicht umgeschrieben.
- **Auswertung** für das Gameboard: Rekord je Wertungsart (Pixel Racing: Platz, weniger ist besser), Verlauf der letzten 10 Ergebnisse, Anzahl Runden, Gesamtzahl. Ändert sich eine Skala (`scoreVer`), zählen nur neue Werte für den Rekord, alte sind im Verlauf markiert. Alte Rekorde `S.stats.bestX` zählen weiter.
- PXY-Spiele haben jetzt `scoreKind` und `unit` (Racing: Platz, Runner: m).
- Tests: neu `tests/spiele-register.test.js` (5).

---

## v3.326 – Story S4: Trojaner, Fehl-Update, Magischer Port (05.12.2026)

- **B4 Fehl-Update** (Updater am Retro-PC, `69-retro-pc-updater.js`): Update 2 brennt und installiert wie gewohnt, bleibt dann bei **99 %** hängen. Der letzte Balken-Block zuckt, die Röhre flackert, die VM meldet „UNBEKANNTES PAKET: HOLZPFERD.EXE“, das Pixelmonster erschrickt. Die Diskette springt auf, das **Holzpferd** hüpft aus Laufwerk B in die VM und verschwindet. „FEHLER 0x02 – Update 2 wurde nicht installiert“, dann öffnet sich der **Magische Port** im Schirm (gleicher Wirbel wie im Zimmer), das Pixelmonster schaut neugierig. Karte: „PORT AUSPROBIEREN“ (startet den Ausflug) oder „WEITER“. Überspringen und Kurzfassung führen zum selben Ende.
- Update 2 zählt trotzdem als erledigt (`S.fw.ver = 2`, Port + Trojaner frei), angezeigt als „PIXEL-OS 1.0 · BESCHÄDIGT“. Meldung „Update 2 fehlgeschlagen – aber ein Magischer Port ist offen!“. Das alte Port-Fenster kommt nicht mehr zusätzlich.
- **Trojaner im Display** (neu `66-trojaner.js`): Ab und zu galoppiert das Holzpferd quer durchs LCD, dahinter senkrechte orange Port-Funken – sichtbar anders als das Virus-Flackern (waagerechte Linien, rot/türkis). Erste 3 Tage alle 2–5 Stunden, danach alle 1–2 Tage, nur wenn das Display frei ist (nicht bei Snake, Fokus, Quest-Reiter, Retro-PC, Schlaf). Danach manchmal eine Sprechblase.
- **Konsole und Logbuch:** Die Retro-PC-Konsole zeigt Zeilen des Trojaners und kennt PFERD/TROJANER/PORT. Neue Logbuch-Texte (`sagaLog`, `S.saga.log`, höchstens 200 Einträge) für Intro, Updates, Trojaner, Port und jeden Besuch – das Logbuch-Programm selbst kommt in der Ideen-Runde 1.
- Wiedergabe: Kapitel 2 lässt sich ansehen (ändert nichts). DEV: „Fehl-Update + Trojaner + Port“ im Retro-PC-Pult, „Trojaner läuft durchs Display“ im Pixel-Update-Pult.
- Tests: neu `tests/trojaner.test.js` (6).

---

## v3.325 – Story S3: Updates am Retro-PC, Updater, Wiedergabe (05.12.2026)

- **Programm „Updater“** am Retro-PC (neu `69-retro-pc-updater.js`, `69-retro-pc-updater.css`): Code-Stand, Diskette kaufen, Brennen, Einlegen & Installieren. Rotes „!“ am Desktop-Symbol, wenn ein Update fällig ist. Alle Wege zum Update führen hierher (`fwModal` öffnet den Updater): Symbol im Zimmer, Shop → Gerät, Rucksack und neuer Knopf **„Update“** unter UPDATE-FUNKTIONEN im Pixel-Reiter (Kopf zeigt „UPDATE BEREIT“).
- **B3 Brennen:** Leere 5¼″-Diskette rutscht ins Laufwerk A am Gehäuse, das Pixelmonster hüpft über die Tastatur und tippt Programmcode, Balken in 20 Stufen, rote Laufwerkslampe, Knattern, gebrannte Diskette kommt heraus.
- **B3 Installieren:** Diskette ins Laufwerk B, im Schirm öffnet sich die PIXEL-VM mit dem Installer (Treiber-Sprüche), das Pixelmonster schaut nervös zu, Neustart „PIXEL OS 1.0“.
- **Freischalt-Szene Schoner** (nur beim ersten Mal): Die Röhre schläft ein, dein Schoner-Text schwebt drehend über den Schirm, dann „JETZT ANSEHEN“ (startet den Bildschirmschoner) oder „WEITER“. Ersetzt das Fenster „Neu freigeschaltet!“ nach Update 1.
- **Programm „Wiedergabe“:** Kapitel 0 (Intro) und Kapitel 1 (ganze Update-Szene) nochmal ansehen, Spielstand bleibt. Gesperrte Kapitel zeigen „???“.
- Überspringen-Knopf in jeder Szene, Android-Zurück überspringt ebenfalls; X/DESKTOP/AUS während der Szene ausgeblendet. Kurzfassung bei „Bewegung reduzieren“.
- Datenträger ist jetzt immer die 5¼″-Diskette (vorher Kassette/Mini-Diskette je Gehäuse). Preise, Code-Bedarf und Schonfrist unverändert. Die alten LCD-Animationen bleiben nur als Rückfall.
- DEV: Retro-PC-Pult → Updater öffnen, Szenen Brennen/Installieren/Schoner als Wiedergabe.
- Tests: neu `tests/updater.test.js` (6), `pixel-update.test.js` angepasst (Datenträger).

---

## v3.324 – Story S2: Intro „Das leere Gerät“ (Kapitel 0) (05.12.2026)

- **Erster Start im Retro-PC** (neu `86-intro-vm.js`, `69-retro-pc-intro.css`): BIOS, Konsole findet keine VM und legt die PIXEL-VM an, Pixel OS 0.9 wird installiert (Balken, Treiber-Sprüche, Neustart), dann „Pixel OS wurde installiert – JETZT STARTEN“. Der Knopf zoomt in die Röhre, ein Phosphor-Blitz deckt das Spiel auf, danach folgt das bestehende Onboarding.
- Überspringen-Knopf (zum Start-Knopf), Kurzfassung bei „Bewegung reduzieren“, Android-Zurück und X gesperrt. Bestehende Spielstände sehen das Intro nie (`S.saga.introDone`).
- DEV: Intro im Retro-PC-Pult abspielbar (ändert nichts am Spielstand).
- Tests: neu `tests/intro.test.js` (7). Die übrigen Tests starten ohne Intro (`window.PIXEL_NO_INTRO` in `tests/helpers/app.js`).

---

## v3.323 – Story S1: Story-Tabelle, neue Freischaltungen, Magischer Port (05.12.2026)

- **Story-Tabelle** `STORY_STEPS` (`66-pixel-update.js`) ist jetzt die einzige Quelle für Stufen (2/4/6/8/9), Programmcode (10–50), Datenträger-Preis (80–250) und Freischaltung der fünf Pixel-Updates. `FW_STAGES`, `FW_NEED`, `FW_PRICE` werden daraus abgeleitet; ein Zwischenupdate ist eine Zeile mehr (Test). Werte unverändert.
- **Neue Datei `66-saga.js`:** `storyUnlocked(key)` – eine Stelle für alle Freischaltungen, `sagaState()`, `sagaOnInstall(n)`.
- **Neue Zuordnung** (Konzept `docs/26-story-konzept.md`): Update 1 → Bildschirmschoner (vorher Update 2), Update 2 → Magischer Port (vorher Update 1; ab S4 als Trojaner-Szene), Update 3 → PXY (vorher immer da), Update 4 → 3DPX (vorher immer da). Die Update-Vorschau verrät Update 2 nicht mehr (Überraschung).
- **Spielstand:** neues Objekt `S.saga`, Migration v8, `SCHEMA_V` 8. Bestehende Spieler verlieren nichts: Port bleibt offen, wenn sie ihn hatten; PXY und 3DPX bleiben, wenn sie sie schon geöffnet oder gespielt haben; das künftige Intro wird übersprungen.
- **Namen:** „Magische Tür“/„Magisches Tor“ heißt überall **„Magischer Port“** (Knopf „Port“), die Plakette am Retro-PC **„Consuetudo IA 13“** statt „PX 286“, das PXY-Spiel **„Pixel Runner“** statt „Pixel Hopper“ (ID `pixel-hopper` bleibt, Rekorde bleiben). Interne Namen (`portal*`, `walk*`) unverändert.
- **Tests:** neu `tests/saga.test.js` (Tabelle, Zwischenupdate, Freischaltungen, Installation, 4 Altstände, neuer Stand, Namen); `bildschirmschoner` und `pxy-konsole` an die neue Zuordnung angepasst.

---

## v3.322 – Zweite Prüfrunde: Listener-Leck beim Kuscheln behoben (05.12.2026)

- **Fehler behoben – Kuscheln** (`61-training-cuddle.js`, `cuddleRun`): Jede Kuschel-Runde hängte einen `mouseup`-Listener an `window`, der nie entfernt wurde. Er meldet sich jetzt beim ersten `mouseup` nach dem Schließen des Fensters ab. Neuer Test `tests/listener-lecks.test.js` (ohne Korrektur: 3 Listener nach 3 Runden, mit Korrektur: 0).
- Abschlussbericht `docs/25-bericht-minispiele-2026-12.md` auf den Gesamtstand v3.314 → v3.322 erweitert (16 Punkte nach Andis Vorgabe).
- Geprüft ohne Befund: alle `setInterval` in Funktionen (beenden sich, sobald ihr Fenster weg ist), Listener in Konsole, Battle-Pad, Ausflug, Zerstörung, Snake (werden paarweise ab- bzw. nur einmal angemeldet), `setupLCD` (nur einmal beim Start).

---

## v3.321 – Arena: Listener-Leck behoben; Ergebnis-Fenster und Bereit-Schicht besser lesbar (05.12.2026)

- **Fehler behoben – Arena** (`45-arena-kampf.js`, `akFight`): Jeder neue Kampf („NOCHMAL“ oder Zurück → KAMPF!) hängte einen weiteren `resize`-Listener an, nur der letzte wurde beim Verlassen entfernt. Jetzt wird der alte vorher abgemeldet. Test in `tests/arena-kampf.test.js` (schlug ohne die Korrektur fehl).
- **Ergebnis-Fenster:** „Nochmal“ zeigt die Kosten (−10 Energie) und ist gesperrt, wenn die Energie nicht reicht – mit Hinweis, statt erst nach dem Tippen „Zu müde“ zu melden.
- **Bereit-/Pause-Schicht:** größere Schrift mit Schatten, Starthinweis weiß und blinkt weniger stark (bessere Lesbarkeit auf kleinen Displays, geprüft bei 360×640).
- Arena geprüft: Rundenkampf ist zugbasiert, Doppeltipps sind über `B.ph` abgesichert, `rkWin` läuft genau einmal. Eine Einbindung in den Spiel-Kern bringt keinen Mehrwert (Entscheidung D-008).

---

## v3.320 – Spiel des Tages (05.12.2026)

- **Neu: „Spiel des Tages“** (`85-spiele-kern.js`: `gkDaily`, `gkDailyPick`, `gkDailyTarget`, `gkDailyCheck`). Jeden Tag ist reihum ein anderes Minispiel dran, mit Tagesziel nach eigenem Können (70 % des Rekords, mindestens Bronze, höchstens Gold). Geschafft = einmal am Tag +10 Bonus-Münzen außerhalb des Spiele-Tagesdeckels. Anzeige oben im „Spielen“-Fenster (gelb, nach Erfolg grün), die Karte des Spiels ist hervorgehoben, das Ergebnis-Fenster meldet den Erfolg.
- `gkRecord` speichert nichts mehr für unbekannte Spiel-IDs (z. B. `'guess'` aus `scripts/oekonomie-sim.js` und `tests/rules.test.js`), damit `S.gameStats` sauber bleibt.
- Neuer Erfolg „Tagesform“ (7× geschafft), Zähler `S.stats.dailyGames`, Spielstand `S.gameDaily = {d, id, target, done}` (ohne Migration).
- Tests: `tests/spiele-kern.test.js` +1 Test (Auswahl je Tag, Ziel-Formel, Bonus nur einmal, anderes Spiel zählt nicht, Anzeige, Tageswechsel). Die übrigen Kern-Tests setzen das Spiel des Tages fest, weil es vom Datum abhängt.

---

## v3.319 – Doku-Dateien nach Andis Vorgabe (05.12.2026)

- `README.md`: Spielkonzept, Voraussetzungen, Installation, Start, Test, Android-Bau, Tabelle der Überblicks-Dokumente.
- Neu: `CHANGELOG.md` (Zusammenfassung, vollständiges Archiv bleibt diese Datei), `docs/PROJECT_ARCHITECTURE.md`, `docs/GAMEPLAY_SYSTEMS.md`, `docs/TECHNICAL_DECISIONS.md`, `docs/BUGFIX_HISTORY.md`, `docs/TESTING.md`, `docs/IMPROVEMENTS.md`, `docs/DEVELOPMENT_LOG.md`. Sie fassen zusammen und verweisen auf die nummerierten Detail-Dateien (Entscheidung D-006), damit nichts doppelt gepflegt wird.
- Am Spiel ändert sich nichts.

---

## v3.318 – Patch-Abbau: 11 Funktions-Wrapper in die Originalfunktionen gefaltet (05.12.2026)

- Die Wrapper `window.x = function` aus den Patch-Dateien sind für diese Funktionen aufgelöst; das Verhalten steht jetzt direkt in der Originalfunktion (Lint: Wrapper 29 → 18, Baseline verkleinert):
  - `stkEditEnd` (71 → 71), `checkBirthday` (73 → `46-pet-extras-deco.js`, Nutzer-Geburtstag läuft per `finally` wie vorher auch ohne Pixelmonster), `finishOnboarding` (73 → `86-…`), `toggleLight` (73 → `35-care-actions.js`), `maybeVisitor` (73 → `46-…`), `checkFocus` (73 → `85-view-games.js`), `moneyModal` (74 → `83-…`), `lookModal` (74 → `82-look-editor.js`), `feed`, `useToy`, `medicine` (74 → `35-care-actions.js`).
- Wo die Originalfunktion früh endet, läuft der frühere Nachtrag weiter an derselben Stelle (`try … finally`), damit sich nichts ändert. Einzige bewusste Abweichung: `moneyModal` und `lookModal` setzen ihre Extras nur noch, wenn das Fenster wirklich geöffnet wurde (vorher auch auf dem Sperr- bzw. Hinweis-Fenster).
- Nicht angefasst (zu riskant ohne eigene Tests): Wrapper um `render`, `openModal`, `closeModal`, `scrollTo`, `renderNav`, `petSay`, Spielzeug-Physik und Dev-Menü.
- Tests: neu `tests/patch-abbau.test.js` (5 Tests: keine Wrapper mehr, Besuch weckt bei Licht an, kein Besuch bei Licht aus, Nutzer-Geburtstag ohne Pixelmonster, Spielzeug und Medizin); volle Suite 590/590 grün.

---

## v3.317 – Doku: Minispiele und Bericht (05.12.2026)

- Neu `docs/24-minispiele.md`: Regeln und Zahlen aller fünf Minispiele, Spiel-Kern (`gkNext`, Bereit/Pause, Statistik, Medaillen), Anleitung für ein neues Minispiel, Testübersicht. Verweise in `docs/00`, `docs/README.md`; Tabelle in `docs/99-todo.md` §2 nachgezogen.
- Neu `docs/25-bericht-minispiele-2026-12.md`: Bericht zur Überarbeitung v3.314 → v3.317 (Befunde, Änderungen, Tests, offene Punkte, Vorschläge).
- Am Spiel ändert sich nichts.

---

## v3.316 – Spielgefühl: Serien, Herzen, Perfekt-Serie, Rekord-Linie (05.12.2026)

- **Pixel-Regen** liegt jetzt in einer eigenen Datei (`src/js/85-spiele-regen.js`, vorher in `85-view-games.js`), wie die anderen Spiele.
  - **Serie:** Jedes gefangene Essen ohne Treffer zählt die Serie hoch; ab 8 zählt jedes Essen doppelt, ab 20 dreifach (Anzeige „×2/×3“ in der Kopfzeile, „SERIE x2“ beim Aufstieg). Ein Treffer setzt sie zurück – Ausweichen lohnt sich jetzt, nicht nur Fangen.
  - **Herz:** Fehlt ein Leben, fällt selten ein Herz (+1 Leben, höchstens 3).
  - Aufsteigende Punktzahlen, kurzes Wackeln bei einem Treffer, beste Serie im Ergebnis. Medaillen-Schwellen an die Serie angepasst: 12/35/70.
- **Stick Bridge – Perfekt-Serie:** Mehrere „PERFEKT“ hintereinander geben je +1 extra (bis +3), mit größerem Funkenregen (`sbRunBonus`).
- **Pixel-Hopser – Rekord-Linie:** Eine gestrichelte Linie zeigt die Höhe des bisherigen Rekords; wer sie überholt, bekommt ein blinkendes „REKORD!“.
- **Spielen-Fenster:** Medaillen-Summe über alle Spiele („Medaillen: N von 15“).
- Tests: `tests/spiele-kern.test.js` um 2 Tests erweitert; der Ergebnis-Test erwartet die neue Silber-Schwelle 35.

---

## v3.315 – Spiel-Kern: Bereit, Pause, Medaillen und Statistik für alle Minispiele (05.12.2026)

- **Neuer Spiel-Kern** (`src/js/85-spiele-kern.js`) für Pixel-Regen, Stick Bridge, Pixel-Schnitt, Pixel-Hopser und Pixel-Snake. Die Spielregeln bleiben, der Rahmen ist jetzt für alle gleich:
  - **„Bereit?“ – Tippen zum Starten:** Fenster-Spiele warten nach dem Öffnen, zeigen Rekord und Medaillen; Leertaste/Enter startet auch.
  - **Pause:** Knopf „II“ in der Kopfzeile, Taste P/Esc, und **automatisch, wenn die App in den Hintergrund geht** (vorher lief das Spiel weiter). Snake pausiert ebenso und setzt per Tippen, Steuerkreuz oder Enter mit kurzer Bereit-Phase fort.
  - **Sitzung:** Spielschleifen planen über `gkNext()`; eine Schleife aus einer beendeten Sitzung läuft nie weiter. Ein zweiter Start innerhalb von 450 ms wird ignoriert (keine doppelte Energie).
  - **Statistik und Medaillen:** `S.gameStats` (Runden, Rekord, letzte Runde, Summe). Bronze/Silber/Gold je Spiel mit einmaligem Bonus (5/10/20 Münzen, außerhalb des Spiele-Tagesdeckels). Das Ergebnis-Fenster zeigt „NEUER REKORD“ mit dem alten Bestwert oder den Abstand zum Rekord, neue Medaillen und das nächste Ziel; die Spielkarten zeigen Medaillen, Rekord, Runden und das nächste Ziel.
  - Neue Erfolge: „Auf dem Treppchen“, „Goldene Pfote“, „Allrounder“ (Gruppe Pflege & Spiel).
- **Fehler behoben – Pixel-Regen:** Gefangen wird jetzt entlang des ganzen Fallwegs eines Bildes (`catchHit`). Vorher zählte nur die Endposition, bei schnellem Regen oder ruckelndem Bild (z. B. 30 Bilder/s) flog Essen durch das Pixelmonster hindurch. Die Fallgeschwindigkeit hat jetzt einen Deckel (`CATCH_VMAX`), vorher wuchs sie ohne Grenze.
- Tests: neu `tests/spiele-kern.test.js` (6 Tests); `tests/minispiele.test.js` tippt jetzt erst „Tippen zum Starten“ an, sonst würde das Spiel im Bereit-Bildschirm warten.

---

## v3.314 – Test „Bildschirmschoner“ wieder grün (05.12.2026)

- `tests/bildschirmschoner.test.js`: Der Bau-Test prüfte, dass `appBack()` in `74-patches-v3.33-v3.50.js` mit der Zerstörungs-Zeile (`_cz`) **beginnt**. Seit v3.313 steht davor die Snake-Zeile (`snkBack`), der Test war rot und brach den APK-Bau ab. Jetzt dürfen vor der `_cz`-Zeile weitere Zeilen stehen; die Reihenfolge Zerstörung → Bildschirmschoner wird weiter geprüft. Am Spiel ändert sich nichts.

---

## v3.313 – Snake direkt auf dem Display von Ei und Konsole (05.12.2026)

- **Neues Pixel-Snake** (`src/js/85-spiele-snake-lcd.js`) ersetzt das alte Fenster-Spiel: es läuft **durchsichtig auf dem LCD** des zuletzt gewählten Geräts (Ei oder Konsole), das Pixelmonster lebt dahinter weiter. Steuerung per Wischen, Steuerkreuz am Gerät oder Pfeiltasten; Menü (START/ENDE) per Tippen.
- Aus dem Spiel von Andi übernommen: Raster, Level alle 4 Snacks mit mehr Tempo, Combo, Spezial-Snack jeder 8., Zerfall am Ende. Meteore, Katze, Story, Terminal, Logos und Fremdtöne entfallen.
- Im Spiel keine Meldungen und Animationen: Vorrang-Rang `snake` (105), keine Toasts/Auto-Fenster, alle Tasten außer dem Steuerkreuz und alles außerhalb des Geräts ohne Funktion (`body.snakeplay`). Android-Zurück beendet das Spiel.
- Altes `gameSnake` und `.snpad` entfernt. Tests nicht ausgeführt.

---

## v3.312 – Aufräumen: Bilddaten ausgelagert, Versions-Check, Patch-Inventar (05.12.2026)

- **Große Base64-Bilder liegen jetzt in `src/data/*.json`** statt in einzelnen Riesenzeilen im Code: `sticker-images.json` (vorher eine Zeile mit 680.000 Zeichen in `71-patches-v2.80.js`, die Datei sank von 729 KB auf 48 KB), `polaroid-obst.json` (`56-polaroid-data.js`), `spielzeug-art.json` und `fx-art.json` (`65-welt-spielzeug-art.js`). Im JS steht nur eine Marke `/*@include data/NAME.json*/`; `scripts/build.js` setzt den Dateiinhalt beim Bau ein (fehlende Datei oder `</script` in den Daten bricht den Bau ab). Die gebaute App enthält dieselben Werte wie vorher (alle 4 Datenblöcke einzeln verglichen, Bundle nur 139 Byte anders durch die Schreibweise der Polaroid-Daten).
- `scripts/spielzeug-bilder.js` schreibt jetzt die beiden JSON-Dateien und die kleine Code-Datei `65-welt-spielzeug-art.js`.
- **Versions-Check im Lint** (`scripts/lint.js`): `package.json`, `package-lock.json`, `APP_VERSION` und der oberste Changelog-Eintrag müssen dieselbe Version nennen. Der Check fand sofort einen alten Fehler: `package-lock.json` stand noch auf 3.300 (jetzt 3.312).
- **Patch-Inventar** (`scripts/patch-inventar.js`, `docs/23-patch-abbau.md`): listet alle 29 Funktions-Wrapper mit Ursprung, Schichten und Länge – die Arbeitsliste, um die Patch-Dateien `70–75` Schritt für Schritt in die Fachmodule zurückzufalten. Am Spielverhalten ändert sich nichts.
- Tests: neue Stick-Bridge-Tests in `tests/minispiele.test.js`; Kommentar in `85-spiele-schnitt-hopser.js` korrigiert.

---

## v3.311 – Ausbruch: spannendes Auftauchen aus dem Loch (05.12.2026, nur Entwicklermodus)

- **Auftauchen in vier Schritten** (`src/js/65-welt-ausbruch.js`, Zeiten `AUSB.eCrouch/eBlast/eImpact`, `emergeDur` 1,4 s → 2,3 s): ① **Spähen** – die Figur schaut winzig und neugierig aus dem leeren Loch, schaut sich um, Augen groß, Lichtstrahlen flackern. ② **Ducken** – Loch bebt, Figur quetscht sich zusammen und zittert, das Licht steigt. ③ **Absprung** – Salto aus dem Loch, gestreckt, größer als später (1,35×), Blitz, doppelter Druckring, Funken und ein **Funkenschweif** in den Farben des Pixelmons; Arme zappeln, Mund schreit. ④ **Landung** – Aufprall mit zwei Federhüpfern (Quetschen bei jedem Bodenkontakt), Staubwolken am Boden, kleiner Blitz.
- Neue Töne und Vibration je Schritt (Rumpeln beim Spähen, „evolve“ beim Absprung, „boing“ bei der Landung). Das Loch wackelt beim Ducken (`a.hj`/`a.hjy`), Lichtstrahlen werden stärker (`a.rays`).
- Die Szenen danach (Staunen, Umschauen, Winken, Tanzen …) laufen unverändert, nur später.

---

## v3.310 – Ausbruch: die 3D-Figur lebt (05.12.2026, nur Entwicklermodus)

- **Szenen statt Dauerwackeln** (`ausbLife`, `AUSB_ACT` in `src/js/65-welt-ausbruch.js`): Nach dem Landen staunt das Pixelmon (Schreck-Hüpfer, Hände vor dem Gesicht, großer Mund), schaut sich um (Kopf und Körper drehen, Hand über den Augen, Hand auf der Hüfte), winkt Hallo (Kopf geneigt, fröhlich zugekniffene Augen, Schwanz wedelt), zeigt auf dich und redet (Lehnen zur Kamera, Mund klappt), tanzt im Takt (Hüpfer mit Quetschen/Strecken, Arme wechseln, Wiegen, Flügel/Ohren), verbeugt sich, zwinkert und winkt Tschüss.
- **Mimik:** Mund (`mouth`) öffnet/schließt/grinst, Augen weiten sich, kneifen fröhlich, blinzeln (manchmal doppelt) und zwinkern; Ohren, Flügel und Schwanz reagieren je Szene.
- **Pixel-Emotes und Sprechblasen** (`ausbEmote`, `ausbBubble`, `AUSB_EMO`, `AUSB_SAY`) folgen dem Kopf der Figur: „!“, „?“, Herz, Note; Blasen „Wow … echt?!“, „Hallo!“, „Du bist echt!“, „Bis bald!“. Dazu leise Pixelmon-Sounds je Szene und Tanz-Takt.
- Verweildauer `AUSB.stay` von 7 s auf 10,4 s. Der Ganzkörper-Dreher ist entfallen (Drehungen kommen aus den Szenen); beim Verabschieden dreht sich die Figur weiterhin einmal beim Wegfliegen.

---

## v3.309 – Stick Bridge ersetzt Pixel-Pong (05.12.2026)

- **Neues Minispiel „Stick Bridge“** (`src/js/85-spiele-stick-bridge.js`): Finger gedrückt halten, der Stock wächst; loslassen, er kippt als Brücke zur nächsten Insel. Zu kurz oder zu lang = Absturz. Roter Punkt in der Inselmitte = „PERFEKT“ (+2 Punkte).
- **Läufer ist dein gewähltes Pixelmon** und trägt einen auffälligen Camping-Rucksack (orange Korpus, rote Klappe, blaue Schlafrolle, gelbe Tasche, pendelnder Anhänger, Träger über dem Körper); Maße aus der echten Pixelmon-Geometrie.
- **Pixelwelt-Stil:** Welt-Hintergrund der App, LCD-Palette, Umriss `OUT`, Gras-/Ziegel-Inseln, Bambus-Stock, Funken; Kachel im Spiele-Menü mit eigenem Brücken-Symbol (`SPR.bridge`: Stock zwischen zwei Inseln); den Rucksack trägt nur das Pixelmon im Spiel.
- **Pixel-Pong entfernt** (Funktionen, Kachel, Dev-Testprofil). Rekord jetzt `S.stats.bestBridge` (`defaultState`); alte `bestPong`-Werte in Spielständen bleiben unberührt und werden nicht mehr gelesen. Der Ton `pong` bleibt (Spielzeug-Animation, Hopser).

---

## v3.308 – Ausbruch in die echte Welt (05.12.2026, nur Entwicklermodus)

- **Neue Außen-Animation** (`src/js/65-welt-ausbruch.js`, DEV-Pult → Reiter „Draußen“ → „Ausbruch in die echte Welt (3D)“): Das Pixelmonster ist draußen, springt nach oben und dann auf dich zu (wird immer größer), prallt beim ersten Mal benommen am echten Glas ab (kleine Risse, Sterne), nimmt Anlauf, und beim zweiten Sprung zerspringt das Glas: Risse über den ganzen Bildschirm, Scherben fliegen dir entgegen, ein Loch entsteht. Das Pixelmonster rutscht durchs Loch und kommt als **3D-Figur** heraus (gleiche Bauteile und Farben wie 3DPX, `_dpx.drv.buildPixelmonDriver`, `DPX_COL`).
- Danach bleibt die 3D-Figur `AUSB.stay` (7 s) vor dir, dreht sich, zieht sich zurück; Loch schließt sich, Risse heilen, die Pixel-Figur ist wieder draußen (`walkPoof`).
- Ebenen: Rück-Leinwand (Loch, Sprite, Risse), WebGL-Leinwand (durchsichtig), Vorder-Leinwand (Scherben, Funken, Blitze) – alle ohne Touch-Abfang, die App bleibt bedienbar. ■-Knopf oben rechts und Esc beenden sofort. Endet der Ausflug, wird sofort aufgeräumt.
- **3D-Figur lebt** (`ausbBones`/`ausbLife`): Körperteile werden über ihre Namen (`arm-left/right`, `foot-left/right`, `head`, `eye-left/right`, `wing-*`, `tail`, `ear`) bewegt – beim Herauskommen zappeln Arme, Füße, Flügel und Schwanz wild und klingen ab, federndes Landen, Winken zum Hallo und Tschüss, Kopf schaut sich um, Blinzeln, Atmen, kleine Hüpfer. Linien ohne solche Teile bewegen nur Körper und Kopf.
- Nicht im Spielstand, kein Spieler-Zugang: ohne Entwicklermodus startet nichts.

## v3.307 – PXY-Spiel Nr. 2: Pixel Hopper (04.12.2026)

- **Neues Spiel „Pixel Hopper“** (`tools/games/pixel-hopper/`, fertig gebaut in `src/games/pixel-hopper/game.js`, Eintrag in `PXY_GAME_LIST`): Endlos-Läufer in drei Spuren, aus Andis Jugend-Projekt „Super Hopper“ komplett auf Pixel You umgestellt (Name, Beschriftung, Design, Texte deutsch).
- **Aus Pixel Racing übernommen:** dein Pixelmonster als 3D-Figur (`buildPixelmonRacer`, Linie über `api.petLine()`), Retro-Pixel-Renderer (`PxyRenderer`: GROB 240 × 136 / FEIN 480 × 272), Menü-Optik. Aus der App: Gegner-Gesichter (`api.rivals`) – die Hindernisse sind deine Gewohnheits-Bosse, bei einem Treffer steht ihr Name im Bild; Name des Pixelmonsters.
- **Spielablauf:** ◀ ▶ (oder Nub/Stick) Spur wechseln, ✕ / ▲ springen, ▼ schnell landen, START Pause. Pixel-Sterne geben +25 m. Fünf Welten (Bonbon, Neon, Abendrot, Minze, Mitternacht) zufällig je Lauf. Tempo steigt bis zu einer Grenze. Titelbild mit hüpfendem Pixelmonster. Eigene kleine Töne (nur wenn Ton erlaubt).
- **Belohnung:** ab 30 m, 3 + Strecke/50 Münzen (höchstens 30) im Tageslimit der Minispiele (`api.reward`); Bestwert in `api.store`.
- **Cover:** eigenes Hochformat-Cover im PXY-Startmenü (`pxyCoverHopper`); drei Kacheln (Racing, Hopper, „BALD MEHR“).
- `tools/games/build.mjs`: neuer Schalter `--skip-libs` (nur das Spiel bauen). Pixel Hopper importiert Renderer, Figuren und Typen direkt aus `tools/games/pixel-racing/src/…`.
- Dateien: `tools/games/pixel-hopper/*`, `tools/games/build.mjs`, `src/games/pixel-hopper/game.js`, `src/js/67-pxy-spiele.js`, `src/js/01-runtime.js`, `docs/21-pxy-konsole.md`, `package.json`.
- Nicht im Browser/auf dem Gerät getestet (Schnellmodus): Spiellogik per Rauchtest ohne Grafik, `pxy-spiele`/`pxy-konsole` laufen grün (25/25).

`APP_VERSION` auf **3.307**, `package.json` auf **3.307**.

## v3.306 – Quest-Zähler fest, PXY: kein Flackern, Tasten, Stick, Select, HOME, Pixel-Racing-Cover (04.12.2026)

- **Quest mit Zähl-Ziel (z. B. Schritte):** Die Zählerbreite wird nach dem Ziel fest reserviert (`cntFix` in `44-view-quests.js`, Schrift stufenweise kleiner, `nowrap`) – die Karte wird beim Hochzählen (z. B. `0/10000` → `1000/10000`) nicht mehr höher.
- **PXY, Vollbild-Wechsel ohne Flackern:** `#app` und `nav` sind bei `body.pxyopen` unsichtbar (nicht nur verdeckt); der Wechsel blendet das Gehäuse kurz aus (`#pxy.swap`, `pxySwap`) und passt danach einmal neu an; `_handleResize` (`02-resize-handler.js`) rechnet bei offener PXY nichts im Hintergrund und holt es beim Schließen nach.
- **PXY-Tasten:** Symboltasten ca. 24 px weiter nach unten, grüne LED mittig darüber. HOME ist eine runde Taste mit Haus-Symbol und hellem Rand, abgesetzt von SELECT/START.
- **Analogstick:** größere Tastfläche mit leichtem Andeutungsring (Normal: Nub `::before`, `nubR` 22 → 30; Vollbild: 150 statt 100 px, innen unverändert). Nub und Vollbild-Stick lösen immer auch Richtungstasten aus (`mkDirs`) – im Startmenü und in jedem Spiel wirkt er wie ein zweites Steuerkreuz.
- **Vollbild:** neue SELECT-Taste links neben START (verschieb-, skalier- und rücksetzbar wie die anderen).
- **Pixel-Racing-Cover:** Hochformat-Cover im Startmenü (`pxyCoverRacing` in `67-pxy-spiele.js`, im Code gezeichnet, zwischengespeichert); Kacheln 106 × 150. „BALD MEHR“ als dunkle Hülle.
- Arena-Kampf: bewusst unverändert (Wunsch).
- Dateien: `src/js/01-runtime.js`, `02-resize-handler.js`, `44-view-quests.js`, `67-pxy-konsole.js`, `67-pxy-spiele.js`, `src/css/67-pxy-konsole.css`, `73-quests-neu.css`, `docs/21-pxy-konsole.md`, `package.json`.
- Nicht getestet (Schnellmodus); nur Syntaxprüfung (`node --check`). Betroffene Tests: `pxy-konsole`, `pxy-spiele`, `starterquests`, `habits`, `runtime`.

`APP_VERSION` auf **3.306**, `package.json` auf **3.306**.

## v3.305 – Sammel-Korrekturen: Spielzeug, Start-Fenster, Doppeltipp, Quests, Retro-PC, Vollbild-Ruhe (04.12.2026)

- **Spielzeug draußen wird nicht mehr abgeschnitten:** Die Leinwand je Spielzeug ist jetzt 96×96 statt 30×30 Pixel-Einheiten (`OT_SPAN`, `otDrawPixel`/`otPlace` in `65-welt-spielzeug.js`); `ttPx` kennt einen „freien Modus“ (`TT_FREE`, `79-toy-tap.js`) – Rakete, Frisbee, Herzen, Noten usw. laufen über den alten Rand hinaus. Im Zimmer unverändert.
- **Start-Fenster „Quests auswählen“:** das Etikett „N GEWÄHLT“ ist immer vorhanden (bei 0 unsichtbar, feste Mindestbreite) → der Kategorie-Kopf wird beim ersten Haken nicht mehr höher, nichts springt (`starterQuests`, `.sqpill`).
- **Doppeltipp-Hintergrund nur im Pixel-Reiter:** Erlaubnisliste statt Ausschlussliste (nur in `#view[data-tab=pet]`, nie bei Vollbild-Fenster, Polaroid, Kampf, Fenster).
- **Quests, Filter „ALLE“:** Beim Abhaken folgt die Ansicht der Quest nicht mehr nach unten; verankert wird an der Filterleiste (`viewAnchorGet`, `42-render-shell.js`). Andere Filter unverändert.
- **Retro-PC:** Titelleiste „VIRTUAL PIXEL MACHINE“; unten im grünen Bildschirm steht fest „PX-OS 1.0“ (`.rconver`).
- **Vollbild-Ruhe (Retro-PC, Schoner, PXY, 3DPX):** Der zentrale Takt pausiert bei `screenCovered()` (`taktKick`); Zufalls-Ereignisse, Reiter-Animation, Spiel-Blase, Seiten-Hintergrund (`pskyDraw`), Polaroid und Töne von Ausflug/Spielzeug prüfen `screenCovered()`; schwebende Elemente (Blase, Spielzeug-Taste, Kampf-Pad, Stopp-Knopf, Leinwände) sind per CSS ausgeblendet (`69-retro-pc.css`).
- Nicht geändert (Wunsch): Bedürfnis-Balken per Wisch.
- Dateien: `src/js/01-runtime.js`, `02-takt.js`, `42-render-shell.js`, `44-view-quests.js`, `65-welt-ausflug.js`, `65-welt-extras.js`, `65-welt-spielzeug.js`, `67-reiter-anim.js`, `67-zufall-takt.js`, `69-retro-pc.js`, `72-patches-v3.13-v3.23.js`, `74-patches-v3.33-v3.50.js`, `79-toy-tap.js`, `99-polaroid.js`, `src/css/30-v2-components.css`, `src/css/69-retro-pc.css`, `package.json`.
- Nicht getestet (Schnellmodus); nur Syntaxprüfung (`node --check`). Betroffene Tests: `toy-tap`, `items`, `walk`, `starterquests`, `popup-flow`, `retro-pc`, `takt-vorrang`, `vorrang`, `reiter-anim`, `seiten-hintergruende`, `habits`, `questfollow`.

## v3.304 – PXY-Vollbild: Analog-Stick bei Pixel Racing (04.12.2026)

- Im Vollbild ersetzt bei Pixel Racing ein **Analog-Stick** das Steuerkreuz (`.pxyst`, `#pxy.stick`, Eintrag `stick: true` in `PXY_GAME_LIST`). Er lenkt stufenlos über `pxyAxis()`; nach unten drücken bremst, in den Menüs wirken die Richtungen wie Tastendrücke. Verschieb- und skalierbar im Bearbeiten-Modus (✥), Zurücksetzen mit ↺. Andere Spiele und die normale Konsole behalten das Steuerkreuz.
- Dateien: `src/js/67-pxy-konsole.js`, `src/js/67-pxy-spiele.js`, `src/css/67-pxy-konsole.css`, `docs/21-pxy-konsole.md`.
- Nicht getestet (Schnellmodus); nur Syntaxprüfung und die PXY-Tests.

`APP_VERSION` auf **3.304**, `package.json` auf **3.304**.

---

## v3.303 – Pixel Racing: Pixelmon als Fahrer, keine Bosse mehr (04.12.2026)

- **PXY · Pixel Racing:** Die Fahrer sind jetzt die 3D-Pixelmon (gleiche Figuren wie in 3DPX) statt Tierkostüm mit Gesicht. Du fährst mit der Linie deines Pixelmonsters, die Gegner sind die übrigen Linien der Reihe nach (bei Platz-Anzahl über 11 wiederholen sie sich). **Bosse und Kronen sind entfernt**, es gibt keine größeren Boss-Karts mehr; die Gegner aus der App (`api.rivals`) werden im Rennen nicht mehr benutzt.
- Neue App-Schnittstelle `api.petLine()` (`67-pxy-spiele.js`).
- Quellen: `tools/games/pixel-racing/src/kart/pixelmonDrivers.ts` (neu), `kartModel.ts`, `roster.ts`, `pxy/api.ts`. **`src/games/pixel-racing/game.js` wurde von Hand gepatcht**, weil hier kein npm/three zum Neubauen da war (Banner-Zeile bleibt; vorne eingefügt `window.__pxyPixelmon`). Bei der nächsten Gelegenheit mit `cd tools/games && npm install && node build.mjs pixel-racing` aus den Quellen neu bauen – das Ergebnis ist inhaltlich gleich.
- Nicht getestet (Schnellmodus); nur Syntaxprüfung und ein Trockenlauf der 12 Figuren mit three.js r186.

`APP_VERSION` auf **3.303**, `package.json` auf **3.303**.

---

## v3.302 – Neue Wesen Dino + Häufchen, 3DPX komplett (04.12.2026)

- **Dino (Element Urzeit)** und **Häufchen (Element Kompost)** als neue Linien mit je 10 Stufen, Sprüchen, je 2 Alltagsszenen und 10 Geschichtskapiteln (`78-wesen-urzeit-haufen.js`). Eier erscheinen nach dem Roboter in der Eier-Auswahl; alle Schleifen über `LINES` (Dev-Menü, Besucher, Looks) nehmen sie automatisch mit.
- **3DPX:** jetzt alle 12 Linien. Neu: Elefant, Baumwesen, Dino, Häufchen (`buildElefant`, `buildBaum`, `buildDino`, `buildHaufen`); die Linienwahl ‹ › läuft über `DPX_LINES.length` statt fest 8.
- Nicht getestet (Schnellmodus); nur `node --check` auf die geänderten Dateien.

`APP_VERSION` auf **3.302**, `package.json` auf **3.302**.

---

## v3.301 – 3DPX + Finger-Anzeige (04.12.2026)

- **3DPX:** neuer Knopf bei den Bedürfnissen (neben PXY). Öffnet eine Vollbild-Ansicht mit allen 8 Pixelmon-Linien als 3D-Figuren auf schwarzem Hintergrund (`67-3dpx-viewer.js`, `67-3dpx-viewer.css`). Drehen mit dem Finger (mit Trägheit), Zwei-Finger-Zoom; Tasten: Linie ‹ ›, Stufe − +, Auto-Drehen, Blick zurücksetzen. Auch bei Monster-Pause nutzbar.
- **PXY-Konsole:** Finger-Anzeige – jede erkannte Berührung bekommt einen Leuchtring, oben zählen Punkte die gleichzeitigen Finger (`pxyBind`, `.pxyfd`/`.pxyfg`).

## v3.300 – PXY: Vollbild-Knopf (03.12.2026)

- **Vollbild-Knopf oben links** auf der PXY (`.pxyfs`, `pxyFull`): Ein Tipp blendet Gehäuse und Tasten aus, nur das Display füllt den Bildschirm (`pxyScaleFull`, Pixel der Pixel-Ebene weiter ganzzahlig, schwarzer Rand). Der Knopf bleibt halbtransparent oben links und beendet das Vollbild wieder. Im Browser/PC zusätzlich echtes Vollbild (`requestFullscreen`; Esc beendet es). Im Vollbild liegen nur die nötigsten Tasten halbtransparent über dem Display (`.pxyov`/`.pxyob`): Kreuz ▲◀▶▼, ✕ (Gas), □ (Bremse), △ (Zurücksetzen), START (Pause); dazu weiter Gamepad/Tastatur und Tippen ins Display. HOME/SELECT/L/R nur im Normalmodus.
- **Pixel Racing, Kamera „Kostüm-Blick“ repariert:** (1) Die Kamera rechnete mit der Weltmatrix des Karts vom Vorbild (`root` wurde in `syncVisual` gerade erst bewegt) – sie hing ein Bild hinterher und ruckelte bei Tempo und in Kurven. Jetzt `updateWorldMatrix(true, false)` inkl. Eltern (`game/cameras.ts`). (2) Beim Zurückschauen (L) wurde das Kostüm wieder eingeblendet, die Kamera saß mitten darin und sah Innenflächen. Jetzt bleibt es im Kostüm-Blick immer versteckt. Die gebaute `src/games/pixel-racing/game.js` wurde an beiden Stellen von Hand mitgezogen (kein esbuild verfügbar) – beim nächsten `npm run build` in `tools/games` kommt dasselbe aus der Quelle.
- **Vollbild-Tasten größenverstellbar:** Im Bearbeiten-Modus erscheint oben mittig ein Bedienfeld: Regler **Größe** (60–180 %, für die angetippte Taste, ohne Auswahl für alle; „ALLE“ hebt die Auswahl auf) und Regler **Sichtbar** (30–100 %, alle Tasten). Gespeichert in `S.pxy.pad[taste] = { x, y, s }` und `S.pxy.padOp`; ↺ setzt alles zurück. Tastatur-Pfeile bedienen die Regler, nicht das Spiel.
- **Vollbild-Tasten verschiebbar:** Neuer Knopf ✥ neben dem Vollbild-Knopf schaltet den Bearbeiten-Modus (gestrichelte Rahmen); Tasten mit dem Finger ziehen, Position wird gespeichert (`S.pxy.pad`, Bruchteile des Displays, kein Schema-Sprung), ↺ setzt zurück. Im Bearbeiten-Modus lösen die Tasten nichts aus; beim Verlassen des Vollbilds endet er.
- **L/R-Schultertasten abgerundet:** Sie sahen wie Flügel aus, weil die Enden über der Gehäuse-Rundung in der Luft hingen. Jetzt kürzer (126 px), weiter innen auf dem geraden Teil der Oberkante, in Gehäusefarbe (dunkler Lackverlauf mit hellem Rand) und mit rundem Außenende; Tastfläche `.pxyshhit` angepasst.
- Dateien: `src/js/67-pxy-konsole.js`, `src/css/67-pxy-konsole.css`, `docs/21-pxy-konsole.md`.

`APP_VERSION` auf **3.300**, `package.json` auf **3.300**.

---

## v3.299 – PXY: Startbildschirm, Pixel Racing (Zwischenstand) + Korrekturen (03.12.2026)

- **L und R gehen jetzt:** Die Schultertasten lagen optisch hinter dem Gehäuse, die Gehäuse-Spalte fing jeden Tipp ab. Neu: Optik bleibt hinten (`.pxysh`, `data-kv`), eine unsichtbare Tastfläche (`.pxyshhit`) liegt obenauf und reicht etwas in die Gehäuse-Ecke.
- **Gehäuse lange drücken öffnet „Gerät & Design“ nur noch im Pixel-Reiter** – nie hinter der PXY, dem Retro-PC oder einem Fenster (auch der laufende Timer bricht ab, wenn inzwischen ein Vollbild offen ist).
- **DEV-Knopf** wird bei offener PXY ausgeblendet (lag über dem Gehäuse).
- **Startbildschirm der PXY** (`67-pxy-spiele.js`): Kacheln mit ◀ ▶ bzw. L R wählen, ✕ oder START startet, HOME zurück. Zweite Kachel „BALD MEHR“ als Platzhalter für kommende Spiele.
- **Pixel Racing** als erstes PXY-Spiel. Spiele liegen in `tools/games/<id>/` und werden erst beim Start aus `www/games/` nachgeladen (die App-Datei wächst nicht).
  - **Fantasiewelt „Pixelwald-Ring“:** eigener Himmel mit zwei Monden, Polarlicht und Sternen (vier Stimmungen, Option HIMMEL), Sternen-Asphalt, Leucht-Randlinien, Regenbogen-Randsteine, Regenbogenbogen statt Brücke, Bonbon-Pfosten und Kristallmauern mit Pixelmon-Werbung, Riesenpilze, schwebende Inseln mit Wasserfällen nach oben, Geisterschiffe, Riesen-Würfeltiere am Horizont, hüpfende Fans, Sternensee mit Piratenbucht, Pilz-Kathedrale, Glühwürmchen.
  - **Kostüm-Fahrer:** Tierkostüme mit runder Öffnung vorne, darin dein Pixelmonster bzw. deine Gegner und die Gewohnheits-Bosse aus der App (Bosse mit Krone). Alle Texte auf Deutsch.
  - Modelle: Kenney (CC0) + eigene Asset-Bibliothek, beim Laden zu wenigen Zeichenaufrufen gebacken (`world/bake.ts`). Modelle liegen nur einmal im Repo (`tools/games/<id>/assets/`).
- **Tests:** neu `tests/pxy-spiele.test.js` (ohne jsdom): Liste ↔ Quelle ↔ Bau, Startbildschirm, Speicher, Belohnung im Limit, Gegner/Bosse, Strecke und Fahrerfeld im Pixelmon-Universum.

## v3.298 – Battle Controller komplett neu (03.12.2026)

- **Alles Alte raus:** `65-welt-battle-engine.js` (Combo-Pad), `65-welt-battle-controller.js` (zwei Sticks, Fadenkreuz) und `65-welt-battle-pilot.js` gelöscht, ebenso ihre Stile in `65-welt-ausflug.css`. Neu: `65-welt-battle-pad.js` + `65-welt-battle-pad.css`.
- **Wie ein Spiel:** Steuerkreuz links, RPG-Menü in der Mitte (KAMPF · MAGIE · AKTION · ITEM mit Auswahl-Zeiger), großer A-Knopf rechts, Hinweiszeile („Steht auf: …“). Fenster bleibt verschiebbar, Deckkraft-Regler bleibt.
- **Steuerung:** ▲ Sprung, ▲ in der Luft Doppelsprung · ◀ ▶ laufen, am Rand zur nächsten Fläche · ▼ eine Ebene tiefer fallen.
- **Vorhandenes genutzt:** Zerstörung (kleine Fassung, heilt sich selbst) gegen das Element in Blickrichtung, Außen-Extras und friedliche Beschäftigungen über `walkDevGo`, Wurf-Physik, Spielzeug, Arten-Schalter `chaos`/`walkPeace`.
- **Fixes nebenbei:** Pad-Tasten zählen nicht mehr als „Nutzer arbeitet“ (das bremste das Laufen), lösen kein Ausweichen/Hochnehmen aus. `bcSay` in `45-arena-kampf.js` war ungeschützt – jetzt `btSay` mit Prüfung. Offener Punkt „Lenken im Fall / bcPilotChute“ erledigt (Datei weg).
- **Tests:** neu `tests/battle-pad.test.js` (ohne jsdom); `tests/v3275.test.js` prüft jetzt das neue Pad statt des Combo-Pads.

`APP_VERSION` auf **3.298**, `package.json` auf **3.298**.

---

## v3.297 – Retro-PC wie ein echter alter PC (03.12.2026)

- **Gehäuse:** Fenster-Titelleiste mit **X** zum Schließen, beiger Röhrenmonitor mit dickem Rahmen, Typenschild, Drehreglern und Betriebs-LED, darunter ein Rechnergehäuse mit zwei Laufwerken und rotem Netzschalter (`69-retro-pc.js` `rpcModal`, `69-retro-pc.css`).
- **Lesbarkeit:** ‹ DESKTOP, GRÜN/BERNSTEIN und AUS stehen jetzt **unten am Monitorrahmen** als dunkle Tasten mit heller Schrift. Ursache des weißen Hintergrunds: Die Leiste trug die Klasse `.rbar`, die global ein weißer Fortschrittsbalken ist – entfernt.
- **AUS** schaltet den PC aus (Knopf wird zu **EIN**); Schließen über X oder Zurück.
- **Konsole** unten auf dem Desktop: 45 % der Bildschirmhöhe statt 112 px.
- **Tests:** `tests/retro-pc.test.js` – Aufbau, keine `.rbar`, X/AUS/Netzschalter, Konsolenhöhe, WCAG-AA-Kontraste der Beschriftungen.

`APP_VERSION` auf **3.297**, `package.json` auf **3.297**.

---

## v3.296 – PXY-Konsole (Pixel-You-Handheld) (03.12.2026)

- **Fehlte:** Der frühere „PSP-Modus“ war nur ein DEV-Schalter im Entwickler-Pult (`S.devPsp`, dunkles Farbschema `html.psp-mode`) und stand nie in `updFnList()` – darum gab es keinen Knopf neben dem Schoner. Farbschema und Schalter sind entfernt.
- **Neu:** Knopf „PXY“ in den UPDATE-FUNKTIONEN neben „Schoner“. Öffnet eine eigene Vollbild-Ansicht (`src/js/67-pxy-konsole.js`, `src/css/67-pxy-konsole.css`): Breitbild-Handheld-Gehäuse mit L/R, Steuerkreuz (Diagonalen), Analog-Nub, △ ○ ✕ □, HOME/SELECT/START, Lautsprecher, LED.
- **Display:** feste Zeichenfläche 480 × 272 plus Pixel-Ebene 240 × 136 (ganzzahlig 2×), Gehäuse-Maßstab so gewählt, dass jedes Pixel gleich viele Gerätepixel hat. Platzhalter-Bild „PXY“ ohne Dauerschleife.
- **Tasten:** ein Eingabe-Modell für Touch, Tastatur und Bluetooth-Gamepad; Belegung und Spiele-Schnittstelle (`pxyRegisterGame`, `pxyRun`) in `docs/21-pxy-konsole.md` – vorbereitet für das Kart-Spiel.
- **Glas:** Lichtreflex folgt der Neigung (geglättet, Deckkraft 5–16 %, Sensor nur bei offener, sichtbarer PXY). Fest bei „Animationen entfernen“ oder Schalter aus (Einstellungen → Gerät, `S.settings.pxyGlare`, fehlt = an).
- Querformat-Sperre in der Handy-App, sonst dreht sich das Gehäuse im Hochformat. Zurück-Taste und HOME schließen; dahinter läuft nichts (`screenCovered`).
- **Fix nebenbei:** Automatische Fenster (`popupTick`, `40-ui-helpers.js`) warten jetzt, solange PXY oder Retro-PC offen sind – vorher konnten sie sich über das Vollbild legen.
- **Tests:** neu `tests/pxy-konsole.test.js` (ohne jsdom); `tests/bildschirmschoner.test.js` erwartet den PXY-Knopf.

- **Steuerkreuz** aus einem Stück (Kreuzform), kippt beim Drücken leicht in die Richtung (`pxyDpadTilt`).
- **Name:** Die Konsole heißt **PXY** (Pixel You) – „PSP“ ist eine geschützte Marke und kommt in Oberfläche, Code und Dateinamen nicht mehr vor.

`APP_VERSION` auf **3.296**, `package.json` auf **3.296**.

---

## v3.295 – Fix: Orientierung beim IndexedDB-Start, Web-Orientation-API (03.12.2026)

- **Fehler:** `applyOrient()` (`src/js/02-resize-handler.js`) prüfte `typeof S !== 'undefined'`. Weil `S` deklariert, aber beim asynchronen IndexedDB-Start noch `null` ist (`typeof null === 'object'`), warf `S.settings` einen Fehler; die gespeicherte Orientierung wurde in diesem Modus nie angewendet. Jetzt: echte Prüfung auf `S` (mit `try/catch` gegen die „temporal dead zone“) und zusätzlich `hooks.after('boot', applyOrient)`, damit die Einstellung nach dem Laden greift.
- **Fehler:** `screen.orientation.unlock()` liefert laut Spezifikation `undefined`, nicht ein Promise – das `.catch` darauf warf in echten Browsern. `lock`/`unlock` sind im Web-Zweig jetzt abgesichert.
- **Tests:** `tests/landscape-screenshots.test.js` war eine identische Kopie der Playwright-Datei `landscape-screenshots.spec.js` und scheiterte unter `node --test` sofort; die Kopie ist entfernt. Playwright-Tests laufen weiter mit `npx playwright test`.

**Nicht geändert:** Keine Spiellogik, kein Save-Daten, kein Balancing.

---

## v3.294 – Querformat (Landscape) Support für Handys (03.12.2026)

**Ziel:** PixelYou funktioniert sauber im Querformat auf Handys (320–430 px Höhe im Querformat = 568–915 px Breite) – Portrait bleibt COMPLETT UNVERÄNDERT.

**CSS-Layout (src/css/76-querformat.css – NEU, ~480 Zeilen):**
- `--dev-w` Variable ersetzt `min(372px, 94vw)` in allen CSS-Dateien (10-base.css, 30-v2-components.css)
- `--dev-w-landscape` berechnet sich aus verfügbarer Höhe: `min(372px, 94vw, calc((100dvh - safe-areas - 48px) * 0.85))`
- **Alle `vh` → `dvh` mit `vh` Fallback** + `env(safe-area-inset-*)` für Notches/Home-Indikator (20-readable-layout.css, 50-v3-additions.css, 57-polaroid.css, 65-welt-ausflug.css, 95-dev-pult.css, 76-querformat.css)
- **Device (.device/.console/.brand)** skaliert nach HÖHE im Querformat (Breite = `--dev-w-landscape`)
- **Nav** wird zu vertikaler Leiste rechts (fix, 64px breit) mit Safe-Area-Inset
- **Modals/Sheets** (`#mod .sheet`): `max-height: calc(100dvh - safe-areas - 24px)`, zweispaltige Grids
- **Arena/Boss-Canvas** (`.arenacv`, `#arena`): CSS-Skalierung, feste 320×256 interne Auflösung, `aspect-ratio: 320/256`, `image-rendering: pixelated`
- **Screensaver** (`#pxSaver3DCanvas`): `100dvw × 100dvh`
- **Polaroid** (`#polcv`, `.polaroid-canvas`): `max-height: 90dvh`, `max-width: 90dvw`
- **Dev-Pult** (`.devprev .dpscale`): nutzt `--dev-w-landscape`
- **Tablet/Foldable (≥600px Breite)**: eigene Regeln, `#app` max-width 720px, zentriert, breitere Nav (72px), größere Buttons/Device
- **Sehr schmale Handys (≤360px Höhe)**: `--nav-w-landscape: 56px`, kleinere Buttons/D-Pad
- **Portrait-Override**: `[data-orient="portrait"]` auf `<html>` deaktiviert ALLE Querformat-Regeln (Einstellung „Nur Hochformat“)

**JavaScript (src/js/02-resize-handler.js – NEU):**
- Zentraler debounced Resize/Orientation-Handler (~150ms)
- Aktualisiert `--dev-w` CSS Variable
- Triggert Neu-Berechnung: Walk-Ausflug (`walkScan`), Arena (`akSize`), Screensaver (`PSKY`)
- Schließt Tooltips/Popovers (`.tipbub`, `#pjpop`, `#polov`) bei Rotation
- Dispatcht `py:resize` und `py:orientchange` Custom Events
- Initialisiert `data-orient` auf `<html>` SOFORT anhand Fenstergröße (funktioniert auch headless)

**Arena-Kampf (src/js/45-arena-kampf.js):**
- Feste 320×256 interne Auflösung (`IW`/`IH`)
- CSS-Transform-Skalierung (`cssScale`, `cssTx`, `cssTy`)
- `AK_ATK_SCALE` Konstante für Attack-Rendering

**Walk-Ausflug (src/js/65-welt-ausflug.js):**
- `walkScan` Funktion für Resize-Neuberechnung der Spots/Platforms/Golf/Zap
- `scanT` Throttle-Variable

**Tests:**
- `tests/landscape.test.js` – 16 Unit-Tests (CSS-Variablen, Media Queries, Portrait unverändert, keine festen Breiten >480px, JS-Handler)
- `tests/landscape-screenshots.spec.js` – 15 Playwright E2E-Tests mit Screenshots für 12 Gerätegrößen (Phone 320–430px Portrait/Landscape, Tablet, Foldable) + Portrait-Override + Arena Canvas + Dev-Pult

**Nicht geändert:** Keine Spiellogik, kein Save-Daten, kein Balancing. Portrait-Modus identisch zu v3.293.

`APP_VERSION` auf **3.294**, `package.json` auf **3.294**.

---

## v3.293 – Tab-Leiste (Trennung zu den Kassetten) wird zerstört (03.12.2026)

**Meldung:** Die Leiste unten (die Trennung zu den Kassetten/Reitern) wurde bei der Zerstörung nicht beachtet, Teile blieben dort hängen, obwohl der Bereich schon zerstört war.
- **Ursache:** Nur die Kassetten (`#nav button`) waren Ziele, nicht die Leiste `#nav` selbst. Außerdem ist der Oberrand der Leiste der Boden der Zerstörung (`czFloorY` → `otBotY`): Bruchstücke blieben darauf liegen, auch wenn alles andere weg war.
- **Fix:** `#nav` in `CZ_SEL` (Ebenen-Logik: erst dran, wenn ihre Kassetten fertig sind – `czInner` kennt jetzt `#nav button`). Zerstört (`czSolid` false) ist sie kein Boden mehr: `czNavGone()` → `czFloorY` = unter dem Bildschirm, liegende Stücke fallen (`czRestCheck`) und werden außerhalb entfernt. Fällt die Leiste selbst (`mode: drop`), nutzt sie als Ziel die Bildschirmunterkante + 400 statt ihres eigenen Oberrands. `opt.small`-Aktionen und der Plattform-Fallback (`czPlatsFor`) lassen sie aus.
- **Nicht geändert:** `otBotY()` (Boden für das Pixelmonster) – es steht weiter über der Leiste.

**Tests:** `tests/kopfleiste-ebenen.test.js` erweitert. **CI-Korrektur:** `czNavGone` (physik) prüft jetzt `typeof _cz/document/czSolid`, weil `tests/zerstoerung-physik.test.js` die Datei allein in einer VM lädt (sonst „_cz is not defined“, 4 rote Tests). `APP_VERSION` auf 3.293.

---

## v3.292 – Kopfleiste wird zerstört, Ebenen-Wertung verbessert (03.12.2026)

**Kopfleiste (Logo, Online-Punkt, Ton, Münzen):** war nie Ziel, aus vier Gründen: (1) nicht in `CZ_SEL` (2) `czTargets` schloss alles oberhalb der Inhaltsgrenze `top` aus (3) Ton-/Online-Knopf (~24 px) fielen durch die Mindestbreite 30 (4) `czTick` übersprang Records mit `base.bottom < vpTop` (Culling) – sie wurden nie bewegt.
- `65-welt-zerstoerung-config.js`: `'#topbar .logo'`, `'#topbar button'` in `CZ_SEL`. `65-welt-zerstoerung-targets.js`: `czInTop`, Ausnahmen für Bereich und Mindestgröße (20×14), `czDist` (Kopfleiste zählt „halb so weit“) in `czPickNear`. `65-welt-zerstoerung-dom.js`: `r.inTop`. `65-welt-zerstoerung.js`: kein Culling für `r.inTop`.
- **Fairness:** `czPickTarget` bevorzugt die Kopfleiste mit 35 %, solange nach ≥ 2 Angriffen noch nichts dort beschädigt ist (nicht im Mini-Chaos).

**Ebenen-Logik (`czPickTarget`, `czSemanticLayer`):**
- Bei `preferNear` zählte bisher nur die Entfernung – die Ebenen-Sortierung galt nur im Zweig ohne Nähe. Jetzt: Wertung = Entfernung + 220 Malus für Container, deren vordere Ebene noch nicht fertig ist + 20 je Ebenenstufe darunter. Weich, damit nichts dauerhaft blockiert (v3.288). Ohne Nähe: Ebene absteigend, dann Blätter zuerst.
- `.logo` in `#topbar` = Ebene 4.

**Tests:** neu `tests/kopfleiste-ebenen.test.js` (Quelltext-Prüfungen). **Nicht ausgeführt** (Schnellmodus). `APP_VERSION` auf 3.292. Beschreibung in `docs/12-welt-ausflug.md`.

---

## v3.291 – Arena: Bosse erwachen jetzt wirklich bei Zerstörung (03.12.2026)

- **Ursache:** Der Arena-Ring (`.ringwrap`) stand nicht in `CZ_SEL` – die Zerstörung hat ihn nie als Ziel gewählt. Außerdem setzte `arenaRing()` kein `data-foe`, deshalb fand `bcArenaCheckStart` nie einen Boss und das „Boss erwacht“-Ablauf (`65-welt-battle-pilot.js`) startete nie.
- **Fix:** `#view .ringwrap` in `CZ_SEL` (`65-welt-zerstoerung-config.js`), Ebene 4 in `czSemanticLayer` (`65-welt-zerstoerung-targets.js`), `data-foe` = erster aktiver Boss in `arenaRing()` (`70-patches-v2.60-v2.83.js`).
- `APP_VERSION` und `package.json` auf 3.291; Beschreibung in `docs/12-welt-ausflug.md`.

---

## v3.289 – Flüssiges Scrollen & Abhaken, echte Bildschirm-Daten vom Handy, Papierkorb-Test (02.12.2026)

**Scrollen / Abhaken (Meldung: „beim Abhaken springt es, beim Scrollen ruckelt es“):**
- **Quests auswählen** (`starterQuests`, `44-view-quests.js`): Ein Tipp auf eine Vorlage baut das Fenster nicht mehr neu auf, es schaltet nur Haken, „N GEWÄHLT“ und den Knopf um. `scrollIntoView` läuft nur noch beim Aufklappen einer Kategorie.
- **Fenster** (`modalAnchorKeep`, `40-ui-helpers.js`): Die Nachkorrekturen der Scroll-Lage (60–500 ms) stoppen, sobald der Finger/das Mausrad scrollt (`touchstart`, `wheel`, `pointerdown`, `keydown`) – gilt für alle Fenster.
- **Ansicht** (`renderView`, `42-render-shell.js`): neue Helfer `viewAnchorGet`/`viewAnchorKeep`. Das zuletzt angetippte Element (`data-hid`, `data-q`, `data-inc`, `data-dec`, `data-ck`, `id`) behält nach dem Neuaufbau seine Bildschirm-Lage. Sortiert sich die Quest-Liste beim Abhaken um, springt nichts mehr (Messung: vorher ca. 90 px, jetzt unter 1 px).
- **CSS** (`73-quests-neu.css`): `overflow-anchor:none` auf `#view`, `.sheet`, `#mbody` – das Scroll-Anchoring des Browsers arbeitete gegen die eigene Wiederherstellung.
- **Wisch-Geste** (`bindQuestSwipe`, `77-repeat-skip.js`): Karte wird nur nach einem echten Seitwärtswisch zurückgesetzt, nicht bei jedem Tipp.

**Gerätegröße (Xiaomi & Co.):**
- **Neu: `PixelUi.getScreenInfo`** (`native/widget/PixelUiPlugin.java`, braucht neue APK): echter Radius der runden Ecken (Android 12+, `RoundedCorner`), Kamera-Ausschnitt (`DisplayCutout`, Android 9+) und Pixeldichte, in CSS-Pixeln. Gelesen am Fenster (`getRootWindowInsets`), unabhängig davon, ob die WebView die Insets bekommt.
- **`screenFrame()`** (`39-geraet-form.js`) nimmt die echten Werte (Feld `real: true`), sonst wie bisher die Schätzung (≈ 10 % der kurzen Seite, 18–46 px) und `env(safe-area-inset-*)`; bei den Rändern gilt der größere Wert. Neu gelesen bei jeder Größenänderung (`screenNativeRefresh`).
- **Drehen/Fenstergröße** (`90-loop-boot.js`): erkannt an der Fensterbreite statt `screen.width > screen.height` (`screen.*` meint das ganze Gerät, nicht das App-Fenster; Tastatur ändert nur die Höhe).
- **Vollbild-Leinwände** (`#petsky`, `#walkcv`, `#racv`, `#otcv`, `#czglass`, `#czburn`, Pixel-Update, Garten, Events, Krümel): `position:fixed; inset:0; width:100%; height:100%` statt `100vw × 100vh` – CSS-Größe und Pixelgröße (`innerWidth × innerHeight`) stimmen immer überein.

**Papierkorb-Test:** `69-papierkorb-entwuerfe.js` – die Prüfung `typeof window !== 'undefined'` vor den Flush-Listenern war entfernt worden; `tests/papierkorb.test.js` (VM ohne `window`) schlug mit „window is not defined“ fehl. Wieder drin.

**Versioning:** `APP_VERSION` 3.288 → **3.289**, `package.json` 3.288 → **3.289**.

---

## v3.288 – Zerstörung-Overhaul: Barrier-Bug, czdark-Persistenz, Combo-Integration, Farbwähler-Fix (02.12.2026)

**Zerstörung (65-welt-zerstoerung*.js):**
- **Barrier-Bug behoben:** `czSolid()` gibt jetzt `false` bei `burn > .85` **ODER** `polyArea/full < .45` – zerstörte Elemente tragen keine Stücke mehr. Neues `czWakeRestingOn(C, el)` weckt alle ruhenden Stücke auf, die auf dem fallenden/verbrannten Element lagen (Bounding-Box-Overlap + 4px Toleranz), damit `czRestCheck` sie im nächsten Tick fallen lässt.
- **czdark-Persistenz:** Screen-Off-Dimming (`.czdark`) überlebt Rebuilds (Tab-Wechsel, Minimieren). Flag `r.czdark` in `czRec`/`czRecApply`/`czRecReset`/`czCleanup` gespiegelt – Klasse wird nach Neuaufbau sofort wieder gesetzt.
- **Battle Engine Combo-Integration:** `czStart()` prüft und verbraucht `C.combo` (vom Battle Engine gesetzt) als festen `seq` für Auto-Destruction. Sequenzen (z.B. Wasser→Blitz) laufen jetzt auch außerhalb des Combo-Pads.
- **Semantic Layer:** `CZ_LAYER.done = .7` (70%) beibehalten – Container fällt erst, wenn die meisten Inhalte weg sind.
- **Piece-Lifecycle:** `CZ_DMG.minArea = 80` (Lösch-Schwelle), `fadeAfter = 7000ms`, `pieceMax = 56` unverändert – funktioniert.

**Aussehen-Fenster (82-look-editor.js + CSS):**
- **Farbwähler (`.swatch.pick`)** hat jetzt feste 34×34px, 3px Rand, `border-radius:50%` – gleiche Größe wie normale Farbfelder. Körperfarbe & Augenfarbe sitzen nun perfekt mittig nebeneinander in der `.row.wrap`.

**Versioning:** Ein Bump für gesamtes Overhaul-Paket: `APP_VERSION` 3.287 → **3.288** (+0.01), `package.json` 1.0.0 → **3.288**.

---

## v3.287 – Zerstörung: alle Anzeigen, halbe Elemente, Splitter verschwinden, besserer Ablauf (02.12.2026)

Anzeigen im Pixel-Reiter (Charakter, Entwicklung: XP-Balken, Stufen-Punkte, Eigenschaften, Radar …) sind jetzt Ziele, obwohl sie nicht klickbar sind (`CZ_SEL`, `czSemanticLayer`). Elemente, die unten über den Rand ragen, zählen mit, sobald 24 px sichtbar sind. Kleine liegende Teile lösen sich nach ~7 s auf, eine Obergrenze für Teile und Partikel hält das Handy flüssig (`CZ_DMG.fadeArea/fadeAfter/partsMax`). Größtenteils zerstörte „Barrieren“ tragen nichts mehr (`czSolid`). Ablauf: gewichtete Angriffswahl ohne Wiederholungs-Schleifen, kleine Folge-Geschichten (Feuer → Wasser …), Tempo nach Größe des Angriffs (`czPickAct`, `CZ_FOLLOW`, `CZ_SIZE`).

---

## v3.286 – Kuscheln, Erziehen im Alltag, Pflege-Werkzeuge im Verhältnis (02.12.2026)

**Kuscheln:** Pixelmonster groß im Bild, Füße als eigene Stelle, geheime Lieblingsstelle pro Tag, am Ende ein kleiner Moment (einschlafen, Küsschen, Freudensprung). **Erziehen:** Reiter „Alltag“ – das Pixelmonster macht ab und zu Unfug oder etwas Tolles (`mannersLiveTick`, höchstens alle 8 Min.), die Szene läuft als Animation, darunter die letzten Situationen und ein 7-Tage-Verlauf. Trick-Schule bleibt. **Baden:** zählt gerubbelte Strecke × Werkzeugkraft, Flecken halten etwas aus (Schwamm ≈ 10–15 s, Schlauch ≈ 5 s, Hochdruck ≈ 2 s). **Klo:** mit der Hand 2 Tipps je Häufchen, Gold-Schaufel räumt alles in der Nähe.

---

## v3.285 – Mehr neu gruppiert, Vibration abschaltbar, PX-OS schöner (02.12.2026)

Mehr: „App“ aufgeteilt in **Pixel Me & Gerät**, **System**, **PX-OS** (Retro-PC + Baustellen-Kachel). Ton-Knopf oben mit drei Stufen 🔊 → 📳 nur Vibration → 🔇 lautlos; Einstellungen → Klang hat den Schalter „Vibration“; die zentrale Vibrations-Sperre (`31-bildschirm-aus.js`) beachtet ihn für alle Aufrufe. PX-OS: Tipp-Meditation entfernt, eigenes Spielwiese-Symbol, „Monster tippt“ in Phosphor-Farbe, schlanke Leiste, große Kugelmaus, schönere Diskette, Konsole unten (Befehle HILFE, VER, ZEIT, DATUM, NAME, CLS – nichts wird gespeichert).

---

## v3.284 – Spiele einheitlich „Pixel-“, Pixel-Pong mit Boss, goldene Münze (02.12.2026)

Namen: Pixel-Regen, Pixel-Pong, Pixel-Snake, Pixel-Schnitt, Pixel-Hopser. Pixel-Pong: zufälliger Boss/Sucht-Monster oben auf dem Skateboard (Brett = Schläger), dein Pixelmonster unten auf dem Skateboard mit Bratpfanne über dem Kopf. Münzwurf: Kopf zeigt dein Pixelmonster golden geprägt. Würfeln ohne Farbauswahl. „Links oder Rechts?“ entfernt.

---

## v3.283 – Fenster & Bedienung (02.12.2026)

Gegner beim Start: keine Mehrfachauswahl mehr – ein Tipp öffnet direkt das Anlegen; Sucht-Monster-Knopf heißt „Kampf beginnen!“. „Es ist geschlüpft!“ und „Aussehen & Outfit“ einheitlich: Name als Überschrift, Körper- und Augenfarbe einklappbar (Kopf zeigt die Farbe), Muster + Wangen in einer Reihe, ohne HD-Hintergründe (4 Kacheln je Reihe). „Willkommen! Kurz einrichten“ ohne Bild. Statistik-Filter nach Funktion gestaltet (Zeitraum/Anzeige/Bereich) mit Kurzinfo (lange drücken bzw. drüberfahren). Rucksack draußen im Pixel-Leder-Stil. SOS: Drang-Surfen entfernt, „Atemübung“ als ruhiges Vollbild (4 s ein, 6 s aus). Flieger der Zerstörung als süßer rosa Pixel-Flieger.

---

## v3.282 – Gehäusemuster je Gerät, Tagebuch-Kopf, sicheres Speichern, Bildschirm bleibt aus (02.12.2026)

Beim Umschalten Ei/Konsole auf der Pixel-Seite wechselt jetzt auch das Gehäusemuster (und „Zart/Deutlich“) – vorher blieb das Muster des anderen Geräts sichtbar. Tagebuch/Notizen: Kopfzeile wieder dunkel mit gelber Schrift (Bereichs-Muster galt fälschlich auch dort). **Speichern:** beim Minimieren/Verlassen wird sofort alles gespeichert (offene Entwürfe zuerst), zusätzlich alle 30 s (`flushAll`, `69-papierkorb-entwuerfe.js`). Zerstörung: einmal ausgegangener Bildschirm bleibt aus – auch nach Neuaufbau des Geräts und für alle Splitter.

---

## v3.281 – Keine alten Bruchstücke nach dem Minimieren (02.12.2026)

App minimiert → jede laufende Zerstörung wird beendet und alles heil gemacht (vorher nur beim Combo-Pad). Beim Zurückkommen werden übrig gebliebene Bruchstücke, Glas-/Brand-Ebenen und Sperren entfernt. Mitursache war der in v3.278 behobene Fehler in `czCleanup` (Elemente wurden nicht zurückgesetzt).

---

## v3.280 – Pixelmonster steht bei der Zerstörung nicht mehr still (02.12.2026)

Fand eine Aktion kein passendes Ziel (z. B. Bilder klauen, aber kein heiles Icon mehr), wartete das Pixelmonster 300 ms und probierte zufällig weiter – nach 12 Fehlversuchen 2 s Pause, es stand ruhig da. Jetzt probiert `czNextAct` sofort bis zu 6 andere Aktionen; passt keine, hüpft es herum und macht Ruß/Risse auf den Hintergrund.

---

## v3.279 – Pixel-Vorhang statt Zurückspulen nach großer Zerstörung (02.12.2026)

Nach über 90 s Zerstörung oder mehr als 60 beschädigten Teilen wird nicht mehr zurückgespult (das wurde dann fehlerhaft). Stattdessen zieht ein Bildrauschen-Vorhang zu, alles wird heil gemacht (`czCleanup`), der Vorhang geht wieder auf (`czWipe`, `CZ_CFG.rewindMaxMs/rewindMaxN`, CSS `#czwipe`).

---

## v3.278 – Pixelmonster geht zu jedem Ziel, Buchstaben fliegen weg, Spielwiese mit Bauen/Spielen, PX-OS-Knopf, Handy-Wände (02.12.2026)

**Bilder klauen / Buchstabensalat** (`czSeqStart`, `czSeqStep`, `czFlyNode`): Das Pixelmonster hüpft zu jedem Element, bevor es zugreift – meist einzeln, manchmal (25 %) mehrere nahe auf einmal. Buchstaben: 1–3 werden herausgerissen und als Bruchstücke weggeworfen (bleiben liegen), der Rest wird vertauscht – nichts fliegt mehr zurück.
**Behoben:** In `czCleanup` hatte ein Kommentar das Zurücksetzen verschluckt (Elemente/Bruchstücke wurden nicht heil gemacht). `otBotY` lieferte bei versteckter Reiter-Leiste (Spielwiese) den oberen Rand als Boden.
**Spielwiese:** zwei Phasen – Bauen (erzeugen, verschieben) → „💾 Speichern & los“ → Spielen (👾, 🎮); „✏️ Bauen“ zurück. Neue Elemente werden angehängt statt alles neu zu zeichnen. Werkzeugleiste und Combo-Pad sind nie Ziel und nie Plattform.
**PX-OS-Knopf:** erster Knopf in den Update-Funktionen (vor dem Tor), öffnet den Retro-PC.
**Handy-Wände:** Trümmer-Partikel prallen am Bildschirmrand und Boden ab; die Kamehameha-Welle (`energie`) endet an der Wand. Alle Animationen rechnen mit der Bildschirmgröße (`innerWidth`), auf dem Handy also entsprechend kürzer.
**Shop:** Kategorie-Leiste (`.chipgrid`) im hellen „PIXEL-SHOP“-Panel ist jetzt eigene Ebene: Chips → Leiste → Panel.

---

## v3.277 – Bilder klauen, Buchstabensalat, Bildschirm ganz aus, Retro-PC im Vollbild, Spielwiese (02.12.2026)

**Bilder klauen** (`CZ_DO.bilder`, `czIconOf`, `czYank` in `65-welt-zerstoerung-actions.js`): Das Pixelmonster hüpft zu unbeschädigten Knöpfen mit Icon, reißt das Bild heraus und wirft es weg. Das Bild liegt danach als Bruchstück am Boden und kann angestoßen werden; der Knopf bleibt ohne Bild zurück (bis zum Aufräumen).

**Buchstabensalat** (`CZ_DO.buchstaben`, `czTextNodes`, `czTextFly`; Zeichnen als `k:'char'` in `-draw.js`): Kurze Beschriftungen unbeschädigter Elemente fliegen Buchstabe für Buchstabe heraus und landen vertauscht wieder an ihrem Platz. Sie bleiben verdreht, bis aufgeräumt wird (`czCleanup` stellt `C.texts` wieder her). Beide Aktionen nur bei unbeschädigten Elementen, auch im Combo-Pad der Battle Engine (`CZ_ACTS` jetzt 21, `CZ_NAMES`).

**Bildschirm ganz aus** (`65-welt-zerstoerung.js`): Wird der Bildschirm von Ei oder Konsole getroffen, sind alle Teile (auch abgebrochene Stücke) einheitlich dunkel mit leichtem Flimmern statt teils schwarz, teils grünlich.

**Retro-PC** (`69-retro-pc.js`, `css/69-retro-pc.css`): echtes Vollbild (Android-Leisten weg über `saverSysBars`), obere Knöpfe größer und gefüllt, damit sie lesbar sind.

**Spielwiese (Prototyp)** (neu `69-spielwiese.js`): Programm im Retro-PC. Leere Vollbild-Fläche, oben Werkzeugleiste: Knopf, Kachel, Shop-Item, Panel, Chip, Text gezielt oder 🎲 ×10 zufällig erzeugen, mit dem Finger verschieben, 👾 holt das Pixelmonster, 🎮 öffnet die Battle Engine, 🧹 leert, ↺ lädt die letzte Szene (`S.ui.playLast`), „‹ PX-OS“ zurück. Startet jedes Mal leer.

**Tests:** `zerstoerung-module.test.js` (21 Aktionen). `APP_VERSION` auf 3.277.

---

## v3.276 – Wasser fließt und läuft leer, Eis in vielen Formen, Feuer mit Glutnestern, Ranken welken, alle Kacheln erkannt, Ebenen-Wechsel (02.12.2026)

**Echte Oberkante** (`65-welt-zerstoerung-parts.js`: `czTopAt`, `czTopSpan`, `czPolyTopAt`): obere Kante eines Elements an jeder Stelle – mit Drehung und Schnittform, sonst Ei-/Konsolen-Rundung. Grundlage für Wasser, Feuer und Raureif.

**Wasser** (`65-welt-zerstoerung.js`: `czPuddleStep`, `CZ_WATER`; Zeichnen in `-draw.js`): Pfützen liegen auf der echten (auch schrägen) Oberkante, fließen bergab, laufen an der tieferen Kante als Rinnsal ab (Tropfen fallen auf die nächste Fläche) und sind nach ~5 s weg – auf einer Schräge schneller. Kippt das Element, wechselt das Wasser die Richtung. Tropfen landen auf der echten Kante (durch ein Loch fallen sie durch). Nasse Elemente trocknen in ~6 s (vorher: Pfützen bis zu 45 s, immer waagerecht).

**Eis** (`-draw.js`: `czIceAdd`, `czIceFrost`, `czIceBurst`, `czIceStep`, `czIceDraw`, `CZ_ICE`): jeder Kristall ein Einzelstück – 3–24 px (viele kleine, wenige große), Plättchen, Schneeflocke mit Seitenästen oder Nadel-Büschel; wachsen sichtbar, Raureif sitzt auf der Oberkante gefrorener Elemente, beim Zerspringen fliegen die Kristalle weg, danach tauen sie ab und tropfen (vorher: gleicher Stern 4–10 px, verschwand mit der Aktion).

**Feuer** (`czIgnite(C, el, x)`, Zeichnen in `-draw.js`): startet am Einschlagpunkt und breitet sich ungleichmäßig aus, 2–4 flackernde Glutnester wandern, dazwischen Lücken mit Glut; Rauch und Funken aus den Nestern; folgt der echten Oberkante (vorher: gleich hohe Flammenlinie über die ganze Breite).

**Ranken** (`CZ_VINE`, `czVineStep`, `czVine`, `czMix`): 3 s wachsen → 5 s stehen und blühen → 3 s welken (Blätter braun, fallen ab, Blüten verblühen), ziehen sich zurück und verschwinden.

**Erkennung** (`CZ_SEL`, `CZ_SKIP` in `-config.js`; `WALK_SPOTS`, `walkScan` in `65-welt-ausflug.js`): Die Mehr-Kacheln (`.mt`, `.mhq-t`) standen auf keiner Liste – Zerstörung und Pixelmonster sahen dort nur die großen Panels. Jetzt: Mehr-Kacheln, Shop-Regal (`.fsec`) und -Leiste (`.fhead`) und jeder sichtbare Knopf im Inhalt; Abhak-Knöpfe und Eingabefelder nie. Das Pixelmonster läuft auch darauf (jedes Element nur einmal).

**Ebenen-Wechsel** (`-targets.js`: `czLayerDone`, `CZ_LAYER`, `czPickTarget`; `-dom.js`: `czRec`; `65-welt-zerstoerung.js`: `czBgMark`): Ein Element, das andere Ziele enthält (Regal, Leiste, Panel), wird zum Ziel, sobald 70 % der sichtbaren Ziele darin beschädigt sind – im Shop: Items → Leiste „Mahlzeiten“ → Regal → Panel. Die hinterste Fläche (Seiten-Hintergrund) bekommt nur Ruß und Risse. Behoben: Die Ebenen-Sortierung wurde durch die Nähe-Sortierung komplett überschrieben, und das gezielte Ziel (`C.nextTarget`) lieferte immer „nichts“.

**Tests:** neu `tests/v3276.test.js`. `APP_VERSION` auf 3.276.

---

## v3.275 – Erststart in fester Reihenfolge, Zurück-Taste Schritt für Schritt, Einstellungen aufgeräumt, Spielzeug-Physik, Battle Engine als Combo-Pad (01.12.2026)

**Erststart** (`40-ui-helpers.js`: `OB_STEPS`, `obNext`, `obOnClose`, `obResume`; `86-lifecycle-onboarding.js`, `44-view-quests.js`, `64-help-permissions-sounds.js`, `73-patches-v3.24-v3.38.js`): feste Reihenfolge **Willkommen → Ei → Profil → Quests → Gegner → Erinnerungen → Erlaubnisse (nur Handy-App) → Spiel**. Jeder Schritt geht beim Schließen weiter – auch per X (= überspringen); nur das Ei ist Pflicht. „Wer bist du?“ kam doppelt, weil der Willkommens-Knopf und das Ei-Fenster das Profil beide öffneten und der Takt in der 250-ms-Pause dasselbe Fenster noch einmal zeigte – beides behoben (`_obShown`, Profil meldet sich sofort zurück). Das Gegner-Fenster kam nach dem Schließen immer wieder (alte Regel „weggewischter Schritt kommt wieder“) – jetzt geht es weiter zu den Erinnerungen. Übersprungenes Profil wird 14 Tage nicht erneut gefragt.

**Android-Zurück** (`74-patches-v3.33-v3.50.js`: `modalStepBack`, `modalStepBackBtn`): In einem Fenster geht die Taste einen Schritt zurück, wenn es einen Weg zurück gibt (gemerkte Rückkehr, `data-back`, Knopf „‹ …“ oder „Zurück …“) – z. B. Einstellungen-Unterseite → Übersicht, Battle Engine → Rucksack, Shop-Teil → Liste, Gegner anlegen → Gegner. Projekt-Ansicht der Quests → alle Quests. Das Combo-Pad schließt sich mit Zurück. Monats-Pfeil „‹“ und „Zurücksetzen“ werden nie ausgelöst.

**Einstellungen** (`84-view-settings.js`, `73-…`, `54-backup-widget.js`, `86-…`, `50-v3-additions.css`):
- Auswahl-Knöpfe (Lebendigkeit, Dauer nach dem Aufwachen, Pflege-Modus, Automatisch sichern, Trink-Abstand) sind runde Pillen ohne schwarzen Rahmen (`.optrow .opt`).
- „alle an / alle aus“ in Einstellungen → Erinnerungen und im Fenster „Erinnerungen einrichten“ gleich, normale Schrift (`.ngbtn`; der Stil fehlte seit v3.273).
- Sensoren & Daten im selben Zeilen-Design wie das Einstellungs-Menü (`.setrow`).
- Friedliche Animationen draußen, Zerstörung draußen, Polaroid (und Magisches Tor) stehen unter **Pixelmonster → Draußen**; **Klang** ist gegliedert in Allgemein · Musik · Tasten · Pixelmonster-Geräusche, der Tastenklang ist eine Auswahlliste (`#skeyset`).
- Versionszeile zeigte wörtlich `' + APP_VERSION + '` – behoben.

**Bildschirmschoner** (`67-bildschirmschoner.js`: `saverSysBars`): blendet in der Handy-App während des Schoners die Android-Leisten aus (`PixelUi.setNavBar({show:false})`) und stellt danach die eigene Einstellung wieder her – CSS allein konnte die Leiste nicht überdecken.

**Spielzeug draußen** (`65-welt-spielzeug.js`: `otCollide`, `otTH`, `otPetBump`): Spielzeug fällt aufeinander und bleibt oben liegen (Ball springt ab, Teddy plumpst, Kante → rutscht herunter), statt ineinander zu stecken. Fällt es dem Pixelmonster auf den Kopf, prallt es ab und kullert zur Seite; läuft das Pixelmonster dagegen, wird es weggeschoben. Das Pixelmonster liegt immer davor (Spielzeug z-index 29 < 30).

**Battle Engine als Combo-Pad** (`65-welt-battle-engine.js`, CSS in `65-welt-ausflug.css`, Einhängepunkte in `65-welt-zerstoerung.js`: `opt.seq`, `onAct`, `onDone`): schwebendes Pad statt Fenster – verschiebbar, Deckkraft-Regler, einklappbar, bleibt immer ganz im Bild. ⚡ SOFORT startet eine Animation; 🔗 COMBO reiht bis zu 6 Zerstörungs-Angriffe aneinander, ▶ FIGHT spielt sie in einer Zerstörung nacheinander ab. 14 Bonus-Übergänge (z. B. Wasser → Blitz = Kurzschluss, Frost → Bombe = Splitterregen) mit Extra-Knall, Wertung „Nice! / Brutal! / PIXEL-APOKALYPSE!“, 🎲 Zufalls-Combo, 3 Speicherplätze. Damit ist **Phase 2 (Kombos)** aus `docs/99-todo.md` erledigt.

**Tests:** neu `tests/v3275.test.js` (Erststart-Reihenfolge durchgeklickt, Zurück-Taste, Einstellungs-Knöpfe, Spielzeug, Combo-Pad, Schoner); angepasst: `starterquests`, `v3274-korrekturen`, `notification`, `takt-vorrang`, `lifefx`, `retro-pc`.

`APP_VERSION` auf 3.275.

---

## v3.274 – Zerstörung sauber modular + Material-Reaktionen, Korrekturen an v3.273 (01.12.2026)

**Zerstörung wieder vollständig** (`src/js/65-welt-zerstoerung*.js`): Die erste Aufteilung in v3.273 hatte rund die Hälfte des Codes verloren – vor allem das ganze Zeichnen (`czDraw`, Werkzeuge, Feuer, Strahlen, Glas-Sprünge, Laser-Spuren, Tiefe an Schnittkanten, Beben) und die animierten Aktionen (aus `{ dur, start, step }` waren Sofort-Funktionen geworden). Weil `65-welt-ausflug.js` nur `typeof czDraw === 'function'` prüft, war die Zerstörung draußen unsichtbar, ohne dass ein Fehler auftauchte. Jetzt ist der letzte funktionierende Stand (v3.271) **Zeile für Zeile** auf 8 Bausteine + Ablauf verteilt (Kontrolle beim Aufteilen: jede Zeile genau einmal übernommen):
`-actions` (19 Aktionen `CZ_DO`, `czBoom`), `-config` (Zahlen, Listen, Material-Tabelle), `-dom`, `-draw` (neu: alles Zeichnen + Beben), `-geometry`, `-parts` (Schadensgedächtnis), `-physik` (unverändert), `-targets`, `65-welt-zerstoerung.js` (Ablauf). Die halbfertigen Funktionen `czShake`, `czMakeAction`, `czLayerCleanup`, `czRecResetAll` und die `window.x = x`-Zeilen sind weg (ein gemeinsamer Scope braucht sie nicht).

**Material-Reaktionen** (`CZ_MAT`, `CZ_MAT_ACT`, `czMatCfg` in `-config`; `czMatOnCut` in `-parts`): Das Material aus `czMaterial` (Kunststoff, Karte, Glas, Metall) bestimmt jetzt auch, wie ein Teil auf Angriffe reagiert – Glas zerspringt in mehr Stücke und springt nach einem kalten Schnitt manchmal weiter (mit Knacken), Metall bricht in weniger Stücke und sprüht Funken an der Schnittkante, Pappe franst aus und brennt zäher, Metall glüht nur kurz. Einzelne Aktionen verstärken das (Laser/Blitz/Plasma auf Metall: mehr Funken, Frost auf Glas: fast immer Sprünge, Splitter-Hagel auf Glas: noch mehr Scherben). Ausgewertet an drei Stellen (`czSlice`, `czShatter`, `czIgnite`), die Aktionen selbst blieben unverändert.

**Korrekturen an v3.273:**
- **Starter-Gegner (Mehrfachauswahl):** Bei zwei gewählten Karten öffneten sich beide Formulare übereinander und wurden sofort wieder geschlossen – angelegt wurde nichts. Jetzt kommen die Formulare nacheinander (`_sfQueue`), danach die Übersicht; der Knopf zeigt „Weiter – anlegen“, sobald etwas gewählt ist (`86-lifecycle-onboarding.js`).
- **Einstellungen:** Die Übersicht zeigte unter dem Menü alle Bereiche komplett ausgeklappt. Jetzt nur das Menü; jedes Panel gehört genau zu einer Unterseite (Speicher & Sicherung und Verschlüsselung gehören zu „Backup“) (`84-view-settings.js`).
- **Ebenen draußen:** Die festen Werte `z-index: 10000` (Pixelmonster) und `9999` (Spielzeug) legten beides auch über Fenster, Meldungen und den Stopp-Knopf. Jetzt liegt Spielzeug per CSS auf 29 – unter dem Pixelmonster (30), über den Glas-Rissen (26), unter Fenstern (50) (`65-welt-ausflug.css`; Inline-Werte in `65-welt-ausflug.js`/`65-welt-spielzeug.js` entfernt).
- Test zum Bildschirmschoner an den in v3.273 entfernten Knopf „Standardtext“ angepasst; Abschnitt v3.272 im Changelog ergänzt (war leer).

**Tests:** `tests/helpers/zerstoerung-src.js` lädt alle Zerstörungs-Module wie der Build; Quelltext-Tests nutzen das. Neu: `tests/zerstoerung-module.test.js` (alles, was andere Dateien aufrufen, existiert; jede Aktion animiert; Material-Werte und Verdrahtung), `tests/v3274-korrekturen.test.js` (Starter-Gegner, Einstellungs-Gliederung).

Dateien: `src/js/65-welt-zerstoerung*.js` (+ neu `-draw.js`), `src/js/86-lifecycle-onboarding.js`, `src/js/84-view-settings.js`, `src/js/65-welt-ausflug.js`, `src/js/65-welt-spielzeug.js`, `src/css/65-welt-ausflug.css`, Doku `02`, `03`, `08`, `12`. `APP_VERSION` auf 3.274.

---

## v3.273 – 8 Bugfixes: Onboarding, Screensaver, Z-Order, Settings-Konsistenz, Backup-Doppelt (01.12.2026)

**Onboarding** (`src/js/86-lifecycle-onboarding.js`):
- **Willkommensbild beim allerersten Start** (`window._welcomeShown` Flag): Neues Modal „Willkommen bei Pixel You“ vor Profil und Ei-Auswahl, zeigt die drei Starter-Pixelmonster (Glut, Welle, Spross) und den Slogan „TIME TO PIX YOUR LIFE“.
- **Mehrfachauswahl bei Starter-Gegnern** (`starterFoes`): Gamecards (`#sfa`, `#sfh`) erhalten `.on`-Toggle-Klasse für visuelles Feedback; Nutzer können jetzt **Sucht-Monster** UND **Gewohnheits-Boss** gleichzeitig auswählen (vorher nur entweder/oder).
- **Doppeltes „Wer bist du?“-Profil-Fenster behoben**: `welcome()` ruft nur noch `eggModal(true)` auf; `eggModal()` chainet über Callback sauber zu `profileModal` → `eggModal` → `starterQuests` → `starterFoes` → `finishOnboarding`.

**Bildschirmschoner (Screensaver)** (`src/js/67-bildschirmschoner.js`, `src/css/67-bildschirmschoner.css`):
- **Vollbild auf Handys** (Navigationsleiste wird abgedeckt): `#pxSaver3DCanvas` bekommt `position: fixed; inset: 0; z-index: 2147483647` + CSS-Variablen-Injektion für Safe-Area-Insets (`--safe-top`, `--safe-right`, `--safe-bottom`, `--safe-left`) in `saverStart()` via `env(safe-area-inset-*)`.
- **„Standardtext“-Button entfernt** aus `saverModal()` – war redundant.

**Z-Order (Ebenen-Reihenfolge) draußen** (`src/js/65-welt-ausflug.js`, `src/js/65-welt-spielzeug.js`):
- **Toys rendern UNTER Pixelmonster**: `otPlace()` setzt `e.style.zIndex = '9999'` für Spielzeug-Canvases.
- **Walk-Overlay (Figur draußen) über Toys**: `walkOverlayStart()` setzt `cv.style.zIndex = '10000'` für `walkcv`.
- Reihenfolge jetzt korrekt: Hintergrund (0) → Toys (9999) → Pixelmonster/Figur (10000) → UI-Overlays (höher).

**Settings-Konsistenz** (`src/js/84-view-settings.js`, `src/js/73-patches-v3.24-v3.38.js`, `src/js/54-backup-widget.js`, `src/css/50-v3-additions.css`):
- **Alle Buttons in allen Panels nutzen nun `.chip`** (statt Mischung aus `.btn.sm`, `.ngbtn`, Inline-Styles): Frame-Buttons, Life-Fx-Buttons, Morning-Min-Buttons, Water-Intervall-Buttons, Backup-Auto-Frequenz-Buttons.
- **Patches-Datei bereinigt**: `careModeHtml()` liefert `.chip`-Buttons; `ngrpBtn()` gibt jetzt `.btn.sm` mit `.pri`/`.bad` statt custom `.ngbtn`.
- **Custom `.ngbtn`-Styles aus CSS entfernt** (nun Standard `.btn`).
- **Panel-Hiding-Logik korrigiert**: Wird ein Section-Button angeklickt, werden **ALLE** anderen Panels (auch Nicht-`SET_SECS`) ausgeblendet – zuvor blieben `SET_SECS`-fremde Panels sichtbar.

**Backup-Doppelt entfernt** (`src/js/84-view-settings.js`):
- Backup-Bereich (Auto-Backup-Intervall, Backup jetzt) erscheint **nur noch in den Backup-Einstellungen** (Panel `#setBackup`), nicht mehr redundent in den Pixelmonster-Einstellungen.

Dateien: `src/js/86-lifecycle-onboarding.js`, `src/js/67-bildschirmschoner.js`, `src/css/67-bildschirmschoner.css`, `src/js/65-welt-ausflug.js`, `src/js/65-welt-spielzeug.js`, `src/js/84-view-settings.js`, `src/js/73-patches-v3.24-v3.38.js`, `src/js/54-backup-widget.js`, `src/css/50-v3-additions.css`. `APP_VERSION` auf 3.273.

---

## v3.272 – Battle Engine im Rucksack, DEV-Pult aktualisiert (01.12.2026)

**Battle Engine** (`src/js/65-welt-battle-engine.js`, neu): Draußen hat der Rucksack zwei Funktionen – 1× auf die Rucksack-Blase tippen öffnet `walkBagMenu` mit „Spielzeug“ (`walkToyPicker`) und „Battle Engine“ (`beOpen`). Die Fernbedienung startet einzelne Kampf- und Zerstörungsanimationen über den DEV-Weg (`beList`, `beGo` → `walkDevGo`), „Alles heil“ stellt sofort wieder her (`beHeal`). Das DEV-Pult zeigt im Reiter „Draußen“ oben den Block „Battle Engine“ (`95-dev-pixel-menu.js`). Aufruf aus `65-welt-extras.js`.

---

## v3.271 – Screen-Shake-Overhaul, Semantische Zerstörungs-Hierarchie, Pixelmon-Plattform-Anpassung (01.12.2026)

**Screen-Shake-System neu** (`65-welt-zerstoerung.js`: `_czShakeState`, `czQuakeInit`, `czQuakeFlash`, `czQuakeUpdate`):
- Ersetzt den alten skalaren `C.shake`-Decay durch ein zustandsbasiertes System mit **Game-Juice-Qualität**.
- **Multi-Frequenz:** High-Frequency Micro-Jitter (75 Hz) + Low-Frequency Macro-Sway (10 Hz) laufen überlagert.
- **Directional Bias:** Verschiebt den Shake-Vektor in Richtung Impaktzentrum (nicht mehr isotrop).
- **Rotationaler Anteil:** ±0,5 ° Schwenk auf dem Canvas, proportional zur Amplitude.
- **Exponentieller Abfall:** Halbwertszeit ~200 ms (`pow(0.5, age / 0.2)`) statt linearer Rampe.
- **Impact Flash:** 1 Frame `brightness(3)` auf dem getroffenen Element + expandierender radialer Gradient (Canvas, 60–120 ms) am Impaktpunkt.
- Aufruf pro Frame aus `czWorld` via `czQuakeUpdate(c.canvas, dt, ts)`.

**Semantische Layer-Klassifikation für Zerstörungs-Zielwahl** (`czSemanticLayer`, `czPickTarget`):
- 6 Ebenen (0 Hintergrund → 5 atomare Interaktion): Hintergrund (0), Container/Section (1: `.chip`, `.tab`, `.catsec`), Section-Header (2: `.shopfold`, `.section-header`), Grid/List (3: `.shopgrid`, `.list`), Item/Karte (4: `.shopit`, `.item`, `.panel`, `.qcard`), Button/Interaktiv (5: `button`, `[role=button]`, `.btn`, `a[href]`).
- Zielwahl sortiert **absteigend nach Layer** (Inhalt vor Container), dann Z-Index, dann DOM-Tiefe.
- Topbar/Header-Elemente (Münzen, Logo, Mute/Online) sind **ausgeschlossen** (`r.top < topbarHöhe`).

**Pixelmonster passt sich der Zerstörung an** (`65-welt-spielzeug.js`: `otScan`):
- Ruhende Bruchstücke (`p.rest && p.cl.isConnected`) werden als **zusätzliche Stehflächen** in `_ot.plats` aufgenommen.
- `getBoundingClientRect()` liefert aktuelle Position; Stücke verhalten sich wie Panels für `otLand`/`otStep`.
- Weniger UI-Elemente = weniger Plattformen, aber Bruchstücke fangen das Monster auf.

**Alle Zerstörungs-Aktionen migriert** auf `czQuakeInit`/`czQuakeFlash`:
- `energie`, `messer`, `plasma`, `freeze`, `wut`, `blackhole`, `splitter`, `feuer` – alle nutzen das neue System.
- Legacy `C.shake = …` vollständig entfernt.

**Dateien:** `src/js/65-welt-zerstoerung.js`, `src/js/65-welt-spielzeug.js`, `src/js/65-welt-zerstoerung-physik.js` (Material: Topbar/Logo aus Metall-Liste entfernt).

---

## Status

Die Versionshistorie wird laufend ergänzt. Bislang dokumentiert:

- **v2.60** — Rettung, Comeback, Tageszeiten, Wochenrückblick
- **v2.70** — XP-Modell mit Rückgängig, Rückentwicklung, Perfekter Tag, Arena, Münzwurf, Projekte, Themen-Fenster, Widget-Diagnose, Geräusch-Vorschau, Favoriten
- **v2.80** — (siehe Patch-Datei)
- **v2.83** — Pixel-Symbole statt Emojis in der Arena
- **v3.13 – v3.23** — Fortschrittsanzeige bei Erfolgen, Album-Besitz
- **v3.24 – v3.38** — Zwei neue Pixelmonster (Elefant, Baumwesen)
- **v3.33 – v3.50** — (siehe Patch-Datei)
- **v3.51 – v3.64** — (siehe Patch-Datei)
- **v3.82** — Arena-Kampf richtet sich nach Gegnern
- **Prototyp Arena-Kampf** — Arena-Bild antippen, Boss wählen, Vollbild-Kampf mit Zerstörungs-Animationen (nur Optik)
- **v3.107** — IndexedDB für Ereignisse/Fotos (`idb`-Modus)
- **v3.172** — Prototyp „Magische Tür“: Spaziergang des Pixelmons über die Konsole (`docs/12-welt-ausflug.md`)
- **v3.173 (Doku)** — Konzept für die nächsten Features aus Andis Notizen: Pixel-Update (Kassette/Diskette, Virus), Soundkatalog + Ruhe-Regel, Rest der Magischen Tür, Polaroid-Überraschungsfoto, Pixel-Golf (`docs/13-konzept-naechste-features.md`, Rückfragen A1–E4). Keine Code-Änderung außer `APP_VERSION`.
- **v3.174 (Doku)** — Antworten zum Konzept eingearbeitet (`docs/13-konzept-naechste-features.md`): Update gehört zum Gerät, Virus nur Optik (Flackern), Polaroid mit Frontkamera bzw. Strichmännchen, leiserer Abhak-Ton, Golf als Beschäftigung statt Spiel, Ausflug neu gedacht (Stehpunkte, Tabu-Bereiche, erlaubte Animationen). Keine Code-Änderung außer `APP_VERSION`.
- **v3.175 (Doku)** — Letzte Entscheidungen im Konzept: Figur draußen nicht antippbar, Polaroid mit echtem Foto ohne Kamera-Schalter (nur Abschalten der Animation in den Einstellungen), Pixelmonster bemerkt den Virus, Update-Code von Anfang an sammeln, Preise bestätigt. Keine Code-Änderung außer `APP_VERSION`.
- **v3.176 (Doku)** — Konzept abgeschlossen: häufige Geräusche chilliger/leiser (Lautstärke-Stufen je Geräusch), Ruhezone nur Bearbeiten + Quest-Reiter, Pixelmonster darf draußen auf offenen Fenstern sitzen. Keine Code-Änderung außer `APP_VERSION`.
- **v3.177 (Leben draußen)** — Magische Tür umgebaut nach Konzept C: Stehpunkte mit Typ (`WALK_SPOTS`: boden/sockel/aussicht/versteck/fenster), Tabu-Bereiche (`WALK_TABU`: Eingaben, Abhak-Knöpfe, Zähler, X, Tastatur – Figur verdeckt sie nie), feste Liste erlaubter Beschäftigungen (`WALK_ACTS`, neu: Kante mit Baumelbeinen, Strecken, Kratzen, Pfeifen, Schmetterling, Aussicht, Münzen zählen, Quest lesen, hinter der Tab-Leiste verstecken), Reaktionen (Jubel beim Abhaken über `walkCheer` in `grantHabit`, Festhalten beim schnellen Scrollen, dem Finger ausweichen), sitzt auf offenen Fenstern. Figur nicht mehr antippbar (kein Klick-Abfangen mehr), stumm auf dem Quest-Reiter und in Eingabefenstern. Neuer Test `tests/walk.test.js` (ohne jsdom); `tests/dev-content.test.js` korrigiert (33 Animationen inkl. Illuminati – war seit v3.170 rot).
- **v3.178 (Ausflug: Szenen, Fenster, Enterhaken)** — Alltagsszenen laufen auch draußen (`WALK_SCENES`, eigene 80×64-Fläche um die Figur; nur Szenen ohne Vollbild-Effekt – Gute Nacht, Tanzpause, Regentag, Zocken bleiben im Zimmer); Fallen oder ein Fenster beendet die Szene sofort. Fenster: Figur wartet, bis die hochfahrende Kante sie erreicht, und fährt oben mit (`walkModalTick`) – nie mehr hinter der Kante. Enterhaken: zu hohe Ebenen (120–360 px) per Seil und Haken, auch auf dem Heimweg. Fix: Fall-Zeile (Kommentar hatte sie abgeschnitten). Tests in `tests/walk.test.js` ergänzt.
- **v3.179 (Golf + DEV „Draußen“)** — Golf als Beschäftigung während des Ausflugs (Konzept E): startet von selbst (max. alle 4 Min.), 5 halbtransparente Löcher (4 Randbereiche in zufälliger Reihenfolge + Mitte, `walkGolfHoles`), Figur läuft frei, zielt, schlägt, locht ein; Fenster/Heimweg beenden es; Bedienung bleibt frei. DEV-Testpult: neuer Reiter „🚪 Draußen“ mit Tür auf/zu, allen Beschäftigungen und Szenen (öffnet die Tür bei Bedarf, sucht den passenden Platz). „Münzen zählen“ jetzt überall (Münzanzeige oben bietet keinen Stehplatz). Tests in `tests/walk.test.js` (Lochverteilung über 4 Bildschirmgrößen × 39 Zufallsläufe, DEV-Reiter).
- **v3.180 (Ruhe-Regel + chilligere Sounds)** — Konzept B, Schritt 1: Lautstärke-Stufe je Effekt (`SFX_LEVEL`) und weicher Klang für häufige Geräusche (`SFX_SOFT`: Dreieck statt Rechteck) – Klick, OK, Münzen, Essen, Schrubben u. a. etwa halb so laut; Abhaken (`quest`) leise und weich; Schlüpfen, Entwicklung, Tod, Fanfare, Boss bleiben kräftig. Häufige Pixelmonster-Geräusche leiser (`PS_LEVEL`: Tapsen, Fliegen, Schnarchen, Schmatzen …). **Ruhezone** (`soundQuiet`): Quest-Reiter und Fenster mit Texteingabe → keine Geräusche außer leisem Abhaken und seltenen Ereignissen; Klicks werden kurze Vibration, Fehler doppeltes Summen; Pixelmonster-Geräusche und Pixelmon-Leben schweigen. Neue Einstellung Klang → „Ruhe beim Bearbeiten“ (`S.settings.quietEdit`, Standard an). `sfx()` ist jetzt ein Aufsatz, die Töne stehen in `sfxPlay()` (Test `toy-tap` angepasst). Ausflug nutzt die zentrale Regel. Neuer Test `tests/sound.test.js` (ohne jsdom). ToDo: eine Animation pro Reiter.
- **v3.181 (Neue Geräusche)** — Konzept B, Schritt 2: Tonhöhen-Streuung ±4 % für häufige Töne (`_sfxPitch`, klingt nicht monoton). Neue Effekte `switch` (Lichtschalter), `creak` (Magische Tür öffnet/schließt), `water` (Garten gießen), `pluck` (Samen pflanzen). Neue Pixelmonster-Geräusche `growl` (Magenknurren), `sigh` (Seufzen), `hiccup`, `knock` (Ei: Klopfen von innen), `crackle` (Ei kurz vor dem Schlüpfen) mit den neuen Schalter-Gruppen „Bedürfnisse“ und „Ei“. Bedürfnis-Sprüche (`needTalk`) bekommen Knurren/Seufzen/Gähnen (nur im Pixel-Reiter). Prüfliste „Wo fehlt ein Ton?“ in `docs/13-…`. Test `sound.test.js` erweitert.
- **v3.182 (Polaroid)** — Konzept D gebaut (`src/js/99-polaroid.js`, CSS `57-polaroid.css`, Obst-Fotos `56-polaroid-data.js`): Sofortbild-Überraschung (Frontkamera mit Freigabe, sonst Pixel-Strichmännchen in 5 Varianten) und Andis Variante „Mich juckt's“ (fragt erst, Foto nur bei Ja, Obst mit Haar). Vollbild-Blitz ohne Berührung (sanft bei „Bewegung reduzieren“), Sofortbild-Karte entwickelt sich und lässt sich wegwischen oder ins Tagebuch speichern, Pixelmon kommentiert. Höchstens 1× am Tag, auch draußen beim Ausflug. Neue Töne `shutter`, `print`; neues Feld `S.pol`; Einstellung „Polaroid-Überraschungen“; DEV-Pult (Extras-Zeile + Kacheln „Draußen“). Polaroid hat Vorrang vor dem Pixelmon-Leben (Spur 3). Test `tests/polaroid.test.js`.
- **v3.183 (Reaktionsfoto)** — „Mich juckt's“: Beim ersten Mal mit Kamera-Freigabe knipst die Frontkamera heimlich dein Gesicht, während sich das Obst-Foto entwickelt; danach kommt es als zweite Karte (wegwischen oder ins Tagebuch, Titel „Reaktionsfoto“), dann die Haar-Kommentare. Nur einmal (`S.pol.react`, erst gesetzt, wenn wirklich geknipst), auch wenn die Animation vorher schon ohne Kamera kam; DEV-Pult jedes Mal. Kamera läuft nur während der Karte und ist danach aus. Test in `tests/polaroid.test.js`.
- **v3.183 (Test)** — `tests/runtime.test.js`: Zahl der Start-Hooks 10 → 11 (seit v3.172 `hooks.after('boot', walkResume)` der Magischen Tür; war seitdem rot, fiel erst im GitHub-Lauf auf, weil der Test jsdom braucht).
- **v3.184 (Pixel-Update, Schritt 1)** — Konzept A: neues Modul `src/js/66-pixel-update.js` (+ `src/css/66-pixel-update.css`). Das Gerät braucht 5 Updates (fällig bei Stufe 2/4/6/8/9, immer nur das nächste). Programmcode von Anfang an aus Ereignissen (`fwOnEvent` in `track()`: Quest E/D 1, C 2, B/A/S 3, Widerstanden 1, Boss 5; `quest_undo` zieht ab, `redo` zählt nicht). Fenster „Pixel-Update“ (Symbol oben links im Zimmer: Kassette bei Konsole, Diskette beim Ei; gelb = fällig, rot = Virus, grün = bereit) mit Schritten Code → leerer Datenträger kaufen (80–250 Münzen) → Brennen → Einstecken. Schonfrist 3 Tage (ruht bei Pause), danach Virus = maßvolles Dauer-Flackern im LCD (Scanlinien ≤ 2,5 Wechsel/s, alle 4–8 s ein kurzer Störstreifen, sanft bei „Bewegung reduzieren“); Pixelmonster bemerkt es höchstens 2×/Tag. Neues Feld `S.fw`, `SCHEMA_V` 2 mit Migration (bestehende Spielstände bekommen die Updates passend zur Stufe geschenkt). DEV-Pult: Update fällig, +10 Code, Virus, v0. Test `tests/pixel-update.test.js`; `tests/state.test.js` erwartet Schema 2. Schritt 2 (Animationen) folgt.
- **v3.185 (Wurm flüssiger, neue Tür, DEV-Fenster, Heimweg)** — Virus-Wurm: Stil-Änderungen an App-Elementen werden pro Bild gesammelt und erst nach allen Messungen geschrieben (`pfxWurmDom`/`pfxWurmFlush`, gleiche Werte gar nicht), Werte gröber gerundet, bewegte Elemente mit `will-change`, Gehäuse nur alle 150 ms vermessen (`measureMs`), Zeichenfläche mit Pixeldichte 1,5 bzw. im Finale 1 (`dprMax`), Vignette vorgemalt. Gemessen (4× gedrosselte CPU): App-Phase 17–37 → 41–57 Bilder/s, Finale 8–21 → 37–58, Maul 8–14 → 22–24. Magische Tür neu gezeichnet: größer (deckt den Schrank), Bogenrahmen in Gehäusefarbe mit Runen, Holz-Türblatt mit Scharnieren und Knauf, dahinter das Innenleben des Geräts (Platine, Leiterbahnen, Chips, Kondensator, LEDs) mit zartem Schimmer und Funken. Heimweg zur Tür ohne Zauber-Teleport auf das Gerät (bei der Konsole passierte das fast immer): öfter Seil und Haken (Reichweite bis 640 px), sonst ein großer Bogensprung direkt in die Tür. DEV-Testpult: kein fester Block mehr im Pixel-Reiter, sondern kleiner DEV-Knopf auf allen Reitern, öffnet ein verschiebbares Fenster mit X (`devPultRefresh`, CSS `95-dev-pult.css`); dazu Knöpfe „⚡ Störer“ und „Virus aus“. Tests ergänzt (`dev-display`, `walk`).
- **v3.186 (Pixel-Update, Schritt 2)** — Animationen: **Brennen** im LCD (`fw-burn`, 8,4 s: tippt auf einer Mini-Tastatur, grüner Code auf dem Monitor, Datenträger in den Brenner, LED rot→grün, Fortschritt, hochhalten und draufpusten), **Einstecken** außen am Gehäuse (Kassette fliegt von oben in den Schacht der Konsole, Diskette von rechts in den Schlitz des Eis, Klick, Gerät wackelt), **Installationsbildschirm** im LCD (`fw-install`, 7,6 s: eigene Pixel-Hügel, Himmel, ziehende Wolken, „PIXEL-OS · UPDATE n.0“, erst drei wandernde Blöcke, dann Prozentbalken mit Sprüchen, Neustart). Zustand wird erst am Ende gebucht – Abbruch verliert nichts. Ohne Animation (z. B. Pixelmonster schläft) wie bisher sofort. PFX-Defs werden erst nach `99-dev-pixel-fx.js` registriert (`fwFxReg`). Pixel-Schrift um `-`, `:`, `%` ergänzt. DEV: „▶ Brennen“, „▶ Einstecken“. Test `pixel-update` erweitert.
- **v3.187 (Pixel-Update Schritt 3 + Ausflug-Feinschliff)** — Shop → Gerät: eigenes Feld „PIXEL-UPDATE“ (Status, Kaufen, „Zum Update“/„Einstecken“; kein normales Item, Sammel-Zähler unverändert). Rucksack: Bereich „Gerät“ mit leerem bzw. gebranntem Datenträger (Pixel-Icon, gebrannt mit grünem Etikett) → Update-Fenster. Erfolge: Erstes Update, Topaktuell, Virenfrei, Antivirus; Ausflug: Durch die Tür, Weltenbummler (10), Einlochen! (Golf), Kletterass (10× Seil); Polaroid: Schnappschuss!. Neue Zähler `S.stats.fwInstalls/fwClean/fwCured/golf/ropes/polSaved`. FAQ zu Pixel-Update, Magischer Tür und Polaroid. Ausflug: Hinweis beim ersten Mal (`S.ui.walkHint`), Einstellung „Magische Tür“ (`S.settings.magicDoor`) blendet die Karte aus. Test `pixel-update` erweitert.
- **v3.187 (Test)** — `tests/runtime.test.js`: Start-Hooks 11 → 12 (v3.184: `hooks.after('boot', …fwTick)` des Pixel-Updates; fiel erst im GitHub-Lauf auf, weil der Test jsdom braucht).
- **v3.188 (Doku-Grundlage, Auftrag „Grundlagen“ S1)** — Tote Verweise auf `CLAUDE.md`/`AGENTS.md`/`ARCHITECTURE.md` entfernt (gibt es nicht). Vollständige Dateikarte (83 Dateien) in `docs/03-dateien-und-bau.md`, Abschnitt 10; `scripts/lint.js` prüft jetzt diese Karte (vorher eine fehlende Datei → Prüfung lief nie). Neu: `docs/14-arbeitsprotokoll.md` (Auftragsprotokoll), `docs/15-offene-fragen.md`, `docs/16-register.md` (wo Animationen, Reaktionen, Szenen, Ausflug-Beschäftigungen, Sprüche und Töne eingetragen werden; Plan für späteren Umbau). `docs/99-todo.md`: erledigte Abschnitte 1 und 5 bereinigt.
- **v3.189 (Vorrang-Regel, Auftrag „Grundlagen“ S2)** — Neue Datei `39-vorrang.js`: EINE Rangfolge für alle Abläufe (System > Fenster > Start-Einführung > DEV > Pixel-Update > Polaroid > Ausflug > Display-Effekt > Alltagsszene > Reaktion > Leerlauf > Sprechblase), `vrMay`/`vrHigher`/`vrActive`/`vrWho`. Automatische Überraschungen warten auf offene/wartende Fenster, nicht direkt nach einer Berührung, Morgenruhe ohne laute Effekte/Polaroid. Angebunden: Pixelmon-Leben (z. B. keine Reaktion mehr während „Kassette einstecken“), Reaktions-Warteschlange, Display-Effekte im Spiel (jetzt Spur 3 – Antippen bricht sie nicht mehr ab), Polaroid-Automatik (nicht mehr in der Start-Einführung), automatische Fenster (nie mitten in Update, Foto, Entwicklung, DEV-Test), Pixel-Update. Neuer Test `tests/vorrang.test.js` (ohne jsdom); `tests/lifefx.test.js` leert die Start-Warteschlange und schaltet die Morgenruhe ab (echte Uhr).
- **v3.190 (Struktur-Doku, Auftrag „Grundlagen“ S3)** — `docs/05-dev-animationen.md` neu: Checkliste „Neue Animation in 10 Minuten“ (Art → `PFX_DEFS` → Katalog → `LIFE_META` → Auslöser → Vorrang → Sprüche → Ausflug → Test → Doku), Vorlage für Reaktion + Katalog + Sound, gemeinsame Helfer, Liste der Auslöser, die das Spiel wirklich sendet. Falsche Angabe „Versionsnummer in `84-view-settings.js`“ korrigiert (`01-runtime.js`). `docs/06-pixelmon-verhalten.md`: veralteter Satz „automatische Auslösung noch nicht verdrahtet“ ersetzt. Keine Code-Änderung außer `APP_VERSION`.
- **v3.191 (Pixelmon-Leben, Auftrag „Grundlagen“ S4)** — Mehr Spiellogik im Leben: Gegner besiegt → Pixelmon feiert (`big_win`), Serien-Truhe → `streak`; neue Kontexte für Alltagsszenen: Montagmorgen (Kaffeepause), Freitagabend (Tanzpause), Wochenende (Zocken, Lesen, Tanzen), offener Gegner (Fitness). Abwechslung: automatische Reaktionen wiederholen sich nicht direkt hintereinander. Test in `tests/pixel-life.test.js`.
- **v3.192 (Texte, Auftrag „Grundlagen“ S5)** — Sprechblasen: neue Situationen `weekend`, `afternoon`, `night` (nach 23 Uhr), `foe` (offener Gegner), `streak` (Serie ≥ 3 Tage) in `randomTalk`; mehr Varianten für Hunger, Langeweile, Hygiene, Müdigkeit, Krank, Häufchen, Quest, Alles geschafft, Rückkehr, Morgen, Abend, Freitag, Montag, Antippen, Outfit, wenig Energie und 8 neue Zufallssprüche. Quest-Sprüche je Kategorie (`LIFE_CAT_SAY`) +2 Varianten, „Kassensturz!“ verständlicher. Neue Zeilen ohne Emojis. Neuer Test `tests/texte.test.js` (ohne jsdom).
- **v3.193 (Browser-Prüfung + Zukunft, Auftrag „Grundlagen“ S6)** — Im Browser (Playwright, 393×852) geprüft: Sprechblase bleibt im Display, Toast oben in der Kopfleiste (nie über dem Display); automatisches Fenster wartet, solange ein Polaroid läuft, und kommt danach; während „Kassette einstecken“ startet keine Reaktion; bei offenem Fenster keine Display-Effekte/Polaroids; keine JS-Fehler. Zukunftspunkte in `docs/99-todo.md` (Abschnitt 7). Keine Code-Änderung außer `APP_VERSION`.
- **v3.194 (Design: Brennen)** — Das Brennen beim Pixel-Update spielt nicht mehr im Zimmer (Holzboden), sondern in einer eigenen Technik-Werkstatt: dunkle Wand mit Leiterbahnen und blinkenden Lämpchen, Deckenlampe mit Lichtkegel, Metallboden mit Nieten, Kabel; weicher Übergang am Anfang und Ende (`fwBurnRoom` in `66-pixel-update.js`). Monitor mit hellem Rahmen, bei „OK“ ohne Code-Zeilen dahinter.
- **v3.195 (Ausflug: Gegner-Alarm)** — Neue Beschäftigung draußen `zap`: Ein zufälliger Arena-Gegner (eigene Figuren aus `FOES`, nie zweimal derselbe hintereinander) ploppt an einer zufälligen freien Stelle auf (nicht auf Eingabefeldern, mind. `WALK_CFG.zapMinDist` von der Figur, oben Platz für Hinweise). Das Pixelmonster erschrickt, ruft einen Spruch (`WALK_ZAP_SAY`, Hinweis oben; in der Ruhezone stumm), lädt den Laser, schießt (rosa Strahl, weißer Kern), der Gegner blinkt und zerplatzt in Pixel mit Knall-Ring, danach Jubel. Höchstens alle 3 Minuten (`zapGapMs`), nie auf offenen Fenstern, nie automatisch im Quest-Reiter; Fenster/Fallen/Heimweg brechen ab und der Gegner verschwindet. DEV-Pult → Draußen → „Gegner-Alarm (Laser)“. Erfolg `zap1` „Pixel-Laser“ (`S.stats.zaps`), Log `walk_zap`. Test in `tests/walk.test.js`. Nur Optik, zählt nicht als Kampf.
- **v3.196 (Gegner-Alarm: Riesen-Laser + Sprengung)** — Sprüche jetzt passend zum Gegner (`WALK_ZAP_SAY[foe.id]`, je 2 lustig-süße, dazu 6 allgemeine; „uralt“ entfernt). Übergroße Spielzeug-Laserkanone (`walkZapGun`: pink mit gelben Streifen, Lauf, Antenne mit Blinklicht, Rückstoß), dicker dreifarbiger Strahl mit Funken. Der Gegner wird regelrecht gesprengt: zerfällt in 16 drehende Brocken, Blitz-Kugel mit Druckwelle, Rauch, Comic-Krachwort (BUMM!/ZAPP!/KAWUMM!/BAMM!), kurzes Wackeln der Seite (`#view.zapshake`, nicht bei „Bewegung reduzieren“). Mindestabstand zur Figur 150 px.
- **v3.197 (Umgebungsgeräusche draußen)** — Beim Ausflug alle 25–60 s ein sehr leises Umgebungsgeräusch passend zu Wetter und Tageszeit (`walkAmbKind`/`walkAmbTick`): Vögel tagsüber, Grillen abends/nachts, Wind bei Sturm/Schneesturm, Tropfen bei Regen/Gewitter, bei Schnee/Nebel ab und zu Wind. Neue Effekte `amb-bird`, `amb-cricket`, `amb-wind`, `amb-rain` (Pegel .25–.3). Still in der Ruhezone, auf Fenstern und während des Gegner-Alarms. Damit ist Konzept B (Soundkatalog) vollständig. Test in `tests/walk.test.js`.
- **v3.198 (Virus-Wurm bei verschlafenem Update)** — Läuft die Schonfrist ab und der Virus beginnt, frisst sich der Virus-Wurm (`wurm`) **einmal je Version** durch Display, Gehäuse und App (`fwWormTick` in `66-pixel-update.js`, Merker `S.fw.wormN`). Er wartet, bis der Pixel-Reiter offen ist, kein Fenster offen ist und die Vorrang-Regel `update` erlaubt. Danach eigener Schlusssatz (`FW_WORM_LINE`), das maßvolle Flackern bleibt bis zum Update. Log `virus_worm`. DEV-Pult: „🪱 Virus-Wurm“ (spielt ihn für die aktuelle Version nochmal). Test in `tests/pixel-update.test.js`.
- **v3.199 (Sprechblase ↔ Symbolleiste)** — Sprechblase des Pixelmonsters antippen: Der Text wandert in die Symbolleiste oben im Display (Laufschrift bei langen Texten, kleines Sprech-Symbol). Leiste antippen: wieder als Blase. Die Wahl bleibt gespeichert (`S.ui.sayDock`), der Text steht in der Leiste 4 s länger als die Blase, danach sind die Symbole wieder da (`sayDockToggle`, `showBubble` in `62-speech-daily-scenes.js`, Stil `.petdock`). F3 entschieden: Sprechblasen sind normaler Text und dürfen sparsam Emojis haben; gezeichnete Pixelwelt, Pixel-Schrift und Fenster-Überschriften bleiben ohne. Test `tests/sprechblase.test.js`.
- **v3.200 (Tagebuch als Notizbuch)** — Einband oben (lila Notizbuch mit Spiralbindung, Etikett „MEIN TAGEBUCH – von <Name>“, Pixelmonster, Zahlen als Kärtchen). Tage mit Kalender-Stempel. Seiten mit Klebeband, Lochung und je Eintrag wählbarem **Papier** (Liniert, Kariert, Rosa, Mint, Himmel, Nacht), **Überschrift** (`ti`) und bis zu **3 Stickern** (`st`, 24 zur Auswahl). Editor: Überschrift, Papier-Auswahl mit Vorschau im Schreibfeld, größeres Schreibfeld, **Schreibhilfen** („Heute habe ich …“, „Am schönsten war …“ …), Sticker-Auswahl; zuletzt gewähltes Papier wird gemerkt (`S.ui.diaryPP`). Suche und Export berücksichtigen Überschrift und Sticker. Alte Einträge unverändert (liniert). Test `tests/tagebuch.test.js`.
- **v3.201 (Design-Runde: leere Reiter)** — Quests ohne Quests: **Quest-Brett** (Korkwand mit Beispiel-Zetteln und Pixelmonster) statt leerem Kasten. Arena ohne Gegner: **„Gesucht“-Plakate** mit echten Gegnern (3 Sucht-Monster, 6 Gewohnheits-Bosse), antippen öffnet das Anlegen (`arWanted`). Mehr-Reiter: Kopf **„Hauptquartier“** (Nachthimmel, Schild, Pixelmonster, antippbare Zahlen Erfolge/Tagebuch/Fotos, `moreHero`). Geprüft: Pixel und Shop sind schon thematisch gestaltet. Test `tests/design.test.js`.
- **v3.202 (README gekürzt)** — `README.md` im Hauptordner von ~1000 auf 52 Zeilen: kurze Beschreibung, Test-Regel, Doku-Tabelle, Struktur, Bauen/Testen, APK holen. Der komplette alte Inhalt liegt unverändert in `docs/archiv/readme-bis-v3.201.md` (in `docs/README.md` verlinkt). Veraltete Angabe „Version in 84-view-settings.js“ dabei korrigiert (`01-runtime.js`).
- **v3.203 (Gegner-Name)** — Sucht-Monster „Gras-Nebelgeist“ heißt jetzt **„Weed-Nebelgeist“** (Wunsch von Andi). Migration v3 (`SCHEMA_V = 3`) benennt bestehende Gegner und Trophäen um – nur wenn der alte Name unverändert ist, eigene Namen bleiben. Tests: `tests/migration.test.js`, Schema-Prüfungen in `state`/`pixel-update` auf 3.
- **v3.204 (Reiter-Animationen)** — Neue Datei `67-reiter-anim.js`: je Reiter eine seltene Pixelmon-Animation über der App (eigene Leinwand `#racv`, Bedienung bleibt frei). **Pixel:** Gehäuse putzen (Pixel-FX `putzen`: Lappen, Schmutzflecken verschwinden, Glanzstreifen; danach glänzt das Gehäuse 30 Min. und verblasst, `.device.shiny`). **Arena:** Bazooka auf der Schulter, zielt auf einen echten Gegner der Seite, Rakete mit Rauchspur, Sprengung, der Gegner kommt benommen zurück (Sterne, `ra-dizzy`). **Quests:** nach der letzten Quest des Tages hisst es unten ein Fähnchen – stumm (Ruhezone). **Shop:** Schaufensterbummel – drückt sich am Artikel die Nase platt, Herzchen, Sabber; zu teuer → Taschen umgestülpt, eine Motte fliegt raus. **Mehr:** Hausmeister mit Staubwedel über drei Kacheln, poliert den Pokal bei „Erfolge“. Automatisch selten (je Reiter höchstens alle 2 h, Putzen höchstens 1×/Tag), nur mit Vorrang-Regel `effect`, Pixelmonster wach; Reiterwechsel/Fenster/Ausflug/Hintergrund brechen ab. DEV-Pult → Draußen → „Reiter-Animationen“. Erfolge `clean1`, `raboom1`. Test `tests/reiter-anim.test.js`.
- **v3.205 (Pixelmon-Auslöser angebunden)** — Bisher nie gesendete Auslöser kommen jetzt im Spiel: Loben → `praise` (Freude/Nicken), Schimpfen → `scolded` (Schmollen), Besuch kommt → `visitor` (Winken), neu **Katzenbesuch** (20 % der Besuche) → `visitor_cat` (Katzen-Zoomies), Sturm → `weather_storm` (Bildschirm-Flut), Gewitter → `loud_event` (Erschrecken), Glückstruhe → manchmal `surprise`, Check-in gespeichert → `confirmed` (Nicken), Geräteknopf A/B/C → selten `button_press` (Hüpfer), Füttern abgelehnt: satt → `failed_action`, krank → `bad_item`. Neuer Helfer `lifeNow(trigger, fallback)` (sofort, sonst alte Animation). Geburtstag lief schon über die Engine-Animation `bday`. Ist das Pixelmon-Leben aus, bleiben die alten Animationen. Test in `tests/pixel-life.test.js`.
- **v3.206 (Wetter standardmäßig an)** — Neue Spielstände: Wetter ist an (`wxCfg` → `{on: true}`), wirkt aber erst mit einem Ort. Das Profil-Fenster beim Start („Wer bist du?“ / Mein Profil) fragt jetzt optional nach der **Stadt fürs Wetter** (Suche über Open-Meteo, `wxCityBind`); Auswahl schaltet das Wetter für diese Stadt direkt ein. Bestehende Spielstände behalten ihre Einstellung. Ausschalten weiter unter Einstellungen → Wetter.
- **v3.207 (Kleinkram)** — **Schließen-Knopf der Magischen Tür** neu gezeichnet (Wunsch Andi: „sieht aus wie Kraut und Rüben“): runder Pixel-Knopf mit Häuschen („nach Hause rufen“), Glanzkante, Schatten, Restzeit als Leiste im Knopf; in der letzten Minute rot und blinkend (`walkBtnDraw`, Tippfläche unverändert). **Hinweise (Toasts)** erscheinen jetzt unter der Kopfleiste statt darüber (Ton-Knopf und Online-Punkt bleiben frei). **DEV-Pult:** Zeile „Läuft gerade: …“ (Vorrang-Regel `vrWho()` + Reiter-Animation), aktualisiert sich jede Sekunde.
- **v3.208 (Zettel-Assistent)** — Zweite Quests-Animation (`RA_DEFS.zettel`, Idee Andi): Ein gelber Notizzettel mit Glubschaugen, Schnurrbart und einer (gesichtslosen) Büroklammer flattert herein: „Hallo! Soll ich dir bei deinen Quests helfen? Ich bin ein super Assistent!“ Das Pixelmonster: „Ich bin schon sein Partner!“ – und wirft ihm einen Flip-Flop an den Kopf; der Zettel knickt um und segelt davon. Stumm (Ruhezone), selten, DEV-Knopf. Neue Helfer `raBubble` (Sprechblase auf der Leinwand) und `raFlip`. Erfolg `zettel1` „Mein Partner!“.
- **v3.209 (Entwicklerumgebung überarbeitet)** — **Ein/Aus nur im Reiter Mehr:** 7× Logo bzw. 7× Version wirken nur dort (vorher war Ausschalten überall möglich); im Entwickler-Menü kein Aus-Knopf mehr, dafür im Mehr-Reiter das Feld „ENTWICKLERMODUS AKTIV“ mit Entwickler-Menü und rotem „Ausschalten“ (mit Rückfrage). **Sechs Testkonten** (Entwickler-Menü → Testkonten, nur im Testprofil): Ganz neu · Erste Tage · Leere Bereiche · Volles Konto · Krise (krank, Virus + Wurm, volle Gegner) · Legende (Stufe 10, alles frei, alle Updates); `DEV_PRESETS`, `devPresetState`, `devLoadPreset`; Test-Tagebuchseiten mit Überschrift, Papier, Stickern. **DEV-Pult vollständig:** neue Reiter „🎬 Reiter“ (alle Reiter-Animationen) und „🧰 System“ (Pixel-Update/Virus/Wurm, Polaroid, Test-Wetter, Pult-Einstellungen, Entwickler-Menü) statt verstreuter Knopfreihen; Kopfzeile mit Einklappen „_“. **Stört nicht mehr:** Nach einem Start aus dem Pult wird das Fenster fast unsichtbar und durchlässig (`.ghost`, abschaltbar), der DEV-Knopf wird zu „■ STOPP“ (stoppt alles inkl. Reiter-Animation); automatisches Pixelmon-Leben blendet nichts aus. Test `tests/dev-umgebung.test.js`.
- **v3.209 (Test)** — `tests/pixel-update.test.js` und `tests/polaroid.test.js` prüfen die DEV-Knöpfe jetzt im Reiter „System“ (`devPultSystemHtml`, `B('fw:…')`, `B('polsnap')`) statt als feste `data-dpdo`-Reihe.
- **v3.210 (Items: Deko-Sammlung + Shop-Ordnung)** — Neue Datei `27-deko-sammlung.js`. **36 neue Deko-Stücke** (12 Wand, 12 Boden, 12 Decke; Deko jetzt 80 statt 44), viele lebendig: Kuckucksuhr ruft zur vollen Stunde, Wetterhäuschen zeigt das echte Wetter, Messlatte markiert die Stufe des Pixelmonsters, Pokalbrett zeigt die Arena-Trophäen, Jahreszeiten-Bäumchen und -Kranz wechseln mit dem Monat (Blüten, Sommer, Herbstlaub, Schnee), Kissen-Katze schläft nachts, Kamin/Kürbis/Laterne/Leuchtsterne/Kronleuchter leuchten nachts, Fledermaus flattert nachts, Flipper, Plattenspieler, Luftschiff, Nordlicht u. v. m. – nur Optik. **Shop geordnet:** Deko nach Themen (Gemütlich · Natur & Tiere · Spiel & Technik · Musik & Kunst · Weltall & Magie · Feste & Jahreszeiten, Feld `th`) statt Wand/Boden/Decke; Spielzeug (Draußen & Sport · Kuscheln & Spielen · Musik & Kreativ · Technik & Weltall) und Spezial (Heilen & Pflege · Stärken & Bedürfnisse · Ei & Entwicklung · Garten & Wetter · Spaß & Arena) mit Untergruppen (Feld `sg`, `SHOP_GROUPS[].key`). **Fünf neue Getränke** (Apfelschorle, Pfirsich-Eistee, Kokoswasser, Bubble Tea, Beeren-Limo). Deko-Vorschau im Shop wird jetzt am echten Umriss ausgeschnitten (`decoThumbRect`). Erfolge `deco10` Innenarchitekt, `deco40` Traumzimmer, `decoset` Themen-Fan. Test `tests/items.test.js`.
- **v3.211 (Bedien-Test: Zustände bleiben erhalten)** — Browser-Test der Quests (Filter, Ansicht, Kategorien, Mini-Quests, Abhaken, Reiterwechsel, 10-Min-Regel, Neustart) und des Shops. Gefunden und behoben: nach > 10 Min. weg klappte der Quest-Reiter **alle Kategorien zu** und setzte den Filter auf „Alle“; beim Neustart gingen Filter und Shop-Bereich verloren; Mini-Quests aufklappen wurde nicht sofort gespeichert. Jetzt: Filter, Listen-/Kategorie-Ansicht, Projekt-Filter, Klappzustände und Shop-Bereich bleiben (Reiterwechsel, Neustart); nur „Archiv“ und „Nur neue“ sind Abstecher und gehen zurück. Nie angefasste Kategorien/Projekte sind offen, solange heute darin etwas zu tun ist, sonst zu; Umschalten richtet sich nach dem angezeigten Zustand (`data-folded`). Unverändert gut: Abhaken/Filtern springt nicht, Scroll-Position beim Zurückkommen. Test `tests/ui-zustand.test.js`.
- **v3.212 (Quest-Bereich ruhiger und schöner)** — **Kopf:** schlankere Kopfkarte (2-px-Rahmen, kleinere Anzeige und Knöpfe), die vier Schnellknöpfe Fokus/Sieg/Kalender/Schwerer Tag als eine durchgehende Leiste mit hellen, farbig umrandeten Symbolfeldern statt vier schwerer Kacheln mit dunklen Quadraten. **Fenster Neue Quest / Favoriten / Projekte:** ruhiger getönter Kopf mit Symbol und einem Satz (`qIntro`), Abschnitte als helle Karten mit klarer Überschrift (`.qform`), keine Bewegung. Favoriten leer: drei nummerierte Schritte statt Textblock; Fenstertitel ohne Emoji („Favoriten“). Projekte leer: Ideen zum Antippen (Umzug, Fit für den Sommer, Prüfung, Wohnung aufräumen).
- **v3.213 (Quest-Liste freundlicher)** — Quest-Zeilen (Kategorien und Liste): leichte Tönung in der Kategoriefarbe, Rahmen und Schatten in der Kategoriefarbe, Rang-Abzeichen farbig (E grau, D blau, C grün, B lila, A orange, S gold), Abhak-Feld mit Rand in Kategoriefarbe statt schwarzem Kasten, erledigte Quests sanft grün. Ruhig: keine Bewegung, Schrift unverändert lesbar (CSS in `60-quest-hud.css`).
- **v3.214 (Check-in mit Thema je Energie)** — Check-in-Fenster bekommt oben eine kleine Szene mit dem Pixelmonster (`ciHero`): ohne Wahl lila „Hallo!“, **Wenig** = gemütliche Nacht mit Mond und Sternen, **Normal** = heller Tag mit Wolken, **Volle Power** = Sonne mit Strahlen; je mit einem aufmunternden Satz. Wechselt sofort beim Antippen der Energie; die gewählte Batterie übernimmt die Farbstimmung.
- **v3.215 (Glückstruhe-Fenster)** — Statt Truhe auf leerer Fläche: Schatzkammer mit goldenen Strahlen, wippender Truhe und kurzem Münzregen (`chestHtml`), darunter zwei Karten (Münzen, Beute mit Bild des Items), „Nächste Truhe in … Std. … Min.“ und Hinweis auf Glücksmünze. Bei „Bewegung reduzieren“ ohne Animation.
- **v3.216 (Kauf-Fenster im Shop)** — Item-Fenster wie ein kleiner Laden (`.shopwin`): rot-weiße Markise oben, Anprobe-Vorschau im Holz-Schaufensterrahmen mit gelbem „ANPROBE“-Schild, Item-Bild auf weißem Sockel mit Rahmen in der Seltenheitsfarbe, Knöpfe auf einer Holztheke.
- **v3.217 (Eigene Sticker / eigene Hintergründe)** — Statt leerer gestrichelter Kästen: **Eigene Sticker** als Album-Seite (kariertes Papier, Klebestreifen, leere Plätze als gestrichelte Sticker-Umrisse mit abziehbarer Ecke und „Foto wählen“); **Eigene Hintergründe** als Holz-Bilderrahmen mit kleinem Landschaftsmotiv und „Foto“. Nur CSS.
- **v3.218 (Gegner anlegen: Optik + Einstellungen)** — Fenster „Sucht-Monster/Gewohnheits-Boss anlegen“: Arena-Kopf (grün „BEFREIUNGS-ARENA“ / rot „BOSS-ARENA“), Auswahl als „Gesucht“-Plakate (bereits angelegte: „SCHON IM RING“, ausgegraut), Details als Steckbrief-Karte. **Einstellungen geprüft und ergänzt:** jeder Gegner lässt sich jetzt **umbenennen** (vorher nur eigene), neues Feld **„Dein Grund“** (optional, erscheint im Gegner-Fenster als Motivation, Feld `why`), Gewohnheits-Bosse mit **Stärke** Leicht/Normal/Zäh (×0,7/×1/×1,6 Lebenspunkte, `FOE_POWER`). Sucht-Monster behalten Einheit, Menge/Tag, Kosten/Tag, Startdatum.
- **v3.219 (Drei neue Seiten-Hintergründe)** — Hinter Ei/Konsole jetzt zusätzlich **Pixelwald** (Tannen in drei Ebenen, tagsüber Vögel, nachts Mond, Sterne und Glühwürmchen), **Retro-Stadt** (Häuser mit leuchtenden Fenstern, Funkturm-Blinker, ab und zu fährt eine Bahn durch) und **Kirschblüten** (Berge, Blütenzweige, fallende Blütenblätter). Wald und Stadt folgen der Tageszeit. Einstellbar unter Einstellungen → Gerät & Display oder per Doppeltipp neben das Gerät. Neue Datei `68-seiten-hintergruende.js`.
- **v3.220 (Neutrale Gehäuse, Muster als Option, Shop-Favoriten)** — Ei und Konsole sind standardmäßig **ohne Muster** (neutral). Unter **Gerät & Design → „Muster aufs Gehäuse“** lassen sich die Muster wieder auflegen – jetzt auf **Ei und Konsole**: Ohne, Passend (zum Gehäuse) oder ein festes Thema (Weltall, Garten, Süßes, Sonnig, Ozean, Retro, Nacht, Royal, Klar; Einstellung `shellPrint`). Die neuen Außen-Hintergründe bekommen Vorschaukacheln. **Shop:** „Nur neue“ entfernt, dafür **★ Favoriten** – im Item-Fenster per Stern merken (`S.shopFav`), Favoriten tragen einen Stern auf der Karte, der Knopf zeigt nur die Lieblinge der Kategorie (mit freundlichem Leer-Hinweis).
- **v3.221 (Nichts geht mehr verloren: Entwürfe, Papierkorb, Quest-Doku)** — **Entwürfe:** Tagebucheintrag und Quest (neu oder bearbeitet) werden beim Tippen gesichert und überstehen X, Wischen, Tipp daneben, Zurück-Taste und Neustart; beim nächsten Öffnen „Entwurf wieder da“ mit Verwerfen. **Unterfenster** (Foto im Tagebuch) führen beim Zurück wieder in den Eintrag statt alles zu schließen; „Zurück zum Tagebuch“ verwirft nichts mehr. Andere Formulare (Gegner anlegen, Kleiner Sieg, Vorlage bearbeiten) fragen „Ungespeicherte Eingaben – Weiter bearbeiten / Verwerfen“. **Papierkorb** (Mehr → Papierkorb, 30 Tage, Wiederherstellen mit allen Statistiken, endgültig löschen nur mit Rückfrage): Quests, Gegner/Bosse, Tagebuch, Quest-Vorlagen, Belohnungen, Haushaltsbuch (Einträge, Fixkosten, Sparziele), Fotos, eigene Hintergründe und Sticker, leere Projekte, SOS-Gründe. Lösch-Fragen nennen, was daran hängt (z. B. „39 Tage clean · Rekord 21 Tage“). Gegner-Knopf heißt jetzt „Löschen“ (rot). Neue Datei `69-papierkorb-entwuerfe.js`. **Doku:** `docs/17-quests.md` (Quest-Bereich komplett), Begriffe Innen-/Außenwelt in `docs/16`, Freunde-Idee in `docs/99`.
- **v3.222 (Tagebuch: Schriften, Vorschau, geheimer Ort, Notizblock)** — **Schrift** für jede Seite wählbar (Klar, Handschrift, Kritzelig, Buch, Schreibmaschine, Pixel – nur Schriften, die offline auf dem Gerät sind). **👁 Vorschau**-Knopf im Eintrag zeigt die Seite genau wie im Buch (Papier, Schrift, Sticker, Unterschrift); er wippt kurz, wenn du Papier, Schrift oder Sticker wechselst. **Unterschrift** des Pixelmonsters steht jetzt immer dunkel auf hellem Zettel – auch auf Nacht-Papier lesbar. **Tagebuch-Fenster** als geheimer Ort: tiefes Nachtlila mit Sternen, warmem Kerzenschein und einer kleinen Kerze auf dem Regal unten (nur dieses Fenster; andere Fenster erben das nicht mehr). Neuer Reiter **🗒 Notizblock**: Schnellnotiz-Block (wird beim Tippen gesichert), Notizzettel in Farben, anheften, bearbeiten mit Entwurf, Löschen in den Papierkorb (`S.notes`).
- **v3.223 (Einrichten mit Favoriten, Mehr-Reiter mit Charakter)** — **Einrichten-Fenster** (Aussehen & Zimmer): Filterleiste „Alle · ★ Favoriten · In Benutzung“ und Sortierung „Wie im Shop · A–Z · Seltenheit“ für Outfit-Teile, Hintergründe und Deko (bleibt gespeichert); jedes Teil hat einen kleinen ★ zum direkten Markieren – dieselben Favoriten wie im Shop; Favoriten stehen immer vorne. **Mehr-Reiter:** die alte Kachel „Entwickler“ unten ist weg (oben steht „Entwicklermodus aktiv“ mit Menü und Ausschalten). Jede Kachel hat jetzt eigene Farbe, eigenes Motiv (Balken, Strahlen, Wochenstreifen, Tagebuchlinien, Münzen, Polaroid, Tapete, Hotelfenster, Sternennacht, Raster, Zahnrad, Namensschild, Fragezeichen, Warnstreifen) und eine Unterzeile; manche zeigen eine Zahl (Erfolge, Tagebuch heute, Fotos, Rucksack, Papierkorb).
- **v3.224 (Außen-Animationen mit Fixpunkten)** — Neue Aktionen, wenn das Pixelmonster **draußen** ist: **Gehäuse putzen** (seilt sich seitlich ab, echter Schwamm, Flecken weg, Glanz), **Bazooka** gegen einen beliebigen Boss (alle Arten + eigene) irgendwo auf der Seite, **Zettel-Assistent** taucht irgendwo auf und kriegt den Flip-Flop, **Münzregen** (mal wenige, mal viele), **Münze gegen die Scheibe** (PLING, Sprung im Glas), **Hausmeister** mit eigenem Outfit (Staubwolke beim Umziehen und bei Abbruch, kehrt oder schraubt an einem Knopf), **Quest-Zettel an der Scheibe** (nächste offene Quest), **an die Scheibe klopfen**. Alles im DEV-Pult „Draußen“ einzeln startbar. Neue **Fixpunkte** draußen (Kopf, Nase, Hände, Füße) für Werkzeuge. Drinnen: Bazooka in der Arena funktioniert jetzt auch ohne sichtbaren Gegner (ein zufälliger Boss erscheint). Neue Datei `65-welt-extras.js`, Erfolge „Kawumm!“ und „Fensterputzer“.
- **v3.225 (Spielzeug zuwerfen)** — Ist das Pixelmonster draußen und du wählst im Pixel-Reiter ein Spielzeug, landet es nicht im Zimmer: Es erscheint unten auf dem Bildschirm wie ein Ball bei Pokémon GO. **Nach oben wischen** (oder antippen) wirft es zum Pixelmonster – es fängt, jongliert und freut sich (Wirkung wie Spielzeug benutzen, wenn es keine Pause hat). Reiterwechsel, Tür zu oder 25 s nichts → das Spielzeug verschwindet wieder, nichts wird gespeichert.
- **v3.226 (Zufalls-Takt, Stopp-Knopf, passende Auslöser)** — **Zufällige Animationen:** etwa alle 15–30 Minuten spielt das Pixelmonster von selbst eine Animation – draußen eine Außen-Animation, im Pixel-Reiter einen Display-Effekt oder eine Alltagsszene, in den anderen Reitern deren Reiter-Animation (nie Bluescreen, Virus-Wurm, Zauberspiegel; nie bei offenem Fenster oder während du tippst). Schalter: Einstellungen → Pixelmonster → „🎲 Zufällige Animationen“ (aus auch bei Lebendigkeit „Ruhig“). **■ Stopp:** läuft eine längere automatische Animation (> 4 s), erscheint unten rechts ein halbdurchsichtiger Stopp-Knopf. **Auslöser-Prüfung:** Alle Alltagsszenen hatten passende Anlässe; sieben Display-Effekte liefen bisher nur bei „Wild“ oder nie – jetzt mit eigenem Anlass: Illuminati (spät nachts), Realitätsfehler (Montagmorgen), Hühner (Wochenend-Morgen), Schleim (etwas ungepflegt), Meteoriten (klare Nacht), Monster-Ausbruch (will Aufmerksamkeit), Atomic (≥ 8 Quests). Neue Datei `67-zufall-takt.js`.
- **v3.227 (Magische Tür neu, echtes Golfloch)** — **Tür:** Das Pixelmonster läuft nicht mehr vor die Tür und verblasst, sondern schrumpft auf Türbreite und steigt **in** die Öffnung (vom Rahmen eingefasst, Funkeln); zurück kommt es klein aus der Öffnung, wächst und hüpft heraus. **Zurückrufen:** statt Kästchen unter der Menüleiste eine **Sanduhr an der Wand neben der Tür** (Sand = Restzeit, unter 1 Min. rot) – oder einfach die Tür antippen; die ersten Male zeigt ein Pfeil darauf. **Golf:** statt halbtransparentem Rasenfleck mit Fahne bricht jetzt ein **echtes Loch in die Bildschirmoberfläche** (Riss, Splitter, dunkle Tiefe, Innenwand, helle Kante, keine Fahne), der Ball verschwindet darin, danach wächst das Loch mit Funkeln wieder zu.
- **v3.228 (Spiel-Blase, Mehr neu geordnet, Notizen- und Daten-Kachel)** — **Spiel-Blase:** Solange das Pixelmonster draußen ist, schwebt eine Luftblase mit „Spielen“-Knopf frei über den Bildschirm; ziehen verschiebt sie, 1× tippen öffnet „Spielen draußen“ (Spielzeug aussuchen und zuwerfen), 2× tippen lässt sie platzen – bis zum nächsten Öffnen der App oder nach Minimieren. **Mehr-Reiter neu geordnet:** Fortschritt: Statistik · Wochenrückblick / Erfolge · Story. Leben: Tagebuch · **Notizen** (neu, geschützt wie das Tagebuch) / Fotoalbum · Geld. Pixelmonster: Aussehen · Zimmer / Freundebuch · Rucksack / Hotel · Friedhof. App: Gerät · Profil / Einstellungen · Hilfe / **Daten** (Backup & Wiederherstellen mit Zugang zum Papierkorb – ersetzt die Papierkorb-Kachel). Friedhof-Kachel hell wie die anderen, Freundebuch-Schrift wieder gut lesbar.
- **v3.229 (Spielzeug bleibt draußen)** — Zugeworfenes Spielzeug bleibt nach dem Fangen und Jonglieren **draußen auf der App liegen** (bis zu 3 Stück, `S.outToys`). Physik wie beim Pixelmonster, nur ohne Seil und Springen: Schwerkraft, Aufprall (Ball federt, anderes kaum), Rollen, vom Rand fallen, scrollt mit der Fläche mit, fällt beim Reiterwechsel auf die nächste Fläche, ganz unten ist die Tab-Leiste der Boden; der Drachen schwebt an der Schnur. **Antippen** wie im Zimmer (eigene Reaktion je Spielzeug, Ball wegkicken) – der Tipp geht nicht an die App darunter. Das Pixelmonster kickt draußen den Ball manchmal weiter. **AUFRÄUMEN** am Gerät (gleicher Knopf wie im Zimmer) räumt drinnen und draußen auf; nach einem Tag räumt das Pixelmonster selbst auf. Neue Datei `65-welt-spielzeug.js`.
- **v3.230 (5 Spielzeuge)** — Im Zimmer und draußen dürfen jetzt **bis zu 5 Spielzeuge** liegen (vorher 3); im Zimmer gibt es dafür zwei weitere Startplätze neben dem Pixelmonster.
- **v3.231 (Sprungfeder & Fallschirm draußen)** — Zwei neue Fortbewegungen für das Pixelmonster draußen: **Sprungfeder** – eine Feder erscheint unter den Füßen, es geht in die Knie und schnellt in großem Bogen auf höhere oder weiter entfernte Ebenen und Knöpfe (bis ca. 420 px hoch, 230 px weit); die Feder federt kurz nach und verpufft. **Fallschirm** – bei tiefen Sprüngen, beim Fallen von hoch oben und oft schon beim Sprung aus dem Magischen Tor gleitet es pendelnd am bunt gestreiften Schirm zum Landeplatz; nach der Landung fällt der Schirm in sich zusammen. Abwechslung: bei hohen Zielen mal Seil, mal Feder; beim Fallen meist Schirm, manchmal freier Fall. Beides im DEV-Pult „Draußen“ einzeln startbar.
- **v3.232 (Retro-PC)** — Neue Kachel **Mehr → App → Retro-PC** (`69-retro-pc.js`, `69-retro-pc.css`, `docs/18-retro-pc.md`): Röhrenbildschirm mit Scanlines, Grün/Bernstein, Einschalt-Punkt und leisem Brummen; selbst gezeichnete QWERTZ-Tastatur (Touch + echte Tastatur, Tasten senken sich); graue Kugelmaus mit Rollgeräusch und Flusen-Gag mit dem Pixelmonster; Modi Schreiben, Tipp-Meditation (nichts wird gespeichert) und Monster tippt; Disketten öffnen Fotoalbum, Tagebuch und Notizen. Sechs Tastenklänge (`RPC_KEYSETS`), Standard **Pflege-Klack** = exakt das Klacken der Pflege-Tasten mit Rückfedern beim Loslassen. Einstellungen → Klang: Tastenklang wählen, „Tastenklang für alle Knöpfe“, „Röhre brummt leise“. Neue Felder per Migration v4. DEV-Pult: Abschnitt RETRO-PC. Auch: Fix aus v3.231 – Spielzeug draußen schluckte direkt nach dem Start Klicks.
- **v3.233 (Retro-PC: eigener Bereich „PX-OS“, Monster tippt wie ein Mensch)** — Der Retro-PC ist kein Fenster mit Schreibtisch mehr, sondern ein **Vollbild-Bereich** wie eine eigene App: Einschalt-Punkt, BIOS-Zeilen (Tippen überspringt), dann der Desktop von **PX-OS** mit Programmen (Schreiben, Tipp-Meditation, Monster tippt, Klang, Kugelmaus) und Disketten (Fotoalbum, Tagebuch, Notizen öffnen die echten Fenster über PX-OS; Zeitkapsel noch leer). Tastatur sitzt unten und erscheint nur beim Tippen; Android-Zurück/„AUS“ beendet (`appBack` in `74-patches…`). **Pixelmonster tippt wie ein Mensch:** echte Sätze, wechselnde Tempo-Gänge (flink/gleichmäßig/bedächtig), Pausen nach Wörtern, Kommas und Sätzen, nahe Tasten schneller, Stocken und selten Vertipper mit Backspace; Sprungdauer folgt dem Tempo (`rpcMonNext`, rein logisch und getestet). Kugelmaus ist ein eigenes Programm (Mauszeiger entfällt, Bedienung per Fingertipp). Einstellungen, Klangprofile und Spielstand unverändert. Tests: `tests/retro-pc.test.js` (Tipp-Logik, Struktur). Dazu: Test `state.test.js` prüft die Schema-Version gegen `SCHEMA_V` statt gegen eine feste Zahl.
- **v3.234 (Spielzeug draußen reagiert aufs Neigen)** — Wird das Handy nach links oder rechts geneigt, **rollt** der Ball und **rutschen** andere Spielzeuge draußen in Neigungsrichtung (`otTilt()` in `65-welt-spielzeug.js`, nutzt `_tilt`; ab ca. 8° Neigung, stärker = schneller). Sie rutschen auch von Flächen und prallen an den Seitenwänden ab. Das Pixelmonster bleibt unverändert, der Drachen schwebt weiter.
- **v3.235 (Retro-PC: über die Tastatur wischen)** — Mit der Hand über die Tasten fahren tippt sie der Reihe nach (auch schnelle Wischer: die Strecke wird abgetastet, keine Taste wird übersprungen); mehrere Finger gleichzeitig tippen mehrere Tasten. Die Taste senkt sich, solange ein Finger darauf liegt, und klackt beim Loslassen. Umgebaut von Pro-Taste-Zeigerfang auf eine gemeinsame Zeigerbehandlung an `#rpckbd` (`69-retro-pc.js`).
- **v3.236 (Tastatur: Taste loslassen beim Abrutschen)** — Rutscht der Finger von einer Taste (auch in die Lücke oder von der Tastatur), geht sie sofort hoch und klackt; die nächste Taste drückt sich nur, wenn dort eine ist.
- **v3.237 (⚡ Unruhig-Modus)** — Neuer Schalter in Einstellungen → Pixelmonster (`S.settings.restless`, Standard aus; nur sichtbar, solange „Eigenleben“ an ist). Wirkung: Takt ÷ `RESTLESS.k` (2,5) bei Leerlauf-Reaktionen, kleinen Gesten (45 % statt 25 %), Alltagsszenen, Zufalls-Animationen (`67-zufall-takt.js`) und Sprechblasen (`62-speech-daily-scenes.js`); Render-Takt 70 ms statt 120 ms (`renderLoop` statt `setInterval`, `renderMs()`), dadurch schnelleres Wippen/Blinzeln/Schritte, häufigeres Umdrehen und größere Schritte beim Herumlaufen (`34-lcd.js`); Reaktionen (`rx-*`) laufen mit Tempo ×1,6 (`st.speed`, `pfxElapsed()` in `99-dev-pixel-fx.js`, Pose und Sound-Timer im gleichen Tempo); Spaziergang ×1,8 schneller mit kürzeren Pausen (`65-welt-ausflug.js`). Große Display-Effekte bleiben im normalen Tempo und gleich selten (Tagesbudget unverändert). Helfer `restlessOn()`/`restlessK()`/`renderMs()` in `99-pixel-life.js`. Test `unruhig.test.js`.
- **v3.238 (🛡️ Firewall, Prototyp)** — Neue Kachel „Firewall“ in Mehr → App, direkt neben dem Retro-PC (`MORE.firewall` in `81-view-more.js`, „Daten“ rückt dahinter). Schlägt das Entsperren von Tagebuch, Finanzen oder Fotoalbum fehl (auch das Ausschalten des Schutzes und das Öffnen der Firewall), macht die Frontkamera heimlich ein Foto (320 px, JPEG) und legt einen Eintrag in `S.firewall.log` an (neueste zuerst, höchstens 20). `bioVerify` erlaubt jetzt 2 statt 3 Versuche. Nur mit erteilter Kamera-Freigabe (`S.perm.cam`) – sonst Eintrag ohne Bild; die App fragt im Alarm nie selbst nach. Nutzer-Abbruch zählt nicht, 20 s Pause zwischen Alarmen. Die Firewall-Ansicht liegt hinter der Geräte-Sperre; neue Alarme meldet ein Hinweis erst nach erfolgreichem Entsperren. Ein-/Ausschalter, „Kamera erlauben“, „🧪 Test-Alarm“ (geht auch im Browser), Detailansicht mit Löschen, „Alle löschen“. Neue Datei `69-firewall.js`, Stil `css/70-firewall.css`, Sprite `firewall`, Test `firewall.test.js`.
- **v3.239 (✋ Hochnehmen & Werfen draußen)** — Ist das Pixelmon draußen (Magische Tür), kann man es mit dem Finger hochnehmen: ca. 0,4 s ruhig auf die Figur drücken (`WALK_CFG.grabMs`; wischt der Finger vorher mehr als `grabSlop` = 9 px, zählt es als Scrollen und die Figur weicht wie früher aus; kurzes Antippen weicht ebenfalls aus). Dann Zustand `held` (hängt am Finger, zappelt, kippt in Zugrichtung, Vibration + Quieken, `S.stats.grabs`). Loslassen ohne Schwung = absetzen (liegt eine Fläche ≤ 28 px daneben, stellt es sich direkt darauf), mit Wisch (≥ `throwMin` 260 px/s, höchstens `throwMax` 1500) = werfen, Zustand `fling` (`S.stats.throws`). Neue Funktionen in `65-welt-ausflug.js`: `walkPtrDown/Move/Up`, `walkGrabGo`, `walkGrabEnd`, `walkGrabHit`, `walkThrowVel`. Während des Haltens sperrt ein `touchmove`-Listener (nicht passiv) das Scrollen, `contextmenu`/Textmarkieren sind aus (`body.walkgrab`), und der Klick nach dem Loslassen wird 450 ms lang geschluckt (`w.noClickUntil`). **Entscheidung v3.175 (Figur draußen nicht antippbar) gilt weiter für alles außer diesem Halten.** Test: `tests/walk.test.js`.
- **v3.239 (Fix: Start-Fehler `_pfx`)** — Die Render-Schleife (`renderLoop` in `90-loop-boot.js`) lief schon während des Ladens an und griff auf `let _pfx` (erst in `99-dev-pixel-fx.js` deklariert) zu → „Cannot access '_pfx' before initialization“, Smoke-Test rot. Jetzt startet die Schleife per `setTimeout(renderLoop, 0)` erst, wenn **alle** Skripte geladen sind. Regel dazu: `docs/02-architektur.md` (Ladereihenfolge).
- **v3.240 (Mehr Elemente & bessere Physik draußen)** — Neue Stehpunkte in `WALK_SPOTS`: Shop-Karten (`.shopit`), Statistik-/Spielkarten (`.stcard`, `.gamecard`), Listeneinträge (`.item`), Kategorie-Bereiche (`.catsec`, `.sthead`) als `boden`; Chips, Pillen, große Knöpfe (`.chip`, `.pill`, `.bigbtn`) als `sockel`; Fotos (`.photo`) als `aussicht`. Physik beim Werfen/Fallen: federt nach hartem Aufprall (> `bounceMin` 380 px/s) bis zu zweimal nach (`bounceK` .34); rutscht mit Restschwung weiter (`o.slide`, Bremsung `slideDecay` 3,2) und fällt über die Kante, wenn es dort schneller als `slideFall` (130) ist; Tabu-Bereiche (Eingaben, Zähler, Abhak-Knöpfe, Tastatur) sind im Flug feste Hindernisse (`walkBump`: seitlich abprallen, von oben abgleiten, von unten wegstoßen; klemmt es > 90 Bilder → Zauber-Hüpfer); beim Halten/Fliegen zeigt ein Landeschatten die Fläche darunter. Tests: `tests/walk.test.js`.
- **v3.241 (🦷 Knabbern, Krümel, Trampolin & Materialien draußen)** — Jede Fläche draußen hat ein Material (`WALK_MATS`, `mat` an den Stehpunkten): **Gummi** (Knöpfe, Chips, Kacheln: Rückprall, „boing“, der Knopf gibt sichtbar nach), **Eis** (Fortschrittsbalken: längeres Rutschen, auch beim Bremsen nach dem Gehen, kann über die Kante rutschen), **weich** (Karten, Panels, Toasts: kein Nachfedern, dumpfer Plumps), sonst hart. Neue Stehpunkte: Fortschrittsbalken (`.xpbar`, `.pjbar`, `.achbar`, `.hbar2 .tb`), Schalter-Zeilen, Werkzeug-Kacheln und Toasts. Neu in `65-welt-knabbern.js`: **Knabbern** (`WALK_EXTRA.nibble`, drei Bisse; der Biss ist eine Maske nur auf dem Element, der Knopf bleibt voll klickbar, wächst nach ~30 s oder beim Heimkehren wieder zu; Zähler `S.stats.nibbles`), **Krümel** mit echter Physik (Schwerkraft, Aufprall, liegen auf Flächen, rollen über die Kante, scrollen mit; `o.cr`) und **Trampolin** auf Gummi-Knöpfen (`WALK_EXTRA.trampolin`, hüpft immer höher; `S.stats.tramps`). Erfolge „Knusper, knusper“, „Krümelmonster“, „Gummihopser“, FAQ-Eintrag, DEV-Pult „Draußen“. Tests: `tests/walk-knabbern.test.js`.
- **v3.242 (💥 Großes Außenwelt-Update: Zerstörung, echtes Spielzeug, flüssiges Scrollen)** — Wunsch von Andi (30.11.2026). **Zerstörung draußen** (`65-welt-zerstoerung.js`): Ist die Magische Tür offen und die App liegt eine Weile unberührt (`CZ_CFG.idleMs` 45 s), nimmt das Pixelmonster den ganzen Bildschirm auseinander – immer wilder: Messer (Knopf wird durchgeschnitten, unterer Teil fällt als Kopie mit Physik herunter), Schraube lösen (Element hängt pendelnd an einer Ecke, fällt später ab), kleine Bombe (Lunte, Blitz, Druckwelle, Rußfleck mit Rissen, alles in der Nähe fliegt schief), Energiewelle (Kugel lädt auf, Strahl quer über den Bildschirm schiebt Elemente weg), Feuer (brennt an der Oberkante, Element verkohlt, springt auf Nachbarn über), Wasser (Eimer, Tropfen mit Physik, Pfützen, löscht Feuer mit Dampf), Farbklau (saugt die Farbe aus einem Element; die Farbe bestimmt die nächste Aktion: rot = Feuer, blau = Wasser, grün = Ranken, gelb = Blitz, lila = Schwerelos), Ranken (Efeu am Rand mit Blüten), Blitz-Kette, Schwerelos, Graffiti. Ein Tipp irgendwohin spult alles mit Animation zurück; erst dann geht Bedienen/Scrollen wieder (`#czblock`). Nur Optik: Stile werden gemerkt und genau zurückgesetzt, nie verschachtelt; Ansicht wird währenddessen nicht neu gebaut (`czHold` in `90-loop-boot.js`, Rückkehr-Sprung in `73-…`), Tür-Zeit läuft währenddessen nicht ab. Kleine Fassung `chaosmini` (eine Aktion, heilt sich selbst, bei Scrollen/Tippen sofort). DEV-Pult „Draußen“: „ZERSTÖRUNG“, „Mini-Chaos“ und jede Aktion einzeln. Einstellung „Chaos draußen“, Erfolge „Totales Chaos“, „Aufräum-Profi“, FAQ. Neue Töne `charge`, `fuse`, `kaboom`, `rewind`. **Spielzeug draußen** neu (`65-welt-spielzeug.js`): eigene Leinwand je Spielzeug, die beim Scrollen im Dokument hängt (kein Nachziehen), Landen mit frisch gemessener Fläche, weggescrollt bleibt es liegen, rollt die Ei-Rundung hinunter, Ball dreht sich echt, staucht beim Aufprall, Spielzeuge schubsen sich; **gefangen = echt**: weich gezeichnet mit Licht/Glanz/Schatten (eigene Zeichnungen für Ball, Hüpfball, Frisbee, Kreisel, Seifenblasen, Drachen, Zauberwürfel, Kristall-/Schneekugel, Quietsche-Ente, Teddy; sonst geglättete Figur), Übergang mit Funkeln. **Pixelmonster scrollt flüssig mit** (`walkCvAnchor`: Leinwand im Dokument verankert, solange es auf mitscrollendem Inhalt steht). **Ei-Rundung**: Auf dem Ei steht die Figur auf der echten runden Oberkante (`walkArcOf`/`walkSY`), nicht mehr in der Luft auf dem Rahmen der Konsole. **Fehler behoben:** schräge Glanz-Streifen auf dem Gehäuse flackerten und kamen nach Reiterwechsel wieder → jetzt ein einmaliger weicher Schimmer nach dem Putzen, an die Gehäuseform geschnitten. **Bildschirm aus = still** (`31-bildschirm-aus.js`): keine Töne, keine Vibration, Audio angehalten (Erinnerungen vom System bleiben). **Bazooka und Laser zielen** jetzt richtig auf den Gegner (Rohr schwenkt mit, Rakete fliegt fast gerade). **Neue Quest:** kleine Auswahl „Aus Standard-Quests“ (`stdQuestPick`) wie beim ersten Start. Tests: `tests/zerstoerung.test.js`.
- **v3.243 (🧠 Pixelmon-Grundlagen: Vorrang, Takt, Physik, Klettern in Fenstern)** — Schritte 1–5 aus der Bestandsanalyse. **Vorrang + „Nutzer arbeitet“** (`39-vorrang.js`): EINE Eingabe-Quelle (`vrInput`, `vrOnInput`; Tippen, Tasten, Wischen, Scrollen auch in Fenstern), `vrUserBusy()` = Eingabe vor < 6 s, Eingabefeld im Fokus oder Tastatur offen; Zufalls-Takt und Zerstörung hängen sich daran statt eigener Listener; automatische Fenster warten 2,5 s Ruhe ab. Draußen im Ruhe-Modus nur ruhige Gesten (`WALK_CALM`), laufende Wege werden sanft beendet, Golf hört auf. **Quest-Jubel hat Vorrang**: `walkCheer` beendet Spaß-Animation/Szene/Golf/Mini-Chaos und jubelt (`o.cheerDue`). **Zustands-Übergang** `walkSet(o, st, data)`: räumt Absichten und Zustandsdaten des alten Zustands auf (Sprung, Seil, Feder, Schirm, Hand, Golf, Chaos). **Zentraler Takt** (`02-takt.js`): ein `requestAnimationFrame` für Ausflug, Spiel-Blase, Spielzeug und Reiter-Animation (`taktAdd`/`taktDel`), steht bei verborgener App komplett still; `taktRect` misst Elemente einmal pro Bild; Leistungsmesser im DEV-Pult „Draußen“. **Physik:** fester Rechenschritt 1/120 s (`walkSteps`, unabhängig von 60/90/120 Hz), Schwerkraft zentral (`WALK_CFG.g`), Anlaufen und Abbremsen (`accel`/`decel`), erst umdrehen dann loslaufen, Absprung-Hocke (weiter = tiefer), weiche zweistufige Landung, Schrittfrequenz folgt dem Tempo, im Stand atmen/Gewicht verlagern/umschauen. **Klettern in Fenstern** (Wunsch von Andi): Fenster-Inhalte sind begehbar (`walkModSpots`: bekannte Bausteine + alles, was wie ein Kasten aussieht), Hüpfen/Seil/Feder im Fenster erlaubt, hohes Fenster → hineinzaubern statt verstecken, im Fenster weggescrollt → zurück auf die Fensterkante, Gesten passend zur Fenster-Art (`WALK_MOD_MOOD`). Tests: `tests/takt-vorrang.test.js`.
- **v3.244 (🪟 Fenster-Optik, Schritt 6)** — Jedes Fenster bekommt seinen Bereich (`modalPolish` → `data-area`: Quest, Pixelwelt, SOS, System, Erfolg, Geld, Info) mit passender Kopfzeile (Titel als Pixel-Schild, Muster nur per CSS-Verlauf, `66-fenster-bereiche.css`); Fenster mit eigenem Thema (`themeSheet`) und das Tagebuch bleiben, wie sie sind. Knopf-Rollen: bestätigende rosa Hauptknöpfe (Speichern, Eintragen, Übernehmen …) werden grün (`okrole`, nur Optik). Leer-Zustände: Fotoalbum mit drei leeren Polaroid-Rahmen, Schrittzähler-Hinweis statt leerem Diagramm, leere Beete mit Erde. Magische Tür im Fenster als echte Pixel-Tür statt Emoji, Knopf neutral. Test in `tests/takt-vorrang.test.js`.
- **v3.245 (🧩 Verhalten mit Gedächtnis + Erststart, Schritte 7 und 9)** — Draußen merkt sich das Pixelmonster die letzten 6 Aktionen (`o.hist`): Kürzlich Gemachtes wird seltener gewählt (`walkWeight`). Neue Stimmungswerte: Neugier (`o.cur`, steigt bei neuer Ansicht/Fenster/Quest, klingt in ~40 s ab) und Langeweile (`o.bore`, wächst langsam, lebhafte Aktionen bauen sie ab) verschieben die Auswahl. Neue Quest erscheint → das Pixelmonster springt neugierig auf die Karte und liest sie (`o.newQ`, erkannt über `data-hid`). Zufall austauschbar (`WALK_RND`, `walkPickW`) für reproduzierbare Tests. Erststart (Wunsch von Andi): nach „Willkommen“ zuerst „Wer bist du?“ (Profil), dann das Ei – auch „Später“ oder Schließen führt weiter (`profileModal(first, next)`). **Fehler behoben (aus v3.243):** Hochnehmen/Absetzen/Werfen draußen ging nicht mehr – beim Umbau auf `walkSet` war die Zeile, die den Finger merkt (`w.gr`), in einen Kommentar gerutscht; Regressionstest ergänzt.
- **v3.246 (💧 Wasser neu + Bausteine zusammengelegt, Schritt 8)** — Zerstörung: Pfützen lagen auf einer unsichtbaren Linie (feste Bildschirmhöhe, grobe Flächen). Jetzt hängt jede Pfütze an ihrem Element (`el`, `rx`), liegt als gewölbter Wasserfilm mit Lichtreflex genau auf dessen Oberkante (folgt Scrollen, Verschieben durch die Zerstörung und der Ei-Rundung), wächst nur bis zur Elementbreite, tropft an den Kanten herunter und trocknet langsam (`czSurf`, Flächen = dieselben wie beim Pixelmonster). Sprengung beim Gegner-Alarm nutzt jetzt dieselbe `raBoom` wie Bazooka und Reiter-Animation (vorher drei Fassungen); Explosionen stoßen draußen liegendes Spielzeug weg (`otImpulse`). Erststart-Ansichten geprüft: Quest-Brett und Arena haben gute Leer-Zustände, nichts nachzubessern.
- **v3.247 (🔧 Feinschliff + Selbstschutz)** — Zwei Stellen gefunden, an denen ein Zeilen-Kommentar Code verschluckt hatte (Fall-Pose draußen, Sicherheitsprüfung beim Spielzeug) – behoben; neuer Test prüft alle Quelldateien darauf. `addCoins` nimmt nie mehr ungültige Zahlen an („NaN Münzen“, Eintrag im Fehlerprotokoll). Leeres Garten-Beet als kleines Pixel-Bild (Himmel, Saatfurchen, Schaufel) statt grauem Kasten. Neue Quest wird nicht doppelt gelesen.
- **v3.248 (🗨️ Mehr Leben in den Sprüchen)** — Über 200 neue Sprüche (ohne Emojis) in allen Sprechblasen-Töpfen plus je Wesen 6 neue. Neue Anlässe: Mittag, Mittwoch, Advent, Weihnachten, Silvester, Jahreszeiten, „nur noch eine Quest“, viele offene Quests, noch keine Quest am Nachmittag, rundum zufrieden, kleine und große Stufen, seltene Überraschungssprüche, erste/frühe/späte Quest des Tages. Mehr Sprüche auch für Wetter, Quest-Kategorien, Tagebuch-Kommentare, Schütteln, Babylaute, draußen (Chaos, Bazooka, Knabbern, Laser). Neu `sayPick` mit Gedächtnis (`S.sayMem`): Ein Spruch kommt erst wieder, wenn der Topf weitgehend durch ist. Platzhalter `{name}`/`{pet}`. Einstellungen: **Gesprächigkeit** (wenig/normal/viel) und **Mit Namen ansprechen** (schaltet auch das alte „Name!“-Voranstellen ab, das jetzt seltener kommt und nie doppelt). Neue Datei `62-sprueche.js`, Test `tests/sprueche.test.js`.
- **v3.249 (🧹 Sammlung aufgeräumt)** — **Sticker:** 6 Fast-Dopplungen bzw. heikle Motive aussortiert (`alt: 1`: Besitzer behalten sie, im Shop nicht mehr): Sonnenbrillen-Shiba (vorher „Doge Deal“), Pixel-Herz (Dark), Tränenkatze, November-Sänger, Pixel-Handheld, Silberhaar-Chibi. Dafür 11 neue, im Code gezeichnete Pixel-Sticker in der neuen Kategorie „Pixel“ (`15-data-sticker-pixel.js`, Bild per `stkPxImg`). Namen durchgehend deutsch, Preise je Seltenheit ohne Überlappung (Gewöhnlich 30–45, Selten 55–70, Episch 80–95, Holo 150+). **Gehäuse:** Knöpfe und Konsolen-Schriftzug mit automatischem Kontrast (`shellContrast`, neue `67-geraet.css`). **Upgrades:** Fehler behoben – die 3 Garten-Upgrades waren im Shop unsichtbar (Gruppe fehlte); Farbeimer in neue Gruppe „Werkzeug“; Traumfänger wirkt jetzt aufs Nickerchen am Tag (×2) statt dasselbe wie der Massage-Sessel. **Hintergründe:** Preise nach Aufwand und Schönheit (`BG_PRICE` in neuer `28-hintergrund-leben.js`). Test `tests/sammlung.test.js`.
- **v3.250 (🌅 Hintergründe leben)** — **Tageszeit-Licht** für alle Hintergründe (`bgLife` → `bgShade` in `28-hintergrund-leben.js`, aufgerufen in `34-lcd.js`): morgens rosa, abends orange, nachts dunkelblau mit Sternen; Himmel, Wolken und Sonne werden pro Pixel erkannt, warme helle Pixel (Fenster, Lampen) leuchten weiter. Auf-/Untergang nach Jahreszeit (`bgSunTimes`). Arten: draußen, drinnen (nur Fenster werden Nacht), unter Wasser, schon dunkel. **Bewegte Ebenen** (`BG_LIFE`/`BG_FX`): Wolken, Vögel, Schmetterlinge (nachts Glühwürmchen), Schnee, Blüten, Blätter, Blasen, Sternfunkeln, Sternschnuppen, Fledermaus, Nebel, Wasser-Glitzer, Staub – für alle 16 Pixel-Szenen und viele Code-Hintergründe. **Neu gezeichnet:** Blumenwiese, Wolkenland, Schnee, Kirsch, Insel, Kinderzimmer. **Jahreszeit** (Schalter, Standard aus): Winter Schneekappen und Schneefall, Herbst Blätter, Frühling Blüten. Neue Schalter unter Einstellungen → Gerät: „Hintergrund folgt der Tageszeit“, „Bewegte Hintergründe“, „Hintergrund passt sich der Jahreszeit an“. Sticker-Test an die neue Zahl angepasst (75, davon 69 im Shop).
- **v3.251 (💎 Gehäuse mit Charakter)** — Neue Effekt-Schicht `.shellfx` (Gehäuse-id als `data-shell`, alles in `67-geraet.css`, ohne neue Grafiken, bei „weniger Bewegung“ ruhig): **Hologramm** wandernder Regenbogen-Schimmer, **Gold** und **Silber-Chrom** Glanzlicht (Silber zusätzlich gebürstet), **Galaxie** funkelnde Sterne, **Lava** pulsierende Glut-Adern, **Geisterweiß** leuchtet nachts (`data-night` aus `bgPhase`). Fast-Doppel unterscheidbar: Bonbon-Mint Streifen, Alien-Glibber Flecken, Quallen-Pink Perlmutt, Tiefseeblau aufsteigende Bläschen, Drachenschuppe Schuppen, Kirschrot Glanzpunkte, Amethyst Facetten. **5 neue Gehäuse:** Eisblumen, Arcade-Neon, Holz-Retro, Pixel-Tarnung, Werkstatt-Metall (mit Nieten). Gerät & Design: Muster-Stärke **Zart/Deutlich** (`S.settings.shellPrintStrong`).
- **v3.252 (🔧 Upgrades sichtbar + 8 neue)** — Neue Datei `46-upgrades.js`. **Neu:** Quest-Pinnwand (hängt im Zimmer, zeigt offene Quests als Zahl, Haken wenn alles erledigt), Wecker-Glöckchen (einmal am Tag Sprechblase „Nicht vergessen: …“), Serien-Schild (einmal pro Woche wird ein verpasster Tag für die Serie gerettet, `S.shieldDays` in `streakOf`), Tagebuch-Feder (Pixelmonster schreibt „Heute geschafft: …“ unter den Eintrag), Sprüche-Buch (Witze- und Zocker-Töpfe), Sticker-Album-Deluxe (20 statt 12 Sticker), Kletterseil (draußen höher und öfter klettern), Jukebox (4 selbst komponierte 8-Bit-Lieder). Shop-Gruppen „Quests“ und „Extras“. **Sichtbar:** Pinnwand, Glöckchen, Münz-Magnet und Zeit-Kristall hängen an der Wand; `upgUse(id)` ersetzt `has(id)` an allen Wirk-Stellen, zählt mit (`S.upgUse`) und meldet sich einmal am Tag kurz (Schalter „Upgrade-Meldungen“); im Aussehen-Editor steht „Heute gewirkt: n×“.
- **v3.253 (🏷️ Sticker-Sammlung)** — Neue Datei `80-sticker-sammlung.js`. **Sammelsets** (Katzenbande, Mixtape, Nachtschicht, Pixel-Klassiker, Snackbar, Retro-Ecke, Holo-Schatz) mit Fortschritt im Album, je ein Erfolg (`stkset_*`) und einmaliger Set-Bonus (100–300 Münzen, `S.stk.setsPaid`). **Belohnungs-Sticker** (Pixel-Pokal für 25 Erfolge, Serien-Flamme für 7 Tage Serie, Goldstern für 100 Quests) – nicht im Shop, Karte zeigt „Belohnung“. **Pixel-Look** für die gezeichneten Sticker (Schalter „Sticker im Pixel-Look“, Standard an; Umrechnung im Hintergrund, `stkPixelImg`). **Reaktionen:** Pixelmon kommentiert neu geklebte Sticker (`SAY.sticker`) und hat eigene Sprüche je Hintergrund-Ort (`BG_THEME`, `SAY.bgt_*`, 15 Orte).
- **v3.254 (🏠 Sechs neue Hintergründe)** — Im Code gezeichnet, mit Tageszeit-Licht und Ort-Sprüchen: **Advent-Stube** (Kranz mit Kerzen nach echten Adventssonntagen `adventLit`, Lichterkette, Schnee vor dem Fenster), **Werkstatt** (Werkzeugwand, Werkbank, Dartscheibe), **Bahnhof bei Nacht** (Laternen, Bahnhofsuhr mit echter Uhrzeit, alle ~26 s fährt ein Zug durch), **Gewächshaus** (Glasdach, Töpfe, Hängepflanzen), **Leuchtturm** (Klippe, Meer, drehender Lichtstrahl), **Retro-Kinderzimmer** (Röhrenfernseher mit Spiel/Rauschen, Kassetten, Sitzsack, Lavalampe).
- **v3.255 (🔐 Release-Vorbereitung: Sicherheit, Datenschutz, Zeitlogik)** — **Verschlüsselte Backups** (`37-krypto.js`, `54-backup-krypto.js`): Tresor mit ECDH-P256-Schlüsselpaar, privater Teil mit Passwort (PBKDF2-SHA-256, 600.000) und Wiederherstellungsschlüssel (HKDF) umhüllt; jede Datei AES-256-GCM mit eigenem Schlüssel/IV, Kopf als AAD. Auto-Backup, Jetzt sichern, Teilen und Backup-Code verschlüsselt, Wiederherstellen mit Passwort oder Schlüssel (auch auf neuem Gerät), Wartezeit nach Fehlversuchen, Passwort ändern/vergessen, alte Klartext-Dateien aufräumen; Klartext-Backups bleiben lesbar. **Release-Bau** `build.js --release` (`PX_RELEASE`/`IS_RELEASE`): kein Entwicklermodus, kein Testprofil, keine Zeitreise; Zeitreise wirkt auch im Debug-Bau nur noch im Testprofil (vorher lief sie nach dem Verlassen im echten Profil weiter). Neuer Workflow `release-aab.yml` (signiertes AAB/APK aus Secrets, targetSdk 36, versionCode aus der Version), `native/release-signing.gradle`, Anleitung `docs/19-release.md`. **Android:** Cloud-Sicherung aus (`allowBackup=false`), Datenschutzerklärung erscheint bei Health-Connect-Aufruf, `PixelUi.setSecure` + `38-privat-fenster.js` (keine Vorschau im App-Umschalter bei Tagebuch/Geld/Fotos/Backup). **Datenschutzerklärung** neu und vollständig (`src/privacypolicy.html`, wird beim Bau kopiert); Widget-Option „Quest-Namen verbergen“ (`S.settings.wPrivate`). **Härtung:** Fehlerprotokoll ohne Zitate aus Eingaben/Fotodaten (`errScrub`), `safeParse` gegen `__proto__`, strengere Backup-Prüfung + Größengrenze, eigene Kategorien/Farben bereinigt (`catClean`). **Zeitlogik:** `simulate()` rechnet die ganze Pause in einem Zug (statt 3000-Schritt-Raten), Urlaubsschutz 7 statt 2 Tage, zurückgestellte Uhr friert nicht mehr ein, Zufall testbar (`simRand`/`SIM_RNG`), `takeCoins` NaN-fest, `sanitizeState()` beim Laden. Neue Tests: `krypto`, `simulation-vm`, `haertung` (alle ohne jsdom); `core-simulation`, `dev-umgebung` angepasst.
- **v3.265 (🖥 Bildschirmschoner, Update 2.0)** — Neuer Knopf „Schoner“ im Bereich UPDATE-FUNKTIONEN, direkt neben „Tor“. Er startet einen 3D-Chrom-Schriftzug (Basis: `sstext3d.scr`, three.js) als Vollbild über dem GANZEN Handy – nicht im Gerät. Standardtext „Send Pix“, änderbar (bis 20 Zeichen, Umlaute werden zu ae/oe/ue/ss), dazu Bewegung (Drehen/Wippen/Wackeln/Purzeln) und Tempo. Beenden: antippen, Esc oder Zurück-Taste. Freigeschaltet mit Update 2.0 (PIXEL-OS 2.0; DEV sofort) inkl. Hinweis-Fenster und Teaser im Shop. Das 3D-Bündel (`src/vendor/sstext3d.min.js`, Quelle `tools/sstext3d/`) wird erst beim ersten Start ausgeführt; solange der Schoner läuft, steht die App still (`screenCovered`). Neue Einstellungen `saverText/saverAnim/saverSpeed` (kein Schema-Sprung nötig, Standard per `defaultState`). Test: `tests/bildschirmschoner.test.js`.
- **v3.264 (🫧 Pixelmonster in der Rucksack-Blase)** — Draußen: Pixelmonster hochnehmen (Finger halten) und über die Rucksack-Blase ziehen – sie leuchtet gelb auf. Loslassen steckt es hinein (neuer Zustand `bubble`, `walkBubbleDrop`/`walkBubbleStep`/`walkBubbleRelease` in `65-welt-extras.js`): Die Blase wächst um die Figur und schwebt samt Pixelmonster durch den Raum (Drift/Ränder wie bisher, Ziehen verschiebt sie; über einem offenen Fenster schwebt sie mit, lässt aber Tipps durch). Solange es drin ist: keine Beschäftigungen, Szenen, Golf oder Außen-Animationen – nur kleine Mimik und Gestik (`walkBubblePose`: umschauen, winken, gähnen, staunen, lächeln, träumen, pfeifen). 1× tippen = es freut sich (Herz), 2× tippen = Blase platzt, es fällt heraus; Ende des Ausflugs/Zurückrufen befreit es ebenfalls. Kommt der Stromschlag (Ladekabel), platzt die Blase und der Schlag läuft wie gehabt. Test: `tests/walk-blase.test.js` (ohne jsdom). Außerdem: „Sticker bekleben“ im Fenster „Gerät & Design“ übernimmt das Design vorher (vorher gingen die Änderungen verloren, `74-patches-v3.33-v3.50.js`).
- **v3.263 (🎮 zwei neue Minispiele)** — Andis Prototypen eingebaut (`85-spiele-schnitt-hopser.js`, `tests/minispiele.test.js`): **Pixel-Schnitt** (durch fliegendes Futter wischen, Bomben meiden, 3 Leben, Wisch-Combo) und **Pixel-Hopser** (von Wolke zu Wolke hüpfen, Steuerung per Handy-Neigung oder Finger). Karten im Spiele-Bereich mit Rekord, Rekorde `S.stats.bestSlice`/`bestDoodle` (in `defaultState`). Übernommen auf den aktuellen Stand – Andis Dateien beruhten auf v3.254, daher nur seine Änderungen eingespielt, nichts Neueres überschrieben.
- **v3.262 (⚡ Stromschlag beim Ladekabel)** — Steckst du das Ladekabel ins Handy, bekommt das Pixelmonster einen Stromschlag (`99-pixel-stromschlag.js`, Battery Status API `chargingchange`, höchstens alle 20 s, nur bei sichtbarer App): im Display zappelt es mit Lichtbögen, Blitzlicht und abstehenden Haaren, danach Ruß, Rauch und Sternchen; draußen (Magisches Tor) erstarrt es kurz, Lichtbögen und Flackern, danach verrußt mit Rauch. Klang `zap` doppelt, Vibration. Im DEV-Pult als Reaktion „⚡ Stromschlag (Ladekabel)“. **Rucksack** statt „Spielen“-Blase draußen: eigenes Pixel-Symbol (rosa Rucksack mit Griff, gelber Schnalle und Herz-Tasche), Fenster „🎒 Rucksack“ – bisher mit Spielzeug, später mehr; die Blase ist klein (46 px statt 72 px, `BUB_SIZE`) und ohne Schriftzug, nur das Symbol. **Gehäusemuster:** Kachel „Passend: …“ entfernt (zeigte nur ein Thema doppelt); wer sie gewählt hatte, sieht das passende Thema markiert, das Aussehen bleibt gleich.
- **v3.261 (🥊 Arena-Kampf übernommen, GitHub aufgeräumt)** — Andis Prototyp **Arena-Kampf** (`45-arena-kampf.js`, `58-arena-kampf.css`, `tests/arena-kampf.test.js`) aus `main` in den aktuellen Stand übernommen: Arena-Bild oben antippen → Boss wählen → Vollbild-Kampf mit den Zerstörungs-Animationen (nur Optik). Hinter dem Kampf ruhen die Hintergrund-Animationen (`screenCovered` erkennt `#akov`). `main` und `release-qualitaet` wieder zusammengeführt (zwischendurch lag auf `main` nur der alte Stand v3.254 plus Arena-Dateien), leere `temp.txt` entfernt.
- **v3.260 (💥 Zerstörung mit Tiefe)** — **Schadensgedächtnis** (`65-welt-zerstoerung-schaden.js`): Jedes getroffene Element und jedes Bruchstück hat eine echte Form (konvexes Polygon) mit markierten Schnittkanten; Bruchstücke sind wieder Ziele (Messer schneidet liegende Stücke weiter, Laser schneidet alles entlang seiner Bahn, Explosionen zertrümmern schon Beschädigtes). **Tiefe:** an Schnittkanten eine Materialseite in der dunkleren Eigenfarbe, heller Grat bzw. verkohlte Kante, Laser-Kanten glühen weiß → orange → rot → verkohlt, rauchen und tropfen; Bruchstücke werfen Schatten (in der Luft groß und weich, liegend klein), stapeln sich, werden von Explosionen und Wellen weggestoßen (Gewicht nach Fläche). **Laserschwert:** schneidet wirklich (keine aufgemalten Linien mehr), Brandspur nur auf dem Hintergrund hinter der App (`#czburn`), Sprung im Displayglas nur am harten Aufschlag (Stern), Bewegungsschweif und Licht der Klinge. Zurückspulen setzt alles wieder zusammen. **Schütteln** bei offenem Tor startet keine Display-Animation mehr. **Fenster springen nicht mehr:** Baut ein Fenster nach einem Tipp seinen Inhalt neu auf (Einstellungen, Auswahl), bleibt das angetippte Element an seiner Stelle auf dem Bildschirm (`modalAnchorGet`/`modalAnchorKeep`, 40-ui-helpers.js) – vorher sprang es z. B. bei wechselndem Titel nach oben. Hinweis „Tippen = alles wieder heil“ sitzt tiefer, an der Kante zur Tab-Leiste.
- **v3.259 (⚽ Feinschliff nach dem Build)** — **Fußball** draußen ohne dicken schwarzen Ring (Vorlage jetzt mit echtem Alphakanal freigestellt), Spiel-Blase zeigt den Fußball. **Fallschirm** mit Andis Galaxie-Schirm (`assets/fx/fallschirm.png` → `FX_ART`), Leinen von den Schirm-Spitzen zu den Händen selbst gezeichnet. **Spielzeug nicht mehr färbbar** (Farbeimer gilt nur noch für Accessoires und Gehäuse); Migration v6 entfernt alte Spielzeug-Farben, damit Display und Außenwelt dieselbe Originalgrafik zeigen. **Schwung des Handys** (`motionAcc`, devicemotion, 39-geraet-form.js): Spielzeug draußen reagiert schon auf sanftes Schwingen in alle Richtungen (träge – gegen die Bewegung, beim Abbremsen hebt es ab); das Pixelmonster robuster: ab 6 m/s² taumelt es, ab 15 m/s² verliert es den Halt (höchstens alle 2,5 s, nie während Animationen). **Gewichte** (`OT_MASS`, 0,3 Seifenblasen … 2,5 Klavier): wirken auf Schwung, Neigen, Explosionen, Kick, Aufprall und Zusammenstöße. **Laserschwert-Risse** liegen hinter dem Pixelmonster (`#czglass` z-index 26), es läuft jetzt sichtbar darüber.
- **v3.258 (🌀 Magisches Tor, Aussehen-Stufe, mehr Action)** — **Magisches Tor** statt Holztür (`65-welt-portal.js`): Im Display öffnet sich ein rundes Funken-Tor im Pixel-Stil, das Pixelmonster wird spiralförmig hineingezogen und fällt irgendwo in der App aus einem zweiten, „echt“ gezeichneten Tor (weich, glühend, Funkenregen); Heimweg rückwärts (Einsaugen draußen, Herauspurzeln im Display). Freischaltung mit dem ersten Pixel-Update (PIXEL-OS 1.0, Hinweis im Shop-Terminal, Freischalt-Fenster mit „Jetzt ausprobieren“), im Entwicklermodus sofort, wer schon draußen war behält es; eigener Knopf „Tor“ unter dem Display; überall „Magisches Tor“ statt „Tür“; Klang `portal`. **Aussehen-Stufe** (Einstellungen → Pixelmonster): Live-Form oder jede erreichte Stufe (`p.lookStage`, Migration v5), zentral in `buildMonster`/`drawPetCached` (Füße bleiben auf der Linie); bei einer Entwicklung zeigt Animation und Fenster die neue Form und fragt dann „Neue Form zeigen / bei Stufe X bleiben“. **Geräteform** (`39-geraet-form.js`): `formOf(el)` mit echtem Ei-/Konsolen-Rand aus den CSS-Radien (Fixpunkte, Ober-/Unterkante, Umriss) – Ranken, Flammen, Dampf, Wasser, Farbpunkte und Putzflecken liegen beim Ei jetzt auf dem Gehäuse statt in der leeren Ecke. **Handy-Rahmen:** runde Bildschirmecken und sichere Ränder als Wände für Pixelmonster (Wurf, Hochnehmen) und Spielzeug. **Neigung:** Draußen rutscht das Pixelmonster beim Neigen in Neigungsrichtung (nur ohne laufende Animation). **Zerstörung:** neu Laserschwert (springt hoch, lässt sich fallen, schneidet einen glühenden Riss durch Bildschirm und App, Teile kippen weg), Meteoritenschauer, Wirbelsturm; Farbsauger färbt sich in der geschluckten Farbe; Energiewelle endet in einer Doppel-Explosion mit Qualm; schnelleres Tempo; Mini-Chaos draußen öfter (alle paar Minuten) und mit den neuen Aktionen; Pixelmonster draußen etwas flotter. **Sticker:** Pixelstil standardmäßig aus – Sticker und eigene Formen (Stern, Herz …) wieder glatt wie echte Sticker; einschaltbar unter Einstellungen → Gerät & Display. **Laserschwert kreuz und quer** (3–4 Hiebe: runter, quer, schräg, hoch; quer = schräger Schnitt, senkrecht = Längsschnitt). **Risse im Displayglas:** eigene feste Ebene `#czglass` über allem – sie scrollen und beben nicht mit; beim Beben wackelt jetzt die ganze App (`czQuake`). **Update-Funktionen** unter den Bedürfnissen als eigener, einklappbarer Bereich (Tor dort statt zwischen den Bedürfnissen). **WILD-Test „Kein Stillstand“** (Einstellungen → Pixelmonster → Lebendigkeit, Knopf hervorgehoben): alle 6–15 s eine Animation, mit freiem Tor geht das Pixelmonster von selbst hinaus, Zerstörung startet nach 6 s, hört nicht auf, kaum Pausen, Zusatz-Explosionen, größere Explosionen (`CZ_WILD`).
- **v3.257 (🎨 Feinschliff nach Andis Liste)** — **Quests neu gestaltet** (`73-quests-neu.css`, eckig mit harten Pixel-Schatten): Kopf als eine Karte mit Serie/XP-Chips, Fokus · Sieg · Kalender · Ruhetag als Tastatur-Tasten, Fokus-Uhr schwarz-weiß, „Schwerer Tag“ heißt „Ruhetag“, helle Kategorie-Köpfe mit Farbbalken und Zusammenfassung („N offen · als Nächstes …“). **Klappen** (`40-klappen.js`): wenige Quests/Artikel → offen, viele (> 8 Quests bzw. > 6 Artikel) → zu, nur die erste Kategorie mit offenen Quests auf; die Wahl gilt für den laufenden Tag (Minimieren behält sie, Neustart = Standard), nicht mehr im Spielstand. **Gerät & Design:** „Gehäusemuster“ mit Bildkacheln und „Wie kräftig?“, getrennt für Ei und Konsole (`shellPrintBy`/`shellPrintStrongBy`). **Pixel-Update** im Shop als lesbares Terminal. **SELECT** spielt zufällige Alltagsszenen statt Tänzen (`S.ui.selLast`). **Zerstörung:** Wasser und Ranken liegen hinter dem Pixelmonster (`czDraw(…, 'under'|'over')`), Feuer bleibt davor. **Retro-PC & Hintergrund:** neue Vorrang-Stufe `cover` (`screenCovered()`) – hinter dem Retro-PC und bei verborgener App laufen keine Szenen, Töne oder Display-Bilder mehr. **Reiter Mehr:** alle Kacheln gleich hoch, jede mit eigenem Pixel-Motiv (Zahnrad, Pokal, Fragezeichen …, erzeugt von `scripts/mehr-motive.py`); Kopf „Hauptquartier“ mit Rand und Kontur wie die anderen Reiter. **Neue Quest:** „Aus Standard-Quests“/„Aus Favoriten“ sind jetzt echte Knöpfe. **Spielzeug draußen** mit Andis 30 neuen Grafiken (`assets/toys`, eingebettet über `scripts/spielzeug-bilder.js` → `65-welt-spielzeug-art.js`); umgefärbtes Spielzeug bleibt gezeichnet. **Fußball statt rotem Ball** (ID bleibt `ball`, kein Spielstand-Umbau): Name, Pixel-Bild (`fussball`-Sprite neu gezeichnet, auch beim Spielen-Bedarf), Grafik draußen aus Andis Vorlage (`assets/toys/ball.png`, 160 px), umgefärbt als gezeichneter Fußball mit Flicken in Wunschfarbe.
- **v3.256 (⚖️ Balance, Bedienung, Akku)** — **Ökonomie-Simulation** `scripts/oekonomie-sim.js` (echte App in Chromium, 4 Spielertypen × 365 Tage, Ergebnis in `docs/09-algorithmen.md` §18). Befunde behoben: Freundschafts-Geschenk wuchs quadratisch (`20 × Stufe`, nach einem Jahr > 200.000 Münzen) → höchstens 60, jede Stufe einmal (`p.bondPaid`); Minispiele unbegrenzt (bis > 80 % aller Münzen) → `GAME_COIN_DAY` = 40 (`S.gameCoins`); Sparziel-Bonus beliebig oft (1-€-Ziele) → `goalBonusOk` (≥ 20 €, nicht am Anlegetag, 1×/Tag); Tagebuch-Bonus nach Löschen erneut → `S.diaryBonusDay`; Doppeltipp beim Abhaken nahm die Quest 320 ms später wieder zurück. **Transparenz:** `questRewardPreview` – „+XP · +M“ auf jeder offenen Quest und im TalkBack-Text des Abhak-Knopfs, identisch zur echten Belohnung (Test). Hinweis statt Strafe bei ≥ 12 täglichen Quests (`questLoadHint`, 1×/Woche). **Bedienung:** Kontrast-Prüfung aller Reiter → `72-kontrast.css` (Knopf-Farben ≥ 4,5 : 1, `--muted` in Quest-Werkzeugen, Pixel-Kontur auf Abzeichen), unsichtbar größere Tippflächen für 24–40-px-Knöpfe, Farbfelder beschriftet, `prefers-reduced-motion`, Meldungen bei offenem Fenster unter dessen Kopfzeile, Zurück-Taste beendet die Zerstörung, Scroll-Sperre folgt auch dem Morgen-Overlay. **Akku:** Display-Schleife und Sprechblasen ruhen bei verborgener App. **Geprüft ohne Änderung:** 17.400 Sprite-Kombinationen (10 Wesen × 10 Stufen × 5 Stimmungen × alle Accessoires) ohne Fehler; Startzeit ≈ 1,4 s bei vierfach gedrosselter CPU. Neue Tests: `bedienung` (ohne jsdom), `rules` erweitert.
- **v3.109** — Doppelte Foto-Auflösung (640 px, JPEG 0,88)
- **v3.124** — Ohren als „Arme" (armL/armR) bei Elefant
- **v3.126** — Gliedmaßen-/Kopf-Bausteine für Alltagsszenen (armL/armR, legL/legR, turn, nod)
- **v3.127** — Pixelmon-Leben: zentraler Verhaltens-Controller
- **v3.130** — PFX_FACE_KEYS (Gesichtsteile für pose())
- **v3.137** — Disziplin aus Quests: +8 je Quest, höchstens +30 pro Tag (vorher +40)
- **v3.140** — Nachmeldungen zu Quests (Treffer, Fundstück, Wunderbohne, Schatztruhe, Boss besiegt) erscheinen nacheinander
- **v3.141** — Münz-Säckchen (coinBoost ×2), Erdbeere im Garten, Wunderbohne (8 % Fundstück-Chance im Garten)
- **v3.142** — Training zeigt neue Hantel-Reaktion (`rx-training`)
- **v3.143** — Pixelblüte (`garden`) vom alten `display`-Runner auf Pixel-FX (`pfx`) umgestellt; wächst nativ im 80×64-LCD-Raster (Samen → Stängel → Blätter → Blüte → Pollen), bunter Lichtschein, Schmetterling, Regenbogen-Schimmer. `lint.js` angepasst: `ARCHITECTURE.md`-Pflicht entfernt (Dokumentation liegt jetzt in `docs/`).
- **v3.144** — Aurora-Portal (`aurora`) vom alten `display`-Runner auf Pixel-FX (`pfx`) umgestellt; drei rotierende Lichtringe mit Farbverlauf und schimmernden Sternen nativ im 80×64-LCD-Raster, Pixelmonster schaut nach oben und staunt. Katalog-Eintrag auf `runner: 'pfx'`, `handler: 'aurora'` gestellt, alte `devAuroraStart` aus `devAnyAnimationActive()` und `devPultStop()` entfernt.
- **v3.145** — Pixel-Gewitter (`fx-gewitter`) vom alten `display`-Runner auf Pixel-FX (`pfx`) umgestellt. Ablauf ~12,6 s: dunkler Himmel (Dither), Pixelwolken, schräger Regen mit Spritzern und Pfützenringen, vier Blitze mit wachsender Nähe (fern → mittel → nah → Einschlag neben dem Monster; Blitz→Donner 0,9 / 0,55 / 0,25 / 0,08 s). Monster blinzelt, zuckt beim Donner zusammen, wird beim Einschlag angekokelt (Ruß, Funken, Rauch, Brandfleck), schüttelt den Ruß ab; danach Regenbogen. Bei „Bewegung reduzieren“ keine grellen Vollblitze; Vibration nur bei nahem Donner. Neue Töne `zap`, `thunder`, `thunder-far` (`31-audio.js`), Sound-Plan in `LIFE_META['fx-gewitter']` (Neigen: `lock`). Alter `storm`-Handler entfernt (Katalog, `devStormStart`, Gewitter-Zweig in `93-dev-arcade-chaos.js` – dort bleibt nur das UFO). Test: „Display · Gewitter“ in `tests/dev-display.test.js`; Katalog-Zähler in `pixel-fx.test.js` 35 → 36.
- **v3.145 (Doku)** — Neue verbindliche Regel: Tests (`npm test`, `npm run verify`) laufen nur nach Rückfrage beim Nutzer, nicht bei jeder Änderung (`docs/01-regeln.md` Abschnitt 0; angepasst in `00`, `03`, `07`, `99-todo`, `src/README.md`, `README.md`). Build und Lint bleiben ohne Rückfrage erlaubt.
- **v3.163** — Fix: Quest-Sprechblase des Schilds (↓) blieb nach dem Sprung zur Quest im Pixel-Reiter stehen, ohne Funktion. `qsStop()` räumt die Blase ab, `resetTransientUI()` beendet das Schild beim Reiterwechsel.
- **v3.164 (Doku)** — Quest-Schild dokumentiert: Abschnitt in `docs/10-sprechblasen.md`, Dateikarten (`docs/02`, `docs/03`, `src/README.md`), `docs/99-todo.md` aktualisiert. Keine Code-Änderung außer `APP_VERSION`.

---

## Format für neue Einträge

```markdown
## Neu in vX.Y (YYYY-MM-DD)

- Beschreibung der Änderung (kurz, auf Deutsch)
- Betroffene Dateien: `src/js/xx-name.js`
- Hinweis auf Breaking Changes oder Migrationen (`SCHEMA_V`)
```

---
- **v3.266** — Zerstörung: Stufen-Eskalation (klein → groß) und Final Sweep auf die letzten Teile, kein Zeitlimit; neue Aktionen `wut` (Super-Saiyajin-Aura), `bomber` (Flieger mit Bomben, ersetzt `meteor`), `plasma`, `freeze`, `blackhole`, `splitter`; Feuerball-Wurf statt Streichholz; `czCast` zeigt das Pixelmonster als Quelle; Kopfzeile als Ziel; nur kleine Stücke (< 80 px²) lösen sich auf; LCD schwarz bei beschädigter Konsole/Ei; Flammen nur auf vorhandenem Material. Draußen: Tor öffnet bei schlafendem Pixelmonster gar nicht erst (Meldung), Spielzeug über der App-Ebene, Meldungen einzeln und unter der Kamera, Erststart „Wer bist du?“ vor Eierwahl. Portal-Failsafe (max. 10 s). Doku: `docs/12-welt-ausflug.md`.
- **v3.267** — (1) **Zerstörung flüssiger:** Schatten der Bruchstücke ohne Weichzeichner (`czPieceShadow`), Brandflecken und Feuer als vorgezeichnete Bilder statt Farbverlauf je Partikel/Bild, kein `shadowBlur` bei `glow`, `getBoundingClientRect` über `taktRect` (einmal pro Bild) bzw. nur alle 6 Bilder für ruhende Stücke, DOM-Schreiben in `czRecApply` nur bei Änderung. (2) **Tagebuch-Sperre auch per Passwort** (`63-lock-finance-weather-misc.js`: `diaryMode()`, `diaryPwSetup/Ask/Check`, `diaryVerify`; Einstellungen → Datenschutz, `S.settings.diaryLockMode` + `diaryPw {salt, hash}`, PBKDF2-SHA-256; geht auch im Browser). (3) **Magisches Tor in jedem Reiter** (`65-welt-ausflug.js`: `walkRoomVisible()`, `walkOverlayStart(d, via)`; kein erzwungener Wechsel zum Pixelmonster-Reiter, Reiterwechsel mitten im Tor-Ablauf läuft draußen/zu Hause weiter). (4) **Hilfefenster pro Reiter sofort** (`tutor()` mit `popupLater(..., {fast: true})`, Takt 250 ms) und **Erststart: erst „Wer bist du?“ (Profil), dann Ei** (`welcome()`, `profileModal`). Tests nicht ausgeführt.
- **v3.267b (Bugfix)** — (1) **Pixelmon draußen = Pixel-Welt ruht:** neue Regel `pixelWorldPaused()` (`99-pixel-life.js`, = `S.walk`) sperrt Besuche (`maybeVisitor`), Tagesszenen-Sprüche (`petTalkTick`), Frist-Hinweise (`dueSay`), Schaum-Effekt, Reiter-Animationen (`raStart`), Lebendigkeits-Effekte (`lifeFxReady`) und die Warteschlange `lifeSoonFree`. (2) **Zerstörung:** Wieder auftauchende Teile behoben (`czRec` lehnt Bruchstücke in `#czlayer` ab; angestoßene, halb aufgelöste Stücke lösen sich weiter auf). (3) **Neue Eskalations-Logik** in `czNextAct` (kleine Angriffe zuerst, große erst gegen Ende, siehe `docs/12-welt-ausflug.md`). Tests nicht ausgeführt.
- **v3.269 (🌼/💥 Außen-Animationen nach Art getrennt)** — Wunsch von Andi: Die Animationen draußen (Magisches Tor) sind jetzt in **friedlich** und **Zerstörung** geordnet, jede Art hat in den Einstellungen einen eigenen Schalter („Friedliche Animationen draußen“, „Zerstörung draußen“). Eine zentrale Tabelle `WALK_KIND` (`65-welt-arten.js`) ordnet jede Animation einer Art zu: friedlich = Schmetterling, Kaffee, Tanz, Nickerchen, Alltagsszenen, Golf, Putzen, Zettel, Münzen, Münzwurf, Hausmeister, Quest-Zettel, Klopfen, Trampolin; Zerstörung = Chaos (alle `cz_*`), Mini-Chaos, Bazooka, Gegner-Alarm (Laser), Knabbern; Laufen, Springen und Gesten sind **basis** und immer an. Der Schalter wirkt nur auf Animationen, die von selbst starten (`walkThink`, `walkExtraStart` ohne `force`, Zufalls-Auslöser `67-zufall-takt.js`); DEV-Pult und Spielzeug-Zuwerfen laufen immer. Neuer Spielstand-Schlüssel `S.settings.walkPeace` (fehlt = an), `S.settings.chaos` bleibt. Schalter-Text „Chaos draußen“ heißt jetzt „Zerstörung draußen“. Dateien: `65-welt-arten.js` (neu), `65-welt-ausflug.js`, `65-welt-extras.js`, `67-zufall-takt.js`, `84-view-settings.js`; Test `tests/welt-arten.test.js`. **Hinweis:** v3.268 fehlt hier noch (Doku-Lücke, siehe `docs/99-todo.md`).
- **v3.270 (🧱 Bruchstücke mit echter Physik)** — Wunsch von Andi („Physik noch tiefer und besser“). Zerstörung draußen: Jedes Bruchstück rechnet jetzt als **Starrkörper mit seiner echten Form** (`65-welt-zerstoerung-physik.js`, neu eingebaut; `czWorld` ruft `czPiecePhys`/`czRestCheck`). Vorher fiel ein Stück als Kasten, blieb beim ersten Bodenkontakt in jeder Schräglage stehen und merkte nie mehr etwas. Jetzt: Schwerpunkt und Trägheit aus dem Polygon; Ecken und Auflage-Kanten stoßen auf Boden, Stehflächen, Elemente und andere liegende Stücke; Aufprall mit Drehimpuls (kippt über die Ecke), Reibung, Abprall nach **Material** (`CZ_MTL`: Kunststoff, Karte, Glas, Metall – Gewicht, Abprall, Reibung, Bruchgeschwindigkeit, Geräusch); Wände links/rechts; Ruhe erst bei stabiler Lage (mindestens zwei Auflagepunkte, Schwerpunkt dazwischen). **Auflagen-Prüfung im Liegen:** wird die Stütze weggeschnitten, verschoben oder verschwindet das Stück darunter, fällt es wieder; aus einem herausgeschnittenen Loch fällt es durch. Harte Aufschläge zerbrechen Glas und große Teile weiter; landet ein Stück auf einem Element, wackelt es. Außerdem: `CZ_DMG.dissolveArea` (80 px²) ergänzt – der Wert fehlte, der Vergleich in `czWorld` war immer falsch. Test `tests/zerstoerung-physik.test.js` (Fallversuche ohne jsdom). Noch nicht auf dem Handy geprüft.

## Wo die Versionsnummer steht

- `src/js/84-view-settings.js` — Anzeige „Pixel You · Version x.y"
- `src/js/30-state.js` — `SCHEMA_V` und `MIGRATIONS`
- `src/js/33-simulation-xp.js` — `OLD`-XP-Migration (alte Skala → neue `STAGE_XP`)

---

## Verweise

- `docs/04-spielstand.md` — Spielstand, Migrationen, Speicherorte
- `ARCHITECTURE.md` — Architektur und Dateikarte
- `docs/03-dateien-und-bau.md` — Dateien, Präfixe, Build

---

## Pflege dieser Datei

- **Im selben Commit** wie eine Code-Änderung und Versionsnummer-Erhöhung: Eintrag hier ergänzen.
- Nie „aus dem Gedächtnis" schreiben — Änderungen den Patch-Dateien (`src/js/7x-patches-*.js`) entnehmen.
- Format einhalten (siehe oben), damit der Changelog maschinenlesbar bleibt.
- **v3.146** — Aurora-Portal (`aurora`) neu gebaut (ersetzt die Drei-Ringe-Version aus v3.144): Pixel-FX im 80×64-LCD-Raster, ~11,4 s. Ablauf: Abend dunkelt per Dither ein (oben dunkler), Sterne funkeln, zwei Polarlicht-Vorhänge aus Strahlen (hinten blau/violett, vorn grün/türkis) wehen von links ein, Pixelmon schaut staunend hoch („Oooh …“, „Wie schön!“), Sternschnuppe (Blick folgt), drei Glitzerringe kreisen als Portal um das Pixelmon, Vorhänge ziehen sich zurück, Freudenhüpfer. Nacht und Vorhänge in `back` (hinter dem Pixelmon), Sternschnuppe und Ringe in `front`; Menüleiste (y < `PFX_TOP` = 9) bleibt frei. `LIFE_META.aurora` (`tilt: 'lock'`, Töne). Alter Overlay-Code aus `89-dev-aurora.js` entfernt (Datei hält nur noch `devLcdInnerRect`/`devLcdClip` für die übrigen Overlay-Effekte). Neuer Test in `tests/dev-display.test.js` (noch nicht gelaufen – Tests nur nach Rückfrage).
- **v3.147** — Sternschnuppen-Regen (`starfall`) vom alten `display`-Runner auf Pixel-FX (`pfx`) umgestellt, ~9,2 s im 80×64-LCD-Raster: Nacht dunkelt per Dither ein, Sterne funkeln, neun Sternschnuppen fallen schräg (Kopf + Schweif) und zerplatzen am Boden in Funken, zuletzt ein großer Wunschstern neben dem Pixelmon (nie direkt darauf) mit Freudenhüpfer. Pixelmon schaut hoch und folgt dem Blick, vier Sprechblasen nacheinander. `LIFE_META.starfall` (Töne, `tilt: 'lock'`). Alte Datei `90-dev-stardust.js` gelöscht; `devAnyAnimationActive()`, Test-Pult-Stopp und `starts`-Map bereinigt.
- **v3.148** — Sternschnuppen-Regen (`starfall`): Nacht-Dither entfernt, der Raum bleibt unverändert (ruhigeres Bild); Sterne sind farbig statt weiß, damit sie auf hellem Hintergrund sichtbar bleiben. Aurora behält ihren Dither.
- **v3.149** — Sternschnuppen-Regen (`starfall`): Sternschnuppen neu gezeichnet – Funkelkreuz mit weißem Kern als Kopf, langer dünner Schweif (Gold → Orange → Pink → Blau, nach hinten ausgedünnt), flacherer Fallwinkel; gut sichtbar auf hellem Raum.
- **v3.150** — Meteoriten-Chaos (`meteors`) vom alten `display`-Runner (Zweig in `94-dev-crazy-events.js`, dort entfernt) auf Pixel-FX (`pfx`) umgestellt, ~10,6 s. Bewusst anders als der ruhige Sternschnuppen-Regen: schwere dunkle Felsbrocken fallen fast senkrecht mit Feuer-/Rauchschweif, vorher blinkt eine rote Warnmarke am Boden; Einschlag mit Blitz, Stoßring, Staubwolke, Trümmern und einem Krater, der bleibt und qualmt. Neun Brocken, drei zielen aufs Pixelmon (Warnung → es weicht zur Seite aus, der Brocken schlägt dort ein, wo es stand; der letzte ist groß). Sprechblasen nacheinander, Boden wackelt (Pixelmon hüpft 1 px). `LIFE_META.meteors` (Töne, `tilt: 'lock'`). Titel jetzt 🪨 statt ☄️, damit er sich vom Sternschnuppen-Regen abhebt.
- **v3.151** — UFO-Überflug (`ufo`) vom alten `display`-Runner auf Pixel-FX (`pfx`) umgestellt, ~9,6 s: UFO mit grünem Alien in der Kuppel fliegt ein, schwebt über dem Pixelmon, Traktorstrahl (Dither-Kegel mit Funken) hebt es sanft an (es winkt, kichert), wirft ein Geschenk-Sternchen ab (Funkenregen, Freudenhüpfer) und düst mit Speedlines nach rechts davon; Schatten auf dem Boden. Fünf Sprechblasen nacheinander. `LIFE_META.ufo` (Töne, `tilt: 'lock'`). Alte Datei `93-dev-arcade-chaos.js` gelöscht (enthielt nur noch das UFO); `devAnyAnimationActive()`, Testpult-Stopp und `starts`-Map bereinigt.
- **v3.152** — Realitätsfehler (`glitch`) vom alten `display`-Runner (Zweig in `94-dev-crazy-events.js`, dort entfernt) auf Pixel-FX (`pfx`) umgestellt, ~8,6 s: Flackern → Streifen des fertigen Frames verrutschen (Snapshot + `drawImage` mit Wrap-around, Menüleiste bleibt frei) → Geisterkanten Cyan/Pink, Rausch-Pixel, Dither-Blöcke hinter dem Pixelmon, Fehlertexte „FEHLER“/„REALITY“ → Standbild mit Mini-Absturzfenster „ERROR 404 / REBOOT“ → Neustart-Balken macht das Bild von oben nach unten wieder heil, Pixelmon hüpft. Bei „Bewegung reduzieren“ keine Streifen-Verschiebung. Sound-Plan in `LIFE_META['glitch']` (Neigen: `lock`). **DEV-Testpult:** Standard-Reiter ist jetzt „Display“ statt „Reaktion“ (`95-dev-pixel-menu.js`). Tests: neuer Test „Display · Glitch“ in `tests/dev-display.test.js`; Katalog-Zähler in `pixel-fx.test.js` 36 → 40 (war seit Sternschnuppen/Meteoriten/UFO veraltet). Version 3.152 in `01-runtime.js`.
- **v3.153** — Menüleisten-Grenze korrigiert: Zeichenfläche der Pixel-FX beginnt bei y = 9 (Menüleiste Zeile 0–7 + Trennlinie Zeile 8), nicht bei 10. Zentrale Konstante `PFX_TOP = 9` (`99-dev-pixel-fx.js`); Atomic, Gewitter, Glitch, Meteoriten, UFO, Aurora, Sternschnuppen, Pixelblüte, Biss, Reaktionen, Szenen und `pfxSpot` darauf umgestellt. Vorher blieb Zeile 9 leer (Streifen unter der Leiste).
- **v3.154** — Schleim-Invasion (`slime`) vom alten `display`-Runner (Zweig in `94-dev-crazy-events.js`, dort entfernt) auf Pixel-FX (`pfx`) umgestellt, ~10,6 s: Schleimsaum und Tropfen unter der Menüleiste, sechs Schleimlinge hüpfen herein, großer Schleim auf dem Kopf, aufsteigender Schleimpegel mit Blasen, Abschütteln und Abgang. Neue Datei `99-dev-pixel-xfx-slime.js`.
- **v3.156** — Monster-Ausbruch (`monster`) vom alten `display`-Runner auf Pixel-FX (`pfx`) umgestellt, ~10,4 s: echtes Pixelmon ganzzahlig vergrößert an der Scheibe, Atemfleck, Fäuste in Körperfarbe klopfen, „BUH!“ mit Blitz und Rissen, Scheibe heilt. Neue Datei `99-dev-pixel-xfx-monster.js`. Fix: Abschnitt „Hintergrund“ im Aussehen-Fenster startet aufgeklappt (mehr als 8 Hintergründe seit v3.155).
- **v3.156 (Doku/Bau)** — Testregel geändert: Nach **jeder** Änderung beim Nutzer nachfragen und die **betroffenen** Tests nennen (neue Zuordnungstabelle Bereich → Testdatei in `docs/01-regeln.md`, Abschnitt 0); volle Suite nur alle paar Änderungen und immer vor dem Hochladen auf `main`. Versionsnummer steht in `APP_VERSION` (`01-runtime.js`); der APK-Workflow liest sie jetzt von dort (vorher suchte er einen festen Text im HTML und brach ab). Build-Reparatur: versehentlicher Ordner `js/` und alte Overlay-Dateien 88/89/90/92/93/96 entfernt, Hintergrund-Abschnitt im Aussehen-Fenster startet offen, Testzähler Pixel-FX auf 43.
- **v3.157** — Fernsehabend (`fx-tv`) aus v3.153 übernommen und auf eine **Senderliste** erweitert (`src/media/tv/*.mp4`, alle in die index.html eingebettet, Wechsel bei jedem Einschalten, Sätze je Video in `PFX_TV_SHOWS`, Schlusssatz je Lauf über `st.line`). Bluescreen-Streich (`bsod`) als Display-Effekt im DEV-Pult (Start ohne Pult-Schließen, Stopp über `bsodEnd`). Tests: Zähler 44/19, versehentlich auskommentierte Prüfungen in `dev-content` aktiviert.
- **v3.157 (Hintergründe/Pixelblüte)** — Pixel-Art-Hintergründe heißen „… HD“ und stehen in allen Listen nach den klassischen (Zwischenzeile + HD-Abzeichen, `bgGridHtml`), gleiche Kategorie. Pixelblüte (`garden`) durch die Regenbogen-Blumen-Version aus v3.146 ersetzt. Neuer Test in `tests/items.test.js`.
- **v3.157 (Foto-Hintergründe)** — Eigene Foto-Hintergründe (bis 3) jetzt auch im Shop → Zuhause anlegen, nutzen und löschen (wie eigene Sticker); Foto-Editor kehrt zum Aufrufort zurück.
- **v3.157 (Steuerkreuz/Energie)** — ↓ ↓ springt zur Quest im Quest-Fenster statt abzuhaken. Energieüberladung (`power`) als Gehäuse-Effekt mit Toolkit `99-dev-pixel-shellfx.js` übernommen, alter Zweig in `94` entfernt; Pixel-FX-Zähler 45.
- **v3.157 (Virus-Wurm)** — Neue Display-Animation `wurm` (Pixelwelt → Gehäuse → App → Vollbild-Maul → dunkel → heil). Zähler: Display 20, Pixel-FX 46.
- **v3.169 (Virus-Wurm, vier Ebenen)** — `wurm` von 22,4 s auf 40,6 s: Pixelwelt-Blackout (LCD inkl. Menüleiste flackert, geht aus und bleibt bis zum Schluss aus, nur die Augen des Pixelmons und das zerbrochene Glas sind zu sehen; Hook `pfxTopLayer` in `34-lcd.js` und den beiden `render`-Aufsätzen in `74-patches-v3.33-v3.50.js`), Übergang mit Würfeln/Scherben, Umschauen, Sprung Konsole→App, ruhige zusammenhängende Route in der App (jedes Ziel einmal, Mindestabstand, kein Teleport), zehn Zerstörungsmethoden (anbeißen per Maske, wegschnippen, verschlucken, Säure, Schwanzpeitsche, würgen, Kaugummi, Buchstaben fressen, Virus-Glitch, Bildschirmrisse), Ebene 4: Stille, Klopfen und Durchbruch durch unser Glas, dann das bestehende Maul. „Bewegung reduzieren“ bleibt erhalten. Während des Wurms sind Scrollen und alle Eingaben gesperrt (`pfxWurmLock`: Antippen/Tasten/Wischen werden im Capture-Modus abgefangen, nur Esc und ■ Stopp bleiben frei – so kann niemand die Konsole oder Ansicht unter dem Wurm ändern), Fehler in der App-Phase brechen nicht mehr alles ab. Neuer Hook `pfxTopLayer`/`def.top` (nach der Menüleiste). Nur optisch, Spielstand unberührt.
- **v3.170 (Illuminati-Parodie)** — Neue Display-Animation `illuminati` („👁️ Die Wahrheit ist da draußen?!“, 20,6 s, `99-dev-pixel-xfx-illuminati.js`): Mauer, drittes Auge, Pyramide, Matrix-Regen, Fenster „Sie leben in einer Simulation“ mit **antippbaren** Knöpfen OK/ABBRECHEN (ohne Eingabe drückt das Pixelmon selbst ABBRECHEN), Marionetten an Fäden (ein Faden endet an deinem Daumen), Fäden kappen, Mauer bröckelt, „ZUFALL“ … „ODER?“. Nur Fantasie-Mächte, nativ im LCD-Raster, Spielstand unberührt. Neuer Hook `pfxTap`/`def.tap` (`99-dev-pixel-fx.js`, aufgerufen am Anfang von `onLcdDown` in `34-lcd.js`). Katalog (`98`) und Töne (`99-pixel-life.js`) ergänzt. Zähler: Display 21, Pixel-FX 47.
- **v3.171 (Spielzeug-Optik)** — Zehn Spielzeug-Sprites (10×10) neu gezeichnet (das Skateboard bleibt wie zuvor), Größe und Farbplätze unverändert (Physik, Tipp-Animationen und Färben funktionieren wie zuvor): Zauberwürfel (3×3 mit 2-Pixel-Steckern), Puzzle (buntes 2×2-Mosaik mit Zapfen), Flugdrache (vier Felder, Schleifenschwanz), Frisbee (Scheibe mit Innenring und Unterkante), Springfeder (gewölbte Ringe statt Kiste), Hüpfball (rund mit Gürtel, Glanz und Griff), Trommel (Fell, Rand, Schnürung, gekreuzte Stöcke), Leuchtstab (dicker Stab, Kern, Kappen, Funken), Fernrohr (Rohr mit Messingringen, Linse, Stativ) und Schneekugel (Kuppel mit Baum, Schnee und Sockel).
- **v3.158** — Display-Effekte kommen passend von selbst (`99-pixel-lifefx.js`) + Regler „Lebendigkeit“ (Ruhig/Normal/Wild) in den Einstellungen; Tagesbudget, Chaos nur bei „Wild“ 1×/Woche. Neue Felder `S.settings.lifeFx`, `S.lifeFxLog`. Test `lifefx.test.js`.
- **v3.159** — Offene Punkte aus Konzept docs/11: **B1 Archiv** (Knopf „📦 Archivieren“ im Quest-Fenster, Filter-Chip „📦 ARCHIV n“ mit „Zurückholen“, `archiveHabit()` in `44-view-quests.js`; `schedRule()` meldet archivierte Quests nie als fällig; `h.archived` = Archivierungstag, keine Migration). **B4 Serienbonus sichtbar** („🔥 7 Tage · +14 % XP“ an der Quest-Karte und im Abhak-Hinweis; zentrale Helfer `streakBonusPct/Txt` in `41-game-logic.js`, `grantHabit` rechnet damit). **A1 (Rest):** Kitzeln (4× Streicheln in 2,5 s → `pet_tickle`, `doPet`) und starkes Kippen/Anstoßen (`tilt_hard`/`tilt_wall` über `lifeTiltReact`, Reaktion wird nicht mehr sofort weggekippt). **A5 Textvarianten:** je Alltagsszene 5 Schlusssätze (`PFX_SCENE_LINES`, `pfxSceneLine`, nie zweimal derselbe). Tests nicht ausgeführt.
- **v3.160** — Sticker-Paket „Retro Pixel-Pet“ (28 Motive `sticker_047`–`074`, freigestellt, sortiert nach Kategorie/Seltenheit/Preis, NEU-Abzeichen, Beschreibung in der Detailansicht); Hühner-Apokalypse (`chickens`) aus Zweig v3.155 als Pixel-FX übernommen; Virus-Wurm: eigener Weg fürs Ei (`shxInside`), Comic-Laute, schiefe Knöpfe, Schleim, Rülpser, wachsende Risse; Fernsehabend ohne Sprechblasen übers Video (`pfxTvBusy`); `99-pixel-lifesoon.js` wieder angebunden (Warteschlange, Quest-Sprüche, Babysprache, `S.lastVisit`); Test-Regel: volle Suite vor jeder Abgabe Pflicht; ToDo Fernseh-Modus mit eigenen Videos.
- **v3.161** — Standort-Freigabe hing am Handy: neuer Weg `geoGet()` über `@capacitor/geolocation` (statt WebView-`navigator.geolocation`), feste Zeitgrenze, keine Doppel-Abfrage, Meldung je Fall; Wetter-Fenster „📍 Mein Standort“ und Berechtigungs-Fenster nutzen ihn; Manifest + `ACCESS_FINE_LOCATION`; Test `geo`. Dazu: `petVoice()` – Babysprache/Kindersatz gilt für alle Sätze inkl. Display-Effekte (Test `lifesoon`); Hinweis-Fenster am Online-Punkt und an den Münzen (`topTip`, Test `toptip`). Sticker: Fach blättert in beide Richtungen (halten = aufnehmen, wischen = blättern), „Meme · Aktuell“ → „Meme“ (Test `stickers`). Deko: Aufstellen/Wegnehmen verteilt die anderen nicht mehr neu, freier Platz für neue Deko, Auswahl gewinnt beim Greifen (Test `look`).
- **v3.162** — Zwei neue Wesen (Linien): **Mondfuchs** (`fuchs`, Element Mond: Mondsichel ab Stufe 5, 1/2/3/5 Schwänze, nachts leuchtend, Mondscheibe in Stufe 10) und **Mega-Roboter** (`robo`, Element Technik: Helden-Helm mit V-Kamm und LED-Visier, V-Oberkörper mit Blitz-Emblem, Schulterpanzer, Umhang ab 8, Flügel in Stufe 10). Neue Datei `src/js/78-wesen-fuchs-robo.js` (LINES, EMBLEM, SPECIES, SAY_LINE, 4 Alltagsszenen, STORY_LINES mit je 10 Kapiteln). Test `pixel-fx.test.js`: Linien-Anzahl nicht mehr fest (8) eingetragen. Doku: Checkliste „Neues Wesen anlegen“ in `docs/03-dateien-und-bau.md`.
- **v3.165** — Spielzeug im Zimmer antippen = kleine, passende Mini-Animation (`79-toy-tap.js`, Tabelle `TOYTAP` mit Dauer, Tönen, `pose` und `fx` je Spielzeug; alle 30 Spielzeuge). `toyTapHit` ruft `toyTapPlay`, `drawToys` wendet `toyTapPose`/`toyTapFx` an (nur Zeichnung, Physik unverändert; bei „Bewegung reduzieren“ keine Verschiebung). Neue Töne in `sfx()`: `blub`, `squeak`, `wee`, `drum`. Fixes gegenüber dem Entwurf: fehlende Farbe `P` (Plüsch-Geist, Kuscheldecke), Jo-Jo sinkt nicht mehr unter den Boden. FAQ-Eintrag ergänzt. Test `toy-tap.test.js`.
- **v3.166** — Rucksack: nach „Benutzen/Füttern/Spielen“ bleibt man im Rucksack (statt das Fenster zu schließen). Neue Helfer `modalBackSet(fn)`, `modalAfterUse()`, `modalBackActive()` in `40-ui-helpers.js` (Merkung hängt am offenen `#mod`-Element, erledigt sich beim Schließen selbst); `feed`, `useToy`, `medicine`, `useSpecial` rufen `modalAfterUse()` statt `closeModal()`; Teil-Fenster zeigt „‹ Zurück“. Futter-, Medizin- und Spielen-Fenster bleiben bewusst wie bisher (man will die Reaktion sehen). Test `bag-back.test.js`.
- **v3.167** — Start-Fenster koordiniert: neue Warteschlange `popupLater(id, fn, prio)` / `popupTick()` (Takt 700 ms) / `popupBusy()` / `obSet(step)` in `40-ui-helpers.js`; `closeModal` merkt `_modClosedAt` (Pause 900 ms). Umgestellt: Tipp-Fenster `tutor()` (Prio 3), `permAutoAsk` (2), `profileAsk` (4, Start + nach der Einführung), `weekAuto` (6), `comebackModal` (1), `userBdayCheck` (1). Start-Einführung mit Schritt `S.ui.obStep` (`quests` → `foes` → weg in `finishOnboarding`; kein Schema-Eintrag nötig, fehlt = erledigt): Fenster mit X weggemacht → kommt wieder. `showEvolution` wartet auf offene Fenster. Test `popup-flow.test.js`.
