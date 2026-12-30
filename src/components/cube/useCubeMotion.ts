import { useEffect, type RefObject } from 'react';
import { usePrefersReducedMotion } from '../../lib/motion/usePrefersReducedMotion';
import {
  approach,
  fitSquare,
  isOnScreen,
  nearestEdge,
  pickAnchor,
  pickMove,
  type Anchor,
} from '../../lib/placement/placement';
import { canvasPixels, drawCubes, readCubePalette } from '../../lib/voxels/draw';
import { multiply, rotationX, rotationY, turnBy } from '../../lib/voxels/rotation';
import { pageBlock, pageDensity } from './cubeShape';

/** Shared with the component's event handlers; the animation loop reads and clears it. */
export type CubeControl = {
  dragging: boolean;
  /** Turns gathered since the last frame, in radians: across (about the vertical) and down. */
  pending: { across: number; down: number };
  /** One-off push from the keyboard, in radians per second. */
  push: { across: number; down: number };
};

const maxSide = 384;
const minSide = 48;
/** Idle speed: one turn every 45 seconds, in the direction of the last fling. */
const idleSpeed = (Math.PI * 2) / 45;
/** Fastest fling, in radians per second. */
const maxSpeed = 9;
const restingTilt = 0.12;
/** Starting turn about the vertical axis: 90 degrees. */
const startTurn = (Math.PI * 2) / 4;
const pointerReach = { spin: 0.5, tilt: 0.25 };

function readAnchors(): Anchor[] {
  return [...document.querySelectorAll<HTMLElement>('[data-cube-anchor]')].map((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return {
      name: element.dataset.cubeAnchor ?? '',
      box: { left, top, width, height },
      sectionTop: element.closest('section')?.getBoundingClientRect().top ?? top,
      focus: element.dataset.cubeFocus === 'true',
    };
  });
}

/**
 * Runs the page's cube: moves `frame` into the current layout spot, thins the cubes as the reader
 * scrolls down, turns them as the visitor drags, keeps them turning gently in the direction of the
 * last fling, and leans them towards the pointer.
 */
