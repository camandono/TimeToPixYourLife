# PROJECT_ARCHITECTURE – Technische Gesamtarchitektur von Pixel You

> Stand v3.367 (06.12.2026, Sammelauftrag eingearbeitet). Diese Datei ist der Überblick für neue Entwickler. Die Detail-Quellen sind
> `docs/02-architektur.md` (Denkmodell, bekannte Schulden), `docs/03-dateien-und-bau.md` (Dateikarte, vom Lint geprüft),
> `docs/04-spielstand.md` (Spielstand) und `docs/16-register.md` (Register-Stellen). Bei Widerspruch gilt der Code, dann diese Detail-Dateien.

## 1. Gesamtbild

```
src/js/*.js ──┐                          ┌─► Browser (Entwicklung: www/index.html direkt öffnen)
src/css/*.css ├─ scripts/build.js ─► www/index.html ─┤
src/fonts, media, games ┘   (eine Datei, ~10 MB)     └─► Capacitor 7 ─► Android-APK/AAB (.github/workflows)
```

- **Kein Framework, kein Bundler, keine Module.** Alle `src/js/*.js` werden nach Dateinamen sortiert zu **einem** Skript verklebt. Ein globaler Scope, ein globaler Spielstand `S`, rund 650 globale Funktionen.
- **Ladereihenfolge = Dateinummer** (`NN-name.js`). Funktionsdeklarationen werden gehoben, `let`/`const` erst ab ihrer Zeile nutzbar.
- **Doppelte Funktionsnamen:** die letzte Definition gewinnt. Der Lint (`scripts/lint.js`) verbietet neue Doppelungen, leere `catch` und neue `window.x = function`-Wrapper (Baseline `scripts/lint-baseline.json`, Stand v3.318: 0 / 0 / 18).

## 2. Modulstruktur (Präfixe)

| Präfix | Schicht | Beispiele |
|---|---|---|
| `00–02` | Grundlagen, Laufzeit, Takt | `$`, `esc`, `clamp`, `logErr`, `hooks`, `taktAdd` (ein zentraler requestAnimationFrame-Takt) |
| `10–15` | Daten | Kategorien, Gegner, Sprites, Items, Monster-Linien, `ACHIEVEMENTS` |
| `20–28` | Zeichnen | Pixel-Engine (`PixBuf`, `buildMonster`, `drawPet`), Hintergründe, Wesen |
| `30–39` | Kern | Spielstand (`load`/`save`/`MIGRATIONS`), Audio, Simulation/XP, LCD, Pflege, IndexedDB, Krypto, Vorrang-Regel |
| `40–46` | UI-Helfer und Hauptansichten | `openModal`/`closeModal`, Kopfleiste, Pet-, Quest-, Arena-Ansicht |
| `50–69` | Fachmodule | Statistik, Tagebuch, Backup, Fotos, Fokus, Sprüche, Welt/Ausflug, PXY-Konsole und PXY-Modus, Retro-PC mit Story (Updater, Szenen, Trojaner) |
| `70–76` | **Altlast-Nachträge** | Patch-Dateien, die frühere Funktionen ersetzen oder umwickeln (Abbau läuft, siehe TECHNICAL_DECISIONS D-004) |
| `78–86` | Wesen, Ansichten | Shop, Mehr, Aussehen, Statistik, Einstellungen, **Minispiele (`85-*`)**, Onboarding |
| `87–99` | Entwickler-Werkzeuge, Start, Pixel-FX | `90-loop-boot.js` (Boot), DEV-Menü (im Release-Bau gesperrt), Pixelmon-Leben |

## 3. Datenflüsse

