# Konzept: Nächste Features (Stand v3.176, KONZEPT – noch kein Code)

> Ausgearbeitet aus Andis Notizen vom 29.11.2026, **Antworten eingearbeitet** (2. und 3. Runde, 29.11.2026). Alle Fragen sind entschieden (B2 nach Vorschlag).
> Diese Datei sammelt alles zu den fünf Ideen: Ablauf, Regeln, Spielstand, Einhängepunkte, Grenzfälle, Tests.
> ✅ = entschieden · **❓** = noch offen (Vorschlag steht dabei; ohne Antwort gilt der Vorschlag).

**Übersicht**

| # | Feature | Status | Größe | Baut auf |
|---|---|---|---|---|
| A | Pixel-Update (Kassette / Mini-Diskette, Virus-Flackern) | ✅ Schritt 1 v3.184 (Logik, Fenster, Flackern) + Schritt 2 v3.186 (Brennen, Einstecken, Installationsbildschirm) + Schritt 3 v3.187 (Shop, Rucksack, Erfolge, Hilfe) – **fertig** | groß | Quests, Shop, Stufen, LCD |
| B | Soundkatalog erweitern + Ruhe-Regel | ✅ v3.180 (Ruhezone, Pegel, weicher Klang) + v3.181 (neue Geräusche, Abwechslung, Prüfliste); offen: Wetter-Umgebungsgeräusche | mittel | `31-audio.js`, `64` (PSND), `99-pixel-life.js` |
| C | Ausflug in die App-Welt (Magischer Port) – **Überarbeitung** | ✅ **gebaut in v3.177/v3.178** (+ Alltagsszenen draußen, Fenster-Mitfahren, Enterhaken; Doku `docs/12-welt-ausflug.md`), Gerätetest offen | mittel–groß | `65-welt-ausflug.js` |
| D | Polaroid-Überraschungsfoto | ✅ **gebaut in v3.182** + Variante „Mich juckt's“, auch draußen | mittel | Kamera (`fx-spiegel`), Fotos, Tagebuch |
| E | Golf als Beschäftigung während des Ausflugs | ✅ **gebaut in v3.179** (Runde ca. 30–40 s statt 1,5–2,5 Min.) | klein–mittel | C |

**Empfohlene Reihenfolge:** C (Grundgerüst „Leben draußen“) → E (erste Beschäftigung draußen) → B (Ruhe-Regel zuerst) → D → A (in 3 Schritten).

**Gilt für alle fünf (Projektregeln):**
- Alles im Pixelstil, keine Emojis in der Pixelwelt und in Fenster-Überschriften, nichts Urheberrechtliches.
- Knopffarben: grün = Bestätigen, rot = Löschen/Wegwerfen, neutral = Abbrechen.
- **Quests sind der wichtigere Teil:** Kein Feature darf Quests blockieren, verlangsamen oder beim Bearbeiten stören.
- Jede Aktion wird geloggt (`track(...)`/Ereignis) und ist auswertbar; neue Felder über `defaultState()` + `MIGRATIONS` + `SCHEMA_V`.
- Jede Animation ist im versteckten DEV-Pult einzeln startbar, respektiert „Bewegung reduzieren“ und ruht bei Schlaf, Fokus, Pause, Reise, Tod.
- Kein schnelles Blinken/Flackern über 3 Wechsel pro Sekunde (Lichtempfindlichkeit).
- Tests gehören dazu, Version +0.01 je Änderung, Doku im selben Schritt.

---

## A. Pixel-Update – „Pixel-OS braucht ein Update“

### Idee in einem Satz
Das **Gerät** (Konsole bzw. Ei) braucht während der Entwicklung des Pixelmonsters **5 Updates**. Den **Programmcode** sammelt man durch Quests, einen **leeren Datenträger** kauft man im Shop, das **Pixelmonster hilft** und brennt den Code darauf. Danach steckt man ihn ein und sieht einen **Installationsbildschirm im XP-Stil**. Ein installiertes Update verhindert den Virus. Wer ein fälliges Update zu lange nicht installiert, bekommt ein **Virus-Flackern** auf dem Bildschirm des Geräts.

### Entschieden ✅
- ✅ **Nutzen eines Updates:** Es schützt vor dem Virus. Mehr braucht es für den Anfang nicht (Freischaltungen/Boni können später dazukommen).
- ✅ **Virus = nur Optik.** Keine Folgen für Laune, XP, Entwicklung oder Gesundheit.
- ✅ **Virus (erste Version) = dauerhaftes Flackern** auf dem Bildschirm von Konsole bzw. Ei, „nicht zu viel und nicht zu wenig“ (siehe unten).
- ✅ **Fälligkeit:** beim Erreichen von **Stufe 2, 4, 6, 8, 9**, Schonfrist **3 Tage**.
- ✅ **Das Update gehört zum Gerät**, nicht zum Pixelmonster. Das Pixelmonster hilft nur beim Brennen. Ein neues Ei startet also mit dem Gerät, wie es ist. Bereits installierte Updates bleiben.

