import { describe, it, expect } from 'vitest';
import { filterAndSortCards } from '@/composables/useCardFilters';
import { getCardFront, getCardBacks, shuffled } from '@/services/cardDisplay';
import type { Card } from '@/types/models';

const cards: Card[] = [
  { id: 'a', learnedCount: 0, tags: ['food'] },
  { id: 'b', learnedCount: 3, tags: ['travel'] },
  { id: 'c', learnedCount: 1, tags: ['food', 'travel'] },
  { id: 'd' }
];
const ids = (list: Card[]) => list.map(c => c.id);

describe('filterAndSortCards', () => {
  it('returns every card in the original order with no filters', () => {
    expect(ids(filterAndSortCards(cards, [], [], 'default'))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('filters by study status', () => {
    expect(ids(filterAndSortCards(cards, ['not_learned'], [], 'default'))).toEqual(['a', 'd']);
    expect(ids(filterAndSortCards(cards, ['learned'], [], 'default'))).toEqual(['b', 'c']);
    expect(ids(filterAndSortCards(cards, ['learned', 'not_learned'], [], 'default'))).toHaveLength(4);
  });

  it('filters by tag (any match) and combines with status', () => {
    expect(ids(filterAndSortCards(cards, [], ['travel'], 'default'))).toEqual(['b', 'c']);
    expect(ids(filterAndSortCards(cards, ['not_learned'], ['food'], 'default'))).toEqual(['a']);
  });

  it('sorts by views without mutating the input', () => {
    expect(ids(filterAndSortCards(cards, [], [], 'learn_status'))).toEqual(['a', 'd', 'c', 'b']);
    expect(ids(filterAndSortCards(cards, [], [], 'most_views'))).toEqual(['b', 'c', 'a', 'd']);
    expect(ids(cards)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('cardDisplay', () => {
  const vocab: Card = { id: 'v', words: { en: 'hello', de: 'hallo', ar: 'مرحبا' }, examples: { de: 'Hallo Welt' } };
  const nameOf = (code: string) => code.toUpperCase();

  it('uses the front language, falling back to the first word', () => {
    expect(getCardFront(vocab, 'en')).toBe('hello');
    expect(getCardFront(vocab, 'fr')).toBe('hello');
    expect(getCardFront({ id: 's', type: 'standard', front: 'Q?' }, 'en')).toBe('Q?');
    expect(getCardFront(null, 'en')).toBe('');
  });

  it('lists back-side words with examples and skips missing translations', () => {
    expect(getCardBacks(vocab, ['de', 'fr'], nameOf)).toEqual([{ lang: 'DE', text: 'hallo', example: 'Hallo Welt' }]);
  });

  it('shows a standard card back as a single entry, joining array answers', () => {
    expect(getCardBacks({ id: 's', type: 'standard', back: 'A' }, [], nameOf)).toEqual([{ lang: '', text: 'A', example: null }]);
    expect(getCardBacks({ id: 's', type: 'standard', back: ['A', 'B'] }, [], nameOf)[0].text).toBe('A, B');
  });

  it('shuffles into a new array with the same items', () => {
    const input = [1, 2, 3, 4, 5];
    const output = shuffled(input);
    expect(output).not.toBe(input);
    expect([...output].sort()).toEqual(input);
  });
});
