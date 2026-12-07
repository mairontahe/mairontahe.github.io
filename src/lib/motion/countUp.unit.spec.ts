import { describe, expect, it } from 'vite-plus/test';
import { countUpValue, easeOutCubic } from './countUp';

describe('easeOutCubic', () => {
  it('starts at zero and ends at one', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
  });

  it('clamps progress outside the zero to one range', () => {
    expect(easeOutCubic(-2)).toBe(0);
    expect(easeOutCubic(3)).toBe(1);
  });

  it('moves faster at the start than at the end', () => {
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
  });
});

describe('countUpValue', () => {
  it('counts from zero to the target', () => {
    expect(countUpValue(90, 0, 1000)).toBe(0);
    expect(countUpValue(90, 1000, 1000)).toBe(90);
    expect(countUpValue(90, 5000, 1000)).toBe(90);
  });

  it('returns whole numbers part way through', () => {
    expect(Number.isInteger(countUpValue(90, 333, 1000))).toBe(true);
  });

  it('jumps to the target when there is no duration', () => {
    expect(countUpValue(42, 0, 0)).toBe(42);
  });

  it('shows zero for missing, negative or non-finite targets', () => {
    expect(countUpValue(Number.NaN, 500, 1000)).toBe(0);
    expect(countUpValue(Number.POSITIVE_INFINITY, 500, 1000)).toBe(0);
    expect(countUpValue(-5, 500, 1000)).toBe(0);
  });
});
