import { describe, expect, it } from 'vitest';
import { dropLegacyLanguageCards } from '@/services/topicStorage';
import type { Topic } from '@/types/models';

const topic = (cards: unknown[]): Topic => ({ id: 't', title: 'T', icon: '📚', description: '', cards: cards as Topic['cards'] });

describe('dropLegacyLanguageCards', () => {
  it('returns the same topic when every card has a front', () => {
    const t = topic([{ id: 'a', front: 'Q', back: 'A' }]);
    expect(dropLegacyLanguageCards(t)).toBe(t);
  });

  it('removes language cards and keeps the question cards', () => {
    const t = topic([{ id: 'a', front: 'Q', back: 'A' }, { id: 'w', type: 'language', words: { en: 'hi' } }]);
    expect(dropLegacyLanguageCards(t)?.cards.map(c => c.id)).toEqual(['a']);
  });

  it('returns null for a topic that held only language cards', () => {
    expect(dropLegacyLanguageCards(topic([{ id: 'w', words: { en: 'hi' } }]))).toBeNull();
  });

  it('keeps a topic that never had cards', () => {
    const t = topic([]);
    expect(dropLegacyLanguageCards(t)).toBe(t);
  });
});
