/** Smallest share of the track the thumb takes, so it stays easy to see beside long text. */
const minSize = 0.1;

export type ScrollThumb = {
  /** Share of the track the thumb covers, from 0 to 1. */
  size: number;
  /** Where the thumb starts, as a share of the track. */
  start: number;
};

/** Where a scrollbar's thumb sits, or `null` when everything fits and there is nothing to scroll. */
export function scrollThumb(
  scrollTop: number,
  visibleHeight: number,
  contentHeight: number,
): ScrollThumb | null {
  const hidden = contentHeight - visibleHeight;
  // Browsers round these heights, so a one-pixel difference is not real overflow.
  if (visibleHeight <= 0 || hidden <= 1) return null;
  const size = Math.max(visibleHeight / contentHeight, minSize);
  // iOS scrolls past both ends while bouncing.
  const progress = Math.min(Math.max(scrollTop / hidden, 0), 1);
  return { size, start: progress * (1 - size) };
}
