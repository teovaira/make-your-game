import { test, expect } from 'vitest';
import { updateScoreboard } from '../../src/render/scoreboard.js';
test('updates the score text from state', () => {
  document.body.innerHTML = `<span class="scoreboard__score">Score: 0</span>
  <span class="scoreboard__timer">Timer: 3:20</span> <span class="scoreboard__lives">Lives: 3</span>`;
  const state = {
    score: 100,
    timeRemainingMs: 125000,
    player: {
      livesRemaining: 3,
    },
  };
  const scoreElement = document.querySelector('.scoreboard__score');
  updateScoreboard(state);
  expect(scoreElement.textContent).toBe('Score: 100');
});
test('updates the timer from state', () => {
  document.body.innerHTML = `<span class="scoreboard__timer">Timer: 3:20</span>
    <span class="scoreboard__score">Score: 0</span> <span class="scoreboard__lives">Lives: 3</span>`;
  const state = {
    score: 0,
    timeRemainingMs: 125000,
    player: {
      livesRemaining: 3,
    },
  };
  const timerElement = document.querySelector('.scoreboard__timer');
  updateScoreboard(state);
  expect(timerElement.textContent).toBe('Timer: 02:05');
});
test('updates the lives from state', () => {
  document.body.innerHTML = `<span class="scoreboard__lives">Lives: 3</span> <span class="scoreboard__timer">Timer: 3:20</span>
    <span class="scoreboard__score">Score: 0</span>`;
  const state = {
    score: 0,
    timeRemainingMs: 0,
    player: {
      livesRemaining: 1,
    },
  };
  const livesElement = document.querySelector('.scoreboard__lives');
  updateScoreboard(state);
  expect(livesElement.textContent).toBe('Lives: 1');
});
