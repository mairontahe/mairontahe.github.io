// The blocks drawn by the page cube and its miniature in the header.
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
};

function createBlock({ size, seed, accent, glass }: BlockOptions): Block {
  const lattice = cubeLattice(size, { seed, accent, glass });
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

/** The page cube: a 6 × 6 × 6 block with scattered accent and see-through cubes. */
export const pageBlock = createBlock({ size: 6, seed: 11, accent: 0.12, glass: 0.18 });

/** The page cube beside a discipline's title: a coarser 5 × 5 × 5 block that reads at that size. */
export const roleBlock = createBlock({ size: 5, seed: 11, accent: 0.12, glass: 0.18 });

/** The header miniature: drawn as a solid 3 × 3 × 3 block, so its turning reads at icon size. */
export const miniBlock = createBlock({ size: 3, seed: 5, accent: 0 });

/** The density for the current scroll position: it thins out towards the bottom of the page. */
export function pageDensity(): number {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  return densityForScroll(scrollable > 0 ? window.scrollY / scrollable : 0);
}
