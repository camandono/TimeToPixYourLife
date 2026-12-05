# GAMEPLAY_SYSTEMS – Spielmechaniken von Pixel You

> Stand v3.343. Übersicht aller Spielsysteme. Formeln im Detail: `docs/09-algorithmen.md`; Minispiele im Detail: `docs/24-minispiele.md`;
> Quests: `docs/17-quests.md`; Arena: `docs/22-arena-rundenkampf.md`; Ausflug: `docs/12-welt-ausflug.md`.

## 1. Kernschleife

Der Spieler erledigt **Quests** (echte Gewohnheiten) → bekommt Münzen und XP → sein **Pixelmonster** wächst über Stufen (Ei → … → Stufe 10). Gleichzeitig hat das Monster **Bedürfnisse** (Hunger, Laune, Hygiene, Energie, Gesundheit, Disziplin), die mit der Zeit sinken (`stepSim`, 10-Minuten-Schritte). Pflege (Füttern, Baden, Licht, Medizin, Spielzeug, Minispiele) hält es gesund. Vernachlässigung führt zu Pflegefehlern, Krankheit und im schlimmsten Fall zum Tod (Friedhof, Wiederbelebung).

## 2. Systeme im Überblick

| System | Regeln in Kürze | Code | Doku |
|---|---|---|---|
| Quests | Abhaken, Serien, Wiederholung, Fristen; Münz-Deckel | `44`, `50`, `76`, `77`, `41` | `docs/17` |
| XP und Stufen | XP aus Quests; Pflege/Spiel mit Tageslimit (`playXP`, `careXP`) | `33` | `docs/09` |
| Bedürfnisse | sinken je Schritt, Pflege hebt sie, Grenzen 0–100 | `33`, `35` | `docs/09` |
| Münzen | Quests, Spiele (Tagesdeckel 40), Erfolge, Medaillen (einmalig) | `41`, `85` | `docs/09` §18 |
| Arena | Gegner = schlechte Gewohnheiten, Rundenkampf | `45-*` | `docs/22` |
| Erfolge | `ACHIEVEMENTS`, Prüfung bei Änderungen (`checkAch`) | `13`, `72`, `83` | – |
| Minispiele | 5 Spiele mit gemeinsamem Spiel-Kern | `85-*` | `docs/24` |
| Ausflug / Welt | Magischer Port, Spielzeug draußen, Zerstörung | `65-*` | `docs/12` |
| Fokus | Timer sperrt Pflege/Spiele, XP und Münzen am Ende | `85-view-games.js` | `docs/09` |

## 3. Minispiele (Kurzfassung, Details in `docs/24-minispiele.md`)

| Spiel | Steuerung | Punkte | Ende | Schwierigkeit |
|---|---|---|---|---|
| Pixel-Regen | Finger/Maus ziehen | Essen +1, Gold +5, Serie ×2 ab 8 / ×3 ab 20 | 3 Leben (Häufchen, Steine) | Tempo steigt bis Deckel 3,2; Herz als Extraleben |
| Stick Bridge | gedrückt halten (Finger, Maus, Leertaste) | +1, Perfekt +2, Perfekt-Serie bis +3 | Stock zu kurz/zu lang | Lücken wachsen, Inseln schrumpfen |
| Pixel-Snake | Wischen, Steuerkreuz, Pfeile/WASD | Snack +1, Spezial +3, Combo | Wand oder eigener Schwanz | Level alle 4 Snacks schneller |
| Pixel-Schnitt | Wischen | +1, Gold +5, Wisch-Combo | 3 Leben (Bomben, verpasstes Futter) | mehr Teile, mehr Bomben |
| Pixel-Hopser | Neigen oder Finger | Höhe in Metern | Absturz | bewegliche/brüchige Plattformen |

**Zustände (alle Fenster-Spiele):** `startGame` (10 Energie) → **Bereit** (Tippen/Leertaste) → **läuft** ⇄ **Pause** (Knopf II, P/Esc, App im Hintergrund) → **Ende** (Spiel ruft `gameResult`) → **Ergebnis** (Rekord-Vergleich, Medaille, nächstes Ziel) → *Nochmal* oder *Fertig*. Schließen mitten im Spiel beendet die Sitzung ohne Belohnung (Energie bleibt verbraucht).
**Snake:** Menü → Bereit (700 ms) → läuft ⇄ Pause → Zerfall → Ergebnis.

**Rekorde und Statistik:** `S.stats.bestX` (für Erfolge) und `S.gameStats[id]` (Runden, Rekord, letzte Runde, Summe, Medaille). Ein Ergebnis wird genau einmal je Runde eingetragen (`gameResult` → `gkRecord`).
**Spiel des Tages (v3.320):** ein Spiel pro Tag mit Ziel nach Können (70 % des Rekords, Bronze bis Gold); geschafft = +10 Münzen einmal am Tag.
**Belohnung je Runde:** Münzen (Tagesdeckel 40 über alle Spiele), Laune, XP (Tageslimit für Spiel & Pflege), Freundschaft +2. **Medaillen-Bonus** 5/10/20 Münzen einmalig je Spiel und Stufe.

**Spiele-Register (v3.327):** `gameRegistry()` (`85-spiele-register.js`) fasst App-Spiele (`GAME_META`), PXY-Spiele (`PXY_GAME_LIST`) und entfernte Spiele (`GAME_RETIRED`, z. B. Pixel-Pong) zusammen, mit Gruppe, Wertungsart (`high`/`low`/`time`), Einheit und Skala. Rekord, Verlauf (letzte 10) und Anzahl je Spiel kommen aus den Spiel-Ereignissen (`gameBest`, `gameHistory`, `gamePlays`, `gameBoardData`). Grundlage fürs Gameboard.

## 4. Sonderfälle

- Kein Spiel bei schlafendem Monster, auf Ausflug, ohne lebendes Monster oder unter 10 Energie (Hinweis statt Start).
- Fokus-Modus sperrt Spiele.
- Doppelter Start innerhalb 450 ms wird ignoriert.
- App im Hintergrund: Fenster-Spiele und Snake pausieren automatisch.

## Story, PXY-Modus und Clean-Quests (v3.323–v3.343)

Zielbild und Status aller Etappen: `docs/26-story-konzept.md`, Audit: `docs/27-abschluss-audit.md`.

- **Story am Retro-PC:** fünf Updates (Disketten 80/120/130/150/170 Münzen) schalten Pixel OS, PXY, 3DPX und das Finale frei. Jedes Update braucht zusätzlich Mindest-Spieltage 3/12/35/70/90 (D-015). Szenen: Updater, Trojaner, B5 (PXY), B10 (3DPX-Scan), Finale.
- **PXY-Modus:** das Pixelmon verhält sich normal (Pflege-Knöpfe bleiben). Nur das PXY-Querformat-Vollbild pausiert die Simulation (D-016). Boot-Animation, Gaming-Room und CD-Regal.
- **Clean-Quests:** schlichte Quest-Ansicht (Filter, Fristen, Checklisten, Schonmodus), Schalter in den Einstellungen.
- **Gameboard:** Bereich „Spiele“ im Statistik-Fenster auf Basis von `gameRegistry()` und `S.gameStats`.
- **Fokus-XP:** Minuten ÷ 3, höchstens 40 je Tag (mit Fokuslampe 60).
