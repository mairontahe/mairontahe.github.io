// Decides where the page's cube sits: which marked spot it is in and how large it is.

export type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/** The page's cube spots; `role-0` and so on are the opening screen's disciplines. */
export type SpotName = 'hero' | 'about' | 'experience' | 'contact' | `role-${number}`;

export type Anchor = {
  name: SpotName;
  box: Box;
  /** Top of the page section the spot belongs to, relative to the viewport like `box`. */
  sectionTop: number;
  /** A spot that takes over while it is on screen, such as an expanded role. */
  focus: boolean;
};

export type Square = {
  left: number;
  top: number;
  side: number;
};

/** The largest square, up to `maxSide`, centred inside the box. */
export function fitSquare(box: Box, maxSide: number): Square {
  const side = Math.max(0, Math.min(box.width, box.height, maxSide));
  return {
    left: box.left + (box.width - side) / 2,
    top: box.top + (box.height - side) / 2,
    side,
  };
}

/** Whether the cube is still visibly on its way: more than a pixel off its target. */
export function isGliding(current: Square, target: Square): boolean {
  return (
    Math.max(
      Math.abs(current.left - target.left),
      Math.abs(current.top - target.top),
      Math.abs(current.side - target.side),
    ) > 1
  );
}

/** Whether any part of the box is inside the viewport vertically. */
export function isOnScreen({ top, height }: Pick<Box, 'top' | 'height'>, viewportHeight: number) {
  return top < viewportHeight && top + height > 0;
}

/**
 * The spot the cube should move to. `anchors` are in document order, boxes relative to the
 * viewport. Spots smaller than `minSide` are skipped. In order of preference: a visible focus spot;
 * the last on-screen spot above the reading line, or else the first one on screen; with none on
 * screen, the spot of the last section entered, so scrolling up keeps it until that section has
 * left the bottom of the screen.
 */
export function pickAnchor(
  anchors: Anchor[],
  viewportHeight: number,
  minSide: number,
): Anchor | undefined {
  const usable = anchors.filter(({ box }) => Math.min(box.width, box.height) >= minSide);
  const focus = usable.find(({ focus, box }) => focus && isOnScreen(box, viewportHeight));
  if (focus) return focus;
  const flow = usable.filter((anchor) => !anchor.focus);
  const onScreen = flow.filter(({ box }) => isOnScreen(box, viewportHeight));
  if (onScreen.length > 0) {
    const readingLine = viewportHeight * 0.6;
    return onScreen.findLast(({ box }) => box.top <= readingLine) ?? onScreen[0];
  }
  return flow.findLast(({ sectionTop }) => sectionTop < viewportHeight) ?? flow[0];
}

/**
 * How the cube changes spot. Down the page, and both ways between the opening screen and About, it
 * glides once the cube or its target is on screen. Back up from Experience or Contact it jumps once
 * the cube is off screen.
 */
export function pickMove(
  from: SpotName,
  to: SpotName,
  cubeSeen: boolean,
  targetSeen: boolean,
): 'glide' | 'jump' | 'wait' {
  const goesBackUp = from === 'contact' || (from === 'experience' && to !== 'contact');
  if (goesBackUp) return cubeSeen ? 'wait' : 'jump';
  return cubeSeen || targetSeen ? 'glide' : 'wait';
}

/** Brings a cube that is off screen to the nearest screen edge, so it glides in from there. */
export function nearestEdge(top: number, side: number, viewportHeight: number): number {
  return Math.min(Math.max(top, -side), viewportHeight);
}

export const densityRange = { top: 0.6, bottom: 0.22 };

/** The share of cubes shown at `progress` through the page, from 0 (top) to 1 (bottom). */
export function densityForScroll(progress: number): number {
  const clamped = Number.isFinite(progress) ? Math.min(Math.max(progress, 0), 1) : 0;
  return densityRange.top + (densityRange.bottom - densityRange.top) * clamped;
}

/** Moves `current` towards `target`, covering most of the distance in about 1 / `rate` seconds. */
export function approach(current: number, target: number, rate: number, seconds: number): number {
  return target + (current - target) * Math.exp(-rate * seconds);
}
