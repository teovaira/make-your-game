import { afterEach, expect, test, vi } from 'vitest';
import { pauseLoop, startLoop } from '../src/loop.js';
import { MAX_DELTA_MS } from '../src/constants.js';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('update receives the time elapsed since the previous frame, not the raw timestamp', () => {
  vi.useFakeTimers();
  const receivedDeltas = [];
  startLoop({}, { update: (state, dt) => receivedDeltas.push(dt) });

  vi.advanceTimersToNextFrame();
  const afterFirstFrameMs = performance.now();
  vi.advanceTimersToNextFrame();
  const afterSecondFrameMs = performance.now();

  // The first frame has no predecessor to measure against, so only the second
  // one can prove dt is an interval: a loop passing the rAF timestamp straight
  // through would report the absolute clock instead of this difference.
  expect(receivedDeltas.at(-1)).toBe(afterSecondFrameMs - afterFirstFrameMs);
});

test('dt is clamped to MAX_DELTA_MS when the browser stops delivering frames', () => {
  // Faked rAF keeps firing on schedule, so a stall can only be expressed by
  // capturing the scheduled callback and calling it with the timestamps a
  // backgrounded tab would have produced.
  const scheduledFrames = [];
  vi.stubGlobal('requestAnimationFrame', (callback) => scheduledFrames.push(callback));
  const receivedDeltas = [];
  startLoop({}, { update: (state, dt) => receivedDeltas.push(dt) });

  scheduledFrames.at(-1)(0);
  scheduledFrames.at(-1)(MAX_DELTA_MS * 10);

  expect(receivedDeltas.at(-1)).toBe(MAX_DELTA_MS);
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
