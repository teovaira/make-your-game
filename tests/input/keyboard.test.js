import { beforeEach, expect, test, vi } from 'vitest';

// Each test needs a clean module instance: keyboard.js's key state lives at module scope
// (ROADMAP §4.3), and a previous test's window listeners are never torn down. resetModules()
// gives a fresh module/state pair instead of requiring an unbind API.
let bindKeyboardListeners;
let getKeysPressed;

beforeEach(async () => {
  vi.resetModules();
  ({ bindKeyboardListeners, getKeysPressed } = await import('../../src/input/keyboard.js'));
});

test('pressing a bound key marks its action as pressed', () => {
  bindKeyboardListeners(() => {});

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

  expect(getKeysPressed().up).toBe(true);
});
