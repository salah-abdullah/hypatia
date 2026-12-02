// Persistent vector index of the user's flashcards. Each card is embedded once and stored in its own
// IndexedDB store, so backup import/export (which clears the topics store) never touches it. The index
// is rebuilt incrementally: only new or edited cards are embedded, and entries of deleted cards are dropped.
import localforage from 'localforage';
import { EMBEDDING_DIMENSIONS, EMBEDDING_MODEL_ID, embedTexts } from '@/services/embeddings';
import {
  cardToEmbeddingText,
  hashText,
  RAG_MIN_SCORE,
  RAG_TOP_K,
  topK,
  type VectorEntry,
} from '@/services/ragText';
import type { Topic } from '@/types/models';

/** How many cards are embedded (and saved) per step, so an interrupted sync keeps its progress. */
export const SYNC_CHUNK_SIZE = 16;

/** One indexed flashcard. */
export interface IndexEntry {
  /** `${topicId}:${cardId}`, unique across topics. */
  id: string;
  topicId: string;
  cardId: string;
  /** Hash of the text that was embedded; a different hash means the card was edited. */
  hash: string;
  /** Embedding model that produced the vector; entries from another model are discarded. */
  modelId: string;
  /** Unit-length vector with `EMBEDDING_DIMENSIONS` components. */
  vector: Float32Array;
}

/** A search hit. */
export interface IndexHit {
  topicId: string;
  cardId: string;
  score: number;
}

/** What a sync did. */
export interface SyncResult {
  /** Cards embedded during this sync. */
  embedded: number;
  /** Entries removed (deleted cards or an outdated model). */
  removed: number;
  /** Cards in the index afterwards. */
  total: number;
}

/** Called after each saved chunk with how many cards are done out of how many need embedding. */
export type SyncProgressCallback = (done: number, total: number) => void;

/** The part of localforage this module needs, so tests can supply an in-memory store. */
export interface IndexStore {
  setItem(key: string, value: IndexEntry): Promise<unknown>;
  removeItem(key: string): Promise<void>;
  /** Calls `callback` for every stored record. */
  iterate(callback: (value: unknown, key: string) => void): Promise<unknown>;
}

export interface VectorIndexOptions {
  store: IndexStore;
  /** Embeds card texts into unit-length vectors, in order. */
  embed: (texts: string[]) => Promise<Float32Array[]>;
  modelId: string;
}

/** Runtime check for records read from storage, which may be malformed or from an older version. */
const isValidEntry = (value: unknown, modelId: string): value is IndexEntry => {
  const entry = value as IndexEntry | null;
  return !!entry
    && typeof entry.id === 'string'
    && typeof entry.topicId === 'string'
    && typeof entry.cardId === 'string'
    && typeof entry.hash === 'string'
    && entry.modelId === modelId
    && entry.vector instanceof Float32Array
    && entry.vector.length === EMBEDDING_DIMENSIONS;
};

/** A card that should be in the index, with the text to embed. */
interface WantedCard {
  id: string;
  topicId: string;
  cardId: string;
  text: string;
  hash: string;
}

/** Every card with searchable content, across all topics. Cards without content are skipped. */
const collectWantedCards = (topics: Topic[]): WantedCard[] =>
  topics.flatMap(topic =>
    topic.cards.flatMap(card => {
      const text = cardToEmbeddingText(card, topic.title);
      if (!text) return [];
      return [{ id: `${topic.id}:${card.id}`, topicId: String(topic.id), cardId: card.id, text, hash: hashText(text) }];
    })
  );

const chunk = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