### Fälligkeit genau (Gerät-Logik)
- Das Gerät hat eine Version `S.fw.ver` (0–5). Update Nr. *n* wird fällig, sobald **irgendein** Pixelmonster die passende Stufe erreicht (*n* = 1…5 ↔ Stufe 2, 4, 6, 8, 9) **und** das Gerät noch unter Version *n* ist.
- Beispiel: Das erste Pixelmonster stirbt auf Stufe 5 (Gerät v2). Das neue Ei braucht bis Stufe 6 nichts, dann wird Update 3 fällig.
- Hat das Gerät alle 5 Updates, ist die Funktion erledigt. Danach gibt es nur noch die Anzeige „Pixel OS v5.0“ und einen Erfolg.
- Es ist immer nur **ein** Update gleichzeitig fällig. Springt ein Monster über zwei Stufen, folgt das nächste Update direkt nach der Installation.
- Die Schonfrist (3 Tage) läuft ab Fälligkeit. Urlaubs-/Pausenmodus hält sie an.
- Gehäuse-Wechsel (Ei ↔ Konsole) ändert nichts an der Version. Es ist „dasselbe Gerät in anderer Form“, nur der Datenträger sieht anders aus.

### Datenträger je Gehäuse (`S.settings.frame`)

| Gehäuse | Datenträger | Steckplatz (Animation) |
|---|---|---|
| `console` | **Pixel-Kassette** (Modul wie bei einer Handheld-Konsole) | oben in den Schacht |
| `egg` | **Mini-Diskette** | seitlicher Schlitz am Ei |

### Programmcode durch Quests
- ✅ **Code wird von Anfang an gesammelt** (auf Vorrat, gehört zum Gerät). Beim Brennen werden die benötigten Zeilen verbraucht, der Rest bleibt für das nächste Update. Wer fleißig ist, muss bei Fälligkeit oft nur noch den Datenträger kaufen.
- Zeilen je Quest (Startwerte): leicht 1, mittel 2, schwer 3, Boss besiegt +5, Gegner widerstanden 1.
- Bedarf: v1 = 10, v2 = 20, v3 = 30, v4 = 40, v5 = 50 Zeilen. Anzeige „CODE 14/20“ im Update-Fenster.
- ✅ **A3:** nur Gesamtmenge, nicht an Kategorien gebunden.

### Leerer Datenträger im Shop
- Shop → **Gerät**, nur kaufbar, wenn ein Update fällig ist; höchstens einer in der Tasche.
- ✅ Preise: 80 / 120 / 160 / 200 / 250 Münzen (seit v3.343: 80 / 120 / 130 / 150 / 170).

### Brennen (Pixelmonster hilft, LCD, ca. 8–10 s)
1. Code voll **und** leerer Datenträger vorhanden → Symbol im Zimmer wird grün: „Bereit zum Brennen“.
2. Antippen: Pixelmonster holt eine Mini-Tastatur, tippt, grüne Codezeilen laufen über einen kleinen Monitor.
3. Datenträger in den Brenner, LED rot → grün, Pixel-Fortschrittsbalken.
4. Pixelmonster pustet darauf (Retro-Gag) und gibt ihn uns: „Update 2.0 fertig!“ → er liegt in der Tasche als „bereit“.

### Installieren
- Auswählen: Symbol im Zimmer (dieselbe Stelle) **und** Rucksack mit Knopf „Einstecken“ (grün). ✅
- Einsteck-Animation außen am Gehäuse (Konsole von oben, Ei seitlich), Klick, kurzes Wackeln.
- **Installationsbildschirm** im LCD (6–8 s): **selbst gezeichnete** grüne Pixel-Hügel, blauer Himmel, weiße Pixelwolken. Das ist eine Anspielung, kein Nachbau des bekannten Fotos und ohne fremdes Logo. Dazu „Pixel OS“ plus Version, der typische Balken mit 3 wandernden Blöcken, dann Prozentbalken und Sprüche wie „Treiber für Kuscheln werden installiert …“. Zum Schluss Neustart, das Pixelmonster streckt sich.
- Ein laufendes Virus-Flackern endet mit der Installation (kurze „Bildschirm wird wieder klar“-Szene).

