import { KEY_BINDINGS } from '../constants.js';

// Seeded with all six actions so the shape never changes at runtime. The loop polls this
// object every frame: a key added on first press would read as undefined until then, and
// growing the object mid-game forces the engine to rebuild its hidden class.
const keysPressed = {
  up: false,
  down: false,
  left: false,
  right: false,
  bomb: false,
  pause: false,
};

function handleKeyDown(event) {
  const action = KEY_BINDINGS[event.key];
  if (action) keysPressed[action] = true;
}

function handleKeyUp(event) {
  const action = KEY_BINDINGS[event.key];
  if (action) keysPressed[action] = false;
}

export function bindKeyboardListeners(_onChange) {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
}

// Returned by reference, never copied: the loop calls this once per frame, and handing back
// a fresh object each time would allocate garbage in the hot path.
export function getKeysPressed() {
  return keysPressed;
}
