# Veröffentlichung im Play Store (ab v3.255)

> Alles, was für einen Play-Store-Release nötig ist: Schlüssel, Bau, Angaben für Google, Prüfliste, Rückweg.
> Der tägliche Debug-Bau (`build-apk.yml`, Sideloading mit `keystore/debug.keystore`) bleibt unverändert.

---

## 1. Zwei Bauarten

| | Debug-APK (`build-apk.yml`) | Release (`release-aab.yml`) |
|---|---|---|
| Start | automatisch bei Push auf `main`, oder von Hand | **nur von Hand** (Actions → „Release für den Play Store“ → Run workflow) |
| Web-App | `node scripts/build.js` (`PX_RELEASE = false`) | `node scripts/build.js --release` (`PX_RELEASE = true`) |
| Entwicklermodus / Testprofil / Zeitreise | erreichbar (7× auf Logo bzw. Version im Reiter „Mehr“) | **nicht erreichbar** (`IS_RELEASE`) |
| Signatur | Debug-Schlüssel aus dem Repo | Upload-Schlüssel aus GitHub-Secrets |
| SDK | Capacitor-Vorgabe | `compileSdk`/`targetSdk` **36** (Pflicht für neue Apps und Updates seit 31.08.2026) |
| Ergebnis | `pixelyou_X.apk` | `pixelyou_X_release.aab` (für Play) + `pixelyou_X_release.apk` (zum Testen) |
| versionCode | Lauf-Nummer | `Haupt·1.000.000 + Neben·1.000 + Bau·10` (3.255 → 3255000) |

Wichtig: Debug- und Release-App haben **verschiedene Signaturen**. Android kann die eine nicht über die andere installieren. Wer heute die Debug-APK nutzt und auf die Play-Version wechselt: **erst ein Backup** (am besten verschlüsselt), dann Debug-App deinstallieren, Play-Version installieren, Backup über „📂 Aus Datei laden“ einspielen.

---

## 2. Upload-Schlüssel erzeugen (einmalig – du musst das selbst tun)

> **Verlust = Katastrophe.** Ohne diesen Schlüssel (bzw. ohne Googles Play-App-Signatur, siehe unten) kann die App nie wieder aktualisiert werden.
> Schlüssel und Passwörter gehören **nicht** ins Repo und nicht in Chats.

1. Java (JDK 17+) installieren. Dann in einem sicheren Ordner (nicht im Repo):
   ```
   keytool -genkeypair -v -keystore pixelyou-upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000
   ```
   Zwei starke Passwörter vergeben (Keystore und Schlüssel), Namen/Ort beliebig.
