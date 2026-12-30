import { describe, expect, it } from 'vite-plus/test';
import type { CubePalette } from '../voxels/draw';
import { identity, turnBy } from '../voxels/rotation';
import { samePicture, type Picture } from './redraw';

const palette: CubePalette = { shadow: [0, 0, 0], lit: [9, 9, 9], accent: [0, 0, 9], edge: 'red' };
const drawn: Picture = { orientation: identity, faces: [], palette, pixels: 384, lineWidth: 1 };

describe('samePicture', () => {
  it('draws the first picture', () => {
    expect(samePicture(null, drawn)).toBe(false);
  });

  it('skips a picture equal to the one drawn', () => {
    expect(samePicture(drawn, { ...drawn, orientation: turnBy(identity, 0, 0) })).toBe(true);
  });

  it('redraws when the faces, colours, size or line width change', () => {
    expect(samePicture(drawn, { ...drawn, faces: [] })).toBe(false);
    expect(samePicture(drawn, { ...drawn, palette: { ...palette } })).toBe(false);
    expect(samePicture(drawn, { ...drawn, pixels: 400 })).toBe(false);
    expect(samePicture(drawn, { ...drawn, lineWidth: 1.5 })).toBe(false);
  });

  it('redraws the slow idle turn on every frame, at the smallest size and fast screens', () => {
    const step = (Math.PI * 2) / 45 / 240;
    const next = { ...drawn, pixels: 18, orientation: turnBy(identity, step, 0) };
    expect(samePicture({ ...drawn, pixels: 18 }, next)).toBe(false);
  });

  it('ignores turning too slight to change a pixel', () => {
    expect(samePicture(drawn, { ...drawn, orientation: turnBy(identity, 1e-9, 0) })).toBe(true);
  });
});
