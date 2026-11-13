# make-your-game

A single-player Bomberman-style browser game built with **vanilla JavaScript, HTML, and CSS**.

The project implements its own game loop, keyboard input handling, collision detection, and DOM-based rendering without a frontend framework, game engine, or HTML Canvas.

The main technical focus is responsive gameplay and performance-conscious rendering using native browser APIs.

For the complete project requirements, see [PRD.md](PRD.md).

For development and contribution guidelines, see [CONTRIBUTING.md](CONTRIBUTING.md).

For a history of notable project changes, see [CHANGELOG.md](CHANGELOG.md).

## Features

- **Procedurally generated board:** A 13-column × 11-row grid containing indestructible walls, destructible blocks, enemies, and a hidden exit.
- **Player movement:** Four-directional movement controlled through the keyboard.
- **Bombs and explosions:** Timed bombs, cross-shaped explosions, destructible blocks, and chain reactions.
- **Enemy AI:** Walker and chaser enemies with different movement behaviors.
- **Power-ups:** Upgrades for bomb capacity, blast radius, and movement speed.
- **Lives and respawning:** Three starting lives and temporary protection after respawning.
- **Scoreboard:** Displays the remaining time, current score, and remaining lives.
- **Pause and restart:** Pause, resume, or restart the game through the pause menu.
- **Win and loss conditions:** Defeat all enemies and reach the exit before running out of time or lives.

## Controls

| Key        | Action         |
| ---------- | -------------- |
| `W` or `↑` | Move up        |
| `A` or `←` | Move left      |
| `S` or `↓` | Move down      |
| `D` or `→` | Move right     |
| `Space`    | Place a bomb   |
| `Escape`   | Pause the game |

The pause menu provides **Continue** and **Restart** options.

The game is designed for keyboard input. Touch controls are not implemented.

## How to Play

1. Move around the board while avoiding enemies and explosions.
2. Place bombs to destroy obstacles and defeat enemies.
3. Collect power-ups revealed by destroyed blocks.
4. Find the exit hidden beneath a destructible block.
5. Defeat all enemies and reach the exit before the timer expires.

The player begins with:

| Setting            | Initial value        |
| ------------------ | -------------------- |
| Lives              | 3                    |
| Concurrent bombs   | 1                    |
| Blast radius       | 1 tile               |
| Stage timer        | 3 minutes 20 seconds |
| Respawn protection | 2 seconds            |

The game ends when the player runs out of lives or the timer reaches zero. If a win and a loss occur during the same frame, the loss takes precedence.

## Getting Started

### Requirements

- A modern browser supporting JavaScript ES modules.
- Node.js and npm for running development tools and automated tests.

### Installation

Clone the repository and enter the project directory:

```bash
git clone https://platform.zone01.gr/git/tvairakt/make-your-game.git
cd make-your-game
```

Install the development dependencies:

```bash
npm ci
```

Using `npm ci` installs dependencies according to the committed `package-lock.json`, providing a reproducible development setup.

### Running the Game

The game requires no application backend or build step.

Serve the project directory using a local HTTP server. For example, if Python 3 is installed:

```bash
python3 -m http.server 8000
```

Open the following URL in your browser:

```text
http://localhost:8000
```

The browser loads `index.html`, which imports the JavaScript application from `src/main.js`.

Because the game uses JavaScript ES modules, it should be served over HTTP rather than opened directly through `file://`.

## Technology Stack

| Technology              | Purpose                                            |
| ----------------------- | -------------------------------------------------- |
| HTML5                   | Application structure and interface                |
| CSS3                    | Layout, responsive styling, and visual effects     |
| JavaScript (ES modules) | Game logic, state management, input, and rendering |
| `requestAnimationFrame` | Browser-synchronized game loop                     |
| Vitest                  | Automated testing                                  |
| jsdom                   | Simulated DOM environment for tests                |
| ESLint                  | Static code analysis                               |
| Prettier                | Code formatting                                    |

All development tools are installed as development dependencies and are not required by the running game.

## Project Structure

