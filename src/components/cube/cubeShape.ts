// The blocks drawn by the page cube and its miniature in the header.
import { carveLetters, glyphM, glyphT } from '../../lib/letters/letters';
import { densityForScroll } from '../../lib/placement/placement';
import {
  atDensity,
  cubeLattice,
  exposedFaces,
  standOnCorner,
  type Face,
} from '../../lib/voxels/voxels';

// Hundredths, so densities match the two-decimal values used on bookofshapes.com.
const densitySteps = 100;

export type Block = {
  /** Half the block's space diagonal: the furthest any corner gets from the centre. */
  extent: number;
  /** The visible faces at `density`, stood on its corner. */
  facesAt: (density: number) => Face[];
};

type BlockOptions = {
  size: number;
  seed: number;
  /** Share of cubes drawn in the accent colour. */
  accent: number;
  /** Share of see-through cubes. */
  glass?: number;
  /**
   * Carve an M into one side and a T into another: `solid` builds the block from the letters,
   * `hollow` cuts them through it as see-through tunnels.
   */
  letters?: 'solid' | 'hollow';
};

function createBlock({ size, seed, accent, glass, letters }: BlockOptions): Block {
  const block = cubeLattice(size, { seed, accent, glass });
  // Hollow letters sit inside a one-cube frame, so they show as windows rather than eating the
  // block's edges.
  const margin = letters === 'hollow' ? 1 : 0;
  const lattice = letters
    ? carveLetters(block, size, { x: glyphM(size, margin), z: glyphT(size, margin) }, seed, letters)
    : block;
  const cache = new Map<number, Face[]>();
  return {
    extent: (size * Math.sqrt(3)) / 2,
    facesAt(density) {
      const step = Math.round(density * densitySteps);
      let faces = cache.get(step);
      if (!faces) {
        faces = standOnCorner(exposedFaces(atDensity(lattice, step / densitySteps)));
        cache.set(step, faces);
      }
      return faces;
    },
  };
}

/**
 * The page cube: a 7 × 7 × 7 block with scattered accent and see-through cubes, with an M cut
 * through it seen straight on from one side, and a T from the side a quarter turn away. Seven
 * wide leaves a 5 × 5 letter inside a one-cube frame.
 */
export const pageBlock = createBlock({
  size: 7,
  seed: 11,
  accent: 0.12,
  glass: 0.18,
  letters: 'hollow',
});

/** The header miniature: drawn as a solid 3 × 3 × 3 block, so its turning reads at icon size. */
export const miniBlock = createBlock({ size: 3, seed: 5, accent: 0 });

/** The density for the current scroll position: it thins out towards the bottom of the page. */
export function pageDensity(): number {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  return densityForScroll(scrollable > 0 ? window.scrollY / scrollable : 0);
}
