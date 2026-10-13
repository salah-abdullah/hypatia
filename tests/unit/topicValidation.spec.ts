import { describe, expect, it } from 'vitest';
import { normalizeTopics } from '@/services/topicValidation';

const validTopic = {
  id: 't1',
  title: 'Deck',
  icon: '💼',
  description: 'd',
  cards: [{ id: 'c1', front: 'a', back: 'b', learnedCount: 2 }]
};

describe('normalizeTopics', () => {
  it('keeps a valid topic intact', () => {
    const [topic] = normalizeTopics([validTopic]);
    expect(topic).toEqual(validTopic);
  });

  it('rejects non-array input', () => {
    expect(() => normalizeTopics({ cards: [] })).toThrow(/array/);
    expect(() => normalizeTopics('x')).toThrow(/array/);
  });

  it('rejects arrays with no usable topics instead of wiping data', () => {
    expect(() => normalizeTopics([1, null, { x: 1 }, [], { id: 'a', cards: 'nope' }])).toThrow(/no valid topics/);
  });

  it('drops invalid topics but keeps valid ones', () => {
    const result = normalizeTopics([null, validTopic, { id: 'x' }]);
    expect(result.map(t => t.id)).toEqual(['t1']);
  });

  it('drops unrenderable cards and bad optional fields', () => {
    const [topic] = normalizeTopics([
      {
        ...validTopic,
        cards: [
          { id: 'ok', front: 'a', back: 5, examples: 'bad' },
          { id: 'empty' },
          'string-card',
          { id: 'w', words: { en: 'hi', de: 'hallo' } }
        ]
      }
    ]);
    expect(topic.cards.map(c => c.id)).toEqual(['ok', 'w']);
    expect(topic.cards[0].back).toBeUndefined();
    expect(topic.cards[0].examples).toBeUndefined();
  });

  it('fills missing ids and display fields', () => {
    const [topic] = normalizeTopics([{ cards: [{ front: 'a' }] }]);
    expect(topic.id).toBeTruthy();
    expect(topic.title).toBe('Untitled topic');
    expect(topic.icon).toBe('📚');
    expect(topic.cards[0].id).toBeTruthy();
  });

  it('coerces numeric ids to strings', () => {
    const [topic] = normalizeTopics([{ id: 7, cards: [{ id: 3, front: 'a' }] }]);
    expect(topic.id).toBe('7');
    expect(topic.cards[0].id).toBe('3');
  });
});
