import { describe, it, expect } from 'vitest';
import { deriveTitle } from '@/services/chatStorage';

describe('deriveTitle', () => {
  it('uses the first user message', () => {
    expect(deriveTitle([
      { role: 'system', content: 'ignored' },
      { role: 'user', content: 'How do I learn faster?' },
      { role: 'assistant', content: 'Use spaced repetition.' }
    ])).toBe('How do I learn faster?');
  });

  it('collapses whitespace and truncates long titles', () => {
    const title = deriveTitle([{ role: 'user', content: 'word   '.repeat(30) }]);
    expect(title.endsWith('…')).toBe(true);
    expect(title.length).toBeLessThanOrEqual(41);
    expect(title).not.toContain('  ');
  });

  it('returns an empty string when there is no user message', () => {
    expect(deriveTitle([{ role: 'assistant', content: 'hi' }])).toBe('');
  });
});
