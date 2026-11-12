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

The game runs directly in the browser and does not require a frontend framework, game engine, application backend, or build process.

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

- **`main`** represents the stable submission branch.
- **`develop`** is the integration branch for reviewed changes.
- **Working branches** contain new features, bug fixes, tests, documentation, or other focused development work.

Direct pushes to the protected `develop` branch are not permitted.

Changes should be submitted through Pull Requests targeting `develop`.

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

## 4. Commit Guidelines

The project follows the [Conventional Commits](https://www.conventionalcommits.org/) convention.

Use the following format:

```text
type: short description
```

Common commit types:

| Type       | Purpose                                                     |
| ---------- | ----------------------------------------------------------- |
| `feat`     | Introduces new functionality                                |
| `fix`      | Corrects a bug                                              |
| `test`     | Adds or updates tests                                       |
| `refactor` | Improves internal code without changing intended behavior   |
| `docs`     | Updates documentation or comments                           |
| `chore`    | Updates configuration, dependencies, or development tooling |

Examples:

```text
feat: add enemy movement behavior
fix: prevent duplicate bomb placement
test: cover respawn protection
refactor: simplify entity rendering
docs: clarify game loop comments
chore: update development configuration
```

Commit guidelines:

- Keep commits small and logically focused.
- Use descriptive messages that explain the purpose of the change.
- Avoid combining unrelated modifications in one commit.
- Do not commit generated dependencies, temporary files, or local development artifacts.
- Review staged changes before committing.

Use `git status` and `git diff --staged` to verify exactly what will be committed.

## 5. Test-Driven Development

The project's development roadmap follows a test-driven development (TDD) workflow for applicable gameplay changes.

The expected cycle is:

1. Write an automated test describing the intended behavior.
2. Run the test and confirm that it fails for the expected reason.
3. Commit the test.
4. Implement the minimum functionality required to pass.
5. Run the relevant tests.
6. Commit the implementation.
7. Refactor when appropriate, keeping the tests passing.

Keep test and implementation commits separate when following this cycle.

Documentation-only changes and other tasks that do not introduce executable behavior do not require artificial failing tests.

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

For frequently updated entity positions:

- Prefer CSS transforms over layout-affecting position changes.
- Avoid unnecessary DOM creation and removal.
- Reuse existing elements when practical.
- Avoid unnecessary updates to unchanged UI values.
- Use `will-change` selectively rather than applying it to the entire board.

Changes to rendering behavior should be checked for performance regressions.

## 8. Performance Requirements

Browser rendering performance is a central requirement of this project.

The target is smooth gameplay at **60 FPS**, with minimal dropped frames, unnecessary painting, and excessive compositor-layer creation.

Contributors should preserve:

- A single active `requestAnimationFrame` loop.
- Delta-time-based movement and timers.
- Correct pause, resume, and restart behavior.
- Limited simulation jumps after interrupted frames.
- Efficient DOM updates.
- Reasonable compositor-layer usage.

Performance-sensitive changes should be inspected with Chrome DevTools.

Relevant tools include:

- The Performance panel and Frames track.
- Frame rendering statistics.
- Paint flashing.
- Layer borders and layer inspection.

Passing automated tests does not, by itself, prove that the game meets its frame-rate targets.

See [PRD.md](PRD.md) for the detailed performance acceptance criteria.

## 9. Running Project Checks

Before opening or updating a Pull Request, run the relevant automated checks.

### Automated Tests

```bash
npm test
```

For watch mode during development:

```bash
npm run test:watch
```

### ESLint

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

### Dependency Security

To inspect known dependency vulnerabilities:

```bash
npm audit
```

Review audit findings before updating dependencies.

Avoid applying potentially breaking dependency upgrades without assessing their impact and coordinating with the team.

### Handling Check Failures

Investigate failing checks before requesting a merge.

If a failure is unrelated to the proposed change, document the existing issue in the Pull Request so reviewers can distinguish it from newly introduced problems.

Do not describe a failing check as successful or bypass project quality requirements without team agreement.

## 10. Pull Request Guidelines

All changes targeting the protected `develop` branch should be proposed through a Pull Request.

### Before Opening a Pull Request

- Confirm that the changes are focused and relevant.
- Review the modified files.
- Run the applicable automated tests and quality checks.
- Check for unintended formatting changes.
- Update documentation when behavior or public interfaces change.
- Make sure the working branch is appropriately synchronized with `develop`.

### Pull Request Description

A Pull Request should clearly communicate:

- **Summary:** What changed?
- **Reason:** Why was the change necessary?
- **Validation:** Which tests and checks were run?
- **Known issues:** Are there any remaining limitations or failures?

Include screenshots or other evidence when visual changes would benefit from them.

### Code Review

Pull Requests require the review and approval specified by the repository's branch protection rules.

Reviewers should check:

- Correctness and alignment with project requirements.
- Code readability and maintainability.
- Test coverage for changed behavior.
- Consistency with the existing architecture.
- Potential rendering or performance regressions.
- Documentation accuracy.

Address review feedback before merging.

The merge should be performed only when the required approvals and repository checks are satisfied.

## 11. Documentation Changes

Keep project documentation aligned with the actual implementation.

The main documentation files serve different purposes:

| File              | Purpose                                                       |
| ----------------- | ------------------------------------------------------------- |
| `README.md`       | Project overview, setup, gameplay, and technical introduction |
| `PRD.md`          | Requirements and acceptance criteria                          |
| `CONTRIBUTING.md` | Development workflow and contribution guidelines              |
| `CHANGELOG.md`    | Notable changes across project versions                       |
| `LICENSE`         | Software licensing terms                                      |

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
