// 3×3 rotation matrices in row-major order, in view space: x right, y up, z towards the viewer.
// Turning by small view-space steps each frame behaves like a trackball, so a drag turns the block
// the way the pointer moves however it is already oriented.
import type { Vec3 } from './voxels';

export type Matrix = [number, number, number, number, number, number, number, number, number];

export const identity: Matrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/** Turns about the vertical axis; positive angles move the front to the right. */
export function rotationY(angle: number): Matrix {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}

/** Turns about the horizontal axis; positive angles move the front downwards. */
export function rotationX(angle: number): Matrix {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}

export function multiply(a: Matrix, b: Matrix): Matrix {
  const result = new Array<number>(9);
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 3; column++) {
      result[row * 3 + column] =
        a[row * 3]! * b[column]! +
        a[row * 3 + 1]! * b[3 + column]! +
        a[row * 3 + 2]! * b[6 + column]!;
    }
  }
  return result as Matrix;
}

export function apply(m: Matrix, [x, y, z]: Vec3): Vec3 {
  return [
    m[0] * x + m[1] * y + m[2] * z,
    m[3] * x + m[4] * y + m[5] * z,
    m[6] * x + m[7] * y + m[8] * z,
  ];
}

/** Removes the rounding drift that builds up after many small turns. */
export function orthonormalize(m: Matrix): Matrix {
  const normalize = (v: Vec3): Vec3 => {
    const length = Math.hypot(...v) || 1;
    return [v[0] / length, v[1] / length, v[2] / length];
  };
  const cross = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const x = normalize([m[0], m[1], m[2]]);
  const z = normalize(cross(x, [m[3], m[4], m[5]]));
  const y = cross(z, x);
  return [...x, ...y, ...z];
}

/** Turns `orientation` by small view-space steps across and down, like a trackball. */
export function turnBy(orientation: Matrix, across: number, down: number): Matrix {
  return orthonormalize(multiply(rotationX(down), multiply(rotationY(across), orientation)));
}
