import { useEffect, useRef, useState } from 'react';
import { copyrightYear, site } from '../../content/site';
import { useCountUp } from '../../lib/motion/useCountUp';
import { usePrefersReducedMotion } from '../../lib/motion/usePrefersReducedMotion';
import { ArrowDown } from '../icons/Icons';
import styles from './EntryGate.module.css';

type EntryGateProps = {
  onEnter: () => void;
};

// Matches the exit transition in EntryGate.module.css.
const exitDuration = 1000;

/** Full-screen intro panel that lifts away to reveal the portfolio. */
export function EntryGate({ onEnter }: EntryGateProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [leaving, setLeaving] = useState(false);
  const progress = useCountUp(100, true, 1400);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    button.current?.focus();
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(onEnter, reducedMotion ? 0 : exitDuration);
    return () => window.clearTimeout(timer);
  }, [leaving, onEnter, reducedMotion]);

  return (
    <div
      className={styles.gate}
      data-leaving={leaving}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
    >
      <div className={styles.top}>
        <span>Portfolio ©{copyrightYear}</span>
        <span aria-hidden="true">{String(progress).padStart(3, '0')}</span>
      </div>
      <h1 className={styles.title} id="gate-title">
        <span className={styles.line}>{site.name.first}</span>
        <span className={styles.line}>{site.name.last}</span>
      </h1>
      <div className={styles.bottom}>
        <span>{site.disciplines.map((discipline) => discipline.title).join(' / ')}</span>
        <button
          ref={button}
          className={styles.enter}
          type="button"
          onClick={() => setLeaving(true)}
          disabled={leaving}
        >
          <span>Enter</span>
          <ArrowDown />
        </button>
      </div>
      <span className={styles.bar} style={{ transform: `scaleX(${progress / 100})` }} />
    </div>
  );
}
