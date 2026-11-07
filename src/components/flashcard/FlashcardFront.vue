<template>
  <div class="absolute w-full h-full [backface-visibility:hidden] rounded-[32px] shadow-[0_24px_48px_rgba(99,102,241,0.15),0_12px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_24px_48px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.05)] border border-white/80 dark:border-slate-700/50 flex flex-col overflow-hidden bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 items-center justify-center">
    <div class="flex flex-col items-center gap-4" v-if="card.type !== 'standard'">
      <div class="flex items-center gap-3" :dir="frontLanguage === 'ar' ? 'rtl' : 'ltr'">
        <h2 class="text-[clamp(1.8rem,6vw,2.8rem)] font-extrabold text-slate-800 dark:text-slate-100 m-0 text-center tracking-tight drop-shadow-sm">{{ frontWord }}</h2>
        <button class="bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 text-indigo-600 dark:text-indigo-400 border-none !rounded-full w-12 h-12 flex items-center justify-center cursor-pointer shadow-sm transition-all hover:scale-110 hover:shadow-md" @click.stop="speak(frontWord, frontLanguage)" title="Listen">
          <svg class="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
        </button>
      </div>
    </div>
    <div class="flex items-center justify-center p-10 h-full w-full text-center box-border" v-else>
      <h2 class="text-[clamp(1.4rem,5vw,2.2rem)] font-bold text-slate-800 dark:text-slate-100 leading-tight m-0">{{ card.front }}</h2>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { speak } from '@/utils/speech';
import type { Card } from '@/types/models';

const props = defineProps<{ card: Card; frontLanguage: string }>();

const frontWord = computed(() => props.card.words?.[props.frontLanguage] ?? '');
</script>
