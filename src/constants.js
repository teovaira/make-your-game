export const GRID_COLS = 13; // Super Bomberman is 13x11
export const GRID_ROWS = 11;
export const TILE_SIZE_PX = 40;
// Share of a tile that player/enemy contact uses, centred in the sprite's tile box. The drawn
// art fills about this much of the tile, so contact starts when the art touches rather than
// when the invisible tile edges do. Keep it in step with the sprite art size in style.css.
export const ENTITY_HITBOX_RATIO = 0.7;
// dt clamp so a stalled tab doesn't cause a physics jump. It also sets a speed ceiling:
// a clamped frame moves an entity speed * MAX_DELTA_MS in one step, and a step longer
// than a tile can skip past a wall that is only checked once per step. So speed has to
// stay under TILE_SIZE_PX / MAX_DELTA_MS, which any speed-up must respect.
export const MAX_DELTA_MS = 100;

export const BOMB_FUSE_MS = 3000; // StrategyWiki: 3.0s fuse — not the commonly-cited 2500
export const EXPLOSION_DURATION_MS = 500;

// Tuning values, not researched — no source pins an exact number, it's a feel decision.
// Retune once Phase 2 movement is testable in-browser; the speed * dt scaling won't change.
// Keep speed * MAX_DELTA_MS under TILE_SIZE_PX (see MAX_DELTA_MS).
export const PLAYER_SPEED = 0.15; // px/ms — crosses one 40px tile in ~267ms
export const ENEMY_SPEED = 0.1; // px/ms — ~400ms/tile, slower than the player by design

// A speed power-up adds this to player.speed (px/ms, +20% of the starting speed). It is not
// "+1": speed is in px/ms, so +1 would be nearly seven times the starting speed.
export const SPEED_UP_INCREMENT = 0.03;
// Ceiling for player.speed, kept under TILE_SIZE_PX / MAX_DELTA_MS (0.4) so a clamped frame
// can't carry the player through a wall. A guard rather than a gameplay limit: with one
// speedUp per level it is never reached, and it starts to matter if the increment or
// POWER_UP_COUNT is retuned.
export const PLAYER_MAX_SPEED = 0.3;

// Probability an eligible interior tile becomes soft during grid generation. The realized
// count can differ slightly from the roll in either direction: buildGrid forces one soft
// block if none were rolled (so an exit can be concealed) and reclaims soft blocks if too
// few walkable tiles are left for ENEMY_COUNT enemies.
export const SOFT_BLOCK_DENSITY = 0.6;

export const ENEMY_COUNT = 3; // one fixed level, so a single value instead of a 2-4 range

// Power-up types a soft block can conceal, in the order placement hands them out. Listing each
// type once and keeping POWER_UP_COUNT at the list length gives one of every kind per level.
export const POWER_UP_TYPES = Object.freeze(['bombUp', 'fireUp', 'speedUp']);

// Soft blocks that conceal a power-up. A feel decision, not researched. The realized count can
// be lower on a board with fewer soft blocks than this, since the exit's block never carries one.
export const POWER_UP_COUNT = 3;

// Player's starting tile. Also anchors the 3-tile spawn safe zone (this tile, one right,
// one down) that's excluded from soft-block placement and enemy spawns. That shape assumes
// a top-left spawn — moving this toward another corner puts the zone on border walls, so
// isInSpawnSafeZone would need reworking too.
export const PLAYER_SPAWN = Object.freeze({ row: 1, col: 1 });

// How long a respawned player can't be hurt by flames or enemies, long enough to step out of
// whatever killed them. A feel decision, not researched.
export const SPAWN_PROTECTION_MS = 2000;

export const DEFAULT_MAX_BOMBS = 1;
export const DEFAULT_BLAST_RADIUS = 1; // tile
export const DEFAULT_LIVES = 3; // classic max is 9; this is the starting count

export const STAGE_TIME_LIMIT_MS = 200000; // ~200s, a convention rather than a fixed rule

// Two-tier scoring (walker/chaser) instead of the original's four-tier 100/200/400/800.
export const ENEMY_POINTS = Object.freeze({
  walker: 100,
  chaser: 200,
});

// AI-type registry, kept separate from ENEMY_POINTS (a scoring table). Every AI type needs a
// score entry, because a kill adds ENEMY_POINTS[aiType] and a missing one would make the score
// NaN. ENEMY_POINTS may still hold entries for types not listed here.
export const ENEMY_AI_TYPES = Object.freeze(['walker', 'chaser']);

// Chance, per tile decision, that a chaser walks at random instead of chasing. A pure greedy
// chase can circle forever inside a wide pocket whose exit points away from the player; some
// randomness breaks that. Decisions where no chase step is open or allowed also walk at random,
// so a chaser's real share of random walking is at least this. Kept low so a chaser still reads
// as one. A feel decision, not researched.
export const CHASER_WANDER_CHANCE = 0.2;

// Arrows + WASD both bound; Space for bomb; Escape for pause, so the pause menu is always
// reachable mid-play. Keyed by KeyboardEvent.code, the physical key, not event.key, the typed
// character: on a Greek layout the WASD positions type Greek letters, and on AZERTY the W and A
// positions type Z and Q, so matching typed characters would break some or all of WASD.
export const KEY_BINDINGS = Object.freeze({
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  Space: 'bomb',
  Escape: 'pause',
});
