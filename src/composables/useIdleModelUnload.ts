import { tryOnScopeDispose, useDocumentVisibility } from '@vueuse/core';
import { watch } from 'vue';
import { getIsEngineBusy, unloadLocalEngine } from '@/services/ai';
import { getIsEmbeddingBusy, unloadEmbeddingEngine } from '@/services/embeddings';
import { createIdleUnloader, IDLE_UNLOAD_MS } from '@/services/idleUnload';

/**
 * Releases the chat and embedding models from GPU memory once the app has been hidden for
 * `IDLE_UNLOAD_MS`. The countdown stops when the app becomes visible again, and the models reload
 * from the on-disk cache on next use. Call once from a long-lived component such as `App.vue`.
 */
export const useIdleModelUnload = () => {
  const unloader = createIdleUnloader({
    delayMs: IDLE_UNLOAD_MS,
    isBusy: () => getIsEngineBusy() || getIsEmbeddingBusy(),
    // Both unloads start together so one failing does not keep the other model in memory.
    unload: async () => {
      await Promise.all([unloadLocalEngine(), unloadEmbeddingEngine()]);
    },
  });

  const visibility = useDocumentVisibility();
  watch(visibility, state => (state === 'hidden' ? unloader.start() : unloader.cancel()));

  tryOnScopeDispose(unloader.cancel);
};
