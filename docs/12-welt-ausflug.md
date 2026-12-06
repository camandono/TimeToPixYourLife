# Welt-Ausflug „Magischer Port“ (v3.172 Prototyp · v3.177 „Leben draußen“ · v3.178 Szenen, Fenster, Enterhaken · v3.179 Golf, DEV-Reiter)

Ausflug-Variante ohne Reise: Das Pixelmon öffnet ein Magischer Port im Zimmer, geht hinaus und bewegt sich als kleine Figur **frei in der App** (alle Reiter, auch auf offenen Fenstern), bis die Tür geschlossen wird – spätestens nach **10 Minuten**. Es beschäftigt sich selbst, nutzt sinnvolle Stehpunkte und **stört die Bedienung nie** (Quests abhaken, scrollen, tippen geht ganz normal).

Code: `src/js/65-welt-ausflug.js` · Stil: `src/css/65-welt-ausflug.css` · Einhängepunkte siehe unten.

## So bedient man es
1. **Erleben → AUSFLUG** öffnen. Oben steht die Karte **🌀 MAGISCHER PORT** (kostet nichts, zählt nicht als Reise, keine Energie).
2. Im Zimmer erscheint rechts die Tür (materialisiert, schwingt auf). Das Pixelmon geht hin, winkt und verschwindet hinein.
3. Draußen streift eine **halb so große** Figur umher. Sie ist **nicht antippbar** (Tipps gehen an die App darunter); kommt der Finger nah, hüpft sie zur Seite. **Ausnahme (v3.239):** ca. 0,4 s ruhig draufhalten = **hochnehmen**, siehe „Hochnehmen & Werfen“.
4. **Schließen-Knopf** im Zimmer (Tür-Symbol unter der Menüleiste, rechts; darunter ein Balken mit der Restzeit, blinkt in der letzten Minute). Alternativ Ausflug-Fenster → „Tür jetzt schließen“ oder Ablauf der 10 Minuten.
5. Das Pixelmon springt zur Tür zurück, kommt ins Zimmer, die Tür schließt sich und löst sich auf. Belohnung: **Laune +10**, bei ≥ 2 Min. **Freundschaft +1**, `S.stats.walks` +1, Ereignis `walk`.

## Magischer Port (v3.258, ersetzt die Holztür)
- Datei `65-welt-portal.js`. Zimmer: `walkPortalDraw(ctx, open, t)` zeichnet das Tor im Pixel-Stil (Mitte `PORTAL_POS`, Tipp-Bereich bleibt `WALK_DOOR`), `walkRoomPetAt` zieht das Pixelmonster als Spirale hinein bzw. lässt es herauspurzeln.
- Draußen: `walkPortalArrive` öffnet ein echtes Tor über einer freien Fläche (Zustand `portal`), das Pixelmonster fällt heraus und wächst dabei kurz (`walkPortalPopScale`). Heimweg: `walkPortalLeave` öffnet das Tor neben ihm (Zustand `suck`, `walkPortalSuckDraw`), danach Phase `enter` im Zimmer.
- Freischaltung `portalUnlocked()` (Pixel OS 1.0, Entwicklermodus, oder schon einmal draußen gewesen), `portalOn()` beachtet zusätzlich den Schalter „Magischer Port“. Start: Knopf „Port“ unter dem Display oder Ausflug-Fenster. Freischalt-Fenster `portalUnlockShow()` nach Update 1.0.

## Ablauf (Phasen in `_wk.phase`)
| Phase | Wo | Was |
|---|---|---|
| `door` | LCD | Tür materialisiert von unten nach oben (0,9 s), öffnet (0,8 s); Pixelmon staunt |
| `go` | LCD | geht zur Tür, winkt, schrumpft auf halbe Größe und geht hinein |
| `out` | Overlay | Figur auf der Oberfläche (siehe „Bewegung“) |
| `back` | Overlay | Figur hüpft Fläche für Fläche in Richtung Tür, springt hinein |
| `enter` | LCD | wächst wieder, geht ins Zimmer |
| `shut` | LCD | Tür schwingt zu, löst sich auf → `walkFinish('done')` |

Wird der Knopf in `door`/`go` gedrückt, geht es direkt nach `shut` (Pixelmon bleibt im Zimmer).

## Leben draußen (v3.177)

### Stehpunkte (`WALK_SPOTS`)
| Typ | Elemente | Typische Beschäftigung |
|---|---|---|
| `boden` | Panels, Banner, Quest-Karten (`.qcard`, Merkmal `quest`); seit v3.240 auch Shop-Karten (`.shopit`), Statistik-/Spielkarten (`.stcard`, `.gamecard`), Listeneinträge (`.item`), `.catsec`, `.sthead` | laufen, Kante (`edge`), Kaffee, Tänzchen, Nickerchen, Schmetterling, Quest „lesen“ (`read`) |
| `sockel` | Knöpfe, Tasten; seit v3.240 auch Chips (`.chip`), Pillen (`.pill`), große Knöpfe (`.bigbtn`) | draufstellen, umschauen, winken |
| `aussicht` | Konsole/Ei (`.device`), LCD-Rahmen, Fotos (`.photo`, v3.240) | in die Ferne schauen (`gaze`) |
| `versteck` | Tab-Leiste (`#nav`) | abtauchen und rausspitzen (`hide`, Figur wird an der Oberkante abgeschnitten) |
| `fenster` | offenes Fenster (`#mod .sheet`, rechts 64 px frei fürs X) | sitzen, Kante, ruhige Gesten; Zeichenfläche dann über dem Fenster (z-index 60) |

Flächen werden alle 0,4 s neu gemessen, die aktuelle Fläche jedes Bild → die Figur scrollt mit. Verschwindet die Fläche, **fällt** sie auf die nächste darunter; weggescrollt → **Zauber-Hüpfer**. Sprünge: Parabel bis 120 px hoch, Lücke bis 80 px.

### Tabu-Bereiche (`WALK_TABU`)
Eingabefelder, Auswahllisten, Abhak-Knöpfe (`.qchk`, `.chk`), Zähler (`.counter`), Fenster-X (`#mx`), das gerade fokussierte Feld (großzügig) und eine offene Tastatur (unterer Bereich). Die Figur **steht, landet und läuft nie** so, dass ihr Körper einen Tabu-Bereich verdeckt (`walkHit`, `walkSpot`, `walkPathOk`). Gerät sie doch hinein (z. B. weil sich die Ansicht ändert), geht sie weg.

### Beschäftigungen (`WALK_ACTS`, feste Liste)
`walk`, `hop2` (Fläche wechseln), `golf`, `zap` (Gegner-Alarm), `scene`, `look`, `wave`, `sit`, `edge` (Kante, Baumelbeine), `yawn`, `hop`, `stretch`, `scratch`, `whistle`, `butterfly`, `coffee`, `dance`, `nap`, `gaze`, `count`, `read`, `hide` – plus die Reaktionen `cheer` und `hold` (Gewicht 0, nur ausgelöst). Gewichtung nach Energie (müde → mehr Sitzen/Nickerchen) und Laune (gut → mehr Tanzen/Pfeifen), keine direkte Wiederholung. Auf einem Fenster nur ruhige Gesten. **Neue Effekte laufen draußen nur, wenn sie hier eingetragen werden.**

### Alltagsszenen draußen (v3.178)
Die echten Alltagsszenen aus dem Zimmer (Pixel-FX, `99-dev-pixel-scenes.js`) laufen auch draußen – auf einer eigenen transparenten 80×64-Fläche um die Figur (`walkSceneFrame`: `pfxPose` + `back`/`front`-Ebene der Szene, Figur bei x = 40). Erlaubt sind nur Szenen, die um die Figur herum bleiben (`WALK_SCENES`: Aufwachen, Frühstück, Zähneputzen, Kaffee, Duschen, Lesen, Fitness, Kochen). **Gute Nacht, Tanzpause, Regentag, Zocken** färben das ganze Display (gemessen: 27–31 % der Pixel außerhalb der Figur) und bleiben im Zimmer. Szenen brauchen eine breite Fläche (`boden`, ≥ 110 px), laufen stumm. **Fällt die Figur oder geht ein Fenster auf, endet die Szene sofort und die Requisiten verschwinden.**

