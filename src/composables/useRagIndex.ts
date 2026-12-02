import { readonly, ref } from 'vue';
import { useDatabaseStore } from '@/store/database';
import { useSettingsStore } from '@/store/settings';
import { withEmbeddingSession } from '@/services/embeddings';
import { vectorIndex } from '@/services/vectorIndex';
import { getErrorMessage } from '@/utils/error';

/** Where the flashcard search index stands. `off` is not a status: it is `ragEnabled` being false. */
export type RagStatus = 'idle' | 'downloading' | 'indexing' | 'ready' | 'error';

// Shared by every caller, so the settings screen and the background sync always agree.
const status = ref<RagStatus>('idle');
/** Embedding model download progress while `status` is `downloading`, from 0 to 1. */
const downloadProgress = ref(0);
/** Cards embedded so far and cards to embed in the current sync, while `status` is `indexing`. */
const indexingDone = ref(0);
const indexingTotal = ref(0);
const indexedCount = ref(0);
const errorMessage = ref('');

let runningSync: Promise<void> | null = null;

/** Loads the embedding model (downloading it on first use), then brings the index in line with the cards. */
const runSync = async () => {
  const { topics } = useDatabaseStore();
  try {
    if (await vectorIndex.countPending(topics) === 0) {
      // Already current: only entries of deleted cards need removing, so the model is not loaded.
      await vectorIndex.syncIndex(topics);
    } else {
      status.value = 'downloading';
      downloadProgress.value = 0;
      await withEmbeddingSession(async () => {
        status.value = 'indexing';
        indexingDone.value = 0;
        indexingTotal.value = 0;
        await vectorIndex.syncIndex(topics, (done, total) => {
          indexingDone.value = done;
          indexingTotal.value = total;
        });
      }, progress => { downloadProgress.value = progress; });
    }

    indexedCount.value = await vectorIndex.countIndexed();
    status.value = 'ready';
  } catch (err) {
    console.error('Flashcard indexing failed', err);
    errorMessage.value = getErrorMessage(err);
    status.value = 'error';
    throw err;
  }
};

/** Starts a sync unless one is already running, in which case the running one is returned. */
const sync = (): Promise<void> => {
  runningSync ??= runSync().finally(() => { runningSync = null; });
  return runningSync;
};

/**
 * State and actions for the flashcard search index used by RAG chat. All state is shared, so any
 * component sees the same status. Nothing here runs until an action is called.
 */
export const useRagIndex = () => {
  const settings = useSettingsStore();

  return {
    status: readonly(status),
    downloadProgress: readonly(downloadProgress),
    indexingDone: readonly(indexingDone),
    indexingTotal: readonly(indexingTotal),
    indexedCount: readonly(indexedCount),
    errorMessage: readonly(errorMessage),

    /**
     * Turns RAG on and builds the index, downloading the embedding model first if needed. If that fails,
     * RAG is switched back off so the toggle shows the truth, and the error is rethrown.
     */
    async enable() {
      settings.setRagEnabled(true);
      try {
        await sync();
      } catch (err) {
        settings.setRagEnabled(false);
        throw err;
      }
    },

    /** Turns RAG off. The index is kept, so turning it on again only embeds what changed in the meantime. */
    disable() {
      settings.setRagEnabled(false);
    },

    /** Brings the index in line with the current cards (new and edited cards are embedded, deleted ones removed). */
    sync,

    /** Throws the index away and embeds every card again. */
    async rebuild() {
      await runningSync?.catch(() => undefined);
      await vectorIndex.clearIndex();
      await sync();
    },

    /** Reads how many cards are already indexed, without loading the embedding model. */
    async refreshCount() {
      indexedCount.value = await vectorIndex.countIndexed();
      if (status.value === 'idle' && indexedCount.value > 0) status.value = 'ready';
    },
  };
};

/** Puts the shared state back to its starting values. Only meant for tests. */
export const resetRagIndexState = () => {
  status.value = 'idle';
  downloadProgress.value = 0;
  indexingDone.value = 0;
  indexingTotal.value = 0;
  indexedCount.value = 0;
  errorMessage.value = '';
  runningSync = null;
};
