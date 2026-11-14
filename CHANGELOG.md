# Changelog

All notable changes to **make-your-game** are documented in this file.

This project follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format and uses [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

Changes are grouped by their impact rather than listed individually by commit.

## [Unreleased]

### Added

#### Game Architecture and State

- Built a modular, single-player Bomberman-style browser game using vanilla JavaScript, HTML, and CSS.
- Defined shared gameplay constants and configuration.
- Implemented independent game state initialization for new games.
- Added procedural generation of a 13-column by 11-row board with indestructible border walls, interior pillars, and randomly placed destructible blocks.
- Added a protected player spawn area and randomized enemy placement with guaranteed walkable spawn positions.
- Concealed the stage exit and collectible power-ups beneath destructible blocks.
- Introduced injectable random-number generators for deterministic game state and enemy behavior testing.

#### Game Loop and Input

- Implemented a custom `requestAnimationFrame` game loop with delta-time-based gameplay updates.
- Added a maximum frame delta to prevent large simulation jumps after browser interruptions.
- Implemented pause, resume, and restart functionality without duplicate animation-frame chains or time jumps.
- Added four-directional keyboard movement using WASD and arrow keys.
- Added Space for bomb placement and Escape for pausing.
- Implemented physical-key bindings with `KeyboardEvent.code`, supporting different keyboard layouts.
- Added held-key tracking with priority given to the most recently pressed movement direction.
- Implemented one-shot bomb and pause actions that ignore repeated keydown events.
- Added input-state cleanup when the browser window loses focus.
- Prevented game keyboard input from interfering with native dialog interactions.

#### Gameplay Mechanics

- Implemented delta-time-based player movement with wall, destructible-block, and grid-boundary collision handling.
- Added sprite-aware collision checks, synchronized tile coordinates, and automatic corner alignment.
- Implemented bomb placement with concurrent bomb limits and timed fuses.
- Added cross-shaped explosions with configurable blast radius, wall obstruction, and bomb chain reactions.
- Implemented explosion effects on players, enemies, and destructible blocks.
- Added enemy-contact collision detection using centered entity hitboxes.
- Implemented walker and chaser enemy AI with tile-based movement, direction selection, and avoidance of bomb-occupied tiles.
- Added collectible `bombUp`, `fireUp`, and `speedUp` power-ups that increase bomb capacity, blast radius, and movement speed.
- Added a maximum player movement speed to preserve movement and wall-collision constraints.
- Implemented player respawning with temporary protection against explosions and enemy contact, while preserving collected upgrades and active bombs.
- Added enemy-based scoring, remaining lives, and a countdown stage timer that cannot drop below zero.
- Implemented victory and defeat conditions, including loss taking precedence when both conditions occur during the same frame.

#### Rendering and User Interface

- Created a DOM-based playfield using CSS Grid.
- Added player, enemy, bomb, explosion, and power-up sprites.
- Added original game visuals, including character sprites, bombs, explosions, an exit portal, and a favicon.
- Implemented entity positioning with CSS transforms and responsive CSS tile sizing.
- Added sprite caching and reuse through Maps to avoid unnecessary DOM queries and duplicate elements.
- Implemented creation and cleanup of dynamically added or removed bombs, explosions, and enemies.
- Added conditional grid rendering to avoid unnecessary DOM updates when explosions are inactive.
- Added a scoreboard displaying remaining time, score, and lives, with updates that preserve unchanged values and elements.
- Implemented pause and restart controls using native HTML dialogs.
- Added win and game-over result screens with final-score display and keyboard focus management.
- Added result dialog lifecycle handling for Escape, game-over state, and restart.
- Implemented responsive layouts that accommodate different screen sizes and shorter viewports.
- Added reduced-motion styling for non-essential animations.
- Integrated the game loop, keyboard input, gameplay mechanics, rendering, and UI screens through `src/main.js`.

#### Testing and Development Tooling

- Added automated unit and integration tests using Vitest and jsdom.
- Configured fake timers for deterministic animation-frame and game-loop testing.
- Added deterministic tests for procedural board generation and randomized enemy behavior.
- Added tests for player movement, wall collisions, bombs, explosions, chain reactions, power-ups, respawning, and game state transitions.
- Added tests for keyboard handling, frame timing, pause, resume, restart, and repeated input behavior.
- Added DOM tests for grid rendering, sprite lifecycle, scoreboard updates, and dialogs.
- Added main application integration tests.
- Configured ESLint and Prettier for code quality and consistent formatting.
- Added npm scripts for running tests, linting, and formatting.
- Added project documentation covering setup, architecture, contribution guidelines, and gameplay.

### Security

- Updated development dependencies to address known security vulnerabilities (`f942289`).
