# Pixelmon-Verhalten: Animation vs Reaktion vs Baustein

> Unterscheidung der drei Verhaltenstypen des Pixelmonsters und wie sie im Katalog (`src/js/98-dev-pixel-content.js`) und in der Laufzeit (`src/js/99-dev-pixel-fx.js`, `src/js/99-dev-pixel-vfx.js`) verwaltet werden.

## 1. Animation (kind: 'animation', group: 'display')

Visuelles Spektakel im Display. Das Pixelmonster schaut zu oder reagiert darauf, steht aber nicht im Mittelpunkt.

- **Dauer:** 5–15 Sekunden
- **Auslöser:** DEV-Testpult (manuell), später `user_request` oder Spielereignisse
- **Laufzeit:** `pfxRunner` → `pfxLayer('back'|'front')` in `render()`
- **Beispiele:** Pixelblüte, Aurora, Sternschnuppen, UFO, Sturm, Flut, Knabbern, Glasbruch, Spiegel, Zoomies

## 2. Reaktion (kind: 'reaktion', group: 'reaktion')

Kurze, kontextbezogene Antwort des Monsters auf ein Spielereignis. Das Monster selbst führt die Bewegung aus.

- **Dauer:** 0,8–2,2 Sekunden
- **Auslöser:** `joy`, `pet_tap`, `quest_done`, `rage_button`, `laugh`, `curious`, `grumble`, …
- **Laufzeit:** `pfxRunner` → `pfxLayer('back'|'front')` + `pfxPose` (Verschiebung, Gesicht, Arme)
- **Beispiele:** Hüpfen, Freudensprung, Lachen, Schmollen, Wutanfall, Neugierig, Nicken, Winken, Gähnen, Strecken, Niesen, Training

## 3. Alltagsszene (group: 'alltag')

Längere Szene aus dem Alltag des Monsters (Schlafen, Essen, Duschen, Zocken …).

- **Dauer:** 8–12 Sekunden
- **Auslöser:** Tageszeit, Wetter, Bedürfnis (morning, bedtime, hygiene_low, …)
- **Laufzeit:** `pfxRunner` (geplant) oder legacy `anim`-Engine (noch nicht umgestellt)
- **Beispiele:** Gute Nacht, Aufwachen, Frühstück, Zähneputzen, Kaffeepause, Duschen, Lesestunde, Fitness, Tanzpause, Regentag, Zocken, Kochen

## 4. Bewegungsbaustein (wiederverwendbar)

Kein eigener Katalog-Eintrag, sondern eine wiederverwendbare Pose-Funktion, die von mehreren Animationen/Reaktionen genutzt wird.

- **Beispiele:** `pfxHops` (mehrfach hüpfen), `pfxLie` (liegen), `pfxStompLegs` (aufstampfen), `pfxRise` (Symbol aufsteigen lassen), `pfxTears` (Tränen), `pfxAnger` (Zorn-Symbol), `pfxSteam` (Dampf), `pfxLandingDust` (Staub bei Landung)

## Umklassifizieren

Ein Eintrag kann später von `kind: 'animation'` zu `kind: 'reaktion'` (oder umgekehrt) umgegruppiert werden, ohne die Bewegungslogik anzufassen. Nur `group` und `kind` in `DEV_PIXEL_CONTENT` ändern.

## Abwechslung und Auslöser im Spiel (v3.191)

- Automatische Auswahl (Spur 0–1) wiederholt nie dieselbe Reaktion direkt hintereinander, wenn es Alternativen gibt (`_life.lastPick`); auf Berührungen (Spur 2) darf das Pixelmon immer gleich reagieren.
- Kontext für Alltagsszenen (`lifeContext`): Bedürfnisse → Wetter → Musik → Tageszeit → **Wochentag** (`monday` → Kaffeepause, `friday` → Tanzpause, `weekend` → Zocken/Lesen/Tanzen) → **offener Gegner** (`foe_active` → Fitness) → lange nichts getan.
- Spielereignisse: Gegner besiegt → `big_win`, Serien-Truhe (7/14/30/60/100 Tage) → `streak` (beide über `lifeSoon`, also erst wenn du im Pixel-Reiter bist).
- Noch nicht gesendet (Katalog kennt sie): `praise`, `scolded`, `birthday`, `visitor`, `surprise`, `weather_storm`, `failed_action`, `bad_item` – siehe `docs/99-todo.md`.

## Trennen von DEV-Manuellstart und automatischer Auslösung

- `devPixelContentStart(id, kind)` startet über das DEV-Testpult (manuell, `source: 'dev'`).
- Im Spiel entscheidet das **Pixelmon-Leben** (`99-pixel-life.js`, seit v3.127): `lifeEvent(trigger, spur)` → `lifePick` (gewichtete Wahl über `trigger`, `weight`, `cooldown`) → `lifeStart` → `pfxStart(handler, { source: 'game' })`.
- Ob überhaupt etwas starten darf, entscheidet die **Vorrang-Regel** (`39-vorrang.js`, v3.189) – siehe `docs/16-register.md`, Abschnitt 4.
- Vorlage + Checkliste für neue Inhalte: `docs/05-dev-animationen.md`.