### Virus-Flackern (erste Version)
- **Wo:** nur auf dem Bildschirm des Geräts (LCD-Fläche in Konsole/Ei), nicht in der restlichen App, nicht auf dem Quest-Reiter. Im Pixel-Reiter sichtbar, solange der Virus aktiv ist.
- **Wie („nicht zu viel, nicht zu wenig“, Startwerte zum Einstellen):**
  - Grundzustand: leichtes, ruhiges Bildrauschen bzw. Scanlinien über dem LCD (ca. 8–12 % Deckkraft), dauerhaft.
  - Alle 4–8 s (zufällig) ein kurzer Störer von 0,15–0,4 s: Zeile verrutscht, Farbe kippt, ein paar Glitch-Pixel, Bild flackert kurz dunkler.
  - Nie mehr als 3 Wechsel pro Sekunde, keine Vollbild-Blitze.
  - Bei „Bewegung reduzieren“: nur das ruhige Rauschen, Störer stark gedämpft (kein Verrutschen, nur leichte Helligkeitswelle).
- Alle Werte in einer Tabelle `FW_VIRUS_CFG`, damit man sie am Handy feinjustieren kann.
- Ausblick (später, nicht jetzt): Steigerung über die Tage (Käfer, Zeichensalat, Virus-Wurm als Höhepunkt).
- ✅ **Das Pixelmonster bemerkt den Virus:** selten (z. B. höchstens 2× am Tag) schaut es genervt oder sagt einen Satz wie „Mein Bild flimmert … Update?“. Nicht in der Ruhezone und nicht draußen beim Ausflug.

### Grenzfälle
- Tod während der Fälligkeit: Fälligkeit und gesammelter Code bleiben (gehören zum Gerät), der Datenträger bleibt in der Tasche.
- Rückentwicklung: installierte Updates bleiben, nichts wird doppelt fällig.
- **Migration:** Beim Einführen bekommt das Gerät die Updates passend zur höchsten Stufe des aktuellen Monsters **geschenkt**, damit niemand sofort einen Virus hat.
- Reise/Ausflug/DEV-Animation: Flackern pausiert, solange das LCD etwas anderes zeigt.

### Spielstand (Entwurf)
```js
S.fw = { ver: 0, due: 0, dueAt: 0, code: 0, virusSince: 0 }   // je Gerät (Spielstand), nicht je Pixelmonster
// due = Nummer des fälligen Updates (0 = keins), dueAt = Zeitpunkt der Fälligkeit, code = gesammelte Zeilen (Vorrat, läuft von Anfang an)
Tasche: 'fw_blank' (leer), 'fw_ready' (gebrannt, mit Version)
Ereignisse: fw_due, fw_code, fw_buy, fw_burn, fw_install, virus_on, virus_off
```
Einhängepunkte (klein, ohne Wrapper): Stufenaufstieg (`33-simulation-xp.js`), Quest-Nachmeldungen/`grantHabit`, Shop-Daten (`12`), Zimmer-Symbol + Tippen und LCD-Overlay fürs Flackern (`34-lcd.js`), Tasche (`useSpecial`), neue Datei `src/js/66-pixel-update.js`.

### Tests (Plan)
Fälligkeit je Stufe und Geräteversion; neues Ei erbt die Geräteversion; Schonfrist läuft/pausiert; Code-Zuwachs; Brennen nur mit Code + Datenträger; Gehäusewechsel ändert nur die Optik; Installation beendet den Virus; Migration verschenkt Updates; Flackern nie auf dem Quest-Reiter; Flackern-Takt ≤ 3/s.

### Umsetzung in Schritten
1. ✅ v3.184: Logik + Fenster + Virus-Flackern (schlicht). Abweichung: Der leere Datenträger wird vorerst **im Update-Fenster** gekauft (nicht im Shop-Reiter) und liegt in `S.fw.blank` statt im Rucksack – Shop-Eintrag/Rucksack kommen in Schritt 3.
2. ✅ v3.186: Brennen + Einstecken + Installationsbildschirm
3. ✅ v3.187: Shop-Feld, Rucksack, Erfolge, Hilfe. Später optional: Virus-Steigerung über die Tage, Brenner-Upgrade.

---

## B. Soundkatalog erweitern + Ruhe-Regel

### Bestand (v3.172)
- `sfx()` in `31-audio.js`: ca. 53 Effekte. Pixelmonster-Geräusche `PSND`/`PS` in `64-help-permissions-sounds.js`: 12 schaltbare Gruppen. Bremse gegen Übereinanderliegen: `_sndLast`, `lifeQuiet()`.
- Auf dem Quest-Reiter spielen viele Taps `sfx('sel')`/`sfx('ok')` (`44-view-quests.js`, ca. 13 Stellen).

