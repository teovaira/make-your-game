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
});
