import { describe, it, expect } from 'vitest';
import { showResultScreen } from '../../src/render/resultScreen.js';

describe('showResultScreen', () => {
  it('show the win result when status is win', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const result = document.querySelector('.result-overlay__title');
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    showResultScreen('win');
    expect(result.textContent).toBe('Win');
  });

  it('show gameover when status is gameover', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const result = document.querySelector('.result-overlay__title');
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    showResultScreen('gameover');
    expect(result.textContent).toBe('GameOver');
  });

  it('opens the result dialog', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
  <h2 class="result-overlay__title"></h2>
  <p class="result-overlay__score"></p>
  <button class="result-overlay__btn" type="button">Restart</button>`;
    const result = document.querySelector('.result-overlay');
    result.showModal = () => {
      result.open = true;
    };
    showResultScreen('win');
    expect(result.open).toBe(true);
  });
  it('adds the win class when the player wins', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const result = document.querySelector('.result-overlay__title');
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    showResultScreen('win');
    expect(result.classList.contains('result-overlay__title--win')).toBe(true);
  });
  it('adds the lose class when the player loses', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const result = document.querySelector('.result-overlay__title');
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    showResultScreen('gameover');
    expect(result.classList.contains('result-overlay__title--lose')).toBe(true);
  });
  it('displays the final score on the result screen', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const result = document.querySelector('.result-overlay__score');
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    showResultScreen('win', 150);
    expect(result.textContent).toBe('Final Score: 150');
  });
  it('displays the final score when the player loses', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const result = document.querySelector('.result-overlay__score');
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    showResultScreen('gameover', 250);
    expect(result.textContent).toBe('Final Score: 250');
  });
  it('prevents Escape from closing the result dialog', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p></dialog>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    showResultScreen('win', 150);
    const cancelEvent = new Event('cancel', { cancelable: true });
    resultDialog.dispatchEvent(cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
  });
  it('reopens the result dialog if the game is still over', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p></dialog>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    const state = {
      status: 'gameover',
      score: 100,
    };
    showResultScreen(state.status, state.score, state);
    resultDialog.open = false;
    resultDialog.dispatchEvent(new Event('close'));
    expect(resultDialog.open).toBe(true);
  });
  it('keeps the result dialog closed when the game is running', () => {
    document.body.innerHTML = `<dialog class="result-overlay">
    <h2 class="result-overlay__title"></h2>
    <p class="result-overlay__score"></p></dialog>
    <button class="result-overlay__btn" type="button">Restart</button>`;
    const resultDialog = document.querySelector('.result-overlay');
    resultDialog.showModal = () => {
      resultDialog.open = true;
    };
    const state = {
      status: 'gameover',
      score: 100,
    };
    showResultScreen(state.status, state.score, state);
    state.status = 'running';
    resultDialog.open = false;
    resultDialog.dispatchEvent(new Event('close'));
    expect(resultDialog.open).toBe(false);
  });
  it('focuses the Restart button when the result screen opens', () => {
    document.body.innerHTML = `
    <dialog class="result-overlay">
      <h2 class="result-overlay__title"></h2>
      <p class="result-overlay__score"></p>
      <button class="result-overlay__btn" type="button">Restart</button>
    </dialog>
  `;

    const resultDialog = document.querySelector('.result-overlay');
    const restartButton = document.querySelector('.result-overlay__btn');

    resultDialog.showModal = () => {
      resultDialog.open = true;
    };

    showResultScreen('gameover', 100);

    expect(document.activeElement).toBe(restartButton);
  });
});
