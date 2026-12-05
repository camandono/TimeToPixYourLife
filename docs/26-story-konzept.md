# Story-Konzept: Retro-PC bis 3D, Clean-Quests, Gameboard

> **Langfristiges Ziel des Projekts.** Diese Datei hält das komplette Konzept und die Story fest, auch alles, was noch nicht gebaut ist.
> Neue Funktionen werden daran geprüft, und bei Änderungen wird diese Datei mitgepflegt (`docs/01-regeln.md`, Abschnitt 8).
> Grundlage: Andis Gesamtprompt vom 05.12.2026 (Stand v3.313). Die ältere Datei `Story-Konzept_PixelYou.md` ist nur Hintergrund; wo sie abweicht, gilt diese Datei.
> **Motto: Liebe zum Detail.** Lieber weniger, dafür fertig, geprüft und liebevoll gemacht, als viel und halb.

---

## 0. Status der Etappen

> Nach **jeder** Etappe aktualisieren. Werte: offen / in Arbeit / fertig.

| Etappe | Inhalt | Status | Version | Bemerkung |
|---|---|---|---|---|
| K | Konzeptdatei (diese Datei), Verlinkung, Regel in `docs/01` | fertig | – | reine Doku, keine Versionsänderung |
| S1 | Story-Tabelle, Freischaltungen, Migration, Umbenennungen (Magischer Port, Consuetudo IA 13, Pixel Runner) | fertig | v3.323 | `STORY_STEPS`, `66-saga.js`, Migration v8, `tests/saga.test.js` |
| S2 | Intro Kapitel 0 (B1, B2) | fertig | v3.324 | `86-intro-vm.js`, `69-retro-pc-intro.css`, `tests/intro.test.js` |
| S3 | Updates am Retro-PC, Updater, Wiedergabe (B3) | fertig | v3.325 | `69-retro-pc-updater.js`, `69-retro-pc-updater.css`, `tests/updater.test.js` |
| S4 | Trojaner, Fehl-Update, Port (B4) | fertig | v3.326 | `66-trojaner.js`, Fehl-Szene in `69-retro-pc-updater.js`, `sagaLog` in `66-saga.js`, `tests/trojaner.test.js` |
| G1 | Spiele-Register, stabile IDs, einheitliches Ereignis, Altdaten | fertig | v3.327 | `85-spiele-register.js` leitet das Register aus `GAME_META` + `PXY_GAME_LIST` + `GAME_RETIRED` ab (7.1), `tests/spiele-register.test.js` |
| G2 | Gameboard im Statistik-Reiter | fertig | v3.328 | Bereich „Spiele“ im Statistik-Fenster, `gameBoardHtml()`, `85-gameboard.css` |
| Q1 | Clean-Quest Grundgerüst | fertig | v3.329 | `44-view-quests-clean.js`, `44-quests-clean.css`, Weiche in `renderView`, Schalter nur im DEV-Pult (System) |
| Q2 | Filter, Gruppierung, Fristen, Favoriten, Projekte, Archiv | fertig | v3.330 | Segment-Menü Alle/Offen/Erledigt + Filterfeld, Gruppierung Kategorien/Liste/Projekte mit Einklappen (gleicher Zustand wie Pixel), Fristen-Leiste, Archiv mit Zurückholen |
| Q3 | Checkliste, Wischen, Mini-Quests, Kleine Siege, Schonmodus, Schnellknöpfe | fertig | v3.331 | Checkliste an der Karte, Wischen über `bindQuestSwipe` (auch `.qc-card`), Mini-Quests und Siege als ruhige Abschnitte, Schonmodus-Karte, vier Schnellknöpfe |
| Q4 | Feinschliff, Zugänglichkeit, Schalter in den Einstellungen | fertig | v3.332 | Einstellungen → Gerät & Display „Quest-Ansicht“ (Pixel/Clean), alle Bedienelemente ≥ 44 px und beschriftet, Textkontraste getestet, Fokus bleibt nach Tastatur-Abhaken. Wechsel mit PXY folgt mit S5 (Clean gilt dann unverändert). |
| R1 | Ideen-Runde 1: System-Logbuch, Build-Log, Holzpferd | fertig | v3.333–v3.335 | Logbuch (`69-retro-pc-logbuch.js`), Build-Log (`66-build-log.js`), Holzpferd (`66-holzpferd.js`); alle drei still bei Snake, Fokus, Quest-Reiter und Intro (Tests) |
| S5 | PXY-Modus (a Design, b Boot/Home, c Gaming-Room; B5–B9) | fertig | v3.336–v3.338 | S5a fertig (v3.336): `67-pxy-modus.js`, modernes Gerät, CD-Regal, Schutz (Test `pxy-modus.test.js`), Clean im Modus unverändert. S5b fertig (v3.337): echte CDs mit Glitzer, B5 CD-Laufwerk, B6 Umbau, B7 Hochfahren, B8 Pixel-Aufbau. S5c fertig (v3.338): Gaming-Room B9 (`67-pxy-gaming-room.js`), Menü zeigt Pixel Racing und Pixel Runner. |
| S6 | 3DPX an Update 4, Scan-Szene (B10) | fertig | v3.339 | 3DPX-Knopf ab Update 4 (`storyUnlocked('dpx')`, seit S1), Scan-Szene `updDpxScene` im Updater (`UPD_SCENES.upd_dpx`), Karte öffnet 3DPX; Test in `pxy-modus.test.js` |
| S7 | Finale Update 5 (Ausbruch nur DEV) | fertig | v3.340 | `updFinaleScene` (`UPD_SCENES.upd_finale`): Holzpferd-Rätsel, Port leuchtet, Pixel OS 5.0; Ausbruch-Knopf nur mit DEV (`walkDevGo('ausbruch')`); Logbuch „dpx“/„finale“; Test in `pxy-modus.test.js` |
| A | Abschluss-Audit (XP/Belohnungen, Pixelmon-Funktionen) und weitere Animationen | fertig | v3.341 | Bericht `docs/27-abschluss-audit.md`, Rechnung `tests/audit-kurve.test.js`; 2 kleine Fehler behoben; Story-Tempo per Mindest-Spieltagen umgesetzt (v3.342, D-015); offen: Datenträgerpreise, Dauer-PXY, Fokus-XP |
| N1 | Nachträge: Pixel-Reiter im PXY-Look, PXY-Designs (6 Gehäuse, 4 Hintergrund-Platzhalter), Clean-Fenster, kein Aufblitzen (Intro, CDs), kein Springen | fertig | v3.344 | `67-pxy-design.js`, `67-pxy-look.css`, `tests/pxy-design.test.js`, D-017 |
| N2 | PXY-Modus digital: LED-Anzeigen, PXY-Tasten, moderne Symbole, PXY-Leiste aufklappbar über den Bedürfnissen, Update-Knöpfe in Story-Reihenfolge | fertig | v3.345 | `67-pxy-design.js` (`pxIcon`), `67-pxy-look.css` |

**Reihenfolge laut Plan:** S1 → S2 → S3 → S4 → G1 → G2 → Q1 … Q4 → Ideen-Runde 1 → S5 → S6 → S7 → Abschluss-Audit. Q und G hängen nicht an der Story und dürfen früher oder parallel laufen.

### Fertig-Kriterien je Etappe

| Etappe | Fertig, wenn … |
|---|---|
| **S1** | Story-Tabelle ist die einzige Quelle der Stufen. Alle Freischaltungen hängen daran. Migration getestet mit mindestens 4 Altständen (neu, Stufe 2, Stufe 6 mit PXY und Port genutzt, Stufe 9): nichts geht verloren. „Magischer Port“, „Consuetudo IA 13“, „Pixel Runner“ überall in Oberfläche und Doku, interne IDs unverändert. Lint und Tests grün. |
| **S2** | Neuer Spielstand startet im Retro-PC, durchläuft Kapitel 0 bis zum Onboarding. Bestehende Spielstände überspringen es. Zurück-Taste gesperrt. „Bewegung reduzieren“ hat eine kürzere Fassung. B1 und B2 sind optisch geprüft. |
| **S3** | Update 1 läuft komplett am Retro-PC (Brennen, Diskette einlegen, Installieren), Schoner wird freigeschaltet, Freischalt-Szene vorhanden. Update-Knopf im Pixel-Reiter öffnet den Updater. Wiedergabe der Szenen für bestehende Spieler. Preise und Schonfrist unverändert. B3 optisch geprüft. |
| **S4** | Update 2 scheitert bei 99 %, Szene B4 läuft, Port wird freigeschaltet, Flackern des Trojaners unterscheidet sich sichtbar vom Virus-Flackern. Port bleibt offen. Konsole und Logbuch-Texte vorhanden. Optisch geprüft. |
| **G1/G2** | Alle Spiele haben Registry-Einträge und stabile IDs. Altdaten richtig zugeordnet. Gameboard zeigt Rekord, Verlauf, Gesamtzahl je Spiel, Archiv eingeklappt. Neues Spiel = ein Eintrag (mit Test belegt). |
| **Q1–Q4** | Clean-Quest enthält den gesamten Funktionsumfang aus 6.1. Gleiche Logik und Reihenfolge wie der Pixel-Reiter (Test). Kein Bild, keine Sprite-Klasse, keine Pixelschrift, kein Emoji. Kontrast ≥ 4,5 : 1 bei allen 8 Linien. Wechsel Pixel ⇄ Clean ⇄ PXY wie in 6.1. Schalter in den Einstellungen sichtbar (erst nach Q4). Optisch auf Handy-Hochformat und -Querformat geprüft. |
| **Ideen-Runde 1** | Logbuch, Build-Log und Holzpferd erfüllen die Festlegungen aus 6.3 und bleiben bei Snake, Fokus, Quest-Reiter und Intro still. |
| **S5** | PXY-Modus an- und abschaltbar, Hauptreiter leicht im PXY-Stil, Pixelmon lebt im Modus normal weiter, nur das PXY-Vollbild hält alles an (Test; geändert v3.343, Andi), Boot, Aufbau-Animation und Gaming-Room laufen, Menü zeigt Racing und Runner. B5 bis B9 optisch geprüft. |
| **S6** | Knopf erst ab Update 4, Scan-Szene (B10) läuft und ist optisch geprüft. |
| **S7** | Update 5 spielt die Story-Szene, Pixel OS 5.0, Ausbruch nur DEV. |

