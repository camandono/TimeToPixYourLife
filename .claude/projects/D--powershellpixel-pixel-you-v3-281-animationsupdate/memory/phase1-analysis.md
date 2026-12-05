---
name: phase1-analysis
description: Complete project analysis of Pixel You habit tracker - architecture, systems, and current state
metadata:
  type: project
---

## Phase 1 Complete: Project Analysis Summary

### Architecture Overview
- **Build System**: Single-file Vanilla JS (no framework, no bundler) - `scripts/build.js` concatenates 138 src/js modules in filename order (00-99) into `www/index.html`
- **State Management**: Global `S` object with localStorage (core) + IndexedDB (events/photos) persistence, migration system with `SCHEMA_V` for save compatibility
- **Hook System**: `hooks.before/after` for boot sequence extensibility
- **Error Logging**: Ring buffer (60 entries) in localStorage via `logErr()`
- **Testing**: 50+ test files using `node --test` with jsdom, characterization tests for core logic

### Core Gameplay Systems

**1. Habit/Quest System** (`src/js/41-game-logic.js`, `77-repeat-skip.js`)
- 3 quest types: `check` (daily), `count` (counter), `once` (one-time)
- 7 ranks (E→S) with XP/multiplier scaling
- Streak system: +2% XP per day, max +20% at 10 days
- Categories map to traits (fit=STR, health=VIT, food=AUS, mind=WEI, crea=FAN, learn=INT, social=EMP, home=ORD)
- Mini-quests for low energy days (+5 XP each, max 40 coins/day cap v3.256)

**2. Pixelmon Lifecycle** (`33-simulation-xp.js`, `20-pixel-engine-monster.js`, `23-creatures.js`)
- 10 stages, 6 lines (glut, welle, spross, funke, schatten, kristall) + 2 more (fuchs, robo)
- Needs simulation: hunger, fun, hygiene, energy, health, discipline (10-min steps, up to 30 days catch-up)
- Urlaubsschutz: 7 days away = weakened (health 5) not dead (v3.255)
- Evolution/devolution with memoized shiny/glanz per stage
- XP from quests (main), minigames (capped 40 coins/day), care actions

**3. Arena Combat** (`45-arena-rundenkampf.js`, `45-arena-moves.js`, `45-arena-kampf.js`)
- Turn-based with menu: ATTACK / ABILITY / ITEM
- 320x256 fixed resolution, CSS transform scaling
- Moves: damage, heal, support with cooldowns, status effects (poison, burn, confuse, daze, slow, dodge, buff/debuff)
- Boss phases at 66%/33% HP with move pool expansion
- Finale at 1 HP: 3 friends arrive → Kamehameha instant win
- Items from real inventory (consumables decrement, toys 1×/battle, free food unlimited)

**4. PXY Handheld Console** (`67-pxy-spiele.js`, `src/games/pixel-racing/`, `src/games/pixel-hopper/`)
- Two Three.js games loaded dynamically from `www/games/`
- Pixel Racing: Fantasy forest kart racer, 6 pixelmon drivers, 98K+ tokens
- Pixel Hopper: Endless runner, 3 lanes, pixel renderer (240x136/480x272)
- Dynamic loading, covers generated from game canvases

**5. Destruction Physics** (`65-welt-zerstoerung*.js` - 9 modules)
- "Chaos mode" when app idle during magical door walk
- 19 actions: messer, schraube, bombe, energie, feuer, wasser, farbe, ranke, blitz, magie, kritzel, laser, bomber, wirbel, plasma, freeze, blackhole, wut, splitter + 5 light actions
- Material reactions (CZ_MAT): plastic, card, glass, metal with shatterK, crack, spark, fray, fireHp
- Performance budget: 12ms/frame, partMax 300, fireMax 8
- Rewind animation on return, or pixel-wipe fallback for large destruction

**6. Pixelmon Behavior** (`99-pixel-life.js`, `99-pixel-lifefx.js`, `99-dev-pixel-reactions.js`, `99-dev-pixel-scenes.js`)
- 3 priority lanes: System (3) > User Action (2) > Event/Context (1) > Idle (0)
- Reactions mapped from legacy anim types to PFX catalog (PFX_DEFS)
- Tilt physics: 'yield' (tilt breaks), 'hold' (holds then breaks), 'lock' (ignores tilt)
- Daily scenes (Alltagsszenen): sleep, breakfast, shower, fitness, etc. with hold tilt
- Restless mode: faster ticks, more reactions, quicker render (70ms vs 120ms)

**7. Minigames** (embedded in `43-view-pet.js` gamesModal)
- Pixel-Regen (catch), Stick Bridge, Pixel-Snake, Pixel-Schnitt, Pixel-Hopsper (doodle)
- Münzwurf, Würfeln
- Toys from inventory with cooldowns

### Technical Stack
- **Vanilla JS**: ES2022, single global scope, no modules
- **CSS**: Custom properties, 67 CSS files in load order
- **Three.js**: r158+ for PXY games (embedded in game bundles)
- **Capacitor**: Android build, GitHub Actions for APK/AAB
- **IndexedDB**: Events, photos, backups (async preload at boot)
- **Web Audio API**: Sound engine with gain scheduling

### Documentation
- `docs/01-regeln.md`: Binding work rules (tests mandatory, work only in src/, single global script, error handling, save hygiene)
- `docs/02-architektur.md`: Architecture overview (file prefixes, state structure, boot loop, render, landscape)
- `docs/99-todo.md`: Known issues (simulate 3000-step limit, non-deterministic RNG, untested core functions, patch files, checkAch performance, saveNow sync)
- `docs/08-changelog.md`: Version history v3.291→v3.313

### Known Issues (from docs/99-todo.md)
1. `simulate()` had 3000-step limit (fixed in v3.255 but tests verify)
2. Non-deterministic RNG - tests set `SIM_RNG`
3. Untested core functions: `checkAch()`, `saveNow()` sync
4. Patch files (70-patches-v2.60-v2.83.js) - duplicate definitions
5. `checkAch()` performance
6. `saveNow()` synchronous localStorage write

### Test Coverage
50+ test files covering: habits, arena, simulation, foes, items, migration, backup, pixel-life, destruction, PXY, walk, notification, sound, landscape, custom cats, diary, shop, stickers, upgrades, rules, core-simulation, afterchange, mini, minispiele, geo, haertung, etc.

**Next: Phase 2 - Independent Improvement Ideas**