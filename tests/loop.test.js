import { afterEach, expect, test, vi } from 'vitest';
import { startLoop } from '../src/loop.js';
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