---

## 1. Was im Projekt schon steckt (die Story muss daran anschließen)

| Baustein | Stand heute | Bedeutung |
|---|---|---|
| **Retro-PC („PX-OS“)** | Vollbild aus *Mehr → Retro-PC*. Röhrenmonitor, Konsole `C:\PX>` (Befehle HILFE, VER, ZEIT, NAME, CLS als Platzhalter), **zwei 5¼″-Laufwerke**, Plakette „PX 286“, Disketten, Kugelmaus, „Monster tippt“. Einschalt-Animation und BIOS-Zeilen gibt es (`rpcBoot`, `rpcConStart` in `69-retro-pc.js`). | Ort für Start und alle Updates. |
| **Pixel-Updates** | 5 Updates, fällig bei Stufe **2/4/6/8/9**. Programmcode aus Quests, leerer Datenträger kostet 80–170 Münzen, Pixelmon „brennt“ ihn, Einstecken, Installationsbildschirm. Läuft heute **im LCD des Geräts** (`66-pixel-update.js`: `S.fw = {ver, due, dueAt, code, blank, ready, virusSince, said, wormN}`, `FW_STAGES`, `FW_NEED`, `FW_PRICE`, 3 Tage Schonfrist). | Mechanik bleibt, der **Ort wandert zum Retro-PC**. |
| **Virus-Flackern** | Überfälliges Update 3 Tage ignoriert → dauerhaftes Flackern im LCD (nur Optik). | Bleibt. Der Trojaner bekommt eine eigene Variante. |
| **Magisches Tor / Tür** | Tor ab Update 1 (`65-welt-portal.js`), „Magische Tür“ = Leben draußen (`65-welt-ausflug.js`). | Wird **Magischer Port**. |
| **Bildschirmschoner** | Ab Update 2. | Wird Update 1. |
| **PXY-Konsole** | Vollbild-Querformat, Display 480×272, Pixel-Ebene 240×136, `pxyRegisterGame`, Spiele *Pixel Racing*, *Pixel Hopper*. Knopf „PXY“ immer sichtbar. Pixelmon lebt nicht darin. | Basis für den PXY-Modus. |
| **3DPX** | Vollbild-Viewer, 3D-Figuren aller 8 Linien, Knopf immer sichtbar. | Wird an Update 4 gekoppelt. |
| **Ausbruch** | 3D-Figur kommt durchs Glas (nur Entwicklermodus, Reiter „Draußen“). | Finale. |
| **Onboarding** | Willkommen-Fenster, Ei wählen (`86-lifecycle-onboarding.js`). | Wird nach dem VM-Start eingehängt. |
| **Pause-Modus** | `S.petPause`. | Im PXY-Modus **nicht** verwenden (siehe Entscheidungen). |
| **Quest-Reiter** | `viewQuests` in `44-view-quests.js`, Logik in `41-game-logic.js`, eingehängt in `42-render-shell.js`. Filter/Gruppierung in `S.ui`. | Logik und Ansicht sind schon getrennt. |
| **Spiele-Statistik** | Rekorde einzeln (`bestCatch`, `bestDoodle`, `bestSlice`, `bestBridge`, `bestSnake`), Zähler `S.stats.games`, Ereignis `track('game', {name, score, coins})` (bis 40.000), PXY-Spiele je `S.pxy.games[id]`, Tageslimit 40 Münzen / 30 XP. Im Ereignis fehlt eine stabile Spiel-ID (App-Spiele speichern den Titel, PXY-Spiele die ID). | Grundlage fürs Gameboard. |

**Namen:** **PX-OS** = Betriebssystem des Retro-PCs (Host). **Pixel OS** = System in der virtuellen Maschine (Gast), in dem das Pixelmon lebt. Der Retro-PC heißt künftig **„Consuetudo IA 13“**.

**Heute → geplant**

| Schritt | Heute | Geplant |
|---|---|---|
| Start | Willkommen-Fenster, Ei | Retro-PC, nur Konsole → VM → Pixel OS installiert → „JETZT STARTEN“ → Onboarding |
| Update 1 (Stufe 2) | Magisches Tor | Bildschirmschoner |
| Update 2 (Stufe 4) | Bildschirmschoner | Fehl-Update, Trojaner, Magischer Port |
| Update 3 (Stufe 6) | Platzhalter | PXY-Modus |
| Update 4 (Stufe 8) | Platzhalter | 3DPX |
| Update 5 (Stufe 9) | Platzhalter | Finale (Ausbruch nur DEV) |

---

## 2. Verbindliche Entscheidungen zur Story

| Thema | Entscheidung |
|---|---|
| Grundidee | Retro-PC → VM → Pixel OS. Ei und Konsole im Pixel-Reiter sind die **Hardware-Hülle der VM**. Die **PXY** zieht später als moderner Ersatz ein. |
| Name | Der Retro-PC heißt **„Consuetudo IA 13“** (Plakette und alle Texte statt „PX 286“). |
| Zugang | Wie heute über *Mehr → Retro-PC* **und** über die Update-Knöpfe im ausklappbaren Bereich bei den Bedürfnissen. Kein neues Dauersymbol. |
| Trojaner | **Frech und neugierig**, Maskottchen, taucht immer wieder auf (Pixel-Holzpferd). Kein Gegner. |
| Magischer Port | Entsteht im fehlgeschlagenen Update 2 und **bleibt dauerhaft offen**. Begründung: Man hat sich mit dem Trojaner angefreundet, er darf zu Besuch kommen und das Pixelmon darf raus. |
| Begriffe | „Magische Tür“ und „Magisches Tor“ werden überall **„Magischer Port“** (Oberfläche, Texte, Doku). Interne Namen (`portal*`) bleiben. |
| Virus vs. Trojaner | Zwei verschiedene Dinge. Virus-Flackern bleibt wie heute. Der Trojaner bekommt eine **eigene, erkennbar andere Flacker-Variante** (z. B. läuft das Holzpferd über den Schirm). Beides nur Optik. |
| Datenträger | **Immer eine 5¼″-Diskette am Retro-PC**: ins Laufwerk schieben und abspielen. Kassette/Mini-Diskette entfallen als Update-Datenträger. Die **CD gehört zur PXY** (Reiter/Sammelstück), nicht zu Updates. |
| Updates | Laufen **am Retro-PC** (Brennen, Einlegen, Installieren auf der Röhre statt im LCD). Logik (`fwState`, Code, Preis, Schonfrist) bleibt. |
| Stufen | Fest an **2/4/6/8/9**, aber in **einer zentralen Story-Tabelle**, damit Stufen geändert und **Zwischenupdates** eingefügt werden können, ohne Code umzubauen. |
| Update 5 | **Finale**. Der **Ausbruch selbst bleibt vorerst nur im Entwicklermodus**. Für normale Spieler ist Update 5 eine Story-Szene ohne Ausbruch. Pixel OS wird 5.0. |
| Erster Start | Intro im Retro-PC (Kapitel 0). Android-Zurück gesperrt, „Bewegung reduzieren“ respektiert. |
| Bestehende Spieler | Verlieren nichts. Updates werden passend zur Stufe automatisch freigeschaltet, Intro übersprungen. Neue Story-Szenen können sie **nachträglich ansehen** („Wiedergabe“ am Retro-PC). |
| PXY verlassen | **Jederzeit.** |
| PXY: Reiter | **Alle Hauptreiter bleiben verfügbar**, nur **leicht** im PXY-Stil, nur die Hauptreiter (keine Fenster, keine Unterbereiche). |
| PXY: Bedürfnisse | **Geändert v3.343 (Andi, 05.12.2026):** Im PXY-Modus verhält sich das Pixelmon **ganz normal wie bei Ei und Konsole** (Bedürfnisse, Krankheit, Pflegefehler, Pflege-Knöpfe bleiben). Nur solange die PXY im **Querformat-Vollbild** läuft (man spielt dort), **hält alles an** wie bei der Pause. (Bis v3.342: eigener Schutz „nie krank, kein Verlust“.) |
| PXY: Spiele | Zunächst **Pixel Racing** und **Pixel Runner** (Pixel Hopper wird nur im **angezeigten Namen** umbenannt, die interne ID bleibt, damit Rekorde erhalten bleiben). Weitere kommen später über `pxyRegisterGame`. Snake, Stick Bridge usw. bleiben im normalen Spiele-Menü. |
| Marken | Keine geschützten Namen oder Logos nachbauen („PSP“ ist verboten). |
| Konsole | Die Retro-PC-Konsole wird zum **Erzähler** (Hinweise, Fehlermeldungen, Humor). |

