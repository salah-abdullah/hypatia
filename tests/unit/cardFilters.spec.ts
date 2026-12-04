import { describe, it, expect } from 'vitest';
import { filterAndSortCards } from '@/composables/useCardFilters';
import { getCardFront, getCardBack, shuffled } from '@/services/cardDisplay';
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
  it('returns the front text, or an empty string for a missing card or front', () => {
    expect(getCardFront({ id: 's', type: 'standard', front: 'Q?' })).toBe('Q?');
    expect(getCardFront({ id: 's', type: 'standard' })).toBe('');
    expect(getCardFront(null)).toBe('');
  });

  it('returns the back text, joining array answers', () => {
    expect(getCardBack({ id: 's', type: 'standard', back: 'A' })).toBe('A');
    expect(getCardBack({ id: 's', type: 'standard', back: ['A', 'B'] })).toBe('A, B');
    expect(getCardBack(null)).toBe('');
  });

  it('shuffles into a new array with the same items', () => {
    const input = [1, 2, 3, 4, 5];
    const output = shuffled(input);
    expect(output).not.toBe(input);
    expect([...output].sort()).toEqual(input);
  });
});