### Ruhe-Regel (✅ gebaut in v3.180: `soundQuiet`, `SFX_LEVEL`, `SFX_SOFT`, `PS_LEVEL`, Einstellung „Ruhe beim Bearbeiten“)
- **Ruhezone:** Quest-Reiter und alle Bearbeitungsfenster (Quest anlegen/ändern, Tagebuch schreiben, Kategorien, Texteingaben). Dort gibt es keine Pixelmonster-, Zufalls- und Dauergeräusche und keine Musik-Wechsel. Statt Klick-Tönen kommt eine kurze **Vibration**.
- ✅ **Abhaken einer Quest:** Es bleibt ein Erfolgston, aber **leiser** als heute (eigene, gedämpfte Variante, abschaltbar).
- Technisch: eine zentrale Prüfung `soundQuiet()` in `sfx()`/`psnd()` mit Ausnahmeliste. Neue Einstellung „Ruhe beim Bearbeiten“ (Standard: an).
- ✅ **B2 (Vorschlag übernommen):** Ruhezone nur beim Bearbeiten und auf dem Quest-Reiter, nicht beim Lesen.

### Neue Sounds (Kandidaten, live in 8 Bit erzeugt)
| Bereich | Neue Geräusche |
|---|---|
| Bedürfnisse | Magenknurren, trockenes Schmatzen, Seufzen (Langeweile), Jubel-Quietschen, Schluckauf |
| Alltagsgesten | Gähnen-Varianten, Kaffee schlürfen, Tänzchen-Jingle, Strecken mit Knacken, Pfeifen, Summen |
| Ei | Wackeln, Klopfen von innen, Knistern vor dem Schlüpfen |
| Zimmer / Ausflug | Licht-Schalter, Tür knarrt, Tapsen auf Flächen, Plumps beim Sprung, leises Hochziehen an Kanten |
| Garten | Gießen-Plätschern, Ernte-Plopp, Wachsen-Glitzer |
| Wetter | Wind, Vögel morgens, Grillen nachts (sehr leise) |
| Neue Features | Brennen (Datenband-Pfeifen), Installations-Jingle, Virus-Knistern (sehr leise, selten), Polaroid (Klick, Surren, Ausgabe), Golf (Schwung, Klock, Rollen, Einlochen-Plopp) |

- ✅ **Häufige Geräusche chilliger und leiser** (Andi, 29.11.): Alles, was oft kommt (Tapsen, Klicks/`sel`, Schmatzen, Fliegen, Schnarchen, Alltagsgesten, Laufen), wird leiser (Startwert ca. −40 % gegenüber heute), weicher (Dreieck/Sinus statt hartem Rechteck, sanfter Ein-/Ausklang, Tiefpass) und etwas seltener. Laut und markant bleiben nur seltene Ereignisse (Schlüpfen, Entwicklung, Update, Erfolg). Umsetzung zentral über eine Lautstärke-Stufe je Geräusch (`quiet`/`normal`/`event`), nicht an jeder Aufrufstelle.
- Jedes Geräusch bekommt 2–3 Varianten plus Tonhöhen-Streuung. Die Lautstärke ist gestaffelt: Umgebung < Alltag < Aktionen < Ereignisse. Hintergrundgeräusche gibt es nur selten und nur, wenn die App sichtbar ist.
- Ausflug-Geräusche (C/E) folgen der Ruhe-Regel: Ist man auf dem Quest-Reiter, läuft das Pixelmonster dort **stumm** herum.
- **Prüfliste „Wo fehlt noch ein Ton?“** (Stand v3.181, aus dem Code gezählt: `sfx(`-Aufrufe je Datei, Stichproben im Browser):

| Bereich | Stand | Ergebnis |
|---|---|---|
| Pflege (Füttern, Baden, Häufchen, Medizin) – `35`, `46` | 18 + 20 Aufrufe | ✅ passt (jetzt leiser/weicher) |
| Licht an/aus – `35 toggleLight` | war Standard-Klick | ✅ neu: `switch` (Klick-Klack) |
| Ei antippen – `34 onLcdDown` | war Standard-Klick | ✅ neu: Klopfen von innen (`knock`), < 1 Min. vor dem Schlüpfen Knistern (`crackle`), Gruppe „Ei“ |
| Bedürfnisse (Hunger, Laune, Energie) – `62 needTalk` | nur Spruch | ✅ neu: Magenknurren, Seufzen, Gähnen (Gruppe „Bedürfnisse“, nur im Pixel-Reiter) |
| Garten gießen / pflanzen – `52` | Standard-OK | ✅ neu: `water` (Plätschern), `pluck` (Erde); Ernte bleibt Fanfare |
| Magischer Port – `65` | Bling | ✅ neu: Tür knarrt beim Öffnen und Schließen (`creak`) |
| Shop, Look-Editor, Rucksack – `80`, `82`, `81` | 9 / 12 / vorhanden | ✅ passt |
| Minispiele, Arena – `85`, `45` | vorhanden | ✅ passt |
| Quests – `44` | 13 Klick-Töne | ✅ Ruhezone: Vibration statt Ton, Abhaken leise |
| Polaroid, Pixel-Update | – | ⏳ kommt mit den Features (D, A) |
| Wetter draußen (Wind, Vögel, Grillen) | `amb-*` | ✅ v3.197 (Ausflug, `walkAmbTick`) |
- ✅ **B3:** siehe oben – die häufigen Geräusche allgemein ruhiger machen.

