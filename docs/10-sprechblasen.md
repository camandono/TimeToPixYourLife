# Sprechblasen – was das Monster sagt

> Das Pixelmonster „spricht“ über Sprechblasen im LCD-Display. Es gibt **keine echte TTS-Sprachausgabe** (keine Sprachsynthese, keine Audio-Dateien mit gesprochenen Worten). Ein kurzer Sound (`sfx('sel')`) begleitet jede Blase.

## Übersicht

Die Logik lebt in `src/js/62-speech-daily-scenes.js`.

- `petSay(entry, force)` – zeigt eine Sprechblase mit Text + optionaler Animation
- `petSayFrom(key, force)` – wählt einen Satz aus einem Schlüsselkataster (`SAY` oder `SAY_LINE`)
- `needTalk()` – Bedürfnis-Kommentare (Hunger, Langeweile …), einmal pro Zustand
- `talkOn()` – prüft die Einstellung `S.settings.talk` (Standard: an)

## petSay(entry, force)

```js
function petSay(entry, force)
```

| Parameter | Bedeutung |
|-----------|-----------|
| `entry` | Entweder ein String oder ein Array `[text, animationTyp]` |
| `force` | `true` ignoriert den 45-Sekunden-Cooldown und zeigt den Satz trotzdem |

Ablauf:

1. Prüft Vorbedingungen: `S.pet` muss existieren, geschlüpft sein (`stage > 0`), nicht tot, nicht schlafend, Licht nicht aus, `talkOn()` muss wahr sein, `S.petPause` darf nicht aktiv sein.
2. Bei `force !== true` und weniger als 45 Sekunden seit der letzten Blase (`_say.lastAny`) → Abbruch.
3. Bei `force !== true` und eine Blase ist noch nicht abgelaufen (`_say.until > now()`) → Abbruch.
4. Speichert Text und Endzeitpunkt (`_say.until = now() + max(3500, min(7000, text.length * 85))`).
5. Falls ein Animationstyp mitgegeben wurde und keine andere Animation läuft: `anim = {type: an, t0: now(), idle: true}`.
6. Spielt `sfx('sel')` und ruft `showBubble()` auf.

`showBubble()` rendert die Blase als HTML-Element `.petbub` im LCD-Slot, zentriert über dem Monster, mit einem kleinen Zipfel nach unten. Klicken auf die Blase blendet sie sofort aus.

## SAY – allgemeine Sätze

Gespeichert in `SAY` (Schlüssel → Array von `[text, animation]`):

| Schlüssel | Wann wird es gesagt | Beispielsätze |
|-----------|---------------------|---------------|
| `hunger` | Hunger < 25 | „Mein Bauch knurrt lauter als ich … 🍙“ |
| `fun` | Langeweile < 25 | „Mir ist sooo langweilig … 🥱“ |
| `hygiene` | Hygiene < 25 oder ≥ 2 Häufchen | „Ich riech schon selbst ein bisschen 🙈“ |
| `energy` | Energie < 18 | „*gääähn* … ich bin so müde 😴“ |
| `sick` | krank | „Mir geht’s gar nicht gut … 🤒“ |
| `poop` | Häufchen da | „Ähm … da liegt was. Nicht hingucken! 💩“ |
| `quest` | Quest erledigt | „Stark gemacht! 💪“, „Noch eine Quest? Wir sind on fire! 🔥“ |
| `allDone` | alle Quests an einem Tag erledigt | „ALLE QUESTS GESCHAFFT! Party! 🎉“ |
| `back` | Rückkehr in die App | „Da bist du ja wieder! Ich hab dich vermisst 🥰“ |
| `morning` | morgens | „Guten Morgen! Heute wird ein guter Tag ☀️“ |
| `evening` | abends | „Der Tag war gut, oder? 🌙“ |
| `friday` | freitags | „Freitag! Das Wochenende ruft 🎉“ |
| `monday` | montags | „Montag … wir schaffen das zusammen 💪“ |
| `tap` | antippen des Monsters | „Hihi, das kitzelt!“, „Ich hab dich lieb ♥“ |
| `random` | zufällig zwischendurch (alle 3–6 Min) | „Wusstest du, dass ich aus ganz vielen Pixeln bestehe? 🤓“ |
| `wearing` | neues Outfit | „Wie steht mir mein Outfit? 😎“ |
| `low` | niedrige Energie / kleiner Schritt | „Wenig Energie heute? Dann machen wir es klein 🌱“ |

## SAY_LINE – art-spezifische Sätze

Gespeichert in `SAY_LINE`, je nach Monster-Art (`S.pet.line`):

| Schlüssel | Monster-Art | Beispiel |
|-----------|-------------|----------|
| `glut` | Drache | „Drachen sammeln Schätze. Ich sammle Quests! 💰“ |
| `welle` | Qualle | „Meine Tentakel sind heute extra wackelig!“ |
| `spross` | Baumwesen | „Ich glaub, auf meinem Hut wächst was 🍄“ |
| `funke` | Roboter | „Bieeep bop … Nachricht vom Mutterschiff: Mach weiter! 🛸“ |
| `schatten` | Geist | „Buuuh! … hab ich dich erschreckt? 👻“ |
| `kristall` | Kristall | „Steinhart und trotzdem kuschelig 💎“ |

