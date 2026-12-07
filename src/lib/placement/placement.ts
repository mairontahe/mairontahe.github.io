// Decides where the page's cube sits: which marked spot it is in and how large it is.

export type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type Anchor = {
  name: string;
  box: Box;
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

/**
 * The spot the cube should move to. `anchors` are in document order and `box` values are relative
 * to the viewport. A visible focus spot wins. Otherwise the cube prefers spots on screen: the last
 * one past the reading line, or the first one coming up, so it follows the reader down the page.
 * With no spot on screen it stays with the last one passed. Spots smaller than `minSide` are
 * skipped, so a cramped layout keeps the cube where it was.
 */
export function pickAnchor(
  anchors: Anchor[],
  viewportHeight: number,
  minSide: number,
): Anchor | undefined {
  const usable = anchors.filter(({ box }) => Math.min(box.width, box.height) >= minSide);
  const focus = usable.find(
    ({ focus, box }) => focus && box.top < viewportHeight && box.top + box.height > 0,
  );
  if (focus) return focus;
  const readingLine = viewportHeight * 0.6;
  const flow = usable.filter((anchor) => !anchor.focus);
  const onScreen = flow.filter(({ box }) => box.top < viewportHeight && box.top + box.height > 0);
  const candidates = onScreen.length > 0 ? onScreen : flow;
  let picked = candidates[0];
  for (const anchor of candidates) {
    if (anchor.box.top <= readingLine) picked = anchor;
  }
  return picked;
}

export const densityRange = { top: 0.69, bottom: 0.22 };

/** The share of cubes shown at `progress` through the page, from 0 (top) to 1 (bottom). */
export function densityForScroll(progress: number): number {
  const clamped = Number.isFinite(progress) ? Math.min(Math.max(progress, 0), 1) : 0;
  return densityRange.top + (densityRange.bottom - densityRange.top) * clamped;
}

/** Moves `current` towards `target`, covering most of the distance in about 1 / `rate` seconds. */
export function approach(current: number, target: number, rate: number, seconds: number): number {
  return target + (current - target) * Math.exp(-rate * seconds);
}
