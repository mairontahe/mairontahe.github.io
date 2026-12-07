import { describe, expect, it } from 'vite-plus/test';
import { invertTransform } from './flip';

describe('invertTransform', () => {
  it('moves an element back to where it was', () => {
    expect(
      invertTransform({ left: 10, top: 50, width: 100 }, { left: 30, top: 20, width: 100 }, false),
    ).toBe('translate(-20px, 30px) scale(1)');
  });

  it('scales back to the old width when asked', () => {
    expect(
      invertTransform({ left: 0, top: 0, width: 100 }, { left: 0, top: 0, width: 200 }, true),
    ).toBe('translate(0px, 0px) scale(0.5)');
  });

  it('keeps the size when not scaling or when the new width is zero', () => {
    expect(
      invertTransform({ left: 0, top: 0, width: 100 }, { left: 0, top: 0, width: 0 }, true),
    ).toBe('translate(0px, 0px) scale(1)');
  });
});
