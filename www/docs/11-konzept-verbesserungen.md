# Konzept: PixelYou verbessern (Stand v3.157, 28.11.2026)

> Grundlage: das Konzept einer anderen KI (`konzepte/`, 10 Dateien, Stand v3.156) – **jede Aussage hier wurde gegen den Code v3.157 geprüft**.
> Ziel des Nutzers: Die App soll lebendiger und runder werden – vor allem das **Pixelmon-Leben** (viele Animationen laufen nie von selbst) und die **Quests**.
> Leitlinie: Motivation ohne Druck/Schuld · Pixelstil bleibt · Spielstand ist heilig (neue Felder nur mit `defaultState` + Migration) · klein und einzeln testbar.

---

## 1. Kurzfazit

**Das Wichtigste zuerst – geprüft im Code:**
- Von **55 Triggern** im Pixelmon-Katalog werden **24 nirgends im Spiel ausgelöst**: `bad_item, birthday, button_press, care_done, confirmed, failed_action, good_item, joke, level_up, long_ignored, loud_event, new_item, pet_tickle, praise, scolded, surprise, tilt_hard, tilt_wall, toy_play, visitor, visitor_cat, weather_cold, weather_storm, woken_up`.
- Folge: **19 von 20 Display-Effekten** (Aurora, Gewitter, Pixelblüte, UFO, Fernsehabend, Wurm …) und **4 Reaktionen** (`rx-geburtstag`, `rx-glitzern`, `rx-erschrecken`, `rx-ducken`) sieht man **nur über das DEV-Pult**. Die 12 Alltagsszenen sind dagegen alle angebunden.
- → **Größter Hebel der ganzen App:** die vorhandenen Animationen an echte Spielmomente hängen. Kaum neuer Grafik-Aufwand, sehr viel mehr „Leben“.

**Zum fremden Konzept:** gute Struktur und brauchbare Ideen, aber mehrere Befunde stimmen nicht (mehr) – siehe Abschnitt 2. Die Aufwandsschätzung (116–169 Std.) ist für eine KI-gestützte Umsetzung viel zu hoch; realistisch sind die Pakete unten jeweils **S/M/L** (eine bis wenige Sitzungen).

---

## 2. Bewertung des fremden Konzepts