### Fenster (v3.178)
Geht ein Fenster auf, bleibt die Figur stehen, wo sie ist (die alte Fläche zählt nicht mehr). Erreicht die hochfahrende Fensterkante ihre Füße, wird sie **oben drauf mitgenommen** – sie kann die Kante nie durchqueren (`walkModalTick`, jedes Bild). Bleibt das Fenster unterhalb stehen, hüpft sie hinunter. Reicht es fast bis oben, wartet sie unsichtbar dahinter. Fenster zu → sie fällt auf die nächste Fläche.

### Enterhaken (v3.178)
Ebenen, die zu hoch zum Springen sind (> `jumpUp` = 120 px, bis `ropeUp` = 360 px, seitlich höchstens 40 px Lücke), erklimmt die Figur mit **Seil und Haken**: unter den Ankerpunkt laufen → Haken im Bogen hochwerfen (Swoosh) → greift (Klink) → am Seil hochziehen → oben ankommen (`walkRopeGo`, `walkRope`, Zustand `rope`). Wählt sie in etwa 30 % der Fälle, wenn auch ein Sprung ginge; auf dem **Heimweg zur Tür** statt des Zauber-Hüpfers, wo es passt. Verschwindet das Ziel, fällt sie.

### Gegner-Alarm (v3.195)
Ein zufälliger **Arena-Gegner** (`FOES`, Bild über `foeThumb`) taucht an einer freien Stelle auf (`walkZapSpot`: nicht auf Tabu, mind. `WALK_CFG.zapMinDist` von der Figur, oben 70 px frei für Hinweise). Ablauf (`WALK_ZAP_T`): entdeckt (Ausruf-Blase, Spruch passend zum Gegner aus `WALK_ZAP_SAY[id]` + allgemeine `_`) → übergroße Laserkanone (`walkZapGun`) lädt auf → dicker Strahl → Sprengung (16 Brocken, Blitz, Druckwelle, Rauch, Krachwort, Seite wackelt) → Jubel. Automatisch höchstens alle 3 Min. (`zapGapMs`), nicht auf Fenstern, nicht in der Ruhezone (Quest-Reiter). Abbruch durch Fenster/Fallen/Heimweg räumt den Gegner sofort weg. Nur Optik, kein Kampf. Erfolg `zap1`.

### Golf (v3.179, Konzept E)
Kein Spiel, sondern eine Beschäftigung: Das Pixelmonster fängt **von selbst** an (`WALK_ACTS.golf`, höchstens alle 4 Min., `WALK_CFG.golfGapMs`), holt Schläger und Ball und spielt **5 Löcher** (`WALK_CFG.golfHoles`). Dabei läuft es **kreuz und quer frei über den Bildschirm** (Zustand `golf`, nicht an Flächen gebunden).
- **Lochpositionen** (`walkGolfHoles`, fest am Bildschirm, scrollen nicht mit): Löcher 1–4 je einmal in den vier Randbereichen (oben/unten × links/rechts, äußere 30 %) in **zufälliger Reihenfolge**, Loch 5 ungefähr mittig; mindestens 140 px Abstand zum vorigen, nicht auf der Tab-Leiste, nicht über Eingaben (Tabu).
- **Ablauf je Loch:** (v3.227) Riss, dann bricht ein echtes Loch in die Oberfläche (`walkHoleDraw`: dunkle Tiefe, hinten Innenwand, vorne helle Kante, keine Fahne) → Figur läuft bis auf 120–210 px heran → zielt (Schläger wackelt) → Schwung (Swoosh) → Ball fliegt im Bogen (Klock) → Plopp ins Loch, Jubel mit Herz → Loch schließt sich → nächstes. Jeder Schlag trifft (erste Version). Eine Runde dauert etwa 30–40 s.
- **Danach** springt die Figur auf die nächste freie Fläche und macht normal weiter. **Fenster** oder **Heimweg** beenden Golf sofort (Löcher und Ball verschwinden).
- Alles auf derselben Zeichenfläche ohne Berührung: Tipps auf ein Loch gehen an das Element darunter (im Test: der Knopf unter dem Loch).

### DEV-Pult: Reiter „Draußen“ (v3.179; seit v3.185 im schwebenden DEV-Fenster)
Im DEV-Testpult gibt es neben Display/Alltag/Reaktion den Reiter **🚪 Draußen** (`walkDevList`, `walkDevGo`, `devPultWalk` in `95-…`). Kacheln: Tür öffnen/schließen, jede Beschäftigung aus `WALK_ACTS` (inkl. Enterhaken, Golf, Jubel, Festhalten) und jede erlaubte Alltagsszene. Ist die Tür zu, geht sie auf und die Aktion startet, sobald die Figur draußen ist. Braucht die Aktion einen bestimmten Platz (Aussicht, Versteck, breiter Boden, Startplatz mit Seil-Ziel), zaubert sich die Figur erst dorthin; gibt es keinen, kommt ein Hinweis. ■ Stopp beendet die laufende Beschäftigung/Golf; ↻ Nochmal und 🎲 Zufall gelten für den Reiter. Die Kacheln stehen **nicht** im DEV-Katalog (`98-…`), dessen Zähler bleiben unverändert.

### Tür & Heimweg (v3.185)
- **Tür** (`walkDoorDraw`, `WALK_DOOR` 16×31 LCD-Pixel): Bogenrahmen in der Gehäusefarbe (`walkDoorCols` aus `ITEM[S.settings.shell].cols`), pulsierende Runen, Holz-Türblatt (Dielen, Scharniere, Knauf, Stern-Beschlag). Hinter der offenen Tür das **Innenleben des Geräts** (`walkDoorBoard`): Platine mit Lötpunkt-Raster, Kupfer-Leiterbahnen mit laufendem Strom-Pünktchen, Chip mit Beinchen, Kondensator, blinkende LEDs, zarter Violett/Türkis-Schimmer und funkelnde Magie-Pixel; Funken kreisen um den Rahmen.
- **Heimweg** (`walkBackThink`): erst Hüpfen zur Fläche näher an der Tür; ca. 50 % Seil und Haken, wenn ähnlich nah (`ropeChanceHome`); keine Fläche → Seil mit größerer Reichweite (`ropeUpHome` 640 px); sonst großer Bogensprung direkt in die Tür. Kein Zauber-Teleport mehr auf das Gerät (bei der Konsole früher der Normalfall).

### Reaktionen
- **Quest abgehakt** → `walkCheer()` (Aufruf in `grantHabit`, `70-…`) → Jubelhüpfer mit Herz.
- **Schnell gescrollt** (Fläche springt > 14 px pro Bild) → `hold` (festhalten, erschrocken).
- **Finger in der Nähe** (`pointerdown`, passiv, < 70 px) → Hüpfer zur Seite (`walkDodge`), nie öfter als alle 0,7 s. Liegt der Finger **auf** der Figur, wartet `walkPtrDown` stattdessen auf das Hochnehmen; weicht erst aus, wenn der Finger wischt oder kurz antippt.
- **Fenster öffnet sich** → Sprung auf die Oberkante; ist das Fenster zu hoch, wartet die Figur unsichtbar dahinter. Fenster zu → fällt bzw. zaubert sich zurück.

### Geräusche
Leise und gedrosselt (`walkSnd`, höchstens alle 1,5 s). **Stumm in der Ruhezone** (`walkQuiet`): Quest-Reiter und Fenster mit Eingabefeld.

