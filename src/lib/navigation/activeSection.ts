export type SectionPosition = {
  id: string;
  /** Distance in pixels from the top of the viewport to the top of the section. */
  top: number;
};

/**
 * The section the reader is in: the last one whose top has passed the reading line.
 * Falls back to the first section before any has passed it.
 */
export function pickActiveSection(positions: SectionPosition[], readingLine: number): string {
  let active = positions[0]?.id ?? '';
  for (const position of positions) {
    if (position.top <= readingLine) active = position.id;
  }
  return active;
}
