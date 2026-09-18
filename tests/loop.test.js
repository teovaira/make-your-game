import { afterEach, expect, test, vi } from 'vitest';
import { startLoop } from '../src/loop.js';

afterEach(() => {
  vi.useRealTimers();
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