## Hochnehmen & Werfen (v3.239, Wunsch von Andi)
Nur in Phase `out`, nicht bei versteckter Figur und nicht während einer Polaroid-Szene (`walkGrabOk`).

| Schritt | Verhalten |
|---|---|
| Drücken | `pointerdown` auf der Figur (`walkGrabHit`: Körper + `grabPad` 14 px) startet einen Timer (`grabMs` 380). Nach 160 ms geht die Figur in die Knie (Rückmeldung). |
| Abbruch | Wischt der Finger mehr als `grabSlop` (9 px) oder wird er vorher gehoben: kein Hochnehmen, Figur weicht aus wie früher. |
| Hochnehmen | `walkGrabGo`: laufende Aktion/Sprung/Seil/Golf/Fallschirm wird beendet, Zustand `held`, Vibration, Quieken, `S.stats.grabs` +1. Die Figur folgt dem Finger (hängt knapp darunter), zappelt und kippt in Zugrichtung. Die Seite scrollt nicht mit (`touchmove`, nicht passiv). |
| Absetzen | Loslassen unter `throwMin` (260 px/s): fällt bzw. stellt sich auf eine Fläche ≤ 28 px daneben. |
| Werfen | Loslassen mit Wisch (Mittel der letzten 120 ms, höchstens `throwMax` 1500 px/s): Zustand `fling`, `S.stats.throws` +1. |

Nach dem Loslassen wird der Klick 450 ms lang geschluckt (`w.noClickUntil`), damit darunterliegende Knöpfe nicht auslösen. Textmarkieren und Kontextmenü sind währenddessen aus (`body.walkgrab` in `65-welt-ausflug.css`). Alle Listener hängen am Overlay (`walkOverlayStart`) und werden in `walkOverlayStop` wieder entfernt.

## Flug-Physik & Hindernisse (v3.239/v3.240)
- **Flug** (`fling`): Schwerkraft 1100 px/s², Luftreibung, Abprall an den Seitenwänden (×.55) und an der Oberkante (unter der Menüleiste).
- **Landen:** nur auf Flächen von oben (`vy > 0`). Bei `vy` > `bounceMin` (380) federt es bis zu zweimal nach (`bounceK` .34). Sonst steht es; war der Aufprall hart (> 650 px/s oder nach Nachfedern), bleibt es kurz benommen.
- **Rutschen** (`o.slide`): Restschwung ≥ `slideMin` (40) lässt die Figur nach der Landung weiterrutschen (Bremsung `slideDecay`). Ist sie am Rand schneller als `slideFall` (130), fällt sie über die Kante (zurück in `fling`), sonst bleibt sie am Rand stehen. Jeder andere Zustand beendet das Rutschen.
- **Hindernisse** (`walkBump`): Tabu-Rechtecke (Eingaben, Zähler, Abhak-Knöpfe, Fenster-X, Tastatur) sind im Flug fest: seitlich Abprall, von oben Abgleiten, von unten Wegstoßen. Klemmt die Figur > 90 Bilder, zaubert sie sich weg (`walkPoof`).
- **Landeschatten:** beim Halten/Fliegen zeigt ein Schatten auf der Fläche darunter, wo die Figur landen würde.
- `fall` (Fläche verschwindet) und `chute` (Fallschirm) bleiben unverändert; `held`/`fling` werden von `walkModalTick` und `walkScan` in Ruhe gelassen.

## Knabbern, Krümel & Materialien (v3.241)

**Materialien** (`WALK_MATS`, Wert `q.mat` an jeder Stehfläche, gemessen in `walkScan` über `walkMatOf`):

| Material | Wo | Wirkung |
|---|---|---|
| `gummi` | Knöpfe, Chips, Pillen, Kacheln, Schalter-Zeilen | Rückprall nach Wurf/Fall (`WALK_MAT_CFG.gummiK`), „boing“, Element gibt kurz nach (`walkBoing`, CSS `.walkboing`) |
| `eis` | Fortschrittsbalken | rutscht länger (`iceDecay`), rutscht beim Bremsen nach dem Gehen noch ein Stück, kann über die Kante fallen |
| `weich` | Karten, Panels, Toasts | schluckt den Aufprall (kein Nachfedern), Element drückt sich kurz ein (`.walkdent`) |
| `hart` | alles andere | wie bisher (`WALK_CFG.bounceK`) |

`walkLandFx(o, q, vy)` wird bei Landung nach Wurf, Fall und Sprung aufgerufen und gibt den Rückprallfaktor zurück.

**Knabbern** (`65-welt-knabbern.js`, `WALK_EXTRA.nibble`): an Knöpfen/Karten (`WALK_NIB_SEL`) drei Bisse an einer Ecke. Der Biss ist eine CSS-Maske (`mask-image`, überlappende Kreise) **nur auf dem Element** – Zustand in `el._wb`, nicht im Spielstand; die Maske schluckt keine Berührung. Nicht an Eingaben/Abhak-Knöpfen (Tabu), nicht an Fenstern, höchstens `maxBitten` Elemente gleichzeitig. Wächst nach 24–36 s zu (kleiner Funkel), spätestens beim Heimkehren (`walkFinish` → `walkBitesHealAll`).
**Krümel** (`o.cr`): Schwerkraft, ≤ 2 Aufpralle, liegen auf Flächen (scrollen mit), rollen über die Kante, ≤ 40 Stück, 9–12 s Lebensdauer. Takt: `walkCrumbTick` in `walkFrame`, Zeichnung `walkCrumbDraw` am Ende von `walkDraw`.
**Trampolin** (`WALK_EXTRA.trampolin`): hüpft auf Gummi-Knöpfen 4–5× immer höher; in der Luft drückt es den Knopf nicht (`walkPressOk`).
Zähler `S.stats.nibbles`/`tramps` nur für Erfolge. **Noch nicht auf einem echten Handy getestet** (Kantenfall: Masken mit sehr runden Knöpfen).

## DEV-Animationen ruhen
Solange `S.walk` gesetzt ist: `pfxCanRun()` = false, `lifeBusy()` = true (keine Zimmer-Reaktionen/-Szenen), `pfxStart` und `devCrazyStart` melden das per Toast, `checkBsod` wartet. Pflege-Aktionen sind gesperrt (`needAlive`: „Tür schließen, dann kommt es heim“). Bedürfnisse laufen normal weiter (10 Min. sind kurz).

## Abbruch & Neustart
- Schlafen/Licht aus, Fokus, Pause, Reise, Tod → Spaziergang endet sofort ohne Belohnung (`walkFinish('abort')`).
- App-Neustart bei offener Tür: Figur startet direkt draußen (`walkResume`, Boot-Hook); ist die Zeit um, wird still geschlossen.
- Anderer Reiter: Die Figur läuft auf allen Reitern. Zurückrufen geht nur im Pixel-Reiter (dort sitzt der Knopf) – sonst schließt die Tür nach 10 Min. von selbst; `back` ohne sichtbares Zimmer = sofort heim.

## Einhängepunkte (alle klein, keine Wrapper)
`70` `grantHabit` → `walkCheer()` (v3.177) · `01` Version · `30` `walk: null` in `defaultState` (kein Schema-Sprung nötig) · `34` `render()` + `onLcdDown()` · `35` `needAlive` · `46` Ausflug-Fenster + Erleben-Kachel + `checkBsod` · `94` `devCrazyStart` · `99-dev-pixel-fx` `pfxCanRun`/`pfxStart` · `99-pixel-life` `lifeBusy`.

## Einstellschrauben
`WALK_CFG` (Dauer, Tempo, Sprunghöhe/-weite, Warnzeit; Hochnehmen: `grabMs`, `grabSlop`, `grabPad`, `throwMin`, `throwMax`; Physik: `bounceMin`, `bounceK`, `slideMin`, `slideDecay`, `slideFall`), `WALK_DOOR`, `WALK_BTN`, `WALK_SEL`, Gewichte in `walkThink`.