2. **Sichern:** die Datei `pixelyou-upload.jks` + beide Passwörter an **zwei** getrennten Orten aufbewahren (z. B. Passwort-Manager mit Dateianhang **und** USB-Stick im Schrank).
3. In der Play Console beim ersten Upload **„Play App Signing“** aktivieren (Standard). Dann verwahrt Google den eigentlichen App-Signaturschlüssel; dein Upload-Schlüssel lässt sich bei Verlust über den Play-Support zurücksetzen. Das ist der wichtigste Schutz gegen Verlust.
4. Als Base64 für GitHub vorbereiten:
   - Linux/macOS: `base64 -w0 pixelyou-upload.jks > upload.b64` (macOS: `base64 -i pixelyou-upload.jks -o upload.b64`)
   - Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("pixelyou-upload.jks")) | Out-File upload.b64 -NoNewline`
5. GitHub → Repo → Settings → Secrets and variables → Actions → **New repository secret**:
   `PX_KEYSTORE_B64` (Inhalt von `upload.b64`), `PX_KEYSTORE_PASS`, `PX_KEY_ALIAS` (`upload`), `PX_KEY_PASS`.
   Danach `upload.b64` löschen.

Der Workflow schreibt den Schlüssel nur für die Dauer des Laufs in ein temporäres Verzeichnis und löscht ihn am Ende (`native/release-signing.gradle` liest alles aus Umgebungsvariablen).

---

## 3. Angaben für die Play Console

### Datenschutzerklärung
`www/privacypolicy.html` (Quelle: `src/privacypolicy.html`, wird beim Bau kopiert). Play verlangt eine **öffentliche URL** – z. B. über GitHub Pages oder eine eigene Seite veröffentlichen. **Vorher ausfüllen:** Name/Anschrift und Kontakt-E-Mail (Platzhalter in Abschnitt 1).
In der App erscheint sie, wenn Health Connect „Begründung anzeigen“ bzw. „Berechtigungsnutzung“ aufruft (`MainActivity.showPolicyIfAsked`).

### Datensicherheit („Data safety“) – Vorschlag
| Frage | Antwort |
|---|---|
| Werden Nutzerdaten erhoben oder geteilt? | **Erhoben: Ja** (nur auf dem Gerät verarbeitet, siehe unten) · **Geteilt: Nein** |
| Daten auf dem Gerät, die nie das Gerät verlassen | Google zählt rein lokale Verarbeitung nicht als „Erhebung“. Einzige Übertragung: Ortsname bzw. Koordinaten an Open-Meteo fürs Wetter → **Standort: ungefährer Standort – erhoben, nicht geteilt, optional, Zweck: App-Funktionalität**, verarbeitet nur kurzzeitig (nicht gespeichert beim Dienst durch uns) |
| Gesundheit und Fitness | **Fitness-Infos (Schritte)**: über Health Connect gelesen, **nur auf dem Gerät**, nicht übertragen → nicht „erhoben“ im Sinne von Play; trotzdem in der Health-Connect-Deklaration angeben |
| Fotos | nur lokal → nicht erhoben |
| Verschlüsselung bei der Übertragung | Ja (HTTPS zu Open-Meteo) |
| Kann der Nutzer die Löschung beantragen? | Ja – alles liegt auf dem Gerät: „Alles zurücksetzen“ bzw. Deinstallation; Backups im Ordner Dokumente/PixelYou selbst löschen |
| Werbung / Analyse / Tracking | Nein |

### Health Connect
Berechtigungs-Deklaration in der Play Console: nur **READ_STEPS**, Zweck „Schrittziel und Statistik in einer Gewohnheits-App“, Daten bleiben lokal, keine Weitergabe, keine Werbung. Datenschutzerklärung-URL angeben.

### Berechtigungen (Stand v3.255, `native/patch_manifest.py` + Workflow)
`INTERNET` · `CAMERA` (Kamera optional) · `ACCESS_COARSE_LOCATION` + `ACCESS_FINE_LOCATION` (nur Vordergrund; die App fragt nur „ungefähr“ ab) · `POST_NOTIFICATIONS` · `VIBRATE` · `USE_BIOMETRIC` · `health.READ_STEPS` · `WRITE_EXTERNAL_STORAGE` (nur bis Android 10) · `READ_EXTERNAL_STORAGE` (nur bis Android 12). **Kein** Hintergrund-Standort, **kein** `SCHEDULE_EXACT_ALARM`.
`allowBackup="false"`: keine Google-Cloud-Sicherung der App-Daten (Tagebuch & Co. würden sonst am Backup-Passwort vorbei in die Cloud gehen).
`requestLegacyExternalStorage` wirkt nur unter Android 10 und wird ab Ziel-SDK 30 ignoriert – unkritisch.

**Entscheidung „Backup überlebt Deinstallation“: bleibt.** Die Dateien in Dokumente/PixelYou sind der einzige Weg, Daten bei Handywechsel oder versehentlichem Löschen zu retten. Seit v3.255 können sie verschlüsselt werden, und die App empfiehlt das deutlich. Wiederherstellen nach Neuinstallation geht über die Dateiauswahl (Storage Access Framework) – dafür braucht es ab Android 11 keine Speicher-Berechtigung.

### Inhaltseinstufung / Zielgruppe
Fragebogen ehrlich ausfüllen: Die App enthält comichafte Gewalt in der Arena (Gegner besiegen), Namen wie „Weed-Nebelgeist“ (Sucht-Monster) und einen Finanzbereich → Zielgruppe **ab 13** (nicht „für Kinder“).

---

## 4. Release-Prüfliste

1. `APP_VERSION` erhöht, Changelog, „Was ist neu“ (`42-render-shell.js`) aktuell.
2. Zweig pushen → Debug-Workflow auf dem Zweig starten (`gh workflow run build-apk.yml --ref ZWEIG`) → **alle Tests grün**.
3. Release-Workflow starten → `*_release.apk` auf echten Geräten installieren (Matrix unten), Datenmigration mit einem echten Alt-Backup prüfen.
4. AAB in der Play Console zuerst in **Interner Test**, dann **Geschlossener Test** (Pflicht für neue private Entwicklerkonten: 12 Tester, 14 Tage), dann Produktion mit **gestaffeltem Rollout** (z. B. 10 % → 50 % → 100 %).
5. Datenschutz-URL, Data-Safety-Formular, Health-Connect-Deklaration, Inhaltseinstufung, Screenshots, Kurz-/Langbeschreibung.

### Geräte-Test-Matrix (Mindestumfang)
| Gerät / Android | Prüfen |
|---|---|
| Xiaomi 17T Pro (HyperOS, Android 16) | Alles; Widget; Benachrichtigungen; Health Connect; Akkuverbrauch über einen Tag |
| Ein Pixel-/AOSP-Gerät oder Emulator Android 16 | Randlos-Darstellung, Zurück-Geste (Predictive Back), FLAG_SECURE im App-Umschalter |
| Android 10 oder 11 (Emulator) | Backup in Dokumente/PixelYou, Wiederherstellen per Dateiauswahl |
| Kleines Display (≈ 5,5″) + große Systemschrift | nichts abgeschnitten, Knöpfe erreichbar |
| Tablet / Querformat | Layout bleibt bedienbar |

Pro Gerät: Neuinstallation (Einführung, Berechtigungen ablehnen → App bleibt nutzbar), Altstand aus Backup (Klartext und verschlüsselt), App im Hintergrund beenden während des Speicherns, Flugmodus (Wetter), Uhr eine Stunde vor/zurück.

### Rückweg (Rollback)
- Play erlaubt kein Zurückstufen des versionCode. Bei einem Fehler: **Rollout anhalten** (Play Console → Release → „Roll-out anhalten“), Fehler beheben, neue Version mit höherem versionCode hochladen (`build`-Eingabe des Workflows erhöhen, wenn die App-Version gleich bleiben soll).
- Spielstände sind abwärtskompatibel geschützt: Ein Backup aus einer neueren Schema-Version wird von einer älteren App abgelehnt (statt halb gelesen). Deshalb vor jedem Update ein Backup – die App macht wöchentlich eins automatisch.
