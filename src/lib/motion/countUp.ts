/** Eases quickly at first and settles into the final value. */
export function easeOutCubic(progress: number): number {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return 1 - (1 - clamped) ** 3;
}

/** The whole number to show `elapsed` milliseconds into a count from zero to `target`. */
export function countUpValue(target: number, elapsed: number, duration: number): number {
  if (!Number.isFinite(target) || target <= 0) return 0;
  if (duration <= 0 || elapsed >= duration) return Math.round(target);
  return Math.round(target * easeOutCubic(elapsed / duration));
}
