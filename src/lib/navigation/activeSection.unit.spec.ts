import { describe, expect, it } from 'vite-plus/test';
import { pickActiveSection } from './activeSection';

const sections = (tops: number[]) => tops.map((top, index) => ({ id: `section-${index}`, top }));

describe('pickActiveSection', () => {
  it('picks the first section before the reader has scrolled', () => {
    expect(pickActiveSection(sections([0, 900, 1800]), 300)).toBe('section-0');
  });

  it('picks the last section whose top passed the reading line', () => {
    expect(pickActiveSection(sections([-1200, -300, 250, 1100]), 300)).toBe('section-2');
  });

  it('treats a section exactly on the reading line as active', () => {
    expect(pickActiveSection(sections([-500, 300]), 300)).toBe('section-1');
  });

  it('falls back to the first section when none has passed the line', () => {
    expect(pickActiveSection(sections([400, 900]), 300)).toBe('section-0');
  });

  it('returns an empty id when there are no sections', () => {
    expect(pickActiveSection([], 300)).toBe('');
  });
});
