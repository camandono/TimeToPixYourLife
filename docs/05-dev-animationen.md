# Neue Animation oder Reaktion – in 10 Minuten

> Vorlage + Checkliste für neue Pixel-FX-Inhalte (Reaktion, Alltagsszene, Display-Effekt). Wo welche Tabelle steht: `docs/16-register.md`.
> Daten (Katalog, Sounds, Sprüche) und Verhalten (Zeichnen, Pose) bleiben getrennt. Keine Wrapper, keine 7x-Datei, keine Neudefinition.

## Checkliste „in 10 Minuten“

| # | Schritt | Wo | Prüfen |
|---|---|---|---|
| 1 | **Art festlegen:** Reaktion (0,8–2,2 s, Pixelmon bewegt sich), Alltagsszene (8–12 s), Display-Effekt (5–20 s, Spektakel). Bewegungsbaustein = keine eigene ID. | `docs/06-pixelmon-verhalten.md` | Name/ID nach Muster `rx-…`, `ax-…`, `fx-…` |
| 2 | **Ablauf** in `PFX_DEFS` eintragen (Vorlage unten). Reaktion → `99-dev-pixel-reactions.js`, Szene → `99-dev-pixel-scenes.js`, großer Effekt → neue Datei `99-dev-pixel-xfx-NAME.js` (lädt nach `99-dev-pixel-fx.js`). | s. links | Datei NACH `99-dev-pixel-fx.js` (oder lazy registrieren wie `fwFxReg`) |
| 3 | **Katalog-Zeile** in `DEV_PIXEL_CONTENT`: `id`, `kind`, `group`, `runner: 'pfx'`, `handler` (= `PFX_DEFS`-Schlüssel), `trigger[]`, `weight`, `cooldown` (s), `priority`. | `98-dev-pixel-content.js` | `tests/dev-content.test.js` zählt Einträge → Zahl anpassen |
| 4 | **Sound + Neigen** in `LIFE_META[id]`: `tilt` (`yield` Reaktion / `hold` Szene / `lock` Effekt), `snd: [[s, 'name'], …]` (Namen aus `sfxPlay` oder `PS`). | `99-pixel-life.js` | Leerlauf spielt nur den ersten Ton |
| 5 | **Auslöser** wählen: vorhandenen `trigger` nutzen (Liste unten) oder im Spiel `lifeEvent('trigger', spur)` / `lifeSoon('trigger')` aufrufen. Display-Effekt im Spiel: Kandidat in `lifeFxCandidates()`. | `99-pixel-life*.js` | Spur: 0 Leerlauf, 1 Ereignis, 2 Nutzer, 3 eigener Ablauf |
| 6 | **Vorrang** beachten: eigener Ablauf außerhalb des Lebens → vorher `vrMay('…')`, beim Start `_life.lane = 3`. | `39-vorrang.js` | `tests/vorrang.test.js` |
| 7 | **Sprüche** (optional): `line` in der Def bzw. `PFX_SCENE_LINES`; kindgerecht, keine Emojis im Display. | Def / `99-dev-pixel-scenes.js` | Babysprache Stufe 1–2 läuft automatisch über `petSay` |
| 8 | **Ausflug** (optional): soll die Szene auch draußen laufen, Name in `WALK_SCENES` (nur ohne Vollbild-Effekt). | `65-welt-ausflug.js` | `tests/walk.test.js` |
| 9 | **Testen:** DEV-Pult → passender Reiter → Kachel; `node scripts/build.js && node scripts/lint.js && node --test tests/dev-content.test.js tests/pixel-life.test.js`; volle Suite auf GitHub. | | Scrollen frei, Esc/■ stoppt, Cleanup vollständig |
| 10 | **Doku:** `APP_VERSION` (`01-runtime.js`) +0.01, Eintrag in `docs/08-changelog.md`. Neue Datei → Zeile in der Dateikarte (`docs/03-dateien-und-bau.md`, Abschnitt 10). | | Lint meldet fehlende Dateikarte |

## Vorlage (Reaktion)

```js
/* In 99-dev-pixel-reactions.js innerhalb von Object.assign(PFX_DEFS, { … }) */
  'react-NAME': {
    dur: 1.6,                         // Sekunden
    pose(t) {                         // t = Sekunden seit Start → Bewegung des echten Pixelmonsters
      const k = pfxTick(t, 8) % 2;    // „auf Zweien“ animieren (Pixelstil)
      return { mood: 'happy', dy: k ? -1 : 0, armL: 0, armR: k };
    },
    back: pfxBackShadow,              // Schatten hinter dem Monster
    front(c, t, a) {                  // a = Anker aus der echten Geometrie (a.top, a.eye, a.feet, a.left, a.right, a.ox …)
      if (t > 0.3) pfxPx(c, a.right + 3, a.top - 2, 'y');   // nur pfxPx/pfxRect/pfxSpr/pfxText/pfxLine, Farben aus PFX_PAL
    }
  },
```

