import type { ReactNode } from 'react';
import { useInView } from '../../lib/motion/useInView';
import styles from './Emphasis.module.css';

type EmphasisProps = {
  children: ReactNode;
};

/** Highlighted words whose underline draws itself from left to right, once, when they are seen. */
export function Emphasis({ children }: EmphasisProps) {
  const { ref, inView } = useInView<HTMLElement>(0.9);
  return (
    <strong ref={ref} className={styles.emphasis} data-visible={inView}>
      {children}
    </strong>
  );
}
