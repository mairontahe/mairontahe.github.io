import type { CubePalette } from '../voxels/draw';
import type { Matrix } from '../voxels/rotation';
import type { Face } from '../voxels/voxels';

/** Everything that decides what a cube's canvas shows. */
export type Picture = {
  orientation: Matrix;
  /** Compared by reference: a block returns the same list for the same density. */
  faces: Face[];
  /** Compared by reference: replaced whenever the colours are read again. */
  palette: CubePalette;
  /** Side of the canvas buffer, in device pixels. */
  pixels: number;
  lineWidth: number;
};

/** Movement, in device pixels, too small to change any pixel's colour. */
const stillness = 0.000001;

/**
 * Whether drawing `next` would repeat what `drawn` already shows. Compare with the picture last
 * drawn, not the last frame, so slow turning still adds up to a redraw.
 */
export function samePicture(drawn: Picture | null, next: Picture): boolean {
  if (
    !drawn ||
    drawn.faces !== next.faces ||
    drawn.palette !== next.palette ||
    drawn.pixels !== next.pixels ||
    drawn.lineWidth !== next.lineWidth
  ) {
    return false;
  }
  // No point of the block moves further than this: the change in rotation times its radius.
  const turned = Math.hypot(
    ...next.orientation.map((value, index) => value - drawn.orientation[index]!),
  );
  return turned * (next.pixels / 2) < stillness;
}
