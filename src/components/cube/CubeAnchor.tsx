import type { SpotName } from '../../lib/placement/placement';
import styles from './CubeAnchor.module.css';

type CubeAnchorProps = {
  name: SpotName;
  className?: string;
  /** Off while the spot should not hold the cube, such as a collapsed role. */
  active?: boolean;
  /** Takes over from the other spots while on screen. */
  focus?: boolean;
};

/** An empty spot in the layout where the page's cube may settle. Its size sets the cube's size. */
export function CubeAnchor({ name, className, active = true, focus = false }: CubeAnchorProps) {
  return (
    <span
      className={[styles.anchor, className].filter(Boolean).join(' ')}
      aria-hidden="true"
      data-cube-anchor={active ? name : undefined}
      data-cube-focus={active && focus ? 'true' : undefined}
    />
  );
}
