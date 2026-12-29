import { describe, expect, it } from 'vite-plus/test';
import { splitEmphasis } from './emphasis';

describe('splitEmphasis', () => {
  it('keeps copy without markers as one plain part', () => {
    expect(splitEmphasis('Plain copy.')).toEqual([{ text: 'Plain copy.', emphasised: false }]);
  });

  it('separates each marked phrase and drops the markers', () => {
    expect(splitEmphasis('Now **4.8x** and **31%**.')).toEqual([
      { text: 'Now ', emphasised: false },
      { text: '4.8x', emphasised: true },
      { text: ' and ', emphasised: false },
      { text: '31%', emphasised: true },
      { text: '.', emphasised: false },
    ]);
  });

  it('leaves an unclosed marker as written', () => {
    expect(splitEmphasis('An **open marker')).toEqual([
      { text: 'An **open marker', emphasised: false },
    ]);
  });
});