```js
/* 98-dev-pixel-content.js – Katalog */
  { id: 'rx-NAME', kind: 'reaction', group: 'reaktion', title: 'Name', description: 'Was passiert.', tags: ['social'],
    runner: 'pfx', handler: 'react-NAME', trigger: ['joy'], weight: 2, cooldown: 60, priority: 1 },
/* 99-pixel-life.js – LIFE_META */
  'rx-NAME': { tilt: 'yield', snd: [[0, 'happy']] },
```

## Gemeinsame Helfer (nicht neu schreiben)

`pfxAnchor` (Geometrie: `top`, `eye`, `feet`, `eyeL/eyeR`, `mouth`, `nose`, `hand`) · `pfxTick` · `pfxPx`, `pfxRect`, `pfxSpr`, `pfxText`, `pfxLine` · `pfxBackShadow`, `pfxShadow` ·
Bewegungsbausteine `pfxHops`, `pfxLie`, `pfxStompLegs`, `pfxRise`, `pfxTears`, `pfxAnger`, `pfxSteam`, `pfxLandingDust` · Gehäuse: `shxStart`/`shxStop` (`99-dev-pixel-shellfx.js`).

## Auslöser, die das Spiel heute sendet

`app_open`, `app_return`, `pet_tap`, `pet_tickle`, `quest_done`, `grumble`, `tilt_hard`, `tilt_wall`, `idle`, `tired` (Leerlauf) · über `lifeSoon`: `level_up`, `care_done`, `toy_play`, `new_item`/`good_item`, `weather_cold`, `long_ignored`, `joy` ·
Kontext für Szenen (`lifeContext`): `hygiene_low`, `low_energy`, `fun_low`, `weather_rain`, `music`, `morning`, `afternoon`, `evening`, `bedtime`, `monday` (Montagmorgen), `friday` (Freitagabend), `weekend`, `foe_active` (offener Gegner), `idle_long` · seit v3.191 außerdem `big_win` (Gegner besiegt) und `streak` (Serien-Truhe) über `lifeSoon` · alte Gesten über `LIFE_LEGACY`.

## Regeln (aus der Praxis)

- **Pose aus echter Geometrie**, nie feste LCD-Koordinaten für den Körper (Stufe und Art ändern die Form).
- **Pixelstil:** kein Alpha, keine Verläufe; Zeichenfläche ab `PFX_TOP` (Menüleiste frei).
- **Kein DOM-Overlay**; braucht es doch eins (Gehäuse), räumt `cleanup(st)` alles weg.
- **Scrollen nie sperren**, Esc/■/Reiterwechsel beendet sauber (`pfxEnd`).
- **Kein `// Kommentar` mitten in einer einzeiligen Funktion**; nach jeder Änderung Syntax prüfen: `node -e "new Function(require('fs').readFileSync('src/js/DATEI.js','utf8'))"`.
- DEV-Start (`source: 'dev'`) und Spiel-Start (`source: 'game'`) bleiben getrennt.
- **Granulare Bewegung** (`m_petIdle`, `m_uiTrans`, `m_particles`, `m_screenShake`, `m_combatFx`, `m_destruction`, `m_3dSaver`, `m_tv`): In Effekten **immer** `pfxReduced()` prüfen – **nie** nur `S.settings.chaos` oder globale Flags. System-Setting `prefers-reduced-motion` hat Vorrang und setzt alles auf `true`.

## Bestehende Inhalte als Vorbild

Reaktion: `react-wave` (Winken) · Szene: `ax-kochen` (`99-dev-pixel-scenes.js`) · Display-Effekt: `garden` (Pixelblüte), `fx-flood` · eigene Datei mit Gehäuse: `99-dev-pixel-xfx-power.js` · lazy registriert: `fwFxReg` in `66-pixel-update.js`.

## Entwicklerumgebung (Stand v3.209)
- **Ein/Aus:** nur im Reiter **Mehr** – 7× aufs Logo (oder 7× auf die Version in den Einstellungen, geöffnet aus Mehr), Ausschalten zusätzlich über das Feld „ENTWICKLERMODUS AKTIV“ im Mehr-Reiter. Der Entwicklermodus ist ein getrenntes Testprofil.
- **Testkonten** (Entwickler-Menü → Testkonten): `neu`, `start`, `leer`, `voll`, `krise`, `profi` – neue Datenstände in `DEV_PRESETS` + `devPresetState` (87-dev-testprofile.js) ergänzen.
- **DEV-Pult** (Knopf „DEV“ unten links, verschiebbares Fenster): Reiter Display · Alltag · Reaktion (Katalog) · Draußen (Ausflug) · Reiter (Reiter-Animationen) · System (Update/Virus/Wurm, Polaroid, Test-Wetter, Einstellungen). Nach einem Start wird das Fenster durchsichtig und durchlässig, der Knopf wird „■ STOPP“. Neue Testknöpfe gehören in den passenden Reiter, nicht als zusätzliche Reihe überall.

