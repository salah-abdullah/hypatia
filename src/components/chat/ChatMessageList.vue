<template>
  <div class="flex flex-col gap-5 pb-4 grow">
    <div
      v-for="(msg, index) in messages"
      :key="index"
      class="flex w-full group"
      :class="{ 'justify-end': msg.role === 'user', 'justify-start': msg.role === 'assistant', 'justify-center': msg.role === 'system' }"
    >
      <div v-if="msg.role !== 'system'" class="max-w-[85%] py-4 px-5 rounded-[24px] text-[1.05rem] leading-relaxed animate-[slideUpFade_0.4s_cubic-bezier(0.16,1,0.3,1)_forwards] transition-all hover:shadow-lg"
           :class="msg.role === 'user'
             ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-br-[8px] shadow-[0_10px_25px_rgba(59,130,246,0.25)]'
             : 'bg-white/90 dark:bg-slate-800/90 backdrop-blur-md text-slate-900 dark:text-slate-50 border border-slate-200/50 dark:border-slate-700/50 rounded-bl-[8px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.15)]'">
        <!-- renderMarkdown HTML-escapes the model output before adding its own tags -->
        <div v-if="msg.role === 'assistant'" class="markdown-body m-0 break-words" v-html="renderMarkdown(msg.content)"></div>
        <div v-else class="m-0 break-words font-medium">{{ msg.content }}</div>
      </div>
      <div v-else class="text-red-500 text-[0.85rem] font-bold bg-red-50 dark:bg-red-900/20 py-2.5 px-5 rounded-2xl border border-red-100 dark:border-red-800/30 text-center self-center shadow-sm">
        {{ msg.content }}
      </div>
    </div>

    <div v-if="isTyping" class="flex justify-start py-2 animate-[slideIn_0.3s_ease-out]">
      <div class="flex items-center gap-2.5 py-2.5 px-5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-blue-500/20 rounded-full shadow-[0_8px_20px_rgba(59,130,246,0.12)] text-blue-500 text-[0.9rem] font-bold">
        <svg class="w-4.5 h-4.5 animate-[spinPulse_2s_linear_infinite]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
        </svg>
        <span class="tracking-wide">{{ $t('chat.ai_thinking') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { renderMarkdown } from '@/services/markdown';
import type { ChatMessage } from '@/services/ai';

defineProps<{ messages: ChatMessage[]; isTyping: boolean }>();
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
  border-radius: 8px;
  overflow-x: auto;
}
.markdown-body :deep(code) {
  background: #f1f5f9;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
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
