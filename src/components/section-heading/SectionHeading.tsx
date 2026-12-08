import type { ReactNode } from 'react';
import { Reveal } from '../reveal/Reveal';
import styles from './SectionHeading.module.css';

type SectionHeadingProps = {
  /** Id of the heading text, for the section's `aria-labelledby`. */
  id: string;
  title: string;
  /** Number of items in the section, shown as "(04)" after the title. */
  count?: number;
  inverse?: boolean;
  /** Extra content on the heading's row, such as a cube spot. */
  children?: ReactNode;
};

/** Large uppercase section title, optionally followed by an item count. */
export function SectionHeading({
  id,
  title,
  count,
  inverse = false,
  children,
}: SectionHeadingProps) {
  return (
    <div className={styles.heading} data-inverse={inverse}>
      <Reveal as="h2" className={styles.title} variant="mask">
        <span id={id}>{title}</span>
      </Reveal>
      {count === undefined ? null : (
        <span className={styles.count}>({String(count).padStart(2, '0')})</span>
      )}
      {children}
    </div>
  );
}
