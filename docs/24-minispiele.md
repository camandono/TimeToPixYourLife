# Minispiele – Regeln, Spiel-Kern, Medaillen, Erweitern

> Stand v3.316. Gilt für die fünf Minispiele im Fenster „Spielen“ (Pet-Ansicht → Spielen).
> Münzwurf und Würfeln sind kleine Zufalls-Fenster ohne Punkte und laufen **nicht** über den Spiel-Kern.

---

## 1. Überblick

| ID | Name | Datei | Ort | Punkte | Rekord-Feld | Medaillen B/S/G |
|---|---|---|---|---|---|---|
| `catch` | Pixel-Regen | `85-spiele-regen.js` | Fenster (80×100) | Punkte | `S.stats.bestCatch` | 12 / 35 / 70 |
| `bridge` | Stick Bridge | `85-spiele-stick-bridge.js` | Fenster (80×100) | Punkte | `S.stats.bestBridge` | 6 / 15 / 30 |
| `snake` | Pixel-Snake | `85-spiele-snake-lcd.js` | auf dem Gerätedisplay (LCD) | Snacks | `S.stats.bestSnake` | 8 / 20 / 40 |
| `slice` | Pixel-Schnitt | `85-spiele-schnitt-hopser.js` | Fenster (80×100) | Punkte | `S.stats.bestSlice` | 15 / 40 / 80 |
| `doodle` | Pixel-Hopser | `85-spiele-schnitt-hopser.js` | Fenster (80×100) | Meter | `S.stats.bestDoodle` | 40 / 120 / 250 |

Gemeinsam für alle:

- **Start** über `startGame(id)` (`85-view-games.js`): braucht ein lebendes, waches Pixelmonster und **10 Energie** (werden sofort abgezogen).
- **Ende** über `gameResult(id, titel, zeile, münzen, laune, xp, {score, hunger})`: Münzen (Tagesdeckel `GAME_COIN_DAY` = 40), Laune, XP (`playXP`-Tageslimit), Freundschaft +2, `S.stats.games`, Statistik/Medaillen (`gkRecord`), Erfolge.

## 2. Die Spiele im Einzelnen

### Pixel-Regen (`gameCatch`)
- Finger/Maus zieht das Pixelmonster nach links/rechts. Essen fangen (+1, Gold +5), Häufchen und Steine kosten ein Leben (3 Leben).
- **Fangen** prüft den ganzen Fallweg eines Bildes (`catchHit(y0, y1, x, px)`, Fangzone y 78–92, ±11 px) – kein „Durchfliegen“ bei hohem Tempo oder ruckelndem Bild.
- **Tempo** `0,55 + t/900`, gedeckelt bei `CATCH_VMAX` = 3,2. Abstand zwischen zwei Teilen sinkt von 48 auf 16.
- **Serie** (v3.316): Fänge ohne Treffer zählen hoch. Ab 8 ×2, ab 20 ×3 (`catchMult`, `catchGain`). Ein Treffer setzt auf 0.
- **Herz** (v3.316): nur wenn ein Leben fehlt, Chance `CATCH_HEART` = 3,5 % je Teil; +1 Leben (max. 3).

### Stick Bridge (`gameStickBridge`)
- Gedrückt halten → Stock wächst (max. 74 px), loslassen → er kippt. Trifft die Spitze die nächste Insel, läuft das Pixelmonster hinüber (+1), sonst Absturz = Ende.
- Roter Punkt in der Inselmitte = **PERFEKT** (+2). **Perfekt-Serie** (v3.316): jede weitere Perfekt-Landung in Folge +1 extra, höchstens +3 (`sbRunBonus`).
- Schwierigkeit: Lücken wachsen (9–42 px), Inseln werden schmaler, der Perfekt-Punkt ab 10 Punkten von 4 auf 3 px.

### Pixel-Snake (`gameSnake`)
- Läuft durchsichtig auf dem LCD des Geräts (`#lcdslot`), Steuerung per Wischen, Steuerkreuz am Gerät oder Pfeiltasten/WASD. Raster 20×16.
- Level alle 4 Snacks (schneller, `snkInterval`), Combo innerhalb 3 s, Spezial-Snack jeder 8. (+3, Schlange wächst doppelt).
- Phasen: `menu` → `ready` (700 ms) → `play` → `dead` (Zerfall) → Ergebnis. **`pause`** (v3.315): automatisch im Hintergrund oder Taste P; weiter per Tippen, Steuerkreuz oder Enter (dann wieder `ready`).
- Reine Spiellogik ohne Anzeige: `snkNew`, `snkTurn`, `snkStep` (gut testbar, Zufall übergebbar).

### Pixel-Schnitt (`gameSlice`)
- Wischen durch fliegendes Futter (+1, Gold +5). Bomben (ab ca. 2,5 s, Anteil bis 26 %) und fallen gelassenes Futter kosten je ein Leben (3 Leben).
- Wisch-Combo: 3+ Treffer innerhalb 380 ms geben zusätzlich so viele Punkte wie die Combo lang ist.

