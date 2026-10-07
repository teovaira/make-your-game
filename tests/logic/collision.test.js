import { describe, it, expect } from 'vitest';
import { isColliding } from '../../src/logic/collision.js';

describe('isColliding', () => {
  it('returns true when two rects overlap', () => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x: 20, y: 20, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(true);
  });

  it('returns false when two rects are apart', () => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x: 100, y: 100, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  it('returns false when the second rect lies entirely to the left of the first', () => {
    const a = { x: 100, y: 0, width: 40, height: 40 };
    const b = { x: 0, y: 0, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  it('returns false when the rects overlap on x but the second lies entirely below the first', () => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x: 0, y: 100, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  it('returns false when the rects overlap on x but the second lies entirely above the first', () => {
    const a = { x: 0, y: 100, width: 40, height: 40 };
    const b = { x: 0, y: 0, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  // Entities on neighbouring tiles sit edge to edge, so sharing a border must not count as
  // contact or a player would die next to an enemy.
  it.each([
    ['right', { x: 40, y: 0 }],
    ['left', { x: -40, y: 0 }],
    ['bottom', { x: 0, y: 40 }],
    ['top', { x: 0, y: -40 }],
  ])('returns false when the second rect only touches the %s edge', (_side, { x, y }) => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x, y, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });
});
