# 27 – Abschluss-Audit Story „Retro-PC bis 3D“ (v3.341, 05.12.2026)

> Plan: `docs/26-story-konzept.md` §8. Rechnung: `tests/audit-kurve.test.js` (liest alle Werte aus dem Code, gibt die Kurve aus).
> Regel: kleine eindeutige Fehler sind behoben, Balance-Änderungen sind nur **Vorschläge** (Abschnitt 5).

## 1. Quellen für XP (Werte aus dem Code)

| Quelle | XP | Deckel | Datei |
|---|---|---|---|
| Quest Rang E/D/C/B/A/S | 5/10/15/25/40/60 × (1 + Serie 2 %/Tag bis +20 % + 50 % bei wenig Energie) | Zähl-Quests: 2. Runde ½, ab 4. ¼ | `10`, `70:146`, `41:12` |
| Perfekter Tag (alle geplanten Quests) | 10 + 3 je Quest | höchstens 40 | `70:196` |
| Mini-Quests | 5 je Stück | 6 Angebote am Tag | `70:186` |
| Pflege, Training, Minispiele (Spiel & Pflege) | je Aktion 1–5 | **30 am Tag zusammen** (`PLAY_XP_CAP`) | `33:128` |
| Fokus-Sitzung | Minuten ÷ 2 | 60 am Tag (Fokus-Lampe 90) | `85:40` |
| Check-in / Tagebuch / Finanz-Eintrag | je 3 | 1× am Tag | `43:204`, `50:766`, `83:58` |
| Kleine Siege | 4 | 5 am Tag | `44:144` |
| Schritt-Ziel | 15 (Medaille 30) | 1× am Tag | `51:37` |
| Auszeit / SOS | 10 / 15 | SOS 5× insgesamt | `72:709`, `70:518` |
| Gegner besiegt / widerstanden / Sucht-Boss | maxHP ÷ 2 / 8–18 / Tage × 8 bzw. × 3 | je Ereignis | `41`, `70:417` |
| Ausflug, Garten | Dauer ÷ 6 / 5 | je Ereignis | `46:216`, `52:104` |
| Shop: XP-Bonbon / Evolutions-Stein | 150 / 600 | kaufen (Stein 1000 Münzen) | `90:76`, `80:105` |
| Multiplikator | Ausrüstung + XP-Kristall + Disziplin ≥ 75 | **höchstens +50 %** (`XP_MULT_CAP`), XP-Trank ×2 befristet | `33:101` |

**Ohne XP (richtig so):** Holzpferd, Logbuch, Build-Log, Spiel des Tages, Medaillen, Updates und Story-Szenen.

## 2. Quellen für Münzen

| Quelle | Münzen | Deckel |
|---|---|---|
| Quests | Rang E…S 3/6/9/15/24/36 × Serien-/Energie-Bonus (Geld-Quests ×1,3, Klee ×1,15) | – |
| Minispiele + PXY-Spiele | je Runde | **40 am Tag zusammen** (`GAME_COIN_DAY`, auch `pxyReward`) |
| Spiel des Tages | 10 | 1× am Tag, **außerhalb** des 40er-Deckels |
| Medaillen | 5/10/20 | **einmalig** je Spiel und Stufe, außerhalb des Deckels |
| Holzpferd | 5 (erstes 10) | 2 Belohnungen am Tag, Pferd höchstens 1× am Tag |
| Perfekter Tag / Mini-Quest / Check-in / Tagebuch / Kleine Siege / Schritte | 10 / 4 / 3 / 5 / 2 / 10 | wie bei XP |
| Erfolge, Freundschaft, Sticker-Sets, Geburtstage, Arena, Truhe | einmalig bzw. 1× am Tag | Freundschaft höchstens 60 je Stufe |

**Programmcode** (für Updates): Quest E/D 1, C 2, B/A/S 3, widerstanden 1, Boss 5 (`FW_CODE`). Wieder-Abhaken nach Rückgängig gibt keinen Code; Rückgängig zieht ihn ab. Bedarf je Update 10/20/30/40/50.

**Doppelzählung geprüft:** Rückgängig/Wieder-Abhaken bucht XP, Münzen und Code genau zurück (`h.undo`); PXY-Spiele und Minispiele teilen sich den Münzdeckel und den Spiel-&-Pflege-XP-Deckel; Medaillen und Spiel des Tages zahlen nur einmal. Keine Doppelzählung gefunden.

## 3. Kurve gegen die Update-Stufen (Rechnung `audit-kurve.test.js`)

Annahmen: 5 tägliche Quests (D, C, C, B, E). **Aktiv** = 70 % erledigt, Spiel-&-Pflege-Deckel voll, 1 Mini-Quest, Check-in, jeden 2. Tag Schritte und Tagebuch, 1 Kleiner Sieg, 30 Spiel-Münzen. **Gelegentlich** = 40 %, 12 XP Pflege, Rest seltener, 10 Spiel-Münzen.

| Spielertyp | Stufe 2 (Upd. 1) | Stufe 4 (Upd. 2) | Stufe 6 (Upd. 3) | Stufe 8 (Upd. 4) | Stufe 9 (Upd. 5) | Münzen/Tag |
|---|---|---|---|---|---|---|
| Aktiv – **Rechnung** | Tag 1 | Tag 5 | Tag 15 | Tag 42 | Tag 65 | ≈ 83 |
| Aktiv – Zielbild §8 | 3–5 | 12–16 | 35–45 | 70–85 | 90–120 | |
| Gelegentlich – **Rechnung** | Tag 2 | Tag 10 | Tag 37 | Tag 101 | Tag 151 | ≈ 33 |
| Gelegentlich – Zielbild | 6–9 | 25–35 | 70–90 | 130–160 | 170–210 | |

