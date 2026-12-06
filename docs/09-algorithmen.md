# Algorithmen & Logiken – PixelYou

> Wie XP, Münzen, Freundschaft, Entwicklung, Quests, Arena-Gegner und Beute berechnet werden.  
> **Alle Aussagen stammen direkt aus dem Quellcode** (Datei:Zeile angegeben) – niemals aus dem Gedächtnis.  
> Bevor du eine Formel änderst: im Code nachsehen, hier korrigieren, Test ergänzen, Changelog eintragen.

---

## 0. Wo welche Logik lebt

| Verantwortung | Datei | Kernfunktionen |
|---|---|---|
| Simulation, Bedürfnisse, Tod, XP, Münzen, Bond, Evo/Devo, Pflege-Tageslimit | `src/js/33-simulation-xp.js` | `simulate`, `stepSim`, `xpAdjust`, `xpMult`, `gainXP`, `playXP`, `careXP`, `addCoins`, `addBond`, `evolve`, `devolve`, `die` |
| Quests (Geben/Zurücknehmen, Serie, Perfekter Tag), Arena (Bosse/Sucht), Beute, Truhe | `src/js/41-game-logic.js` | `toggleHabit`, `incHabit`, `streakOf`, `damageFoe`, `creditAddicts`, `randomLoot`, `openChest` |
| Quest-Belohnungen im Detail (Rang-Formel, Disziplin, Combo, Rückgängig, Mini, Perfekter Tag), Arena-Combo, SOS | `src/js/70-patches-v2.60-v2.83.js` | `grantHabit`, `ungrantHabit`, `markMini`, `checkPerfect`, `resistFoe`, `relapseFoe`, `sosDone` |
| Wochentage, Zeit-Schlüssel, Helfer | `src/js/00-core-utils.js` | `now`, `dkey`, `kAdd`, `kDays`, `clamp`, `pick`, `rint` |
| Spielstand `S`, Startwerte, Laden/Speichern, Migrationen | `src/js/30-state.js` | `newPet`, `defaultState`, `load`, `applySaved`, `save`, `saveNow`, `track` |
| XP-Stufen, Rangwerte, Kategorien, Gegner-Listen | `src/js/13-data-monster-lines.js`, `src/js/10-data-categories-enemies.js` | `STAGE_XP`, `PLAY_XP_CAP`, `XP_MULT_CAP`, `RANKS`, `CATS`, `FOES`, `ADDICT_TIERS` |
| Wiederholungs-/Überspringen-Regeln für Quests (Termine) | `src/js/77-repeat-skip.js` | `schedRule` |

**Wichtige Regel aus der Architektur:** Bei doppelt definierten Funktionsnamen gewinnt die **letzte Definition** (`grep -n "^function NAME" src/js/*.js \| tail -1`). Die `7x`-Patch-Dateien überschreiben ältere Fassungen – diese Dokumentation beschreibt die *lebende* Fassung.

---

## 1. Zeit, Tages-Schlüssel und Simulation

### Zeitrechnung
- `now()` liefert `Date.now()`. `dkey()` liefert den heutigen Tages-Schlüssel (`YYYY-MM-DD`), verschiebbar durch `S.settings.dayStart` (Stunden Mitternacht-Offset).
- `kAdd(k, n)` addiert/subtrahiert Kalendertage an einem Schlüssel; `kDays(a, b)` zählt Tage zwischen zwei Schlüsseln.

### Simulationsschleife (`simulate` / `stepSim`)
`src/js/33-simulation-xp.js:15–66`

- `simulate(toT = now())` rechnet in **Schritten von 10 Minuten** (`STEP = 6e5` ms) von `p.lastTick` bis „jetzt“ nach, maximal **3000 Schritte pro Aufruf** (Schutz gegen Endlosschleifen nach langer Pause). Danach wird `p.lastTick` gespeichert und `refreshDirt(p)` aufgerufen, falls Schritte liefen.
- Monster pausiert (`p.lastTick = toT`, Zeit steht still), wenn `p.dead`, `p.stage === 0` oder `S.petPause`.
- Pro Schritt (`stepSim(p, t, h)` mit `h = 1/6`):

| Bedingung | Effekt |
|---|---|
| `gentle` | alle Verfallsraten × 0,5 |
| schwerer Tag (`S.hard[dk]`) | × 0,5 |
| Ruhemodus (`S.settings.rest`) | × 0,4 |
| Schlafzeit (`inBedAt`) und nicht wachgezwungen | Energie +12 (Sessel +18); Hunger −2; Laune −1; Hygiene −1 pro Stunde; Licht-aus-Prüfung |
| Nickerchen (wach, Licht aus) | Energie +6, mit Traumfänger +12 (v3.249) |
| Morgenruhe / Ausflug / Fokus (`calm`) | nichts sinkt, keine Häufchen, Energie unverändert |
| Normal wach | Hunger −6; Laune −5; Hygiene −3; Energie −4 (je Stunde × `mult`) |

- **Häufchen:** `poopT` sammelt sich; Schwelle = 5 (mit Klo-Training 3) Stunden. Bei max. 5 vorhandenen Häufchen kommt kein neues. Slots für Häufchen sind fest vorgegeben (`addPoop`, 5 feste Positionen).
- **Fake-Anruf:** mit `0.012 × (1 − disziplin/120)` Wahrscheinlichkeit pro Schritt (wenn Disziplin < 95).
- **Verschmutzung durch Häufchen:** Hygiene −1,5 pro Häufchen pro Stunde (außer ruhige Zeiten).
- **Krank wird:** mit `0.015` (Erste-Hilfe-Item halbiert) pro Schritt, wenn nicht unterwegs/im Fokus, nicht schon krank, Vitamin-Zeit vorbei und (mind. 2 Häufchen ODER Hygiene < 25 ODER Gewicht > Basis + 15). `baseWeight(stage) = 5 + stage × 3`.
- **Gesundheit:** `dh = 0`; Hunger ≤ 0 → −6; Hygiene ≤ 5 → −3; krank → −4; ≥ 3 Häufchen → −2; Energie ≤ 0 → −2. Wenn `dh === 0` und Gewicht ≤ Basis + 15 → `dh = +2`. Dann `health += dh × h × (dh < 0 ? mult : 1)`.
- **Automat-Fütterer:** bei Hunger < 20, max. 3× pro Tag, je +22 Hunger.
- **Roboter-Sauger:** nur wenn Häufchen liegen, alle 7200000 ms (2 h); entfernt alle Häufchen, zählt `stats.poops`, trackt `poop` mit `tool: 'roboter_auto'`.
- **Mistake:** springt Hunger oder Laune auf ≤ 0 → `mistake(p, 'Hunger'/'Langeweile')` → `care++`, `careSinceEvo++`, track `care_miss`.
- **Schonfrist / Urlaubsschutz (v3.255):** Bei `health ≤ 5` und letzter Aktivität < `AWAY_SAFE_H` = 168 Stunden (7 Tage; vorher 48) her wird Gesundheit auf mindestens 5 gesetzt und `weak = true` (geschwächt, aber nicht tot). Solange die App offen ist, gilt der Schutz immer (`lastActive` ≈ jetzt).
- **Nachrechnen (v3.255):** `simulate()` rechnet die ganze Lücke in einem Aufruf in Schritten zu `SIM_STEP` = 10 Min. (vorher höchstens 3000 Schritte, Rest in Raten). Mehr als `SIM_MAX_DAYS` = 30 Tage werden übersprungen. Liegt `lastTick` mehr als 1 Std. in der Zukunft (Uhr zurückgestellt), geht es ab „jetzt“ weiter (Eintrag `sim:uhr`). Zufall (Häufchen-Rest, Anruf 1,2 %, Krankheit 1,5 % je Schritt) über `simRand()`.
- **Tod:** `health ≤ 0` → `die(p, cause, t)` mit Todesursache: Hunger > Krankheit > Schmutz > Vernachlässigung. `stats.deaths++`, Animation `death`, track `death`.

---

## 2. XP – zentrale Steuerung

Konstanten (`src/js/13-data-monster-lines.js:14–17`):

| Stufen-XP (`STAGE_XP`) | Index 0..10: `[0, 0, 60, 200, 450, 900, 1700, 3000, 4800, 7500, 11500]` |
|---|---|
| Stufennamen (`STAGE_NAMES`) | Ei, Baby, Knirps, Kind, Teen, Junior, Erwachsener, Champion, Ultra, Mega, Legende |
| Tageslimit Pflege/Training/Minispiele | `PLAY_XP_CAP = 30` XP pro Tag |
| Multiplikator-Obergrenze | `XP_MULT_CAP = 1.5` (maximal +50 % durch Ausrüstung + Kristall + Disziplin) |

### Ausspielung von XP (`gainXP` → `xpAdjust`)
`src/js/33-simulation-xp.js:79–88`