/** Creates a vector index on top of the given storage and embedding function. */
export const createVectorIndex = ({ store, embed, modelId }: VectorIndexOptions) => {
  // In-memory copy used for searching; null until first needed and after every change to storage.
  let cache: IndexEntry[] | null = null;

  /** Reads all records. Malformed ones and ones from another model are reported as `discardedKeys`. */
  const loadEntries = async (): Promise<{ valid: IndexEntry[]; discardedKeys: string[] }> => {
    const valid: IndexEntry[] = [];
    const discardedKeys: string[] = [];
    await store.iterate((value, key) => {
      if (isValidEntry(value, modelId)) valid.push(value);
      else discardedKeys.push(key);
    });
    return { valid, discardedKeys };
  };

  const getEntries = async (): Promise<IndexEntry[]> => {
    cache ??= (await loadEntries()).valid;
    return cache;
  };

  // Syncs and clears run one at a time so two overlapping calls cannot embed the same card twice.
  let queue: Promise<unknown> = Promise.resolve();
  const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const result = queue.then(task, task);
    queue = result.catch(() => undefined);
    return result;
  };

  /** Compares the cards with the stored entries: what must be embedded and which keys must be deleted. */
  const planSync = async (topics: Topic[]) => {
    const { valid, discardedKeys } = await loadEntries();
    const wanted = collectWantedCards(topics);
    const wantedIds = new Set(wanted.map(card => card.id));
    const existing = new Map(valid.map(entry => [entry.id, entry]));

    return {
      wanted,
      toEmbed: wanted.filter(card => existing.get(card.id)?.hash !== card.hash),
      staleKeys: [...discardedKeys, ...valid.filter(entry => !wantedIds.has(entry.id)).map(entry => entry.id)],
    };
  };

  const runSync = async (topics: Topic[], onProgress?: SyncProgressCallback): Promise<SyncResult> => {
    cache = null;
    const { wanted, toEmbed, staleKeys } = await planSync(topics);
    await Promise.all(staleKeys.map(key => store.removeItem(key)));

    let done = 0;
    for (const group of chunk(toEmbed, SYNC_CHUNK_SIZE)) {
      const vectors = await embed(group.map(card => card.text));
      await Promise.all(group.map((card, i) => store.setItem(card.id, {
        id: card.id,
        topicId: card.topicId,
        cardId: card.cardId,
        hash: card.hash,
        modelId,
        vector: vectors[i],
      })));
      done += group.length;
      onProgress?.(done, toEmbed.length);
    }

    cache = null;
    return { embedded: toEmbed.length, removed: staleKeys.length, total: wanted.length };
  };

  return {
    /**
     * Brings the index in line with `topics`: embeds new and edited cards, removes entries for cards that no
     * longer exist, and discards entries from another model. Each chunk is saved as it completes, so a sync
     * that is interrupted (app closed, GPU lost) resumes where it stopped on the next call.
     */
    syncIndex: (topics: Topic[], onProgress?: SyncProgressCallback): Promise<SyncResult> =>
      runExclusive(() => runSync(topics, onProgress)),

    /**
     * How many cards a sync would have to embed right now (new, edited, or embedded by another model).
     * Lets callers skip loading the embedding model when the index is already current.
     */
    async countPending(topics: Topic[]): Promise<number> {
      return (await planSync(topics)).toEmbed.length;
    },

    /** The cards most similar to `queryVector` (unit length), best first. Empty when nothing is relevant enough. */
    async searchIndex(queryVector: Float32Array, k = RAG_TOP_K, minScore = RAG_MIN_SCORE): Promise<IndexHit[]> {
      const entries = await getEntries();
      const byId = new Map(entries.map(entry => [entry.id, entry]));
      const vectors: VectorEntry[] = entries.map(({ id, vector }) => ({ id, vector }));

      return topK(queryVector, vectors, k, minScore).flatMap(({ id, score }) => {
        const entry = byId.get(id);
        return entry ? [{ topicId: entry.topicId, cardId: entry.cardId, score }] : [];
      });
    },

    /** Number of cards currently in the index. */
    async countIndexed(): Promise<number> {
      return (await getEntries()).length;
    },

    /** Deletes every record, e.g. when the user turns RAG off or rebuilds from scratch. */
    clearIndex: (): Promise<void> => runExclusive(async () => {
      cache = null;
      const keys: string[] = [];
      await store.iterate((_, key) => { keys.push(key); });
      await Promise.all(keys.map(key => store.removeItem(key)));
    }),
  };
};

const indexStore = localforage.createInstance({ name: 'FlashcardApp', storeName: 'embeddings' });

/** The app-wide index, stored in the `embeddings` IndexedDB store and filled by the on-device embedding model. */
export const vectorIndex = createVectorIndex({
  store: indexStore,
  embed: texts => embedTexts(texts, 'passage'),
  modelId: EMBEDDING_MODEL_ID,
});
