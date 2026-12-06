# Arena-Rundenkampf (Update 5)

Dateien: `src/js/45-arena-moves.js` (Daten) · `src/js/45-arena-rundenkampf.js` (Logik/Menü) · Einhängepunkte in `45-arena-kampf.js` (`rkStart`, `rkStep`, `rkDraw`, `rkFx`) · Menü-CSS am Ende von `58-arena-kampf.css`.

## Ablauf
Arena-Bild antippen → Gegner wählen → KAMPF! → Menü **ANGRIFF / FÄHIGKEIT / ITEM**. Pro Runde: deine Aktion → Gegner-Aktion → Status-Tick (Gift, Regeneration, Dauer −1, Abklingzeiten −1).
Dein Pixelmonster fällt nie unter 1 HP. Bei 1 HP eilen 3 Freunde aus `S.friends` herbei (fehlende zufällig) und besiegen den Gegner per Kamehameha.

## Was der Kampf verändert / nicht verändert
- Eigene Kampf-HP (nicht `f.hp`, nicht `f.defeated`, nicht Clean-Tage). Gewohnheits-Fortschritt bleibt unberührt.
- Items: Verbrauchsgüter −1 in `S.inv`; gratis Essen (`free`) und Spielzeug (`S.owned`) werden nie verbraucht (Spielzeug 1× pro Kampf, `p.toyCd` bleibt unberührt).
- Belohnung: 1× pro Tag und Gegner Münzen (Feld `f.rkWinDay` am Gegner, kein Schema-Sprung).

## Werte (aus vorhandenen Eigenschaften, `traitLv`)
Max-HP = 70 + Stufe·14 + VIT·8 + AUS·4 · Angriff = 6 + Stufe·1,5 + STR·1,2 + FAN·0,8 · Verteidigung = 4 + Stufe·1,2 + VIT·1,2 + ORD·0,8 · Heilbonus = EMP·4 % · Statuschance + INT·2 % · Volltreffer 6 % + WEI·1 %.
Gegner: Sucht-Gegner 200 HP (+25 je Stufe `tier`), Gewohnheits-Bosse `maxHp` (60–600).

## Erweitern
- Neue Fähigkeit: Eintrag in `RK_MOVES[line]` (`rkM`-Format in `45-arena-moves.js`).
- Neue Rasse: `LINES`-Schlüssel + Eintrag in der Tabelle `RK_MOVES` (Grundangriff „Pixel-Rempler“ haben alle).
- Neuer Gegner: `RK_BOSS[look]` mit 4 Fähigkeiten (sonst `_default`).
- Neuer Status: `RK_STATUS[id]` (`dot`, `heal`, `out`, `inn`, `fail`, `self`, `skip`, `dodge`).
- Neues Item mit Kampfwirkung: Spezial-Items in `RK_SPECIAL_FX`, Spielzeug in `RK_TOY_FX`/`RK_TOY_RACE`; Essen wird automatisch aus `eff` abgeleitet (`rkFoodFx`).

## Sammelauftrag (v3.354–v3.358)
- **Attacken lernen im Dojo (v3.355):** Attacken haben Stufen 0–3 (`S.pet.atk`), geübt wird mit einem Merkspiel; Versuche je Tag in `S.pet.atkDay`.
- **Kampf-Set (v3.356):** 4 Set-Plätze (`S.pet.rkSet`) wie bei den Boss-Sets, dazu immer der Rempler. Kategorien frei wählbar.
- **Trainingspuppe (v3.358, Andi):** immer wählbar (`foe.dummy`). Greift nicht an, kann nicht verlieren (wird bei 20 % neu gestopft), gibt keine Belohnung, jederzeit verlassen.
