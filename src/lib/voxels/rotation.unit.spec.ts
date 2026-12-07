import { describe, expect, it } from 'vite-plus/test';
import {
  apply,
  identity,
  multiply,
  orthonormalize,
  rotationX,
  rotationY,
  type Matrix,
} from './rotation';

const expectVector = (actual: number[], expected: number[]) =>
  expected.forEach((value, index) => expect(actual[index]).toBeCloseTo(value));

describe('rotation matrices', () => {
  it('moves the front to the right when turned about the vertical axis', () => {
    expectVector(apply(rotationY(Math.PI / 2), [0, 0, 1]), [1, 0, 0]);
  });

  it('moves the front down when turned about the horizontal axis', () => {
    expectVector(apply(rotationX(Math.PI / 2), [0, 0, 1]), [0, -1, 0]);
  });

  it('leaves points alone with the identity', () => {
    expectVector(apply(identity, [1, 2, 3]), [1, 2, 3]);
  });

  it('combines turns, applying the right-hand matrix first', () => {
    const turned = multiply(rotationX(Math.PI / 2), rotationY(Math.PI / 2));
    // Front goes right first; turning about the horizontal axis then leaves it there.
    expectVector(apply(turned, [0, 0, 1]), [1, 0, 0]);
  });

  it('restores a clean rotation from a drifted one', () => {
    const drifted = rotationY(0.4).map((value) => value * 1.01) as Matrix;
    const clean = orthonormalize(drifted);
    const rows = [clean.slice(0, 3), clean.slice(3, 6), clean.slice(6, 9)];
    for (const row of rows) expect(Math.hypot(...row)).toBeCloseTo(1);
    expect(
      rows[0]![0]! * rows[1]![0]! + rows[0]![1]! * rows[1]![1]! + rows[0]![2]! * rows[1]![2]!,
    ).toBeCloseTo(0);
    expectVector(apply(clean, [0, 0, 1]), apply(rotationY(0.4), [0, 0, 1]));
  });
});
