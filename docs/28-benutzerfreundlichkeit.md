# Benutzerfreundlichkeit – Leitfaden (verbindlich)

> Andis Standard für jede Änderung an Pixel You (06.12.2026). Gilt für jede KI und jeden Entwickler, **auch wenn der Auftrag es nicht extra erwähnt**.
> Andi muss diese Punkte nicht mehr in jeden Prompt schreiben. Es reicht der Hinweis „Leitfaden beachten“, und selbst ohne Hinweis gilt er.
> Bei Widerspruch gilt Andis aktueller Auftrag. Neue Wünsche von Andi, die immer gelten sollen, hier ergänzen.

## 1. Fenster
- **Fenster springen nicht.** Größe und Oberkante bleiben beim Antippen, Umschalten und Neu-Aufbau gleich. Ursachen und Prüfschritte: `docs/01-regeln.md` Abschnitt 11.
- Auswahl markiert nur um (`classList.toggle('on')`), statt das ganze Fenster neu zu bauen.
- Der angetippte Knopf bleibt unter dem Finger; der Scroll-Stand bleibt erhalten.
- Jedes Fenster hat einen klaren Weg zurück: X-Knopf, Wischen nach unten, Android-Zurück (`modalStepBack`). Unterfenster führen zurück ins Elternfenster, nicht ins Nichts.
- Ungespeicherte Eingaben gehen nicht verloren (Entwürfe `S.drafts`, Nachfrage beim Schließen).
- Fenstertitel ohne Emojis.

## 2. Tippen und Bedienen
- **Tippflächen mindestens 44 × 44 px**, auch für kleine Symbole (unsichtbar vergrößern, z. B. Rand oder `min-width/min-height`).
- Gleichartige Knöpfe stehen auf gleicher Höhe und haben gleiche Größe.
- Wichtiges (Hauptaktion) ist auffällig, Nebensächliches (z. B. „Belohnungen“) klein und zurückhaltend.
- Gefährliches (Löschen, Zurückholen, Verkaufen) fragt einmal nach oder lässt sich rückgängig machen (Papierkorb, Toast mit „Rückgängig“).
- Doppeltippen nur als Abkürzung; einfaches Tippen muss immer zum Ziel führen (Beispiel Schild: einmal = Nachfrage, doppelt = sofort).
- „Antippen“ statt „Drüberfahren“ – es gibt kein Hover auf dem Handy.

## 3. Bewegung und Ruhe
- **„Bewegung reduzieren“ respektieren:** CSS `@media (prefers-reduced-motion: reduce)`, in JS `pfxReduced()`/`previewStill()`. Dann keine Dauer-Animationen, Vorschauen stehen.
- Animationen flüssig und ohne Ruckeln; keine schnellen Blitze (höchstens 3 Wechsel pro Sekunde).
- **Ruhe hinter Fenstern:** Solange ein Fenster offen ist, steht das Display still und Dauer-Animationen pausieren (`lcdCalm`, D-019). Neue Dauer-Animationen in `#app` erben das automatisch – nicht aushebeln.
- Keine Sprechblasen, Töne oder Überraschungen beim Schreiben (Tagebuch, Quest-Eingabe; `diaryOpen()`, `soundQuiet()`).
- Nicht unnötig neu zeichnen oder neu bauen (`renderViewSoft`); nichts, was ohne Grund flackert.
- Häufigkeit von Überraschungen maßvoll (z. B. Besuche höchstens alle 2–3 Tage). Lieber selten und lebendig als oft und leblos.

## 4. Geräte und Formate
- Alles funktioniert auf **Ei, Konsole und PXY** und im **Hoch- und Querformat**.
- Sichere Ränder beachten (Notch, Gestenleiste: `env(safe-area-inset-*)`).
- **Einstellungen zum Aussehen gelten pro Gerät** (Ei, Konsole, PXY getrennt; Muster `shellBy`/`lcdBy`).
- Das Pixelmon ist immer nur einmal zu sehen. Wechsel (PXY an/aus) nur mit dem Pixelmon im Gerät (D-018).

## 5. Optik
- **PXY-Modus:** moderner Look. Fenster, die im Pixel-Reiter auftauchen, bekommen im PXY-Modus den PXY-Stil (`67-pxy-look.css`).
- **Keine Emojis in der Pixelwelt** (Display, Sprechblasen, Pixel-Symbole). Symbole als Pixel-Sprites (`SPR`, `PXI`).
- Ein Symbol bedeutet appweit dasselbe (z. B. Dojo = Karateanzug mit Gürtel).
- Lesbare Schrift: Pixelschrift (Press Start 2P) nur für kurze Titel; Beschreibungen in der Textschrift (`var(--tf)`).
- Ausreichender Kontrast (Ziel 4,5 : 1 für Text), auch auf hellen und dunklen Gehäusen.

## 6. Texte
- Deutsch, kurz, freundlich, kindgerecht; ganze Sätze statt Abkürzungen.
- Namen einheitlich (Pilz, Kristall, Baum, Roboter, Fuchs; „Dojo“; „Pixel OS“). Glossar: `docs/01-regeln.md` Abschnitt 9.
- Sprüche: ohne Emojis, höchstens ~95 Zeichen (`docs/10-sprechblasen.md`).
- Hinweise sagen, was man tun kann („Tippe auf …“), nicht nur, was nicht geht.

## 7. Sicherheit der Daten
- Spielstand ist heilig: neue Felder über `defaultState` + `MIGRATIONS` + `SCHEMA_V`, alte Spielstände laden weiter.
- Fotos und Einträge landen in der Sicherung (Backup).
- Fehler werden protokolliert (`logErr` in jedem `catch`) und führen nie zu einem leeren Bildschirm.

## 8. Prüfen vor dem Abgeben
- Jede neue Bedienung einmal in Playwright antippen: Hoch- und Querformat, Ei/Konsole/PXY.
- Fenster nach `docs/01-regeln.md` §11 prüfen (Oberkante vor/nach jedem Tipp gleich).
- Mit „Bewegung reduzieren“ (`page.emulateMedia({reducedMotion: 'reduce'})`) einmal ansehen.
- Screenshots für Andi in hoher Auflösung, damit er die Änderung ohne Handy beurteilen kann.
- Im Bericht kurz nennen, was geprüft wurde und was nur auf dem echten Handy prüfbar ist.
