/** Page positions, in pixels from the top of the document, that decide where a section link lands. */
export interface Landing {
  /** Where the link lands on its own: the section label just under the header. */
  natural: number;
  /** Top of the section's label, which must stay clear of the header. */
  contentTop: number;
  /** Bottom of the part that should be in view after landing, such as a row of key facts. */
  endBottom: number;
  viewport: number;
  header: number;
  /** Breathing room kept between the content and the header or the window's foot. */
  gap: number;
}

/**
 * Scrolls a little past the natural landing when that brings the section's key row into view,
 * as long as the section label stays below the header. When the window is too short for
 * both, the link lands as usual.
 */
export function landingTop({ natural, contentTop, endBottom, viewport, header, gap }: Landing) {
  const needed = endBottom + gap - viewport;
  if (needed <= natural) return natural;
  return needed <= contentTop - header - gap ? needed : natural;
}

/** The section a link's `#fragment` names, or nothing when it is empty, malformed or unknown. */
export function sectionFromHash<Id extends string>(
  hash: string,
  ids: readonly Id[],
): Id | undefined {
  try {
    const fragment = decodeURIComponent(hash.replace(/^#/, ''));
    return ids.find((id) => id === fragment);
  } catch {
    return undefined;
  }
}