### Tests (Plan)
`soundQuiet()` in der Ruhezone (außer Ausnahmen); leiser Abhak-Ton; neue PSND-Gruppen haben Schalter + Vorschau.

---

## C. Ausflug in die App-Welt („Leben draußen“) – Überarbeitung des Magischen Ports

> v3.172 enthält schon einen ersten Prototyp (`docs/12-welt-ausflug.md`: Tür im Zimmer, Figur läuft auf Oberkanten, 10 Min., Schließen-Knopf). Laut Andi ist er **noch ungetestet und nicht durchdacht**. Dieser Abschnitt ist das neue Zielbild, der Prototyp wird dahin umgebaut.

### Zielbild ✅
- Das Pixelmonster geht durch die Tür hinaus und **bewegt sich frei in der App**, auf allen Reitern.
- Es **interagiert ein wenig mit der Umgebung** und sucht sich **Stellen, an denen Stehen Sinn ergibt**.
- **Alles bleibt bedienbar:** Quests abhaken, scrollen, tippen, Fenster öffnen. Das Pixelmonster **stört nicht**.
- **Nur passende Animationen:** Alltagsszenen ja, unpassende (große DEV-/Display-Effekte, Chaos, Zimmer-Szenen) nein.
- „Gib ihm Leben außerhalb“: Es soll wirken, als würde sich das Pixelmonster **selbst beschäftigen**.
- Dauer: höchstens 10 Minuten (wie gehabt), Schließen-Knopf im Zimmer.

### 1. Stehpunkte („wo darf es stehen?“)
Statt „jede Oberkante“ bekommt jede Fläche einen **Typ**, und das Pixelmonster wählt nach Sinn:

| Stehpunkt | Beispiele | Was es dort gern tut |
|---|---|---|
| **Boden** (breite Oberkanten) | Panels, Quest-Karten, Banner, Tab-Leiste | laufen, Kaffeepause, Tänzchen, Nickerchen |
| **Kante** (Ecke/Rand einer Fläche) | Rand eines Panels, Ecke einer Karte | sitzen und Beine baumeln lassen, runterschauen |
| **Sockel** (kleine Erhöhung) | Knöpfe, Münzanzeige, Online-Punkt | draufstellen, umschauen, winken |
| **Aussichtspunkt** (oben am Bildschirm) | Kopfzeile, Konsolenrahmen oben | in die Ferne schauen, gähnen |
| **Versteck** (hinter etwas) | zwischen zwei Panels, hinter der Tab-Leiste | kurz verschwinden, Kopf rausstrecken |

- Stehpunkte werden aus den sichtbaren Elementen berechnet (wie heute `WALK_SEL`, aber mit Typ und Gewicht) und laufend neu gemessen, damit die Figur mit dem Inhalt mitscrollt.
- **Tabu-Bereiche** (dort steht es nie, läuft auch nicht drüber): Eingabefelder, offene Tastatur, Checkboxen/Abhak-Knöpfe der Quests, Bereiche mit dem Finger darauf. Die Figur soll nie das verdecken, was man gerade bedienen will.
- **Dem Finger ausweichen:** Tippt oder scrollt man nah an der Figur, macht sie einen kleinen Hüpfer zur Seite. Sie ist ohnehin nicht anfassbar (siehe 3), aber man sieht dann besser, was darunter ist.

