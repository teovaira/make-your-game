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

// Actions are derived from the physical keys held rather than toggled per event: two keys
// can map to one action (w and ArrowUp), and releasing one must not clear an action the
// other is still holding.
const heldKeys = new Set();

let onKeysChanged = () => {};

function isActionHeld(action) {
  for (const key of heldKeys) {
    if (KEY_BINDINGS[key] === action) return true;
  }
  return false;
}

// Runs only on key events, never per frame, so the loop's polling stays allocation-free.
// Notifying only on a real change keeps OS key-repeat, and a second key bound to an action
// that is already held, from looking like a fresh press to edge-triggered consumers.
function recomputeKeysPressed() {
  let changed = false;
  for (const action of Object.keys(keysPressed)) {
    const isHeld = isActionHeld(action);
    if (keysPressed[action] !== isHeld) {
      keysPressed[action] = isHeld;
      changed = true;
    }
  }
  if (changed) onKeysChanged(keysPressed);
}

// Shift or CapsLock changes event.key for letters ('w' becomes 'W'), but KEY_BINDINGS only
// lists the lowercase form. Named keys like 'ArrowUp' are longer than one character, so they
// pass through untouched.
function normalizeKey(key) {
  return key.length === 1 ? key.toLowerCase() : key;
}

// preventDefault exists to stop the page scrolling under the player, so it applies only to
// the keys that scroll. Escape is bound too, but cancelling it would stop the pause dialog's
// native Escape-to-close from firing.
const SCROLLING_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ']);

function handleKeyDown(event) {
  const key = normalizeKey(event.key);
  if (!KEY_BINDINGS[key]) return;
  if (SCROLLING_KEYS.has(key)) event.preventDefault();
  heldKeys.add(key);
  recomputeKeysPressed();
}

function handleKeyUp(event) {
  const key = normalizeKey(event.key);
  if (!KEY_BINDINGS[key]) return;
  heldKeys.delete(key);
  recomputeKeysPressed();
}

// The browser stops sending keyup once focus leaves the window, so a key held during an
// alt-tab would stay in heldKeys and keep the player walking until that key is pressed again.
function handleBlur() {
  heldKeys.clear();
  recomputeKeysPressed();
}

let isBound = false;

export function bindKeyboardListeners(onChange) {
  // Checked here rather than left to fail on the first key press, where the error would come
  // from inside an event handler, after state had already changed, far from the bad call.
  if (typeof onChange !== 'function') {
    throw new TypeError('bindKeyboardListeners requires an onChange function');
  }
  // Re-adding the same handlers is a no-op for the DOM, so the danger of a second call is the
  // callback: it would silently replace the first caller's onChange. The check runs before the
  // assignment below so a refused call can't do that on its way to throwing.
  if (isBound) throw new TypeError('bindKeyboardListeners was already called');
  isBound = true;
  onKeysChanged = onChange;
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);
}

// Returned by reference, never copied: the loop calls this once per frame, and handing back
// a fresh object each time would allocate garbage in the hot path.
export function getKeysPressed() {
  return keysPressed;
}
