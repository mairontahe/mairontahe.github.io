import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import styles from './CubeGuide.module.css';
import { useCubeMotion, type CubeControl } from './useCubeMotion';

/** Dragging across the whole cube turns it half a turn. */
const turnPerSide = Math.PI;
/** Pointer travel, in CSS pixels, below which a press counts as a click rather than a drag. */
const clickSlop = 4;
/** Speed added by one arrow key press, in radians per second. */
const keyPush = 2.5;

const keyTurns: Record<string, { across: number; down: number }> = {
  ArrowLeft: { across: -1, down: 0 },
  ArrowRight: { across: 1, down: 0 },
  ArrowUp: { across: 0, down: -1 },
  ArrowDown: { across: 0, down: 1 },
};

/**
 * The page's scattered-cube object. It settles into `CubeAnchor` spots as the reader moves down
 * the page. Dragging it turns it any way; once released it keeps drifting in that direction.
 */
export function CubeGuide() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlRef = useRef<CubeControl>({
    dragging: false,
    pending: { across: 0, down: 0 },
    push: { across: 0, down: 0 },
  });
  const lastPoint = useRef({ x: 0, y: 0 });
  const travelled = useRef(0);
  useCubeMotion(frameRef, canvasRef, controlRef);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = 'true';
    controlRef.current.dragging = true;
    lastPoint.current = { x: event.clientX, y: event.clientY };
    travelled.current = 0;
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!controlRef.current.dragging) return;
    const side = Math.max(event.currentTarget.clientWidth, 1);
    const { pending } = controlRef.current;
    pending.across += ((event.clientX - lastPoint.current.x) / side) * turnPerSide;
    pending.down += ((event.clientY - lastPoint.current.y) / side) * turnPerSide;
    travelled.current += Math.hypot(
      event.clientX - lastPoint.current.x,
      event.clientY - lastPoint.current.y,
    );
    lastPoint.current = { x: event.clientX, y: event.clientY };
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!controlRef.current.dragging) return;
    controlRef.current.dragging = false;
    event.currentTarget.dataset.dragging = 'false';
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // A press without a drag passes through as a click, so the cube never blocks the control it
  // sits beside, such as an expanded role's toggle.
  const passClick = (event: MouseEvent<HTMLDivElement>) => {
    if (travelled.current >= clickSlop) return;
    const frame = event.currentTarget;
    frame.style.pointerEvents = 'none';
    const below = document.elementFromPoint(event.clientX, event.clientY);
    frame.style.pointerEvents = '';
    if (below instanceof HTMLElement) below.click();
  };

  const turnWithKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = keyTurns[event.key];
    if (!step) return;
    event.preventDefault();
    controlRef.current.push.across += step.across * keyPush;
    controlRef.current.push.down += step.down * keyPush;
  };

  return (
    // The rule counts `application` as static, but this one takes focus and has its own keys.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={frameRef}
      className={styles.frame}
      // `application` makes screen readers pass the arrow keys to the cube instead of reading with them.
      role="application"
      aria-label="Scattered cube. Drag it, or use the arrow keys, to turn it."
      tabIndex={0}
      data-dragging="false"
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onClick={passClick}
      onKeyDown={turnWithKeys}
    >
      <canvas className={styles.canvas} ref={canvasRef} />
    </div>
  );
}
