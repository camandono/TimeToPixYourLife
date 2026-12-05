# Quests – der Kern von PixelYou

> Stand: v3.221. Diese Datei beschreibt den **Quest-Bereich vollständig**: Datenmodell, Planung, Abhaken und Belohnung, die Ansicht im Reiter „Quests“, alle Fenster, Helfer und Erweiterungspunkte.
> Die genauen **Formeln** (XP, Münzen, Disziplin, Serienbonus, Schaden) stehen in `docs/09-algorithmen.md` Abschnitt 5 – hier wird nur verwiesen.
> Grundsatz (siehe `docs/11-konzept-verbesserungen.md`): **Motivation ohne Druck.** Quests stehen an erster Stelle, der Bereich bleibt **ruhig und gut lesbar** – keine wilden Grafiken in Quest-Fenstern.

---

## 1. Überblick

| Begriff | Bedeutung |
|---|---|
| **Quest** | Ein Eintrag in `S.habits[]` (historischer Name „habit“). Drei Arten: regelmäßig (`check`), zählen (`count`), einmalig (`once`). |
| **Kategorie** | Eine von `CATS` (9 Standard + eigene). Jede trainiert eine **Eigenschaft** des Pixelmonsters (z. B. Fitness → Stärke). |
| **Rang** | Schwierigkeit E–S (`RANKS`), bestimmt XP, Münzen und Arena-Schaden. |
| **geplant / fällig** | `isSched(h, k)` – die Quest steht am Tag `k` an. |
| **erledigt** | `doneOn(h, k)` – am Tag `k` erfüllt. |
| **Serie** | `streakOf(h)` – zusammenhängende erledigte geplante Tage bis heute. |
| **Beleg** | Jede Belohnung wird in `h.rew[k].list` gebucht, damit „Rückgängig“ exakt dasselbe abzieht. |
| **Favorit** | Eine **Vorlage** (`S.favs[]`), aus der man eine Quest jederzeit neu anlegt. Nicht dasselbe wie „Lieblings-Quest“. |
| **Projekt** | Freier Ordner quer zu Kategorien (`h.project`, Metadaten in `S.projects`). |
| **Mini-Quest** | Kleine Schritte für zwischendurch (`MINI_QUESTS` + eigene), +5 XP. |
| **Kleiner Sieg** | Etwas, das nicht auf der Liste stand (`S.wins[]`), +4 XP. |

**Tages-Schlüssel:** Alles läuft über `dkey()` (`'YYYY-MM-DD'`, `00-core-utils.js`). `S.settings.dayStart` verschiebt den Tageswechsel (z. B. 3 Uhr nachts zählt noch zu gestern). Nie `new Date()` direkt für Quest-Tage benutzen.

---

## 2. Wo was lebt (Dateikarte)

