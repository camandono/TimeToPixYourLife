# Register-Stellen: Wo wird was eingetragen?

> Ein Blatt für alle, die dem Pixelmonster etwas Neues beibringen wollen: **Daten** (Tabellen) stehen getrennt vom **Verhalten** (Funktionen).
> Neue Inhalte werden in eine dieser Tabellen eingetragen – nie durch Neudefinition oder Wrapper. Schritt für Schritt: `docs/05-dev-animationen.md`.
> Stand v3.189 (im Code geprüft), Balance-/Sicherheits-Tabelle v3.256, Sammelauftrag-Register v3.367.

## 1. Register (Daten) – eine Zeile pro Inhalt

| Was | Tabelle | Datei | Schlüssel / Felder |
|---|---|---|---|
| **Katalog** aller Animationen, Reaktionen, Alltagsszenen (stabile IDs) | `DEV_PIXEL_CONTENT` | `98-dev-pixel-content.js` | `id`, `kind` (`animation`/`reaction`), `group` (`display`/`alltag`/`reaktion`), `runner` (`pfx`/`anim`), `handler` (= Schlüssel in `PFX_DEFS`), `trigger[]`, `weight`, `cooldown`, `priority` |
| **Ablauf** einer Pixel-FX-Animation (Zeichnen + Pose) | `PFX_DEFS[handler]` | `99-dev-pixel-fx.js` (Laufzeit), Inhalte in `99-dev-pixel-reactions.js`, `-scenes.js`, `-vfx.js`, `-xfx-*.js` | `dur`, `pose(t,k)`, `face(t)`, `back/front(c,t,a)`, `top`, `line`, `cleanup(st)` |
| **Sound + Neige-Verhalten** je Katalog-ID | `LIFE_META[id]` | `99-pixel-life.js` | `tilt` (`yield`/`hold`/`lock`), `snd: [[Sekunde, Name], …]` |
| Alte Engine-Gesten → Katalog-Auslöser | `LIFE_LEGACY` | `99-pixel-life.js` | `anim.type` → `trigger` |
| Display-Effekte, die im Spiel von selbst kommen | `lifeFxCandidates()` | `99-pixel-lifefx.js` | `[id, Gewicht]` je Tageszeit/Wetter/Stufe |
| Sprechblasen-Sprüche | `SAY` (Bedürfnisse/Stimmung), `SAY_LINE` (je Wesen), `BABBLE` | `62-speech-daily-scenes.js` | Listen von Sätzen |
| Sprüche nach Quest-Kategorie, Babysprache | `LIFE_CAT_SAY`, `BABY_TALK` | `99-pixel-lifesoon.js` | Kategorie → Sätze |
| Wetter-Sprüche | `WX_SAY` | `63-lock-finance-weather-misc.js` | Wetterart → Sätze |
| Sätze in Alltagsszenen | `PFX_SCENE_LINES` | `99-dev-pixel-scenes.js` | Szenen-ID → Sätze |
| Alte Tagesszenen (Sprechblase + Bild) | `SCENES` / `SCENE` | `62-speech-daily-scenes.js` | `id`, Text, Zeichnung |
| **Ausflug:** Beschäftigungen draußen | `WALK_ACTS` | `65-welt-ausflug.js` | Name → `{ w: Gewicht, dur, bub }` |
| **Ausflug:** erlaubte Alltagsszenen draußen | `WALK_SCENES` | `65-welt-ausflug.js` | Liste von Szenen-Namen (nur ohne Vollbild-Effekt) |
| **Ausflug:** Stehpunkte, Tabu-Bereiche | `WALK_SPOTS`, `WALK_TABU` | `65-welt-ausflug.js` | CSS-Selektor → Typ |
| **Ausflug:** Hochnehmen/Werfen, Flug-Physik | `WALK_CFG` (`grabMs`, `throwMax`, `bounceK`, `slideFall` …), Zustände `held`/`fling` in `walkUpdate`, `walkBump` | `65-welt-ausflug.js` | Werte tauschen; Hindernisse = `WALK_TABU` |
| **Ausflug:** Materialien der Flächen | `WALK_MATS` (Selektoren für `gummi`/`eis`/`weich`), `WALK_MAT_CFG`, `walkMatOf`, `walkLandFx`, CSS `.walkboing`/`.walkdent` | `65-welt-ausflug.js`, `65-welt-ausflug.css` | Selektor in die passende Liste; Werte in `WALK_MAT_CFG` |
| **Ausflug:** Knabbern, Krümel, Trampolin | `WALK_NIB`, `WALK_NIB_SEL` (Knabbergut), `WALK_EXTRA.nibble/trampolin` | `65-welt-knabbern.js` | Selektor in `WALK_NIB_SEL`; Zähler `S.stats.nibbles/tramps` |
| **Ausflug:** Art einer Animation (friedlich / Zerstörung), Schalter | `WALK_KIND` (Name → Art), `WALK_KINDS` (Art → Schalter-Schlüssel in `S.settings`), `walkActAllowed(n)` | `65-welt-arten.js` | neue Außen-Animation: Namen in die passende Liste von `WALK_KIND` eintragen (Präfix `cz_` = Zerstörung); nicht eingetragen = basis, immer erlaubt |
| **Zerstörung:** Material und Physik der Bruchstücke | `CZ_MTL` (`rho` Gewicht, `e` Abprall, `mu` Reibung, `brk` Bruchgeschwindigkeit, `snd`), `czMaterial(el)`, `CZ_G`; Aufruf `czPiecePhys` / `czRestCheck` in `czWorld` | `65-welt-zerstoerung-physik.js` | neues Material: Zeile in `CZ_MTL` + Zweig in `czMaterial`; Test `tests/zerstoerung-physik.test.js` |
| **Zerstörung draußen:** Aktionen und Größenklassen | `CZ_DO` (ID → Ablauf), `CZ_SIZE` (Größe → IDs), Gewichtung `czPickAct` | `65-welt-zerstoerung*.js` (Shop-Wurf/Spielzeug-Kick: `65-welt-zerstoerung-spielzeug.js`, v3.360) | neue Aktion: Eintrag in `CZ_DO` + `CZ_SIZE`, Kategorie im Kampfschule-/Dojo-Freigabe-Test |
| **Dojo-Alltag:** Momente mit je 3 Antworten (v3.354/357) | `MANNERS` | `61-training-cuddle.js` | `id`, `spr` (Symbol), `g`, `t` (Text mit `{n}`), `o` = 3 Antworten `{t, ok, r}` |
| **Kraftzirkel/Yoga:** Übungen (v3.359) | `EXERCISES` | `61-training-cuddle.js` | `kraft`, `yoga` → `n` Name, `spr` Symbol, `c` Farben, `d` Anleitung |
| **Arena:** Attacken (v3.355) | `RK_MOVES` | `45-arena-moves.js` | `id`, `name`, `anim`, `type`, `pow`, `stage`, `cd`, `fx`, `desc` |
| **Freunde zu Besuch:** gemeinsame Momente (v3.363) | `GUEST_MOMENTS` | `46-freunde-besuch.js` | ID → `dur`, `mood`, `arms`, `jump`, `fx` (`hearts`/`stars`/`clap`/`notes`), `petAnim`, `say` |
| Spielzeug antippen | `TOYTAP` | `79-toy-tap.js` | Spielzeug-ID → `dur`, Töne, `pose`, `fx` |
| Geräusche (Effekte) | `sfxPlay()` + `SFX_LEVEL`, `SFX_SOFT` | `31-audio.js` | Name → Ton, Pegel |
| Pixelmonster-Geräusche | `PS`, `PS_LEVEL`, `PSND` | `64-help-permissions-sounds.js` | Name → Ton, Pegel, Schalter-Gruppe |
| Automatische Fenster | `popupLater(id, fn, prio)` | `40-ui-helpers.js` | kleine `prio` = zuerst |
| DEV-Testpult (Reiter, Kacheln) | `DEV_PULT` | `95-dev-pixel-menu.js` | Reiter → Einträge |
| **Vorrang** (wer darf wann laufen) | `VR_RANK` | `39-vorrang.js` | Ablauf → Rang (Abschnitt 4) |