1. `gainXP(n)`: bei `n ≤ 0` oder kein lebendes Monster → `0`. Sonst `xpAdjust(p, Math.round(n × xpMult(p)))`.
2. `xpAdjust(p, d)`:
   - `p.xp = Math.max(0, Math.round(p.xp + d))` (XP kann nie unter 0 fallen); `real` = tatsächlich zugegebene/abgezogene Menge.
   - `S.xpDay[dkey()]` wird um `real` erhöht (Tages-XP-Buchführung).
   - **Aufentwicklung:** solange `stage < 10` und `xp ≥ STAGE_XP[stage + 1]` → `evolve(p)`.
   - **Abentwicklung:** solange `stage > 1` und `xp < STAGE_XP[stage]` → `devolve(p)`.
   - Gibt `real` zurück.

### XP-Multiplikator (`xpMult`)
`src/js/33-simulation-xp.js:87`

```
m = 1 + gearBonus()                    // Ausrüstung, maximal +0.30
if (has('xpkristall'))   m += 0.1      // +10 %
if (p.st.discipline >= 75) m += 0.1    // +10 %
m = Math.min(1.5, m)                   // harte Obergrenze für die drei oben
if (S.xpBoostUntil > now()) m *= 2     // Boost verdoppelt (darf über 1.5 hinausgehen)
```

- `gearBonus()` (`src/js/33-simulation-xp.js:76`): Summe der Seltenheits-Boni aller ausgerüsteten Items (`ITEM[id].rar → RAR[…].b`), gekapselt bei 0.30. Laut FAQ: gewöhnlich +2 %, selten +4 %, episch +7 %, legendär +12 %.
- Legendäre Items gibt es nur als Beute (nicht im Shop).

### Pflege- und Trainings-XP mit Tageslimit (`playXP` / `careXP`)
`src/js/33-simulation-xp.js:108–110`

- `playXP(n)` rechnet in einen Tages-Topf (`p.careXp` pro `dkey()`): `g = max(0, min(n, 30 − p.careXp))`; nur `g` wird als XP ausgezahlt. Pflege, Training und Minispiele teilen sich die 30 XP pro Tag.
- `careXP(n)`: zuerst `addBond(1)` (Freundschaft +1), dann `playXP(n)`.

---

## 3. Münzen, Freundschaft (Bond) und Haustier-Stärke

`src/js/33-simulation-xp.js:73–78, 89`

- `addCoins(n, why)`: nicht endliche Zahl → 0 (Eintrag `coins:nan`); bei `n > 0` und Upgrade „Münzmagnet“ (`upgUse('muenzmagnet')`) → `n × 1,05`; dann `Math.round(n)`; `S.coins += n`; bei `n > 0` auch `S.stats.coinsEarned += n`. Gibt den gebuchten Betrag zurück.
- `takeCoins(n)`: nicht endliche Zahl → 0 (v3.255); `S.coins = max(0, S.coins − max(0, n))`; gibt die tatsächlich abgezogene Menge zurück. Nie unter 0.
- `addBond(n)`: `p.bond += n`. Freundschafts-Level = `Math.floor(bond / 50)`. Bei Level-Aufstieg `l0 → l1` **über die höchste schon bezahlte Stufe** (`p.bondPaid`): `g = min(20 × l1, BOND_COIN_MAX = 60)` Münzen (v3.256; vorher unbegrenzt `20 × l1`, das wuchs quadratisch), track `bond`, nach 500 ms Toast + SFX (Truhe).
- `petPower(p)`: `round(stage × 100 + traitLv × 40 + ausgerüstete_Items × 60)`. Wird für Arena-Schaden verwendet.

---

## 4. Entwicklung, Abentwicklung und Glanz (Shiny)

`src/js/33-simulation-xp.js:90–106`

- `evolve(p)`:
  - `stage++`, `stats.maxStage` aktualisieren.
  - `evoMemo[p.stage]` merkt sich das Ergebnis pro Stufe (`{sh, d}`). Liegt ein Eintrag vor, wird der **Glanz-Zustand wiederhergestellt – nie neu gewürfelt** (auch nicht bei Rück- und Wiederentwicklung).
  - Sonst: Glanz mit **35 % Wahrscheinlichkeit**, wenn `stage ≥ 3` und `!shiny` und `careSinceEvo === 0` (kein Pflegefehler seit der letzten Entwicklung).
  - `careSinceEvo = 0`; Gewicht `= max(Gewicht, baseWeight(stage))`; Animations-Queue `evoQueue`; Track `evolve`; Toast nach 300 ms.
- `devolve(p)`: falls Memo Glanz sagt und Monster glänzt → Glanz entfernen, `stats.shiny` verringern. `stage--`, `evoQueue` einstufig zurückstutzen, laufende Evo-Animation abbrechen, Track `devolve`, Toast.
- `mistake(p, why)` erhöht `care` und `careSinceEvo` – Pflegefehler blockieren daher den Glanz-Wurf bei der nächsten Entwicklung, bis `careSinceEvo` zurückgesetzt wurde.
- **XP-Migration alter Spielstände** (`applySaved`, `src/js/30-state.js:59–63`): alte Skala `OLD = [0, 0, 40, 120, 260, 450, 700, 1000, 1400, 1900, 2600]` → neue `STAGE_XP`; relativer Fortschritt innerhalb der Stufe wird erhalten; ab Stufe 10 wird der Überhang ×4 angerechnet.

---

## 5. Quests: Kategorien, Ränge, Belohnungen, Serien

### Kategorien und Eigenschaften (`src/js/10-data-categories-enemies.js:2–16`)

9 Kategorien (`CATS`), jede trainiert genau eine Eigenschaft (gehört dem **Nutzer**, nicht dem einzelnen Monster):

| Kategorie | Eigenschaft | Abkürzung |
|---|---|---|
| Fitness & Bewegung | Stärke | STR |
| Gesundheit & Schlaf | Vitalität | VIT |
| Ernährung & Trinken | Ausdauer | AUS |
| Geist & Achtsamkeit | Weisheit | WEI |
| Kreativität & Hobbys | Fantasie | FAN |
| Lernen & Arbeit | Intellekt | INT |
| Finanzen | Weitsicht | WTS |
| Soziales & Familie | Empathie | EMP |
| Haushalt & Ordnung | Ordnung | ORD |

- `traitLv(x) = 1 + floor(sqrt(x / 10))`; `traitNext(x)` gibt den Punktstand für das nächste Level zurück.

### Rangwerte (`RANKS`)

| Rang | XP | Münzen | Schaden (Arena) | Name |
|---|---|---|---|---|
| E | 5 | 3 | 5 | ganz leicht |
| D | 10 | 6 | 8 | leicht |
| C | 15 | 9 | 12 | mittel |
| B | 25 | 15 | 18 | schwer |
| A | 40 | 24 | 25 | sehr schwer |
| S | 60 | 36 | 35 | episch |

### Quest erledigen – `grantHabit`
`src/js/70-patches-v2.60-v2.83.js:128–160` (lebt im Patch, nicht in `41-game-logic.js`)

Pro Tag und Quest werden Belohnungen unter `h.rew[dkey()]` gebucht (`xp`, `coins`, `n`, `list`).

1. **Streak:** `st = streakOf(h)` (siehe unten).
2. **Multiplikator:** `mult = (1 + min(st, 10) × 0.02 + (schwerer Tag / wenig Energie ? 0,5 : 0)) × pm`.
   - `pm` (Zähl-Quests **ohne** Ziel, jede „+“-Runde, `grantHabit(h, true)`): 1. Runde = 1,0, 2.–3. Runde = 0,5, ab 4. Runde = 0,25 („jede weitere Runde bringt weniger“), höchstens 10 Runden am Tag. Zähl-Quests mit Ziel belohnen einmal beim Erreichen.
   - Serie: `streakBonusPct(st) = min(st, 10) × 2` %.
3. **XP:** `xpGot = gainXP(round(r.xp × mult))` – `gainXP` multipliziert noch mit `xpMult` (Ausrüstung, Kristall, Disziplin ≥ 75, höchstens ×1,5; XP-Boost ×2).
4. **Münzen:** `coins = round(r.c × mult × (Glücksklee ? 1,15 : 1))`; Kategorie Finanzen → zusätzlich × 1,3; Münz-Säckchen (`coinBoost`) → × 2 und Sack verbraucht; danach `addCoins` (Münzmagnet × 1,05).
   **Vorschau (v3.256):** `questRewardPreview(h)` (`41-game-logic.js`) rechnet dasselbe ohne Zufall und Nebenwirkungen; die Quest-Karte zeigt „+XP · +M“ und der Abhak-Knopf liest es vor. Test: `rules.test.js`.