| Vorschlag | Urteil | Begründung (geprüft) |
|---|---|---|
| **Trigger-Matrix** (04) | ✅ **übernehmen, ausbauen** | Richtige Richtung, aber ohne Prüfung, welche Trigger wirklich ausgelöst werden → hier nachgeholt (Abschnitt 1, Paket A1/A2). |
| P-K1 Szenen für Spielereignisse (Quest, Arena, Entwicklung) | ✅ übernehmen | `quest_done` existiert nur als Reaktion; Arena/Level-up ohne Szene. Teil von A1. |
| P-K2 `power` + `chickens` portieren | ⚠️ halb erledigt | `power` ist seit v3.157 Pixel-FX (Gehäuse-Toolkit). Offen nur `chickens`. → A6 |
| P-K3 4 Engine-Reaktionen portieren | ✅ übernehmen | Bestätigt: `rx-taenzchen/geburtstag/glitzern/ducken` laufen noch mit `runner: 'anim'`. → A6 |
| P-K4 Interaktive Szenen (Tippen während Szene) | 🔶 später | Schöne Idee, aber erst lohnend, wenn Szenen überhaupt oft laufen (nach A1/A2). |
| P-K5 Nutzer-Präferenz Ruhe/Chaos | ✅ übernehmen, wichtiger als dort eingestuft | Ohne diesen Regler kann man Chaos-Effekte (Wurm, Atomic, Monster) nicht verantwortbar ins Spiel lassen. → A3 |
| P-K6 Dynamische Cooldowns | ❌ verwerfen | Unnötig komplex; das Tagesbudget aus A2/A3 löst dasselbe Problem einfacher. |
| P-K7 Textvarianten | ✅ übernehmen | Günstig, wirkt sofort. → A5 |
| P-K8 Babys sprechen nicht richtig | ✅ übernehmen | Bestätigt: Es gibt keine Stufen-Prüfung bei Sprechblasen (nur Name ab Stufe 4). → A4 |
| Q-K1 Quest-Ketten `dependsOn` | 🔶 später / klein | Checklisten in Quests gibt es schon (`toggleCheckItem`). Ketten sind komplex (Zyklen, gesperrte Quests). |
| **Q-K2 Streak-Bonus** | ❌ **falsch** | Gibt es bereits: `grantHabit` → +2 % XP je Serientag, max. +20 % (`70-patches-v2.60-v2.83.js`, `mult`). Nur **unsichtbar** → B4 (anzeigen statt neu bauen). |
| Q-K3 Fristen bei wiederkehrenden Quests | ✅ übernehmen | Bestätigt: `due` nur bei `once` (`44-view-quests.js` 55/68/113, `76-deadlines.js` 9). → B2 |
| Q-K4 Archivieren | ✅ übernehmen, **günstiger als gedacht** | `archived` wird überall gefiltert (Statistik, Quest-Schild, Fristen), aber **nirgends gesetzt** – die Logik ist fertig, nur der Knopf fehlt. → B1 |
| Q-K5 Dauer + Fokus-Timer | 🔶 mittel | Sinnvoll, aber neues Feld + UI. → B5 |
| Q-K6 Malus bei verpasster Frist | ❌ verwerfen | Widerspricht „Motivation ohne Druck“. Stattdessen: Pixelmon reagiert freundlich (A1, `quest_missed`). |
| Q-K7 Quest des Tages | 🔶 klein | Passt gut zum Steuerkreuz-Schild (↓). → B6 |
| **Q-K8 Projektziele (`S.projects` neu)** | ⚠️ **teilweise falsch** | `S.projects` gibt es schon, inkl. `goal` und `due` (`projMeta`, `71-patches-v2.80.js`). Es fehlt nur der **Fortschritt**. → B3 |
| Q-K9 Favoriten nach Kategorie | 🔶 niedrig | Nett, kein Engpass. |
| B-K1 Touch-Ziele ≥ 44 px | ✅ prüfen | Sinnvoller Check, v. a. Steuerkreuz/kleine Chips. → C1 |
| B-K4 Quest-Schild per Touch | ✅ erledigt | Steuerkreuz-↓ ist ein Touch-Knopf; seit v3.157 springt ↓↓ zur Quest. |
| B-K5 Geführtes Onboarding | 🔶 mittel | Es gibt schon Tutorials (`S.tut`); eher verfeinern als neu bauen. |
| WI-1 Changelog | ❌ erledigt | `docs/08-changelog.md` existiert. |
| WI-2/WI-5 Simulation in Blöcken / IndexedDB fertig | 🔶 Technik-Backlog | Risiko für Spielstände – nur mit voller Testsuite angehen. |
| WI-6 `www/index.html` schützen | ❌ unnötig | Der APK-Workflow baut sie ohnehin neu; Lint/Doku warnen bereits. |

---

## 3. Neues Konzept

### Paket A – Das Pixelmon lebt (Priorität 1)

**A1 · Fehlende Auslöser anbinden (L)** – ein kleiner Ereignis-Aufruf an den Stellen, wo es im Spiel passiert. Vorschlag für die Zuordnung (Quelle → Trigger → was man sieht):

| Spielmoment (Ort im Code) | Trigger | sichtbar |
|---|---|---|
| Stufe steigt (`xpAdjust`/Entwicklung) | `level_up` | Reaktion Freudensprung + kurz Glitzern |
| Item gekauft/neu (Shop) | `new_item`, `good_item` | Glitzern, „Oh, schön!“ |
| Ungeliebtes Essen / Medizin | `bad_item` | Grummeln |
| Pflege erledigt (Baden, Klo, Füttern) | `care_done` | kurze Zufriedenheit |
| Streicheln mehrfach schnell / Kitzeln | `pet_tickle`, `praise` | Lachen, Hüpfer |
| Spielzeug benutzt | `toy_play` | Tänzchen |
| Erziehen „Nein“ | `scolded` | Ducken |
| Aus dem Schlaf geweckt | `woken_up` | Erschrecken, Gähnen |
| Geburtstag des Nutzers (gibt es schon im Profil) | `birthday` | `rx-geburtstag` + Konfetti |
| App lange nicht offen (≥ 2 Tage) beim Zurückkommen | `long_ignored` | beleidigt → dann freudig |
| Handy stark geneigt / an die Wand gekippt (Neige-Logik existiert) | `tilt_hard`, `tilt_wall` | Rutschen, „Hey!“ |
| Wetter-Modul: Sturm / Kälte | `weather_storm`, `weather_cold` | Gewitter-Effekt / Niesen |
| Quest verpasst (Tageswechsel, geplant & offen) | `quest_missed` (neu) | freundlich: „Morgen wieder!“ – **kein Malus** |
| Arena-Sieg / -Niederlage | `arena_win`, `arena_loss` (neu) | Jubel / Trost |