### 2. Interaktion mit der Umgebung (kleine Gesten, ohne Folgen für die Bedienung)
- Steht es auf einem Knopf: Der Knopf wird sichtbar etwas eingedrückt (nur Optik, löst nichts aus). Das gibt es schon.
- Auf der Münzanzeige: zählt mit dem Finger, freut sich.
- An einer Quest-Karte: lehnt sich an, schaut neugierig hoch.
- **Reagiert auf uns:** Wir haken eine Quest ab → es jubelt kurz dort, wo es gerade ist. Wir scrollen schnell → es hält sich fest bzw. rutscht und fängt sich. Reiterwechsel → es fällt bzw. hüpft auf die neue Seite.
- Öffnet sich ein Fenster: Heute liegt die Figur **hinter dem Fenster** (z-index 30 < 50).
- ✅ **C3:** Es darf sich (erstmal) auch auf die **Oberkante eines offenen Fensters** setzen bzw. dort stehen. Dafür liegt die Figur kurz über der Fensterebene, bleibt aber durchlässig (`pointer-events: none`) und meidet die Titelzeile mit dem X sowie alle Eingabefelder. Schließt sich das Fenster, fällt bzw. hüpft es auf die nächste Fläche.

### 3. Nicht stören (Pflicht)
- Eine Zeichenfläche über der App mit `pointer-events: none`. Kein Tipp, kein Scroll wird abgefangen.
- ✅ **Figur draußen nicht antippbar**, damit sie keine Knöpfe darunter verdeckt. Antippen gibt es nur im Zimmer. Der Jubel-Hüpfer beim Antippen aus dem Prototyp wird entfernt. *(Ausnahme seit v3.239 auf Andis Wunsch: längeres Halten auf der Figur nimmt sie hoch, siehe `docs/12-welt-ausflug.md`.)*
- Stumm in der Ruhezone (B), sonst nur leise Tapser und Hüpfer.
- Keine Fenster, keine Toasts, die Bedienung unterbrechen. Höchstens eine kleine Sprechblase neben der Figur, ohne Berührung.
- Leistung: nur `requestAnimationFrame`, Pause bei `document.hidden`, Messen der Flächen gedrosselt.

### 4. Welche Animationen draußen? (feste Liste)
- **Erlaubt (Alltag draußen):** laufen, hüpfen, sitzen mit Baumelbeinen, umschauen, winken, gähnen, strecken, Kaffeepause, Tänzchen, Nickerchen, Pfeifen, sich kratzen, Schmetterling hinterherschauen, **Golf (E)**, später weitere Beschäftigungen.
- **Gesperrt:** alle großen DEV-/Display-Effekte (Gewitter, Wurm, Illuminati, Aurora, Chaos), Zimmer-Szenen, Polaroid (D) und Virus-Höhepunkte. Das Virus-Flackern (A) im LCD darf weiterlaufen, das Zimmer ist ja leer.
- Technisch: eine Liste `WALK_ACTS` (nicht „alles außer …“), damit neue Effekte nicht aus Versehen draußen laufen. `pfxCanRun()`/`lifeBusy()`-Sperre bleibt.

### 5. Ablauf eines Ausflugs (Beispiel 10 Min.)
Raus durch die Tür → umschauen → läuft zu einem Aussichtspunkt → sitzt auf einer Kante → reagiert auf eine abgehakte Quest → spielt eine Runde Golf (E) → Nickerchen auf einem breiten Panel → bei „Schließen“ bzw. Zeitende zurück zur Tür. Die Auswahl ist zufällig gewichtet, keine Wiederholung direkt hintereinander, Energie/Laune beeinflussen die Wahl (müde → mehr Sitzen/Nickerchen).

### Offen aus dem Prototyp
Test am Handy, automatische Tests, Hilfe/FAQ, Hinweis beim ersten Mal, Einstellung zum Abschalten, Erfolge.

---

## D. Polaroid-Überraschungsfoto (✅ gebaut in v3.182, `src/js/99-polaroid.js`)

