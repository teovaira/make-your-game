# make-your-game

Single-player Bomberman built with vanilla HTML/CSS/JS — no frameworks, no canvas, custom rAF game loop. See PRD.md for requirements.

## Implementation Status

### Completed

- [x] Project scaffold: folder structure, empty module stubs per ownership split
- [x] Shared constants (`src/constants.js`)
- [x] Game state and random board generation (`src/state.js`)
- [x] Game loop: delta-time frames, pause, resume, restart (`src/loop.js`)
- [x] Keyboard input: held-key state by physical key, blur clearing, page-scroll prevention (`src/input/keyboard.js`)
- [x] Bombs: placement limits, countdown fuses, "+" blast cells stopped by walls and soft blocks, chain reactions (`src/logic/bombs.js`); flames do not yet destroy soft blocks — that is the collision step

### In Progress

- [ ] Phase 1 — Architecture & Setup: the playfield DOM (`createPlayfieldDOM`)

### Remaining

- [ ] Phase 2 — Core Rendering & Mechanics
- [ ] Phase 3 — UI Layer
- [ ] Phase 4 — Performance Verification
- [ ] Phase 5 — Polish & Submission
