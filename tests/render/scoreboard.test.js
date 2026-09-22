import { test, expect } from 'vitest';
import { updateScoreboard } from '../../src/render/scoreboard.js';
test('updates the score text from state', () => {
    document.body.innerHTML = `<span class="scoreboard__score">Score: 0</span>`;
    const state = {
        score: 100
    };
    const scoreElement = document.querySelector('.scoreboard__score');
    updateScoreboard(state);
    expect(scoreElement.textContent).toBe('Score: 100');
});