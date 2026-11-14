# Contributing to make-your-game

Thank you for your interest in contributing to **make-your-game**, a single-player Bomberman-style browser game built with vanilla JavaScript, HTML, and CSS.

This document describes the development workflow, coding conventions, testing requirements, and review process for contributing to the project.

The goal is to keep changes understandable, maintainable, testable, and consistent with the project's architecture and performance requirements.

For an overview of the game, installation instructions, and gameplay features, see [README.md](README.md).

For the complete project requirements, see [PRD.md](PRD.md).

## 1. Development Environment

### Prerequisites

The development environment requires:

- Node.js and npm.
- Git.
- A modern Chromium-based browser for gameplay testing and performance profiling.
- A code editor, such as Visual Studio Code.

The game runs in the browser and does not require a frontend framework, game engine, application backend, or build process.

### Setting Up the Project

Clone the repository:

```bash
git clone https://platform.zone01.gr/git/tvairakt/make-your-game.git
cd make-your-game
```

Install the dependencies:

```bash
npm ci
```

Using `npm ci` ensures that dependencies are installed according to the committed `package-lock.json`.

To run the game locally, serve the project directory using a static HTTP server.

For example, with Python 3:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

The game uses JavaScript ES modules, so it should be served over HTTP rather than opened directly through `file://`.

## 2. Project Architecture

The project follows a modular architecture that separates responsibilities.

| Directory or file  | Responsibility                                                                    |
| ------------------ | --------------------------------------------------------------------------------- |
| `src/constants.js` | Shared game configuration and constants                                           |
| `src/state.js`     | Game state initialization and board generation                                    |
| `src/loop.js`      | Game loop, frame timing, pause, resume, and restart                               |
| `src/input/`       | Keyboard input handling                                                           |
| `src/logic/`       | Movement, bombs, collision detection, enemies, power-ups, respawning, and scoring |
| `src/render/`      | DOM rendering, sprites, scoreboard, and dialogs                                   |
| `src/main.js`      | Application initialization and integration                                        |
| `tests/`           | Automated unit and integration tests                                              |
| `assets/`          | Game graphics and visual assets                                                   |

When contributing:

- Keep gameplay logic separate from DOM manipulation wherever practical.
- Respect existing module responsibilities and interfaces.
- Reuse shared functions and constants instead of duplicating logic.
- Avoid introducing unnecessary dependencies or architectural complexity.
- Keep changes focused on the intended task.

Changes to shared interfaces should be reviewed for their impact on dependent modules.

## 3. Git Workflow

The repository uses `main`, `develop`, and working branches.

### Branch Responsibilities

- **`main`** is reserved for the final, stable project submission.
- **`develop`** is the integration branch for reviewed changes.
- **Working branches** contain new features, bug fixes, tests, documentation, or other focused development work.

Direct commits and pushes to `develop` and `main` are not permitted as part of the team's development workflow.

Every change must reach `develop` through a Pull Request.

Every Pull Request requires review and approval from a teammate other than its author.

Contributors must not merge their own Pull Requests, even when the repository interface technically allows it.

### Branch Naming

Use descriptive branch names that identify the type and purpose of the work.

Recommended prefixes include:

| Prefix      | Purpose                                                   | Example                      |
| ----------- | --------------------------------------------------------- | ---------------------------- |
| `feat/`     | New functionality                                         | `feat/player-movement`       |
| `fix/`      | Bug fixes                                                 | `fix/collision-handling`     |
| `test/`     | Automated tests                                           | `test/bomb-chain-reactions`  |
| `docs/`     | Documentation                                             | `docs/project-documentation` |
| `refactor/` | Internal improvements without intended behavioral changes | `refactor/rendering-logic`   |
| `chore/`    | Maintenance and tooling                                   | `chore/eslint-config`        |

Prefer one branch per independent task or feature.

A single branch may contain multiple closely related changes when the scope remains clear and the team agrees.

Branch names should be concise, descriptive, and written in lowercase with hyphens.

### Creating a Working Branch

