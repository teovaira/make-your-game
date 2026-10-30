import { describe, it, expect } from 'vitest';
import { updateScoreboard } from '../../src/render/scoreboard.js';

describe('updateScoreboard', () => {
  it('updates the score text from state', () => {
    document.body.innerHTML = `
    <span class="scoreboard__score"></span>
    <span class="scoreboard__timer"></span>
    <span class="scoreboard__lives"></span>
  `;
    const state = {
      score: 100,
      timeRemainingMs: 125000,
      player: { livesRemaining: 3 },
    };
    updateScoreboard(state);
    expect(document.querySelector('.scoreboard__score').textContent).toBe('100');
  });

  it('updates the timer from state', () => {
    document.body.innerHTML = `
    <span class="scoreboard__score"></span>
    <span class="scoreboard__timer"></span>
    <span class="scoreboard__lives"></span>
  `;
    const state = {
      score: 0,
      timeRemainingMs: 125000,
      player: { livesRemaining: 3 },
    };
    updateScoreboard(state);
    expect(document.querySelector('.scoreboard__timer').textContent).toBe('02:05');
  });

  it('adds low class to timer when time is under 30 seconds', () => {
    document.body.innerHTML = `
    <span class="scoreboard__score"></span>
    <span class="scoreboard__timer"></span>
    <span class="scoreboard__lives"></span>
  `;
    const state = {
      score: 0,
      timeRemainingMs: 29000,
      player: { livesRemaining: 3 },
    };
    updateScoreboard(state);
    expect(
      document.querySelector('.scoreboard__timer').classList.contains('scoreboard__timer--low')
    ).toBe(true);
  });

  it('removes low class from timer when time is above 30 seconds', () => {
    document.body.innerHTML = `
    <span class="scoreboard__score"></span>
    <span class="scoreboard__timer scoreboard__timer--low"></span>
    <span class="scoreboard__lives"></span>
  `;
    const state = {
      score: 0,
      timeRemainingMs: 60000,
      player: { livesRemaining: 3 },
    };
    updateScoreboard(state);
    expect(
      document.querySelector('.scoreboard__timer').classList.contains('scoreboard__timer--low')
    ).toBe(false);
  });

  it('renders one life dot per remaining life', () => {
    document.body.innerHTML = `
    <span class="scoreboard__score"></span>
    <span class="scoreboard__timer"></span>
    <span class="scoreboard__lives"></span>
  `;
    const state = {
      score: 0,
      timeRemainingMs: 125000,
      player: { livesRemaining: 2 },
    };
    updateScoreboard(state);
    const dots = document.querySelectorAll('.scoreboard__life');
    expect(dots.length).toBe(2);
  });
  it('preserves life dots when lives remain unchanged', () => {
    document.body.innerHTML = `
    <span class="scoreboard__score"></span>
    <span class="scoreboard__timer"></span>
    <span class="scoreboard__lives"></span>`;
    const state = {
      score: 0,
      timeRemainingMs: 125000,
      player: { livesRemaining: 3 },
    };
    updateScoreboard(state);
    const firstDot = document.querySelector('.scoreboard__life');
    updateScoreboard(state);
    expect(document.querySelector('.scoreboard__life')).toBe(firstDot);
  });
  it('clears the initial lives placeholder when no lives remain', () => {
    document.body.innerHTML = `<span class="scoreboard__score"></span>
    <span class="scoreboard__timer"></span>
    <span class="scoreboard__lives">3</span>`;
    const state = {
      score: 0,
      timeRemainingMs: 125000,
      player: { livesRemaining: 0 },
    };
    updateScoreboard(state);
    expect(document.querySelector('.scoreboard__lives').textContent).toBe('');
  });
});
