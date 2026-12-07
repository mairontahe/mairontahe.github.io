import { apply, type Matrix } from './rotation';
import type { Face, Vec3 } from './voxels';

type Rgb = [number, number, number];

export type CubePalette = {
  /** Tone of faces turned away from the light. */
  shadow: Rgb;
  /** Tone of faces facing the light. */
  lit: Rgb;
  /** Lit tone of accent cubes. */
  accent: Rgb;
  /** Colour of the lines between cubes. */
  edge: string;
};

// Light from the upper left and in front, in view space (x right, y up, z towards viewer), so
// the side turned towards the viewer stays bright however the block is turned.
const light: Vec3 = (() => {
  const raw: Vec3 = [-0.55, 0.45, 0.75];
  const length = Math.hypot(...raw);
  return [raw[0] / length, raw[1] / length, raw[2] / length];
})();

/** Reads a `#rrggbb` colour, falling back when the value is missing or another format. */
export function hexToRgb(value: string, fallback: Rgb): Rgb {
  const match = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!match?.[1]) return fallback;
  const number = Number.parseInt(match[1], 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

/**
 * Reads the cube colours from `--cube-shadow`, `--cube-lit`, `--cube-accent` and `--cube-edge` on
 * `element`, so each cube can set its own palette in CSS, including per media query.
 */
export function readCubePalette(element: Element): CubePalette {
  const style = getComputedStyle(element);
  const token = (name: string) => style.getPropertyValue(name);
  return {
    shadow: hexToRgb(token('--cube-shadow'), [11, 13, 18]),
    lit: hexToRgb(token('--cube-lit'), [214, 220, 230]),
    accent: hexToRgb(token('--cube-accent'), [36, 64, 255]),
    edge: token('--cube-edge').trim() || '#eceff3',
  };
}

function mix(from: Rgb, to: Rgb, amount: number, alpha = 1): string {
  const channel = (index: number) =>
    Math.round(from[index]! + (to[index]! - from[index]!) * amount);
  return `rgb(${channel(0)} ${channel(1)} ${channel(2)} / ${alpha})`;
}

/** Highest pixel density a cube canvas is drawn at; phones go up to 3. */
export const maxPixelRatio = 3;

/**
 * Side of a canvas buffer, in device pixels, for a cube shown `side` CSS pixels wide at
 * `ratio` device pixels per CSS pixel. Matching the shown size keeps the browser from
 * resampling the drawing, which roughens its thin edges. Rounded up to `step` so a cube that
 * glides between sizes reallocates its buffer only now and then.
 */
export function canvasPixels(side: number, ratio: number, step = 16): number {
  const density = Math.min(Math.max(ratio, 1), maxPixelRatio);
  return Math.max(step, Math.ceil((Math.max(side, 0) * density) / step) * step);
}

/** Opacity of a glass face: enough to see the pane, little enough to see through it. */
const glassAlpha = 0.16;

/**
 * Draws the faces with an orthographic projection, far faces first. `size` is the canvas size in
 * CSS pixels; `extent` is the distance from the centre to a corner of the block; `lineWidth` is the
 * width of the lines between cubes in canvas pixels, or 0 to draw no lines.
 */
export function drawCubes(
  context: CanvasRenderingContext2D,
  faces: Face[],
  orientation: Matrix,
  palette: CubePalette,
  size: number,
  extent: number,
  lineWidth = 0.75,
) {
  const scale = (size / 2 / extent) * 0.98;
  const half = size / 2;
  context.clearRect(0, 0, size, size);

  // Faces of a block share six normals, so shade each normal once per frame.
  const shades = new Map<
    Face['normal'],
    { visible: boolean; base: string; accent: string; glass: string }
  >();
  const shadeOf = (normal: Vec3) => {
    let shade = shades.get(normal);
    if (!shade) {
      const [x, y, z] = apply(orientation, normal);
      // A steeper curve keeps the three visible sides of the block in clearly different tones.
      const brightness = Math.max(0, x * light[0] + y * light[1] + z * light[2]) ** 1.4;
      shade = {
        visible: z > 1e-6,
        base: mix(palette.shadow, palette.lit, 0.08 + brightness * 0.92),
        accent: mix(palette.shadow, palette.accent, 0.35 + brightness * 0.65),
        glass: mix(palette.shadow, palette.accent, 0.5 + brightness * 0.5, glassAlpha),
      };
      shades.set(normal, shade);
    }
    return shade;
  };

  const visible = faces
    .filter((face) => shadeOf(face.normal).visible)
    .map((face) => ({ face, depth: apply(orientation, face.center)[2] }))
    .sort((a, b) => a.depth - b.depth);

  context.lineWidth = lineWidth;
  context.lineJoin = 'round';
  context.strokeStyle = palette.edge;
  for (const { face } of visible) {
    const shade = shadeOf(face.normal);
    context.beginPath();
    face.corners.forEach((corner, index) => {
      const [x, y] = apply(orientation, corner);
      const screenX = half + x * scale;
      const screenY = half - y * scale;
      if (index === 0) context.moveTo(screenX, screenY);
      else context.lineTo(screenX, screenY);
    });
    context.closePath();
    context.fillStyle = face.glass ? shade.glass : face.accent ? shade.accent : shade.base;
    context.fill();
    if (lineWidth > 0) context.stroke();
  }
}