## Bekannte Grenzen des Prototyps
- **Hochnehmen/Werfen/Physik (v3.239/v3.240) noch nicht auf einem echten Handy getestet** – Haltedauer (380 ms), Wurftempo, Federn und Rutschen bitte mit dem Finger prüfen; die Werte stehen in `WALK_CFG`. Hindernisse gelten nur im Flug; beim Laufen bleibt `walkHit`.
- Nicht auf einem echten Gerät getestet: Tempo, Größe (`k` = halbe LCD-Skala, 2–4) und Sprungweiten bitte mit dem Auge prüfen.
- Einfaches Wegfinden (gierig in Richtung Tür, sonst Zauber-Hüpfer); keine Wände, keine Leitern.
- Figur ist nicht gespiegelt (wie im Zimmer, Blickrichtung über `turn`). Eigene Ausflug-Sounds folgen mit dem Soundkatalog (Konzept B).
- ✅ v3.187: Hilfe/FAQ, Hinweis beim ersten Mal, Einstellung „Magischer Port“ zum Ausblenden, Erfolge (Durch die Tür, Weltenbummler, Einlochen!, Kletterass). Offen: Test auf dem echten Handy.
- Tests: `tests/walk.test.js` (ohne jsdom: feste Aktionsliste, Tabu-Logik, nichts abfangen außer beim Halten, Jubel-Hook, Hochnehmen/Wurfgeschwindigkeit, Hindernis-Physik, neue Stehpunkte). v3.177 zusätzlich im Handy-Format (393×852, Touch) in Chrome geprüft: Laufen, Verstecken, Fenster, Quest-Reiter, Abhaken, Ausweichen, Scrollen, Heimkehr.
- Nächster Schritt: Golf als Beschäftigung (Konzept E, `docs/13-…`).
- Ideen: Münzen/Souvenirs finden, Besucher treffen, Wetter draußen, Golf (geplant, E).

## Reiter-Animationen (v3.204, `67-reiter-anim.js`)
Je Reiter eine seltene Pixelmon-Animation über der App – gleiche Grundsätze wie draußen (eigene Leinwand `#racv` mit `pointer-events:none`, nichts abfangen, nur Optik).

| Reiter | Animation | Auslöser |
|---|---|---|
| Pixel | Gehäuse putzen (Pixel-FX `putzen`), danach Glanz auf dem Gehäuse (30 Min., verblasst) | zufällig, höchstens 1×/Tag |
| Arena | Bazooka → echter Gegner der Seite wird gesprengt, kommt benommen zurück | zufällig, je Reiter ≥ 2 h Abstand |
| Quests | Fähnchen hissen (stumm) | letzte Quest des Tages geschafft (`raAllDone`) |
| Quests | Zettel-Assistent bietet Hilfe an → „Ich bin schon sein Partner!“ → Flip-Flop (stumm) | zufällig |
| Shop | Schaufensterbummel; zu teuer → leere Taschen + Motte | zufällig |
| Mehr | Hausmeister mit Staubwedel, Pokal polieren | zufällig |

**Neue Reiter-Animation:** Eintrag in `RA_DEFS` (`tab`, `dur`, `name`, `ico`, `start(st)` sucht das Ziel und gibt `false` zurück, wenn keins sichtbar ist, `draw(c, st, t)`, optional `end(st)` zum Zurücksetzen). Helfer: `raPet` (Figur), `raR` (Pixel-Blöcke), `raPuff`, `raBoom`, `raSnd` (stumm im Quest-Reiter). Leinwand, Abbruch, Auslöser und DEV-Knopf kommen automatisch.


## Außen-Animationen (v3.224, `65-welt-extras.js`)

Besondere Aktionen, während das Pixelmonster **draußen** ist (Begriffe: `docs/16-register.md` §6):

| ID | Was passiert | Abstand |
|---|---|---|
| `putzen` | seilt sich seitlich am Gerät ab, schrubbt das Gehäuse mit einem gelb-grünen Schwamm, Schmutzflecken verschwinden, danach glänzt das Gehäuse (`raShine`) | 6 Min |
| `bazooka` | ein Boss (alle Arten aus `FOES` + eigene) taucht irgendwo auf → Bazooka, Rakete, KAWUMM (`raBoom`) | 4 Min |
| `zettel` | Zettel-Assistent fliegt irgendwo ein, will helfen → „Ich bin schon sein Partner!“ → Flip-Flop | 6 Min |
| `muenzen` | wirft Münzen hoch – mal 2–5, mal 14–26 als Regen, springen zweimal auf | 2 Min |
| `muenzwurf` | wirft eine Münze nach vorne gegen die Scheibe: PLING, kleiner Sprung im Glas, Münze rutscht runter | 4 Min |
| `hausmeister` | Staubwolke → Hausmeister-Outfit (`k_hausmeister`, nur für die Animation) → kehrt mit dem Besen oder schraubt an einem Knopf (`.walkfix`); Ende und Abbruch mit Staubwolke | 5 Min |
| `questpin` | klebt einen Zettel mit der nächsten offenen Quest (`qsOpenList`) von innen an die Scheibe und tippt drauf | 5 Min |
| `klopfen` | kommt nah an die Scheibe (`ps.sc`), klopft dreimal „tok“ | 40 s |

- **Neue Außen-Animation:** Eintrag in `WALK_EXTRA` mit `w`, `dur`, `gap`, `start`, `pose`, `draw` (optional `under`) + Name in `WALK_DEV_NAMES`. Auswahl, DEV-Pult und Abbruch laufen automatisch.
- **Fixpunkte:** `walkAnc(o, p, x, y, ps)` liefert Kopf, Augen, Nase, Mund, Hände (links/rechts, vorne/hinten) und Füße in Bildschirm-Pixeln – damit sitzen Werkzeuge immer an der Hand.
- **Drinnen** bleiben die Reiter-Animationen (`67-reiter-anim.js`); die Bazooka in der Arena lässt ohne sichtbaren Gegner einen zufälligen Boss erscheinen.

### Tür & Zurückrufen (v3.227)
- **Hinaus:** Pixelmonster läuft zur Tür, schrumpft auf Türbreite (`walkDoorFit`) und steigt **in** die Öffnung – dort wird es vom Rahmen eingefasst (Clip auf die Türöffnung, `w.inDoor`), dann Funkeln. **Herein:** taucht klein in der Öffnung auf, wächst und hüpft heraus.
- **Zurückrufen (bis v3.361, ersetzt durch das Schild unten):** Sanduhr an der Wand links neben der Tür (`WALK_BTN`, Sand oben = Restzeit, unter 1 Min. rot/blinkend) **oder** die Tür selbst antippen (`walkLcdTap`). Die ersten drei Male zeigt ein kleiner Pfeil auf die Sanduhr (`S.ui.walkTap`).
- **v3.362 (Sammelauftrag I1/I2):**
  - **Schild statt Sanduhr:** `walkBtnDraw` zeichnet mitten im Display ein Defender-Schild (`WALK_BTN` 15×16 LCD-Pixel, v3.364: die ganze Füllung hat die Farbe der Phase), nur solange das Pixelmon draußen ist (Phase `out`). Es ist erst farblos und füllt sich mit der Zeit von unten. Die ganze Füllung hat die Farbe der aktuellen Phase: erst alles rot, dann alles gelb, zuletzt alles grün (v3.364, Andi). Voll = Häkchen, Zeit um, der Port schließt sich. Unter 1 Min. blinkt der Rand.
  - **Antippen (Schild oder Port):** doppelt tippen (`WALK_DBL` = 340 ms) holt sofort zurück, einmal tippen öffnet „Zurückholen?“ (`walkRecallTap`, `walkRecallAsk`).
  - **Eintritt in den Port:** Das Pixelmon wird jetzt NACH dem Port gezeichnet (steht davor) und verschwindet in der zweiten Hälfte des Sogs innerhalb der Port-Öffnung (Clip). Vorher lief es erst dahinter und sprang beim Einsaugen nach vorn.
  - **PXY-Wechsel (v3.364):** Ein- und Ausschalten des PXY-Modus geht nur, wenn das Pixelmon im Gerät ist. Ist es draußen, holt der Port es zuerst zurück (`pxyNeedHome` → `walkClose('pxy')`), dann läuft die Animation. Solange gewechselt wird, startet kein Ausflug (`pxySwitching`).
  - **Freunde (v3.363/365):** Eingeladene Gäste gehen beim Ausflug nach Hause (`guestsLeave('port')`).
  - Die Zeit draußen hängt an der Ausdauer (`stamWalkMs`, bis 70 Minuten).