### Balance- und Sicherheits-Stellschrauben (v3.255/3.256)
| Was | Konstante / Tabelle | Datei | Wirkung |
|---|---|---|---|
| Münzen aus Minispielen pro Tag | `GAME_COIN_DAY` (40) | `85-view-games.js` | Deckel, Zähler `S.gameCoins` |
| Freundschafts-Geschenk | `BOND_COIN_MAX` (60) | `33-simulation-xp.js` | höchstens pro Stufe, jede Stufe einmal |
| Sparziel-Bonus | `GOAL_BONUS` (50), `GOAL_MIN` (20 €) | `83-views-stats-diary-money-trophies.js` | `goalBonusOk()` |
| Hinweis „zu viele Quests“ | `QUEST_LOAD_HINT` (12) | `44-view-quests.js` | `questLoadHint()`, 1×/Woche |
| Urlaubsschutz / Nachrechnen | `AWAY_SAFE_H` (168), `SIM_MAX_DAYS` (30), `SIM_STEP` | `33-simulation-xp.js` | `simulate()`, Zufall `SIM_RNG` |
| Private Fenster (keine Vorschau) | `PRIV_TITLE` (Wörter im Fenstertitel) | `38-privat-fenster.js` | neues privates Fenster → Wort ergänzen |
| Backup-Verschlüsselung | `K_IT` (600.000), `K_PW_MIN` (8), Format `K_FMT`/`K_ENC` | `37-krypto.js` | höhere Iterationen stehen im Dateikopf |
| Import-Größe | `BK_MAX_CHARS` | `54-backup-widget.js` | größere Dateien werden abgelehnt |

