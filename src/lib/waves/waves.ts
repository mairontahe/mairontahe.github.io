// Horizontal sine lines whose frequency rises from line to line, so they weave together as they
// wave, after the "Wavy Lines Converging" pattern on bookofshapes.com. The parameters mirror that
// pattern's controls. Seeds above 0 use this project's own random phases, not the site's.
import { seededRandom } from '../voxels/voxels';

export type CalmSide = 'left' | 'right' | 'middle' | 'ends';

export type WaveParams = {
  lineCount: number;
  width: number;
  amplitude: number;
  lineSpacing: number;
  freqStart: number;
  freqEnd: number;
  /** Share of the envelope that stays straight before the waves start, from 0 to below 1. */
  fadeStart: number;
  /** Straight segments per line. */
  samples: number;
  seed: number;
  calmSide: CalmSide;
};

export type WavePattern = {
  /** SVG `viewBox`, centred on the origin. */
  viewBox: string;
  paths: string[];
};

/** The owner's settings from bookofshapes.com. */
export const backdropWaves: WaveParams = {
  lineCount: 36,
  width: 310,
  amplitude: 38.3,
  lineSpacing: 2.98,
  freqStart: 2.75,
  freqEnd: 3.5,
  fadeStart: 0.15,
  samples: 105,
  seed: 0,
  calmSide: 'left',
};

/** How strongly the waves swing at `x`, from 0 (straight) to 1, across the width (0 to 1). */
export function envelope(x: number, calmSide: CalmSide, fadeStart: number): number {
  const position = {
    left: x,
    right: 1 - x,
    middle: Math.abs(2 * x - 1),
    ends: 1 - Math.abs(2 * x - 1),
  }[calmSide];
  return Math.min(Math.max((position - fadeStart) / (1 - fadeStart), 0), 1);
}

const round = (value: number) => Math.round(value * 100) / 100;

/** One SVG path per line. */
export function wavyLines(params: WaveParams): WavePattern {
  const { lineCount, width, amplitude, lineSpacing, freqStart, freqEnd, samples, seed } = params;
  const random = seededRandom(seed);
  const phaseScale = Math.min(seed, 1);
  const half = width / 2;
  const paths: string[] = [];
  for (let line = 0; line < lineCount; line++) {
    const share = lineCount > 1 ? line / (lineCount - 1) : 0;
    const frequency = freqStart + (freqEnd - freqStart) * share;
    const phase = random() * Math.PI * 2 * phaseScale;
    const baseline = (line - (lineCount - 1) / 2) * lineSpacing;
    const points: string[] = [];
    for (let sample = 0; sample <= samples; sample++) {
      const x = sample / samples;
      const swing = envelope(x, params.calmSide, params.fadeStart);
      const y = baseline + amplitude * swing * Math.sin(Math.PI * 2 * frequency * x + phase);
      points.push(`${sample === 0 ? 'M' : 'L'}${round(x * width - half)} ${round(y)}`);
    }
    paths.push(points.join(' '));
  }
  const height = (lineCount - 1) * lineSpacing + amplitude * 2;
  return { viewBox: `${-half} ${round(-height / 2)} ${width} ${round(height)}`, paths };
}
