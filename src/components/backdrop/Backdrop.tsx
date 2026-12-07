import { backdropWaves, wavyLines } from '../../lib/waves/waves';
import styles from './Backdrop.module.css';

const pattern = wavyLines(backdropWaves);

/** Fixed page background: a soft glow and faint converging wave lines. Purely decorative. */
export function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg
        className={styles.waves}
        viewBox={pattern.viewBox}
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          {/* Fades from nearly invisible on the calm side to a faint cobalt where the lines wave. */}
          <linearGradient id="backdrop-stroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--color-ink)" stopOpacity="0.05" />
            <stop offset="0.45" stopColor="var(--color-ink)" stopOpacity="0.1" />
            <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <g stroke="url(#backdrop-stroke)">
          {pattern.paths.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
      </svg>
    </div>
  );
}
