// Owner: Theo.
//
// The game's single requestAnimationFrame loop. Only one frame chain ever runs.
//
// What callers can rely on:
// - startLoop(state, { update }) calls update(state, dt) once per frame. update is
//   the only callback, so reading input and rendering must be called from inside
//   it, in the order they should happen. Any other key is rejected.
// - dt is the milliseconds since the previous frame, capped at MAX_DELTA_MS. The
//   first frame after startLoop, resumeLoop or restartLoop always gets 0, so time
//   spent paused or stalled is never simulated.
// - pauseLoop cancels the pending frame, so a paused game costs no frame budget.
//   It is safe to call from inside update, and safe to call twice.
// - resumeLoop does not know why the loop stopped: it restarts a game paused from
//   the menu exactly as it restarts one stopped by game over. The caller decides
//   whether resuming is allowed.
// - restartLoop swaps in a new state and keeps the callbacks from startLoop.
//   resumeLoop and restartLoop throw if startLoop has not run.
import { MAX_DELTA_MS } from './constants.js';

// pauseLoop/resumeLoop take no arguments, so the running loop's state lives here
// rather than being threaded through every call.
let gameState = null;
let frameCallbacks = null;
let lastTimestampMs = null;
let rafId = null;

function frame(timestampMs) {
  // Re-request before the work below: rAF is one-shot, and scheduling first keeps
  // the next frame queued even if an update throws.
  rafId = requestAnimationFrame(frame);

  // A null baseline means this is the first frame after a start or resume, and
  // there is no earlier timestamp to measure against.
  const elapsedMs = lastTimestampMs === null ? 0 : timestampMs - lastTimestampMs;
  lastTimestampMs = timestampMs;

  // A stalled tab resumes with a huge gap; simulating it in one step would move
  // entities past the walls that should have stopped them.
  const dt = Math.min(elapsedMs, MAX_DELTA_MS);

  frameCallbacks.update(gameState, dt);
}

export function pauseLoop() {
  cancelAnimationFrame(rafId);
  rafId = null;
}

export function resumeLoop() {
  // Same reason startLoop validates its callbacks: scheduling without them fails
  // inside frame(), after the reschedule, so the error repeats every frame.
  if (frameCallbacks === null) {
    throw new TypeError('resumeLoop requires a loop started by startLoop');
  }

  // A second chain over the same state would double every speed and timer, and
  // only the newest request id would still be cancellable.
  if (rafId !== null) return;

  // Dropping the baseline makes the first frame back a no-op instead of
  // simulating the whole pause in one step.
  lastTimestampMs = null;
  rafId = requestAnimationFrame(frame);
}

export function startLoop(state, callbacks) {
  // Checked here rather than in frame(), where the reschedule-first ordering
  // would rethrow it every frame with a stack that hides the real caller.
  if (typeof callbacks?.update !== 'function') {
    throw new TypeError('startLoop requires an update callback');
  }

  // frame() only calls update, so any other key would be accepted and then never
  // run, with nothing to say why the game updates but the board never redraws.
  const ignoredKeys = Object.keys(callbacks).filter((key) => key !== 'update');
  if (ignoredKeys.length > 0) {
    throw new TypeError(
      `startLoop only calls update, so it would ignore: ${ignoredKeys.join(', ')}`
    );
  }

  gameState = state;
  frameCallbacks = callbacks;

  // Starting over a live chain would abandon it mid-flight, so cancel first and
  // let resumeLoop own the single scheduling path.
  pauseLoop();
  resumeLoop();
}

export function restartLoop(state) {
  // Without this, the null would reach startLoop and blame a callbacks argument
  // this caller never passed.
  if (frameCallbacks === null) {
    throw new TypeError('restartLoop requires a loop started by startLoop');
  }

  // Restart replaces the game, not the wiring, so the callbacks main.js chose at
  // startup carry over.
  startLoop(state, frameCallbacks);
}
