import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { parallaxShift } from './parallax';

type ParallaxOptions = {
  /** Share of the scroll the image lags behind, such as 0.1. */
  factor: number;
  /** Media query that turns the effect on, such as the one-column layout. */
  media: string;
};

/**
 * Moves an oversized element inside its clipping parent so it scrolls slower than the page.
 * The parent is measured rather than the element, so the shift never feeds back into itself.
 * Off under reduced motion and outside `media`.
 */
export function useParallax<T extends HTMLElement>({ factor, media }: ParallaxOptions) {
  const ref = useRef<T>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    const frame = element?.parentElement;
    if (!element || !frame || reducedMotion) return;
    const query = window.matchMedia(media);
    let request = 0;

    const update = () => {
      request = 0;
      if (!query.matches) {
        element.style.removeProperty('transform');
        return;
      }
      const rect = frame.getBoundingClientRect();
      const spare = (element.offsetHeight - frame.clientHeight) / 2;
      const shift = parallaxShift(rect.top, rect.height, window.innerHeight, factor, spare);
      element.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    };
    const schedule = () => {
      if (!request) request = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    query.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      query.removeEventListener('change', schedule);
      element.style.removeProperty('transform');
    };
  }, [factor, media, reducedMotion]);

  return ref;
}
