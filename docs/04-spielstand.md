# Der Spielstand `S`

> Alles zum globalen Zustand, zum Speichern, zu Migrationen und zu den Speicherorten.

---

## 1. Was ist in `S`?

Definiert in `defaultState()` (`src/js/30-state.js`). Dort ist jedes Feld mit Standardwert zu finden.

Wichtige Teile:
- `pet` – aktuelles Monster, Bedürfnisse in `pet.st`
- `hotel` / `graves` – weitere / verstorbene Monster
- `habits` – Quests
- `foes` – Arena-Gegner
- `inv` / `owned` / `deco` / `decoPos` – Besitz
- `upgPos` / `upgHide` – Platz bzw. Ausblenden der Upgrade-Bilder im Zimmer
- `coins`, `stats`, `settings`, `ui` (aktiver Reiter, Filter)
- `traits` – Charakter (gehört dem Nutzer, nicht dem Monster)
- `events`, `photos`

**Ereignisprotokoll** `S.events`: jede Aktion ruft `track('art', {...})` auf (max. 40.000). Statistik und Serien werden daraus berechnet.

---

## 2. Speichern und Laden

| Vorgang | Funktion | Datei |
|---|---|---|
| Speichern (verzögert, 250 ms) | `save()` | `src/js/30-state.js` |
| Speichern (sofort) | `saveNow()` | `src/js/30-state.js` |
| Laden | `load()` → `applySaved()` → `runMigrations()` | `src/js/30-state.js` |

**Regel:** Nie `localStorage` des Spielstands direkt beschreiben. Immer `save()` / `saveNow()` nutzen.

---

## 3. Neue Felder und Migrationen

- Neues Feld im Spielstand → in `defaultState()` mit Standardwert.
- Alte Spielstände müssen umgebaut werden → Eintrag in `MIGRATIONS` + `SCHEMA_V` erhöhen.
- Auswahl der Quelle beim Laden: `KEY` → `KEY_prev` → neuer Stand (`LOAD_NOTE` = `''|'prev'|'lost'`).

---

## 4. Speicherorte (Präfix = `KEY`, normalerweise `pixelyou_v1`)

| Schlüssel | Inhalt |
|---|---|
| `KEY` | Kern des Spielstands (ohne Ereignisse/Fotos) |
| `KEY_ev` / `KEY_ph` | Ereignisse / Fotos. In `localStorage`, solange kein IndexedDB da ist oder die Migration noch aussteht; danach in IndexedDB |
| `KEY_xprevat` | Zeitpunkt der letzten Sicherheitskopie von Ereignissen/Fotos |
| `KEY_idb` | Marker `'1'`: Ereignisse/Fotos liegen in IndexedDB |
| `KEY_prev` (+ `_prevat`) | Sicherheitskopie, höchstens alle 30 Min. aus einem **lesbaren** Stand |
| `KEY_corrupt`, `KEY_ev_corrupt` … | Gerettete, unlesbare Originale (werden nie überschrieben) |
| `KEY_prerestore` | Stand vor einer Backup-Wiederherstellung |
| `pixelyou_errlog` | Fehlerprotokoll (Ring-Puffer, 60 Einträge) |
| `pixelyou_prof`, `pixelyou_devoff`, `pixelyou_ttlog` | Dev-Profil-Schalter, Dev-Zeitreise, Dev-Protokoll |

**Speichermodus `XMODE`:**
- `'ls'` = alles in localStorage
- `'idb'` = Ereignisse/Fotos in IndexedDB (async, in Reihenfolge über `writeExtraIdb`)
- `'hold'` = IndexedDB war markiert, aber nicht lesbar → Ereignisse/Fotos werden in der Sitzung nicht geschrieben

Beim Start in `idb`-Stand holt `preloadExtras()` die Daten in `XMEM`, `readExtra()` liest von dort; die App startet dann erst danach (`startApp`, `APP_READY` in `src/js/90-loop-boot.js`). `SAVE_LOCK` sperrt `saveNow()` während eines Profilwechsels.

---

## 5. Backups

