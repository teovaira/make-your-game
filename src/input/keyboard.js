import { KEY_BINDINGS } from '../constants.js';

// Seeded with all six actions so the shape never changes at runtime. Whoever reads this object
// (getKeysPressed, onChange) would otherwise see undefined for an action until its first press,
// and growing the object mid-game forces the engine to rebuild its hidden class.
const keysPressed = {
  up: false,
  down: false,
  left: false,
  right: false,
  bomb: false,
  pause: false,
};

// Actions are derived from the physical keys held rather than toggled per event: two keys
// can map to one action (KeyW and ArrowUp), and releasing one must not clear an action the
// other is still holding.
const heldKeys = new Set();

// Set on a not-held to held change and cleared when read, so a one-shot action fires once per
// press however many frames the key stays down, and a tap between two frames is not lost.
// Only the one-shot actions: movement is held state, read through getHeldDirection().
const pendingPresses = {
  bomb: false,
  pause: false,
};

const DIRECTIONS = ['up', 'down', 'left', 'right'];

// Kept as a variable updated by the key handlers, not derived in getHeldDirection, so the
// per-frame read does not iterate the Set and allocate an iterator.
let heldDirection = null;

let onKeysChanged = () => {};

function isActionHeld(action) {
  for (const key of heldKeys) {
    if (KEY_BINDINGS[key] === action) return true;
  }
  return false;
}

// Runs only from the key and blur handlers, never per frame, so polling stays allocation-free.
// Notifying only on a real change keeps OS key-repeat, and a second key bound to an action
// that is already held, from looking like a fresh press to edge-triggered consumers.
//
// `isFreshPress` is false for an OS key-repeat: the key still counts as held (so movement
// recovers after a blur), but it must not arm a one-shot press. A repeat can reach here for a
// key the game never saw go down, such as Escape pressed inside a dialog that has since closed.
function recomputeKeysPressed(isFreshPress = false) {
  // A Set iterates in insertion order, so the last matching key is the one pressed most recently.
  heldDirection = null;
  for (const key of heldKeys) {
    if (DIRECTIONS.includes(KEY_BINDINGS[key])) heldDirection = KEY_BINDINGS[key];
  }
  let changed = false;
  for (const action of Object.keys(keysPressed)) {
    const isHeld = isActionHeld(action);
    if (keysPressed[action] !== isHeld) {
      if (isHeld && isFreshPress && Object.hasOwn(pendingPresses, action)) {
        pendingPresses[action] = true;
      }
      keysPressed[action] = isHeld;
      changed = true;
    }
  }
  if (changed) onKeysChanged(keysPressed);
}

// preventDefault exists to stop the page scrolling under the player, so it applies only to
// the keys that scroll. Escape is bound too, but cancelling it would stop the pause dialog's
// native Escape-to-close from firing.
const SCROLLING_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

// Matched on event.code, the physical key: unlike event.key it does not change with Shift,
// CapsLock or the keyboard layout, so a keyup always arrives under the same name as its keydown.
function handleKeyDown(event) {
  // An open dialog owns the keyboard: Space has to reach its focused button to activate it,
  // and Escape has to reach the dialog to close it. Optional chaining because the target can
  // be the window or document, which have no closest().
  if (event.target?.closest?.('dialog[open]')) return;
  const key = event.code;
  if (!KEY_BINDINGS[key]) return;
  if (SCROLLING_KEYS.has(key)) event.preventDefault();
  heldKeys.add(key);
  recomputeKeysPressed(!event.repeat);
}

function handleKeyUp(event) {
  const key = event.code;
  if (!KEY_BINDINGS[key]) return;
  heldKeys.delete(key);
  recomputeKeysPressed();
}

// The browser stops sending keyup once focus leaves the window, so a key held during an
// alt-tab would stay in heldKeys and keep the player walking until that key is next released.
function handleBlur() {
  heldKeys.clear();
  recomputeKeysPressed();
}

let isBound = false;

/**
 * Starts tracking the keyboard. Call once at startup.
 *
 * `onChange(keys)` runs after any action's pressed state changes, with the same live object
 * `getKeysPressed()` returns; treat it as read-only. Key repeat, or pressing a second key
 * bound to an action that is already held, does not call it.
 *
 * A call does not say which action changed: pressing an arrow while Space is held calls it
 * with `bomb` still true. So `onChange` is not a "bomb was just pressed" signal; read
 * `consumePress('bomb')` and `consumePress('pause')` for that, since acting on `keys.bomb`
 * whenever `onChange` runs would drop a bomb on every direction change while Space is down.
 *
 * It also keeps running while the game is paused or over, so check the game status before
 * acting on a key. A press made then stays pending until `consumePress` reads it, so read
 * it every frame and discard the result when the game is not running.
 *
 * Throws a TypeError if `onChange` is not a function or if it was already called.
 */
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

/**
 * Which actions are held right now: `{ up, down, left, right, bomb, pause }`, all booleans,
 * keyed by action rather than by physical key, so the W key and ArrowUp both set `up`.
 *
 * Returned by reference, never copied: a caller polling this every frame would otherwise get a
 * fresh object each time, which is garbage in the hot path. Read it, never write to it.
 */
export function getKeysPressed() {
  return keysPressed;
}

/**
 * True once per fresh press of `action`, then false until the key is released and pressed again.
 * Only `bomb` and `pause` are tracked; held movement is read through `getHeldDirection()`.
 * Throws a TypeError for any other action, so a typo fails loudly instead of reading as no press.
 *
 * A press stays pending until it is read, including one made while the game is paused or over;
 * read it every frame and ignore the result when the game is not running, or it fires late.
 */
export function consumePress(action) {
  // Own-property check, not a truthiness check on the lookup: 'constructor' or 'toString'
  // would otherwise read a truthy inherited function and report a press that never happened.
  if (!Object.hasOwn(pendingPresses, action)) {
    throw new TypeError(`consumePress does not track the action: ${action}`);
  }
  const wasPressed = pendingPresses[action];
  pendingPresses[action] = false;
  return wasPressed;
}

/**
 * The direction key pressed most recently among those still held, or null when none is held.
 * `moveEntity` takes a single direction, so this resolves several held arrows into one.
 *
 * Read it every frame rather than caching it from `onChange`: the held direction can change
 * without any action's pressed state changing (hold W and D, then press ArrowUp).
 */
export function getHeldDirection() {
  return heldDirection;
}
