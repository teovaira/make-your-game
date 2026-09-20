import { afterEach, expect, test, vi } from 'vitest';
import { pauseLoop, restartLoop, resumeLoop, startLoop } from '../src/loop.js';
import { MAX_DELTA_MS } from '../src/constants.js';

afterEach(() => {
  // Module state outlives a test. No current test depends on this, since each
  // begins with startLoop, but a future one that calls resumeLoop() or
  // pauseLoop() first would otherwise inherit a live chain. Pausing first
  // cancels the id while the fake or stubbed cancelAnimationFrame that issued it
  // is still installed.
  pauseLoop();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// Callers install any requestAnimationFrame stub before calling this, since
// startLoop schedules its first frame immediately.
function startRecordingDeltas() {
  const receivedDeltas = [];
  startLoop({}, { update: (_state, dt) => receivedDeltas.push(dt) });
  return receivedDeltas;
}

test('update receives the time elapsed since the previous frame, not the raw timestamp', () => {
  vi.useFakeTimers();
  const receivedDeltas = startRecordingDeltas();

  vi.advanceTimersToNextFrame();
  const afterFirstFrameMs = performance.now();
  vi.advanceTimersToNextFrame();
  const afterSecondFrameMs = performance.now();

  // The first frame has no predecessor to measure against, so only the second
  // one can prove dt is an interval: a loop passing the rAF timestamp straight
  // through would report the absolute clock instead of this difference.
  expect(receivedDeltas.at(-1)).toBe(afterSecondFrameMs - afterFirstFrameMs);
});

test('dt follows the actual gap between frames instead of assuming a fixed frame time', () => {
  const scheduledFrames = [];
  vi.stubGlobal('requestAnimationFrame', (callback) => scheduledFrames.push(callback));
  const receivedDeltas = startRecordingDeltas();

  // Gaps a 120Hz or 144Hz display produces, and a first timestamp far from zero
  // as in a page that has been open a while.
  scheduledFrames.at(-1)(1000);
  scheduledFrames.at(-1)(1007);
  scheduledFrames.at(-1)(1015.5);

  // The fake clock ticks in exact 16ms steps, so a loop that hardcoded 60Hz
  // would pass every test that relies on it while running 2.4x fast at 144Hz.
  expect(receivedDeltas).toEqual([0, 7, 8.5]);
});

test('dt is clamped to MAX_DELTA_MS when the browser stops delivering frames', () => {
  // Faked rAF keeps firing on schedule, so a stall can only be expressed by
  // capturing the scheduled callback and calling it with the timestamps a
  // backgrounded tab would have produced.
  const scheduledFrames = [];
  vi.stubGlobal('requestAnimationFrame', (callback) => scheduledFrames.push(callback));
  const receivedDeltas = startRecordingDeltas();

  scheduledFrames.at(-1)(0);
  scheduledFrames.at(-1)(MAX_DELTA_MS * 10);

  expect(receivedDeltas.at(-1)).toBe(MAX_DELTA_MS);
});

test('the frame after a stall is measured from the real timestamp, not the clamped one', () => {
  const normalFrameGapMs = 16;
  const scheduledFrames = [];
  vi.stubGlobal('requestAnimationFrame', (callback) => scheduledFrames.push(callback));
  const receivedDeltas = startRecordingDeltas();

  const stallEndMs = MAX_DELTA_MS * 10;
  scheduledFrames.at(-1)(0);
  scheduledFrames.at(-1)(stallEndMs);
  scheduledFrames.at(-1)(stallEndMs + normalFrameGapMs);

  // Carrying the clamped value into the baseline instead would leave it lagging
  // the clock by the whole stall, re-clamping every frame until it caught up —
  // the game would crawl for about ten seconds after a single tab switch.
  expect(receivedDeltas.at(-1)).toBe(normalFrameGapMs);
});

test('a throwing update still leaves the next frame scheduled', () => {
  const scheduledFrames = [];
  vi.stubGlobal('requestAnimationFrame', (callback) => scheduledFrames.push(callback));
  startLoop(
    {},
    {
      update: () => {
        throw new Error('update failed');
      },
    }
  );

  expect(() => scheduledFrames.at(-1)(0)).toThrow('update failed');

  // Rescheduling after the update would let one bad frame end the loop for good,
  // freezing the game with nothing left to observe it dying.
  expect(scheduledFrames).toHaveLength(2);
});

test('the frame after a throwing update is measured from the frame that threw', () => {
  const frameGapMs = 8;
  const scheduledFrames = [];
  vi.stubGlobal('requestAnimationFrame', (callback) => scheduledFrames.push(callback));
  const receivedDeltas = [];
  let updateCalls = 0;
  startLoop(
    {},
    {
      update: (state, dt) => {
        updateCalls += 1;
        if (updateCalls === 1) throw new Error('update failed');
        receivedDeltas.push(dt);
      },
    }
  );

  expect(() => scheduledFrames.at(-1)(0)).toThrow('update failed');
  scheduledFrames.at(-1)(frameGapMs);

  // Recording the timestamp only after update returns would lose it whenever
  // update throws, and the next frame would restart from a null baseline as if
  // the loop had just resumed.
  expect(receivedDeltas.at(-1)).toBe(frameGapMs);
});

test('pauseLoop halts the loop so no further frames are simulated', () => {
  vi.useFakeTimers();
  let updateCount = 0;
  startLoop({}, { update: () => (updateCount += 1) });

  vi.advanceTimersToNextFrame();
  pauseLoop();
  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();

  // Only the frame that ran before the pause counts: a paused game must consume
  // no frame budget at all, which is what makes "no dropped frames while paused"
  // true by construction rather than by staying fast enough.
  expect(updateCount).toBe(1);
});

test('pauseLoop called before the first frame still halts the loop', () => {
  vi.useFakeTimers();
  let updateCount = 0;
  startLoop({}, { update: () => (updateCount += 1) });

  pauseLoop();
  vi.advanceTimersToNextFrame();

  // Nothing here lets frame() run first and store the request id, so the id has
  // to already be held by whoever scheduled the frame; otherwise the cancel
  // targets null and the loop keeps running under the pause menu.
  expect(updateCount).toBe(0);
});

test('pauseLoop called from inside update stops the loop after that frame', () => {
  vi.useFakeTimers();
  let updateCount = 0;
  startLoop(
    {},
    {
      update: () => {
        updateCount += 1;
        pauseLoop();
      },
    }
  );

  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();

  // The game reads Escape and game over inside update, so this is the pause the
  // player actually triggers. It only works because frame() has already
  // scheduled the next frame by then, leaving something for pauseLoop to cancel.
  expect(updateCount).toBe(1);
});

test('a request id of 0 still counts as a scheduled frame', () => {
  let scheduledFrames = 0;
  vi.stubGlobal('requestAnimationFrame', () => {
    scheduledFrames += 1;
    return 0;
  });
  startLoop({}, { update: () => {} });

  resumeLoop();

  // Browsers do not hand out 0 today, so this holds the guard to what it means,
  // "no frame is pending", rather than to a truthiness check that happens to
  // agree with it. Only null says that unambiguously.
  expect(scheduledFrames).toBe(1);
});

test('pausing an already-paused loop leaves it paused and resumable', () => {
  vi.useFakeTimers();
  let updateCount = 0;
  startLoop({}, { update: () => (updateCount += 1) });

  vi.advanceTimersToNextFrame();
  pauseLoop();
  pauseLoop();
  vi.advanceTimersToNextFrame();
  resumeLoop();
  vi.advanceTimersToNextFrame();

  // Escape can arrive twice, and startLoop calls pauseLoop() even when nothing
  // is scheduled; a second pause must neither throw nor restart the loop.
  expect(updateCount).toBe(2);
});

test('the first frame after resumeLoop is not charged for the time spent paused', () => {
  vi.useFakeTimers();
  const receivedDeltas = startRecordingDeltas();

  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();
  pauseLoop();
  vi.advanceTimersByTime(MAX_DELTA_MS * 50);
  resumeLoop();
  vi.advanceTimersToNextFrame();

  // Measuring against the pre-pause timestamp would hand the game the whole
  // pause as one step: capped by the clamp, but still a visible lurch on every
  // Continue. Resuming has to start a fresh measurement instead.
  expect(receivedDeltas.at(-1)).toBe(0);
});

test('resuming an already-running loop does not start a second one', () => {
  vi.useFakeTimers();
  let updateCount = 0;
  startLoop({}, { update: () => (updateCount += 1) });

  vi.advanceTimersToNextFrame();
  resumeLoop();
  vi.advanceTimersToNextFrame();

  // Two rAF chains over one state would double every speed and timer, and the
  // single stored id could only ever cancel one of them.
  expect(updateCount).toBe(2);
});

test('resuming an already-running loop leaves its delta baseline alone', () => {
  vi.useFakeTimers();
  const receivedDeltas = startRecordingDeltas();

  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();
  resumeLoop();
  vi.advanceTimersToNextFrame();

  // A second Continue click lands on a running game. Clearing the baseline before
  // noticing that would hand the next frame a dt of 0, a one-frame stall in play.
  expect(receivedDeltas.at(-1)).toBeGreaterThan(0);
});

test('starting a loop that is already running starts its first frame from a fresh baseline', () => {
  vi.useFakeTimers();
  const receivedDeltas = [];
  const callbacks = { update: (state, dt) => receivedDeltas.push(dt) };
  startLoop({}, callbacks);

  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();
  startLoop({}, callbacks);
  vi.advanceTimersToNextFrame();

  // resumeLoop's own guard stops a second chain from being scheduled, so update
  // is never doubled. What startLoop's cancel changes is that the surviving chain
  // is a new one: left running, it would keep the abandoned game's baseline and
  // charge the first frame of the new game for time the old one spent.
  expect(receivedDeltas.at(-1)).toBe(0);
});

test('restartLoop over a running loop starts its first frame from a fresh baseline', () => {
  vi.useFakeTimers();
  const receivedDeltas = startRecordingDeltas();

  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();
  restartLoop({});
  vi.advanceTimersToNextFrame();

  // Only a cancelled-and-rescheduled chain resets the baseline. If the old chain
  // were left running, the first frame after Restart would be charged the time
  // since the last frame of the game that was just thrown away.
  expect(receivedDeltas.at(-1)).toBe(0);
});

test('restartLoop simulates the replacement state, not the abandoned one', () => {
  vi.useFakeTimers();
  const seenStates = [];
  const abandonedState = {};
  const replacementState = {};
  startLoop(abandonedState, { update: (state) => seenStates.push(state) });

  vi.advanceTimersToNextFrame();
  restartLoop(replacementState);
  vi.advanceTimersToNextFrame();

  // Identity, not shape: a restarted game that kept mutating the old object
  // would still look correct field by field while the visible game froze.
  expect(seenStates.at(-1)).toBe(replacementState);
});

test('restartLoop from a paused game comes back running on the replacement state', () => {
  vi.useFakeTimers();
  const seenStates = [];
  const replacementState = {};
  startLoop({}, { update: (state) => seenStates.push(state) });

  vi.advanceTimersToNextFrame();
  pauseLoop();
  restartLoop(replacementState);
  vi.advanceTimersToNextFrame();

  // The pause menu's Restart button reaches the engine in this state, and a
  // restart that stayed paused would leave a fresh board that never moves.
  expect(seenStates.at(-1)).toBe(replacementState);
});

test('startLoop rejects callbacks with no update function before scheduling anything', () => {
  let scheduledFrames = 0;
  vi.stubGlobal('requestAnimationFrame', () => (scheduledFrames += 1));

  // Left to fail inside frame(), the same TypeError would be rethrown every
  // frame, since the reschedule happens before the callback runs. Throwing after
  // scheduling would leave that chain running with nobody holding a handle to it.
  expect(() => startLoop({}, {})).toThrow(/update/);
  expect(scheduledFrames).toBe(0);
});

test('startLoop rejects a callback it would never call', () => {
  // frame() only invokes update, so a render callback would be accepted and then
  // silently ignored, leaving a game that updates invisibly.
  expect(() => startLoop({}, { update: () => {}, render: () => {} })).toThrow(/render/);
});

test('startLoop explains a missing callbacks argument instead of failing on it', () => {
  // A raw "cannot read properties of undefined" would also mention update, so
  // the check is on the wording that says what the caller has to supply.
  expect(() => startLoop({})).toThrow(/requires an update callback/);
  expect(() => startLoop({}, null)).toThrow(/requires an update callback/);
});

test('a rejected startLoop leaves the running loop untouched', () => {
  vi.useFakeTimers();
  const seenStates = [];
  const runningState = { id: 'running' };
  const rejectedState = { id: 'rejected' };
  startLoop(runningState, { update: (state) => seenStates.push(state) });

  vi.advanceTimersToNextFrame();
  expect(() => startLoop(rejectedState, {})).toThrow(/update/);
  vi.advanceTimersToNextFrame();

  // A failed Restart has to leave the game it was called from alive: nothing may
  // be swapped in or cancelled before the arguments are known to be valid.
  expect(seenStates).toEqual([runningState, runningState]);
});

test('pauseLoop before the loop has been started does nothing', async () => {
  vi.resetModules();
  const unstartedLoop = await import('../src/loop.js');

  // Pausing a loop that is not running has nothing to undo, so unlike resumeLoop
  // and restartLoop it has no precondition to enforce, and a defensive call from
  // a pause handler that fires before startup must stay harmless.
  expect(() => unstartedLoop.pauseLoop()).not.toThrow();
});

test('resumeLoop refuses to schedule a frame before the loop has been started', async () => {
  // Every other test leaves callbacks behind in module scope, so a never-started
  // loop only exists in a freshly evaluated copy of the module.
  vi.resetModules();
  const unstartedLoop = await import('../src/loop.js');
  let scheduledFrames = 0;
  vi.stubGlobal('requestAnimationFrame', () => (scheduledFrames += 1));

  // Scheduling with no callbacks would throw inside frame() instead, after the
  // reschedule, leaving an error that repeats every frame and cancels nothing.
  expect(() => unstartedLoop.resumeLoop()).toThrow(/resumeLoop/);
  expect(scheduledFrames).toBe(0);
});

test('restartLoop before the loop has been started names itself in the error', async () => {
  vi.resetModules();
  const unstartedLoop = await import('../src/loop.js');

  // The caller never invoked startLoop, so an error blaming its callbacks would
  // point them at a call site that does not exist.
  expect(() => unstartedLoop.restartLoop({})).toThrow(/restartLoop/);
});
