import { easeOutCubic } from '../motion/countUp';

/** The playback rate `elapsed` milliseconds into an eased change from `from` to `to`. */
export function rampedRate(from: number, to: number, elapsed: number, duration: number): number {
  if (duration <= 0 || elapsed >= duration) return to;
  return from + (to - from) * easeOutCubic(elapsed / duration);
}