5. **Eigenschaft:** `tr = max(1, round(r.xp × pm))` Punkte in die Eigenschaft der Kategorie.
6. **Disziplin:** +8 pro Quest (`QUEST_DISC`), höchstens 30 pro Tag (`QUEST_DISC_DAY`), berechnet aus den heutigen Belohnungslisten (`questDiscToday`) – deshalb stimmt der Wert auch nach Rückgängig-machen/erneutem Abhaken.
7. **Freundschaft:** `addBond(1)`.
8. **Arena:** passt eine nicht besiegte, nicht-süchtige Gegner-Kategorie zur Quest-Kategorie → Schaden `round((r.dmg + traitLv(p.traits[cat])) × pm)` via `damageFoe(f, dmg, 'quest')`.
9. **Statistiken:** `stats.totalDone++`, `bestStreak`, `h.best`.
10. **Serie-Truhen:** bei Streaks 7 / 14 / 30 / 60 / 100 Tagen → Beute (`randomLoot('legend'` ab 30, sonst `'rare'`)), ausgelöst über `questFollow`-Warteschlange.
11. **Fundstück (8 %):** Essen (Preis ≤ 20, ins Inventar) oder 5–15 Münzen.
12. **Toast:** zeigt XP, Münzen, Eigenschaft, Disziplin, Streak-Bonus, ggf. „Mut +50 %“ (wenig Energie) und Runden-Rabatt.

**Erneut abgehaken** (Undo-Eintrag vorhanden): Nur die zurückgenommene Belohnung wird gutgeschrieben – **keine neuen Zufalls-Extras** (kein neuer Glanz-Wurf, kein neuer Fundstück-Wurf). Trackt mit `redo: 1`.

### Quest zurücknehmen – `ungrantHabit`
`src/js/70-patches-v2.60-v2.83.js:161–172`

- Nimmt den letzten Belohnungs-Eintrag des Tages (`h.rew[k].list.pop()`) exakt zurück: Münzen (`takeCoins`), XP (`xpAdjust(p, -rc.xp)`), Eigenschaft, Freundschaft, Disziplin.
- Gegner-Schaden wird geheilt (`f.hp = min(maxHp, hp + rc.dmg)`).
- Der Beleg wandert in `h.undo[k]` (für Wieder-Erledigung ohne Zufalls-Extras).
- Track `quest_undo`.

**Gelöschte Quest:** `revokeHabitToday(h)` nimmt alle Belohnungen des heutigen Tages zurück (max. 20 Iterationen), damit kein Anlegen-Abhaken-Löschen-Trick möglich ist.

### Einmalige Quests und Zähl-Quests
`src/js/41-game-logic.js:13–20`

- `toggleHabit(id)`: Einmalige Quest an diesem Tag an/aus; Zähl- und Prüf-Checklisten-Quest zählen pro Tag hoch/runter.
- `incHabit(id, d)`: Zähl-Quests: `log[k] = clamp(was + d × step, 0, target × 5)`. Übergang von nicht-erledigt zu erledigt → Belohnung; umgekehrt → Rückgängig. Bei Quests ohne Ziel: max. 10× pro Tag („Für heute reicht es – super!“).

### Serie (`streakOf`)
`src/js/41-game-logic.js:5–10` (und `streakAt` in `70-patches-v2.60-v2.83.js:27` für einen beliebigen Stichtag)

- Bis zu **500 Tage** rückwärts ab heute (`dkey()`), Abbruch am Erstellungsdatum der Quest.
- Regel pro Tag: geplant (`isSched`) und erledigt → Serie +1. Nicht erledigt → Serie reißt, **außer** es ist heute (`i === 0`), ein schwerer Tag oder ein Ruhetag.
- Rückgängig gemachte Quests an einem Tag unterbrechen die Serie nicht (behandelt über `quest_undo`-Ereignisse in der Anzeige).

### Mini-Quests
`src/js/70-patches-v2.60-v2.83.js:177–186`

- `markMini(id)`: `+5 XP` (`gainXP(5)`), `+4 Münzen`, Monster-Laune +5; Eintrag in `S.mini[tag]` und `S.miniRew[tag]`; Rückgängig nimmt exakt das zurück. Maximal ein Belohnungs-Eintrag pro Mini und Tag.

### Perfekter Tag
`src/js/70-patches-v2.60-v2.83.js:191–196`

- Voraussetzung: mind. 3 geplante, nicht ein-malige, nicht archivierte Quests an diesem Tag und alle erledigt.
- Bonus: `gainXP(min(40, 10 + geplanteQuests × 3))` und `+10 Münzen`.
- Wird in `afterChange()` geprüft; bei Rückgängig-Machen wird der Bonus exakt abgezogen (Münzen, XP, Track `perfect_undo`).

---

## 6. Arena: Gewohnheits-Bosse und Sucht-Monster

### Gegner-Daten (`src/js/10-data-categories-enemies.js:42–64`)

- **8 Sucht-Monster** (`addict: true`, z. B. Rauch-Dämon, Weed-Nebelgeist, Flaschengeist): kein HP-Kampf, sondern Clean-Tage zählen automatisch.
- **12 Gewohnheits-Bosse** (`cat` + `hp`, z. B. Aufschieb-Golem hp 200, Follower-Fürst hp 200): werden mit `resistFoe` bekämpft.
- `ADDICT_TIERS = [7, 30, 90, 180, 365]`.

### Sucht-Monster: Clean-Tage (`creditAddicts`)
`src/js/41-game-logic.js:31–38`

- Pro Tag maximal **7 Tage** nachgerechnet (`n = min(7, kDays(credited, heute))`).
- Belohnung pro Clean-Tag: `n × 8` XP (`gainXP`) und `n × 4` Punkte für die Eigenschaft Vitalität (`pet.traits.health`), Toast, Track `foe_hit` mit `clean: n`.
- `bestRun` = längste Serie.
- **Stufen-Sieg:** bei `addictTotal ≥ addictTarget(tier)`:
  - `addictTotal = cleanPast + Tage seit Start`; `addictTarget` = Stufen-Basis (`7/30/90/180/365`), darüber hinaus jeweils × 2 pro weiterer Stufe.
  - `tier++`, `bossBookAdd`, Beute `randomLoot('legend')`, Trophäe, `stats.bosses++`, `tg × 3` XP, Track `foe_win`, Modal (800 ms Verzögerung).

### Gewohnheits-Bosse bekämpfen

**Direkter Treffer** – `damageFoe(f, d, src)` (`src/js/41-game-logic.js:39–43`):
- Süchtige und besiegte Bosse können nicht beschädigt werden (`return 0`).
- `real = min(f.hp, d)`. Bei `hp ≤ 0`: `defeated = true`, `xp = round(maxHp / 2)`, Münzen `round(maxHp / 3)`, Beute (`30 %` Chance legendär, sonst selten), Trophäe, `stats.bosses++`, Track `foe_win`, Modal „Boss besiegt!“ (bei Quest-Quelle über `questFollow`, sonst nach 600 ms).

**Rückfall** – `relapseFoe(id)` (`src/js/41-game-logic.js:45–49`):
- Sucht-Monster öffnen das Slip-Modal; sonst `hp = min(maxHp, hp + 10)`, `stats.relapses++`, `foeHealUntil = now() + 900` (Heil-Fenster 900 ms), Toast „Passiert. Morgen geht es weiter!“.

**Widerstand / Combo** – `resistFoe(id)` (`src/js/70-patches-v2.60-v2.83.js:404–419`):
- Gleiche Hälfte erneut geklickt → Rückgängig (Beleg `resRc`, Schaden heilen, XP/Bond zurück, Track `resist_undo`).
- Kombi `rs`: gestern gewidert → `rs = vorherige + 1`, sonst `rs = 1`.
- `combo = 1 + min(rs − 1, 5) × 0,2` (maximal ×2,0).
- Finisher: bei `hp ≤ 25 % maxHp` → Schaden ×2.
- Schaden: `round((10 + stage × 2 + traitLv(traits[cat]) × 2) × combo × finisher)`.
- Belohnung: `xp = gainXP(8 + min(rs − 1, 5) × 2)`, `addBond(1)`, dann `damageFoe`.
- Track `resist`; Toast mit Combo-/Finisher-Text; `afterChange()`.

**Arena-Text** `foeTactic(f)` zeigt „angeschlagen“ (×2 Schaden), Kombi-Ansage oder „übermütig“ an.

---

## 7. Beute und Glückstruhe

### Zufallsbeute `randomLoot(kind)`
`src/js/41-game-logic.js:53–60`

1. `legend` und `Math.random() < 0.45`: Pool aller Items mit `loot`-Flag, die noch nicht im Besitz sind (`!S.owned[id]`). Ein zufälliges Item wird besessen, als ungesehen markiert, zurückgegeben als „Name (legendär!)“.
2. Sonst Pool:
   - `rare` / `legend`: Accessoires, Hintergründe oder Spielzeug, Preis > 0 und ≤ 300, nicht besessen, kein Event- und kein Loot-Item.
   - `common`: Essen oder Spezial, Preis ≤ 60.
3. Pool leer → `addCoins(60)`, Rückgabe „60 Münzen“.
4. Essen → Inventar +2 (Spezial +1); sonst Item als besessen und ungesehen markiert.

### Glückstruhe `openChest(paid)`
`src/js/41-game-logic.js:61–68`