---

## 3. Die Story

**Die Welt in drei Sätzen:** Im Keller steht ein alter Heimrechner, der Retro-PC „Consuetudo IA 13“. Er ist leer, nur die Konsole blinkt. Auf ihm läuft eine virtuelle Maschine mit **Pixel OS**, und dort wächst dein Pixelmon. Alles, was sich später verändert (Schoner, Port, PXY, 3D), geschieht als **Update, das du am Retro-PC einspielst**.

**Figuren und Begriffe:** *Du* = Admin des Retro-PCs und „Pixel-Pate“. *Retro-PC* = Host im Keller (beiger Röhrenmonitor, zwei 5¼″-Laufwerke, Konsole). *PX-OS* = dessen Betriebssystem. *PIXEL-VM* = Fenster im Retro-PC, in dem Pixel OS läuft. *Pixel OS* = System des Pixelmons (Version 0.9 → 1.0 → … → 5.0). *Update-Diskette* = Datenträger. *Der Trojaner* = Pixel-Holzpferd, frech und neugierig. *Magischer Port* = Lücke zwischen Pixelwelt und Außenwelt. *PXY* = modernes Handheld, das einzieht. *3DPX* = dritte Dimension von Pixel OS.

**Kapitel 0 – „Das leere Gerät“ (Erster Start).** Die App öffnet im Retro-PC, nicht im Spiel. (1) Weißer Punkt geht auf (Einschalt-Animation gibt es), BIOS-Zeilen laufen. (2) Konsole `C:\PX>`: „Keine VM gefunden“. Der PC legt selbst die **PIXEL-VM** an. (3) **Pixel OS wird installiert**: Balken, lustige Treiber-Sprüche („Treiber für Kuscheln …“), Neustart, Bootzeilen. (4) Ein Fenster: **„Pixel OS wurde installiert – JETZT STARTEN“**. Die Konsole schweigt, der Knopf pulsiert. (5) Der Spieler drückt den Knopf, die Kamera **zoomt in den Röhrenschirm** ins Spiel, danach das bestehende **Onboarding**. Danach bleibt der Retro-PC die Zentrale für alle Updates.

**Kapitel 1 – „Der Schoner“ (Update 1, Stufe 2, Pixel OS 1.0).** Hinweis „Update bereit“. Am Retro-PC: Diskette brennen (Pixelmon hilft), einlegen, Installer läuft, Pixel OS 1.0. Freigeschaltet: **Bildschirmschoner**. Beim ersten Mal kurze Freischalt-Szene: Die Röhre „schläft ein“, Text schwebt über den Schirm. Ton: harmlos und stolz, Pixelmon freut sich.

**Kapitel 2 – „Das Update, das keins war“ (Update 2, Stufe 4).** Wendepunkt. (1) Brennen und Installieren wie gewohnt, alles wirkt normal. (2) Der Installer bleibt bei **99 %** hängen, Balken zuckt, Röhre flackert, Konsole meldet ein **unbekanntes Paket**. (3) Aus der Diskette springt der **Trojaner** (Holzpferd) und verschwindet im System. (4) Installer meldet **Fehler**, nichts wurde installiert, aber es bleibt ein **Magischer Port** zurück. (5) Im Pixel-Reiter erscheint dort, wo heute das Tor hängt, der Knopf **„Port“**, über den das Pixelmon nach draußen kommt (Leben draußen, Golf usw.). Danach: „Pixel OS 1.0, beschädigt“. Gefühl: *Es ist etwas passiert, aber es ist spannend, nicht schlimm.* Der Trojaner meldet sich in den nächsten Tagen frech in Konsole und Logbuch, es entsteht eine **Freundschaft**. Darum bleibt der Port offen.

**Kapitel 3 – „PXY zieht ein“ (Update 3, Stufe 6).** Am Retro-PC: Brennen, Installieren (wieder Diskette), Pixel OS **3.0 „PXY“**. Das Pixelmon bastelt dabei ein **CD-Laufwerk** an den Retro-PC (kleine Szene), weil die PXY **CDs als Reiter** nutzt. Freigeschaltet: Knopf **„PXY“**. Aktivieren wechselt Reiter Pixel und untere Leiste in den **PXY-Modus**: oben die **PXY** (modernes Design) mit dem Pixelmon im Display, darunter die gewohnten Funktionen im modernen PXY-Design, unten eine Leiste mit **CDs als Hauptreitern** (alle Hauptreiter bleiben, nur leicht im PXY-Stil). Hochfahr-Szene → Home → Pixelmon **baut sich pixelig auf** → läuft/sitzt auf der Arbeitsfläche. Es gibt **Startmenü** und **Gaming-Room**. Im Gaming-Room sitzt das Pixelmon vor einem Bildschirm und zockt. **Klick auf den Bildschirm** öffnet das PXY-Spielemenü (Pixel Racing, Pixel Runner). Die PXY ist **jederzeit verlassbar**. Das Pixelmon lebt im Modus normal weiter; nur beim Spielen im Querformat-Vollbild hält alles an (v3.343). Der Port bleibt offen.

**Kapitel 4 – „Die dritte Dimension“ (Update 4, Stufe 8, Pixel OS 4.0).** Das Pixelmon wird **gescannt** (Raster läuft über den Schirm, Pixel werden zu Würfeln), dann dreht es sich als **3D-Figur**. Freigeschaltet: **3DPX** (Knopf erst ab hier). Inhalt jetzt: 3D-Figuren aller Linien im Viewer. Später: Minispiel/Vitrine.

**Kapitel 5 – „Der Port öffnet sich“ (Update 5, Stufe 9, Pixel OS 5.0).** Der Trojaner meldet sich noch einmal (freundlich, als kleines Rätsel). Höhepunkt: der **Ausbruch in die echte Welt**, das 3D-Pixelmon kommt durch den Port aus dem Handy. **Der Ausbruch bleibt vorerst nur im Entwicklermodus**; für normale Spieler endet Kapitel 5 mit einer Story-Szene ohne Ausbruch und Pixel OS 5.0. Das Spiel geht danach normal weiter (Alltag, neue Eier, spätere Erweiterungen).

**Roter Faden:** Leerer Retro-PC → Pixel OS lebt → Schoner → Fehl-Update und Port → PXY-Zuhause → 3D-Körper → Ausbruch. Jede Stufe ist eine Szene am Retro-PC, ändert sichtbar etwas am Gerät und schaltet genau eine Sache frei.

---

## 4. Technik der Story (Plan)

**Story-Tabelle (zentral, erweiterbar):**
```js
const STORY_STEPS = [
  { ver: 1, stage: 2, name: 'Schoner',  os: '1.0', unlock: 'saver',  scene: 'upd_saver'  },
  { ver: 2, stage: 4, name: 'Trojaner', os: '1.x', unlock: 'port',   scene: 'upd_trojan', fails: true },
  { ver: 3, stage: 6, name: 'PXY',      os: '3.0', unlock: 'pxy',    scene: 'upd_pxy'    },
  { ver: 4, stage: 8, name: '3DPX',     os: '4.0', unlock: 'dpx',    scene: 'upd_dpx'    },
  { ver: 5, stage: 9, name: 'Finale',   os: '5.0', unlock: 'finale', scene: 'upd_finale' },
];
```
`FW_STAGES` sowie die Werte pro Update (`FW_NEED` Programmcode, `FW_PRICE` Datenträger-Preis) werden aus dieser Tabelle abgeleitet oder dort ergänzt, damit ein Zwischenupdate wirklich nur eine Zeile mehr ist.

**Freischaltungen umhängen:** `saverUnlocked()` ab Update 1 (heute 2) · `portalUnlocked()` nach Kapitel 2 (Trojaner-Szene abgeschlossen) · `pxyUnlocked()` ab Update 3 (heute `true`) · 3DPX-Knopf ab Update 4 (heute immer) · Ausbruch bleibt DEV.

