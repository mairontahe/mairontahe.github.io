import { useEffect, useRef } from 'react';
import { rampedRate } from './slowdown';

type SlowdownOptions = {
  /** Playback rate while the pointer rests on the element, such as 0.2. */
  rate: number;
  /** Milliseconds to ease between full speed and `rate`. */
  duration: number;
};

/**
 * Eases the CSS animations inside an element down to `rate` while a mouse or pen hovers it,
 * then back to full speed, instead of pausing them outright.
 */
export function useHoverSlowdown<T extends HTMLElement>({ rate, duration }: SlowdownOptions) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    let current = 1;

    const rampTo = (target: number) => {
      cancelAnimationFrame(frame);
      const from = current;
      const startedAt = performance.now();
      const tick = (now: number) => {
        current = rampedRate(from, target, now - startedAt, duration);
        for (const animation of element.getAnimations({ subtree: true })) {
          animation.playbackRate = current;
        }
        if (current !== target) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const slow = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') rampTo(rate);
    };
    const resume = () => rampTo(1);

    element.addEventListener('pointerenter', slow);
    element.addEventListener('pointerleave', resume);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointerenter', slow);
      element.removeEventListener('pointerleave', resume);
    };
  }, [rate, duration]);

  return ref;
}