1. **Start:** `90-loop-boot.js` → `load()` (Spielstand aus `localStorage`, Sicherheitskopie, Migrationen) → `hooks.before/after('boot')` → `simulate()` holt die vergangene Zeit nach → erstes `render()`.
2. **Eingabe → Zustand:** UI-Handler ändern `S` direkt (z. B. `grantHabit`, `feed`, `startGame`) und rufen `save()` (gebündelt) bzw. `saveNow()`. Danach `renderView()`/`renderTop()`.
3. **Zeit:** `stepSim` in 10-Minuten-Schritten (Bedürfnisse, Häufchen, Krankheit), deterministisch testbar über `SIM_RNG`.
4. **Ereignisse:** `track(name, daten)` schreibt Verlauf (Statistik, Tagebuch, Erfolge über `checkAch()`), große Daten liegen in IndexedDB (`36-idb-store.js`).
5. **Anzeige:** LCD 80×64 (`34-lcd.js`, `render()`), Fenster über `openModal`, Minispiele in eigenen Canvas (80×100) oder auf dem LCD (Snake).
6. **Ruhe hinter Fenstern (v3.367):** Solange ein Fenster offen ist (`body.mopen`), zeichnet `renderLoop` das Display nicht (`lcdCalm`, Ausnahme `data-lcdlive`) und CSS-Animationen der Ansicht pausieren. Regelmäßiges Auffrischen nutzt `renderViewSoft()` (baut nur bei geändertem HTML neu). Siehe D-019.

## 4. Zentrale Schnittstellen

| Schnittstelle | Zweck | Ort |
|---|---|---|
| `S`, `defaultState()`, `MIGRATIONS`, `SCHEMA_V` | Spielstand, neue Felder, Umbauten | `30-state.js` |
| `save()` / `saveNow()` | Speichern (nie `localStorage` direkt) | `30-state.js` |
| `hooks.before/after('boot', fn)` | Start-Erweiterungen | `01-runtime.js` |
| `logErr(ort, e)` | Fehlerprotokoll (Ring-Puffer 60) | `01-runtime.js` |
| `openModal(titel, html, onClose)` / `closeModal()` | Fenster | `40-ui-helpers.js` (+ Wrapper in `73`) |
| `taktAdd(id, fn)` / `taktDel(id)` | gemeinsamer Bild-Takt | `02-takt.js` |
| `startGame`, `gameResult`, `setupGameCanvas` | Minispiel-Ablauf | `85-view-games.js` |
| `gkBegin/gkEnd/gkNext/gkPause/gkResume/gkRecord` | **Spiel-Kern**: Sitzung, Pause, Statistik, Medaillen | `85-spiele-kern.js` |
| `pxyRegisterGame(id, def)` | Spiele der PXY-Konsole | `67-pxy-konsole.js` |
| `track()`, `checkAch()`, `ACHIEVEMENTS.push()` | Ereignisse, Erfolge | `41`, `83`, `13` |
| `screenCovered()`, `lcdCalm()`, `diaryOpen()` | Wann Abläufe/Display ruhen (Retro-PC, Arena, Tagebuch, Fenster) | `39-vorrang.js`, `50-tagebuch-seiten.js` |
| `pxyNeedHome(next)` | PXY-Wechsel erst mit dem Pixelmon im Gerät (D-018) | `67-pxy-modus.js` |
| `GUEST_MOMENTS`, `guestInvite` | Freunde-Besuch, gemeinsame Momente | `46-freunde-besuch.js` |

## 5. Abhängigkeiten

- Laufzeit: nur Capacitor-Plugins (`package.json`: app, filesystem, geolocation, local-notifications, screen-orientation, share, health, biometric). Im Browser fehlen sie – der Code prüft vorher (`window.Capacitor`).
- Gebündelt: `three.js` nur für Bildschirmschoner und PXY-Spiele (`src/games/lib`).
- Entwicklung: `jsdom` (Tests), `@playwright/test` (Querformat-Screenshots), `@capacitor/assets` (Icons).

## 6. Build und Auslieferung

- `npm run build` → `www/index.html`. `npm run verify` = Syntax-Check + Lint + Build + alle Tests.
- `.github/workflows/build-apk.yml`: bei Push auf `main` oder per Hand: Build, Lint, Tests, `cap add android`, native Teile kopieren, APK als Artefakt. `release-aab.yml`: signierter Release-Bau (`docs/19-release.md`).