| Datei | Inhalt |
|---|---|
| `10-data-categories-enemies.js` | `CATS`, `CAT`, `RANKS`, `traitLv`, `PRESETS` (Vorschläge je Kategorie, `QP(t, r, mini, opts)`), `MINI_QUESTS` |
| `30-state.js` | `defaultState()` (Felder siehe §3), `track()`, `questEvents()` (alle Abhak-Ereignisse ohne zurückgenommene) |
| `32-reminders.js` | `scheduleNotifs()` – Tageserinnerung, Abend-Check, **Quest-Erinnerung je Uhrzeit** (`h.remind`, 3 Tage voraus) |
| `40-ui-helpers.js` | eigene Kategorien (`newCatForm`, `addCustomCat`, `setCatColor`, `catIc`), `rankBadge`, `undoRegister`/`undoLast` |
| `41-game-logic.js` | `isSched`, `doneOn`, `isRest`, `streakOf`, Serienbonus, `toggleHabit`, `incHabit`, Checkliste (`ckDone`, `toggleCheckItem`), `allMini` |
| `44-view-quests.js` | **Reiter-Ansicht** `viewQuests`, Karten `qRow`, `qPlan`, `qWeek`, Archiv, `bindQuests`, Siege, **Quest-Fenster** `habitModal`, `starterQuests`, `qIntro` |
| `50-quest-calendar-diary-stats.js` | Statistik je Quest (`habitStatModal`, `stHabitStats`), CSV-Export `habitsCSV` |
| `51-steps-health.js` | Schrittziel kann ausgewählte Quests automatisch abhaken (`stepsCfg().quests`) |
| `53-life-calendar.js` | Kalender (`calModal`, `calDayInfo`) – geplante/erledigte Quests je Tag |
| `54-backup-widget.js` | Android-Widget: Abhaken vom Startbildschirm (`widgetPending`) |
| `64-help-permissions-sounds.js` | **Favoriten-Grundlagen**: `FAV_KEYS`, `favKey`, `favList`, `favFromHabit`, `favOf`, `habitByFav`, `favToggle`, `favAdd` |
| `70-patches-v2.60-v2.83.js` | **lebende Fassung** von `grantHabit` / `ungrantHabit` / `revokeHabitToday`, `markMini`, `checkPerfect`, `afterChange`, `questFollow`, Tageszeit (`TOD`, `todOf`, `todRank`, `todField`), `streakAt`, Schwerer Tag (`hardModal`), Favoriten-Fenster (`favModal`, `favDetail`, `favEdit`), Projekt-Statistik |
| `71-patches-v2.80.js` | **Projekte**: `projMeta`, `projList`, `projCol`, `projRename`, `projProgress`, `viewQuestsByProject`, `projDetail`, `projModal`, `projPicker` |
| `72-patches-v3.13-v3.23.js` | Hüllen um `toggleHabit`/`incHabit`: Abhak-Animation (320 ms), **Checkliste muss fertig sein** (`ckBlock`); DEV-Schnellaktionen `qperfect`, `qundo` |
| `73-patches-v3.24-v3.38.js` | Kategorien verwalten (`CAT_FIXED`, `catDeletable`, `catColRow`, `deleteCustomCat`, `catRestore`, `registerCustomCats`), `resetTransientUI` |
| `76-deadlines.js` | **Fristen**: `dueState`, `dueText`, `dueChip`, `dueItems`, `dueBanner` (Pixel-Reiter), `dueStrip` (Quest-Reiter), `dueSay` |
| `77-repeat-skip.js` | **Wiederholung & Überspringen**: `REP_MODES`, `schedRule`, `repLabel`, `repField`, `skipToday`/`unskipToday`, `skipBox`, Wischen `bindQuestSwipe` |
| `99-quest-sign.js` | Steuerkreuz ↓ im Pixel-Reiter: Pixelmonster hält ein Schild mit der nächsten offenen Quest (`qsOpenList`) |
| CSS `60-quest-hud.css` | Kopf (v3.212), ruhige Quest-Fenster (`.qintro`, `.qform`), Quest-Liste (v3.213) |

> **Achtung „lebende Fassung“:** Einige Funktionen sind in späteren Dateien neu definiert oder umhüllt (Dateien werden nach Namen sortiert verkettet, die spätere gewinnt). Vor einer Änderung immer `grep -n "function NAME\|NAME = " src/js/*.js` – sonst ändert man eine tote Kopie. Bekannt: `grantHabit`, `ungrantHabit`, `markMini`, `afterChange` (70), `toggleHabit`/`incHabit` (Hüllen in 72).

---

## 3. Datenmodell

### 3.1 Eine Quest (`S.habits[i]`)

```js
{
  id: 'k3x9…',          // uid()
  name: 'Spazieren gehen',
  desc: '',             // optional, ≤160 Zeichen, klein unter dem Namen
  cat: 'fit',           // Schlüssel in CAT (auch eigene Kategorien 'c…')
  type: 'check',        // 'check' regelmäßig · 'count' zählen · 'once' einmalig
  rank: 'C',            // E D C B A S
  mini: '',             // Mini-Version für schwere Tage / wenig Energie
  days: [],             // bei rep.m === 'days': Wochentage 0=So … 6=Sa, leer = täglich
  rep: {m: 'days'},     // Wiederholung, siehe §4
  skip: [],             // übersprungene Tage 'YYYY-MM-DD' (max. 60 Tage zurück)
  snooze: '',           // einmalig: erst ab diesem Tag wieder offen
  target: 0, unit: '', step: 1,   // nur 'count': Tagesziel (0 = ohne), Einheit, Schrittweite
  due: '',              // nur 'once': Frist 'YYYY-MM-DD'
  doneDate: null,       // nur 'once': Tag des Erledigens
  checklist: [{t: 'Aufwärmen', done: false}],  // 'once': done direkt · sonst Tageshaken in ckLog
  ckLog: {'2026-11-29': [0, 2]},               // wiederkehrend: erledigte Punkte heute (nur der heutige Tag bleibt)
  remind: '08:30',      // Erinnerung (nur an geplanten, offenen Tagen)
  tod: 'm',             // Tageszeit m/d/e, sonst aus remind abgeleitet (todOf)
  project: 'Umzug',     // optional
  favId: 'f…',          // Verknüpfung zur Vorlage in S.favs
  created: 1764400000000,
  archived: '2026-11-20',  // gesetzt = im Archiv (steht nie an, reißt keine Serie)
  log: {'2026-11-29': 1},  // Tageswert: 1 erledigt · count: Anzahl
  rew: {'2026-11-29': {xp, coins, n, low, list: [{xp, coins, tr, bond, disc, dmg, foe, pid}]}},  // Belege
  undo: {'2026-11-29': [ … ]},  // zurückgenommene Belege (nur heute), für „erneut abhaken ohne neue Extras“
  best: 12,             // Rekord-Serie
  chests: [7, 14],      // bereits vergebene Serien-Truhen
}
```

