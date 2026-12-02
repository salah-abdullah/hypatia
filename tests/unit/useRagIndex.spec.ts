import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

const mocks = vi.hoisted(() => ({
  topics: [{ id: 't1', title: 'Topic', icon: '', description: '', cards: [] }],
  vectorIndex: {
    countPending: vi.fn(),
    syncIndex: vi.fn(),
    countIndexed: vi.fn(),
    clearIndex: vi.fn(),
  },
  withEmbeddingSession: vi.fn(),
}));

vi.mock('@/store/database', () => ({ useDatabaseStore: () => ({ topics: mocks.topics }) }));
vi.mock('@/services/vectorIndex', () => ({ vectorIndex: mocks.vectorIndex }));
vi.mock('@/services/embeddings', () => ({ withEmbeddingSession: mocks.withEmbeddingSession }));

import { resetRagIndexState, useRagIndex } from '@/composables/useRagIndex';
import { useSettingsStore } from '@/store/settings';

describe('useRagIndex', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    resetRagIndexState();
    useSettingsStore().setRagEnabled(false);

    mocks.vectorIndex.countPending.mockReset().mockResolvedValue(3);
    mocks.vectorIndex.syncIndex.mockReset().mockResolvedValue({ embedded: 3, removed: 0, total: 3 });
    mocks.vectorIndex.countIndexed.mockReset().mockResolvedValue(3);
    mocks.vectorIndex.clearIndex.mockReset().mockResolvedValue(undefined);
    // Runs the task like the real session would, after reporting 50% download progress.
    mocks.withEmbeddingSession.mockReset().mockImplementation(async (task, onProgress) => {
      onProgress?.(0.5);
      return task();
    });
  });

  it('enables RAG, indexes the cards and ends up ready', async () => {
    const rag = useRagIndex();
    await rag.enable();

    expect(useSettingsStore().ragEnabled).toBe(true);
    expect(rag.status.value).toBe('ready');
    expect(rag.indexedCount.value).toBe(3);
    expect(mocks.vectorIndex.syncIndex).toHaveBeenCalledOnce();
  });

  it('reports download and indexing progress while running', async () => {
    const seen: string[] = [];
    const rag = useRagIndex();
    mocks.vectorIndex.syncIndex.mockImplementation(async (_topics, onProgress) => {
      seen.push(`${rag.status.value} ${rag.downloadProgress.value}`);
      onProgress(2, 3);
      seen.push(`${rag.indexingDone.value}/${rag.indexingTotal.value}`);
    });

    await rag.sync();
    expect(seen).toEqual(['indexing 0.5', '2/3']);
  });

  it('does not load the embedding model when the index is already current', async () => {
    mocks.vectorIndex.countPending.mockResolvedValue(0);
    const rag = useRagIndex();
    await rag.sync();

    expect(mocks.withEmbeddingSession).not.toHaveBeenCalled();
    expect(mocks.vectorIndex.syncIndex).toHaveBeenCalledOnce(); // still removes entries of deleted cards
    expect(rag.status.value).toBe('ready');
  });

  it('switches RAG back off and shows the error when enabling fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.withEmbeddingSession.mockRejectedValue(new Error('download failed'));
    const rag = useRagIndex();

    await expect(rag.enable()).rejects.toThrow('download failed');
    expect(useSettingsStore().ragEnabled).toBe(false);
    expect(rag.status.value).toBe('error');
    expect(rag.errorMessage.value).toBe('download failed');
    error.mockRestore();
  });

  it('shares one running sync between callers', async () => {
    const rag = useRagIndex();
    await Promise.all([rag.sync(), rag.sync()]);
    expect(mocks.vectorIndex.syncIndex).toHaveBeenCalledOnce();
  });

  it('can sync again after a sync finished', async () => {
    const rag = useRagIndex();
    await rag.sync();
    await rag.sync();
    expect(mocks.vectorIndex.syncIndex).toHaveBeenCalledTimes(2);
  });

  it('disable turns RAG off but keeps the index', async () => {
    const rag = useRagIndex();
    await rag.enable();
    rag.disable();

    expect(useSettingsStore().ragEnabled).toBe(false);
    expect(mocks.vectorIndex.clearIndex).not.toHaveBeenCalled();
  });

  it('rebuild clears the index and embeds everything again', async () => {
    const rag = useRagIndex();
    await rag.rebuild();

    expect(mocks.vectorIndex.clearIndex).toHaveBeenCalledOnce();
    expect(mocks.vectorIndex.syncIndex).toHaveBeenCalledOnce();
    expect(rag.status.value).toBe('ready');
  });

  it('refreshCount shows an existing index as ready without loading the model', async () => {
    const rag = useRagIndex();
    await rag.refreshCount();

    expect(rag.indexedCount.value).toBe(3);
    expect(rag.status.value).toBe('ready');
    expect(mocks.withEmbeddingSession).not.toHaveBeenCalled();
  });

  it('refreshCount leaves the status idle when nothing is indexed', async () => {
    mocks.vectorIndex.countIndexed.mockResolvedValue(0);
    const rag = useRagIndex();
    await rag.refreshCount();
    expect(rag.status.value).toBe('idle');
  });
});