## Großes Außenwelt-Update (v3.242)

### Zerstörung „Pixel-Chaos“ (modular seit v3.274: `src/js/65-welt-zerstoerung*.js`, Aufteilung siehe `docs/02-architektur.md`)
| Was | Wie |
|---|---|
| Auslöser | Tür offen, Figur steht frei draußen, kein Fenster, keine Berührung/Scrollen seit `CZ_CFG.idleMs` (45 s); Einstellung `S.settings.chaos` (Standard an); nicht bei „Bewegung reduzieren“ |
| Ablauf | Zustand `o.st = 'chaos'`, Figur hüpft frei (`czHop`) zu Zielen; Aktion aus `CZ_DO` **in Stufen**: erst kleine Angriffe (messer, schraube, bombe, kritzel, magie, ranke), ab ~30 % Fortschritt mittlere (energie, feuer, wasser, blitz, laser, bomber, wirbel, farbe), ab ~70 % große (plasma, freeze, blackhole, bomber, wirbel, energie, laser, splitter); bei < 5 Zielen „Final Sweep“ mit gezieltem Angriff auf die letzten Teile (`C.nextTarget`, `czPickTarget`). **Kein Zeitlimit** – läuft, bis der Bildschirm leer ist | **v3.267:** neue Stufen-Logik in `czNextAct`: die ersten 5 Angriffe immer klein, große (plasma, freeze, blackhole, bomber, splitter) erst ab dem 11. Angriff und ≥ 70 % Fortschritt (Fortschritt = max(Zerstörungsgrad, (Angriffe − 5)/24)), Finale erst ab Angriff 7; Bruchstücke (`#czlayer`) bekommen nie eine `czRec`-Akte (sonst sprangen sie an die Ursprungsstelle zurück).
| Aktionen | `messer`, `schraube`, `bombe`, `energie`, `feuer` (Feuerball-Wurf), `wasser`, `farbe`, `ranke`, `blitz`, `magie`, `kritzel`, `laser`, `wirbel`, **`bomber`** (Flieger, Pixelmonster springt auf und wirft Bomben), **`wut`** (Super-Saiyajin: zackige Aura → Energiekuppel), `plasma`, `freeze`, `blackhole`, `splitter` (`meteor` entfällt) |
| Pixelmonster als Quelle | `czCast(c, o, x, y, tx, ty, col, t)` zeichnet Orb an der Hand + Zackenstrahl zum Ziel (plasma, freeze, blackhole, splitter); Extra-Booms im WILD-Modus fliegen als Funkenstrahl vom Pixelmonster los |
| Ziele | `CZ_SEL` enthält jetzt die Kopfzeile (`#topbar .coins/.logo/.onlinebtn/.mutebtn`); `czPickTarget` bevorzugt Blätter (Knöpfe) vor Containern, dann z-index, dann DOM-Tiefe |
| Auflösen | nur Stücke unter `CZ_DMG.dissolveArea` (80 px², absolute Größe) verschwinden (Staub); große bleiben liegen |
| LCD | wird `.device` (Konsole/Ei) geschnitten, beschädigt oder angezündet, bekommt es `czdark` (LCD schwarz); `czCleanup` entfernt es wieder |
| Feuer | Flammen nur dort, wo noch Material ist (`czPointIn` auf `r.poly`) |
| Farben | `czColorOf`/`czColorKind`: Hintergrund-, Rahmen-, Schriftfarbe → rot/orange Feuer, gelb Blitz, grün Ranken, blau Wasser, lila/pink Magie, grau neutral |
| Aufräumen | Sperr-Schicht `#czblock` (z 45); erster Tipp → `czRestore`: alles gleitet in 1,3 s zurück (Rückspul-Streifen), dann `czCleanup` setzt die gemerkten Stile zurück |
| Sicherheit | nur `transform`/`filter`/`clip-path` inline, Original gemerkt (`czRec`), nie verschachtelt; Teile = Kopien mit eingefrorenen Stilen in `#czlayer`; Fenster geht auf / Heimweg / Reiter neu gebaut → sofort heil |
| Limits | `CZ_CFG.maxEls` 50, `fireMax` 8, `partMax` 800 · WILD: 120 / 20 / 2000, Pausen 80–250 ms · `CZ_DMG.pieceMax` 200, `minArea` 60 |
| Klein | `WALK_EXTRA.chaosmini` (Gewicht 3, alle 3 Min.): eine Aktion, heilt sich selbst; Scrollen/Tippen heilt sofort; keine Sperr-Schicht |
| DEV | Reiter „Draußen“: ZERSTÖRUNG, Mini-Chaos, `cz_<aktion>` einzeln |

### Flüssig beim Scrollen
- Figur: `walkCvAnchor`/`walkDocAnchor` – steht sie auf mitscrollendem Inhalt, hängt `#walkcv` im Dokument (absolute, an der Scroll-Lage) und scrollt im selben Bild wie der Inhalt. In der Luft, beim Golf/Chaos, auf Fenstern und festen Teilen bleibt sie fest.
- Spielzeug: je Spielzeug eine Leinwand `.otoy` (gleiche Regel), Landung mit frisch gemessener Fläche, bleibt liegen, wenn die Fläche weggescrollt wird.

### Ei-Rundung
`walkArcOf(el, r)` gibt beim Ei (`.device:not(.console)`) den Bogen zurück, `walkSY(q, x)` die echte Oberfläche. Begehbar ist der mittlere Teil (±45 % des Radius), Spielzeug liegt bis ±62 % und rollt hinunter.

### Spielzeug „echt“
Beim Zuwerfen pixelig, beim Fangen Übergang zu `otRealDraw` (weich, Licht, Glanz). Stöße von außen: `otImpulse(x, y, r, kraft)` (Bombe, Energiewelle).


## v3.243: Ruhe, Vorrang, Physik, Fenster
- **Ruhe-Modus:** `vrUserBusy()` (39-vorrang) → nur `WALK_CALM`-Gesten, Wege enden sanft, Golf hört auf. Quest abgehakt → `walkCheer` unterbricht Spaß (`o.cheerDue`).
- **Zustände** nur über `walkSet(o, st, data)`; Luft-Zustände (`WALK_AIR`) lösen von der Fläche.
- **Physik:** `walkSteps` rechnet in festen Schritten (`WALK_CFG.step` 1/120 s, max. 8 pro Bild); `g`, `accel`, `decel`, `crouch`, `turnMs` in `WALK_CFG`. Sprung = Hocke (`o.j.t0` liegt in der Zukunft) → Parabel → zweistufige Landung. Im Stand: Atmen, Gewicht verlagern, kurz umschauen (`walkPose`).
- **Fenster:** `walkModSpots` macht den Fenster-Inhalt begehbar (Flächen mit `mod: 1`, nur sichtbarer Teil unter der Kopfzeile, Eingaben bleiben Tabu). `o.sheetR` = sichtbarer Fensterbereich. Gesten je Fenster-Art: `WALK_MOD_MOOD`.
- **Takt:** `walkFrame` läuft über `taktAdd('walk', …)` (02-takt.js).

