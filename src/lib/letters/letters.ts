// Carves a block so its silhouette spells one letter seen along the x axis and another seen along
// the z axis, like a projection sculpture.
import { seededRandom, type Voxel } from '../voxels/voxels';

/** A letter as rows of cells, top row first: `true` where the letter is drawn. */
export type Glyph = boolean[][];

/**
 * Draws a letter inside an `size` × `size` grid, leaving `margin` empty cells on every side, so a
 * letter cut into a block is enclosed by solid cubes like a window.
 */
function framed(
  size: number,
  margin: number,
  draw: (row: number, column: number, inner: number) => boolean,
): Glyph {
  const inner = size - 2 * margin;
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const r = row - margin;
      const c = column - margin;
      return r >= 0 && c >= 0 && r < inner && c < inner && draw(r, c, inner);
    }),
  );
}

/** An M: two full sides joined by a V that meets halfway down. */
export function glyphM(size: number, margin = 0): Glyph {
  return framed(
    size,
    margin,
    (row, column, inner) =>
      column === 0 ||
      column === inner - 1 ||
      (row < Math.ceil(inner / 2) && (column === row || column === inner - 1 - row)),
  );
}

/** A T: a full top bar over a centred stem, two cells wide when even. */
export function glyphT(size: number, margin = 0): Glyph {
  return framed(
    size,
    margin,
    (row, column, inner) => row === 0 || Math.abs(column - (inner - 1) / 2) < 1,
  );
}

export type LetterSides = {
  /** Seen looking along the x axis; columns run along z. */
  x: Glyph;
  /** Seen looking along the z axis; columns run along x. */
  z: Glyph;
};

/**
 * Carves the letters into a block. `solid`: keeps only the cubes both letters allow, so each side's
 * silhouette is its letter. `hollow`: removes every cube either letter covers, so each letter is a
 * see-through tunnel in an otherwise solid side. For every cell that must look filled, one cube
 * along its line of sight is made permanent and solid: it survives any density and is never
 * see-through, so thinning and glass never break the letters. Hollow letters need a margin: a
 * letter touching the block's edge cuts the edge away instead of showing as a hole.
 */
export function carveLetters(
  voxels: Voxel[],
  size: number,
  sides: LetterSides,
  seed: number,
  mode: 'solid' | 'hollow' = 'solid',
) {
  const hollow = mode === 'hollow';
  const offset = (size - 1) / 2;
  const index = (value: number) => Math.round(value + offset);
  // Row 0 of a glyph is its top, and y points up.
  const row = (y: number) => size - 1 - index(y);
  const allowed = voxels.filter(({ position: [x, y, z] }) => {
    const r = row(y);
    const onX = sides.x[r]?.[index(z)] === true;
    const onZ = sides.z[r]?.[index(x)] === true;
    return hollow ? !onX && !onZ : onX && onZ;
  });

  const random = seededRandom(seed);
  const permanent = new Set<Voxel>();
  const keepOne = (line: Voxel[]) => {
    if (line.length === 0 || line.some((voxel) => permanent.has(voxel))) return;
    permanent.add(line[Math.floor(random() * line.length)]!);
  };
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Cells that must look filled: the letter itself, or everything but the letter.
      if ((sides.x[r]?.[c] === true) !== hollow) {
        keepOne(allowed.filter(({ position: [, y, z] }) => row(y) === r && index(z) === c));
      }
      if ((sides.z[r]?.[c] === true) !== hollow) {
        keepOne(allowed.filter(({ position: [x, y] }) => row(y) === r && index(x) === c));
      }
    }
  }
  return allowed.map((voxel) =>
    permanent.has(voxel) ? { ...voxel, threshold: -1, glass: false } : voxel,
  );
}