- Nicht bezahlt: nur einmal pro Tag (`chestDay === dkey()` → „bereits offen“).
- Münzen: `round(rint(15, 55) × (Glücksmünze ? 1,5 : 1))`.
- Mit 40 % Wahrscheinlichkeit Beute (`25 %` davon `rare`, sonst `common`).
- Track `chest`, SFX Truhe, sofort speichern (`saveNow`), Top-Leiste rendern, Modal „Glückstruhe“ (antikken zum Schließen), `checkAch()`, `renderView()`.

Serie-Truhen bei 7/14/30/60/100 Tagen werden in `grantHabit` ausgelöst (siehe 5).

---

## 8. Spielstand `S`: Startwerte, Laden, Speichern, Migrationen

### Neues Monster `newPet(line)`
`src/js/30-state.js:7–14`

| Feld | Startwert |
|---|---|
| `stage` | 0 (Ei) |
| `xp` | 0 |
| `st` | Hunger 80, Laune 80, Hygiene 100, Energie 90, Gesundheit 100, Disziplin 20 |
| `weight` | 5 |
| `bond` | 0 |
| `traits` | `S.traits` – Eigenschaften gehören dem **Nutzer**, bleiben bei neuem Ei/Tod/Hotel erhalten (`linkTraits`) |
| `hatchAt` | jetzt + 5 Minuten (mit Zeitkristall halbiert) |
| `lastTick` | jetzt |

### Neuer leerer Stand `defaultState()`
`src/js/30-state.js:15–23`

- `coins: 150`, `schema: SCHEMA_V` (aktuell 1), sieben kostenlose Hintergründe/Shirts/LCD vorbesessen, drei Beispiel-Belohnungen (Serie schauen 40 M, Lieblingssnack 60 M, freier Gaming-Abend 150 M), voller `stats`-Block, `settings`, `ui`.

### Laden (`load` → `applySaved` → `runMigrations`)
`src/js/30-state.js:40–82`

1. `load()` liest `KEY` (normalerweise `pixelyou_v1`), bei fehlendem/ungültigem Stand `OLDKEY` (`pixelsaga_v1`).
2. Defekter Stand wird unter `KEY + '_corrupt'` gerettet und nie überschrieben; danach wird `KEY_prev` (automatische Sicherung) geladen (`LOAD_NOTE = 'prev'`) oder ein frischer Stand erzeugt (`LOAD_NOTE = 'lost'`).
3. `applySaved()` mergt den gespeicherten Stand tief in `defaultState()` (Einstellungen, Statistik, UI, Besitz, Deko), normalisiert Monster (Eigenschaften, Aussehen, Bindung, Ausrüstung), macht kostenlose Deko-Items besessen, führt die `xpV2`-Migration durch (siehe 4), dedupliziert Gegner nach `fid`, ruft `linkTraits(true)` auf und setzt `runMigrations(S, from)` (einmalige Einträge aus `MIGRATIONS`, sortiert nach `v`, `SCHEMA_V` wird angehoben).

### Speichern (`save` / `saveNow`)
`src/js/30-state.js:96–130`

- `save()`: verzögert um 250 ms (Debounce).
- `flushAll(why)` (v3.282, `69-papierkorb-entwuerfe.js`): beim Minimieren (`visibilitychange` hidden, `pagehide`, `freeze`, Capacitor `pause`/`appStateChange`) und zusätzlich alle 30 s – sichert erst den Entwurf des offenen Fensters (`_modGuard.keep`), dann `saveNow()`.
- `saveNow()`: schreibt Kerndaten (`localStorage`), rotiert die 30-Minuten-Sicherungskopie (`rotatePrev`, nur wenn der aktuelle Stand lesbar ist), speichert Ereignisse (`_ev`) und Fotos (`_ph`) nur bei Änderung, geprüft über Fingerabdrücke (`evSig` = Länge:erster:letzter Zeitstempel; `photoSig` analog).
- `XMODE`:
  - `ls`: alles in `localStorage`.
  - `idb`: Ereignisse/Fotos asynchron in IndexedDB (`writeExtraIdb`), ab v3.107.
  - `hold`: IndexedDB war markiert, nicht lesbar → Sitzungsschreiben ausgesetzt, nichts überschreiben.
- `track(k, data)`: jeder Eintrag `{t: now(), d: dkey(), k, …data}`; maximal 40.000 Einträge (Ring-Puffer, älteste fliegen raus). Nicht längerkeits-basiert prüfen (ab 40.000 bleibt die Länge gleich), daher Signatur über erste/letzte Zeitstempel.

---

## 9. Pflege-Aktionen (Füttern, Spielen, Baden, Trainieren, Medizin, Dojo)

`src/js/35-care-actions.js`

| Aktion | Wirkung | Kosten / Bedingungen |
|---|---|---|
| `feed(id)` | Lebensmittel-Effekt (`it.eff`) auf Hunger, Laune, Gesundheit, Energie (+ Gewicht bei Mahlzeit). Mit Napf (`has('napf')`) × 1,2. Snacks: Tageszähler, ab 5. Snack 30 % Chance auf Krankheit („Bauchweh“). | Muss lebend sein, nicht schlafen, nicht krank (außer Getränk), nicht pappsatt bei Mahlzeit. Nicht-kostenlose Items verbrauchen Inventar. Gibt `careXP(1)`, trackt `feed`. |
| `useToy(id)` | Laune, Disziplin, Energie, Gesundheit nach Item-Effekt. Teddy: +15 Laune wenn < 50. | Cooldown 2 Stunden pro Spielzeug (`p.toyCd[id]`). Mind. 8 Energie. Gibt `careXP(2)`, trackt `toy`. |
| `doPet()` (streicheln) | Laune +4. | Max. 5× pro Tag geben `careXP(1)`. Bei schwerem Tag wird Mini-Quest m4 markiert. |
| `medicine(id)` | Spritze (basic): ab 2. Dosis geheilt. Medizin: geheilt +30 Gesundheit. Vitamin: +15 Gesundheit + 12 h Vitaminschutz. Elixier: alle Werte außer Disziplin auf 100, geheilt. | Nur bei Krankheit (basic). Nicht-kostenlose Items verbrauchen Inventar. Gibt bis zu `careXP(2)`. |
| `tryWake()` | Weckt das Monster auf. Ab 70 % Energie sofort, sonst grummelnd. Ab 3. Versuch innerhalb 20 s wird es mürrisch (Laune −12). | `WAKE_MIN = 70`. `wakeTries` zählt Versuche, zurückgesetzt nach 20 s Pause. |
| `toggleLight()` | Licht an/aus. Licht aus im Wachzustand = Nickerchen (Energie +6 pro Schritt in `stepSim`). | trackt `light`. |
| `startClean()` / `startPoop()` / `flush()` | Reinigungs-/Häufchen-Modus für den LCD-Canvas. **Baden (v3.286):** Fortschritt = gerubbelte Strecke × Werkzeugkraft (Schwamm 1, Schlauch 2,5, Hochdruck 5; Radius 2,5/5,5/9), jeder Fleck hat `CLEAN_SPOT_HP = 45`, fertig erst ab `CLEAN_MIN_WORK = 260` und ohne Flecken (Schwamm ≈ 10–15 s, Hochdruck ≈ 2 s). **Klo:** mit der Hand 2 Tipps je Häufchen (`poop.hp`), Gold-Schaufel räumt alles im Radius 14. | `34-lcd.js` |
| `cuddleModal()` (v3.286) | Pixelmonster gezoomt (`ZK` 1,6–3,2), Stellen Kopf/Bauch/Seite/Füße, geheime Lieblingsstelle des Tages (`cudFavToday`, aus Datum+Name), am Ende Moment `schlaf`/`kuss`/`sprung`. | `61-training-cuddle.js` |
| Dojo-Alltag (v3.286, seit v3.357 1× pro Woche) | `mannersWeek` wählt je Kalenderwoche einen Alltags-Moment und einen Tag (`p.manners.day`); `mannersLiveTick` (jede Minute): ab diesem Tag, nur Pixel-Reiter, wach, ohne Fenster/Fokus/Pause/Ausflug, mit 25 % → `p.manners.live` + Toast „→ Dojo“. Fenster „Dojo“ (`discModal`): Reiter „Attacken lernen“ zuerst, ein wartender Alltags-Moment hat Vorrang; je Moment 3 eigene Antworten (v3.357). Erledigt = `p.manners.res`, bis zur nächsten Woche. | `61-training-cuddle.js` |
| `discipline(kind)` | Ermahnen: bei Fake-Anruf Disziplin +25, sonst Laune −10. Loben: bei Fake-Anruf nur Hinweis, sonst Laune +6. | trackt `disc`. |
| `train()` | Energie −12, Hunger −5, Gewicht −1, Disziplin +3. | Mind. 15 Energie. Max. 3× pro Tag geben `playXP(5)`. `addBond(1)`, trackt `train`. |

Alle Pflege-Aktionen prüfen zuerst `needAlive()` (Monster lebt, nicht tot, kein Ei, nicht auf Ausflug) und `asleepBlock()` (nicht bei „Licht aus“).

---

## 10. Erfolge, Album, Sparziele, Hotel & Friedhof