**Umsetzung (v3.182):** zwei Varianten, zusammen höchstens 1× am Tag (8–22 Uhr, gute Laune, nur im Pixel-Reiter bzw. draußen auf einer Fläche ab 80 px), Chance 4 % pro Minute, Einstellung „Polaroid-Überraschungen“.
- **Foto von dir** (`polaroid-snap`, 5,4 s): weiße Sofortbildkamera mit Regenbogen-Streifen vors Gesicht → Klick → Vollbild-Blitz → Foto surrt heraus, wird gewedelt, überreicht. Mit Kamera-Freigabe echtes Frontkamera-Foto (gespiegelt, warmer Farbstich, Vignette), sonst ein plumpes Pixel-Strichmännchen in 5 Varianten (normal, Sonnenbrille, verwackelt, halb im Bild, Daumen vor der Linse) mit passendem Spruch.
- **„Mich juckt's“** (Andis Idee, `polaroid-itch`, 6,2 s): Pixelmon fragt erst („Kannst du mal gucken?“ – Lieber nicht / Ja, zeig her). Nur bei Ja: dreht sich zur Seite, Kamera hinterm Po, wackelt, rote Wangen, Blitz, dreht sich verlegen zurück und reicht ein Obst-Foto mit Haar (Banane, Pfirsich, Birne – nie zweimal dasselbe hintereinander).
- **Sofortbild-Karte:** entwickelt sich in ~3 s von dunkel zu bunt, leicht schräg; **wegwischen** (zur Seite ziehen) oder Knöpfe „Wegwerfen“ (rot) / „Ins Tagebuch“ (grün).
- **Kommentare danach:** gespeichert/weggewischt je eigene Sprüche. „Mich juckt's“ weggewischt: „Und?! Ist da was?“ → „Ein HAAR?! … *zupf* … AUA!“ → „Danke. Das bleibt unter uns, ja?“. Ins Tagebuch: „NEIN! Doch nicht ins Tagebuch!!“ → „… na gut. Aber nur, weil du's bist.“
- **Reaktionsfoto (v3.183, Andis Wunsch):** Beim **ersten** „Mich juckt's“ **mit** Kamera-Freigabe (auch wenn die Animation vorher schon ohne Freigabe kam) läuft die Frontkamera mit, während sich das Obst-Foto entwickelt, und knipst nach ~2,3 s dein Gesicht (Kamera danach sofort aus). Nach dem Wegwischen/Speichern des Obst-Fotos: „Hehe … und weißt du was?“ → zweite Karte mit deinem Gesicht („Erwischt beim Gucken!“), ebenfalls wegwischen oder ins Tagebuch; danach die Haar-Kommentare. Merker `S.pol.react` wird erst gesetzt, wenn wirklich geknipst wurde. Im DEV-Pult jedes Mal.
- **Draußen** (Magischer Port): dieselben Animationen auf der Figur (`walkScene` mit der PFX-Def), danach dieselbe Karte; Fallen/Fenster/Heimweg brechen ab (keine Karte).
- **DEV-Pult:** Zeile „📸 Polaroid“ / „🍑 Mich juckt's“ (drinnen), im Reiter „Draußen“ zwei Kacheln.
- Ereignisse: `polaroid_shot`, `polaroid_itch` (yes 0/1), `polaroid_done` (how: swipe/toss/save). Tests: `tests/polaroid.test.js`.

---

**Ursprüngliches Konzept:**

### Ablauf (ca. 6 s)
1. Pixelmonster holt eine **Pixel-Sofortbildkamera** hervor und richtet sie auf uns.
2. „Bitte lächeln!“ / Zwinkern, Klick.
3. **Blitz über den ganzen Handybildschirm:** weißes Vollbild, ca. 0,15 s hell, ca. 0,4 s ausblenden. Ohne Berührung (`pointer-events: none`). Bei „Bewegung reduzieren“ nur sanftes Aufhellen.
4. Surren, das Sofortbild kommt heraus, Pixelmonster wedelt damit, das Bild entwickelt sich.
5. Fenster mit dem Foto im weißen Rahmen, „Geknipst von {Name} · Datum“. Knöpfe: **„Ins Tagebuch“** (grün) · **„Wegwerfen“** (rot) · **„Schließen“** (neutral).

### Bildinhalt ✅
- ✅ **Mit Kamera-Berechtigung:** echtes Foto mit der **Frontkamera** im Blitz-Moment (Kamera startet beim Hervorholen und geht danach sofort aus; Code aus `fx-spiegel` als gemeinsamer Helfer).
- ✅ **Ohne Berechtigung:** ein ganz **plumpes Strichmännchen** im Bild.
- Datenschutz: Das Bild bleibt auf dem Gerät und wird nur bei „Ins Tagebuch“ gespeichert. Android zeigt beim Kamerastart kurz den grünen Punkt.
- ✅ **Echtes Foto** (nicht verpixelt) im Sofortbild-Rahmen, leichter Polaroid-Farbstich.
- ✅ **Kein eigener Kamera-Schalter:** Ist die Kamera-Berechtigung erteilt, wird sie für die Überraschung genutzt.
- ✅ **Einstellung zum Abschalten:** In den Einstellungen lässt sich **diese Animation** ausdrücklich ausschalten („Polaroid-Überraschung“, Standard: an). Dann gibt es weder Kamera noch Strichmännchen.

### Wann? ✅
- Nur als **seltene Überraschung von selbst** (max. 1×/Tag, ca. 2–3×/Woche), nur im Pixel-Reiter, Pixelmonster wach und gut gelaunt, nicht nachts, nicht während Ausflug/DEV-Animation/Fenster. Zum Testen im DEV-Pult startbar.
- Kein zusätzlicher Knopf zum Selbstauslösen (so verstanden aus „keinen zusätzlichen Schalter“ – bei Bedarf später ergänzen).
- „Schließen“ ohne Speichern = Foto ist weg (wie „Wegwerfen“, nur ohne Rückfrage).

