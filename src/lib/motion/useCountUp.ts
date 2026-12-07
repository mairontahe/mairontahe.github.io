import { useEffect, useState } from 'react';
import { countUpValue } from './countUp';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/** Animates from zero to `target` once `start` is true; shows the target at once under reduced motion. */
export function useCountUp(target: number, start: boolean, duration = 1600): number {
  const reducedMotion = usePrefersReducedMotion();
  const animate = start && !reducedMotion;
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!animate) return;
    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startedAt;
      setValue(countUpValue(target, elapsed, duration));
      if (elapsed < duration) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, duration, target]);

  if (start && reducedMotion) return countUpValue(target, duration, duration);
  return value;
}