**Migration:** `SCHEMA_V` erhöhen. Geschenk-Stände der früheren Migration auf die neue Zuordnung abbilden. Wer Tor/Port oder PXY schon nutzt, **verliert nichts**. Bestehende Spielstände überspringen das Intro (`S.saga.introDone = true`) und können die Szenen nachträglich ansehen.

**Achtung, Namenskollision:** `S.story` und der Menüpunkt „Story“ (`stState`, `storyModal`, Episoden, Seiten, Bücher, Erfolge) gibt es **schon** als eigenes System („Die Geschichte deines Pixelmonsters“, `72-patches-v3.13-v3.23.js`, `81-view-more.js`). Das ist **etwas anderes** als die neue Retro-PC-Story. Vor dem Bau lesen. `S.story` wird nie überschrieben, die neuen Felder liegen in einem **eigenen Objekt `S.saga`**. Inhaltliche Überschneidungen (Episoden vs. Kapitel, Story-Fenster vs. Logbuch) sind zu prüfen, eine Verknüpfung beider Systeme nur nach Andis Freigabe. Die Wiedergabe der Retro-PC-Szenen ist ein eigener Eintrag am Retro-PC, nicht im bestehenden Story-Fenster.

**Spielstand (Entwurf):** `S.saga = { chapter: 0, trojan: false, port: false, pxyMode: false, introDone: false, log: [], horses: [], flags: {} }`. Über `defaultState()` + `MIGRATIONS`.

**Intro:** neue Datei (z. B. `86-intro-vm.js`), nutzt `rpcBoot`/`rpcConStart`, ergänzt ein VM-Fenster im Retro-PC. Der Knopf „JETZT STARTEN“ ist ein echter DOM-Knopf. Danach das bestehende Onboarding (`obWelcome`).

**Updates am Retro-PC:** neues Programm **„Updater“** auf dem Desktop. „Update bereit“-Knopf im Pixel-Reiter (ausklappbarer Bereich) öffnet den Retro-PC direkt dort. Brennen und Installieren (`fw-burn`, `fw-install`) laufen auf der **Röhre**. Logik bleibt.

**Kapitel 2:** `fails: true` → Installer stoppt bei 99 %, `S.fw.ver` steigt nicht normal, die Szene setzt `S.saga.trojan = true` und schaltet den Port frei. UI-Texte „Tor/Tür“ → „Port“. Trojaner-Flackern ist eine eigene Variante neben dem Virus-Flackern.

**PXY-Modus (in drei Etappen):**
- **a) Design:** Modus-Schalter `S.saga.pxyMode`. **Dynamische Reiter** statt der festen `TABS`-Liste (`42-render-shell.js`), CD-Leiste, modernes Layout für den Reiter Pixel, leichter PXY-Stil für die Hauptreiter. Pflege-Knöpfe im Modus ausblenden.
- **b) Boot und Home:** Hochfahr-Szene, Home-Bildschirm, **Pixelmon-Aufbau-Animation** in der Pixel-Ebene (240×136), nutzt `67-pxy-konsole.js` (`pxyWallpaper` usw.).
- **c) Gaming-Room:** Szene „Pixelmon zockt“, Klick auf den Bildschirm → Spielemenü (`67-pxy-spiele.js`, `pxyRegisterGame`).
- **Pause beim Spielen (v3.343, vorher Schutz-Regel):** Pixelmon normal im Modus; `simulate` hält an, solange `pxyActive()` (Vollbild offen). Verhalten des Pixelmons: kleines Profil auf Basis von `99-pixel-life.js` (Laufen, Sitzen, Zocken, Winken).
- Das Vollbild-Querformat der bisherigen PXY (Spiele) bleibt als Option erhalten. `docs/21` anpassen.

**Risiken:** PXY-Modus ist ein Projekt für sich (daher drei Etappen). Namens-Chaos (PX-OS/Pixel OS, Tür/Tor/Port) vor dem Bauen festlegen. Leistung/Akku bei Pixel-Aufbau und Gaming-Room. Marken vermeiden.

---

## 5. Animationen (Teil B der Story)

**Neu bauen:**

| Nr. | Animation | Wo | Hinweis |
|---|---|---|---|
| B1 | VM-Start und Pixel-OS-Installation (Konsole → VM-Fenster → Balken → Boot → „Jetzt starten“) | Kap. 0 | Einschalten, BIOS, Konsole gibt es. |
| B2 | Zoom vom Retro-PC ins Spiel (Röhre → LCD/Pixel-Reiter) | Kap. 0 | Übergang, der die Story zusammenhält. |
| B3 | Update-Szene am Retro-PC (Pixelmon tippt, Diskette ins 5¼″-Laufwerk, Knattern, Installer) | alle Updates | Brenn- und Installationsbildschirm gibt es, nur im Gerät. |
| B4 | Fehl-Update (99 %, Balken zuckt, Röhre flackert, Fehlermeldung, Holzpferd springt heraus, Port öffnet sich) | Kap. 2 | Emotionales Highlight. Tor-Wirbel aus `65-welt-portal.js` wiederverwenden. |
| B5 | CD-Laufwerk anbauen (Pixelmon schraubt, Schublade fährt aus) | Kap. 3 | Erklärt, warum PXY CDs nutzt. |
| B6 | PXY-Umbau (Reiter wechselt, Ei/Konsole klappt zur PXY um, Leiste wird CD-Regal) | Kap. 3 | Eine Übergangsanimation. |
| B7 | PXY-Hochfahren (eigenes Logo, ruhige Wellen, **ohne** fremde Marken) | Kap. 3 | |
| B8 | Pixelmon baut sich pixelig auf (verstreute Pixel fliegen zusammen) | PXY-Home | Neue Pixel-FX. |
| B9 | Gaming-Room (Pixelmon sitzt, zockt, jubelt/ärgert sich, Klick auf Schirm öffnet Menü) | PXY | Wenige Posen reichen. |
| B10 | Scan zu 3D (Laserraster, Würfel, Drehung) | Kap. 4 | |
| B11 | Finale: Ausbruch durch den Port | Kap. 5 | Gibt es als DEV-Animation, erst mit Story verknüpfen. |

**Bestehendes verbessern:** Konsole als Erzähler · Virus-Flackern mit Steigerung über die Tage (Zeichensalat) und eigene Trojaner-Variante (Holzpferd läuft über den Schirm) · eigene Pixelmon-Reaktionen beim Update (nervös beim Installieren, erschrocken beim Fehler, neugierig beim Port) · Freischalt-Szene beim ersten Schoner · Sprechblasen an Schlüsselstellen · Stick Bridge und andere Minispiele als Inhalt des PXY-Menüs prüfen (Entscheidung: vorerst nur Racing und Runner).

**Prioritäten:** **P1** (Story-kritisch): B1, B2, B3, B4. **P2:** B8, B6, B7, B5, B9, B10. **P3:** B11 und Verbesserungen am Bestand. Qualitätsstandard siehe Abschnitt 9 dieser Datei.

---

## 6. Quest-Clean, Gameboard, Ideen

### 6.1 Neuer Quest-Reiter im Clean-Design

**Ziel:** Ein komplett neuer, professioneller, moderner Quest-Reiter. Wer den normalen zu unruhig und pixelig findet, wählt ihn in den **Einstellungen**. Es ändert sich **nur das Aussehen**, die Quest-Logik (Planung, Abhaken, Belohnung, Serien, Rückgängig, Erinnerungen) ist in beiden Designs **dieselbe**.

