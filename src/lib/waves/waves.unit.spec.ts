import { describe, expect, it } from 'vite-plus/test';
import { backdropWaves, envelope, wavyLines, type WaveParams } from './waves';

const coordinates = (path: string) =>
  path
    .slice(1)
    .split(' L')
    .map((point) => point.trim().split(' ').map(Number) as [number, number]);

describe('envelope', () => {
  it('stays straight on the calm side up to the fade start, then swings fully', () => {
    expect(envelope(0, 'left', 0.2)).toBe(0);
    expect(envelope(0.2, 'left', 0.2)).toBe(0);
    expect(envelope(0.6, 'left', 0.2)).toBeCloseTo(0.5);
    expect(envelope(1, 'left', 0.2)).toBe(1);
  });

  it('mirrors for the other calm sides', () => {
    expect(envelope(1, 'right', 0)).toBe(0);
    expect(envelope(0.5, 'middle', 0)).toBe(0);
    expect(envelope(0, 'ends', 0)).toBe(0);
    expect(envelope(0.5, 'ends', 0)).toBe(1);
  });
});

describe('wavyLines', () => {
  const pattern = wavyLines(backdropWaves);

  it('draws one path per line with every sample point', () => {
    expect(pattern.paths).toHaveLength(backdropWaves.lineCount);
    expect(coordinates(pattern.paths[0]!)).toHaveLength(backdropWaves.samples + 1);
  });

  it('spans the configured width, centred on the origin', () => {
    const points = coordinates(pattern.paths[0]!);
    expect(points[0]?.[0]).toBe(-backdropWaves.width / 2);
    expect(points.at(-1)?.[0]).toBe(backdropWaves.width / 2);
  });

  it('keeps lines straight and evenly spaced on the calm side', () => {
    const firstY = pattern.paths.map((path) => coordinates(path)[0]![1]);
    expect(firstY[1]! - firstY[0]!).toBeCloseTo(backdropWaves.lineSpacing, 1);
  });

  it('never swings further than the amplitude', () => {
    const params: WaveParams = { ...backdropWaves, lineCount: 1 };
    const ys = coordinates(wavyLines(params).paths[0]!).map(([, y]) => y);
    expect(Math.max(...ys.map(Math.abs))).toBeLessThanOrEqual(backdropWaves.amplitude + 0.01);
  });

  it('matches the preview drawn by bookofshapes.com for its default settings', () => {
    // From the site's preview: 42 lines, width 296, amplitude 34.25, frequency 2 to 4.75, fade 0.25.
    const preview = wavyLines({
      ...backdropWaves,
      lineCount: 42,
      width: 296,
      amplitude: 34.25,
      lineSpacing: 5.92,
      freqStart: 2,
      freqEnd: 4.75,
      fadeStart: 0.25,
      samples: 64,
    });
    const top = coordinates(preview.paths[0]!);
    expect(top[18]).toEqual([-64.75, -121.36 - 0.55]);
  });
});
