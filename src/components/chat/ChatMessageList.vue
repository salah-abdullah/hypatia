<template>
  <div class="flex flex-col gap-6 pb-4 grow">
    <div
      v-for="(msg, index) in messages"
      :key="index"
      class="flex w-full group animate-[slideUpFade_0.35s_cubic-bezier(0.16,1,0.3,1)_forwards]"
      :class="{ 'justify-end': msg.role === 'user', 'justify-start': msg.role === 'assistant', 'justify-center': msg.role === 'system' }"
    >
      <!-- User: compact bubble on the right -->
      <div v-if="msg.role === 'user'" class="max-w-[85%] md:max-w-[75%] py-2.5 px-4 rounded-3xl rounded-br-lg bg-indigo-600 text-white leading-relaxed whitespace-pre-wrap break-words shadow-sm">
        {{ msg.content }}
      </div>

      <!-- Assistant: avatar + plain text on the page, with a copy action -->
      <div v-else-if="msg.role === 'assistant'" class="flex items-start gap-3 w-full">
        <div class="flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
          <ion-icon :icon="sparklesOutline" class="text-base"></ion-icon>
        </div>
        <div class="min-w-0 flex-1 text-slate-800 dark:text-slate-100 leading-relaxed">
          <!-- renderMarkdown HTML-escapes the model output before adding its own tags -->
          <div v-if="msg.content" class="markdown-body m-0 break-words" v-html="renderMarkdown(msg.content)"></div>
          <AppButton
            v-if="msg.content && !(isGenerating && index === messages.length - 1)"
            variant="subtle"
            size="sm"
            class="mt-1 -ml-3"
            @click="copy(msg.content, index)"
          >
            <svg v-if="copiedIndex === index" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            {{ copiedIndex === index ? $t('chat.copied') : $t('chat.copy') }}
          </AppButton>

          <!-- Flashcards the AI was given as context (RAG); plain text, never HTML -->
          <div v-if="msg.sources?.length" class="mt-2 flex flex-wrap items-center gap-1.5">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">{{ $t('chat.sources') }}</span>
            <ul class="m-0 p-0 list-none flex flex-wrap gap-1.5">
              <li v-for="source in msg.sources" :key="source.topicId + ':' + source.cardId">
                <button
                  type="button"
                  class="max-w-56 truncate rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1 text-xs text-slate-700 dark:text-slate-200 cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
                  :title="source.title"
                  @click="openSource(source)"
                >{{ source.title }}</button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- System / error notice -->
      <div v-else class="text-red-600 dark:text-red-300 text-sm font-medium bg-red-50 dark:bg-red-900/20 py-2 px-4 rounded-2xl border border-red-100 dark:border-red-800/30 text-center">
        {{ msg.content }}
      </div>
    </div>

    <!-- Thinking indicator: avatar + bouncing dots -->
    <div v-if="isTyping" class="flex items-center gap-3" role="status" :aria-label="$t('chat.ai_thinking')">
      <div class="flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
        <ion-icon :icon="sparklesOutline" class="text-base"></ion-icon>
      </div>
      <div class="flex items-center gap-1">
        <span v-for="n in 3" :key="n" class="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" :style="{ animationDelay: (n - 1) * 150 + 'ms' }"></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonIcon } from '@ionic/vue';
import { sparklesOutline } from 'ionicons/icons';
import AppButton from '@/components/AppButton.vue';
import { renderMarkdown } from '@/services/markdown';
import type { ChatMessage, ChatSource } from '@/services/ai';

const COPIED_FEEDBACK_MS = 1500;

defineProps<{ messages: ChatMessage[]; isTyping: boolean; isGenerating: boolean }>();

const router = useRouter();
const copiedIndex = ref<number | null>(null);

/** Opens the topic that contains the flashcard the AI used. */
const openSource = (source: ChatSource) => router.push(`/topic/${encodeURIComponent(source.topicId)}`);

const copy = async (text: string, index: number) => {
  try {
    await navigator.clipboard.writeText(text);
    copiedIndex.value = index;
    setTimeout(() => { if (copiedIndex.value === index) copiedIndex.value = null; }, COPIED_FEEDBACK_MS);
  } catch (error: unknown) {
    console.warn('Could not copy to clipboard:', error);
  }
};
</script>

<style scoped>
.markdown-body {
  margin: 0;
  word-break: break-word;
}
.markdown-body :deep(p:last-child) {
  margin-bottom: 0;
}
.markdown-body :deep(p:first-child) {
  margin-top: 0;
}
.markdown-body :deep(pre) {
  background: #f1f5f9;
  padding: 12px;
  border-radius: 12px;
  overflow-x: auto;
}
.markdown-body :deep(code) {
  background: #f1f5f9;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
}
.dark .markdown-body :deep(pre),
.dark .markdown-body :deep(code) {
  background: #1e293b;
}
.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: 1.25rem;
}
.markdown-body :deep(.ai-thought-process) {
  margin: 12px 0;
  border-left: 3px solid #3b82f6;
  background: linear-gradient(to right, rgba(59, 130, 246, 0.05), transparent);
  border-radius: 0 8px 8px 0;
  overflow: hidden;
  transition: all 0.3s ease;
}
.markdown-body :deep(.thought-header) {
  padding: 10px 14px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #3b82f6;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  user-select: none;
  list-style: none;
}
.markdown-body :deep(.thought-header::-webkit-details-marker) {
  display: none;
}
.markdown-body :deep(.thought-header::before) {
  content: '▶';
  font-size: 0.7rem;
  transition: transform 0.2s ease;
}
.markdown-body :deep(.ai-thought-process[open] .thought-header::before) {
  transform: rotate(90deg);
}
.markdown-body :deep(.thought-content) {
  padding: 0 14px 14px 32px;
  font-size: 0.9rem;
  color: #64748b;
  opacity: 0.9;
  line-height: 1.6;
}
.markdown-body :deep(.pulsing-dot) {
  width: 8px;
  height: 8px;
  background: #3b82f6;
  border-radius: 50%;
  margin-left: 4px;
  animation: pulseDot 1.5s infinite;
}
@keyframes pulseDot {
  0% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
  50% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 6px rgba(59, 130, 246, 0); }
  100% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}
</style>
