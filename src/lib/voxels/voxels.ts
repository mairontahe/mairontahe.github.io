// A block of small cubes where each position is filled at random, after the "Scattered Cube
// Grid" pattern on bookofshapes.com, rebuilt here as real 3D geometry so it can turn. As there,
// `density` is the share of positions that hold a cube: 1 is a solid block, low values leave
// a sparse, floating arrangement. No pattern files from that site are used.

export type Vec3 = [number, number, number];

export type Voxel = {
  position: Vec3;
  /** Drawn in the accent colour instead of the base tones. */
  accent: boolean;
  /** The cube is shown while the density is above this value. */
  threshold: number;
  /** A see-through cube: drawn as a faint pane that does not hide the cubes behind it. */
  glass: boolean;
};

export type Face = {
  /** Unit vector pointing out of the face. */
  normal: Vec3;
  center: Vec3;
  corners: [Vec3, Vec3, Vec3, Vec3];
  accent: boolean;
  glass: boolean;
};

/** Unit normals of the six cube faces: +x, -x, +y, -y, +z, -z. */
export const directions: Vec3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

/** A small seeded random number generator, so the same seed always gives the same shape. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type LatticeOptions = {
  seed: number;
  /** Chance that a cube is an accent cube. */
  accent: number;
  /** Chance that a cube is see-through. */
  glass?: number;
};

/**
 * Every position of a `size`³ block, centred on the origin, each with a fixed random threshold.
 * The same lattice filtered at different densities thins out consistently instead of reshuffling.
 */
export function cubeLattice(size: number, { seed, accent, glass = 0 }: LatticeOptions): Voxel[] {
  const random = seededRandom(seed);
  const offset = (size - 1) / 2;
  const voxels: Voxel[] = [];
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      for (let z = 0; z < size; z++) {
        voxels.push({
          position: [x - offset, y - offset, z - offset],
          threshold: random(),
          accent: random() < accent,
          glass: random() < glass,
        });
      }
    }
  }
  return voxels;
}

/** The cubes shown at `density`, from 0 (none) to 1 (all). */
export function atDensity(lattice: Voxel[], density: number): Voxel[] {
  return lattice.filter((voxel) => voxel.threshold < density);
}

const key = ([x, y, z]: Vec3) => `${x},${y},${z}`;

/**
 * The faces not hidden by a neighbouring cube: the only ones that can ever be seen. Glass cubes do
 * not hide their neighbours, so solid faces behind them stay; glass faces between two glass cubes
 * are left out so a cluster of glass reads as one pane.
 */
export function exposedFaces(voxels: Voxel[]): Face[] {
  const solid = new Set(voxels.filter((voxel) => !voxel.glass).map((voxel) => key(voxel.position)));
  const filled = new Set(voxels.map((voxel) => key(voxel.position)));
  const faces: Face[] = [];
  for (const voxel of voxels) {
    const [x, y, z] = voxel.position;
    for (const normal of directions) {
      const [nx, ny, nz] = normal;
      const neighbour = key([x + nx, y + ny, z + nz]);
      if (voxel.glass ? filled.has(neighbour) : solid.has(neighbour)) continue;
      const center: Vec3 = [x + nx / 2, y + ny / 2, z + nz / 2];
      // The two axes that span this face, as half-unit vectors.
      const axis = normal.findIndex((value) => value !== 0);
      const u: Vec3 = [0, 0, 0];
      const v: Vec3 = [0, 0, 0];
      u[(axis + 1) % 3] = 0.5;
      v[(axis + 2) % 3] = 0.5;
      const corner = (su: number, sv: number): Vec3 => [
        center[0] + su * u[0] + sv * v[0],
        center[1] + su * u[1] + sv * v[1],
        center[2] + su * u[2] + sv * v[2],
      ];
      faces.push({
        normal,
        center,
        corners: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)],
        accent: voxel.accent,
        glass: voxel.glass,
      });
    }
  }
  return faces;
}

/** Turns a point about the vertical axis by `spin`, then tips it towards the viewer by `tilt`. */
export function rotate([x, y, z]: Vec3, spin: number, tilt: number): Vec3 {
  const cosSpin = Math.cos(spin);
  const sinSpin = Math.sin(spin);
  const x1 = x * cosSpin + z * sinSpin;
  const z1 = -x * sinSpin + z * cosSpin;
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  return [x1, y * cosTilt - z1 * sinTilt, y * sinTilt + z1 * cosTilt];
}

// Turning by -45° and tipping by -atan(√2) brings the (1, 1, 1) corner straight up.
const cornerSpin = -Math.PI / 4;
const cornerTilt = -Math.atan(Math.SQRT2);

/** Stands the block on one corner, so spinning it about the vertical always shows three sides. */
export function standOnCorner(faces: Face[]): Face[] {
  const turn = (point: Vec3) => rotate(point, cornerSpin, cornerTilt);
  // Faces keep sharing one normal per direction, which lets drawing shade each direction once.
  const normals = new Map(directions.map((normal) => [normal, turn(normal)]));
  return faces.map((face) => ({
    ...face,
    normal: normals.get(face.normal) ?? turn(face.normal),
    center: turn(face.center),
    corners: face.corners.map(turn) as Face['corners'],
  }));
}