### 3.2 Weitere Felder in `S`

| Feld | Inhalt |
|---|---|
| `S.habitTrash[]` | gelöschte Quests (max. 60) – `favAdd` holt sie mit alter Statistik zurück |
| `S.favs[]` | Vorlagen: `{fid, saved, …FAV_KEYS}` (`name, cat, type, rank, mini, target, unit, step, days, remind, checklist, project, tod, desc`) |
| `S.projects{name}` | `{col, goal, due, created, doneAt}` |
| `S.customCats[]`, `S.catArchive[]`, `S.hiddenCats[]`, `S.catCols{}` | eigene/gelöschte Kategorien, Farben |
| `S.mini{k: [ids]}`, `S.miniRew{k}`, `S.customMini[]`, `S.miniHidden[]` | Mini-Quests |
| `S.wins[]` | Kleine Siege `{d, t, ts}` |
| `S.hard{k: true}` | Schonmodus („Schwerer Tag“) an diesem Tag |
| `S.restDays[]` | Tage mit Ruhemodus (Einstellung `S.settings.rest`) |
| `S.perfect{k}` | Perfekter-Tag-Bonus (Beleg zum Zurücknehmen) |
| `S.checkin{k}.energy` | Energie des Tages; `'low'` → `lowEnergy()` (+50 % Mut, Mini-Versionen sichtbar) |
| `S.events[]` | Ereignis-Protokoll; Quest-relevant: `quest`, `quest_undo`, `quest_skip`, `quest_snooze`, `count`, `mini`, `mini_undo`, `win`, `perfect`, `fav_add` |
| `S.stats` | `totalDone`, `lowDone`, `bestStreak`, `miniDone`, `restDays` |

### 3.3 Ansichts-Zustand `S.ui` (wird gespeichert)

| Feld | Werte | Bedeutung |
|---|---|---|
| `questCat` | `all` · `open` · `done` · `due` · `fav` · `archive` · Kategorie-ID | Filter-Chip |
| `questProj` | Projektname oder `''` | Projektfilter |
| `qGroup` | `cat` (Standard) · `list` · `proj` | Gruppierung |
| `fold{catId}` | `true/false` | eingeklappt; **nie angefasst = offen, solange heute etwas zu tun ist** (v3.211) |
| `miniOpen`, `miniEdit` | bool | Mini-Quest-Block offen / bearbeiten |
| `qDoneK` | Tag | „Alles geschafft“-Effekt nur einmal am Tag |
| `newCat` | Objekt/null | Formular „Neue Kategorie“ im Quest-Fenster |

**Regel (v3.211):** Filter, Gruppierung und Einklappen bleiben beim Reiterwechsel und Neustart erhalten. `resetTransientUI` setzt im Quest-Bereich nur ein leeres Archiv zurück auf „Alle“. Wer neue UI-Zustände einführt: in `S.ui` ablegen, mit `save()` speichern, in `tests/ui-zustand.test.js` absichern.

---

## 4. Planung: Wann steht eine Quest an?

Einzige Quelle: **`schedRule(h, k)`** in `77-repeat-skip.js` (`isSched` ruft sie auf).

Reihenfolge der Prüfung:
1. archiviert → nie fällig
2. `once`: erledigt → nur am `doneDate`; sonst offen, außer `snooze > k` (**eine Frist `due` macht sie nicht „erst später“ fällig** – die Quest ist ab Anlegen offen, die Frist färbt nur ein)
3. an `k` erledigt → zählt immer als geplant (Extras zählen mit)
4. in `h.skip` → nicht geplant (zählt nicht als verpasst, Serie bleibt)
5. nach Wiederholung `h.rep.m`:

| `rep.m` | Feld | Regel |
|---|---|---|
| `days` (Standard) | `h.days` | an den gewählten Wochentagen, leer = täglich |
| `week` | `n` (1–7) | X-mal pro Woche (Mo–So). Ziel erreicht → Rest der Woche frei. Vergangene Tage gelten erst **am Sonntag** als verpasst. |
| `every` | `n` (2–60) | alle X Tage **nach dem letzten Erledigen** (verschiebt sich mit) |
| `month` | `d` (1–31) | ab dem Tag des Monats offen, bis erledigt; 31. → letzter Tag |
| `year` | `md` `'MM-DD'` | ab dem Datum offen, bis erledigt |

Hilfen: `repLabel(h)` (Anzeigetext), `nextDueK(h)`, `freeTxt(h)` („heute frei“, „wieder morgen“ …), `weekInfo(h)`.

**Überspringen / Verschieben:** `skipToday(id)` – wiederkehrend: Tag in `h.skip`; einmalig: `h.snooze = morgen`. Auslöser: **nach links wischen** auf der Karte (`bindQuestSwipe`, > 70 px) oder Knopf `skipBox` im Quest-Fenster. `unskipToday` hebt auf.

**Erledigt:** `doneOn(h, k)` – `once`: `doneDate === k`; `count` mit Ziel: `log[k] >= target`; sonst `log[k] >= 1`.

**Serie:** `streakOf(h)` läuft bis 500 Tage zurück; ein offener **heutiger** Tag, Schonmodus-Tage (`S.hard`) und Ruhetage (`isRest`) unterbrechen nicht. `streakAt(h, k)` = dasselbe zu einem Stichtag. Bonus: +2 % je Serientag, max. +20 % (`streakBonusPct`).

---

## 5. Abhaken, Belohnen, Zurücknehmen

```
Tipp auf ✓ ─► toggleHabit(id)
   ├─ Hülle 72: Checkliste offen? → ckBlock (Hinweis, nichts passiert)
   ├─ Hülle 72: Abhak-Animation 320 ms (Karte bleibt kurz sichtbar)
   └─ 41: once → doneDate / sonst log[k] = 1  →  grantHabit(h)  →  afterChange()
Tipp auf + / − ─► incHabit(id, ±1)  (Zähl-Quest; Übergang offen→erreicht = grantHabit, zurück = ungrantHabit)
Nochmal tippen ─► ungrantHabit(h)  (zieht exakt den letzten Beleg ab)
```

**`grantHabit(h, isPlus)`** (70) – Details und Zahlen in `docs/09` §5:
- XP, Münzen nach Rang; Multiplikator aus Serienbonus, wenig Energie (+50 %), Zählrunde (1 / ½ / ¼).
- Eigenschaft der Kategorie, Freundschaft, Disziplin (+8, max. 30/Tag).
- **Arena:** passender, nicht besiegter Gegner gleicher Kategorie bekommt Schaden.
- Serien-Truhen bei 7/14/30/60/100 Tagen, 8 % Fundstück, Garten (`gardenOnQuest`).
- Pixelmonster-Reaktionen: `lifeQuestNote` (Spruch zur Kategorie), `walkCheer` (draußen jubeln), Quest-Animation, „alles geschafft“ (`petSayFrom('allDone')`, `raAllDone`).
- Nachmeldungen (Treffer, Truhe, Fundstück) laufen über **`questFollow(kind, fn, alt)`** nacheinander, damit sich nichts überlagert.
- Wurde heute schon zurückgenommen (`h.undo[k]`), bucht erneutes Abhaken **nur das Abgezogene zurück** – keine neuen Zufalls-Extras (Schutz gegen Abhak-Spam).

**`afterChange()`** (70): `checkPerfect()` (≥ 3 geplante wiederkehrende Quests alle erledigt → Bonus; bei Rückgängig wieder weg) → `checkAch()` → `save()` → `renderTop()` → `renderView()` → `scheduleNotifs()`. **Jede Quest-Änderung endet mit `afterChange()`.**