### Erfolge (`checkAch`)
`src/js/83-views-stats-diary-money-trophies.js:71`

- `checkAch()` wird bei jeder Zustandsänderung (`afterChange`) aufgerufen und prüft **alle** Einträge in `ACHIEVEMENTS` (`src/js/13-data-monster-lines.js:42–86`).
- Jeder Erfolg ist ein Tupel `[id, name, desc, predicate]`. Der Prädikat `f(S)` erhält den gesamten Spielstand und gibt `true` zurück, wenn der Erfolg freigeschaltet ist.
- Beim ersten Erfüllen: `S.ach[id] = dkey()` (Datum speichern), `addCoins(25)`, track `ach`, Toast „ERFOLG!“ +25 Münzen nach 700 ms.
- Fehler in Prädikaten werden über `logErr('83:71', e)` abgefangen, nicht vom Spiel unterdrückt.

### Fortschritt anzeigen (`achProg`)
`src/js/72-patches-v3.13-v3.23.js:270–271`

- `achProg(id)` berechnet für einen nicht abgeschlossenen Erfolg den aktuellen Fortschritt `[aktuell, ziel]` und zeigt eine Fortschrittsleiste an, wenn `ziel > 1`.
- Die Trophäenhalle (`achHall`) sortiert offene Erfolge nach Fortschritts-Quote ab und zeigt den „Als Nächstes“-Erfolg an.

### Album / Besitz
`src/js/72-patches-v3.13-v3.23.js:272–292`

- Besitz wird nach Typ gruppiert (Kostüme, Accessoires, Zuhause, Deko, Spielzeug, Gerät, Sonstiges). Verbrauchsgegenstände (Essen etc.) und kostenlose Items sind ausgenommen (`CONSUMABLE`, `free`, `upg`).

### Sparziele
`src/js/83-views-stats-diary-money-trophies.js:65–67`

- Sparziel: Name + Zielbetrag (+ Anlegetag `c`, v3.256). Einzahlen erhöht `s`. Bei Erreichen (`s >= t`) `done`, track `goal`; +50 Münzen (`GOAL_BONUS`) nur, wenn `goalBonusOk`: Ziel ≥ 20 € (`GOAL_MIN`), nicht am Anlegetag, höchstens ein Bonus pro Tag (`S.goalBonusDay`). Vorher ließ sich mit „1 € Ziel, 1 € einzahlen“ beliebig oft +50 holen.

### Hotel & Friedhof
`src/js/83-views-stats-diary-money-trophies.js:75–83` (+ `graveyardModal`)

- Hotel: Zeit eingefroren, Monster werden nicht hungrig. Einchecken kostet 50 Münzen, neues Ei (`eggModal`). Tauschen zwischen aktuellem Monster und Hotelplatz möglich.
- Friedhof: verstorbene Monster können betrachtet und (entwickelte) wiederbelebt werden (`stats.revives`).

---

## 11. Kleinere Logiken

| Bereich | Kernregel | Ort |
|---|---|---|
| **SOS** – Verlangen besiegt | Maximal 5× pro Tag Belohnung: `+15 XP`, Geist-Eigenschaft +10. Danach zählt jeder Sieg statistisch, aber ohne XP. | `70-patches-v2.60-v2.83.js:509` |
| **SOS-Kampf** | 30 Treffer in 15 Sekunden gegen den inneren Schweinehund oder einen aktiven Boss; Sieg merkt sich `_sosFoe` / `_sosDog` und kann als Widerstand gelten. | `70-patches-…:472–519` |
| **Wochenrückblick** | Sonntag 18 Uhr automatisch (sonst manuell): Quote, erledigt/geplant, beste Serie, fleißigste Quest, Top-Eigenschaft, Projekte, Arena, Bewertung (überragend ≥ 90 %, stark ≥ 70 %, solide ≥ 40 %). | `70-patches-…:57–96` |
| **Comeback / Joker** | Nach Pause: gezählte verpasste Tage, gerissene Serien (vorherige Serie ≥ 2). Joker 1× pro Woche: bis zu 2 verpasste Tage nachträglich als schwerer Tag markieren. | `70-patches-…:34–53` |
| **Münzwurf / Würfel** | Münzwurf fair 50/50; Würfel 1–6 mit animiertem 3D-Wurf, Pasch/Sextet-Erkennung. | `70-patches-…:521–603` |
| **Hard / Ruhemodus** | Schwerer Tag gilt nur bis Mitternacht: Serien brechen nicht, Pflege halbiert, Quests geben voll XP. | `70-patches-…:200–212` |

---

## 12. Wo ändere ich was? (Algorithmen)

| Aufgabe | Ort |
|---|---|
| Neue Quest-Kategorie / Rang-Werte ändern | `src/js/10-data-categories-enemies.js` (`CATS`, `RANKS`) + ggf. FAQ in `13-data-monster-lines.js` |
| Neue XP-Stufe oder Stufen-XP verschieben | `STAGE_XP` / `STAGE_NAMES` in `src/js/13-data-monster-lines.js` (+ evtl. Migration prüfen) |
| XP-Formel / Tageslimit / Multiplikator ändern | `src/js/33-simulation-xp.js` (`xpMult`, `xpAdjust`, `gainXP`, `playXP`) |
| Münzen / Freundschaft / Entwicklung ändern | `src/js/33-simulation-xp.js` (`addCoins`, `addBond`, `evolve`, `devolve`) |
| Simulations-Schritte / Verfallsraten / Tod ändern | `src/js/33-simulation-xp.js` (`stepSim`, `die`) |
| Quest-Belohnungsformel / Disziplin / Perfekter Tag | `src/js/70-patches-v2.60-v2.83.js` (`grantHabit`, `checkPerfect`) |
| Arena-Schaden / Combo / Rückfall | `src/js/41-game-logic.js` + `70-patches-…` (`damageFoe`, `resistFoe`, `relapseFoe`) |
| Beute / Glückstruhe | `src/js/41-game-logic.js` (`randomLoot`, `openChest`) |
| Neue `localStorage`-Schlüssel / Speicher-Modi | `src/js/30-state.js` + `docs/04-spielstand.md` + `docs/02-architektur.md` |

---

## 13. Pflege dieser Datei

- **Im selben Commit** wie eine Code-Änderung: wenn sich eine Formel, ein Limit oder eine Schwelle ändert, hier die betroffene Zeile korrigieren (Datei:Zeile verweist direkt in den Code).
- Nie „aus dem Gedächtnis“ schreiben: Behauptungen mit `grep -n` im Quellcode verifizieren; die lebende Definition ist `grep -n "^function NAME" src/js/*.js \| tail -1`.
- Neue globale Konstanten oder Algorithmen hier ergänzen, inklusive Abschnitt unter „Wo ändere ich was?“.

---

*Quellenstand: `src/js/33-simulation-xp.js`, `src/js/41-game-logic.js`, `src/js/70-patches-v2.60-v2.83.js`, `src/js/30-state.js`, `src/js/13-data-monster-lines.js`, `src/js/10-data-categories-enemies.js` (Stand der gelesenen Revisionen).*

---

## 14. Statistik, Tagebuch, Trophäen, Sparziele, Hotel & Friedhof

### Erfolge (`checkAch`)
`src/js/83-views-stats-diary-money-trophies.js:71`

- `checkAch()` wird bei jeder Zustandsänderung (`afterChange`) aufgerufen und prüft **alle** Einträge in `ACHIEVEMENTS` (`src/js/13-data-monster-lines.js:42–86`).
- Jeder Erfolg ist ein Tupel `[id, name, desc, predicate]`. Der Prädikat `f(S)` erhält den gesamten Spielstand und gibt `true` zurück, wenn der Erfolg freigeschaltet ist.
- Beim ersten Erfüllen: `S.ach[id] = dkey()` (Datum speichern), `addCoins(25)`, track `ach`, Toast „ERFOLG!" +25 Münzen nach 700 ms.
- Fehler in Prädikaten werden über `logErr('83:71', e)` abgefangen, nicht vom Spiel unterdrückt.

### Fortschritt anzeigen (`achProg`)
`src/js/72-patches-v3.13-v3.23.js:270–271`

- `achProg(id)` berechnet für einen nicht abgeschlossenen Erfolg den aktuellen Fortschritt `[aktuell, ziel]` und zeigt eine Fortschrittsleiste an, wenn `ziel > 1`.
- Die Trophäenhalle (`achHall`) sortiert offene Erfolge nach Fortschritts-Quote ab und zeigt den „Als Nächstes"-Erfolg an.

### Album / Besitz
`src/js/72-patches-v3.13-v3.23.js:272–292`

- Besitz wird nach Typ gruppiert (Kostüme, Accessoires, Zuhause, Deko, Spielzeug, Gerät, Sonstiges). Verbrauchsgegenstände (Essen etc.) und kostenlose Items sind ausgenommen (`CONSUMABLE`, `free`, `upg`).

### Sparziele
`src/js/83-views-stats-diary-money-trophies.js:65–67`

- siehe Abschnitt 10 „Sparziele“ (v3.256: Bonus nur für echte Ziele).