## 2. Verhalten (Funktionen) – hier wird entschieden, nicht eingetragen

| Aufgabe | Funktion | Datei |
|---|---|---|
| Pixel-FX starten/beenden | `pfxStart(id, {source})`, `pfxEnd(reason)`, `pfxCanRun()` | `99-dev-pixel-fx.js` |
| Spielereignis → Reaktion | `lifeEvent(trigger, lane)`, `lifePick`, `lifeStart` | `99-pixel-life.js` |
| Reaktion später (wenn du zurück bist) | `lifeSoon(trigger, delay)` | `99-pixel-lifesoon.js` |
| Eigener Takt (Leerlauf, Alltagsszenen) | `lifeTick()` alle 3 s, `lifeContext(p)` | `99-pixel-life.js` |
| Display-Effekt im Spiel | `lifeFxCheck()` | `99-pixel-lifefx.js` |
| Sprechen | `petSay(text, force)`, `petVoice`, `babyTalk` | `62-…`, `99-pixel-lifesoon.js` |
| Gemeinsame Bewegungsbausteine | `pfxHops`, `pfxLie`, `pfxStompLegs`, `pfxRise`, `pfxTears`, `pfxAnger`, `pfxSteam`, `pfxLandingDust`, `pfxAnchor` | `99-dev-pixel-fx.js` / `-reactions.js` |

## 3. Spuren des Pixelmon-Lebens (`_life.lane`)

`3` System/eigener Ablauf (Pixel-Update, Display-Effekt im Spiel) · `2` Nutzeraktion (Antippen, Abhaken) · `1` Ereignis/Kontext · `0` Leerlauf.
Höhere Spur unterbricht niedrigere; gleiche Spur wird verworfen (außer Nutzeraktion ersetzt Nutzeraktion). **Eigene Abläufe mit Pixel-FX setzen `_life.lane = 3`.**

## 4. Vorrang-Regel „wer darf wann laufen“ (`39-vorrang.js`, v3.189)

Rang (hoch gewinnt): **system** 100 (Schlüpfen, Entwicklung, Tod – im Pixel-Reiter) · **window** 90 (offenes Fenster, Morgenruhe-Bild) · **intro** 85 (Start-Einführung) · **dev** 80 (DEV-Test, Bluescreen) · **update** 70 (Pixel-Update) · **polaroid** 60 · **walk** 50 (Ausflug, Golf) · **effect** 40 (Display-Effekt im Spiel) · **scene** 30 (Alltagsszene) · **reaction** 20 · **idle** 10 · **bubble** 5 (Sprechblase, blockiert nie).

