// FLIP ("first, last, invert, play"): an element jumps to its new layout at once, then is drawn
// at its old place and size and glides to the new one, so a layout change looks continuous.

export type Rect = { left: number; top: number; width: number };

/**
 * The transform that draws an element laid out at `last` where it was at `first`. With `scale`,
 * it also shrinks or grows it from its top-left corner to its old width.
 */
export function invertTransform(first: Rect, last: Rect, scale: boolean): string {
  const x = first.left - last.left;
  const y = first.top - last.top;
  const factor = scale && last.width > 0 ? first.width / last.width : 1;
  return `translate(${x}px, ${y}px) scale(${factor})`;
}