### Pixel-Hopser (`gameDoodle`)
- Springt automatisch; Steuerung per Handy-Neigung (`deviceorientation`), ohne Sensor oder bei Berührung folgt es dem Finger. Seitlicher Rand = Durchgang.
- Plattformen: normal, Sprungfeder (rot, höherer Sprung), beweglich (blau, ab 20 m), brüchig (braun, ab 40 m).
- **Rekord-Linie** (v3.316): gestrichelte Linie auf Rekordhöhe, beim Überholen einmal „REKORD!“.

## 3. Spiel-Kern (`85-spiele-kern.js`, v3.315)

| Baustein | Funktion |
|---|---|
| Sitzung | `gkBegin(id, canvas)` in `startGame`, `gkEnd()` beim Schließen (`endGameMusic`) und nach `gameResult`. `GK.tok` zählt Sitzungen hoch. |
| Doppelstart-Sperre | `gkLocked()`: zweiter Start innerhalb `GK_LOCK_MS` (450 ms) wird ignoriert. |
| Bildschleife | Spiele rufen **`gkNext(loop)`** statt `requestAnimationFrame(loop)`. Gehört die Schleife zu einer alten Sitzung, endet sie. Während Bereit/Pause ruht sie; die Zeit läuft mit Versatz `GK.off` weiter, damit nichts springt. Das erste Bild wird immer gezeichnet (Hintergrund hinter „Bereit?“). |
| Bereit/Pause | `#gov` über der Spielfläche (`setupGameCanvas`). „Tippen zum Starten“ zeigt Medaillen und Rekord. Pause: Knopf `#gpause`, Taste P/Esc, automatisch bei `visibilitychange` (App im Hintergrund). Weiter: Tippen, Leertaste, Enter. |
| Statistik | `S.gameStats[id] = {plays, best, last, total, medal, at}` (`gkStat` legt an und übernimmt alte `S.stats.bestX`). |
| Medaillen | `GAME_META[id].medals` (Bronze/Silber/Gold), `MEDALS[1..3].bonus` = 5/10/20 Münzen **einmalig**, außerhalb des Spiele-Tagesdeckels. `gkRecord(id, score)` liefert `{score, prev, rec, medal, newMedal, bonus, best, plays}`. |
| Anzeige | `gkCardInfo(id)` (Spielkarte), `gkResultHtml(id, r)` (Ergebnis), `gkMedalTotal()` (Summe im „Spielen“-Fenster). |
| Erfolge | `medal1` Auf dem Treppchen, `gold1` Goldene Pfote, `medal5` Allrounder (Gruppe „Pflege & Spiel“). |

## 3a. Spiel des Tages (v3.320)

- `gkDailyPick(tag)`: Spiel des Tages aus dem Datum (Hash über `dkey()`), reihum über alle Spiele in `GAME_META`.
- `gkDailyTarget(id)`: Ziel = 70 % des eigenen Rekords, begrenzt auf Bronze … Gold. Wird beim ersten Aufruf des Tages festgelegt.
- `gkDailyCheck(id, score)` (aus `gkRecord`): erreicht → einmal am Tag `GK_DAILY_BONUS` = 10 Münzen außerhalb des Tagesdeckels, `S.stats.dailyGames`++.
- Anzeige: `gkDailyHtml()` oben im „Spielen“-Fenster, Karte mit Klasse `gtoday`, Zeile im Ergebnis. Erfolg `daily7` „Tagesform“.

## 4. Ein neues Minispiel einbauen

1. Neue Datei `src/js/85-spiele-NAME.js` mit `function gameNAME()`. Dateikarte in `docs/03-dateien-und-bau.md` ergänzen (Lint prüft).
2. Für ein Fenster-Spiel: `const {ctx, st} = setupGameCanvas(titel, hinweis)` → Canvas 80×100, `st.x` = Fingerposition. Bildschleife mit `dt = Math.min(50, ts - last) / 16.67` und am Ende **`gkNext(loop)`**.
3. Spielende: Rekord in `S.stats.bestNAME` setzen, `cancelAnimationFrame(gameRAF)`, dann `gameResult('id', …, {score})`.
4. Eintrag in `GAME_META` (Name, Einheit, Rekord-Feld, drei Medaillen-Schwellen), Weiche in `startGame`, Karte in `gamesModal` (`43-view-pet.js`) mit `gkCardInfo('id')`. Der Erfolg „Allrounder“ zählt automatisch alle Spiele in `GAME_META`.
5. Neues Rekord-Feld in `defaultState().stats` (`30-state.js`), Beschreibung in `docs/04-spielstand.md`.
6. Tests in `tests/minispiele.test.js` (Start → `#gov` antippen → Eingaben → Ende) und reine Logik in `tests/spiele-kern.test.js`.

## 5. Tests

- `tests/minispiele.test.js` – Schnitt, Hopser, Stick Bridge laufen mit Eingaben ohne Fehler; Stick Bridge zeigt Ergebnis und Rekord.
- `tests/spiele-kern.test.js` – Fangen ohne Durchfliegen, Doppelstart, Bereit/Pause/Auto-Pause, Statistik/Medaillen/Bonus/Erfolge, Ergebnis-Fenster, Snake-Pause, Serie/Perfekt-Serie/Medaillen-Summe, Pixel-Regen läuft.
- `tests/rules.test.js` – Münz-Tagesdeckel der Spiele.
