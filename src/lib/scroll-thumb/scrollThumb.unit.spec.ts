import { describe, expect, it } from 'vite-plus/test';
import { scrollThumb } from './scrollThumb';

describe('scrollThumb', () => {
  it('is absent when the content fits', () => {
    expect(scrollThumb(0, 200, 200)).toBeNull();
    expect(scrollThumb(0, 200, 201)).toBeNull();
    expect(scrollThumb(0, 0, 100)).toBeNull();
  });

  it('covers the visible share and travels the whole track', () => {
    expect(scrollThumb(0, 200, 800)).toEqual({ size: 0.25, start: 0 });
    expect(scrollThumb(300, 200, 800)).toEqual({ size: 0.25, start: 0.375 });
    expect(scrollThumb(600, 200, 800)).toEqual({ size: 0.25, start: 0.75 });
  });

  it('stays on the track while the browser bounces past an end', () => {
    expect(scrollThumb(-40, 200, 800)?.start).toBe(0);
    expect(scrollThumb(640, 200, 800)?.start).toBe(0.75);
  });

  it('keeps a visible size for very long content', () => {
    expect(scrollThumb(0, 100, 10000)?.size).toBe(0.1);
  });
});