| Thema | Entscheidung |
|---|---|
| Umfang | **Zuerst nur der Quest-Reiter.** Fenster (Quest anlegen, Favoriten, Projekte, Kalender) bleiben im bisherigen Stil. |
| Schalter | `S.settings.questDesign` (`'pixel'` Standard, `'clean'`). Bis zur Fertigstellung nur im Entwicklermodus, danach als Eintrag in den **Einstellungen** sichtbar. |
| Weiche | Nur **eine Weiche** in `42-render-shell.js`, keine bestehende Funktion umwickeln. |
| Dateien | Neu: `src/js/44-view-quests-clean.js`, `src/css/44-quests-clean.css`. Klassen mit Präfix `.qc-`, Variablen `--qc-*`. Alte Klassen (`.qrow`, `.qhead` …) nicht mitbenutzen. |
| Aussehen | Systemschrift (**keine Pixelschrift**), **keine Bilder, Sprites, Pixel-Icons, keine Emojis**. Erlaubt: **schlichte gezeichnete Linien-Symbole** (Haken, Glocke … z. B. inline SVG-Pfade), Flächen, Linien, Farben, Rundungen. Fortschritt als Ring oder Balken per CSS. |
| Farbe | **Hell.** **Akzentfarbe = Pixelmon-Linie des Spielers** (alle 8 Linien). Kategorie-Farben nur als kleine Punkte/Balken. Kontrast **≥ 4,5 : 1 bei jeder Linienfarbe**, sonst Akzent automatisch abdunkeln. |
| Tab-Leiste | Quest-Symbol unten ebenfalls ein **Linien-Symbol**, wenn Clean aktiv ist. |
| Unabhängig vom PXY-Design | Wählt der Spieler Clean, gilt es **immer**, egal ob Pixel- oder PXY-Modus. Wird Clean abgewählt, zeigt der Reiter das **aktuell aktive Design** (Pixel oder PXY). |
| Funktionsumfang | Alles, was der heutige Reiter kann (`docs/17-quests.md` §6): Kopf mit Fortschritt („x von y“), Motivationssatz, Neue Quest, Favoriten, Schnellknöpfe (Fokus-Timer, Kleiner Sieg, Kalender, Schwerer Tag), Schonmodus-Banner, Fristen-Leiste, Filter (Alle, Offen, Erledigt, Fristen, Favoriten, Kategorien, Archiv) mit Gruppierung (Kategorien/Liste/Projekte), Mini-Quests, Kleine Siege, Karten mit Rang, Wiederholung, Frist, Projekt, Tageszeit, 7-Tage-Kästchen, Serie, Checkliste, Haken/Zähler, Wischen nach links = überspringen. |
| Gestaltung | Titel „Heute“ mit Datum, ruhiges Segment-Menü statt vieler Chips, weiche Ecken, viel Luft, großer runder Haken links, Name, eine Zeile Zusatzinfo, rechts Serie, Details erst nach Antippen. Sanftes Abhaken-Feedback, keine großen Effekte. Leere Zustände nur Text. Touch-Ziele ≥ 44 px, „Bewegung reduzieren“ beachten. |
| Logik/Zustand | Dieselben Funktionen (`isSched`, `doneOn`, `streakOf`, `toggleHabit`, `incHabit`, `todRank`). Optional gemeinsames Datenmodell für gruppierte und sortierte Quests. Filter/Gruppierung/Einklappen bleiben in `S.ui` und gehen beim Wechsel nicht verloren. |
| Doku/Tests | `docs/17-quests.md` §6 erweitern („neue Quest-Funktionen in **beiden** Ansichten ergänzen“). Tests: gleiche Quests und Reihenfolge, gleiche Logik beim Abhaken, Clean-HTML ohne Bilder/Sprite-Klassen/Pixelschrift, Kontrastwerte aller Linienfarben. |

Etappen: **Q1** Grundgerüst · **Q2** Filter, Gruppierung, Fristen, Favoriten, Projekte, Archiv · **Q3** Checkliste, Wischen, Mini-Quests, Kleine Siege, Schonmodus, Schnellknöpfe · **Q4** Feinschliff, Zugänglichkeit, Umschalter in den Einstellungen sichtbar.

### 6.2 Gameboard (Statistik aller Spiele)

| Thema | Entscheidung |
|---|---|
| Ort | Zuerst **neuer Abschnitt im Statistik-Reiter**. Weitere Orte (Spiele-Menü, Retro-PC „Highscores“, PXY-Trophäenwand) später, der Baustein ist überall derselbe. |
| Look | Fügt sich in das **Design des Statistik-Reiters** ein, sauber und übersichtlich. |
| Inhalt | **Rekord je Spiel**, **Verlauf der letzten Ergebnisse**, **Gesamtzahl gespielter Spiele**. Münzen/Tageslimit und Serie vorerst nicht (Datenmodell soll sie später ohne Umbau erlauben). |
| Privat | Alles lokal. Kein Freunde-Vergleich, keine Geister, kein Server. |
| Archiv | Ergebnisse entfernter Spiele (z. B. Pixel-Pong) in einem **Archiv-Abschnitt, standardmäßig eingeklappt**. |
| Wachsen | Neues Spiel = **ein Registry-Eintrag**, erscheint automatisch. Spiele werden sich künftig oft ändern. |

Technik: **`GAME_REGISTRY`** mit `id`, `name`, `group` (`'app'`/`'pxy'`), `scoreKind` (`'high'`/`'low'`/`'time'`), `unit`, `retired`, `scoreVer` (gemeinsam nutzbar mit `PXY_GAME_LIST`). **Einheitliches Ereignis** `track('game', {id, name, score, coins, ver})` aus `gameResult` und `pxyReward`. **Altdaten** per Namens-Tabelle rückwirkend einer stabilen ID zuordnen (vorher gegen die echten Titel im Code prüfen). `bestOf(id)` liest aus `S.events`, Fallback auf die alten `best*`-Felder. Ändert sich die Skala, `scoreVer` erhöhen, alte und neue Werte trennen oder markieren. Snake (`snake`, `bestSnake`) und Pixel Runner (ID bleibt `pixel-hopper`) aufnehmen. Test: jedes Spiel hat einen Eintrag, Auswertung deterministisch, Altdaten richtig zugeordnet.

Etappen: **G1** Register, stabile IDs, einheitliches Ereignis, Altdaten · **G2** Übersicht und Karte je Spiel im Statistik-Reiter.


### 6.3 Ideen (vollständige Liste)

Kennzeichnung: **Runde 1** = jetzt bauen · **Runde 2** = als Nächstes, noch nicht bauen · **später** · **nicht ausgewählt** (nur festgehalten, Aufwand S/M/L).

| Nr. | Idee | Bereich | Aufwand | Kennzeichnung |
|---|---|---|---|---|
| D1.3 | System-Logbuch (`LOGBUCH.TXT` am Retro-PC) | Retro-PC | M | **Runde 1** |
| D3.2 | Build-Log (Wochenbericht jeden Sonntag) | System-Anzeigen | M | **Runde 1** |
| D2.1 | Verstecktes Holzpferd (12 Orte, kleine Belohnung) | Trojaner | M | **Runde 1** |
| D1.5 | PX-Post (Mail-Programm mit Story-Hinweisen) | Retro-PC | M | Runde 2 |
| D3.1 | Defrag-Kalender (Woche als Festplatten-Defragmentierung) | System-Anzeigen | M | Runde 2 |
| D1.1 | Hardware-Ausbau (CD-Laufwerk, Soundkarte, Modem, Drucker, Scanner) | Retro-PC | M–L | Runde 2 |
| D6.1 | Port-Foto (Pixelmon im Kamerabild, Foto wird Polaroid) | 3DPX / Port | M | später |
| D1.2 | Klangprofile an Hardware koppeln | Retro-PC | S | nicht ausgewählt |
| D1.4 | Konsole als Mini-Adventure (SCAN, PORT, TROJA, Easter Eggs wie Konami-Code) | Retro-PC | S–M | nicht ausgewählt |
| D1.6 | Keller als Raum mit echter Tageszeit und Wetter | Retro-PC | M | nicht ausgewählt |
| D1.7 | Retro-PC-Programme (Pixel-Paint, Taschenrechner, Minesweeper-Parodie) | Retro-PC | M | nicht ausgewählt |
| D2.2 | Rätsel-Briefe des Trojaners | Trojaner | M | nicht ausgewählt |
| D2.3 | Entwicklung der Trojaner-Figur | Trojaner | S | nicht ausgewählt |
| D2.4 | Firewall aus Gewohnheiten und Serien | Trojaner | M | nicht ausgewählt |
| D3.3 | Task-Manager | System-Anzeigen | M | nicht ausgewählt |
| D3.4 | Scan-Fokus-Timer | System-Anzeigen | M | nicht ausgewählt |
| D3.5 | Snapshots als Joker | System-Anzeigen | S | nicht ausgewählt |
| D4.1 | Linien-eigene Update-Szenen | Pixelmon | M | nicht ausgewählt |
| D4.2 | Programmcode-Zähler füllt sich sichtbar | Pixelmon | S–M | nicht ausgewählt |
| D4.3 | VM-Verwaltung für Hotel und Friedhof | Pixelmon | M | nicht ausgewählt |
| D4.4 | Erinnerungen an Updates in Sprechblasen | Pixelmon | S | nicht ausgewählt |
| D5.1 | CD-Sammlung | PXY | M | nicht ausgewählt |
| D5.2 | Eigene Wohnung in der PXY | PXY | L | nicht ausgewählt |
| D5.3 | Home-Widgets | PXY | M | nicht ausgewählt |
| D5.4 | Gaming-Room als Spiegel | PXY | M | nicht ausgewählt |
| D5.5 | Streamer-Modus | PXY | S–M | nicht ausgewählt |
| D5.6 | Geister statt Server (widerspricht „alles lokal und privat“, daher zurückgestellt) | PXY | M–L | nicht ausgewählt |
| D5.7 | Weitere PXY-Spiele | PXY | je M | nicht ausgewählt |
| D6.2 | Vitrine / Museum | 3DPX | M | nicht ausgewählt |
| D6.3 | 3D-Minispiele | 3DPX | je M–L | nicht ausgewählt |
| D6.4 | Keller-Diorama | 3DPX | M | nicht ausgewählt |
| D7.1 | Jahreszeiten-Events | Abwechslung | M je Event | nicht ausgewählt |
| D7.2 | Chiptune-Motiv pro Kapitel | Abwechslung | S–M | nicht ausgewählt |
| D7.3 | Story-Wiederholung (die Wiedergabe für bestehende Spieler gehört schon zu S3) | Abwechslung | S–M | nicht ausgewählt |
| D7.4 | Zeitkapsel und Sorgen-Fresser | Abwechslung | M | nicht ausgewählt |
| D7.5 | Android-Widget | Abwechslung | M | nicht ausgewählt |
| D7.6 | Meta-Erfolge | Abwechslung | S | nicht ausgewählt |
| D7.7 | Clean-Design als „Pro-Design“ für die ganze App | Abwechslung | L | nicht ausgewählt |

