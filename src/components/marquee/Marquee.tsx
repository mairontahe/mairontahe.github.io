import { useHoverSlowdown } from '../../lib/slowdown/useHoverSlowdown';
import { Diamond } from '../decor/Decor';
import styles from './Marquee.module.css';

type MarqueeProps = {
  items: string[];
};

/**
 * A ribbon of words that loops sideways and eases to a crawl under the pointer.
 * Screen readers get the list once.
 */
export function Marquee({ items }: MarqueeProps) {
  const ref = useHoverSlowdown<HTMLDivElement>({ rate: 0.2, duration: 800 });
  const run = (copy: number) => (
    <ul className={styles.run} aria-hidden={copy > 0 ? true : undefined} key={copy}>
      {items.map((item) => (
        <li className={styles.item} key={item}>
          <span>{item}</span>
          <Diamond className={styles.separator} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={styles.marquee} ref={ref}>
      <div className={styles.track}>{[0, 1, 2, 3].map(run)}</div>
    </div>
  );
}
