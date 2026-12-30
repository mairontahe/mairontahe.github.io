import { useLayoutEffect } from 'react';
import { landingTop, sectionFromHash } from './landing';

/** Widest window that uses the phone header and menu, as in `SectionNav.module.css`. */
export const phoneQuery = '(max-width: 720px)';

/** Distance from the top of the page, ignoring transforms such as a reveal's slide-in offset. */
function pageTop(element: HTMLElement) {
  let top = 0;
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent as HTMLElement | null
  ) {
    top += node.offsetTop;
  }
  return top;
}

/**
 * Sections may mark a row, such as About's key facts, with `data-landing-end`. On wide screens a
 * link to the section scrolls a little further when that brings the row into view. Returns where to
 * scroll in that case, or nothing when the browser's own landing is right.
 */
export function adjustedLanding(id: string): number | undefined {
  const section = document.getElementById(id);
  const end = section?.querySelector<HTMLElement>('[data-landing-end]');
  const label = section?.firstElementChild;
  if (
    !section ||
    !end ||
    !(label instanceof HTMLElement) ||
    window.matchMedia(phoneQuery).matches
  ) {
    return undefined;
  }
  const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const natural = pageTop(section) - header - parseFloat(getComputedStyle(section).scrollMarginTop);
  const top = landingTop({
    natural,
    contentTop: pageTop(label),
    endBottom: pageTop(end) + end.offsetHeight,
    viewport: window.innerHeight,
    header,
    gap: 8,
  });
  return top === natural ? undefined : top;
}

/**
 * Lands on the section named in the address when the page is opened from a link. The browser looks
 * for it before React has rendered the page, so it would otherwise stay at the top. Reloads and
 * back or forward keep the browser's own scroll position.
 */
export function useHashLanding(ids: readonly string[]) {
  useLayoutEffect(() => {
    const [visit] = performance.getEntriesByType('navigation');
    if (visit instanceof PerformanceNavigationTiming && visit.type !== 'navigate') return;
    const id = sectionFromHash(window.location.hash, ids);
    if (!id) return;
    const top = adjustedLanding(id);
    if (top === undefined) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top, behavior: 'instant' });
  }, [ids]);
}