**Festlegungen für Runde 1**

*D1.3 System-Logbuch.* Programm „Logbuch“ auf dem Retro-PC-Desktop, Datei `LOGBUCH.TXT`. Speicher: `S.saga.log`, Einträge `{t, k, txt}`, Texte aus festen Katalogen (Pixelmon-Name nur mit `esc()`), höchstens 160 Zeichen pro Eintrag. Höchstens **200 Einträge**, die ältesten fallen heraus, **Kapitel-Einträge bleiben immer**. Eingetragen werden: Intro, jedes Update (Start und Ergebnis), Trojaner, Port offen, erstes PXY an/aus, 3DPX, Finale, Stufen-Meilensteine, gefundene Holzpferde, Build-Log-Berichte. Ton: trocken und humorvoll wie die Konsole, der Trojaner kommentiert frech. Lesen ist ruhig (kein Popup, kein Ton).

*D3.2 Build-Log.* Jeden **Sonntag ab 18:00** (oder beim ersten Öffnen danach) entsteht ein Bericht für Mo–So aus den vorhandenen Quest-Daten: `BUILD ERFOLGREICH` (≥ 80 % der geplanten Tage erledigt), `BUILD TEILWEISE` (50–79 %), `BUILD MIT WARNUNGEN` (< 50 %). Zeile mit „x/7 Tage“ und „n Warnungen“ (Warnung = verpasster Tag oder überfällige Quest). Immer ein **motivierender Schlusssatz**, nie Vorwürfe. In Schonmodus-Wochen heißt es `WARTUNGSFENSTER` statt Fehler. Anzeige im Logbuch und als **ruhige Hinweiskarte** im Retro-PC. Nie als Popup, nie während Snake, Fokus oder Intro.

*D2.1 Verstecktes Holzpferd.* Ab Kapitel 2. Erscheint **höchstens 1× pro Tag**, in den ersten 3 Tagen nach dem Trojaner täglich, danach etwa alle 2–3 Tage zufällig. **12 feste Orte**: Shop, Statistik, Mehr, Tagebuch, Retro-PC-Desktop, Update-Fenster, Erfolge, Einstellungen, Hotel, Fotoalbum, Gameboard-Abschnitt, Rand des Pixel-Reiters. **Nie** im Quest-Reiter, in Spielen, Fokus, Snake, Intro oder Fenstern. Sichtbar etwa 8 Sekunden, klein, sanfte Bewegung (bei „Bewegung reduzieren“ statisch). Antippen: **+5 Münzen** (erstes Pferd +10), höchstens **2 Belohnungen pro Tag**, kein XP-Bonus, nie ein Stufensprung. Zähler „x/12 Pferde“ im Logbuch, Meta-Erfolg bei 12/12. Verpasst man es, hüpft es verschmitzt weg.

---

## 7. Abgleich mit dem Code (Stand v3.322, Zweig der Minispiel-Überarbeitung)

> Geprüft im Code, nicht geschätzt. Diese Punkte ändern nichts an den Entscheidungen, sie sagen nur, worauf der Bau aufsetzt.

### 7.1 Überschneidungen mit der Minispiel-Überarbeitung (v3.315–v3.322)

- **Spiele-Register gibt es schon in Teilen:** `GAME_META` in `src/js/85-spiele-kern.js` hat stabile IDs für die App-Spiele (`catch`, `bridge`, `snake`, `slice`, `doodle`) mit Name, Einheit, altem Rekord-Feld und Medaillen-Schwellen. PXY-Spiele stehen getrennt in `PXY_GAME_LIST` (`pixel-racing`, `pixel-hopper`).
- **Statistik je Spiel gibt es schon:** `S.gameStats[id] = {plays, best, last, total, medal, at}` (mit Übernahme der alten `S.stats.bestX`). Es fehlt ein **Verlauf der letzten Ergebnisse**, die Felder `group`, `scoreKind`, `retired`, `scoreVer` und die PXY-Spiele.
- **Ereignis:** `track('game', …)` speichert bei App-Spielen den Titel (`85-view-games.js`), bei PXY-Spielen die ID (`67-pxy-spiele.js`). Das passt zur Beschreibung in 6.2.
- **Folge für G1:** kein zweites Register neben `GAME_META`, sondern `GAME_META` zum gemeinsamen Register ausbauen (oder `GAME_REGISTRY` daraus ableiten) und `S.gameStats` um einen kurzen Verlauf erweitern. Medaillen sind schon da und können auf der Gameboard-Karte erscheinen.
- **Spiel des Tages** (v3.320) ist ein neues Belohnungs-System und gehört ins Abschluss-Audit (Abschnitt 8).

### 7.2 Weitere Befunde

> Stand vor v3.323. Seit S1 sind Namen und Freischaltungen umgestellt (siehe Changelog v3.323).

- **Namen heute:** Der Retro-PC trägt die Plakette „PX 286“ (`69-retro-pc.js`, `docs/18`). Die Update-Texte sagen „PIXEL-OS 1.0“. Das Tor heißt in der Oberfläche „Magisches Tor“ (`65-welt-portal.js`), der Ausflug „Magische Tür“ (u. a. `65-welt-ausflug.js`).
- **Freischaltungen heute:** `portalUnlocked()` ab Update 1, `saverUnlocked()` ab `S.fw.ver >= 2`, `pxyUnlocked()` gibt immer `true` zurück.
- **Zwei ähnliche Spielnamen:** „Pixel-Hopser“ (App-Spiel `doodle`) und „PIXEL HOPPER“ (PXY-Spiel `pixel-hopper`). Nur das PXY-Spiel wird zu „Pixel Runner“.
- **`S.story`** gehört zum bestehenden Story-Buch (`stState` in `72-patches-v3.13-v3.23.js`, `storyModal` in `83-views-…`). Die neue Story nutzt `S.saga`.
- **Doku-Nummer:** Diese Datei ist `26`, weil `24` und `25` durch die Minispiel-Doku belegt sind. `docs/23-patch-abbau.md` steht im Changelog (v3.312), fehlt aber im Repo.

---

## 8. Abschluss-Audit (Plan)

Nach allen Etappen, in kleinem Umfang auch nach jeder größeren Etappe.

- **XP und Belohnungen:** alle Quellen für XP, Münzen und Programmcode auflisten (Quests, Gewohnheiten, Serien, Kleine Siege, Pflege, Minispiele mit Tageslimit 40 Münzen / 30 XP, Spiele-Ergebnisse inkl. Snake und PXY, Medaillen, Spiel des Tages, Erfolge, Events, Updates, Holzpferd, Logbuch, Story-Belohnungen). Prüfen auf Doppelzählung, Lücken, Exploits, Caps, Widersprüche Doku ↔ Code. Level-Kurve gegen die Update-Stufen 2/4/6/8/9 per Skript durchrechnen (Werte aus dem Code).
- **Richtwerte (Zielbild):**

| Spielertyp | Annahme | Stufe 2 | Stufe 4 | Stufe 6 | Stufe 8 | Stufe 9 |
|---|---|---|---|---|---|---|
| Aktiv | ~70 % der Quests, 2–3 Minispiele, tägliche Pflege | Tag 3–5 | Tag 12–16 | Tag 35–45 | Tag 70–85 | Tag 90–120 |
| Gelegentlich | ~40 % der Quests, wenige Spiele | Tag 6–9 | Tag 25–35 | Tag 70–90 | Tag 130–160 | Tag 170–210 |

- Programmcode je Update bis zur Stufe ohne Extra-Aufwand erreichbar (Quests allein reichen). Datenträger-Preis ≈ 1–4 Tage Münzeinnahmen. Keine Quelle über ~50 % der täglichen Münzen, Minispiele höchstens ~25 % der täglichen XP. Holzpferd < 3 % der Tageseinnahmen.
- **Pixelmon-Funktionen:** Bedürfnisse und Verfall, Schlaf, Krankheit, Tod/Friedhof, Hotel, Aktionen, Reaktionen, Sprechblasen, Szenen, Ausflüge (Magischer Port), Look-Editor, Sticker, Entwicklung. Fokus auf das Zusammenspiel: PXY-Schutz, Vorrang (Snake, Updates, Intro, Overlays), Migration, Wiedergabe, Offline-Zeit und Zeitsprünge.
- Kleine eindeutige Fehler direkt beheben, größere Balance-Änderungen nur vorschlagen.

