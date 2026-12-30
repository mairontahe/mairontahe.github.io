import { describe, expect, it } from 'vite-plus/test';
import {
  approach,
  densityForScroll,
  densityRange,
  fitSquare,
  isGliding,
  isOnScreen,
  nearestEdge,
  pickAnchor,
  pickMove,
  type Anchor,
  type SpotName,
} from './placement';

const anchor = (
  name: SpotName,
  top: number,
  size = 200,
  focus = false,
  sectionTop = top,
): Anchor => ({
  name,
  box: { left: 0, top, width: size, height: size },
  sectionTop,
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

describe('isGliding', () => {
  const target = { left: 200, top: 1900, side: 144 };

  it('is on its way while its position or size is off', () => {
    expect(isGliding({ ...target, top: 1400 }, target)).toBe(true);
    expect(isGliding({ ...target, left: 197 }, target)).toBe(true);
    expect(isGliding({ ...target, side: 192 }, target)).toBe(true);
  });

  it('has landed once within a pixel', () => {
    expect(isGliding(target, target)).toBe(false);
    expect(isGliding({ left: 200.4, top: 1899.5, side: 143.8 }, target)).toBe(false);
  });
});

describe('isOnScreen', () => {
  it('counts a box that is partly inside the viewport, but not one touching its edge', () => {
    expect(isOnScreen({ top: 950, height: 100 }, 1000)).toBe(true);
    expect(isOnScreen({ top: -50, height: 100 }, 1000)).toBe(true);
    expect(isOnScreen({ top: 1000, height: 100 }, 1000)).toBe(false);
    expect(isOnScreen({ top: -100, height: 100 }, 1000)).toBe(false);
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

  it('keeps the spot below the screen until its whole section has left the bottom', () => {
    const scrollingUp = (sectionTop: number) => [
      anchor('hero', -4000),
      anchor('contact', sectionTop + 500, 200, false, sectionTop),
    ];
    expect(pickAnchor(scrollingUp(600), 1000, 48)?.name).toBe('contact');
    expect(pickAnchor(scrollingUp(999), 1000, 48)?.name).toBe('contact');
    expect(pickAnchor(scrollingUp(1000), 1000, 48)?.name).toBe('hero');
  });

  it('moves into a visible focus spot', () => {
    expect(pickAnchor([...page, anchor('role-0', 600, 120, true)], 1000, 48)?.name).toBe('role-0');
  });

  it('ignores a focus spot that is off screen', () => {
    expect(pickAnchor([...page, anchor('role-0', -400, 120, true)], 1000, 48)?.name).toBe('hero');
  });

  it('skips spots too small for the cube', () => {
    expect(pickAnchor([...page, anchor('role-0', 600, 30, true)], 1000, 48)?.name).toBe('hero');
    expect(pickAnchor([anchor('hero', 0, 20)], 1000, 48)).toBeUndefined();
  });
});

describe('pickMove', () => {
  it('glides to every stop further down once either end is in view', () => {
    expect(pickMove('hero', 'about', false, true)).toBe('glide');
    expect(pickMove('about', 'experience', true, false)).toBe('glide');
    expect(pickMove('experience', 'contact', false, true)).toBe('glide');
    expect(pickMove('about', 'contact', false, true)).toBe('glide');
    expect(pickMove('experience', 'contact', false, false)).toBe('wait');
  });

  it('glides back from About to the opening screen', () => {
    expect(pickMove('about', 'hero', false, true)).toBe('glide');
    expect(pickMove('about', 'role-0', true, true)).toBe('glide');
    expect(pickMove('about', 'hero', false, false)).toBe('wait');
  });

  it('goes back up from later stops only while the cube is off screen', () => {
    expect(pickMove('contact', 'experience', true, true)).toBe('wait');
    expect(pickMove('contact', 'experience', false, false)).toBe('jump');
    expect(pickMove('experience', 'about', false, true)).toBe('jump');
    expect(pickMove('contact', 'hero', false, true)).toBe('jump');
  });

  it('glides in and out of expanded roles on the opening screen', () => {
    expect(pickMove('hero', 'role-0', true, true)).toBe('glide');
    expect(pickMove('role-0', 'hero', true, true)).toBe('glide');
  });
});

describe('nearestEdge', () => {
  it('moves a far away cube to just outside the screen and leaves a visible one alone', () => {
    expect(nearestEdge(-4000, 200, 1000)).toBe(-200);
    expect(nearestEdge(4000, 200, 1000)).toBe(1000);
    expect(nearestEdge(300, 200, 1000)).toBe(300);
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
