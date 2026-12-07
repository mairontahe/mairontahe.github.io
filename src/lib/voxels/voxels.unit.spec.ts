import { describe, expect, it } from 'vite-plus/test';
import {
  atDensity,
  cubeLattice,
  exposedFaces,
  rotate,
  seededRandom,
  standOnCorner,
  type Voxel,
} from './voxels';

const cube = (...positions: [number, number, number][]): Voxel[] =>
  positions.map((position) => ({ position, accent: false, threshold: 0, glass: false }));

describe('exposedFaces', () => {
  it('shows all six faces of a lone cube', () => {
    expect(exposedFaces(cube([0, 0, 0]))).toHaveLength(6);
  });

  it('hides the two faces where neighbouring cubes touch', () => {
    expect(exposedFaces(cube([0, 0, 0], [1, 0, 0]))).toHaveLength(10);
  });

  it('keeps solid faces behind a glass cube, which hides nothing', () => {
    const [solid, glass] = cube([0, 0, 0], [1, 0, 0]);
    const faces = exposedFaces([solid!, { ...glass!, glass: true }]);
    // Solid cube shows all 6 faces; the glass cube skips the face it shares with the solid one.
    expect(faces.filter((face) => !face.glass)).toHaveLength(6);
    expect(faces.filter((face) => face.glass)).toHaveLength(5);
  });

  it('shows only the outer skin of a solid block', () => {
    const solid = atDensity(cubeLattice(3, { seed: 1, accent: 0 }), 1);
    expect(solid).toHaveLength(27);
    expect(exposedFaces(solid)).toHaveLength(54);
  });

  it('places each face half a unit out from its cube, with four corners on that plane', () => {
    const [top] = exposedFaces(cube([0, 0, 0])).filter((face) => face.normal[1] === 1);
    expect(top?.center).toEqual([0, 0.5, 0]);
    expect(top?.corners.every((corner) => corner[1] === 0.5)).toBe(true);
  });
});

describe('cubeLattice and atDensity', () => {
  const lattice = cubeLattice(6, { seed: 7, accent: 0.05 });

  it('gives the same lattice for the same seed', () => {
    expect(cubeLattice(6, { seed: 7, accent: 0.05 })).toEqual(lattice);
  });

  it('holds every position of the block, centred on the origin', () => {
    expect(lattice).toHaveLength(216);
    expect(lattice.every(({ position }) => position.every((value) => Math.abs(value) <= 2.5))).toBe(
      true,
    );
  });

  it('shows everything at full density and nothing at zero', () => {
    expect(atDensity(lattice, 1)).toHaveLength(216);
    expect(atDensity(lattice, 0)).toHaveLength(0);
  });

  it('only removes cubes as the density falls, never adds different ones', () => {
    const dense = new Set(atDensity(lattice, 0.75));
    const sparse = atDensity(lattice, 0.3);
    expect(sparse.length).toBeLessThan(dense.size);
    expect(sparse.every((voxel) => dense.has(voxel))).toBe(true);
  });

  it('fills roughly the requested share of positions', () => {
    const share = atDensity(cubeLattice(12, { seed: 2, accent: 0 }), 0.5).length / 12 ** 3;
    expect(share).toBeGreaterThan(0.45);
    expect(share).toBeLessThan(0.55);
  });
});

describe('seededRandom', () => {
  it('returns numbers from zero up to one', () => {
    const random = seededRandom(42);
    const values = Array.from({ length: 100 }, random);
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
  });
});

describe('rotate', () => {
  it('leaves points alone with no spin or tilt', () => {
    expect(rotate([1, 2, 3], 0, 0)).toEqual([1, 2, 3]);
  });

  it('tips the top towards the viewer when tilted', () => {
    const [, , z] = rotate([0, 1, 0], 0, Math.PI / 6);
    expect(z).toBeGreaterThan(0);
  });

  it('keeps distances from the centre', () => {
    const [x, y, z] = rotate([1, 2, 3], 1.1, 0.4);
    expect(Math.hypot(x, y, z)).toBeCloseTo(Math.hypot(1, 2, 3));
  });
});

describe('standOnCorner', () => {
  it('turns the block so one corner points straight up', () => {
    const [top] = standOnCorner(exposedFaces(cube([0, 0, 0])))
      .flatMap((face) => face.corners)
      .sort((a, b) => b[1] - a[1]);
    expect(top?.[0]).toBeCloseTo(0);
    expect(top?.[1]).toBeCloseTo(Math.sqrt(3) / 2);
    expect(top?.[2]).toBeCloseTo(0);
  });

  it('keeps face normals at unit length', () => {
    for (const face of standOnCorner(exposedFaces(cube([0, 0, 0])))) {
      expect(Math.hypot(...face.normal)).toBeCloseTo(1);
    }
  });
});