## needTalk() – Bedürfnis-Kommentare

Wird regelmäßig aufgerufen (z. B. nach `simulate`/`stepSim`). Prüft die fünf Bedürfnisse:

- Jedes Bedürfnis hat einen „tief“- und einen „wieder-ok“-Zustand.
- Wird ein Bedürfnis zu niedrig, wird einmalig der passende Satz aus `SAY` gesagt und in `p.said[key]` gemerkt.
- Solange das Bedürfnis niedrig bleibt, wird nicht wiederholt.
- Erholt sich das Bedürfnis wieder (`ok` wird true), wird der Merker gelöscht → das nächste Mal kann es wieder gesagt werden.
- Bei Hygiene mit ≥ 2 Häufchen wird stattdessen der `poop`-Satz genommen.

## Quest-Schild – Sonderfall (`99-quest-sign.js`)

Das Schild (Steuerkreuz ↓ im Pixel-Reiter) setzt die Sprechblase **selbst** über `qsSay()` – direkt in `_say`, ohne `petSay`. Folgen:

- Es gilt weder die 45-Sekunden-Abkühlzeit noch `S.settings.talk`: Der Nutzer hat gefragt, also kommt die Antwort immer.
- Der Satz („Name“ (1/3) · ↓ zur Quest · ◀ ▶ blättern) steht bis zu 7 s (`QSIGN_MS`); jede Taste verlängert.
- **Aufräumen (v3.163):** `qsStop()` löscht die Blase wieder, aber nur, wenn `_say.text` noch der zuletzt vom Schild gesprochene Satz ist (`_qsText`). Andere Sprüche bleiben. `qsStop()` läuft beim Sprung zur Quest (`qsGoto`) und beim Verlassen des Pixel-Reiters (`resetTransientUI`). Ohne das blieb die Blase mit dem Blätter-Hinweis stehen, obwohl das Schild weg war.
- Neue Sprechblasen, die an eine Bedienung gekoppelt sind (Tasten, Schilder), müssen dort selbst aufräumen – `showBubble()` blendet nur nach Ablauf von `_say.until` oder beim Reiterwechsel aus.

## Auswahl, Gedächtnis und Anlässe (v3.248+, `62-sprueche.js`)

- `sayPick(key, liste)` wählt einen Satz und merkt sich die letzten (`S.sayMem[key]`, höchstens 12) – derselbe Satz kommt erst wieder, wenn der Topf weitgehend durch ist. `petSayFrom` nutzt das automatisch.
- Platzhalter: `{name}` (Profilname, nur wenn „Mit Namen ansprechen“ an ist – sonst fallen solche Sätze weg), `{pet}` (Name des Pixelmonsters). Füllen: `sayFill`.
- Gesprächigkeit `S.settings.talkLvl` (`TALK_LVL`): wenig / normal / viel – bestimmt Abstand zwischen Blasen (statt fest 45 s) und wie oft zufällig geplaudert wird.
- Zusätzliche Töpfe (`SAY_MORE`): Mittag, Mittwoch, Advent, Weihnachten, Silvester, Jahreszeiten, nur noch eine Quest, viele offen, noch keine Quest am Nachmittag, rundum zufrieden, klein/weise (Stufe), Name, selten, erste/frühe/späte Quest (`sayQuestKey`).
- v3.252/v3.253: `witz` und `gamer` (nur mit Upgrade Sprüche-Buch), `sticker` (Reaktion auf neue Sticker, `{stk}` = Name), Ort-Töpfe `bgt_<ort>` nach `BG_THEME` (Hintergrund).
- Neue Sätze: ohne Emojis, höchstens ~95 Zeichen, Animation aus der bekannten Liste (Test `tests/sprueche.test.js`).

## Wann wird nicht gesprochen

`petSay` bricht ab, wenn einer dieser Zustände zutrifft:

- kein geschlüpftes Monster (`S.pet.stage === 0`)
- Monster tot (`S.pet.dead`)
- Sprachausgabe ausgestellt (`S.settings.talk === false`)
- `S.petPause` aktiv
- Monster schläft (`S.pet.sleeping`) oder Licht aus (`S.pet.lightOff`)
- innerhalb der 45-Sekunden-Abkühlzeit (außer `force: true`)

## Hinweise für Erweiterungen

- Neue Sätze: einfach in `SAY` oder `SAY_LINE` eintragen, Schlüssel mit `petSayFrom('neuerSchlüssel')` aufrufen.
- Neue Animationstypen: die Animation muss in `PFX_DEFS` (Pixel-FX) oder als legacy `anim`-Typ existieren.
- `force: true` nur für wichtige Momente (Level-up, Quest-Belohnung, Rückkehr nach langer Pause) – nicht für Zufallssätze.