**Löschen** (Quest-Fenster, zweistufig „Wirklich löschen?“): `revokeHabitToday` nimmt heutige Belohnungen zurück, Quest wandert nach `S.habitTrash`, `undoRegister('quest')` → Toast mit Rückgängig. **Archivieren** (`archiveHabit`) ist die sanfte Alternative.

**Andere Abhak-Wege:** Widget (`widgetPending`, auch nachträglich für vergangene Tage ohne Belohnung), Schrittziel (`checkStepGoal`), DEV (`qperfect`, `qundo`, Simulation). Neue Wege **immer** über `grantHabit`/`ungrantHabit` buchen, nie `log` allein setzen (sonst fehlen Belege und Rückgängig stimmt nicht).

---

## 6. Der Reiter „Quests“ (`viewQuests`)

Aufbau von oben nach unten:

1. **Tutor** (`tutor('quests')`, einmalig)
2. **Schonmodus-Banner** (`.hardban`), wenn `S.hard[heute]`
3. **Kopf** (`.qhead`, v3.212): LCD-Zähler „x von y“, Tag, Segmentbalken (max. 16), Motivationssatz (`qhTxt` je Fortschritt, sanftere Sätze im Schonmodus), Knöpfe **＋ Neue Quest** (`#addq`) und **★ Favoriten** (`#favq`, Zahl = Vorlagen)
4. **Schnellknöpfe** (`.qquick`): Fokus-Timer, Kleiner Sieg, Kalender, Schwerer Tag
5. Hinweis bei wenig Energie / Ruhemodus (`.qnote`)
6. im Schonmodus: **Mini-Quests oben**
7. **Fristen-Leiste** `dueStrip()` (nur bei ≤ 3 Tagen, antippen → Filter FRISTEN)
8. **Filter & Gruppierung** (`.qfilter`): PROJEKT ▾ · ALLE · OFFEN · ERLEDIGT · FRISTEN · FAVORITEN · Kategorien · 📦 ARCHIV; Umschalter Kategorien / Liste / Projekte; ＋ PROJEKT
9. **Leeres Brett** (`.qboard`), wenn noch keine Quest existiert → `starterQuests()`
10. **Inhalt** je Gruppierung:
    - `cat`: ein `.catsec` je Kategorie (Kopf mit Symbol, Eigenschaft + Level, Pips, x/y, ▸/▾)
    - `list`: eine flache Liste
    - `proj`: `viewQuestsByProject`
    - Archiv: `viewQuestsArchive` (Zurückholen)
11. **Mini-Quests** (sonst unten), **Kleine Siege heute**

**Sortierung in einer Gruppe:** geplant vor frei → offen vor erledigt → Favorit → Tageszeit (`todRank`; in der Liste Tageszeit vor Favorit).

**Quest-Karte `qRow(h)`:** Name, ⭐ wenn Favorit, „· heute frei“ wenn nicht geplant; Beschreibung; Zeile mit Rang, Art/Wiederholung (`qPlan`), Frist-Chip, Projekt, Tageszeit, 🔔; unten 7-Tage-Kästchen (`qWeek`: ok/offen/verpasst/geschützt/nicht geplant/noch nicht angelegt), Serie mit Bonus, Checkliste x/y, Rekord. Rechts der Haken (`.qchk`) bzw. der Zähler (− x/y +). Antippen der Karte öffnet `habitModal(id)`. Wischen nach links = überspringen.

Ereignis-Bindung: `bindQuests()` (aus `bindView` in 43 aufgerufen). Muster: `on(selector, fn)` mit `stopPropagation`.

### 6.1 Zwei Ansichten: Pixel und Clean (ab v3.329)

`S.settings.questDesign` wählt die Ansicht (`'pixel'` Standard, `'clean'`; Schalter: Einstellungen → Gerät & Display „Quest-Ansicht“, ab v3.332). Die einzige Weiche steht in `renderView` (`42-render-shell.js`): `qcOn() ? viewQuestsClean() : viewQuests()`. Clean steht in `44-view-quests-clean.js` / `44-quests-clean.css` (Präfix `.qc-`, keine Bilder, Sprites, Pixelschrift oder Emojis, nur Linien-Symbole aus `qcIcon`). Aufbau und Etappen: `docs/26-story-konzept.md` §6.1.

