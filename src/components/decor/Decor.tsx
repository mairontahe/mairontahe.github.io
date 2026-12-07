import styles from './Decor.module.css';

type DecorProps = { className?: string };

function classes(...names: (string | undefined)[]) {
  return names.filter(Boolean).join(' ');
}

const svgProps = { 'aria-hidden': true, focusable: false } as const;

/** A small square turned on its corner, used as a separator. Purely decorative. */
export function Diamond({ className }: DecorProps) {
  return (
    <svg className={classes(styles.filled, className)} viewBox="0 0 10 10" {...svgProps}>
      <rect x="1.5" y="1.5" width="7" height="7" transform="rotate(45 5 5)" />
    </svg>
  );
}

/** A sine line that drifts sideways. Purely decorative. */
export function Wave({ className }: DecorProps) {
  const segment = 'q 25 -18 50 0 t 50 0';
  return (
    <svg
      className={classes(styles.wave, className)}
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      {...svgProps}
    >
      <path className={styles.wavePath} d={`M -100 20 ${segment.repeat(6)}`} />
    </svg>
  );
}