## v3.245: Gedächtnis & Stimmung
`o.hist` (letzte 6 Aktionen), `o.cur` (Neugier), `o.bore` (Langeweile) → `walkWeight(n, w, hist, cur, bore)`; Auswahl `walkPickW(opts, WALK_RND)`. Neue Quest-Karte (`data-hid` noch nicht gesehen) → `o.newQ` → hinspringen, `o.wantAct = 'read'`.

## Schwung, Neigung, Gewicht, WILD (v3.258/v3.259)
- **Schwung:** `motionAcc(min)` (39-geraet-form.js, devicemotion) – Spielzeug ab 1,2 m/s², träge gegen die Bewegung (`otStep`); Pixelmonster `walkMotion`: ab 6 m/s² Taumeln (`o.slide`), ab 15 m/s² Halt verlieren (`fling`, Sperre 2,5 s `o.motF`), nie während Animationen, Zerstörung, Fenster oder in der Hand.
- **Neigung:** `walkTilt()` lässt das stehende Pixelmonster ohne Animation in Neigungsrichtung rutschen.
- **Gewicht:** `OT_MASS` je Spielzeug (0,3–2,5) – Schwung, Neigen, `otImpulse`, Kick, Aufprall, Zusammenstoß (elastisch mit Gewicht).
- **Bildschirmrand:** `screenWalls(y, m)` – runde Handy-Ecken und sichere Ränder sind Wände (Wurf, Hochnehmen, Spielzeug). Seit v3.289 kommen Eckenradius und Kamera-Ausschnitt vom Handy selbst (`PixelUi.getScreenInfo`, neue APK nötig); ohne Plugin gilt die Schätzung (≈ 10 % der kurzen Seite).
- **WILD-Modus** (`wildOn()`, 67-zufall-takt.js): alle 6–15 s eine Animation, mit freiem Tor geht das Pixelmonster nach 8 s Ruhe im Pixel-Reiter selbst hinaus; Zerstörung `CZ_WILD` (Start nach 6 s, kein Ende, Pausen 0,12–0,38 s, Zusatz-Explosionen, Explosionen ×1,6).
- **Zerstörung:** Risse des Laserschwerts liegen auf eigener fester Ebene (`#czglass`, z-index 26: über App und Trümmern, hinter dem Pixelmonster), Beben über `czQuake` (Ansicht, Kopf, Tab-Leiste, Trümmer, Effekt-Ebene gemeinsam).

## Pixelmonster draußen (v3.266)
- **Tor bei Schlaf:** `walkStart` bricht bei `p.sleeping`/`p.lightOff` sofort mit Meldung ab (kein Tor, keine Animation).
- **Einschwingen:** `o.settle` (65-welt-ausflug.js) federt nach der Landung als reiner Zeichen-Versatz zurück (kein Eingriff in `o.x/o.y`).
- **Spielzeug-Ebene:** `#otcv` und `.otoy` liegen auf z-index 32 (über Pixelmonster 30, unter Fenstern 50).
- **Meldungen:** `toast()` zeigt nur eine Meldung gleichzeitig, mindestens 44 px vom oberen Rand (Kameraloch).
- **Erststart (seit v3.275):** feste Schrittfolge `OB_STEPS` in `40-ui-helpers.js` – Willkommen → Ei → Profil → Quests → Gegner → Erinnerungen → Erlaubnisse (nur Handy-App) → Spiel. Jeder Schritt geht beim Schließen weiter (`obNext`, `obOnClose`), auch per X; nur das Ei ist Pflicht. Der Schritt steht in `S.ui.obStep` und übersteht einen Neustart (`obResume` über `popupTick`).

## Schadensgedächtnis (v3.260, modular seit v3.274)
- **Polygon & Teile:** `65-welt-zerstoerung-geometry.js` (`czPolyRect`, `czPolySplit`, `czPolyArea`, `czPolyCss`, `czPointIn`, `czPartFrame`, `czToLocal`, `czToScreen`) + `65-welt-zerstoerung-parts.js` (`czPartOfRec`, `czPartOfEl`, `czPartOfPiece`, `czParts`, `czDamaged`, `czSlice`, `czShatter`). Die alte `65-welt-zerstoerung-schaden.js` wurde entfernt.
- Teil = Original (`czRec` mit `r.poly`, clip-path auf dem Element) oder Bruchstück (Hülle `p.cl` mit Schatten + zugeschnittene Kopie `p.inner`, `p.poly`). Die Hülle hat dieselbe Geometrie wie das Original (`x0/y0/w/h`), deshalb setzt das Zurückspulen (`x, y, rot → 0`) alles passgenau zusammen.
- `czSlice(C, T, X1, Y1, X2, Y2, hot)` teilt an einer Bildschirm-Geraden; größere Hälfte bleibt, kleinere wird Bruchstück. `czShatter` = mehrere Schnitte durch einen Punkt. Grenzen: `CZ_DMG.pieceMax` 200 Stücke, `minArea` 60 px² (ab v3.266).
- Kanten mit `e = {t, hot}` sind Schnitte → `czDepthDraw` zeichnet Materialseite (Tiefe `CZ_DMG.depth`), Grat/Glut, Rauch, Tropfen.

---

## Pixelmonster in der Rucksack-Blase (v3.264)

- **Einsteigen:** Pixelmonster hochnehmen (`walkGrabGo`), über die freie Rucksack-Blase ziehen (`walkBubbleHint` → Klasse `catch`, gelber Schein) und loslassen (`walkGrabEnd` → `walkBubbleDrop`). Trefferzone: Finger oder Körpermitte innerhalb Blasenradius + 26 px. Pointercancel steckt nichts hinein.
- **Zustand `bubble`:** steht in `WALK_AIR`, `walkUpdate` ruft früh `walkBubbleStep` auf (Blase wächst in 380 ms auf Figurgröße + 26 px, Figur gleitet in die Mitte und folgt ihr). Nicht hochnehmbar (`walkGrabOk`), keine Fenster-Logik (`walkModalTick`), kein Bodenschatten.
- **Keine Beschäftigungen:** `walkThink`/`WALK_ACTS` laufen für diesen Zustand nie. Gesichter und Gesten kommen ausschließlich aus `walkBubblePose` (rein aus der Zeit berechnet; erlaubte Felder: dy, dx, turn, armsUp, step, bub, mood).
- **Aussteigen:** 2× tippen (`walkBubbleRelease('tap')`), Ausflug-Ende/Zurückrufen (`w.phase !== 'out'`) oder verschwundene Blase → Zustand `fall`, Blase schrumpft wieder auf 46 px. 1× tippen = Herz-Reaktion (`walkBubbleTap`).
- **Blase im Takt:** `bubFrame` bewegt sie wie bisher; `bubSize()` liefert die aktuelle Größe. Das 500-ms-Intervall versteckt die Blase nicht, solange das Pixelmonster drin ist; über offenen Fenstern bekommt sie `pointer-events: none`.
- **Stromschlag:** `chargeShock` (`99-pixel-stromschlag.js`) lässt die Blase zuerst platzen (`walkBubbleRelease('shock')`), dann setzt es `o.shock` wie bisher.

## Arten: friedlich · Zerstörung (v3.269)

Alle Animationen draußen gehören zu einer **Art**. Die Zuordnung steht an **einer** Stelle: `65-welt-arten.js` (`WALK_KIND`: Art → Liste von Namen aus `WALK_ACTS`/`WALK_EXTRA`).

| Art | Inhalt | Schalter (`S.settings`) | Einstellungen |
|---|---|---|---|
| **basis** | Laufen, Springen, Gesten (`walk`, `hop2`, `look`, `wave`, `sit`, `yawn`, `hop`, `stretch`, `scratch`, `whistle`, `edge`, `gaze`, `count`, `read`, `hide`, `cheer`, `hold`), Spielzeug zuwerfen | – (immer an) | – |
| **friedlich** | `butterfly`, `coffee`, `dance`, `nap`, `scene`, `golf`, `putzen`, `zettel`, `muenzen`, `muenzwurf`, `hausmeister`, `questpin`, `klopfen`, `trampolin` | `walkPeace` (fehlt = an) | „Friedliche Animationen draußen“ |
| **zerstoerung** | `chaos`, `chaosmini`, alle `cz_*`, `bazooka`, `zap` (Gegner-Alarm mit Laser), `nibble` (Knabbern) | `chaos` (fehlt = an) | „Zerstörung draußen“ |