### Technik / Tests
Speichern über `S.photos` (Tagebuch-Flag, IDB-Modus). Ereignisse `polaroid_shot/_saved/_tossed`, Erfolg „Schnappschuss!“.
Tests: Strichmännchen ohne Berechtigung; Speichern legt Tagebuch-Foto an; Wegwerfen speichert nichts; Kamera nach Ende/Abbruch aus; Blitz respektiert „Bewegung reduzieren“.

---

## E. Golf – Beschäftigung während des Ausflugs

### Entschieden ✅
- ✅ **Kein Spiel**, keine Punkte, keine Steuerung: eine **Animation**, die während der normalen Bedienung läuft. Das Pixelmonster beschäftigt sich auf seinem Ausflug **selbst**.
- ✅ Es startet **von selbst** als eine der Beschäftigungen draußen (Liste `WALK_ACTS`, siehe C4). Kein eigener Knopf.
- ✅ Beim Golf darf sich das Pixelmonster **kreuz und quer** bewegen (nicht an Stehpunkte gebunden, es läuft bzw. „schwebt“ frei über den Bildschirm).
- Zählt in die 10 Minuten des Ausflugs, eigene Belohnung gibt es keine (der Ausflug belohnt).

### Ablauf (spartanisch, erste Version)
- Pixelmonster holt **Schläger und Ball** hervor. **5 Löcher** nacheinander:
  1. Loch erscheint: **halbtransparentes** grünes Oval (ca. 40–50 %) mit Fähnchen, ploppt auf.
  2. Pixelmonster läuft (frei) zum Ball, zielt kurz, schwingt, der Ball fliegt im Bogen bzw. rollt **ins Loch**, Plopp, Fähnchen wackelt.
  3. Loch schließt sich, das nächste öffnet sich woanders.
- Nach Loch 5: Pixelmonster jubelt kurz, steckt alles weg und macht mit dem normalen Ausflug weiter.
- Jeder Schlag trifft (erste Version). Dauer einer Runde ca. 1,5–2,5 Min.

### Positionen der Löcher
- Löcher 1–4 in vier Randbereichen (oben links, oben rechts, unten rechts, unten links) in **zufälliger Reihenfolge**, Position im Bereich zufällig. Loch 5 **ungefähr mittig** mit Zufall. So entsteht kein Muster, aber alles ist verteilt.
- Mindestabstand zum vorigen Loch und zum Rand, nicht auf der Tab-Leiste.
- Fest am Bildschirm (scrollt nicht mit). Ball und Figur bewegen sich in Bildschirm-Koordinaten.

### Nicht stören
Gleiche Zeichenfläche wie C (`pointer-events: none`), alles durchsichtig genug zum Weiterlesen. Golf pausiert hinter offenen Fenstern und ist in der Ruhezone stumm. Ist gerade ein Eingabefeld/die Tastatur offen, wird kein neues Loch dort platziert.

### Tests (Plan)
Verteilung (4 Randbereiche + Mitte, Abstände, verschiedene Bildschirmgrößen); nichts fängt Berührungen ab; Abbruch/Neustart mitten in der Runde; nach 5 Löchern zurück in den normalen Ausflug.

---

## Offene Fragen

Keine – alles entschieden. Neue Fragen beim Bauen kommen hierher.

## Entscheidungen (Protokoll, 29.11.2026)
A: Update gehört zum Gerät, Nutzen = Virus-Schutz, Virus nur Optik (Flackern), fällig bei Stufe 2/4/6/8/9 mit 3 Tagen Schonfrist, Code von Anfang an auf Vorrat, nur Gesamtmenge, Preise 80–250, Einstecken über Zimmer-Symbol + Rucksack, Pixelmonster bemerkt den Virus selten.
B: Abhak-Ton bleibt, aber leiser; häufige Geräusche allgemein chilliger und leiser; Ruhezone = Quest-Reiter + Bearbeiten.
C: freie Bewegung in der App mit sinnvollen Stehpunkten, alles bleibt bedienbar, nur passende Alltags-Animationen, Figur draußen nicht antippbar, darf auf offenen Fenstern sitzen.
D: echtes Frontkamera-Foto, ohne Berechtigung plumpes Strichmännchen, kein Kamera-Schalter, aber Einstellung zum Abschalten der Animation, nur als Überraschung.
E: kein Spiel, sondern Beschäftigung während des Ausflugs, kreuz und quer, startet von selbst.
