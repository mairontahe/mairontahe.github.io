import { describe, expect, it } from 'vite-plus/test';
import { canvasPixels, hexToRgb } from './draw';

describe('canvasPixels', () => {
  it('matches the shown size at the screen density, rounded up to the step', () => {
    expect(canvasPixels(192, 3)).toBe(576);
    expect(canvasPixels(190, 2)).toBe(384);
    expect(canvasPixels(100, 1, 1)).toBe(100);
  });

  it('caps the density at three and treats lower densities as one', () => {
    expect(canvasPixels(100, 4, 1)).toBe(300);
    expect(canvasPixels(100, 0.5, 1)).toBe(100);
  });

  it('never returns an empty buffer', () => {
    expect(canvasPixels(0, 2)).toBe(16);
    expect(canvasPixels(-5, 2)).toBe(16);
  });
});

describe('hexToRgb', () => {
  it('reads #rrggbb and falls back otherwise', () => {
    expect(hexToRgb(' #1a3761 ', [0, 0, 0])).toEqual([26, 55, 97]);
    expect(hexToRgb('black', [1, 2, 3])).toEqual([1, 2, 3]);
  });
});