- **Wirkung:** Der Schalter sperrt nur, was von selbst startet: `walkThink` (Auswahl, `walkActAllowed(n)`), `walkExtraStart` ohne `force` und der Zufalls-Auslöser (`67-zufall-takt.js`). Das **DEV-Pult „Draußen“** und vom Spieler Ausgelöstes (Spielzeug zuwerfen, Hochnehmen) laufen immer. Eine gerade laufende Animation wird nicht abgebrochen – sie endet normal, danach kommt nichts Neues dieser Art.
- **Beide aus:** Das Pixelmonster läuft, springt und macht seine Gesten (basis) – sonst nichts.
- **Neue Außen-Animation:** wie bisher in `WALK_ACTS`/`WALK_EXTRA` anlegen und den Namen in die passende Liste von `WALK_KIND` eintragen. Fehlt der Eintrag, gilt sie als **basis** (immer an) – bewusst entscheiden! Namen mit Präfix `cz_` sind automatisch Zerstörung.
- **Neue Art** (z. B. „Kampf“ oder „Gruselig“): Eintrag in `WALK_KINDS` (`name`, `ico`, Schalter-Schlüssel in `S.settings`), Liste in `WALK_KIND`, Schalter in `84-view-settings.js` (Anzeige + Umschalt-Zweig `else if (k === …)`), Test in `tests/welt-arten.test.js` ergänzen. Neue Spielstand-Schalter: Standard über `!== false` (kein Schema-Sprung), wie `chaos`.
- **Offene Entscheidungen (für Andi):** `zap` (Laser gegen Arena-Gegner), `bazooka` und `nibble` (Bissspuren, heilen von selbst) liegen jetzt bei „Zerstörung“. Soll z. B. Knabbern lieber „friedlich“ sein, genügt ein Namenswechsel der Liste in `WALK_KIND`.
- Test: `tests/welt-arten.test.js` (ohne jsdom: Zuordnung, Schalter-Kombinationen, Verdrahtung).

## Physik der Bruchstücke (v3.270, `65-welt-zerstoerung-physik.js`)

- **Aufruf:** `czWorld` (`65-welt-zerstoerung.js`) ruft je bewegtem Stück `czPiecePhys(C, p, dt, ts, restingPieces)` – das Stück schreibt sein Transform selbst und räumt sich weg, wenn es unten aus dem Bild fällt. Je liegendem Stück ruft `czWorld` alle ~0,25 s `czRestCheck(...)`; liefert es `true`, wurde das Stück losgelassen (`p.rest = 0`) und fällt im selben Bild weiter.
- **Form:** `czPhShape(p)` rechnet Schwerpunkt, Trägheitsradius² und Fläche aus dem Polygon (`p.poly`, Zwischenspeicher je Polygon). Ecken in Bildschirm-Koordinaten: `czPhWorld(p)` (für liegende Stücke zwischengespeichert).
- **Kontakte:** Ecken des Stücks und die Enden fremder Stehflächen (Kanten von Elementen, `czPhEnds`) gegen Boden (`otBotY`), Stehflächen aus `p.plats` (bei zerschnittenen Elementen die echte Restform, `czPhElTop`; ein Loch = durchfallen) und liegende Stücke. Impuls mit Drehanteil, Reibung, Abprall nur ab Aufprallgeschwindigkeit 260.
- **Ruhe:** erst wenn das Stück langsam ist **und** mindestens zwei Auflagepunkte hat, zwischen denen der Schwerpunkt liegt; spätestens nach 7 s (`liveT`) wird es eingefroren.
- **Material:** `czMaterial(el)` → `CZ_MTL[...]` (`rho`, `e`, `mu`, `brk`, `snd`): Glas für `canvas/img/video/.glass`, Metall für Münzbox/Logo, Karte für Panels/Karten, sonst Kunststoff. Aufprall über `brk` zerbricht Glas (2 Schnitte) und große Teile (1 Schnitt, höchstens alle 0,9 s, Stücke-Grenze `CZ_DMG.pieceMax`).
- **Aufprall-Folgen:** Geräusch (`walkSnd(mt.snd)`), Staub, das getroffene Element wackelt (`rr.shake`), Federelemente (`mode === 'spring'`) bekommen einen Stoß.
- **Test:** `tests/zerstoerung-physik.test.js` – Rechteck, schräg mit Drall, Dreieck und Auflagen-Prüfung (Boden verschwindet → Stück fällt auf den neuen Boden).
- **Offen:** auf einem echten Handy prüfen (Gefühl, Tempo, Last bei vielen Stücken – 56 Stücke × Ecken × Teilschritte).


## Battle Controller (v3.298, komplett neu)
Ersetzt die Battle Engine (Combo-Pad, v3.275), den Controller mit zwei Sticks und Fadenkreuz (v3.290) und den Battle Pilot. Datei `65-welt-battle-pad.js`, Stil `65-welt-battle-pad.css`.
- **Öffnen:** Rucksack-Blase 1× tippen → „Battle Controller“ (`walkBagMenu`) · Spielwiese „🎮 Pad“ · DEV-Pult → Draußen. Schwebendes Pad `#btlpad`: Kopfzeile verschiebt, Regler = Deckkraft (30–100 %), „_“ klappt ein, „✕“ oder Android-Zurück schließt. Lage/Deckkraft/Auswahl in `S.settings.bc` (gab es schon; neue Felder `cat`, `sel` über Standardwerte, kein Schema-Sprung).
- **Steuerkreuz** (jede Fläche ist ein Element der App – Knopf, Karte, Panel, Gerät):
  - ▲ `btUp`: Sprung auf die nächste Fläche darüber (`btAbove`: höchstens `WALK_CFG.jumpUp` höher, waagerecht höchstens `BT.near` daneben), sonst Hüpfer auf der Stelle. **Nochmal ▲ in der Luft = Doppelsprung** (einmal pro Sprung, rechnet vom Punkt in der Luft, keine Hocke).
  - ◀ ▶ halten `btWalk`: laufen; am Rand Sprung zur nächsten Fläche in dieser Richtung (`btSide`), gibt es keine, bleibt es stehen und schaut fragend.
  - ▼ `btDown`: die Taste unter den Füßen gibt nach (`walkPress`), Sprung eine Ebene tiefer (`btBelow`); tief = Fallschirm wie gewohnt.
- **Angriffe wie im RPG:** Kategorien `BT_CATS` – KAMPF (feste Liste `BT_KAMPF`: Messer, Laser, Energie, Bombe, Blitz, Feuer, Bomber, Wut, Laser-Alarm, Bazooka), MAGIE (alle übrigen `CZ_ACTS`), AKTION (`WALK_KIND.friedlich`), ITEM (Wurf, Spielzeug). Einträge kommen aus den vorhandenen Listen – nichts doppelt gepflegt.
  - Zerstörung: `czStart(o, ts, { mini: true, only: id })` – genau eine Aktion, heilt sich danach selbst; Ziel = nächstes Element in Blickrichtung (`btPickTarget` → `_cz.nextTarget`). Nicht bei „Animationen entfernen“.
  - Laser-Alarm, Bazooka und AKTION laufen über `walkDevGo` (gleicher Weg wie das DEV-Pult).
  - Wurf: vorhandene Wurf-Physik (`fling`: Abprallen, Rutschen); Spielzeug: `walkToyPicker`.
  - **Arten-Schalter gelten** (`walkKindOn`, `65-welt-arten.js`): `S.settings.chaos === false` sperrt KAMPF/MAGIE, `walkPeace === false` sperrt AKTION (Kategorie gestrichelt, Hinweis).