- `backupText()` / `parseBackup()` / `restoreBackup()` in `src/js/54-backup-widget.js`, Verschlüsselung `37-krypto.js` + Oberfläche `54-backup-krypto.js` (v3.255).
- Klartext-Format: `{app:'pixelyou', v:2, at, data: S}` (Backup-Code ohne Verschlüsselung: Base64 von `S`).
- **Verschlüsseltes Format (v3.255)**, sobald `S.backupKey` gesetzt ist (Datei, Teilen und Backup-Code):
  `{fmt:'PXYENC', enc:1, h:'<Kopf-JSON>', ct:'<Base64>'}`. Kopf `h` = `{v, at, alg:'ECDH-P256+HKDF-SHA256+AES-256-GCM', epk, hs, iv, pub, kdf:{alg:'PBKDF2-SHA256', it, salt}, wpw:{iv,ct}, wrk:{salt,iv,ct}}`.
  Inhalt = AES-256-GCM (12-Byte-IV) mit Schlüssel aus ECDH(Wegwerf-Schlüssel `epk`, `pub`) → HKDF (`hs`); der Kopf-Text ist AAD (Manipulation an Kopf oder Inhalt → Entschlüsseln scheitert).
  Privater Schlüssel (pkcs8) umhüllt mit Passwort (`wpw`, PBKDF2 600.000) und Wiederherstellungsschlüssel (`wrk`, HKDF) – beide stehen im Kopf, daher klappt Wiederherstellen auf einem neuen Gerät nur mit Passwort.
- `S.backupKey` (v3.255, optional, keine Migration): `{v:1, at, pub, kdf, wpw, wrk}` – **kein Geheimnis im Klartext**; damit verschlüsselt die App ohne Passwort-Abfrage. Fehlt das Feld → Backups unverschlüsselt.
- Import: höchstens `BK_MAX_CHARS` (150 Mio. Zeichen), `__proto__`-Schlüssel werden verworfen (`safeParse`), strengere Formprüfung (`validateBackupShape`).
- Der alte Stand wird vorher als `_prerestore` gesichert; bei einem Fehler geht die App automatisch auf den alten Stand zurück.
- Beim Start wird ein defekter Spielstand unter `*_corrupt` gerettet und die automatische Sicherheitskopie (`_prev`) geladen.

---

## 6. Wo ändere ich was? (Spielstand)

| Aufgabe | Ort |
|---|---|
| Neues Feld im Spielstand | `defaultState()` in `src/js/30-state.js` (+ `MIGRATIONS`, `SCHEMA_V`) |
| Neuer `localStorage`-Schlüssel | `docs/04-spielstand.md` + `docs/02-architektur.md` aktualisieren |
| Neues Zustands-/Render-/Hook-Muster | `docs/04-spielstand.md` + `docs/02-architektur.md` aktualisieren |

### v3.256
- `S.gameCoins = {d, n}` – Münzen aus Minispielen am Tag `d` (Grenze `GAME_COIN_DAY`). `S.goalBonusDay`, `S.diaryBonusDay` – Tag des letzten Sparziel- bzw. Tagebuch-Bonus. `pet.bondPaid` – höchste schon belohnte Freundschaftsstufe (fehlt = aktuelle Stufe). Sparziele: `g.c` = Anlegetag. `S.ui.loadHintAt` – letzter Hinweis auf zu viele Quests. Alles optional, keine Migration nötig.

### v3.255
- `S.backupKey` – Backup-Tresor (siehe Abschnitt 5). `S.settings.wPrivate` – Widget zeigt „Quest 1, 2 …“ statt Namen (fehlt = aus).
- Beim Laden repariert `sanitizeState()` ungültige Zahlen (NaN, Infinity, negativ, außerhalb der Grenzen) in Münzen, Pixelmonstern, Bedürfnissen und Statistik und kürzt `events` auf 40.000; Reparaturen landen als `load:zahlen` im Fehlerprotokoll.
- `pixelyou_devoff` (Zeitreise) wirkt nur noch, solange `pixelyou_prof = 'dev'` (Testprofil) gilt, und im Release-Bau nie.

