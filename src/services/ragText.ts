// Pure helpers for retrieval-augmented chat: turning flashcards into embedding text, detecting
// edits, and ranking vectors. No I/O here, so everything is unit-testable.
import type { Card } from '@/types/models';

/** How many flashcards are retrieved for one question. */
export const RAG_TOP_K = 4;

/**
 * Minimum similarity (dot product of normalized vectors, i.e. cosine) for a card to count as relevant.
 * Tunable: lower finds more cards but admits noise; the arctic-embed model scores clearly related text around 0.4+.
 */
export const RAG_MIN_SCORE = 0.3;

/** Longest card text sent to the embedding model (its input limit is 512 tokens, roughly 2000 characters). */
export const EMBEDDING_TEXT_MAX_CHARS = 1200;

/** arctic-embed expects this prefix on search queries, but not on the documents being indexed. */
export const ARCTIC_QUERY_PREFIX = 'Represent this sentence for searching relevant passages: ';

/** A stored vector together with the id of the card it represents. */
export interface VectorEntry {
  id: string;
  vector: Float32Array;
}

/** A search hit: the card id and its similarity to the query. */
export interface ScoredId {
  id: string;
  score: number;
}

const joinNonEmpty = (parts: (string | undefined)[], separator: string) =>
  parts.filter((part): part is string => !!part?.trim()).join(separator);

/**
 * The text that represents a card for search: the topic title for context, then the card content.
 * Standard cards use front and back; vocabulary cards use every language's word and example.
 * Returns an empty string for a card with no content, which callers should skip.
 */
export const cardToEmbeddingText = (card: Card, topicTitle: string): string => {
  const content = card.type === 'standard'
    ? joinNonEmpty([card.front, Array.isArray(card.back) ? card.back.join('; ') : card.back], '\n')
    : joinNonEmpty([...Object.values(card.words ?? {}), ...Object.values(card.examples ?? {})], '\n');

  if (!content) return '';
  return joinNonEmpty([topicTitle, content], '\n').slice(0, EMBEDDING_TEXT_MAX_CHARS);
};

/** Short deterministic hash (FNV-1a, 32 bit) used to notice when a card's text changed. Not for security. */
export const hashText = (text: string): string => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};

/** Scales a vector to unit length so that a dot product equals cosine similarity. A zero vector stays zero. */
export const normalize = (vector: ArrayLike<number>): Float32Array => {
  let sumOfSquares = 0;
  for (let i = 0; i < vector.length; i++) sumOfSquares += vector[i] * vector[i];
  const length = Math.sqrt(sumOfSquares);

  const result = new Float32Array(vector.length);
  if (length === 0) return result;
  for (let i = 0; i < vector.length; i++) result[i] = vector[i] / length;
  return result;
};

/** Dot product of two equal-length vectors. */
export const dot = (a: Float32Array, b: Float32Array): number => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};

/**
 * The `k` entries most similar to `query`, best first, ignoring anything scoring below `minScore`.
 * Vectors must already be normalized. Entries whose length differs from the query are skipped.
 */
export const topK = (
  query: Float32Array,
  entries: VectorEntry[],
  k: number = RAG_TOP_K,
  minScore: number = RAG_MIN_SCORE
): ScoredId[] =>
  entries
    .filter(entry => entry.vector.length === query.length)
    .map(entry => ({ id: entry.id, score: dot(query, entry.vector) }))
    .filter(hit => hit.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