- **Solange das Pad offen ist**, läuft das Pixelmonster nicht von selbst (`o.pilot`; nur eine gewählte AKTION darf anlaufen). Pad-Tasten zählen nicht als „Nutzer arbeitet“ (`39-vorrang.js`), lösen weder Ausweichen noch Hochnehmen aus (`walkPtrDown`) und sind nie Plattform oder Zerstörungs-Ziel.
- Tastatur: Pfeile + Leertaste/Enter. Ein Gamepad wird bewusst nicht mehr abgefragt (so einfach wie möglich; die PXY-Konsole hat dafür ein eigenes Eingabe-Modell).
- Test: `tests/battle-pad.test.js` (ohne jsdom), `tests/v3275.test.js` (öffnen/Zurück, jsdom).

## Spielzeug-Physik (v3.275)
- `otCollide`: nebeneinander → elastischer Stoß mit Gewicht (wie v3.258); übereinander → oben drauf liegen (Höhe `otTH`), Kante oder rund → rutscht/rollt herunter, harter Fall → Abprall und Stauchung.
- `otPetBump`: Das Pixelmonster ist ein festes Hindernis – Spielzeug prallt vom Kopf ab und kullert zur Freiseite, seitlich wird es herausgeschoben. Spielzeug liegt immer HINTER dem Pixelmonster (z-index 29 < `#walkcv` 30).

## Zerstörung v3.276: Wasser, Eis, Feuer, Ranken, Ebenen
- **Echte Oberkante** `czTopAt(C, el, x)` / `czTopSpan(C, el)` (`-parts.js`): gedreht und angeschnitten über das Polygon der Akte, sonst `czForm`/Rechteck.
- **Wasser** `czPuddleStep` + `CZ_WATER` { dry 5 s, flow, fric, drainK, slopeK, wetDry 6 s }: Pfütze `{ el, u, w, vol, vx, drain }`, fließt bergab, läuft an der Kante ab (`drain` = −1/1, Rinnsal gezeichnet).
- **Eis** `C.ice` (max `CZ_ICE.max`): Kristalle frei (`x, y`) oder an einem Element (`el, u, edge|v`); `czIceFrost` beim Einfrieren, `czIceBurst` beim Zerspringen, Tauen in den letzten `CZ_ICE.melt` s.
- **Feuer**: je Feuer `u0, L, R` (brennender Bereich wächst), `hs` (Glutnester `{u, ph, fr, amp}`), Hitze-Funktion bestimmt Flammenhöhe; unter der Schwelle Glut.
- **Ranken**: `CZ_VINE` { grow 3000, stand 5000, wilt 3000 } ms, `czVineStep` entfernt sie.
- **Ebenen**: `czLayerDone(C, el)` – Anteil beschädigter SICHTBARER äußerster Ziele im Element ≥ `CZ_LAYER.done` (0,7) → Element darf getroffen und „verschachtelt“ verändert werden (`czTargets`, `czRec`, `czPickTarget`). Ist nichts mehr übrig: `czBgMark` (Ruß/Riss auf `#view`, max `CZ_BG.max`).

## Zerstörung v3.282 / v3.287 (02.12.2026)
- **Bildschirm aus bleibt aus:** sobald ein Gerät beschädigt ist, setzt `czWorld` `C.dark`; danach bekommen jedes `.device` (auch nach Neuaufbau) und alle Splitter des Geräts `czdark`.
- **Ziele:** `CZ_SEL` enthält die Anzeigen im Pixel-Reiter (`.xpbar`, `.stagedots`, `.trait`, `.radarwrap` …); Elemente unten am Rand zählen, sobald 24 px sichtbar sind.
- **Aufräumen:** kleine liegende Teile lösen sich nach `CZ_DMG.fadeAfter` (7 s) auf, Obergrenze für Teile (75 % von `pieceMax`) und Partikel (`partsMax`). Größtenteils zerstörte Elemente tragen nichts mehr (`czSolid` in `czSurf`).
- **Ablauf:** `czPickAct` (gewichtet, keine Wiederholungs-Schleifen, passt zur Lage), `CZ_FOLLOW` (kleine Geschichten), Pausen nach Größe (`CZ_SIZE`).
- **Bomber:** rosa Pixel-Flieger mit Gesicht, Herz und Sternchen-Spur; Pixel-Bömbchen mit Funken.

## Arena: Bosse erwachen bei Zerstörung (v3.291, 03.12.2026)
- **Ziel:** `CZ_SEL` enthält `#view .ringwrap` (Arena-Ring mit den Bossen); `czSemanticLayer` stuft `.ringwrap` als Inhalt (Ebene 4) ein. Vorher wurde der Ring nie angegriffen.
- **Boss-Erkennung:** `arenaRing()` (`70-patches-v2.60-v2.83.js`) setzt `data-foe` = ID des ersten aktiven Gewohnheits-Bosses (leer bei nur Sucht-Monstern oder leerem Ring). `akOnDestructionStart` (`45-arena-kampf.js`) meldet den Start einer Zerstörung im Arena-Reiter. Der dort geschützt aufgerufene Haken `bcArenaCheckStart` war nie definiert und ist mit dem alten Battle Pilot (v3.298) endgültig weg.
- **Ablauf:** Hook auf `czNextAct` ruft `bcArenaOnDestructionAct` im Arena-Reiter auf: `bossEntry` → `petShocked` → `fight` (3–6 Konter) → `finalStrike` → `victory` → `idle`. Rein visuell (Sprechblasen, Welt-Puls), der Spielstand wird nicht verändert.

## Kopfleiste & Ebenen-Wertung (v3.292, 03.12.2026)
- **Kopfleiste ist Ziel:** `CZ_SEL` enthält `#topbar .logo` und `#topbar button` (Online-Punkt, Ton, Münzen). `czInTop(el)` erlaubt Lage oberhalb der Inhaltsgrenze und Mindestgröße 20×14 (statt 30×16). `czRec` setzt `r.inTop`; `czTick` überspringt diese Records nicht mehr beim Culling (`vpTop`).
- **Auswahl:** `czPickNear` sortiert über `czDist` – Kopfleisten-Elemente zählen mit halber Entfernung. `czPickTarget` greift sie mit 35 % Chance zuerst an, solange dort noch nichts beschädigt ist (`C.n ≥ 2`, nicht `C.mini`).
- **Ebenen-Wertung:** `czPickTarget` (mit Nähe): Entfernung + 220 (Container, dessen vordere Ebene nicht fertig ist) + 20 × (5 − Ebene). Ohne Nähe: Ebene absteigend, dann Blätter zuerst. Weiche Wertung statt harter Sperre (die Sperre hatte v3.288 wegen blockierter Inhalte entfernt).

## Tab-Leiste als Ziel (v3.293, 03.12.2026)
- `CZ_SEL` enthält `#nav` (die Leiste mit den Kassetten). Ebenen-Logik: Kassetten (`#nav button`, Ebene 5) zuerst; die Leiste ist erst dran, wenn ≥ `CZ_LAYER.done` ihrer sichtbaren Kassetten beschädigt oder weg sind (`czInner(#nav)` = `button`).
- **Boden:** `czFloorY()` (65-welt-zerstoerung-physik.js) = `otBotY()` solange die Leiste heil ist, sonst `innerHeight + 600` (`czNavGone()`: Leiste hat eine Akte und `czSolid` ist false). So lösen sich liegende Stücke und fallen aus dem Bild. Die Leiste selbst fällt im Modus `drop` bis `innerHeight + 400`.
- Leichte Aktionen (`opt.small`) und der Stehflächen-Fallback der Zerstörung (`czPlatsFor`) überspringen `#nav`.
