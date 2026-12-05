# CHANGELOG – Pixel You

> Zusammenfassung in zeitlicher Reihenfolge (neueste oben). **Das vollständige Versionsarchiv mit allen Einzelheiten ist [`docs/08-changelog.md`](docs/08-changelog.md)** (ein Eintrag je Version, der Lint prüft dort die Versionsnummer). Fehler im Detail: [`docs/BUGFIX_HISTORY.md`](docs/BUGFIX_HISTORY.md), Arbeitsablauf: [`docs/DEVELOPMENT_LOG.md`](docs/DEVELOPMENT_LOG.md).

## Überarbeitung vom 05.12.2026 (v3.314 – v3.319)

### Neue Funktionen
- **Spiel-Kern für alle Minispiele** (v3.315): „Bereit? Tippen zum Starten“, Pause (Knopf, P/Esc, automatisch im Hintergrund), Statistik je Spiel, Medaillen Bronze/Silber/Gold mit einmaligem Bonus, Rekord-Vergleich im Ergebnis, nächstes Ziel auf den Spielkarten, drei neue Erfolge.
- **Spielgefühl** (v3.316): Pixel-Regen mit Serie ×2/×3 und Herz als Extraleben, Stick-Bridge-Perfekt-Serie, Rekord-Linie im Pixel-Hopser, Medaillen-Summe.

### Fehlerbehebungen
- v3.314: Test „Bildschirmschoner“ wieder grün (APK-Bau war rot).
- v3.315: Pixel-Regen – Essen flog bei hohem Tempo oder 30 fps durch das Monster; Tempo ohne Grenze; Schleife ohne Sitzungsprüfung; Spiele liefen im Hintergrund weiter.

### Verbesserungen und Änderungen an bestehenden Systemen
- v3.316: Pixel-Regen in eigene Datei `src/js/85-spiele-regen.js`.
- v3.318: 11 Funktions-Wrapper aus den Patch-Dateien in die Originalfunktionen gefaltet (29 → 18).
- v3.317/v3.319: Doku der Minispiele, Bericht, neue Doku-Dateien (Architektur, Spielsysteme, Entscheidungen, Fehler, Tests, Verbesserungen, Protokoll).

### Entfernte Funktionen
- keine.

## Frühere Versionen
- Bis v3.313 siehe [`docs/08-changelog.md`](docs/08-changelog.md) und für sehr alte Stände [`docs/archiv/`](docs/archiv/).
