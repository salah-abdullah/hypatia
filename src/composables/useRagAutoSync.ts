import { watchDebounced } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { computed } from 'vue';
import { useRagIndex } from '@/composables/useRagIndex';
import { useDatabaseStore } from '@/store/database';
import { useSettingsStore } from '@/store/settings';

/** How long the card list must stay unchanged before the index is synced, so bursts of edits sync once. */
export const RAG_SYNC_DEBOUNCE_MS = 5000;

/**
 * Keeps the flashcard index current while RAG is enabled: syncs once the database has loaded, and again
 * after cards are added or deleted. Edits to the text of an existing card are picked up by the next
 * app start or "Rebuild index", because watching every card's text would run on every study action.
 * Call once from a long-lived component such as `App.vue`.
 */
export const useRagAutoSync = () => {
  const { ragEnabled } = storeToRefs(useSettingsStore());
  const database = useDatabaseStore();
  const { topics, isDbReady } = storeToRefs(database);
  const rag = useRagIndex();

  // A cheap fingerprint that changes when topics or cards are added or removed.
  const cardCount = computed(() => topics.value.reduce((total, topic) => total + topic.cards.length, 0));

  watchDebounced(
    [ragEnabled, isDbReady, () => topics.value.length, cardCount],
    () => {
      if (!ragEnabled.value || !isDbReady.value) return;
      // A failed sync is already reflected in the shared status; there is nobody to hand the error to here.
      rag.sync().catch(() => undefined);
    },
    { debounce: RAG_SYNC_DEBOUNCE_MS, immediate: true }
  );

  void rag.refreshCount();
};
