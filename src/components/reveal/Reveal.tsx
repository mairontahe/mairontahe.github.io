import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useInView } from '../../lib/motion/useInView';
import styles from './Reveal.module.css';

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Seconds to wait after the element becomes visible. */
  delay?: number;
  /** `rise` fades content up; `mask` slides a line of display text out from behind its baseline. */
  variant?: 'rise' | 'mask';
  /** Holds the animation until this is true, such as while the entry gate covers the page. */
  ready?: boolean;
  /**
   * `view` waits until the element scrolls into view; `ready` starts as soon as `ready` is true,
   * for content that is always on screen when the page opens.
   */
  trigger?: 'view' | 'ready';
  /** Marks the row a section link should bring into view (see `SectionNav`). */
  landingEnd?: boolean;
};

/** Animates its content into place the first time it scrolls into view. */
export function Reveal({
  children,
  as: Tag = 'div',
  className,
  delay = 0,
  variant = 'rise',
  ready = true,
  trigger = 'view',
  landingEnd,
}: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>(0.15);
  const style = { '--reveal-delay': `${delay}s` } as CSSProperties;
  return (
    <Tag
      ref={ref}
      className={[styles[variant], className].filter(Boolean).join(' ')}
      data-visible={(trigger === 'ready' || inView) && ready}
      style={style}
      data-landing-end={landingEnd || undefined}
    >
      {variant === 'mask' ? <span className={styles.maskInner}>{children}</span> : children}
    </Tag>
  );
}
