import { describe, expect, it } from 'vite-plus/test';
import { landingTop } from './landing';

const base = { natural: 1000, contentTop: 1180, viewport: 900, header: 72, gap: 24 };

describe('landingTop', () => {
  it('lands as usual when the key row is already in view', () => {
    expect(landingTop({ ...base, endBottom: 1800 })).toBe(1000);
  });

  it('scrolls just far enough to show the key row', () => {
    expect(landingTop({ ...base, endBottom: 1920 })).toBe(1044);
  });

  it('lands as usual when the window cannot show both the content and the key row', () => {
    expect(landingTop({ ...base, endBottom: 2100 })).toBe(1000);
  });
});