```text
make-your-game/
├── assets/                   # Game sprites and visual assets
├── src/
│   ├── input/
│   │   └── keyboard.js       # Keyboard input handling
│   ├── logic/
│   │   ├── bombs.js          # Bomb placement and explosions
│   │   ├── collision.js      # Collision detection and interactions
│   │   ├── enemies.js        # Enemy AI and behavior
│   │   ├── game.js           # Game logic orchestration
│   │   ├── movement.js       # Entity movement
│   │   ├── powerups.js       # Power-up collection and effects
│   │   ├── respawn.js        # Player respawning
│   │   └── score.js          # Scoring and win/loss conditions
│   ├── render/
│   │   ├── pauseMenu.js      # Pause dialog
│   │   ├── renderEntities.js # Entity sprite rendering
│   │   ├── renderGrid.js     # Grid DOM creation and updates
│   │   ├── resultScreen.js   # Win and game-over dialog
│   │   └── scoreboard.js     # Scoreboard updates
│   ├── constants.js          # Shared gameplay configuration
│   ├── loop.js               # Animation frame scheduling
│   ├── main.js               # Application initialization and integration
│   └── state.js              # Initial state and board generation
├── tests/                    # Automated tests
├── index.html                # Application entry point
├── style.css                 # Application styles
├── eslint.config.js          # ESLint configuration
├── vitest.config.js          # Vitest configuration
├── .prettierrc               # Prettier configuration
├── package.json              # Development scripts and dependencies
├── package-lock.json         # Locked dependency versions
├── AGENTS.md                 # Instructions for AI coding tools
├── PRD.md                    # Product requirements
├── CONTRIBUTING.md           # Contribution and development guidelines
├── CHANGELOG.md              # Notable project changes
├── README.md                 # Project documentation
└── LICENSE                   # MIT License
```

### Architecture

The application separates input, game state, gameplay mechanics, and rendering into dedicated modules.

**Application initialization**

`src/main.js` initializes the game, creates the playfield, connects keyboard input, starts the game loop, and coordinates rendering and interface updates.

**Game state**

`src/state.js` creates the initial game state and generates the board, including walls, destructible blocks, enemies, and concealed items.

**Game loop**

`src/loop.js` manages frame scheduling with `requestAnimationFrame`, calculates elapsed time between frames, and supports pausing, resuming, and restarting.

Frame delta time is capped to prevent excessive simulation jumps after long interruptions.

**Gameplay logic**

The `src/logic/` modules handle player movement, bomb behavior, enemy AI, collisions, power-ups, scoring, and respawning separately from DOM rendering.

**Rendering**

The `src/render/` modules create and update the game board, entity sprites, scoreboard, pause menu, and result screen.

Moving entities are positioned through CSS transforms, and existing DOM elements are reused where possible.

## Rendering and Performance

Performance-conscious rendering is a central requirement of the project.

The implementation uses:

- A single `requestAnimationFrame` game loop.
- Delta-time-based movement and timers.
- A maximum delta-time limit to handle interrupted frames.
- CSS transforms for positioning game entities.
- Reuse of existing sprite DOM elements.
- Conditional grid updates rather than unnecessary redraws every frame.
- Scoreboard updates that avoid rewriting unchanged values.
- CSS `will-change` on selected entity sprites.
- Reduced non-essential animation when `prefers-reduced-motion: reduce` is enabled.

The project's performance target is **60 FPS**, with minimal unnecessary painting and compositor-layer usage.

Performance should be verified using Chrome DevTools, particularly the Performance and Rendering panels. Automated tests alone do not establish sustained frame-rate performance.

## Testing

The project uses **Vitest** for unit and integration tests, with **jsdom** for DOM-related tests.

### Run all tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```

The test suite covers:

- State initialization and procedural board generation.
- Player movement and collision detection.
- Bomb placement, explosions, and chain reactions.
- Enemy behavior.
- Power-up effects.
- Respawning and temporary spawn protection.
- Scoring, lives, timers, and win/loss conditions.
- Keyboard input.
- Frame timing, pause, resume, and restart.
- Grid and entity rendering.
- Scoreboard and dialog behavior.
- Main application integration.

Test files are located in `tests/` and follow the `.test.js` or `.spec.js` naming conventions.

## Code Quality

The project uses ESLint and Prettier to maintain consistent JavaScript formatting and coding practices.

### Run ESLint

```bash
npm run lint
```

### Check formatting

```bash
npm run format:check
```

### Apply formatting

```bash
npm run format
```

The configured code conventions include ES modules, semicolons, single quotes, two-space indentation, strict equality, and consistent variable declarations.

The project follows separation-of-concerns principles by keeping application logic, input handling, state management, and rendering in separate modules.

For detailed coding standards, commit conventions, TDD rules, and the Pull Request process, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Implementation Status

The core game systems, DOM rendering, UI dialogs, and main application integration have been implemented and are covered by automated tests.

Performance verification, final accessibility checks, and complete playtesting remain part of the project's final validation process.

For detailed acceptance criteria and project milestones, see [PRD.md](PRD.md).

For notable changes introduced during development, see [CHANGELOG.md](CHANGELOG.md).

## License

This project is licensed under the [MIT License](LICENSE).

See the [LICENSE](LICENSE) file for the complete license terms.
