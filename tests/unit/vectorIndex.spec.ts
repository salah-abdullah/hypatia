import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMBEDDING_DIMENSIONS } from '@/services/embeddings';
import { createVectorIndex, SYNC_CHUNK_SIZE, type IndexEntry, type IndexStore } from '@/services/vectorIndex';
import type { Card, Topic } from '@/types/models';

const MODEL = 'test-model';

/** In-memory stand-in for the localforage store. */
const createMemoryStore = () => {
  const data = new Map<string, unknown>();
  const store: IndexStore = {
    setItem: async (key, value) => { data.set(key, value); },
    removeItem: async key => { data.delete(key); },
    iterate: async callback => { [...data].forEach(([key, value]) => callback(value, key)); },
  };
  return { data, store };
};

/** A unit vector whose direction depends on the text, so different texts get different vectors. */
const vectorFor = (text: string): Float32Array => {
  const vector = new Float32Array(EMBEDDING_DIMENSIONS);
  vector[text.length % EMBEDDING_DIMENSIONS] = 1;
  return vector;
};

const card = (id: string, front: string, back = 'answer'): Card => ({ id, type: 'standard', front, back });
const topic = (id: string, cards: Card[], title = `Topic ${id}`): Topic => ({
  id, title, icon: '📘', description: '', cards,
});