export function useCubeMotion(
  frameRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  controlRef: RefObject<CubeControl>,
) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!frame || !canvas || !context) return;

    let palette = readCubePalette(canvas);
    const place = { left: 0, top: 0, side: 0, spot: '' };
    // Starts a quarter turn round the vertical axis, then tilted slightly towards the viewer.
    let orientation = multiply(rotationX(restingTilt), rotationY(startTurn));
    // Current turning speed and the direction the cube drifts in when left alone.
    const velocity = { across: idleSpeed, down: 0 };
    const drift = { across: 1, down: 0 };
    const pointer = { spin: 0, tilt: 0 };
    const lean = { spin: 0, tilt: 0 };
    let request = 0;
    let last = 0;

    // Media queries may change the colours.
    const readPalette = () => {
      palette = readCubePalette(canvas);
    };

    const tick = (now: number) => {
      const seconds = last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      const control = controlRef.current;

      // Where: the chosen layout spot. Positions are page coordinates and the frame scrolls with the
      // page, so scrolling alone never moves the cube against its spot. It glides to each stop down
      // the page and back from About to the opening screen; other ways up happen out of sight.
      const scroll = window.scrollY;
      const viewport = window.innerHeight;
      const anchors = readAnchors();
      const next = pickAnchor(anchors, viewport, minSide);
      let snap = reducedMotion || !place.spot;
      if (next && next.name !== place.spot) {
        const cubeSeen = isOnScreen({ top: place.top - scroll, height: place.side }, viewport);
        const { top, side } = fitSquare(next.box, maxSide);
        // Its centre has to be in view, so the cube is seen landing and not only passing by.
        const targetSeen = isOnScreen({ top: top + side / 2, height: 1 }, viewport);
        const move = snap ? 'jump' : pickMove(place.spot, next.name, cubeSeen, targetSeen);
        if (move !== 'wait') place.spot = next.name;
        if (move === 'jump') snap = true;
        if (move === 'glide') {
          place.top = nearestEdge(place.top - scroll, place.side, viewport) + scroll;
        }
      }
      const anchor = anchors.find(
        ({ name, box }) => name === place.spot && Math.min(box.width, box.height) >= minSide,
      );
      if (anchor) {
        const target = fitSquare(anchor.box, maxSide);
        const targetTop = target.top + scroll;
        place.left = snap ? target.left : approach(place.left, target.left, 7, seconds);
        place.top = snap ? targetTop : approach(place.top, targetTop, 7, seconds);
        place.side = snap ? target.side : approach(place.side, target.side, 7, seconds);
      }
      frame.style.transform = `translate(${place.left}px, ${place.top}px)`;
      frame.style.width = `${place.side}px`;
      frame.style.height = `${place.side}px`;
      // A different attribute from the spots', so the frame never counts itself as a spot.
      if (frame.dataset.cubeAt !== place.spot) {
        frame.dataset.cubeAt = place.spot;
        // Spots may set their own colours in CSS, so read them again on arrival.
        palette = readCubePalette(canvas);
      }

      // How dense: thins out towards the bottom of the page.
      const faces = pageBlock.facesAt(pageDensity());

      // How it turns: follow the drag, then coast and settle into a slow drift.
      const { pending, push } = control;
      if (control.dragging) {
        orientation = turnBy(orientation, pending.across, pending.down);
        if (seconds > 0) {
          velocity.across = approach(velocity.across, pending.across / seconds, 20, seconds);
          velocity.down = approach(velocity.down, pending.down / seconds, 20, seconds);
        }
      } else {
        velocity.across += push.across;
        velocity.down += push.down;
        const speed = Math.hypot(velocity.across, velocity.down);
        if (speed > maxSpeed) {
          velocity.across *= maxSpeed / speed;
          velocity.down *= maxSpeed / speed;
        }
        if (speed > idleSpeed * 0.5) {
          drift.across = velocity.across / speed;
          drift.down = velocity.down / speed;
        }
        const settle = reducedMotion ? 0 : idleSpeed;
        velocity.across = approach(velocity.across, drift.across * settle, 1.6, seconds);
        velocity.down = approach(velocity.down, drift.down * settle, 1.6, seconds);
        orientation = turnBy(orientation, velocity.across * seconds, velocity.down * seconds);
      }
      pending.across = 0;
      pending.down = 0;
      push.across = 0;
      push.down = 0;

      lean.spin = approach(lean.spin, pointer.spin, 3, seconds);
      lean.tilt = approach(lean.tilt, pointer.tilt, 3, seconds);

      const visible =
        place.side > 0 &&
        isOnScreen({ top: place.top - scroll, height: place.side }, window.innerHeight);
      if (visible) {
        // The buffer matches the shown size at the screen's density, so the browser never
        // scales the drawing; it is drawn in a `maxSide` square scaled to fit the buffer.
        const pixels = canvasPixels(place.side, window.devicePixelRatio || 1);
        if (canvas.width !== pixels) {
          canvas.width = pixels;
          canvas.height = pixels;
        }
        context.setTransform(pixels / maxSide, 0, 0, pixels / maxSide, 0, 0);
        drawCubes(
          context,
          faces,
          multiply(rotationX(lean.tilt), multiply(rotationY(lean.spin), orientation)),
          palette,
          maxSide,
          pageBlock.extent,
          Math.min(0.75 * (maxSide / Math.max(place.side, 1)), 3),
        );
      }
      request = requestAnimationFrame(tick);
    };

    const follow = (event: PointerEvent) => {
      if (controlRef.current.dragging) return;
      pointer.spin = (event.clientX / window.innerWidth - 0.5) * 2 * pointerReach.spin;
      pointer.tilt = (event.clientY / window.innerHeight - 0.5) * 2 * pointerReach.tilt;
    };

    window.addEventListener('resize', readPalette);
    if (!reducedMotion) window.addEventListener('pointermove', follow, { passive: true });
    request = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener('resize', readPalette);
      window.removeEventListener('pointermove', follow);
    };
  }, [canvasRef, controlRef, frameRef, reducedMotion]);
}
