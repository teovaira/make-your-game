# Changelog

All notable changes to **make-your-game** are documented in this file.

The project follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format and uses [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

Changes are grouped by their impact rather than listed individually by commit.

## [Unreleased]

### Added

#### Game Architecture and State

- Implemented a modular, single-player Bomberman-style game using vanilla JavaScript, HTML, and CSS.
- Added shared gameplay constants and configuration.
- Implemented game state initialization with independent state objects for new games.
- Added procedural generation of a 13-column by 11-row board.
- Added indestructible border walls, interior pillars, and randomly placed destructible blocks.
- Implemented a protected player spawn area.
- Added randomized enemy placement with guaranteed walkable spawn positions.
- Added a concealed exit and power-ups hidden beneath destructible blocks.
- Introduced injectable random-number generators for deterministic gameplay testing.

#### Game Loop and Input

- Implemented a custom `requestAnimationFrame` game loop.
- Added delta-time-based updates for movement and gameplay timers.
- Added a maximum frame delta to limit simulation jumps after interrupted frames.
- Implemented pause, resume, and restart functionality.
- Added keyboard input handling for arrow keys and WASD movement.
- Added Space for bomb placement and Escape for pausing.
- Implemented physical-key bindings using `KeyboardEvent.code`.
- Added held-key tracking and most-recent-direction selection.
- Added one-shot input handling for bomb placement and pause actions.
- Added keyboard-state cleanup when the browser window loses focus.
- Added input handling that ignores game key presses originating inside open dialogs.

#### Gameplay Mechanics

- Implemented four-directional player movement with collision detection against blocked tiles.
- Added tile-coordinate synchronization and automatic alignment for corner turning.
- Implemented bomb placement with concurrent bomb limits and timed fuses.
- Added cross-shaped explosions with configurable blast radius.
- Implemented explosion propagation blocked by indestructible and destructible walls.
- Added bomb chain reactions.
- Implemented explosion collision handling for players, enemies, and destructible blocks.
- Added enemy-contact collision detection using centered entity hitboxes.
- Added walker and chaser enemy AI with tile-based movement.
- Added enemy avoidance of bomb-occupied tiles.
- Implemented power-up collection and effects for bomb capacity, blast radius, and movement speed.
- Added a maximum player speed to preserve movement and collision constraints.
- Implemented player respawning with temporary protection against explosions and enemy contact.
- Preserved collected player upgrades and active bombs across respawns.
- Added enemy-based scoring, remaining lives, and stage timer tracking.
- Implemented win and loss conditions, with loss taking precedence when both occur in the same frame.

#### Rendering and User Interface

- Created a DOM-based playfield using CSS Grid.
- Added player, enemy, bomb, explosion, and power-up sprites.
- Implemented entity positioning using CSS transforms.
- Added visual styling and game assets, including character sprites, explosions, bombs, an exit portal, and a favicon.
- Added a scoreboard displaying time, score, and remaining lives.
- Implemented a pause dialog with Continue and Restart controls.
- Added win and game-over result dialogs displaying the final score.
- Added keyboard focus handling for the result screen's Restart button.
- Implemented responsive tile sizing for different viewport widths.
- Added reduced-motion styling for non-essential animations.
- Integrated the game loop, keyboard controls, gameplay mechanics, rendering, and interface screens through `src/main.js`.

#### Testing and Development Tooling

- Added automated unit and integration tests using Vitest.
- Configured jsdom for DOM-related tests.
- Added fake-timer configuration for animation-frame testing.
- Added deterministic tests for procedural board generation and randomized enemy behavior.
- Added tests for gameplay mechanics, collision boundaries, power-ups, respawning, and game state.
- Added tests for keyboard handling, game loop timing, and pause/resume/restart behavior.
- Added tests for DOM rendering, sprite lifecycle, scoreboard updates, and dialogs.
- Added main application integration tests.
- Configured ESLint and Prettier.
- Added npm scripts for testing, linting, and formatting.

### Changed

- Improved player movement with automatic corner alignment and collision handling based on sprite dimensions.
- Updated player and enemy positions to remain synchronized with their logical grid coordinates.
- Improved entity rendering by caching sprite elements in Maps and reusing existing DOM nodes.
- Updated rendering positions to account for the current CSS tile size.
- Improved scoreboard updates to avoid rewriting unchanged values.
- Updated game rendering to avoid unnecessary grid updates when explosions are inactive.
- Improved game layout and responsive styling across different screen sizes.
- Refined keyboard handling to use physical key positions rather than typed characters.
- Improved game loop validation and lifecycle management.
- Refined game state generation to enforce exit placement and enemy spawn guarantees.
- Improved test organization, fixtures, and coverage of boundary conditions.
- Updated development dependency configuration and tooling.

### Fixed

#### Gameplay and Movement

- Prevented player movement through walls, destructible blocks, and out-of-bounds positions.
- Corrected collision handling when different sprite edges encounter blocked tiles.
- Fixed player and enemy grid-coordinate synchronization during movement.
- Improved corner turning and alignment near tile boundaries.
- Prevented enemies from selecting bomb-occupied tiles as movement destinations.
- Corrected enemy direction selection and reversal behavior.
- Prevented the player from losing repeated lives while protected after respawning.
- Prevented remaining lives and protection timers from dropping below zero.
- Prevented the stage countdown timer from becoming negative.
- Corrected simultaneous win/loss handling so a loss takes precedence.

#### Game Loop and Input

- Prevented duplicate active animation-frame chains.
- Fixed pause and restart behavior when a frame is already scheduled.
- Prevented elapsed pause time from causing a simulation jump after resuming.
- Corrected frame timing after long interruptions and update callback errors.
- Added validation for invalid game loop callback configurations.
- Prevented held keys from becoming stuck after focus loss.
- Corrected handling of multiple physical keys bound to the same movement action.
- Prevented operating-system key repeats from triggering additional one-shot actions.
- Preserved native Escape behavior for dialog interaction.

#### Rendering and Interface

- Prevented duplicate entity sprites from being created.
- Fixed cleanup of removed bombs, expired explosions, and defeated enemies.
- Corrected rendering of bombs and explosion cells added after initialization.
- Fixed stale grid modifier classes after tile changes.
- Corrected entity positioning when responsive CSS tile sizes change.
- Fixed scoreboard updates involving unchanged values and remaining lives.
- Prevented the result dialog from closing through Escape while the game is over.
- Restored the result dialog when it closes while the game is still over.
- Prevented the result dialog from reopening after a restart.
- Corrected the result screen's win/loss styling and final-score display.
- Improved game layout accessibility in shorter viewports.

### Documentation

- Updated the README to describe the implemented game, controls, architecture, setup, testing, and development tools.
- Updated the MIT License copyright notice to include the project's copyright holders.
- Added contribution guidelines covering development workflow, coding standards, testing, and Pull Request reviews.
- Updated code comments to clarify behavior, constraints, and implementation decisions.
- Corrected outdated and misleading comments in gameplay modules and automated tests.
- Maintained the Product Requirements Document to clarify gameplay and technical requirements.

### Security

- Updated development dependencies during project development.
- Introduced dependency auditing as part of the documented contributor workflow.

Security audit findings should be evaluated separately. Dependency updates are not presented as proof that all known vulnerabilities have been resolved.

---

## Release History

No official versioned release has been recorded in this changelog.

Once a release is published, its notable changes should be moved from `[Unreleased]` into a versioned section using the actual release version and date.

Unreleased changes should continue to be documented under `[Unreleased]` until their corresponding release.
