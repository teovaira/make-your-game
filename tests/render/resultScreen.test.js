import { test, expect } from 'vitest';
import { showResultScreen } from '../../src/render/resultScreen.js';
test('show the win result when status is win', () => {
  document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>`;
  const result = document.querySelector('.result-overlay__title');
  showResultScreen('win');
  expect(result.textContent).toBe('Win');
});
test('show gameover when status is gameover', () => {
  document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>`;
  const result = document.querySelector('.result-overlay__title');
  showResultScreen('gameover');
  expect(result.textContent).toBe('GameOver');
});
test('opens the result dialog', () => {
  document.body.innerHTML = `<dialog class="result-overlay">
  <h2 class="result-overlay__title"></h2>`;
  const result = document.querySelector('.result-overlay');
  showResultScreen('win');
  expect(result.open).toBe(true);
});
