import { Fragment, type CSSProperties } from 'react';
import { useInView } from '../../lib/motion/useInView';
import styles from './Emphasis.module.css';

type EmphasisProps = {
  children: string;
};

/** Highlighted words that turn bold one after another, once, when they are seen. */
export function Emphasis({ children }: EmphasisProps) {
  const { ref, inView } = useInView<HTMLElement>(0.9);
  // Only plain spaces: words joined by a no-break space stay together.
  const words = children.split(' ');
  return (
    <strong ref={ref} className={styles.emphasis} data-visible={inView}>
      {words.map((word, index) => (
        // The words are fixed copy, so their position identifies them.
        // oxlint-disable-next-line react/no-array-index-key
        <Fragment key={index}>
          {index > 0 && ' '}
          <span
            className={styles.word}
            data-word={word}
            style={{ '--word-index': index } as CSSProperties}
          >
            {word}
          </span>
        </Fragment>
      ))}
    </strong>
  );
}
