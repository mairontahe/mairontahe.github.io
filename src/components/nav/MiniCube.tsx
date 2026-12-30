import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../lib/motion/usePrefersReducedMotion';
import { approach } from '../../lib/placement/placement';
import { samePicture, type Picture } from '../../lib/redraw/redraw';
import { drawCubes, maxPixelRatio, readCubePalette } from '../../lib/voxels/draw';
import { rotationX, turnBy } from '../../lib/voxels/rotation';
import { miniBlock } from '../cube/cubeShape';
import styles from './MiniCube.module.css';

type MiniCubeProps = {
  /** Counts clicks on the name; each new value sets off a fast spin in a random direction. */
  spins: number;
};

const idleSpeed = (Math.PI * 2) / 45;
/** A spin starts this fast, in radians per second, and slows back to the idle turn. */
const spinSpeed = { min: 12, max: 18 };

/**
 * A miniature of the page cube for the header, built from fewer, larger cubes so its shape reads
 * at icon size. It spins quickly in a random direction on every click. Purely decorative.
 */
export function MiniCube({ spins }: MiniCubeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pendingSpin = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (spins > 0) pendingSpin.current = true;
  }, [spins]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let palette = readCubePalette(canvas);
    let size = 0;
    let drawn: Picture | null = null;
    let orientation = rotationX(0.12);
    const velocity = { across: idleSpeed, down: 0 };
    let request = 0;
    let last = 0;

    const sizeBuffer = () => {
      palette = readCubePalette(canvas);
      const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
      size = canvas.clientWidth;
      canvas.width = Math.round(size * ratio);
      canvas.height = Math.round(size * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      // Sizing the buffer clears it.
      drawn = null;
    };

    const tick = (now: number) => {
      const seconds = last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      if (pendingSpin.current) {
        pendingSpin.current = false;
        const angle = Math.random() * Math.PI * 2;
        if (reducedMotion) {
          // Jump to a new random pose instead of spinning.
          orientation = turnBy(orientation, Math.cos(angle) * Math.PI, Math.sin(angle) * Math.PI);
        } else {
          const speed = spinSpeed.min + Math.random() * (spinSpeed.max - spinSpeed.min);
          velocity.across = Math.cos(angle) * speed;
          velocity.down = Math.sin(angle) * speed;
        }
      }
      const idle = reducedMotion ? 0 : idleSpeed;
      velocity.across = approach(velocity.across, idle, 2.2, seconds);
      velocity.down = approach(velocity.down, 0, 2.2, seconds);
      orientation = turnBy(orientation, velocity.across * seconds, velocity.down * seconds);
      if (size > 0) {
        const faces = miniBlock.facesAt(1);
        const picture = { orientation, faces, palette, pixels: canvas.width, lineWidth: 0.5 };
        if (!samePicture(drawn, picture)) {
          drawn = picture;
          drawCubes(context, faces, orientation, palette, size, miniBlock.extent, 0.5);
        }
      }
      request = requestAnimationFrame(tick);
    };

    sizeBuffer();
    // The browser may drop a canvas's contents to free memory; set it up again when it is back.
    canvas.addEventListener('contextrestored', sizeBuffer);
    window.addEventListener('resize', sizeBuffer);
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      canvas.removeEventListener('contextrestored', sizeBuffer);
      window.removeEventListener('resize', sizeBuffer);
    };
  }, [reducedMotion]);

  return (
    <span className={styles.mini} aria-hidden="true">
      <canvas className={styles.canvas} ref={canvasRef} />
    </span>
  );
}
