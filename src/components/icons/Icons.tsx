import type { SVGProps } from 'react';
import styles from './Icons.module.css';

type IconProps = SVGProps<SVGSVGElement>;

function iconProps({ className, ...props }: IconProps): IconProps {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    'aria-hidden': true,
    focusable: false,
    className: [styles.icon, className].filter(Boolean).join(' '),
    ...props,
  };
}

/** A diagonal arrow for links that leave the current view. */
export function ArrowUpRight(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/** A downward arrow for scroll cues. */
/** An envelope with sharp corners, matching the site's square geometry. */
export function Mail(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M3 6h18v12H3zM3 6l9 7 9-7" />
    </svg>
  );
}

/** An arrow dropping into a tray, for file downloads. */
export function Download(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M12 4v11M7 10l5 5 5-5M4 20h16" />
    </svg>
  );
}

export function ArrowDown(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M12 4v16M5 13l7 7 7-7" />
    </svg>
  );
}

/** An upward arrow for links back to the top of the page. */
export function ArrowUp(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M12 20V4M5 11l7-7 7 7" />
    </svg>
  );
}

/** A plus sign whose vertical bar folds away into a minus sign when `open`. */
export function PlusMinus({ open, ...props }: IconProps & { open: boolean }) {
  return (
    <svg {...iconProps(props)} data-open={open}>
      <path d="M4 12h16" />
      <path className={styles.vertical} d="M12 4v16" />
    </svg>
  );
}
