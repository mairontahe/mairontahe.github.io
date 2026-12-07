import { describe, expect, it } from 'vite-plus/test';
import {
  approach,
  densityForScroll,
  densityRange,
  fitSquare,
  pickAnchor,
  type Anchor,
} from './placement';

const anchor = (name: string, top: number, size = 200, focus = false): Anchor => ({
  name,
  box: { left: 0, top, width: size, height: size },
  focus,
});

describe('fitSquare', () => {
  it('centres the largest square that fits the box', () => {
    expect(fitSquare({ left: 10, top: 20, width: 300, height: 100 }, 500)).toEqual({
      left: 110,
      top: 20,
      side: 100,
    });
  });

  it('never grows past the largest allowed size', () => {
    expect(fitSquare({ left: 0, top: 0, width: 800, height: 800 }, 300).side).toBe(300);
  });

  it('gives an empty square for an empty box', () => {
    expect(fitSquare({ left: 0, top: 0, width: 0, height: 40 }, 300).side).toBe(0);
  });
});

describe('pickAnchor', () => {
  const page = [anchor('hero', 100), anchor('about', 900), anchor('contact', 2400)];

  it('stays with the first spot at the top of the page', () => {
    expect(pickAnchor(page, 1000, 48)?.name).toBe('hero');
  });

  it('follows the reader to the last spot past the reading line', () => {
    const scrolled = [anchor('hero', -800), anchor('about', 300), anchor('contact', 1500)];
    expect(pickAnchor(scrolled, 1000, 48)?.name).toBe('about');
  });

  it('moves on to the next spot once the last one has scrolled off screen', () => {
    const between = [anchor('hero', -400), anchor('about', 700), anchor('contact', 2000)];
    expect(pickAnchor(between, 1000, 48)?.name).toBe('about');
  });

  it('stays with the last spot passed while no spot is on screen', () => {
    const gap = [anchor('hero', -1800), anchor('about', -600), anchor('contact', 1400)];
    expect(pickAnchor(gap, 1000, 48)?.name).toBe('about');
  });

  it('moves into a visible focus spot', () => {
    expect(pickAnchor([...page, anchor('role', 600, 120, true)], 1000, 48)?.name).toBe('role');
  });

  it('ignores a focus spot that is off screen', () => {
    expect(pickAnchor([...page, anchor('role', -400, 120, true)], 1000, 48)?.name).toBe('hero');
  });

  it('skips spots too small for the cube', () => {
    expect(pickAnchor([...page, anchor('role', 600, 30, true)], 1000, 48)?.name).toBe('hero');
    expect(pickAnchor([anchor('tiny', 0, 20)], 1000, 48)).toBeUndefined();
  });
});

describe('densityForScroll', () => {
  it('runs from the top density to the bottom density', () => {
    expect(densityForScroll(0)).toBeCloseTo(densityRange.top);
    expect(densityForScroll(1)).toBeCloseTo(densityRange.bottom);
  });

  it('thins out as the reader scrolls down', () => {
    expect(densityForScroll(0.7)).toBeLessThan(densityForScroll(0.3));
  });

  it('clamps overscroll and missing values', () => {
    expect(densityForScroll(-0.5)).toBeCloseTo(densityRange.top);
    expect(densityForScroll(1.5)).toBeCloseTo(densityRange.bottom);
    expect(densityForScroll(Number.NaN)).toBeCloseTo(densityRange.top);
  });
});

describe('approach', () => {
  it('stays put without time passing and closes in over time', () => {
    expect(approach(0, 100, 6, 0)).toBe(0);
    expect(approach(0, 100, 6, 0.5)).toBeGreaterThan(90);
    expect(approach(0, 100, 6, 0.5)).toBeLessThan(100);
  });
});
