import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { invertTransform, type Rect } from './flip';

export type FlipTarget = {
  ref: RefObject<HTMLElement | null>;
  /** Also animate the size change, for text that changes font size. */
  scale?: boolean;
};

const duration = 700;

/**
 * Animates `targets` between layouts. Call the returned `capture` just before the state change
 * that moves them; when `trigger` changes, they glide from where they were to where they are now.
 */
export function useFlip(targets: FlipTarget[], trigger: unknown) {
  const reducedMotion = usePrefersReducedMotion();
  const first = useRef<Rect[] | null>(null);

  const capture = useCallback(() => {
    first.current = targets.map(({ ref }) => {
      const rect = ref.current?.getBoundingClientRect();
      return { left: rect?.left ?? 0, top: rect?.top ?? 0, width: rect?.width ?? 0 };
    });
  }, [targets]);

  useLayoutEffect(() => {
    const before = first.current;
    first.current = null;
    if (!before || reducedMotion) return;
    targets.forEach(({ ref, scale = false }, index) => {
      const element = ref.current;
      const from = before[index];
      if (!element || !from) return;
      element.style.transition = 'none';
      element.style.transform = '';
      const { left, top, width } = element.getBoundingClientRect();
      element.style.transformOrigin = '0 0';
      element.style.transform = invertTransform(from, { left, top, width }, scale);
      // Commit the inverted position before gliding to the new one.
      element.getBoundingClientRect();
      element.style.transition = `transform ${duration}ms var(--ease-out)`;
      element.style.transform = '';
    });
    // Runs only when the layout changes; `targets` holds stable refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  return capture;
}