describe('vector index', () => {
  let memory: ReturnType<typeof createMemoryStore>;
  let embed: ReturnType<typeof vi.fn<[string[]], Promise<Float32Array[]>>>;
  let index: ReturnType<typeof createVectorIndex>;

  beforeEach(() => {
    memory = createMemoryStore();
    embed = vi.fn(async (texts: string[]) => texts.map(vectorFor));
    index = createVectorIndex({ store: memory.store, embed, modelId: MODEL });
  });

  it('embeds every card on the first sync', async () => {
    const result = await index.syncIndex([topic('t1', [card('a', 'one'), card('b', 'two')])]);

    expect(result).toEqual({ embedded: 2, removed: 0, total: 2 });
    expect(memory.data.has('t1:a')).toBe(true);
    expect(memory.data.has('t1:b')).toBe(true);
    expect(await index.countIndexed()).toBe(2);
  });

  it('counts the cards a sync would embed, without embedding anything', async () => {
    const topics = [topic('t1', [card('a', 'one'), card('b', 'two')])];
    expect(await index.countPending(topics)).toBe(2);
    expect(embed).not.toHaveBeenCalled();

    await index.syncIndex(topics);
    expect(await index.countPending(topics)).toBe(0);

    expect(await index.countPending([topic('t1', [card('a', 'one'), card('b', 'two, edited'), card('c', 'new')])])).toBe(2);
  });

  it('does not embed again when nothing changed', async () => {
    const topics = [topic('t1', [card('a', 'one')])];
    await index.syncIndex(topics);
    embed.mockClear();

    const result = await index.syncIndex(topics);
    expect(result).toEqual({ embedded: 0, removed: 0, total: 1 });
    expect(embed).not.toHaveBeenCalled();
  });

  it('embeds only the card that was edited', async () => {
    await index.syncIndex([topic('t1', [card('a', 'one'), card('b', 'two')])]);
    embed.mockClear();

    const result = await index.syncIndex([topic('t1', [card('a', 'one'), card('b', 'two, edited')])]);
    expect(result.embedded).toBe(1);
    expect(embed).toHaveBeenCalledTimes(1);
    expect(embed.mock.calls[0][0][0]).toContain('two, edited');
  });

  it('removes entries of deleted cards and topics', async () => {
    await index.syncIndex([topic('t1', [card('a', 'one'), card('b', 'two')]), topic('t2', [card('c', 'three')])]);

    const result = await index.syncIndex([topic('t1', [card('a', 'one')])]);
    expect(result).toEqual({ embedded: 0, removed: 2, total: 1 });
    expect([...memory.data.keys()]).toEqual(['t1:a']);
  });

  it('skips cards without searchable content', async () => {
    const result = await index.syncIndex([topic('t1', [{ id: 'empty', type: 'standard' }, card('a', 'one')])]);
    expect(result.total).toBe(1);
    expect(memory.data.has('t1:empty')).toBe(false);
  });

  it('keeps cards with the same id in different topics apart', async () => {
    await index.syncIndex([topic('t1', [card('a', 'one')]), topic('t2', [card('a', 'one')])]);
    expect([...memory.data.keys()].sort()).toEqual(['t1:a', 't2:a']);
  });

  it('discards entries from another model and malformed records, then re-embeds', async () => {
    const stale: IndexEntry = {
      id: 't1:a', topicId: 't1', cardId: 'a', hash: 'x', modelId: 'old-model', vector: vectorFor('one'),
    };
    memory.data.set('t1:a', stale);
    memory.data.set('junk', { nonsense: true });

    const result = await index.syncIndex([topic('t1', [card('a', 'one')])]);
    expect(result.embedded).toBe(1);
    expect(result.removed).toBe(2);
    expect((memory.data.get('t1:a') as IndexEntry).modelId).toBe(MODEL);
    expect(memory.data.has('junk')).toBe(false);
  });

  it('discards entries whose vector has the wrong length', async () => {
    memory.data.set('t1:a', {
      id: 't1:a', topicId: 't1', cardId: 'a', hash: 'x', modelId: MODEL, vector: new Float32Array(3),
    });
    const result = await index.syncIndex([topic('t1', [card('a', 'one')])]);
    expect(result.embedded).toBe(1);
  });

  it('saves chunk by chunk and reports progress', async () => {
    const cards = Array.from({ length: SYNC_CHUNK_SIZE + 4 }, (_, i) => card(`c${i}`, `question ${i}`));
    const progress = vi.fn();

    await index.syncIndex([topic('t1', cards)], progress);
    expect(progress.mock.calls).toEqual([[SYNC_CHUNK_SIZE, cards.length], [cards.length, cards.length]]);
  });

  it('resumes after an interrupted sync without re-embedding finished chunks', async () => {
    const cards = Array.from({ length: SYNC_CHUNK_SIZE + 4 }, (_, i) => card(`c${i}`, `question ${i}`));
    const topics = [topic('t1', cards)];
    embed.mockImplementationOnce(async texts => texts.map(vectorFor));
    embed.mockImplementationOnce(async () => { throw new Error('GPU lost'); });

    await expect(index.syncIndex(topics)).rejects.toThrow('GPU lost');
    expect(memory.data.size).toBe(SYNC_CHUNK_SIZE);

    embed.mockClear();
    const result = await index.syncIndex(topics);
    expect(result.embedded).toBe(4);
    expect(memory.data.size).toBe(cards.length);
  });

  it('runs overlapping syncs one after another', async () => {
    const topics = [topic('t1', [card('a', 'one')])];
    await Promise.all([index.syncIndex(topics), index.syncIndex(topics)]);
    expect(embed).toHaveBeenCalledTimes(1);
  });

  describe('search', () => {
    beforeEach(async () => {
      await index.syncIndex([
        topic('t1', [card('a', 'short')]),
        topic('t2', [card('b', 'a considerably longer question here')]),
      ]);
    });

    it('returns the best matching card with its topic and card id', async () => {
      // A query identical to a stored vector must find exactly that card with a perfect score.
      const stored = memory.data.get('t2:b') as IndexEntry;
      const hits = await index.searchIndex(stored.vector, 4, 0.5);

      expect(hits).toHaveLength(1);
      expect(hits[0]).toMatchObject({ topicId: 't2', cardId: 'b' });
      expect(hits[0].score).toBeCloseTo(1);
    });

    it('limits the number of hits to k', async () => {
      const stored = memory.data.get('t2:b') as IndexEntry;
      expect(await index.searchIndex(stored.vector, 1, -1)).toHaveLength(1);
    });

    it('returns nothing when no card is similar enough', async () => {
      const orthogonal = new Float32Array(EMBEDDING_DIMENSIONS);
      orthogonal[EMBEDDING_DIMENSIONS - 1] = 1;
      expect(await index.searchIndex(orthogonal, 4, 0.3)).toEqual([]);
    });

    it('sees changes made by a later sync', async () => {
      await index.syncIndex([]);
      expect(await index.countIndexed()).toBe(0);
      expect(await index.searchIndex(vectorFor('anything'), 4, 0)).toEqual([]);
    });
  });

  it('clears every record', async () => {
    await index.syncIndex([topic('t1', [card('a', 'one')])]);
    await index.clearIndex();
    expect(memory.data.size).toBe(0);
    expect(await index.countIndexed()).toBe(0);
  });
});
