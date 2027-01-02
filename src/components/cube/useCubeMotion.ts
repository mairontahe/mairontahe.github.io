import { useEffect, type RefObject } from 'react';
import { usePrefersReducedMotion } from '../../lib/motion/usePrefersReducedMotion';
import {
  approach,
  fitSquare,
  isGliding,
  isOnScreen,
  nearestEdge,
  pickAnchor,
  pickMove,
  type Anchor,
  type SpotName,
} from '../../lib/placement/placement';
import { samePicture, type Picture } from '../../lib/redraw/redraw';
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
      // `CubeAnchor` is the only writer of this attribute, and its name is typed.
      name: element.dataset.cubeAnchor as SpotName,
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
    const place: { left: number; top: number; side: number; spot: SpotName | '' } = {
      left: 0,
      top: 0,
      side: 0,
      spot: '',
    };
    // Side of the target spot. The frame and canvas take this size at once and the glide only
    // scales them, so moving never triggers layout or a new buffer.
    let fullSide = 0;
    let drawn: Picture | null = null;
    // Whether the picture for the current glide is already drawn.
    let held = false;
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

    // The browser may drop a canvas's contents to free memory; draw it again when it is back.
    const redraw = () => {
      drawn = null;
      held = false;
    };

    // Writes only changes, so a cube at rest does not make the browser restyle every frame.
    let shown = '';
    const moveFrame = (transform: string, side: string) => {
      if (shown === transform + side) return;
      shown = transform + side;
      frame.style.transform = transform;
      frame.style.width = side;
      frame.style.height = side;
    };

    const tick = (now: number) => {
      const seconds = last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      const control = controlRef.current;

      // Where: positions are page coordinates and the frame scrolls with the page, so scrolling never
      // shifts the cube off its spot. It glides down the page and from About back to the opening
      // screen; other moves up happen off screen.
      const scroll = window.scrollY;
      const viewport = window.innerHeight;
      const anchors = readAnchors();
      const next = pickAnchor(anchors, viewport, minSide);
      const from = place.spot;
      let snap = reducedMotion || !from;
      if (next && next.name !== from) {
        const cubeSeen = isOnScreen({ top: place.top - scroll, height: place.side }, viewport);
        const { top, side } = fitSquare(next.box, maxSide);
        // Its centre has to be in view, so the cube is seen landing and not only passing by.
        const targetSeen = isOnScreen({ top: top + side / 2, height: 1 }, viewport);
        const move = snap || !from ? 'jump' : pickMove(from, next.name, cubeSeen, targetSeen);
        if (move !== 'wait') place.spot = next.name;
        if (move === 'jump') snap = true;
        if (move === 'glide') {
          place.top = nearestEdge(place.top - scroll, place.side, viewport) + scroll;
        }
      }
      const anchor = anchors.find(
        ({ name, box }) => name === place.spot && Math.min(box.width, box.height) >= minSide,
      );
      let gliding = false;
      if (anchor) {
        const target = fitSquare(anchor.box, maxSide);
        const targetTop = target.top + scroll;
        fullSide = target.side;
        place.left = snap ? target.left : approach(place.left, target.left, 7, seconds);
        place.top = snap ? targetTop : approach(place.top, targetTop, 7, seconds);
        place.side = snap ? target.side : approach(place.side, target.side, 7, seconds);
        gliding = isGliding(place, { ...target, top: targetTop });
      }
      const scale = fullSide > 0 ? place.side / fullSide : 1;
      moveFrame(`translate(${place.left}px, ${place.top}px) scale(${scale})`, `${fullSide}px`);
      // Not `data-cube-anchor`, so the frame is never read as a spot itself.
      if (frame.dataset.cubeAt !== place.spot) {
        frame.dataset.cubeAt = place.spot;
        // Spots may set their own colours in CSS, so read them again on arrival.
        palette = readCubePalette(canvas);
      }

      // Phones cannot redraw every cube on each frame of a glide, so a calm glide moves one finished
      // picture and the idle turn resumes on landing. Dragging or fast turning keeps redrawing.
      const { pending, push } = control;
      const calm =
        !control.dragging &&
        push.across === 0 &&
        push.down === 0 &&
        Math.hypot(velocity.across, velocity.down) < idleSpeed * 2;
      const still = gliding && calm;
      if (!still) held = false;

      // How it turns: follow the drag, then coast and settle into a slow drift.
      if (control.dragging) {
        orientation = turnBy(orientation, pending.across, pending.down);
        if (seconds > 0) {
          velocity.across = approach(velocity.across, pending.across / seconds, 20, seconds);
          velocity.down = approach(velocity.down, pending.down / seconds, 20, seconds);
        }
      } else if (!still) {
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

      if (!still) {
        lean.spin = approach(lean.spin, pointer.spin, 3, seconds);
        lean.tilt = approach(lean.tilt, pointer.tilt, 3, seconds);
      }

      const visible =
        place.side > 0 &&
        isOnScreen({ top: place.top - scroll, height: place.side }, window.innerHeight);
      // Density thins towards the bottom of the page. A change redraws even a held glide picture,
      // so the cube lands already changed.
      const faces = pageBlock.facesAt(pageDensity());
      if (held && drawn && faces !== drawn.faces) held = false;
      if (visible && !held) {
        held = still;
        // The buffer is sized for the landing size at the screen's pixel density; drawing happens in
        // a `maxSide` square scaled to fit it.
        const pixels = canvasPixels(fullSide, window.devicePixelRatio || 1);
        const leaning = multiply(rotationX(lean.tilt), multiply(rotationY(lean.spin), orientation));
        const lineWidth = Math.min(0.75 * (maxSide / Math.max(fullSide, 1)), 3);
        const picture = { orientation: leaning, faces, palette, pixels, lineWidth };
        if (!samePicture(drawn, picture)) {
          drawn = picture;
          if (canvas.width !== pixels) {
            canvas.width = pixels;
            canvas.height = pixels;
          }
          context.setTransform(pixels / maxSide, 0, 0, pixels / maxSide, 0, 0);
          drawCubes(context, faces, leaning, palette, maxSide, pageBlock.extent, lineWidth);
        }
      }
      request = requestAnimationFrame(tick);
    };

    const follow = (event: PointerEvent) => {
      if (controlRef.current.dragging) return;
      pointer.spin = (event.clientX / window.innerWidth - 0.5) * 2 * pointerReach.spin;
      pointer.tilt = (event.clientY / window.innerHeight - 0.5) * 2 * pointerReach.tilt;
    };

    canvas.addEventListener('contextrestored', redraw);
    window.addEventListener('resize', readPalette);
    if (!reducedMotion) window.addEventListener('pointermove', follow, { passive: true });
    request = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(request);
      canvas.removeEventListener('contextrestored', redraw);
      window.removeEventListener('resize', readPalette);
      window.removeEventListener('pointermove', follow);
    };
  }, [canvasRef, controlRef, frameRef, reducedMotion]);
}
