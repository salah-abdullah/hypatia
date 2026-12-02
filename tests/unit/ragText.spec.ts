import { describe, expect, it } from 'vitest';
import {
  cardToEmbeddingText,
  dot,
  EMBEDDING_TEXT_MAX_CHARS,
  hashText,
  normalize,
  topK,
  type VectorEntry,
} from '@/services/ragText';

describe('cardToEmbeddingText', () => {
  it('joins the topic title, front and back of a standard card', () => {
    const card = { id: '1', type: 'standard', front: 'What is a closure?', back: 'A function with its scope.' };
    expect(cardToEmbeddingText(card, 'JavaScript')).toBe('JavaScript\nWhat is a closure?\nA function with its scope.');
  });

  it('joins array backs', () => {
    const card = { id: '1', type: 'standard', front: 'Primary colors', back: ['red', 'blue', 'yellow'] };
    expect(cardToEmbeddingText(card, 'Art')).toContain('red; blue; yellow');
  });

  it('uses every word and example of a vocabulary card', () => {
    const card = {
      id: '1',
      type: 'vocabulary',
      words: { en: 'house', de: 'Haus' },
      examples: { en: 'The house is big.', de: 'Das Haus ist groß.' },
    };
    const text = cardToEmbeddingText(card, 'Home');
    for (const part of ['Home', 'house', 'Haus', 'The house is big.', 'Das Haus ist groß.']) {
      expect(text).toContain(part);
    }
  });

  it('returns an empty string for a card without content', () => {
    expect(cardToEmbeddingText({ id: '1', type: 'standard' }, 'Topic')).toBe('');
    expect(cardToEmbeddingText({ id: '2', type: 'vocabulary', words: { en: '  ' } }, 'Topic')).toBe('');
  });

  it('truncates long text to the character budget', () => {
    const card = { id: '1', type: 'standard', front: 'Q', back: 'x'.repeat(EMBEDDING_TEXT_MAX_CHARS * 2) };
    expect(cardToEmbeddingText(card, 'T').length).toBe(EMBEDDING_TEXT_MAX_CHARS);
  });
});

describe('hashText', () => {
  it('is stable for equal text and differs for changed text', () => {
    expect(hashText('hello')).toBe(hashText('hello'));
    expect(hashText('hello')).not.toBe(hashText('hellp'));
  });

  it('always returns 8 hex characters', () => {
    expect(hashText('')).toMatch(/^[0-9a-f]{8}$/);
    expect(hashText('some longer text with ünïcode')).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe('normalize and dot', () => {
  it('scales a vector to unit length', () => {
    const result = normalize([3, 4]);
    expect(result[0]).toBeCloseTo(0.6);
    expect(result[1]).toBeCloseTo(0.8);
    expect(dot(result, result)).toBeCloseTo(1);
  });

  it('keeps a zero vector at zero instead of producing NaN', () => {
    expect(Array.from(normalize([0, 0, 0]))).toEqual([0, 0, 0]);
  });

  it('makes the dot product of normalized vectors equal cosine similarity', () => {
    expect(dot(normalize([1, 0]), normalize([2, 0]))).toBeCloseTo(1);
    expect(dot(normalize([1, 0]), normalize([0, 5]))).toBeCloseTo(0);
    expect(dot(normalize([1, 0]), normalize([-3, 0]))).toBeCloseTo(-1);
  });
});

describe('topK', () => {
  const entry = (id: string, vector: number[]): VectorEntry => ({ id, vector: normalize(vector) });
  const entries = [
    entry('far', [0, 1]),
    entry('near', [1, 0.1]),
    entry('exact', [1, 0]),
    entry('mid', [1, 1]),
  ];
  const query = normalize([1, 0]);

  it('returns the best matches first', () => {
    expect(topK(query, entries, 3, 0).map(hit => hit.id)).toEqual(['exact', 'near', 'mid']);
  });

  it('limits the number of results to k', () => {
    expect(topK(query, entries, 1, 0)).toHaveLength(1);
  });

  it('drops entries below the minimum score', () => {
    const ids = topK(query, entries, 10, 0.9).map(hit => hit.id);
    expect(ids).toEqual(['exact', 'near']);
  });

  it('returns nothing for an empty index', () => {
    expect(topK(query, [], 4, 0)).toEqual([]);
  });

  it('skips entries whose dimension does not match the query', () => {
    const mixed = [entry('wrong-size', [1, 0, 0]), entry('ok', [1, 0])];
    expect(topK(query, mixed, 4, 0).map(hit => hit.id)).toEqual(['ok']);
  });
});