### Hotel & Friedhof
`src/js/83-views-stats-diary-money-trophies.js:75–83` (+ `graveyardModal`)

- Hotel: Zeit eingefroren, Monster werden nicht hungrig. Einchecken kostet 50 Münzen, neues Ei (`eggModal`). Tauschen zwischen aktuellem Monster und Hotelplatz möglich.
- Friedhof: verstorbene Monster können betrachtet und (entwickelte) wiederbelebt werden (`stats.revives`). Wiederbelebung kostet `50 + stage × 40` Münzen oder eine Phönix-Feder.

---

## 15. Pixel-Garten

`src/js/52-garden-case-prints.js`

### Pflanzen-Daten (`PLANTS`)

| Pflanze | Tage | Wasser | Preis | Ertrag |
|---|---|---|---|---|
| Karotte | 1 | 3 | 10 | 3× Karotte |
| Sonnenblume | 2 | 4 | 20 | 45 Münzen + 15 Laune |
| Weinrebe | 2 | 5 | 18 | 3× Trauben |
| Apfelbäumchen | 3 | 6 | 25 | 4× Apfel |
| Melone | 3 | 6 | 30 | 2× Melone |
| Kürbis | 4 | 8 | 40 | 95 Münzen |
| Erdbeeren | 2 | 4 | 16 | 4× Erdbeere |
| Kräuterbeet | 1 | 3 | 12 | 3× Tee |
| Bananenstaude | 3 | 6 | 24 | 4× Banane |
| Glühpilze | 3 | 5 | 28 | 1× Pilzsuppe + 30 Münzen |
| Wunderbohne | 5 | 10 | 0 (nicht kaufbar) | 120 Münzen + Loot 'rare' |

- Beet-Preise: `BED_PRICE = [0, 0, 150, 300]` (Beete 0 und 1 frei, 2. kostet 150, 3. 300).
- `gardenState()`: `S.garden = {beds: [null,null,null,null], open: 2, seeds: {karotte:3, sonne:1}, can: '', wq: {}}`.

### Wachstum (`plantProg`)

- `tF = min(1, (now() − planted) / (days × 864e5 × (gaertnerhandschuhe ? 0.75 : 1)))` — Zeit-Fortschritt.
- `wF = min(1, water / neededWater)` — Wasser-Fortschritt.
- `p = min(tF, wF)` — Gesamt-Fortschritt.
- `ready = tF ≥ 1 && wF ≥ 1` — erntereif.
- `wilted = !(ready) && now() − (last || planted) > 72 × 36e5` — verdorrt nach 72 h ohne Wasser.

### Gießen (`gardenWater`, `gardenOnQuest`)

- Jede erledigte Quest gießt alle Beete um `+1` (regentonne: `+2`), einmal pro Quest und Tag (`wq`-Fingerabdruck `dkey() + ':' + h.id`).
- 8 % Chance auf eine Wunderbohne als Fundstück, sonst 12 % Chance auf ein zufälliges Saatgut (Karotte/Sonne/Traube).
- Gießkanne: einmal täglich (`G.can !== dkey()`), gießt alle Beete um `+1`.

### Ernte

- Bereit: Ernte-Button liefert den `out`-Ertrag der Pflanze (Items ins Inventar, Münzen, Loot).

---

## 16. Schritte / Health Connect

`src/js/51-steps-health.js`

### Konfiguration (`stepsCfg`)

- `S.stepsCfg = {goal: 8000, on: false, status: '', last: 0, rew: '', quest: '', quests: []}` — immer dasselbe Objekt, sonst gehen Ergebnisse verloren.
- `stepsToday()`: `(S.steps || {})[dkey()] || 0`.

### Synchronisation (`syncSteps`)

- Nur in der nativen App über `@capgo/capacitor-health` (Health Connect). Im Browser: manuelle Eingabe.
- `queryAggregated` (neuere Plugin-Versionen) liefert Tages-Summen direkt; `readSamples` zählt mehrere Quellen (Handy + Uhr) doppelt — deshalb pro Tag die stärkste Quelle nehmen (`bySrc`, `Math.max`).
- Tag-für-Tag-Abfrage, damit das Limit pro Abfrage nicht greift (max. 30 Tage, ab `C.last` nur 7 Tage).
- Bei Erfolg: `C.last = now()`, `C.status = 'ok'`, `checkStepGoal()`, `save()`, `updateStepChip()`.

### Schrittziel (`checkStepGoal`)

- Einmal pro Tag, wenn `steps ≥ goal` und noch nicht belohnt (`C.rew !== dkey()`):
  - `+10 Münzen` (×2 mit `schrittmedaille`), `+15 XP` (Stärke-Eigenschaft), `+10` Laune, Animation `spinjump`.
  - Automatisch abgehakte Quests: alle geplanten, nicht erledigten Quests mit `target` werden als erledigt markiert (`h.log[d] = target`, `grantHabit(h)`).
  - Track `steps_goal`, SFX Fanfare, Toast, `save()`, `renderTop()`.

### Automatische Aktualisierung

- Beim Start, beim Zurückkehren in die App (`visibilitychange`) und alle 5 Minuten (`stepTick`, `stepSyncing`-Sperre gegen Doppelaufrufe).

---

## 17. Finanzen

`src/js/63-lock-finance-weather-misc.js:34–96`

### Datenmodell

- `S.money`: Array von Buchungen `{d: 'YYYY-MM-DD', t: 'in'|'out', c: Kategorie, n: Notiz, a: Betrag, fixed: bool}`.

### Jahres-Auswertung (`moneyExportHTML`)

- Einnahmen/Ausgaben pro Monat (Balkendiagramm), größte Ausgaben (Top 6 Kategorien), Bilanz, Sparquote `round((inc − out) / inc × 100)`, Ø Ausgabe/Monat.
- Export als CSV (`moneyCSV`: Datum;Typ;Kategorie;Notiz;Betrag;Fixkosten), Text-Kontoauszüge (`moneyStatements`), JSON (`shareTextFile` über Capacitor Filesystem + Share).

### Sperre (`moneyLockOn` / `moneyOk`)

- Biometrie (Fingerabdruck) für den Zugriff auf Finanzen, 5-Minuten-Freischaltung (`_mUnl`), zurückgesetzt bei App-Pause/Verstecken.

---

## 18. Wetter (Open-Meteo)

`src/js/63-lock-finance-weather-misc.js:99–196`

### Konfiguration (`wxCfg`)

- `S.weather = {on: false}` — Ort (lat/lon), Code, Temperatur, Wind, Zeitstempel `at`.

### Abruf (`wxFetch`)

- Alle 15 Minuten (Cache) oder bei manuellem Refresh (`force`) über `https://api.open-meteo.com/v1/forecast?...&current=temperature_2m,weather_code,is_day,wind_speed_10m&daily=...&timezone=auto`.
- Nur ungefährer Ort, keine Speicherung genauer Standortdaten.
- Bei Fehler: `w.err = 'Wetter gerade nicht erreichbar'`.

### Wetterarten (`WX`, 13 Stück)

| Code | Name | Icon |
|---|---|---|
| sun | Sonnig | ☀️ |
| hot | Heiß | 🥵 |
| partly | Leicht bewölkt | 🌤️ |
| cloudy | Bewölkt | ☁️ |
| fog | Nebel | 🌫️ |
| drizzle | Nieselregen | 🌦️ |
| rain | Regen | 🌧️ |
| storm | Starkregen | 🌧️ |
| thunder | Gewitter | ⛈️ |
| snow | Schnee | 🌨️ |
| blizzard | Schneesturm | ❄️ |
| wind | Stürmisch | 💨 |
| night | Klare Nacht | 🌙 |

`wxKindOf(code, temp, isDay, wind)` ordnet den Open-Meteo-Wettercode einer Art zu (z. B. Code 0/1 → sun/hot/night, ≥95 → thunder, 71–77/85 → snow, Wind ≥ 45 → wind).

### Reaktion (`wxReact`)

