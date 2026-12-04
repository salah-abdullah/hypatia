import { describe, expect, it } from 'vitest';
import { reactive } from 'vue';
import { buildWidgetPool, getCardBack, getCardFront, shuffle } from '@/services/widgetPool';
import { clonePlain } from '@/utils/clone';
import type { Card } from '@/types/models';

const qa = (id: string, topicId = 't1'): Card => ({
  id,
  topicId,
  type: 'standard',
  front: `question-${id}`,
  back: `answer-${id}`
});

describe('widget pool', () => {
  it('uses the question as the front and the answer as the back', () => {
    const card = qa('a');
    expect(getCardFront(card)).toBe('question-a');
    expect(getCardBack(card)).toBe('answer-a');
  });

  it('puts a list of answers on separate lines', () => {
    const card: Card = { id: 's', front: 'Q', back: ['l1', 'l2'] };
    expect(getCardBack(card)).toBe('l1\nl2');
  });

  it('returns empty text for a card without a front or back', () => {
    expect(getCardFront({ id: 'e' })).toBe('');
    expect(getCardBack({ id: 'e' })).toBe('');
  });

  it('places the specific card at index 0 so the shown word matches the pool', () => {
    const cards = Array.from({ length: 10 }, (_, i) => qa(`c${i}`));
    const pool = buildWidgetPool(cards, { id: 'c7' });
    expect(pool[0].id).toBe('c7');
    expect(pool[0].f).toBe('question-c7');
    expect(pool[0].tId).toBe('t1');
    expect(new Set(pool.map(p => p.id)).size).toBe(10);
  });

  it('caps the pool size at 50', () => {
    const cards = Array.from({ length: 120 }, (_, i) => qa(`c${i}`));
    expect(buildWidgetPool(cards)).toHaveLength(50);
  });

  it('shuffle keeps every item and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5, 6];
    const out = shuffle(input);
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('clonePlain', () => {
  it('copies Vue reactive state that structuredClone rejects', () => {
    const state = reactive({ cards: [{ id: 'a', learnedCount: 1 }] });
    expect(() => structuredClone(state)).toThrow();
    const copy = clonePlain(state);
    copy.cards[0].learnedCount = 5;
    expect(state.cards[0].learnedCount).toBe(1);
  });
});
