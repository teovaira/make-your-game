import { test, expect } from 'vitest';
import { addScore } from '../../src/logic/score.js';

test('adds points to the score', () => {
  const state = {
    score: 100,
  };
  addScore(state, 200);
  expect(state.score).toBe(300);
});