- Bei Wetterwechsel: `petSay(pick(WX_SAY[k]))` — Monster kommentiert das neue Wetter (z. B. „SCHNEE! ❄️ Schneeballschlacht?").

### Display-Effekte (`weatherBack`, `weatherFront`)

- `weatherBack(ctx)`: Himmel-Tönung, Sonne mit Strahlen, Sterne nachts, Wolken, Nebelschwaden.
- `weatherFront(ctx, p)`: Regen (mit Schirm unter dem Monster, Pfützen), Schnee (bleibt liegen, Mütze ab Stufe 2, Schneehöhe bis 3 px), Blitz & Donner (`_wxFlash`), Wind-Blätter, Hitze-Flimmern + Schweißtropfen.
- `drawUmbrella(ctx, x, top)` / `drawBeanie(ctx, x, top)`: Pixel-Requisiten für das Monster.

---

## 19. Fokus-Modus & Minispiele

`src/js/60-focus-snake.js`, `src/js/85-view-games.js`

### Fokus-Modus

- `S.focus = {start: now(), dur: Minuten}`. Währenddessen sind Pixel-Pflege, Spiele, Erleben und Shop gesperrt; Quests, Arena und Statistik gehen weiter.
- Beendung: `S.stats.focusMin += m` (Minuten), `focusXp` = Minuten ÷ 3 (`FOCUS_XP_DIV`), Tageslimit 40 ohne, 60 mit Fokuslampe (v3.343; vorher ÷ 2, 60/90), `gainXP(fx)`, `traits.learn += lp` (`lp = round(fx/2)`), `addCoins(round(m/2))`, Track `focus`, Toast, `checkAch()`.
- `checkFocus()` prüft den Ablaufende-Zeitpunkt und rechnet die Belohnung ab.

### Minispiele (alle in `85-view-games.js`)

| Spiel | Steuerung | Belohnung |
|---|---|---|
| Pixel-Regen (`catch`) | Links/rechts bewegen, Futter fangen, Kacke/Steine ausweichen | `min(80, score×2)` Münzen, `min(30, 8+score)` Laune, `min(20, 3+floor(score/2))` XP |
| Stick Bridge (`bridge`) | Gedrückt halten = Stock wächst (max. 74 px), loslassen = kippt um; trifft die Spitze die nächste Insel, läuft das Pixelmonster (mit Rucksack) hinüber, sonst stürzt es ab. Roter Punkt in der Inselmitte = perfekt (+2 statt +1). Inseln werden schmaler, Lücken größer (Stufe nach 30 Punkten) | `min(70, score×2 + perfekt)` Münzen, `min(30, 6+score)` Laune, `min(20, 3+floor(score/2))` XP |
| Pixel-Snake (`snake`) | Wischen/Pfeile, Snacks fressen, nicht beißen | `min(80, score×3)` Münzen, `min(30, 8+score×2)` Laune, `min(20, 3+score)` XP |

- `gameResult(game, title, lines, coins, fun, xp, extra)`: `addCoins(coins)`, `p.st.fun = clamp(...)`, `xp = playXP(xp)` (Tageslimit!), `addBond(2)`, `S.stats.games++`, Track `game`, `checkAch()`.
- `startGame(id)`: prüft `needAlive()`, `asleepBlock()`, Energie ≥ 10 (`-10` Energie pro Spiel).

---

## 20. Tagebuch & Selfie

`src/js/50-quest-calendar-diary-stats.js:5–49`, `src/js/55-photo-pixelfx.js`

### Tagebuch-Selfie (`diaryPhotoModal`)

- Kamera (Front/Umwelt) über `navigator.mediaDevices.getUserMedia`, oder Foto-App/Galerie (`<input type="file" capture="user">`).
- Pose (`POSES`: Jubel, Cool, Herz, Sprung, Schlaf, Schreck, Futter, Ohne Monster) und Position (links/rechts).
- Pixel-Stil über `pixFxPicker('dpfx')` (siehe 21).
- Speicherung: `S.photos.push({d, t, img, cap, diary})`, max. 40 Fotos (Ring-Puffer, älteste fliegen raus), Track `photo`, `checkAch()`, `save()`.
- Optionale hohe Auflösung (`hiResPhotos()`, v3.109): 640×640, JPEG 0,88, doppelte Auflösung.
- Album-Modus: 160×128 Thumbnail, PNG.

### Pixel-Stil für Fotos (`PIXFX`)

| Modus | Name | Stufen |
|---|---|---|
| `aus` | Original | — |
| `pix` | Pixel | 96 |
| `grob` | Grob | 48 |
| `gb` | Game Boy | 80 (4-Farb-Palette) |
| `bunt` | Bunt 90er | 64 |

- `pixFxSmall(src, mode, square)`: Bild auf kleines Pixel-Canvas herunterrechnen, Farben über `pixFxColors` anpassen.
- `pixFxFull(src, mode, targetLong)`: hochskalieren (`imageSmoothingEnabled = false`).
- `pixFxBind(root, id, onPick)`: Kacheln als HTML, speichert `S.settings.photoFx`.

---

## 21. Lebens-Kalender

`src/js/53-life-calendar.js`

### Ansichten (`CAL_LENSES`)

| Lens | Name | Färbung |
|---|---|---|
| quests | ✅ Quests | Weiß → Grün (0 % → 100 % erledigt), schwerer Tag/Ruhetag lila |
| mood | 🙂 Stimmung | `MOODS[m][1]` |
| energy | 🔋 Energie | low #ff8a8a, normal #ffd43b, high #51cf66 |
| steps | 👣 Schritte | Anteil des Tagesziels (weiß → grün) |
| arena | ⚔️ Arena | resist #7ad97a, relapse #ff8a8a |
| diary | 📖 Tagebuch | 1 Eintrag #c9b8ff, 2+ #7a4fd9 |

### Tages-Detail (`calDayInfo`)

- Geplante Quests (`isSched`), erledigte (`doneOn`), Stimmung (`S.moods[dk]`), Energie (`S.checkin[dk].energy`), Schritte, schwerer Tag (`S.hard[dk]`), Ruhetag (`isRest`), Tagebuch-Einträge (`S.diary`), kleine Siege (`S.wins`), Mini-Quests (`S.mini`), Widerstände/Rückfälle (`ev.k === 'resist'/'relapse'`), Fotos (`S.photos`).

---

## 22. Auto-Backup & Widget

`src/js/54-backup-widget.js`

### Backup-Format

- `backupText()`: `JSON.stringify({app: 'pixelyou', v: 2, at: now(), data: S})`.
- `parseBackup(txt)`: JSON oder Base64-Text (alte Fassungen).
- `validateBackupShape(d)`: prüft `habits`, `settings`, `stats`, `inv`, `owned`, `pet` (Objekte) und `hotel`, `graves`, `events`, `photos`, `rewards`, `foes` (Arrays), `coins` (finite), `schema ≤ SCHEMA_V`.

### Wiederherstellen (`restoreBackup`)

- Snapshot unter `KEY + '_prerestore'` vor dem Überschreiben. Bei Fehler: Rücksprung auf alten Stand, `saveNow()`, Toast „Wiederherstellen fehlgeschlagen".
- `load()` ruft `OLDKEY` (`pixelsaga_v1`) auf, wenn `KEY` fehlt.

### Automatisches Backup (`autoBackup`)

- Nur native App, nur mit `capP('Filesystem')`, nicht im Entwicklermodus.
- Täglich oder wöchentlich (`B.auto`), 30-Minuten-Puffer vor dem nächsten fälligen Backup.
- Schreibt unter `DOCUMENTS` oder `EXTERNAL` (`BK_DIR = 'PixelYou'`), behält nur die neuesten `B.keep` (Standard 6).
- Teilen (`shareBackup`): Datei über Capacitor Share oder Backup-Code (Base64) in die Zwischenablage.

---

## 23. Pixelmon-Leben & DEV-Inhalte

### Verhaltens-Controller (`src/js/99-pixel-life.js`)

- **EIN Verhalten zur Zeit** (Spuren 3/2/1/0, siehe docs/06-pixelmon-verhalten.md).
- Alte Engine-Animationen (`anim = {type}`) werden beim ersten Frame auf neue Pixel-FX-Reaktionen umgeleitet (`lifeUpgrade`).
- `lifeTick` startet Leerlauf-Reaktionen (`idleGap: [14,35]` s) und Alltagsszenen (`sceneGap: 6×60` s Mindestabstand, `sceneChance: 0.35`, `sceneRepeat: 45×60` s).
- Neige-Physik je Verhalten: `yield` / `hold` / `lock`.
- Sound: zeitlich geplante Geräusche je Katalog-ID (`LIFE_META`), ein Kanal, Umgebungsgeräusche pausieren.

### DEV-Inhaltskatalog (`src/js/98-dev-pixel-content.js`)

- `DEV_PIXEL_CONTENT`: stabile IDs, `kind` (animation/reaktion), `group` (display/alltag/reaktion), `title`, `description`, `tags`, `runner` (pfx/anim/display), `handler`, `trigger`, `weight`, `cooldown`, `priority`.
- `DEV_PIXEL_GROUPS = {display: '🖥️ DEV-DISPLAY-EFFEKTE', alltag: '🏠 DEV-ALLTAG', reaktion: '💬 DEV-REAKTIONEN'}`.
- `devPixelContentById(id)`, `devPixelContentStart(id, expectedKind)`.

### Pixel-FX-Toolkit (`src/js/99-dev-pixel-fx.js`)

- Natives Zeichnen im 80×64 LCD-Raster, Hooks `pfxLayer(ctx,'back'/…)` in `34-lcd.js`.
- `PFX_PAL` (App-Farben), `pfxPx`, `pfxRect`, `pfxSpr`, `pfxText`, `pfxTick`, `pfxArc`, `pfxAnchor`.
- `PFX_GLYPH` (3×5-Schrift), `pfxRng` (deterministisch).

### Szenen-Bausteine (`src/js/99-dev-pixel-scenes.js`)

- `pfxBed`, `pfxBlanket`, `pfxMoon`, `pfxStars`, `pfxZs`, `pfxFoodCrumbs`, `pfxNight`.
- Posen liefern `armL/armR` (0…1), `legL/legR` (px), `turn` (−1…+1), `nod` (−1…+1).

---

## 24. Wo ändere ich was? (vollständig)

| Aufgabe | Ort |
|---|---|
| Neue Quest-Kategorie / Rang-Werte | `src/js/10-data-categories-enemies.js` (`CATS`, `RANKS`) |
| Neue XP-Stufe / Stufen-XP | `STAGE_XP` / `STAGE_NAMES` in `src/js/13-data-monster-lines.js` |
| XP-Formel / Tageslimit / Multiplikator | `src/js/33-simulation-xp.js` (`xpMult`, `xpAdjust`, `gainXP`, `playXP`) |
| Münzen / Freundschaft / Entwicklung | `src/js/33-simulation-xp.js` (`addCoins`, `addBond`, `evolve`, `devolve`) |
| Simulations-Schritte / Verfallsraten / Tod | `src/js/33-simulation-xp.js` (`stepSim`, `die`) |
| Quest-Belohnung / Disziplin / Perfekter Tag | `src/js/70-patches-v2.60-v2.83.js` (`grantHabit`, `checkPerfect`) |
| Arena-Schaden / Combo / Rückfall | `src/js/41-game-logic.js` + `70-patches-…` (`damageFoe`, `resistFoe`, `relapseFoe`) |
| Beute / Glückstruhe | `src/js/41-game-logic.js` (`randomLoot`, `openChest`) |
| Neue `localStorage`-Schlüssel / Speicher-Modi | `src/js/30-state.js` + `docs/04-spielstand.md` |
| Pflege-Aktionen | `src/js/35-care-actions.js` |
| Erfolge / Album / Sparziele / Hotel / Friedhof | `src/js/83-views-stats-diary-money-trophies.js` + `72-patches-v3.13-v3.23.js` |
| Garten (Pflanzen, Wachsen, Gießen, Ernte) | `src/js/52-garden-case-prints.js` |
| Schritte / Health Connect | `src/js/51-steps-health.js` |
| Finanzen (Buchungen, Export, Sperre) | `src/js/63-lock-finance-weather-misc.js:34–96` |
| Wetter (Open-Meteo, Display-Effekte) | `src/js/63-lock-finance-weather-misc.js:99–196` |
| Fokus / Minispiele | `src/js/60-focus-snake.js`, `src/js/85-view-games.js` |
| Tagebuch-Selfie / Pixel-Stil | `src/js/50-quest-calendar-diary-stats.js`, `src/js/55-photo-pixelfx.js` |
| Lebens-Kalender | `src/js/53-life-calendar.js` |
| Backup / Widget | `src/js/54-backup-widget.js` |
| Pixelmon-Leben (Controller, Spuren, Tilt, Sounds) | `src/js/99-pixel-life.js` |
| DEV-Katalog (IDs, Trigger, Gewichte) | `src/js/98-dev-pixel-content.js` |
| Pixel-FX (Toolkit, Laufzeit, Handler) | `src/js/99-dev-pixel-fx.js` |
| Szenen / Reaktionen | `src/js/99-dev-pixel-scenes.js`, `src/js/99-dev-pixel-reactions.js` |
| DEV-Menü | `src/js/95-dev-pixel-menu.js` |

---

## 25. Pflege dieser Datei

- **Im selben Commit** wie eine Code-Änderung: wenn sich eine Formel, ein Limit oder eine Schwelle ändert, hier die betroffene Zeile korrigieren (Datei:Zeile verweist direkt in den Code).
- Nie „aus dem Gedächtnis" schreiben: Behauptungen mit `grep -n` im Quellcode verifizieren; die lebende Definition ist `grep -n "^function NAME" src/js/*.js | tail -1`.
- Neue globale Konstanten oder Algorithmen hier ergänzen, inklusive Abschnitt unter „Wo ändere ich was?".

---

*Quellenstand: `src/js/33-simulation-xp.js`, `src/js/41-game-logic.js`, `src/js/70-patches-v2.60-v2.83.js`, `src/js/30-state.js`, `src/js/13-data-monster-lines.js`, `src/js/10-data-categories-enemies.js`, `src/js/35-care-actions.js`, `src/js/83-views-stats-diary-money-trophies.js`, `src/js/72-patches-v3.13-v3.23.js`, `src/js/52-garden-case-prints.js`, `src/js/51-steps-health.js`, `src/js/63-lock-finance-weather-misc.js`, `src/js/60-focus-snake.js`, `src/js/85-view-games.js`, `src/js/50-quest-calendar-diary-stats.js`, `src/js/55-photo-pixelfx.js`, `src/js/53-life-calendar.js`, `src/js/54-backup-widget.js`, `src/js/99-pixel-life.js`, `src/js/98-dev-pixel-content.js`, `src/js/99-dev-pixel-fx.js`, `src/js/99-dev-pixel-scenes.js` (Stand der gelesenen Revisionen).*


## 18. Ökonomie: alle Münzquellen und die Simulation (v3.256)

### Münzquellen (Stand v3.256, aus dem Code)
| Quelle | Betrag | Grenze |
|---|---|---|
| Quest (`grantHabit`) | Rang E 3 · D 6 · C 9 · B 15 · A 24 · S 36, × Serie (bis +20 %), × 1,5 bei „wenig Energie“, Finanzen × 1,3, Klee × 1,15 | pro Quest und Tag einmal (Zähl-Quests ohne Ziel: abnehmend, max. 10 Runden) |
| Fundstück beim Abhaken | 8 %: halb Essen, halb 5–15 Münzen | – |
| Perfekter Tag (`checkPerfect`) | +10 | 1× am Tag, ab 3 geplanten Quests |
| Mini-Quest (`markMini`) | +4 | je Mini-Quest 1× am Tag |
| Kleiner Sieg | +2 | 5× am Tag |
| Check-in / Tagebuch / Geld-Eintrag | +3 / +5 / +3 | je 1× am Tag (Tagebuch seit v3.256 auch nach Löschen + neu) |
| Glückstruhe | 15–55 (Glücksmünze × 1,5) + 40 % Beute | 1× am Tag |
| Minispiele (`gameResult`) | je Spiel bis 30–80 | **v3.256: höchstens `GAME_COIN_DAY` = 40 am Tag**; jedes Spiel kostet 10 Energie |
| Fokus | Minuten / 2 | – (dauert echte Zeit) |
| Freundschaft (`addBond`) | 20 × Stufe | **v3.256: höchstens 60, jede Stufe einmal** |
| Boss besiegt | maxHp / 3 | je Gegner einmal |
| Erfolg | +25 | je Erfolg einmal |
| Sparziel | +50 | **v3.256: Ziel ≥ 20 €, nicht am Anlegetag, 1× am Tag** |
| Schrittziel | +10 (Medaille × 2) | 1× am Tag |
| Ausflug | 10 + Dauer/3 (Koffer × 1,5) | dauert echte Zeit |
| Geburtstag Pixelmonster / Nutzer | min(200, 50 × Jahre) / +100 | 1× im Jahr |
| Comeback nach ≥ 3 Tagen | +30 | – |

### Simulation (`node scripts/oekonomie-sim.js 365`)
Spielt mit der echten App vier Spielertypen ein Jahr lang durch (Uhr verstellt, fester Zufall, nichts gekauft). Ergebnis **verdiente Münzen pro Tag (Ø über 365 Tage)**:

| Spielertyp | vorher (v3.255) | nachher (v3.256) | Quests-Anteil nachher |
|---|---|---|---|
| wenig (3 Quests, 50 %) | 46 | 31 | 65 % |
| mittel (6 Quests, 75 %, 2 Spiele) | 287 (und steigend) | 133 (gleichbleibend) | 40 % (+ Truhe 20 %) |
| viel (10 Quests, 95 %, 6 Spiele) | 1.140 (und steigend) | 275 (gleichbleibend) | 55 % |
| „Spieler“ (2 Quests, 12 Spiele) | 869 | 120 | 10 % (Spiele inkl. Freundschaft 52 %, Truhe 34 %) |

Befund vorher: Das Freundschafts-Geschenk (20 × Stufe) wuchs quadratisch – nach einem Jahr eifrigen Spielens über 200.000 Münzen allein daraus; Minispiele lieferten bei vielen Spielen über 80 % aller Münzen. Alle einmaligen Shop-Artikel zusammen kosten ≈ 74.000 Münzen: vorher bei „viel“ nach rund 2 Monaten alles gekauft, nachher nach rund 9 Monaten („mittel“: rund 1½ Jahre, „wenig“: Jahre – einzelne Wünsche aber nach wenigen Wochen).
XP: Stufe 10 (`STAGE_XP[10]` = 11.500) erreicht „wenig“ nach etwa einem Jahr, „mittel“ nach gut 2 Monaten, „viel“ nach gut einem Monat – unverändert gelassen (danach geht es mit neuem Ei/Hotel weiter).
