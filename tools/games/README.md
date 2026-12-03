# PXY-Spiele (Quellen)

Hier liegen die Spiele für die PXY-Konsole der App – je Spiel ein Ordner. Ausführlich: `docs/21-pxy-konsole.md` §6.

```
tools/games/
  build.mjs            baut alles nach src/games/ (fertige Dateien werden eingecheckt)
  libs/three.js        gemeinsame Bibliothek → src/games/lib/three.js (window.PXY_LIB.three)
  THIRD-PARTY.md       Lizenzen (wird nach src/games/ kopiert)
  <id>/game.json       Steckbrief: id, name, libs, entry
  <id>/src/            Quellcode (TypeScript), Einstieg ruft pxyRegisterGame(id, def) auf
  <id>/assets/         Modelle/Bilder – kopiert scripts/build.js direkt nach www/games/<id>/assets/
```

## Bauen

```
cd tools/games
npm install
npm run build              # alle Spiele + Bibliotheken (minifiziert)
node build.mjs --dev       # lesbar, für die Fehlersuche
node build.mjs pixel-racing
```

Danach wie immer im Hauptordner `node scripts/build.js`.

## Neues Spiel

1. Ordner `tools/games/<id>/` mit `game.json` und `src/pxy-main.ts` anlegen (Vorlage: `pixel-racing`).
2. Bauen (`node build.mjs <id>`).
3. Eintrag in `PXY_GAME_LIST` (`src/js/67-pxy-spiele.js`).
4. `node --test tests/pxy-spiele.test.js` prüft, dass Liste, Quelle und Bau zusammenpassen.

Regeln: Spiele bündeln `three` nicht selbst (der Import zeigt auf die gemeinsame Bibliothek). Speicher nur über `api.store` (max. 20 KB), Münzen nur über `api.reward` (Tageslimit der Minispiele). CSS-Klassen im Spiel mit eigenem Präfix (Pixel Racing: `pr-`), damit nichts mit der App kollidiert.
