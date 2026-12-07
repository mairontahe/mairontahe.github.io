import { describe, expect, it } from 'vite-plus/test';
import { parallaxShift } from './parallax';

describe('parallaxShift', () => {
  it('leaves the image centred when the frame is in the middle of the viewport', () => {
    expect(parallaxShift(300, 200, 800, 0.1, 50)).toBe(0);
  });

  it('raises the image while the frame is below the middle and lowers it above', () => {
    expect(parallaxShift(500, 200, 800, 0.1, 50)).toBe(-20);
    expect(parallaxShift(100, 200, 800, 0.1, 50)).toBe(20);
  });

  it('makes the image lag the scroll by the factor', () => {
    const before = parallaxShift(400, 200, 800, 0.1, 50);
    const after = parallaxShift(300, 200, 800, 0.1, 50);
    // The frame moved up 100px; the image inside moved down 10px, so it rose only 90px.
    expect(after - before).toBeCloseTo(10);
  });

  it('never shifts past the spare image', () => {
    expect(parallaxShift(2000, 200, 800, 0.1, 50)).toBe(-50);
    expect(parallaxShift(-2000, 200, 800, 0.1, 50)).toBe(50);
    expect(parallaxShift(500, 200, 800, 0.1, -5)).toBe(0);
  });
});