Die restlichen Platzhalter (`joke, confirmed, failed_action, button_press, loud_event, surprise`) prüfen: anbinden, wo es einen klaren Moment gibt, sonst aus dem Katalog streichen (tote Trigger verwirren).

**A2 · Display-Effekte als seltene Ereignisse im Spiel (M)** – Regeln: höchstens **1 Display-Effekt pro Tag**, nie in den ersten 30 Min. nach Schlüpfen, nie im Schlaf/Licht aus, nie in Fokus/Ausflug, nur im Pixel-Reiter, Antippen/Esc bricht ab. Zuordnung:

| Effekt | Anlass |
|---|---|
| ⛈️ Gewitter | echtes Wetter: Sturm/Gewitter |
| 🌌 Aurora, ☄️ Sternschnuppen | Abend nach einem **Perfekten Tag** / 7er-Serie |
| 🌸 Pixelblüte | Garten: Pflanze geerntet; Frühling |
| 🐈 Zoomies, 🛸 UFO | seltener „Besuch“ (`visitor_cat` / `visitor`), eher abends |
| 📺 Fernsehabend | abends an Ruhetag / im Schonmodus („heute chillen wir“) |
| 🍽️ Knabbern | Hunger sehr niedrig |
| 🌊 Flut | Hygiene sehr niedrig / nach dem Baden |
| 🔨 Glasbruch | `long_ignored` (sehr lange nicht da) |
| ⚡ Energieüberladung | viele Quests in kurzer Zeit („Power-Tag“) |
| 🪞 Zauberspiegel | **nur manuell** (braucht Kamera-Erlaubnis) |
| 🟢 Schleim, 🪨 Meteoriten, ☢️ Atomic, 👾 Monster, 🌀 Glitch, 🐔 Hühner, 🪱 Wurm | **Chaos-Effekte**: nur bei Lebendigkeit „Wild“ (A3), sehr selten, Wurm/Atomic höchstens 1× pro Woche |

Technisch: der Katalog hat `trigger`, `weight`, `cooldown`, `priority` und `pfxPick`/`pfxStart(source:'game')` – es fehlt nur der Aufruf aus dem Takt in `99-pixel-life.js` plus Tages-/Wochenbudget (neues Feld z. B. `S.lifeFx = {day, n, week:{}}`).

**A3 · Regler „Lebendigkeit“ in den Einstellungen (S)** – `Ruhig` (nur Reaktionen, keine Display-Effekte) · `Normal` (Standard: Natur/Gemütlich-Effekte) · `Wild` (inkl. Chaos-Effekte). „Bewegung reduzieren“ bleibt unabhängig davon aktiv.

**A4 · Babysprache (S)** – Stufe 1–3: statt Sätzen Laute + Symbole („Gluck! 💕“, „Mampf?“, „Bäh!“), Stufe 4+ normal. Eine zentrale Stelle (`petSay`) mit Stufen-Filter und kleiner Übersetzungstabelle.

**A5 · Textvarianten (S)** – je Szene/Reaktion 3–5 Sätze statt einem; zufällig, nie zweimal hintereinander derselbe.

**A6 · Altlasten portieren (M)** – `chickens` auf Pixel-FX; die 4 `anim`-Reaktionen auf Pixel-FX. Danach gibt es nur noch einen Runner (außer dem Bluescreen als bewusstem Sonderfall).

### Paket B – Quests runder machen (Priorität 2)