**Regel: Neue Quest-Funktionen immer in BEIDEN Ansichten ergänzen.** Gemeinsam genutzt werden:
- `questFilter(k)` und `questSort(k, 'cat'|'list')` – Filter und Reihenfolge (Test `tests/quests-clean.test.js` vergleicht beide Ansichten),
- die `data-*`-Attribute (`data-q`, `data-inc`, `data-dec`, `data-edit`, `#addq`, `#favq` …), die `bindQuests` bindet – keine eigene Klick-Logik in Clean,
- Zustand in `S.ui` (`questCat`, `qGroup`, `fold`, `questProj`, `miniOpen`), der beim Wechsel erhalten bleibt; nur `S.ui.qcPanel` (Filterfeld auf/zu) gehört allein zu Clean.
- Clean-Regeln: keine Bilder/Sprites/Pixelschrift/Emojis, Knöpfe ≥ 44 px mit Text oder `aria-label`, Textfarben ≥ 4,5 : 1 (Test in `tests/quests-clean.test.js`).

---

## 7. Fenster

| Fenster | Funktion | Hinweise |
|---|---|---|
| **Neue Quest / Quest bearbeiten** | `habitModal(id, preset, onDone)` | arbeitet auf einer **Kopie** `h`; `draw()` zeichnet neu, `sync()` liest Felder vorher aus. Pflicht: Name, Art, Wie oft, Kategorie, Rang. „Mehr Optionen“ (eingeklappt, Zähler zeigt belegte Felder): Beschreibung, Mini, Erinnerung, Tageszeit, Checkliste, Projekt. Unten: Speichern (grün) · Archivieren · Löschen (rot, zweistufig). Klasse `.qform` = ruhige Gestaltung, Kopf `qIntro(...)`. |
| **Quests auswählen** | `starterQuests(fromOnboarding)` | Vorschläge aus `PRESETS` je Kategorie, Mehrfachauswahl; schon vorhandene Namen gesperrt; im Onboarding geht es danach zu den Gegnern |
| **Favoriten** | `favModal` → `favDetail` → `favEdit` | Vorlagen gruppiert nach Kategorie; ＋ hinzufügen, ↺ mit alter Statistik zurück (aus `habitTrash`), Mehrfachauswahl, Kopieren, Löschen |
| **Projekte** | `projModal`, `projDetail` | Farbe, Ziel, Frist, Fortschritt, Quests im Projekt |
| **Schwerer Tag** | `hardModal` | Schonmodus für heute an/aus |
| **Kleiner Sieg / Archiv** | `winModal`, `winArchive` | max. 5 belohnte Siege pro Tag |
| **Kalender** | `calModal(dayKey)` | Rückblick je Tag |
| **Statistik je Quest** | `habitStatModal(id)` | Uhrzeit-/Wochentag-Verteilung, Quote |

**Gestaltungsregeln für Quest-Fenster:** ruhig, lesbar, helle Abschnittskarten, keine Animationen außer kurzem Feedback. Knöpfe: grün = bestätigen, rot = löschen, neutral = abbrechen.

---

## 8. Sonderzustände

- **Schwerer Tag** (`S.hard[k]`): Serien bleiben heil, Mini-Quests oben und immer offen, halbe Pflege-Abnahme, endet um Mitternacht.
- **Wenig Energie** (Check-in `low`): +50 % Mut-Bonus, Mini-Versionen werden auf Karten angezeigt.
- **Ruhemodus** (`S.settings.rest`): Tage landen in `S.restDays`, reißen keine Serie.
- **Archiv:** archivierte Quests stehen nie an und zählen in keiner Quote.

---

## 9. Verbindungen zum Rest der App

| Wohin | Wie |
|---|---|
| Pixelmonster | XP, Eigenschaft je Kategorie (Radar `drawTraitRadar`), Disziplin, Freundschaft, Sprüche, Quest-Animation, Reiter-Animationen (`67-reiter-anim.js`: Flagge, Zettel) |
| Arena | Schaden am Gegner gleicher Kategorie |
| Garten | `gardenOnQuest(h)` |
| Pixel-Reiter | Fristen-Banner, Steuerkreuz ↓ Quest-Schild (`99-quest-sign.js`) |
| Erinnerungen | `scheduleNotifs` (Tag, Abend, Serie, je Quest) |
| Statistik / Kalender / CSV | über `questEvents()` und `log` |
| Widget | Liste heute + Abhaken |
| Pixel-Update (Programmcode) | `track()` → `fwOnEvent` |

---

## 10. Erweitern – Kochrezepte

**Neuer Vorschlag für eine Kategorie:** in `PRESETS[cat]` `QP('Titel', 'Rang', 'Mini', {type, days, target, unit, step})` ergänzen.