## 9. Qualitätsstandard für Animationen

1. Jede Animation wird im echten Browser gesehen (Playwright, Frames an Anfang, Mitte, Ende und Übergängen). Geht das nicht, wird sie nicht als fertig gemeldet.
2. Geprüft wird: sauberes Pixelraster, Palette und Kontrast, Lesbarkeit, Timing und Easing, Schleifen ohne Sprung, Übergänge ohne Aufblitzen, richtige Ebenen, Verhalten auf Ei, Konsole, Handy hoch und quer, sinnvolle Dauer (überspringbar ab ~5 s).
3. Immer dabei: Fassung für „Bewegung reduzieren“, Akku-Schonung, Einhängen über das Vorrang-System, Stille bei Snake, Fokus, Intro und im Quest-Bereich.
4. Pro Animation ein Prüfprotokoll im Bericht (Datei, Auslöser, Rang, Dauer, gesehene Frames, Anpassungen, Offenes) und eine Doku-Zeile.

### Prüfprotokolle

| Nr. | Datei | Auslöser | Rang | Dauer | Gesehene Frames | Angepasst | Offen |
|---|---|---|---|---|---|---|---|
| B1 | `86-intro-vm.js`, `69-retro-pc-intro.css` | erster Start (`welcome` → `introNeeded`) | cover (Retro-PC, `rpcopen`) | ~12 s, überspringbar | 390×844, 844×390, 360×640 zu 0,25 / 0,9 / 2,6 / 5,2 / 7 / 9,5 / 12 / 14,5 s und Fertig-Bild; reduziert 0,3 / 1,5 s | Treiber-Absturz beim Fertig-Bild (Ei-Sprite ohne Farben) behoben; Balken als 20 Segmente statt Streifen (keine halben Blöcke); „SETUP“ auf eigene Zeile (brach bei 360 px mitten im Wort); VM-Fenster lässt unten Platz für „Überspringen“ (quer) | echtes Handy nicht geprüft; Töne nur am Rechner nicht hörbar geprüft |
| B2 | `86-intro-vm.js` (`introGo`), `69-retro-pc-intro.css` | „JETZT STARTEN“ | cover | 1,15 s Zoom + 0,16 s Blitz + 0,42 s Aufdecken | 390×844 zu 0,2 / 0,3 / 0,4 / 0,6 / 0,7 / 0,8 / 0,9 / 1,0 / 1,05 / 1,2 / 1,25 / 1,4 / 1,7 s; 844×390 bei 0,9 s; reduziert 0,12 / 0,6 s | Überblenden von Schrift über die App ersetzt durch eigene Phosphor-Schicht über allem; Zoom-Kurve gleichmäßiger und Blitz später, damit man das Hineinfahren sieht | echtes Handy (Leistung beim Skalieren) nicht geprüft |
| B3a | `69-retro-pc-updater.js` (`updBurn`), CSS dazu | Updater → „… BRENNT DEN CODE“ | cover | 0,9 s Einlegen + 7,2 s Brennen + 0,7 s Auswurf, überspringbar | 390×844 zu 0,15 / 0,45 / 0,8 / 1,5 / 3,5 / 6 / 8,3 / 8,7 / 9,1 s; 844×390 und 360×640 gleiche Zeiten; reduziert 0,2 / 0,9 s; Gehäuse-Ausschnitt einzeln vergrößert | Überspringen lag über der Prozentanzeige (Platz unten, quer oben); Code-Zeilen nur mit Zeichen, die die Tastatur hat | quer: Code-Fläche sehr flach (Tastatur nimmt die Höhe), Balken und Kopf sichtbar |
| B3b | `69-retro-pc-updater.js` (`updInstall`, `updReboot`) | „EINLEGEN & INSTALLIEREN“ | cover | 0,9 s + 5,6 s Installer + 1,9 s Neustart, überspringbar | 390×844, 844×390, 360×640 zu 0,3 / 0,8 / 1,5 / 3,5 / 6,2 / 7 / 7,6 / 8,2 / 9 s; reduziert 0,2 / 0,9 s | VM-Fenster nutzt die Intro-Stile (`.ivm` statt `#introvm`) | Pixelmonster unten links ist klein (34 px) |
| B3c | `69-retro-pc-updater.js` (`updSaverScene`) | erstes Update 1 / Wiedergabe Kapitel 1 | cover | 1,7 s Einschlafen + 5,2 s Schweben, Antippen oder Überspringen kürzt | 390×844, 844×390, 360×640 zu 10,5 / 12 / 14,2 / 15,5 s und Endkarte; reduziert Endkarte | Kurzfassung zeigte die Karte nicht (Rückgabewert) – behoben; Wortbruch in der Karte behoben | – |
| B4 | `69-retro-pc-updater.js` (`updStall`, `updHorse`, `updError`, `updPort`, `updPortEnd`), CSS dazu | Update 2 „EINLEGEN & INSTALLIEREN“ / Wiedergabe Kapitel 2 | cover | Installer 5,4 s bis 99 % + 1,8 s Hängen + 1,3 s Pferd + 1,6 s Fehler + 1,7 s Port, überspringbar | 390×844, 844×390, 360×640 zu 1,2 / 4 / 5,6 / 6,2 / 6,7 / 7,3 / 7,7 / 8 / 8,3 / 8,7 / 9,3 / 10,2 / 10,8 / 11,5 / 12,3 s und Endkarte; reduziert 0,2 / 0,9 s + Karte | Paket-Name brach mitten im Wort (jetzt zweizeilig); Fehlertext-Umbruch; Karte deckte das Pixelmonster (Karte eingerückt); quer: Karte lag über dem Port (Port links, Karte rechts) | Pferd im höchsten Punkt des Sprungs nicht einzeln abgefangen (Frames davor/danach geprüft) |
| B4b | `66-trojaner.js` (`trojanLcdDraw`) | Besuch des Trojaners im Display (Plan in `trojanTick`), DEV „Trojaner läuft“ | effect (nur wenn `vrMay('effect')`) | 2,6 s | Ei 390×844 zu 0,1 / 0,6 / 1,2 / 1,8 / 2,4 s | – | Konsole (Gehäuse) nicht einzeln angesehen |
| Q1 | `44-quests-clean.css` (`.qc-chk.qc-pop`, `.qc-bar`) | Haken/Zähler in der Clean-Ansicht antippen | keine Szene (kurzes Feedback im Reiter) | 0,35 s Haken-Puls, 0,4 s Balken | 390×844, 844×390, 360×640 je oben, nach dem Abhaken (0,12 s) und ganz unten; reduzierte Bewegung 390×844 | Querformat: Kopf einzeilig (Knöpfe neben dem Titel, Balken aus, Karten zweispaltig), Ungültige `font`-Kurzschreibweise ersetzt, Reiter-Symbol als Linie | Feinschliff in Q4 |
| Q2 | `44-quests-clean.css` (`.qc-chev`, Filterfeld) | Gruppe auf-/zuklappen, Filter öffnen | keine Szene | 0,2 s Pfeil-Drehung | 390×844, 844×390, 360×640: Standard, Filterfeld offen, Projekte, Fristen-Filter, Archiv, eingeklappte Gruppe; reduzierte Bewegung 360×640 | Knopf-Innenabstand (Reset war stärker), Querformat-Kopf: Knöpfe unter dem Titel | – |
| Q3 | `44-quests-clean.css` (`.qc-card.swiping`), `77-repeat-skip.js` | Clean-Karte nach links wischen | keine Szene | folgt dem Finger, 0,15 s zurück | 390×844 vor und nach dem Loslassen (Hinweis „Überspringen“ rechts, Karte danach gestrichelt „heute übersprungen“); Schonmodus + wenig Energie 390×844 und 360×640 (reduzierte Bewegung); 844×390 Kopf mit Schnellknöpfen | Abschnitts-Untertitel dürfen umbrechen, Platzhalter gekürzt, Knopf „Ruhetag“ bleibt beschriftet (an = gefüllt) | – |
| Q4 | `44-view-quests-clean.js` (`qcFocusBack`), `84-view-settings.js` | Schalter „Quest-Ansicht“, Tastatur-Abhaken | keine Szene | – | 390×844: Einstellungen Gerät & Display, Clean mit offenem Filterfeld, Bearbeiten-Modus, Fokus-Rahmen nach Enter; Messung aller Knöpfe (keiner unter 44 × 44 px) | Segment-Menü, Pillen und „Zurückholen“ auf 44 px; Fokus springt auf die Gruppe, wenn sie nach dem letzten Haken zuklappt | Wechsel mit PXY-Modus in S5 prüfen |
| S5a | `67-pxy-modus.js`, `67-pxy-modus.css` | PXY-Modus Ein/Aus (Funktionsmenü „PXY“, Leiste „PXY beenden“) | Umschalten ohne Animation (Übergang B6 folgt in S5b) | – | 390×844, 844×390, 360×640 + reduzierte Bewegung: Pixel-Reiter, Leiste, Shop, Clean-Quests im Modus | Kette/Aufdruck/Knöpfe am Gerät ausgeblendet, CD-Namen auf dunklem Grund | B5–B9 in S5b/S5c |
| B5 | `69-retro-pc-updater.js` (`updPxyScene`, `updPxyEnd`, `updCdDrive`), `69-retro-pc-updater.css` | nach Installation von Update 3 (einmal, `flags.cdScene`) / Wiedergabe / DEV | cover (Retro-PC) | 2,2 s Schrauben + 1,6 s Schublade, überspringbar | 390×844, 844×390, 360×640 zu 0,1 / 0,7 / 1,5 / 2,1 / 2,5 / 3 / 3,5 / 4,2 s + Karte; reduziert: gleich Karte, Laufwerk steht | Pixelmon stand erst klein über dem Gehäuse und war vom Monitor verdeckt – Szene jetzt groß im Schirm, kleines Laufwerk wächst gleichzeitig im Gehäuse; Text überlappte ÜBERSPRINGEN (nach oben); Karte gekürzt (360×640) | Karte bei 360×640 knapp über dem Schirmrand |
| B6–B8 | `67-pxy-modus.js` (`pxyBootPlay`), `67-pxy-modus.css` | PXY-Modus einschalten (Pixel-Reiter, Karte „PXY STARTEN“) | scene (`pxyBootOn` in `vrActive`) | 0,55 s Umbau, 2 s Hochfahren, 1,5 s Aufbau, 0,35 s Ausblenden; Antippen überspringt | 390×844 zu 0,15 / 0,35 / 0,6 / 1,1 / 1,8 / 2,6 / 3 / 3,4 / 3,8 / 4,3 / 4,8 s; reduziert: keine Szene | „X“ im Logo war ein Klecks (Glyphe 5 breit) | Aufgebautes Pixelmon steht mittig, im Zimmer danach an seinem Platz (weiches Einblenden) |
| CD | `67-pxy-modus.css` (`.cshell::before/::after`) | immer im PXY-Modus (Reiter-Leiste) | keine Szene (Dauer-Glanz) | 7 s Glanz-Umlauf, 2,6 s Glitzern | 390×844, 844×390, 360×640 (reduziert) je 0 / 0,7 / 1,4 s, doppelte Auflösung | Loch in der Mitte verkleinert (deckte das Reiter-Bild), Namen unter die CD | – |
| B9 | `67-pxy-gaming-room.js`, `67-pxy-modus.css` (`.pxyroom`) | Knopf „Gaming-Room“ in der PXY-Leiste | keine Szene (Display-Inhalt wie das Zimmer) | Schleife 9 s: 6 s zocken, 1,5 s jubeln oder ärgern (jede 3. Runde); 8 Bilder/s | 390×844, 844×390, 360×640 (reduziert: Standbild) je zocken / jubeln / ärgern, doppelte Auflösung; Bildschirm-Knopf gemessen (96 × 62 px, klein 86 × 55 px) | Ärger-Wolke war auf dunkler Wand kaum sichtbar (heller, mit Blitz) | Pixelmon schaut zum Betrachter statt zum Bildschirm (Sprite hat keine Seitenansicht) |
| B10 | `69-retro-pc-updater.js` (`updDpxScene`, `updDpxDraw`), `69-retro-pc-updater.css` (`.upddpx`) | nach Installation von Update 4 (einmal, `flags.dpxScene`) / Wiedergabe / DEV | cover (Retro-PC) | 2,4 s Scan + 2,8 s Drehung, überspringbar | 390×844, 844×390, 360×640 zu 0,3 / 1,2 / 2,2 / 2,7 / 3,3 / 3,9 / 4,6 / 5,6 s + Karte; reduziert: gleich die Karte | Figur war zu klein (Sprite-Pixel jetzt 2 × 2), Würfel-Licht erst dadurch sichtbar | Rückseite zeigt das gespiegelte Gesicht (Sprite hat keine Rückansicht), nur abgedunkelt |
| S7 | `69-retro-pc-updater.js` (`updFinaleScene`), `69-retro-pc-updater.css` (`.updfin*`) | nach Installation von Update 5 (einmal, `flags.finaleScene`) / Wiedergabe / DEV | cover (Retro-PC) | 1,1 s Bereit + 3,2 s Rätsel + 2,3 s Antwort/Port, überspringbar | 390×844, 844×390, 360×640 zu 0,5 / 1,5 / 2,6 / 3,9 / 4,6 / 5,3 / 6,2 / 7,2 s + Karte; reduziert: gleich die Karte | Pixelmon und Port saßen zu tief (leere Mitte im Hochformat), jetzt bei 26 % und größer; quer: Sprechblase rechts | B11 Ausbruch bleibt DEV (O7) |
| R1 | `66-holzpferd.js`, `66-holzpferd.css` | Holzpferd-Erscheinung (`horseTick`), DEV „Jetzt zeigen“ | effect (eigene Ruheregeln `horseQuiet`; nie Quest-Reiter, Spiele, Fokus, Snake, Intro, PXY, fremde Fenster) | 0,35 s Erscheinen, Wippen 1,6 s, sichtbar 8 s, 0,7 s Wegspringen | 390×844 Shop, Statistik/Gameboard, Pixel-Reiter, Fund-Toast, nach 8 s weg; 844×390 Shop (reduzierte Bewegung: steht still, verschwindet ohne Sprung) | Pferd lag über der Reiter-Leiste (Pixel-Reiter ist länger als der Schirm) – jetzt nur im sichtbaren Teil; verschwindet leise, wenn ein Fenster aufgeht oder der Ort wechselt | – |
| R1 | `66-build-log.js`, `69-retro-pc-logbuch.css` (`.rbuild`) | Sonntag ab 18 Uhr, Retro-PC-Desktop | keine Animation (ruhige Karte) | – | 390×844, 844×390 Desktop und Logbuch | Karte auf eine Zeile verkleinert (schob die Programme unter die Konsole) | – |

