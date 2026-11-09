import { describe, it, expect, vi } from 'vitest';
import { showResultScreen, resetResultScreen } from '../../src/render/resultScreen.js';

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
  it('does not register duplicate cancel and close listeners', () => {
    document.body.innerHTML = `
      <dialog class="result-overlay">
        <h2 class="result-overlay__title"></h2>
        <p class="result-overlay__score"></p>
        <button class="result-overlay__btn" type="button">Restart</button>
      </dialog>
    `;

    const state = { status: 'gameover' };
    const dialog = document.querySelector('.result-overlay');

    dialog.showModal = vi.fn(() => {
      dialog.open = true;
    });

    const addListenerSpy = vi.spyOn(dialog, 'addEventListener');

    showResultScreen('gameover', 100, state);
    showResultScreen('gameover', 200, state);

    const cancelListeners = addListenerSpy.mock.calls.filter(
      ([eventName]) => eventName === 'cancel'
    );

    const closeListeners = addListenerSpy.mock.calls.filter(([eventName]) => eventName === 'close');

    expect(cancelListeners.length).toBeLessThanOrEqual(1);
    expect(closeListeners.length).toBeLessThanOrEqual(1);

    const cancelEvent = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancelEvent);

    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(typeof dialog.onclose).toBe('function');
  });

  it('does not reopen the result dialog after restart', () => {
    document.body.innerHTML = `
      <dialog class="result-overlay">
        <h2 class="result-overlay__title"></h2>
        <p class="result-overlay__score"></p>
        <button class="result-overlay__btn" type="button">Restart</button>
      </dialog>
    `;

    const oldState = { status: 'gameover' };
    const newState = { status: 'running' };
    const dialog = document.querySelector('.result-overlay');

    dialog.showModal = vi.fn(() => {
      dialog.open = true;
    });

    showResultScreen('gameover', 100, oldState);

    // Restart replaces the game state with a new running state.
    expect(newState.status).toBe('running');

    resetResultScreen();

    dialog.open = false;
    dialog.showModal.mockClear();

    dialog.dispatchEvent(new Event('close'));

    expect(dialog.showModal).not.toHaveBeenCalled();
    expect(dialog.open).toBe(false);
  });

  it('removes the previous result title class when the outcome changes', () => {
    document.body.innerHTML = `
      <dialog class="result-overlay">
        <h2 class="result-overlay__title"></h2>
        <p class="result-overlay__score"></p>
        <button class="result-overlay__btn" type="button">Restart</button>
      </dialog>
    `;

    const state = { status: 'gameover' };
    const dialog = document.querySelector('.result-overlay');
    const title = document.querySelector('.result-overlay__title');

    dialog.showModal = vi.fn(() => {
      dialog.open = true;
    });

    showResultScreen('gameover', 100, state);

    expect(title.classList.contains('result-overlay__title--lose')).toBe(true);

    state.status = 'win';
    showResultScreen('win', 200, state);

    expect(title.classList.contains('result-overlay__title--win')).toBe(true);
    expect(title.classList.contains('result-overlay__title--lose')).toBe(false);
  });
});
