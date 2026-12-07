import { describe, expect, it } from 'vite-plus/test';
import { rampedRate } from './slowdown';

describe('rampedRate', () => {
  it('starts at the current rate and ends at the target', () => {
    expect(rampedRate(1, 0.2, 0, 800)).toBe(1);
    expect(rampedRate(1, 0.2, 800, 800)).toBe(0.2);
    expect(rampedRate(1, 0.2, 5000, 800)).toBe(0.2);
  });

  it('eases out, covering most of the change early', () => {
    const halfway = rampedRate(1, 0.2, 400, 800);
    expect(halfway).toBeLessThan(0.6);
    expect(halfway).toBeGreaterThan(0.2);
  });

  it('speeds back up the same way', () => {
    expect(rampedRate(0.2, 1, 400, 800)).toBeCloseTo(1 - rampedRate(1, 0.2, 400, 800) + 0.2);
  });

  it('jumps straight to the target without a duration', () => {
    expect(rampedRate(1, 0.2, 0, 0)).toBe(0.2);
  });
});
