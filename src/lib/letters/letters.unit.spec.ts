import { describe, expect, it } from 'vite-plus/test';
import { atDensity, cubeLattice, type Voxel } from '../voxels/voxels';
import { carveLetters, glyphM, glyphT, type Glyph } from './letters';

const draw = (glyph: Glyph) => glyph.map((row) => row.map((cell) => (cell ? '#' : '.')).join(''));

/** The silhouette seen along an axis: which (row, column) cells have any cube. */
function silhouette(voxels: Voxel[], size: number, axis: 'x' | 'z'): string[] {
  const offset = (size - 1) / 2;
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  for (const {
    position: [x, y, z],
  } of voxels) {
    const row = size - 1 - Math.round(y + offset);
    const column = Math.round((axis === 'x' ? z : x) + offset);
    grid[row]![column] = true;
  }
  return draw(grid);
}

describe('glyphs', () => {
  it('draws an M', () => {
    expect(draw(glyphM(5))).toEqual(['#...#', '##.##', '#.#.#', '#...#', '#...#']);
  });

  it('draws letters inside a margin', () => {
    expect(draw(glyphM(7, 1))).toEqual([
      '.......',
      '.#...#.',
      '.##.##.',
      '.#.#.#.',
      '.#...#.',
      '.#...#.',
      '.......',
    ]);
    expect(draw(glyphT(7, 1))).toEqual([
      '.......',
      '.#####.',
      '...#...',
      '...#...',
      '...#...',
      '...#...',
      '.......',
    ]);
  });

  it('draws a T with a two-cell stem on even grids', () => {
    expect(draw(glyphT(6))).toEqual(['######', '..##..', '..##..', '..##..', '..##..', '..##..']);
  });
});

describe('carveLetters in hollow mode', () => {
  const sides = (size: number) => ({ x: glyphM(size, 1), z: glyphT(size, 1) });
  const holes = (glyph: Glyph) => draw(glyph.map((row) => row.map((cell) => !cell)));

  it.each([6, 7])('cuts M and T as see-through letters into a %i-wide block', (size) => {
    const lattice = cubeLattice(size, { seed: 3, accent: 0, glass: 1 });
    const carved = carveLetters(lattice, size, sides(size), 1, 'hollow');
    for (const voxels of [carved, atDensity(carved, 0)]) {
      expect(silhouette(voxels, size, 'x')).toEqual(holes(glyphM(size, 1)));
      expect(silhouette(voxels, size, 'z')).toEqual(holes(glyphT(size, 1)));
    }
    expect(atDensity(carved, 0).every((voxel) => !voxel.glass)).toBe(true);
  });
});

describe('carveLetters', () => {
  const sides = (size: number) => ({ x: glyphM(size), z: glyphT(size) });

  it.each([5, 6])('shows M along x and T along z on a %i-wide block', (size) => {
    const carved = carveLetters(cubeLattice(size, { seed: 3, accent: 0 }), size, sides(size), 1);
    expect(silhouette(carved, size, 'x')).toEqual(draw(glyphM(size)));
    expect(silhouette(carved, size, 'z')).toEqual(draw(glyphT(size)));
  });

  it('keeps both letters whole at any density and never makes their core see-through', () => {
    const size = 6;
    const lattice = cubeLattice(size, { seed: 3, accent: 0, glass: 1 });
    const carved = carveLetters(lattice, size, sides(size), 1);
    const sparse = atDensity(carved, 0);
    expect(silhouette(sparse, size, 'x')).toEqual(draw(glyphM(size)));
    expect(silhouette(sparse, size, 'z')).toEqual(draw(glyphT(size)));
    expect(sparse.every((voxel) => !voxel.glass)).toBe(true);
  });
});
