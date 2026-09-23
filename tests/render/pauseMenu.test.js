import { test, expect, vi } from 'vitest';
import { showPauseOverlay, hidePauseOverlay } from '../../src/render/pauseMenu.js';
test('opens the pause overlay', () => {
  document.body.innerHTML = `<dialog class="pause-overlay"></dialog>`;
  const pauseElement = document.querySelector('.pause-overlay');
  pauseElement.showModal = vi.fn();
  showPauseOverlay();
  expect(pauseElement.showModal).toHaveBeenCalled();
});
test('closes the pause overlay', () => {
  document.body.innerHTML = `<dialog class="pause-overlay"></dialog>`;
  const pauseElement = document.querySelector('.pause-overlay');
  pauseElement.close = vi.fn();
  hidePauseOverlay();
  expect(pauseElement.close).toHaveBeenCalled();
});