### v3.160
- `S.lastVisit`: Zeitstempel des letzten App-Starts (für die Reaktion auf lange Abwesenheit ≥ 2 Tage, `99-pixel-lifesoon.js`); optional, keine Migration.
- `S.stk.own` kennt die neuen Sticker-IDs `sticker_047`–`sticker_074` (kein neues Feld).

### v3.158
- `S.firewall`: `{ on, log: [{ id, t, what, kind: 'fail'|'test', cam: 'ok'|'noperm'|'fail', img, seen }] }` – Firewall (v3.238): Einbrecher-Fotos als JPEG-Data-URL, höchstens 20 Einträge; wird per `firewallState()` bei Bedarf angelegt. (Nicht verwechseln mit `S.fw` = Firmware/Pixel-Update.)
- `S.settings.restless`: `true | false` (Standard `false`) – ⚡ Unruhig-Modus (v3.237): häufigere und schnellere Pixelmon-Aktionen, siehe `docs/08-changelog.md`.
- `S.settings.lifeFx`: `'ruhig' | 'normal' | 'wild'` (Standard `'normal'`) – Lebendigkeit der Display-Effekte im Spiel.
- `S.lifeFxLog`: `{day, n, chaos}` – Tagesbudget der Display-Effekte und Zeitpunkt des letzten Chaos-Effekts (wird bei Bedarf angelegt).

## Neue Felder (v3.177–v3.182)
- `S.walk` – Magischer Port offen: `{start, dur}` (null = zu). Laufzeit-Zustand nur in `_wk` (`65-welt-ausflug.js`).
- `S.pol` – Polaroid: `{day, n, lastItch, react}` (`react` = Tag des einmaligen Reaktionsfotos, v3.183) (Tag der letzten Überraschung = höchstens 1× am Tag, Anzahl, zuletzt gezeigtes Obst-Foto). Gespeicherte Sofortbilder liegen wie andere Fotos in `S.photos` (`diary: true`, `polaroid: 'snap' | 'itch'`).
- `S.fw` – Pixel-Update (v3.184, Schema 2): `{ver, due, dueAt, code, blank, ready, virusSince, wormN (v3.198: Version, für die der Virus-Wurm schon lief), said}` – Geräteversion 0–5, fälliges Update (0 = keins), Beginn der Schonfrist, Code-Vorrat, leerer Datenträger vorhanden, gebranntes Update (Nummer), Virus seit, Sprüche je Tag. Migration v2 setzt `ver` passend zur Stufe des aktuellen Pixelmonsters.
- `S.settings.quietEdit` (Ruhe beim Bearbeiten, Standard an), `S.settings.polaroid` (Polaroid-Überraschungen, Standard an).
- Zähler (v3.187) in `S.stats`: `fwInstalls`, `fwClean`, `fwCured`, `golf`, `ropes`, `polSaved`; v3.239: `grabs` (Hochnehmen), `throws` (Werfen). `S.ui.walkHint` (Hinweis Magischer Port gezeigt), `S.settings.magicDoor` (Standard an).
- v3.242: `S.settings.chaos` (Zerstörung draußen, Standard an, kein Schema-Sprung: `!== false`), Zähler `S.stats.chaos` (Zerstörungen), `S.stats.chaosFix` (per Tipp aufgeräumt). Zerstörungs-Zustand nur im Speicher (`_cz`), nichts im Spielstand.
- v3.253: `S.stk.setsPaid` (`{Set: Tag}` – Set-Bonus ausgezahlt), `S.settings.stkPixel` (fehlt = an).
- v3.252: `S.upgUse` (`{id: {d: Tag, n: Anzahl}}`), `S.settings.upgNotes` (fehlt = an), `S.bellDay` (Wecker-Glöckchen), `S.shieldDays` (`{Tag: true}` – gerettete Tage zählen in `streakOf` nicht als verpasst), `S.shieldLast`, `S.shieldChecked`.
- v3.251: `S.settings.shellPrintStrong` (Standard aus) – Gehäuse-Muster deutlich statt zart.
- v3.250: `S.settings.bgTod` (fehlt = an), `S.settings.bgMove` (fehlt = an), `S.settings.bgSeason` (Standard aus) – Hintergrund-Licht, Bewegung, Jahreszeit. Entwickler: `S.ui.bgPhaseDev` ('morgen'|'abend'|'nacht'), `S.ui.bgSeasonDev`.
- v3.248: `S.settings.talkLvl` (`'wenig' | 'normal' | 'viel'`, fehlt = normal) – Gesprächigkeit; `S.settings.talkName` (fehlt = an) – mit Profilnamen ansprechen; `S.sayMem` (`{Topf: [Textanfänge]}`, höchstens 12 je Topf) – zuletzt gesagte Sprüche, damit sich nichts wiederholt. Kein Schema-Sprung nötig.