**B1 · Archivieren (S)** – Im Quest-Fenster „Archivieren“ neben „Löschen“; Filter-Chip „Archiv“ mit „Wiederherstellen“. Die Filter-Logik existiert bereits überall. Keine Migration nötig (`archived` ist optional).

**B2 · „Läuft bis“ für wiederkehrende Quests (M)** – Datumsfeld für alle Typen; nach dem Datum gilt die Quest als beendet (automatisch archivieren + kleiner Abschluss-Moment mit Pixelmon). Fristen-Leiste zeigt „endet in 3 Tagen“.

**B3 · Projekt-Fortschritt (S)** – Ziel/Frist gibt es schon; ergänzen: Fortschrittsbalken je Projekt (erledigte Einmal-Quests / alle, bzw. XP), Glückwunsch-Moment bei 100 %.

**B4 · Serienbonus sichtbar machen (S)** – den vorhandenen Bonus zeigen: „🔥 7 Tage · +14 % XP“ in der Quest-Karte und im Abhak-Toast.

**B5 · Geschätzte Dauer + Fokus (M)** – optional „⏱ 25 Min“; Fokus-Timer direkt aus der Quest starten, nach Ablauf „abhaken?“.

**B6 · Tipp des Tages (S)** – das Steuerkreuz-Schild zeigt morgens zuerst eine empfohlene Quest (kleinste/leichteste offene), deterministisch pro Tag.

### Paket C – Bedienung & Qualität (laufend)

- **C1** Touch-Ziele prüfen (≥ 44 px) – Steuerkreuz, Chips, kleine ×-Knöpfe.
- **C2** **Volle Testsuite** einmal laufen lassen: Seit v3.156 kamen viele ungetestete Änderungen dazu (Fernsehabend, HD-Hintergründe, Steuerkreuz, Power, Wurm …). Vor dem nächsten Upload Pflicht.
- **C3** Tote Katalog-Trigger als Lint-Regel: Jeder Trigger im Katalog muss irgendwo ausgelöst werden (verhindert, dass das Problem aus Abschnitt 1 wieder entsteht).

---

## 4. Reihenfolge (Pakete einzeln testbar)

| # | Paket | Aufwand | Spielstand | betroffene Tests |
|---|---|---|---|---|
| 1 ✅ v3.157 | C2 volle Testsuite + Fehler fixen | S–M | – | alle |
| 2 ✅ v3.158 | A3 Lebendigkeit-Regler | S | `S.settings.life` | pixel-life |
| 3 ✅ v3.159/v3.160 | A1 Auslöser anbinden (in 2–3 Häppchen) | L | – | pixel-life, pixel-fx, dev-content, lifesoon |
| 4 ✅ v3.158 | A2 Display-Effekte im Spiel + Budget | M | `S.lifeFx` | pixel-life, dev-display |
| 5 ✅ v3.159 | B1 Archivieren · B4 Serienbonus zeigen | S | – | habits, questsign, stats |
| 6 ✅ v3.159/v3.160 | A4 Babysprache · A5 Textvarianten | S | – | pixel-life, lifesoon |
| 7 | B3 Projekt-Fortschritt · B6 Tipp des Tages | S | – | habits, questsign |
| 8 | B2 „Läuft bis“ · B5 Dauer + Fokus | M | `h.estMin` | habits, schedule |
| 9 | A6 Altlasten portieren · C3 Lint-Regel | M | – | pixel-fx, dev-content |

Nach Paket 1–4 fühlt sich die App spürbar lebendiger an – mit fast nur vorhandener Grafik.

---

## 5. Offene Fragen an Andi

1. ✅ *geklärt: Normal ist Standard; Chaos nur bei „Wild“, max. 1×/Woche (v3.158).* **Lebendigkeit-Standard:** „Normal“ (ohne Chaos-Effekte) als Voreinstellung – einverstanden?
2. **Chaos im Spiel:** Dürfen Wurm/Atomic/Monster überhaupt von selbst kommen (bei „Wild“, max. 1× pro Woche) – oder bleiben sie DEV/Easter-Egg?
3. **Babysprache:** nur Laute, oder Laute + ein Emoji, damit man versteht, was gemeint ist?
4. **Verpasste Quests:** soll das Pixelmon überhaupt etwas dazu sagen – oder lieber gar nicht darauf hinweisen?
