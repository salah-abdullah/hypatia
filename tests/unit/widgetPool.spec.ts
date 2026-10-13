import { describe, expect, it } from 'vitest';
import { reactive } from 'vue';
import { buildWidgetPool, getCardBack, getCardFront, shuffle } from '@/services/widgetPool';
import { clonePlain } from '@/utils/clone';
import type { Card } from '@/types/models';

const prefs = { frontLanguage: 'en', backLanguages: ['de', 'fr'] };

const vocab = (id: string, topicId = 't1'): Card => ({
  id,
  topicId,
  words: { en: `en-${id}`, de: `de-${id}`, fr: `fr-${id}` },
  examples: { de: `Beispiel ${id}` }
});

describe('widget pool', () => {
  it('uses the front language and the selected back languages with examples', () => {
    const card = vocab('a');
    expect(getCardFront(card, 'en')).toBe('en-a');
    expect(getCardBack(card, ['de', 'fr'])).toBe('de-a\n"Beispiel a"\n\nfr-a');
  });

  it('falls back to the second word when no back language matches', () => {
    expect(getCardBack(vocab('a'), ['ku'])).toBe('de-a');
  });

  it('supports standard front/back cards', () => {
    const card: Card = { id: 's', front: 'Q', back: ['l1', 'l2'] };
    expect(getCardFront(card, 'en')).toBe('Q');
    expect(getCardBack(card, [])).toBe('l1\nl2');
  });

  it('places the specific card at index 0 so the shown word matches the pool', () => {
    const cards = Array.from({ length: 10 }, (_, i) => vocab(`c${i}`));
    const pool = buildWidgetPool(cards, prefs, { id: 'c7' });
    expect(pool[0].id).toBe('c7');
    expect(pool[0].f).toBe('en-c7');
    expect(pool[0].tId).toBe('t1');
    expect(new Set(pool.map(p => p.id)).size).toBe(10);
  });

  it('caps the pool size at 50', () => {
    const cards = Array.from({ length: 120 }, (_, i) => vocab(`c${i}`));
    expect(buildWidgetPool(cards, prefs)).toHaveLength(50);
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
