import { tryOnScopeDispose, useDocumentVisibility } from '@vueuse/core';
import { watch } from 'vue';
import { getIsEngineBusy, unloadLocalEngine } from '@/services/ai';
import { createIdleUnloader, IDLE_UNLOAD_MS } from '@/services/idleUnload';

/**
 * Releases the local AI model from GPU memory once the app has been hidden for `IDLE_UNLOAD_MS`.
 * The countdown stops when the app becomes visible again, and the model reloads from the on-disk
 * cache on next use. Call once from a long-lived component such as `App.vue`.
 */
export const useIdleModelUnload = () => {
  const unloader = createIdleUnloader({
    delayMs: IDLE_UNLOAD_MS,
    isBusy: getIsEngineBusy,
    unload: unloadLocalEngine,
  });

  const visibility = useDocumentVisibility();
  watch(visibility, state => (state === 'hidden' ? unloader.start() : unloader.cancel()));

  tryOnScopeDispose(unloader.cancel);
};