### Sammelauftrag (ab v3.348)
- v3.348 (Migration v11, Schema 11): `S.stk.pxy` – Sticker-Gestaltung der PXY (wie `S.stk.egg`/`S.stk.console`); im PXY-Modus klebt alles dort (`stkFrame()` = `'pxy'`). `defaultState()` legt `S.stk` jetzt gleich an. `S.ui.shopLast` (`{Obergruppe: Bereich}`) merkt den zuletzt gewählten Shop-Bereich je Obergruppe; ein alter `S.ui.shopGrp = 'sticker'` wird zu `'device'`.
- v3.355–3.357 (Migration v12, Schema 12): `S.pet.atk` (`{Attacke: {lv 0–3, pr}}`, Dojo/Attacken lernen), `S.pet.atkDay` (`{day, n:{Attacke: Versuche}}`), `S.pet.rkSet` (4 Set-Plätze der Arena, `null` = Standard), `S.pet.manners` (Alltag einmal pro Woche: `{wk, id, day, res, live, liveAt, ok, total, recent}`), `S.stamina` (`{v, day, done, last}`).
- v3.359: `S.stamina.tr` = Tage mit Kraftzirkel/Yoga. `S.stamina.v` ist nur ein Zwischenwert: Die Ausdauer wird immer aus `h.rew[Tag].n` und `tr` neu berechnet (`stamCalc`).
- v3.360: Einträge in `S.outToys` können `tmp: 1` tragen (aus dem Shop geworfenes Spielzeug, C1). Sie gelten nur, solange das Pixelmon draußen und der Shop-Reiter offen ist, und werden sonst von `outToys()` entfernt. `S.stats.toySmash` zählt zertrümmertes Spielzeug (C2, kommt immer heil zurück).
- v3.363 (Migration v13, Schema 13): `S.guests` = eingeladene Freunde `[{id, until, at}]` (höchstens 2, bis 21 Uhr), `S.guestFun` = `{d, n}` (Laune aus gemeinsamen Momenten, höchstens 5 am Tag).
- v3.365 (gleiche Migration v13): `S.visitLast` = Tag des letzten Zufallsbesuchs (höchstens einer alle 2–3 Tage).

### Tagebuch-Einträge: neue optionale Felder (v3.200)
`S.diary[]` – `ti` (Überschrift), `pp` (Papier: linie/kariert/rosa/mint/himmel/nacht, Standard linie), `st` (bis zu 3 Sticker-Emojis). Fehlen sie, wird der Eintrag wie bisher gezeigt – keine Migration nötig. `S.ui.diaryPP` = zuletzt gewähltes Papier.
- v3.366 (Welle 7, G4): `phx` = optionale Liste weiterer Foto-Zeitstempel (`S.photos[].t`) neben dem Hauptbild `ph`, zusammen höchstens `DIARY_PH_MAX` = 4. Fehlt das Feld, gibt es nur `ph` – keine Migration nötig. Die Bilder liegen wie alle Fotos in `S.photos` und sind damit automatisch in der Sicherung. Blätter-Ansicht (Woche/Monat) und Seite leben nur zur Laufzeit (`diaryPg` in `50-tagebuch-seiten.js`), nicht im Spielstand.

### Migration v3 (v3.203)
Gegner/Trophäen mit Namen „Gras-Nebelgeist“ → „Weed-Nebelgeist“ (eigene Namen unverändert).

### Gegner: optionales Feld `why` (v3.218)
`S.foes[].why` – „Dein Grund“ (max. 80 Zeichen). Fehlt es, wird nichts angezeigt.

