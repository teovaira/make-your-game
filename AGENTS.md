## Setup

`npm ci`

## Build

None — no build step. The game uses JavaScript ES modules and must be served over HTTP rather than opened directly through `file://`.

## Test

`npx vitest run`

## Lint

`npx eslint .`

## Format

`npx prettier --write .`

## Run

Serve the project root using a static HTTP server:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in a Chromium-based browser.