Start from an updated local `develop` branch:

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feat/short-description
```

Replace `feat/short-description` with an appropriate branch name.

### Keeping a Branch Updated

When new changes are merged into `develop`, update your working branch to incorporate them.

```bash
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch your-branch-name
git merge develop
```

Replace `your-branch-name` with the actual working branch.

If merge conflicts occur, resolve them carefully, review the affected files, and rerun the relevant checks before continuing.

Avoid rewriting shared branch history without coordinating with the team.

### Final Integration into Main

The `main` branch must remain untouched during regular development.

At final submission, `develop` is merged into `main` exactly once, using a direct merge rather than a Pull Request.

This is an explicitly agreed exception to the regular Pull Request workflow because all changes entering `develop` have already undergone review.

The final merge must:

- Take place with the team present.
- Include only changes that have already passed the required review process.
- Be performed after all automated tests pass.
- Be performed only when ESLint reports no errors.
- Be performed after the final Chrome DevTools performance audit has passed.

No contributor should modify `main` before the agreed final integration.

## 4. Commit Guidelines

The project follows the [Conventional Commits](https://www.conventionalcommits.org/) convention with additional team-specific rules.

Use one of the following formats:

```text
type: short description
type(scope): short description
```

The optional scope identifies the affected module or area of the project.

Common commit types:

| Type       | Purpose                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------- |
| `feat`     | Introduces new functionality                                                              |
| `fix`      | Corrects a bug                                                                            |
| `test`     | Adds or updates automated tests                                                           |
| `refactor` | Improves internal code without changing intended behavior                                 |
| `docs`     | Updates documentation files, such as README, CONTRIBUTING, CHANGELOG, PRD, or AGENTS      |
| `chore`    | Updates configuration, dependencies, development tooling, or comments only in `.js` files |

For this repository, comment-only changes in JavaScript files must use `chore:`, not `docs:`.

Examples:

```text
feat: add enemy movement behavior
fix: prevent duplicate bomb placement
test: cover respawn protection
refactor: simplify entity rendering
docs: update project README
chore: clarify game loop comments
fix(render): prevent duplicate sprites
fix(deps): restore development dependencies
```

Commit guidelines:

- Keep commits small and logically focused.
- Use descriptive messages that explain the purpose of the change.
- Avoid combining unrelated modifications in one commit.
- Keep failing tests and their implementations in separate commits, as required by the TDD workflow.
- Do not commit generated dependencies, temporary files, or local development artifacts.
- Review staged changes before committing.

Use `git status` and `git diff --staged` to verify exactly what will be committed.

## 5. Test-Driven Development

The project follows a strict test-driven development (TDD) workflow for all changes that introduce or modify executable behavior.

The required cycle is:

1. Write one failing test for one intended behavior.
2. Run the test and confirm that it fails for the expected reason.
3. Commit the failing test separately using `test:`.
4. Write the minimum implementation needed to make the test pass.
5. Run the relevant tests and confirm that they pass.
6. Commit the implementation separately using `feat:` or `fix:`.
7. Refactor only when the tests pass, using a separate `refactor:` commit.

The following rules are mandatory:

- Never write implementation code before its corresponding failing test.
- Never combine the failing test and its implementation in the same commit.
- Never refactor while the relevant tests are failing.
- Keep each TDD cycle focused on one behavior.

Changes that do not affect executable behavior, such as documentation updates, comment-only changes, and formatting, do not require artificial failing tests.

### Writing Tests

Tests should:

- Describe observable behavior rather than implementation details where possible.
- Use clear and meaningful test descriptions.
- Cover relevant edge cases and boundary conditions.
- Avoid unnecessary dependencies on unrelated modules.
- Use deterministic inputs when testing randomized behavior.
- Restore mocked timers, globals, or other shared test state when needed.
- Remain independent and repeatable.

Use Vitest for unit and integration testing and jsdom for tests requiring browser DOM APIs.

Place tests in the appropriate directory under `tests/`.

Supported test filenames end in `.test.js` or `.spec.js`.

## 6. JavaScript Coding Standards

The project uses modern JavaScript with ES modules.

Follow these conventions:

- Use `const` by default and `let` when reassignment is necessary.
- Avoid `var`.
- Use `camelCase` for variables and functions.
- Use meaningful and consistent identifiers.
- Use strict equality (`===` and `!==`).
- Include semicolons.
- Use single quotes for JavaScript strings.
- Use two-space indentation.
- Prefer clear, straightforward logic over unnecessary abstraction.
- Avoid unused variables and parameters.
- Handle relevant edge cases explicitly.

The project's ESLint and Prettier configuration files are the authoritative references for enforced syntax and formatting rules.

### Code Organization

Follow the principles of separation of concerns, DRY (Don't Repeat Yourself), KISS (Keep It Simple), and YAGNI (You Aren't Gonna Need It).

In practice:

- Keep input handling independent from gameplay rules.
- Keep rendering responsibilities separate from game-state updates.
- Use shared constants for gameplay configuration.
- Avoid introducing features that are not required by the project specification.
- Prefer existing patterns unless a change has a clear technical benefit.

### Comments and Documentation

Write comments when they provide information that cannot be understood easily from the code alone.

Useful comments explain:

- Why a particular implementation decision was made.
- Important constraints or non-obvious behavior.
- Edge cases and assumptions.
- Relationships between modules that must be preserved.

Avoid comments that merely repeat what a function or statement already communicates.

Keep comments accurate when code behavior changes. Remove or update outdated comments rather than preserving misleading documentation.

Use JSDoc when it meaningfully clarifies a function's parameters, return values, or contract. JSDoc is not required for every function.

Comment-only JavaScript changes should use the `chore:` commit type, according to the team's commit conventions.

## 7. HTML and CSS Standards

The project uses semantic HTML and CSS-based rendering.

### HTML

- Use appropriate semantic HTML elements.
- Keep the page structure clear and accessible.
- Use native interactive elements for buttons and dialogs.
- Avoid unnecessary markup.
- Preserve keyboard accessibility and visible focus indicators.

### CSS

- Follow the existing BEM-style class naming conventions.
- Reuse CSS custom properties for shared configuration values.
- Keep styling consistent with existing components.
- Avoid unnecessary selectors or duplicated declarations.
- Respect the project's responsive layout.
- Honor reduced-motion preferences for non-essential animations.

### Rendering Constraints

The project does not use Canvas, WebGL, or external rendering engines.

Game entities are rendered as DOM elements.

The following rendering rules must be followed:

- Position moving game elements using CSS `transform`.
- Use `opacity` for fading effects.
- Never animate `top`, `left`, `width`, `height`, or `margin` for moving game entities.
- Reuse existing DOM elements instead of unnecessarily creating and removing them.
- Avoid unnecessary updates to unchanged UI values.
- Keep DOM writes and layout-affecting operations out of frequently executed code wherever possible.

### Compositor Layer Management

Apply `will-change: transform` only to:

- `.sprite--player`
- `.sprite--enemy`
- `.sprite--explosion`

Do not apply `will-change: transform` to the entire board, individual grid tiles, or scoreboard elements.

Unnecessary compositor layers can increase memory usage and harm performance.

### Overlay Structure

The following elements must be siblings of `.playfield`, not descendants:

- `.pause-overlay`
- `.result-overlay`
- `.scoreboard`

This structure avoids positioning problems caused by transformed ancestors establishing containing blocks for fixed-position descendants.

### Responsive Layout

Do not use `transform: scale` on `.game-shell` for responsive sizing.

Adjust the `--tile-size` CSS custom property instead so that the board, sprites, and related measurements scale consistently.

Changes to rendering or layout must preserve these constraints and be checked for performance regressions.

## 8. Performance Requirements

Browser rendering performance is a central requirement of this project.

The requirement is 60 FPS with zero dropped frames.

### Game Loop and Timing

The following rules must be preserved:

- Use a single active `requestAnimationFrame` loop for gameplay.
- Do not use `setInterval` or `setTimeout` for gameplay updates or game timers.
- Drive gameplay timers and movement from the game loop's delta time (`dt`).
- Calculate movement using `speed * dt`, never a fixed movement amount per frame.
- Preserve correct pause, resume, and restart behavior.
- Clamp excessive frame deltas to prevent large simulation jumps after interrupted frames.
- Avoid creating duplicate animation-frame chains.

### Rendering Performance

Contributors must:

- Minimize unnecessary DOM updates.
- Reuse existing DOM elements when possible.
- Code that runs on every frame (the update and render path) must not create new objects or arrays. Reuse existing ones. New objects are only created on game events, such as placing a bomb, an explosion, or a power-up appearing.
- Position moving entities using CSS transforms.
- Avoid layout-triggering animations.
- Restrict compositor-layer promotion to the elements defined in Section 7.
- Preserve efficient rendering behavior during gameplay.

### Performance Verification

A change that touches rendering or the game loop is merged only after a Chrome DevTools recording during play, pause and resume shows no dropped frames.

The required checks include:

- The Performance panel's Frames track.
- Paint flashing.
- Layer borders and compositor-layer inspection.

Contributors must investigate unnecessary painting, excessive layer creation, and dropped frames.

Automated tests cannot establish frame-rate compliance on their own.

Passing automated tests does not, by itself, prove that the game meets its performance targets.

See [PRD.md](PRD.md) for the detailed performance acceptance criteria.

## 9. Running Project Checks

Before requesting review for a Pull Request, contributors must run all three required checks:

```bash
npm test
npm run lint
npm run format:check
```

All three checks must pass before the Pull Request is considered ready for review.

### Automated Tests

Run the full test suite:

```bash
npm test
```

For watch mode during development:

```bash
npm run test:watch
```

### ESLint

Run the project's lint checks:

```bash
npm run lint
```

### Prettier

Check formatting:

```bash
npm run format:check
```

Format files when necessary:

```bash
npm run format
```

Note that `npm run format` formats files across the project. Review its changes carefully to avoid including unrelated modifications.

To format an individual file, use:

```bash
npx prettier --write path/to/file
```

### Git Whitespace Check

```bash
git diff --check
```

This additional check helps identify whitespace errors in tracked changes.

### Dependency Security

To inspect known dependency vulnerabilities:

```bash
npm audit
```

Review audit findings before updating dependencies.

Avoid applying potentially breaking dependency upgrades without assessing their impact and coordinating with the team.

### Handling Check Failures

Investigate and resolve failing checks before requesting review.

If a failure is unrelated to the proposed change, document the existing issue and coordinate its resolution with the team.

An existing failure does not automatically exempt a Pull Request from the requirement that all three checks pass.

Do not describe a failing check as successful or bypass project quality requirements without an explicit team decision.

## 10. Pull Request Guidelines

Every change entering `develop` must be submitted through a Pull Request.

Direct commits to `develop` or `main` are not permitted.

### Before Requesting Review

- Confirm that the changes are focused and relevant.
- Review all modified files.
- Run `npm test` and confirm that all tests pass.
- Run `npm run lint` and confirm that linting passes.
- Run `npm run format:check` and confirm that formatting passes.
- Check for unintended formatting changes.
- Update documentation when behavior or public interfaces change.
- Keep the working branch synchronized with `develop` where appropriate.
- If the change affects rendering or the game loop, perform the required Chrome DevTools checks.

### Pull Request Description

A Pull Request should clearly communicate:

- **Summary:** What changed?
- **Reason:** Why was the change necessary?
- **Validation:** Which tests and checks were run?
- **Known issues:** Are there any remaining limitations or failures?

Include screenshots or other evidence when visual changes would benefit from them.

### Code Review

Every Pull Request must be reviewed and approved by at least one teammate other than its author.

The author must not merge their own Pull Request.

Reviewers should check:

- Correctness and alignment with project requirements.
- Code readability and maintainability.
- Compliance with the required TDD workflow for behavioral changes.
- Test coverage for changed behavior.
- Consistency with the existing architecture.
- Potential rendering or performance regressions.
- Documentation accuracy.
- Successful completion of the required quality checks.

For rendering or game loop changes, reviewers must also ensure that Chrome DevTools performance verification has been completed.

Address review feedback before merging.

A Pull Request may be merged only after the required approval has been granted and all applicable quality and performance checks have passed.

The repository interface allowing a merge does not override the team's review requirements.

### Final Submission

At the end of development, `develop` is merged directly into `main` exactly once.

No Pull Request is required for this final promotion because the changes in `develop` have already been reviewed individually.

The final merge must take place with the team present and only after:

- The full automated test suite passes.
- ESLint is clean.
- The final Chrome DevTools performance audit passes.
- The team agrees that the project is ready for submission.

Until that point, `main` must remain unchanged.

## 11. Documentation Changes

Keep project documentation aligned with the actual implementation.

The main documentation files serve different purposes:

| File              | Purpose                                                              |
| ----------------- | -------------------------------------------------------------------- |
| `README.md`       | Project overview, setup, gameplay, and technical introduction        |
| `PRD.md`          | Requirements and acceptance criteria                                 |
| `AGENTS.md`       | Project setup, build, test, and run instructions for AI coding tools |
| `CONTRIBUTING.md` | Development workflow and contribution guidelines                     |
| `CHANGELOG.md`    | Notable changes in unreleased development and published versions     |
| `LICENSE`         | Software licensing terms                                             |

Documentation should be accurate, concise, clearly structured, and written in professional English.

Avoid presenting planned functionality as completed functionality.

Do not introduce unsupported version numbers, release dates, or performance claims.

When a code change affects documented behavior, update the relevant documentation in the same Pull Request where practical.

## 12. Licensing and Assets

The project is distributed under the [MIT License](LICENSE).

Contributions should respect the project's license and the rights of all contributors.

Use original assets or assets that the project has the appropriate rights to distribute.

Do not introduce third-party code, graphics, or other materials without verifying their licensing requirements.

If third-party materials are introduced, document any required attribution and ensure their licenses are compatible with the intended distribution.

---

Thank you for helping keep **make-your-game** maintainable, understandable, and consistent with its development standards.