### Papierkorb, Entwürfe, Shop-Favoriten (v3.220–v3.221)
- `S.trash[]` – Papierkorb `{id, kind, label, t, data, info}`, 30 Tage (`69-papierkorb-entwuerfe.js`, Arten in `TRASH_KINDS`). Wird bei Bedarf angelegt, keine Migration nötig.
- `S.drafts{key}` – Entwürfe `{t, v, label}`, 14 Tage. Schlüssel: `diary:<id|new:Tag>`, `quest:new`, `quest:<id>`.
- `S.habitTrash[]` bleibt (max. 60) – `favAdd` holt daraus Quests mit alter Statistik zurück; der Papierkorb räumt beim Wiederherstellen auch dort auf.
- `S.shopFav{id: true}` – Shop-Favoriten (Stern im Item-Fenster), `S.ui.shopFav` = Filter an/aus (ersetzt `S.ui.shopNew`).
- `S.settings.keyset` (`'klack'`), `S.settings.keysetGlobal` (`false`), `S.settings.rpcHum` (fehlt = an) – Retro-PC-Tastenklang (v3.232, Migration v4, `SCHEMA_V = 4`, siehe `docs/18-retro-pc.md`). Getipptes im Retro-PC wird nie gespeichert.
- `S.settings.shellPrint` – Muster aufs Gehäuse: `'none'` (Standard) · `'auto'` · Themen-Schlüssel aus `SHELL_THEMES`.
- v3.257: Gehäusemuster je Gerät: `S.settings.shellPrintBy = {egg, console}` und `shellPrintStrongBy` (wie `shellBy`/`lcdBy`, Altwert wird beim ersten Lesen auf beide Geräte kopiert, keine Migration nötig). `S.ui.selLast` = zuletzt per SELECT gespielte Alltagsszene (keine Wiederholung). Der Klappzustand von Quest-Kategorien/Shop-Bereichen liegt seit v3.257 NICHT mehr im Spielstand (`S.ui.fold` wird nicht mehr gelesen), sondern nur zur Laufzeit pro Tag (`40-klappen.js`).

## v3.282–v3.287 (keine Migration – alles optional, fehlt = Standard)
- `S.settings.vib` (Standard `true`) jetzt schaltbar (Einstellungen → Klang, Ton-Knopf oben: Ton an → nur Vibration → lautlos); `false` sperrt jede Vibration zentral (`31-bildschirm-aus.js`).
- `pet.dirt[].hp`, `pet.poops[].hp` – Aushalten beim Baden bzw. Hand-Tipps beim Klo.
- `pet.cudFav = {d, z, side, found}` – Lieblingsstelle des Tages beim Kuscheln.
- `pet.manners.live`, `pet.manners.liveAt` – wartender Alltags-Moment im Dojo (Reiter „Alltag“, 1× pro Woche seit v3.357).
- `S.ui.diceCol` wird nicht mehr benutzt (Würfelfarbe entfernt), bleibt harmlos im Stand.

## v3.258
- `pet.lookStage` (0 = Live-Form, sonst eine erreichte Stufe < `stage`) – Migration v5 (`SCHEMA_V = 5`) legt 0 an (Pixelmonster und Hotel), `sanitizeState` hält 0–10. Bei Rücknahme einer Entwicklung fällt eine nicht mehr erreichte Wahl auf 0 zurück.
- `S.ui.portalShown` – Freischalt-Fenster des Magischen Ports wurde gezeigt (einmalig). Freischaltung selbst wird nicht gespeichert, sondern abgeleitet (`portalUnlocked()` → `storyUnlocked('port')`: Entwicklermodus, `S.saga.port` (Update 2, Kapitel 2) oder `S.stats.walks > 0`).

- v3.258: Migration v6 (`SCHEMA_V = 6`) löscht Einträge in `S.tint` für Spielzeug (`ITEM[id].type === "toy"`) – Spielzeug ist nicht mehr färbbar.

