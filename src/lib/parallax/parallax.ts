/**
 * How far to move an image inside its frame so it travels slower than the page.
 *
 * `frameTop` and `frameHeight` describe the frame on screen. The image is shifted against the
 * frame's distance from the middle of the viewport, by `factor` (0 keeps it fixed to the
 * frame; 0.1 makes it lag by a tenth of the scroll), and never by more than `maxShift`, the
 * spare image above and below the frame.
 */
export function parallaxShift(
  frameTop: number,
  frameHeight: number,
  viewportHeight: number,
  factor: number,
  maxShift: number,
): number {
  const offset = frameTop + frameHeight / 2 - viewportHeight / 2;
  const limit = Math.max(maxShift, 0);
  return Math.min(Math.max(-offset * factor, -limit), limit) || 0;
}
