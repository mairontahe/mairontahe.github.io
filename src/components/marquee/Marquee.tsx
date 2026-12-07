import { Diamond } from '../decor/Decor';
import styles from './Marquee.module.css';

type MarqueeProps = {
  items: string[];
};

/** A ribbon of words that loops sideways. Screen readers get the list once. */
export function Marquee({ items }: MarqueeProps) {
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
    <div className={styles.marquee}>
      <div className={styles.track}>{[0, 1, 2, 3].map(run)}</div>
    </div>
  );
}