- v3.263: `S.stats.bestSlice` (Pixel-Schnitt, Punkte) und `S.stats.bestDoodle` (Pixel-Hopser, Meter) – Rekorde der neuen Minispiele, in `defaultState` (0); alte Stände lesen sie mit `|| 0`.
- v3.315: `S.gameStats = {catch|bridge|snake|slice|doodle: {plays, best, last, total, medal, at}}` – Statistik und Medaillen je Minispiel (`85-spiele-kern.js`, `gkStat`/`gkRecord`). In `defaultState` (`{}`); fehlende Einträge legt `gkStat` an und übernimmt dabei den alten Rekord aus `S.stats.bestX`. `medal` 0–3 (Bronze/Silber/Gold, Schwellen in `GAME_META`), der Münz-Bonus je Medaille wird nur beim ersten Erreichen gezahlt. Keine Migration nötig.
- v3.327: Ereignis `track('game', {id, name, score, coins, ver})` – stabile Spiel-ID (`GAME_META`-Schlüssel bzw. PXY-ID) und Skala `ver`. Ältere Ereignisse haben nur `name` und werden beim Lesen über `GAME_ALIAS` zugeordnet (`gameIdOf`, `85-spiele-register.js`); der Spielstand wird dafür nicht umgeschrieben, keine Migration.
- v3.320: `S.gameDaily = {d, id, target, done}` – Spiel des Tages (`gkDaily`), wird an einem neuen Tag neu angelegt; `S.stats.dailyGames` zählt geschaffte Tagesziele. Standard `null`, keine Migration.

- v3.269: `S.settings.walkPeace` (friedliche Außen-Animationen, **fehlt = an**, kein Schema-Sprung: `!== false`). `S.settings.chaos` ist jetzt der Schalter „Zerstörung draußen“ für die ganze Art `zerstoerung` (Chaos, Bazooka, Gegner-Alarm, Knabbern) – Name und Standard unverändert.
- v3.296: `S.settings.pxyGlare` (Glas-Reflex der PXY-Konsole beim Neigen, **fehlt = an**, kein Schema-Sprung: `!== false`). Das alte DEV-Feld `S.devPsp` wird nicht mehr gelesen (bleibt in alten Spielständen liegen, harmlos).

## v3.323 – Retro-PC-Story (Migration v8, `SCHEMA_V` 8)

- `S.saga = {chapter, trojan, port, pxyMode, introDone, log, horses, flags}` – Spielstand der Story „Retro-PC bis 3D“ (`sagaDefault()` in `30-state.js`, Zugriff `sagaState()` in `66-saga.js`, Konzept `docs/26-story-konzept.md`). **Nicht** `S.story` – das gehört weiter zum Story-Buch (`stState`).
  - `chapter` = zuletzt erreichtes Kapitel (= installierte Updates), `port`/`trojan` ab Update 2, `introDone` = Kapitel 0 gesehen (Intro ab S2), `log`/`horses` für Logbuch und Holzpferd (Ideen-Runde 1), `flags.keep_<key>` = Freischaltung, die ein Spieler vor der Story schon hatte. Seit v3.326: `flags.trojanAt` (Zeitpunkt von Kapitel 2), `flags.trjNext` (nächster Besuch des Trojaners im Display). `log` = `[{t, k, txt}]`, höchstens 200 Einträge à 160 Zeichen, Klartext – beim Anzeigen immer `esc()`.
  - Kapitel 2 (Update 2) **scheitert** in der Szene, zählt aber als erledigt: `S.fw.ver = 2`, Anzeige „Pixel OS 1.0 · BESCHÄDIGT“ (`fwOsTag`), sonst bliebe Update 2 für immer fällig.
- **Migration v8** bildet alte Stände ab, ohne etwas wegzunehmen: `chapter = fw.ver`; Port offen, wenn Update 1 drauf war oder schon ein Ausflug stattfand; `keep_pxy`, wenn die PXY geöffnet (`pxy_open`) oder gespielt wurde (`S.pxy`); `keep_dpx`, wenn 3DPX geöffnet wurde (`dpx_open`); `introDone`, wenn es schon ein Pixelmonster, Quests oder die Einführung gab. Test: `tests/saga.test.js` (4 Altstände).
- Freischaltungen werden nicht gespeichert, sondern aus `STORY_STEPS` abgeleitet (`storyUnlocked(key)`): Schoner ab Update 1, Port ab Update 2, PXY ab Update 3, 3DPX ab Update 4.
