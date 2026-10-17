import { tickSpawnProtection } from './respawn.js';

// One frame of game logic as a single pure call, so the order of the steps is fixed and testable
// in one place instead of living inside main.js. Spawn protection ticks first so the collision
// checks later in the frame see this frame's remaining protection, not last frame's.
export function stepGame(state, dt) {
  tickSpawnProtection(state, dt);
}