**Neue Kategorie als Standard:** in `CATS` + `CAT_DEF_COL` (Farbe) eintragen; Symbol muss in `ic()` existieren; überlegen, ob sie in `CAT_FIXED` (nicht löschbar) gehört; Gegner-Kategorien prüfen.

**Neues Quest-Feld:**
1. Standardwert in `habitModal` (neues Objekt) und in `favAdd`/`starterQuests`, falls nötig
2. Eingabe im Fenster (Pflicht oben oder in „Mehr Optionen“) + `sync()`
3. Soll es in Vorlagen mit? → `FAV_KEYS` ergänzen
4. Anzeige in `qRow` (ruhig halten!)
5. Bei Spielstand-Bedeutung: Migration in `30-state.js` (`SCHEMA_V`, `MIGRATIONS`) und `docs/04-spielstand.md`

**Neue Wiederholungsart:** `REP_MODES`, Fall in `schedRule`, `repLabel`, `repField`, `bindRepField`, ggf. `freeTxt`; Tests in `tests/schedule.test.js`.

**Neuer Filter:** Chip in der `.qfilter`-Zeile (`data-qc`), Bedingung in `qf` (viewQuests), Leer-Hinweis; `habitModal` darf den Filternamen nicht als Kategorie übernehmen (Liste `['all','open','done','fav','due','archive']` ergänzen).

**Neue Belohnung beim Abhaken:** in `grantHabit` **mit Beleg** in `R.list` speichern und in `ungrantHabit` exakt abziehen; Nachmeldungen über `questFollow`. Tests: `tests/habits.test.js`.

**Neuer Abhak-Weg (z. B. Sprache, Uhr):** `doneOn` prüfen → `log`/`doneDate` setzen → `grantHabit(h)` → `afterChange()`.

---

## 11. Stolperfallen

- **Lebende Fassung** suchen (siehe §2) – Patches überschreiben frühere Definitionen.
- **Tage nur als Schlüssel** (`dkey`, `kAdd`, `kDays`, `fromKey`) vergleichen, nie mit Uhrzeiten.
- `isSched` meldet erledigte Tage immer als geplant – für „offen“ immer `isSched && !doneOn`.
- Einmalige Quests mit Frist sind **sofort** offen; nur `snooze` versteckt sie.
- `ckLog` behält nur den heutigen Tag; die Checkliste blockiert das Abhaken nur, wenn der Haken-Knopf sichtbar ist (UI-Hülle 72).
- Zähl-Quests ohne Ziel: höchstens 10 pro Tag, jede Runde bringt Belohnung mit abnehmendem Faktor.
- `revokeHabitToday` vor dem Löschen, sonst Anlegen-Abhaken-Löschen-Trick.
- Fenster-Texte laufen durch `esc()`; Namen nie roh in HTML.
- `onclick="archiveHabit('id', false)"` in Toasts: IDs sind `uid()`-sicher, freie Texte nie so einbauen.
- Quest-Bereich bleibt **ruhig**: neue Effekte in Quest-Fenstern nur nach Absprache.

---

## 12. Tests

| Test | prüft |
|---|---|
| `tests/habits.test.js` | Belohnung, Belege, Rückgängig, erneutes Abhaken ohne Extras |
| `tests/schedule.test.js` | alle Wiederholungsarten, Überspringen, Verschieben |
| `tests/afterchange.test.js` | Perfekter Tag inkl. Rücknahme |
| `tests/mini.test.js` | Mini-Quests mit Beleg |
| `tests/questfollow.test.js` | Reihenfolge der Nachmeldungen |
| `tests/questsign.test.js` | Quest-Schild (Steuerkreuz ↓) |
| `tests/starterquests.test.js` | Auswahlfenster |
| `tests/customcats.test.js` | eigene Kategorien, Löschen, Wiederherstellen |
| `tests/stats.test.js` | Quest-Statistik |
| `tests/ui-zustand.test.js` | Filter/Einklappen bleiben gespeichert |
| `tests/design.test.js` | Kopf, Liste, ruhige Fenster (Quelltext-Checks) |

Lokal: `node --test` (jsdom-Tests laufen nur auf GitHub). Nach jeder Quest-Änderung zusätzlich durchklicken: anlegen, abhaken, zurücknehmen, erneut abhaken, überspringen, löschen + Rückgängig.
