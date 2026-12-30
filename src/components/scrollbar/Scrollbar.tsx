import { useEffect, useRef, type RefObject } from 'react';
import { scrollThumb } from '../../lib/scroll-thumb/scrollThumb';
import styles from './Scrollbar.module.css';

type ScrollbarProps = {
  /** The scrolling element. It and this bar share a positioned parent of the same height. */
  target: RefObject<HTMLElement | null>;
};

/**
 * An always-visible scroll position bar: phones hide their own scrollbars until the content moves.
 * Shown only while the target has something to scroll. It is not a control; the target scrolls
 * as usual, so assistive technology ignores the bar.
 */
export function Scrollbar({ target }: ScrollbarProps) {
  const trackRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const scroller = target.current;
    const track = trackRef.current;
    const bar = thumbRef.current;
    if (!scroller || !track || !bar) return;

    const update = () => {
      const thumb = scrollThumb(scroller.scrollTop, scroller.clientHeight, scroller.scrollHeight);
      track.hidden = !thumb;
      if (!thumb) return;
      bar.style.height = `${thumb.size * 100}%`;
      // Percentages in a transform refer to the thumb's own height, not the track's.
      bar.style.transform = `translateY(${(thumb.start / thumb.size) * 100}%)`;
    };

    update();
    scroller.addEventListener('scroll', update, { passive: true });
    // Rotating the phone or loading fonts rewraps the text, which resizes it inside the scroller.
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    for (const child of scroller.children) observer.observe(child);
    return () => {
      scroller.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [target]);

  return (
    <span ref={trackRef} className={styles.track} aria-hidden="true" hidden>
      <span ref={thumbRef} className={styles.thumb} />
    </span>
  );
}
