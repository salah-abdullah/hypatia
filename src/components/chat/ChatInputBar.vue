<template>
  <div class="max-w-3xl mx-auto w-full px-3 pt-2 pb-[calc(12px+env(safe-area-inset-bottom))]">
    <div class="flex items-end gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl pl-4 pr-2 py-2 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.25)] transition focus-within:border-indigo-400 dark:focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
      <textarea
        ref="inputRef"
        v-model="text"
        :placeholder="$t('chat.message_ai')"
        rows="1"
        class="flex-1 bg-transparent border-none py-2 text-base text-slate-900 dark:text-slate-50 resize-none outline-none max-h-[160px] placeholder-slate-400 dark:placeholder-slate-500"
        @input="autoGrow"
        @keydown.enter.exact.prevent="submit"
      ></textarea>

      <AppButton
        v-if="isGenerating"
        variant="danger"
        icon
        :title="$t('chat.stop_generating')"
        :aria-label="$t('chat.stop_generating')"
        @click="emit('stop')"
      >
        <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
      </AppButton>
      <AppButton
        v-else
        icon
        :disabled="!canSend"
        :title="$t('chat.send')"
        :aria-label="$t('chat.send')"
        @click="submit"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
      </AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import AppButton from '@/components/AppButton.vue';

const props = defineProps<{ isGenerating: boolean }>();
const emit = defineEmits<{ send: [text: string]; stop: [] }>();

const text = ref('');
const inputRef = ref<HTMLTextAreaElement | null>(null);

const canSend = computed(() => !props.isGenerating && text.value.trim().length > 0);

// Grow with the content up to the CSS max-height (Shift+Enter inserts a new line).
const autoGrow = () => {
  const el = inputRef.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
};

const submit = () => {
  if (!canSend.value) return;
  emit('send', text.value);
  text.value = '';
  if (inputRef.value) inputRef.value.style.height = 'auto'; // shrink the auto-grown textarea back
};
</script>