- `vrMay(kind)` – darf ein **automatischer** Ablauf jetzt starten? Nein, wenn etwas Gleich- oder Höherrangiges läuft, die App im Hintergrund ist, oder (für Überraschungen bis Rang 60) gerade jemand getippt hat (4 s), automatische Fenster warten (`popupLater`) bzw. – nur `effect`/`polaroid` – Morgenruhe ist.
- `vrMay(kind, { user: true })` – vom Nutzer ausgelöst: nur Höherrangiges zählt. `ignore: [...]` blendet Abläufe aus (z. B. das Fenster, aus dem man gerade startet).
- `vrHigher(kind, ignore)` – läuft etwas Höherrangiges? `vrWho()` – Konsole/DEV: „was läuft gerade?“.
- **Angebunden:** Pixelmon-Leben (`lifeBusy`), Reaktions-Warteschlange (`lifeSoonFree`), Display-Effekte im Spiel (`lifeFxReady`, laufen jetzt auf Spur 3), Polaroid-Automatik (`polTick`), automatische Fenster (`popupTick` wartet auf Update/Foto/Entwicklung/DEV), Pixel-Update (`fwFxStart`).
- **Neuer Ablauf?** Rang in `VR_RANK` eintragen (falls neu), Erkennung in `vrActive()` ergänzen, vor dem Start `vrMay('…')` fragen, Test in `tests/vorrang.test.js`.
- Quests gehen vor: Quest-Reiter = Ruhezone (`soundQuiet`), Pixelmon-Abläufe laufen nur im Pixel-Reiter (`pfxCanRun`).

## 5. Späterer Umbau (nur Plan – nicht ohne Andis Freigabe)

1. **Ein Eintrag = eine Datei-Zeile:** `LIFE_META` (Sound/Neigen) in `DEV_PIXEL_CONTENT` mit aufnehmen (`snd`, `tilt` als Felder), dann gibt es pro Inhalt genau eine Stelle. Vorher Test, der beide Tabellen auf gleiche IDs prüft (gibt es indirekt in `pixel-life`).
2. **Sprüche zentral:** alle Spruch-Tabellen (`SAY`, `LIFE_CAT_SAY`, `WX_SAY`, `PFX_SCENE_LINES`, Ausflug) in eine Datei `15-data-sprueche.js` (Daten vor Verhalten). Nur verschieben, keine Logik ändern; Tests suchen teils nach Sätzen.
3. **Alte Engine-Animationen** (`anim = {type}` in `34-lcd.js`/`7x`) schrittweise durch Pixel-FX ersetzen; `LIFE_LEGACY` schrumpft dabei.
4. **7x-Patch-Dateien** erst auflösen, wenn ihre Funktionen durch Tests abgedeckt sind (Abhängigkeiten über die Ladereihenfolge).

---

## 6. Begriffe: Innenwelt, Außenwelt, Scheibe (v3.221)

Damit Wünsche und Code dieselbe Sprache sprechen:

| Begriff | Bedeutet | Im Code |
|---|---|---|
| **Innenwelt** | Alles **im Display** des Eis bzw. der Konsole (LCD-Raster, Pixel-FX, Szenen) | Canvas `#cv`, `PFX_DEFS`, `pfxStart`, `_life`, `anim` |
| **Gerät** | Ei oder Konsole als Gegenstand (Gehäuse, Knöpfe, Steuerkreuz) | `.device`, `deviceMarkup`, `S.settings.frame/shell` |
| **Außenwelt** | Die **App-Oberfläche** um das Gerät herum: Reiter, Karten, Seitenhintergrund – dort läuft das Pixelmonster nach dem Magischen Port | `65-welt-ausflug.js` (`walk…`), Reiter-Animationen `67-reiter-anim.js` (`RA_DEFS`, Leinwand `#racv`), Seitenhintergrund `PSKY` |
| **Scheibe** | Die gedachte Glasfläche zwischen Außenwelt und dir (dem Menschen). „Gegen die Scheibe klopfen“ = das Pixelmonster klopft von der Außenwelt **zu dir nach vorne** | Effekte, die zum Nutzer zeigen (z. B. Münzwurf nach vorne, Klopfen) |
| **Tageszeit-Licht** | Hintergrund morgens/abends/nachts belichtet (v3.250) | `bgLife`, `bgShade`, `bgPhase`, `S.settings.bgTod` |
| **Effekt-Schicht** | Bewegter Glanz/Muster auf dem Gehäuse (v3.251) | `.shellfx`, `data-shell`, `67-geraet.css` |
| **draußen / drinnen** | Umgangssprachlich für Außenwelt / Innenwelt (`S.walk` gesetzt = draußen) | `S.walk` (Laufzeit in `_wk`) |

Regel: Eine Animation sagt immer, **wo** sie spielt (innen, außen oder beides). Außen-Animationen brauchen `S.walk` (Pixelmonster draußen) und zeichnen auf der Außen-Leinwand von `65-welt-ausflug.js` (`walkFrame`, Abläufe wie `walkZap…`, `walkGolf…`); Innen-Animationen laufen über die Pixel-FX und beachten die Vorrang-Regel.
