<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300"
    :class="isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'"
    @click="emit('close')"
  ></div>

  <!-- Panel sliding in from the left -->
  <aside
    class="fixed top-0 bottom-0 left-0 z-50 w-[85%] max-w-xs flex flex-col bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-300 ease-out"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full'"
    :aria-hidden="!isOpen"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <div class="flex items-center justify-between gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 border-b border-slate-200 dark:border-slate-700">
      <h2 class="m-0 text-lg font-bold text-slate-800 dark:text-slate-100">{{ $t('chat.history') }}</h2>
      <AppButton variant="subtle" size="sm" icon :title="$t('chat.close')" :aria-label="$t('chat.close')" @click="emit('close')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </AppButton>
    </div>

    <AppButton variant="secondary" block class="mx-3 mt-3 !w-auto" @click="emit('new')">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      {{ $t('chat.new_chat') }}
    </AppButton>

    <div class="flex-1 overflow-y-auto p-2 mt-1">
      <p v-if="conversations.length === 0" class="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
        {{ $t('chat.no_history') }}
      </p>
      <ul v-else class="list-none m-0 p-0">
        <li v-for="c in conversations" :key="c.id" class="group flex items-center gap-1">
          <button
            class="flex-1 min-w-0 text-left px-3! py-2.5! rounded-lg! leading-normal! cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
            :class="c.id === currentId ? 'bg-slate-100 dark:bg-slate-800' : 'bg-transparent'"
            @click="emit('open', c.id)"
          >
            <span class="block truncate font-medium text-slate-800 dark:text-slate-100">{{ c.title || $t('chat.untitled') }}</span>
            <span class="block text-xs text-slate-500 dark:text-slate-400">{{ formatDate(c.updatedAt) }}</span>
          </button>
          <AppButton variant="danger-subtle" size="sm" icon :title="$t('chat.delete_chat')" :aria-label="$t('chat.delete_chat')" @click="emit('remove', c.id)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </AppButton>
        </li>
      </ul>
    </div>
  </aside>
</template>

<script setup lang="ts">
import AppButton from '@/components/AppButton.vue';
import { useI18n } from 'vue-i18n';
import type { Conversation } from '@/services/chatStorage';

const SWIPE_CLOSE_THRESHOLD_PX = 60;

defineProps<{
  isOpen: boolean;
  conversations: Conversation[];
  currentId: string | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'new'): void;
  (e: 'open', id: string): void;
  (e: 'remove', id: string): void;
}>();

const { t: $t, locale } = useI18n();

const formatDate = (timestamp: number) =>
  new Date(timestamp).toLocaleString(locale.value, { dateStyle: 'medium', timeStyle: 'short' });

// Swipe left on the panel to close it.
let touchStartX = 0;
const onTouchStart = (event: TouchEvent) => { touchStartX = event.touches[0].clientX; };
const onTouchEnd = (event: TouchEvent) => {
  if (touchStartX - event.changedTouches[0].clientX > SWIPE_CLOSE_THRESHOLD_PX) emit('close');
};
</script>