---

## 10. Offene Punkte

| Nr. | Frage / Punkt | Stand |
|---|---|---|
| O1 | Arbeitsmodus (Schnell oder Qualität) und Reihenfolge der Etappen | an Andi gefragt (05.12.2026) |
| O2 | Neue Retro-PC-Story und bestehendes Story-Buch (`S.story`, Episoden, Bücher) verknüpfen? Bis zur Antwort getrennt. | offen |
| O3 | G1: `GAME_META` zum gemeinsamen Register ausbauen statt ein zweites `GAME_REGISTRY` anzulegen | erledigt (v3.327): `gameRegistry()` wird aus `GAME_META`, `PXY_GAME_LIST` und `GAME_RETIRED` abgeleitet; entfernte Spiele stehen bewusst nicht in `GAME_META` (Medaillen, Spiel des Tages) |
| O4 | Gameboard und Medaillen: Medaillen auf der Gameboard-Karte zeigen? | entschieden (Andi, 05.12.2026): ja, Medaillen-Reihe bei den Minispielen bleibt |
| O5 | Basis: Die Arbeit setzt auf dem Stand der noch nicht gemergten Minispiel-Überarbeitung (v3.322) auf. Wird die vorher geändert, muss nachgezogen werden. | Hinweis |
| O6 | `docs/23-patch-abbau.md` fehlt im Repo, obwohl der Changelog sie nennt | Hinweis |
| O7 | Ausbruch für normale Spieler (Kapitel 5) | bewusst nur DEV, später entscheiden |
| O8 | Übergang bis S4: Update 2 installierte normal und öffnete dabei den Port. Seit v3.326 scheitert es mit Trojaner-Szene und zählt trotzdem als erledigt (`fw.ver = 2`, „BESCHÄDIGT“). | erledigt (S4) |
| O9 | Schreibweise „Pixel OS“ oder „PIXEL-OS“ | entschieden (Andi, 05.12.2026): **„Pixel OS“** überall; in Großbuchstaben-Schirmen (Retro-PC, Pixelschrift) „PIXEL OS“. Umgesetzt v3.342. |
| O10 | Spieler mit Update 1 hatten den Port schon. Bei ihrem Update 2 läuft später (S4) trotzdem die Trojaner-Szene, der Port ist dann schon offen. | Hinweis (S1) |
| O11 | Retro-PC im Querformat: Die untere Leiste mit der Plakette ist ausgeblendet (war schon vor v3.323 so). Seit v3.325 wird sie während einer Update-Szene schmal gezeigt, damit man die Laufwerke sieht. | teilweise |
| O12 | Seit v3.325 ist der Datenträger immer eine 5¼″-Diskette (das Update läuft am Retro-PC). Die Pixel-Kassette der Konsole entfällt dafür. | Hinweis (S3) |