- **Programmcode:** kommt bei beiden Typen allein aus Quests bis zum Ende der Schonfrist (3 Tage) zusammen ✓.
- **Datenträger** in Tagen Münzen: aktiv 1,0 / 1,4 / 1,9 / 2,4 / 3,0 ✓; gelegentlich 2,4 / 3,6 / **4,8 / 6,0 / 7,6** (über dem Ziel 1–4).
- **Minispiele** ≈ 11 % der XP ✓ (Ziel ≤ 25 %). **Holzpferd** ≈ 2 Münzen/Tag = 2,4 % ✓ (Ziel < 3 %). Keine Quelle über 50 % der Tagesmünzen (Spiele aktiv ≈ 36 %) ✓.
- Die FAQ im Spiel („Legende in etwa 3–4 Monaten“) passt zur Rechnung; das **Zielbild in docs/26 ist etwa doppelt so langsam** wie das Spiel heute.

## 4. Pixelmon-Funktionen im Zusammenspiel

| Bereich | Ergebnis |
|---|---|
| PXY | v3.341: Schutz galt auch ohne freigeschalteten Modus (behoben). **v3.343 (Andi):** Schutz entfällt ganz – Pixelmon lebt im Modus normal, nur das PXY-Vollbild hält alles an (wie Pause). |
| Vorrang | Neue Szenen B5/B10/Finale laufen im Retro-PC (Rang cover); PXY-Hochfahren meldet „scene“; Holzpferd, Build-Log, Logbuch still bei Snake, Fokus, Intro, Quest-Reiter. Gaming-Room und Hochfahren nicht bei Snake/Fokus/Intro/anderem Reiter. |
| Migration | Schema 9 (Quest-Ansicht). Alle neuen Story-Merker liegen in `S.saga.flags` (vorhandenes Objekt, `sagaState` ergänzt fehlende Felder) – keine weitere Migration nötig. |
| Wiedergabe | Alle Szenen (Kap. 0–5) ändern beim Ansehen nichts am Spielstand (Tests für Kap. 1, 2, 4, 5; Kap. 3 zeigt in der Wiedergabe keinen „PXY STARTEN“-Knopf). |
| Offline-Zeit / Zeitsprünge | `simulate` rechnet höchstens `SIM_MAX_DAYS`, Uhr-zurück wird abgefangen; Zeit im PXY-Vollbild zählt nicht (v3.343). Build-Log holt verpasste Sonntage nach (1 Bericht je Woche). |
| Logbuch | **Behoben:** Kapitel „3DPX“ und „Finale“ wurden nie geschrieben (Kataloge gab es) – seit v3.340. |
| Texte | **Behoben:** Fokus-Ergebnis nannte immer das Limit 60, auch mit Fokus-Lampe (90). |
| Ausbruch | bleibt Entwicklermodus (O7), DEV-Knopf auf der Finale-Karte. |

## 5. Vorschläge (Entscheidung Andi)

> **Vorschlag 1 umgesetzt (v3.342, Andi):** Mindest-Spieltage 3/12/35/70/90. Neue Update-Tage laut Rechnung: aktiv 3 / 12 / 35 / 70 / 90, gelegentlich 3 / 12 / 37 / 101 / 151. **Vorschlag 2 umgesetzt (v3.343, Andi):** Disketten 130/150/170 statt 160/200/250. **Vorschlag 3 erledigt anders (v3.343, Andi):** kein Schutz mehr im Modus. **Vorschlag 4 umgesetzt (v3.343):** Fokus-XP Minuten ÷ 3, höchstens 40 (Lampe 60).

1. **Story-Tempo:** Updates kommen heute viel früher als im Zielbild (Update 1 schon am 1.–2. Tag). Vorschlag: Update n wird erst fällig, wenn die Stufe erreicht ist **und** seit dem ersten Start mindestens 3 / 12 / 35 / 70 / 90 Tage vergangen sind. Die Entwicklung des Pixelmons bleibt dabei unverändert. Alternative: `STAGE_XP` ab Stufe 2 anheben (ändert die ganze Entwicklung).
2. **Datenträger für gelegentliche Spieler** (Update 3–5 kosten 5–8 Tage Münzen): Preise 160/200/250 auf z. B. 130/150/170 senken oder je Update einen Rabatt, wenn der Code schon lange bereitliegt.
3. **Dauer-PXY ohne Folgen:** Wer immer im PXY-Modus bleibt, kann das Pixelmon nie verlieren (so gewollt). Optional: freundlicher Hinweis nach 3 Tagen am Stück im Modus.
4. **Fokus-XP** (bis 60/90 am Tag) liegt außerhalb des Spiel-&-Pflege-Deckels und kann allein 40 % der Quest-XP erreichen. Beobachten, ggf. in den Deckel nehmen.

## 6. Weitere Animationen (Stand)

Alle Story-Szenen B1–B10 und das Finale sind gebaut und nach §9 geprüft (Protokolle in docs/26). Offen bleiben **B11 Ausbruch für alle** (O7) und die P3-Ideen „Verbesserungen am Bestand“ aus docs/26 §4 (Trojaner-Variante des Virus-Flackerns, eigene Update-Reaktionen, Sprechblasen an Schlüsselstellen).
