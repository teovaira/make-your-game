# make-your-game

Single-player Bomberman built with vanilla HTML/CSS/JS — no frameworks, no canvas, custom rAF game loop. See PRD.md for requirements.

## Implementation Status

### Completed

- [x] Project scaffold: folder structure, empty module stubs per ownership split
- [x] Shared constants (`src/constants.js`)
- [x] Game state and random board generation (`src/state.js`)
- [x] Game loop: delta-time frames, pause, resume, restart (`src/loop.js`)
- [x] Keyboard input: held-key state by physical key, most-recent-direction tracking, once-per-press bomb and pause reads, blur clearing, page-scroll prevention (`src/input/keyboard.js`); not yet wired into `main.js`, which is still a stub
- [x] Bombs: placement limits, countdown fuses, "+" blast cells stopped by walls and soft blocks, chain reactions (`src/logic/bombs.js`)
- [x] Collision: strict AABB overlap, blast kills and soft-block destruction with power-up and exit reveal, enemy contact (`src/logic/collision.js`)
- [x] Power-ups: concealed under soft blocks, collected by tile, bomb/fire/speed effects applied with a speed ceiling (`src/logic/powerups.js`)
- [x] Enemies: tile-aligned walker and chaser AI that avoids bomb tiles, with an injectable RNG (`src/logic/enemies.js`); not yet wired into `main.js`, which waits on `movement.js`
- [x] Respawn: back to the spawn tile with 2 seconds of protection from flames and enemies; bomb count, blast radius and speed carry over (`src/logic/respawn.js`); not yet wired into `main.js`, which waits on `score.js`
- [x] Frame step: one frame of game logic in a fixed order — spawn protection, bombs, bomb placement, player movement and power-up pickup, enemies, blast and contact collisions, life loss and respawn, stage timer, then game over or win, with a loss taking precedence; does nothing unless the game is running (`src/logic/game.js`); not yet wired into `main.js`, which waits on `movement.js` and `score.js`

### In Progress

- [ ] Phase 1 — Architecture & Setup: the playfield DOM (`createPlayfieldDOM`)

### Remaining

- [ ] Phase 2 — Core Rendering & Mechanics
- [ ] Phase 3 — UI Layer
- [ ] Phase 4 — Performance Verification
- [ ] Phase 5 — Polish & Submission
