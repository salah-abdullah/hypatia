<template>
  <div class="flex-1 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] p-6 flex flex-col justify-center items-center text-center gap-5">
    <div class="text-[0.75rem] font-extrabold text-blue-500 bg-blue-500/10 px-3 py-1.5 rounded-full uppercase tracking-wider mb-2 flex items-center justify-between w-full max-w-[300px]">
      Card {{ position }} of {{ total }}
      <div class="flex items-center gap-2">
        <span class="bg-purple-500/15 text-purple-500 px-2 py-0.5 rounded-lg font-extrabold flex items-center gap-1">👁 {{ views }} Views</span>
        <div class="flex gap-[3px] h-[14px] items-end">
          <div v-for="bar in VIEW_BARS" :key="bar.threshold" class="w-[6px] rounded-sm transition-all duration-300" :class="[bar.height, views >= bar.threshold ? 'bg-purple-500' : 'bg-purple-500/20']"></div>
        </div>
      </div>
    </div>

    <div class="w-full max-w-[350px] h-[60px] mx-auto flex items-center justify-center overflow-y-auto px-2.5 custom-scrollbar">
      <div class="text-[0.95rem] font-bold text-slate-900 dark:text-white m-0 leading-tight tracking-tight break-words text-center">{{ front }}</div>
    </div>

    <div class="w-full max-w-[350px] h-[160px] mx-auto relative rounded-2xl p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-all duration-300 group flex flex-col justify-center" :class="{ 'hover:border-blue-500 hover:shadow-[0_10px_25px_rgba(59,130,246,0.15)]': hoverReveal }">
      <div v-if="hoverReveal" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 text-[0.9rem] font-bold text-blue-500 bg-blue-500/10 px-4 py-2 rounded-full transition-all duration-300 pointer-events-none group-hover:opacity-0 group-hover:-translate-y-[60%] group-hover:scale-90 z-20">
        <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
        Reveal
      </div>
      <div class="flex flex-col gap-3 w-full h-full overflow-y-auto pr-1.5 transition-all duration-400 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] custom-scrollbar" :class="{ 'blur-md opacity-10 scale-95 group-hover:blur-none group-hover:opacity-100 group-hover:scale-100': hoverReveal }">
        <div v-for="(item, index) in backs" :key="index" class="flex flex-col items-center w-full pb-3 border-b border-black/5 dark:border-white/5 last:pb-0 last:border-none">
          <span v-if="item.lang" class="text-[0.7rem] uppercase tracking-[1.5px] font-extrabold text-purple-500 mb-1">{{ item.lang }}</span>
          <span class="text-[0.8rem] text-slate-600 dark:text-slate-300 font-semibold leading-relaxed m-0 text-center">{{ item.text }}</span>
          <p v-if="item.example" class="text-[0.85rem] text-slate-500 italic mt-1 text-center leading-relaxed opacity-90">"{{ item.example }}"</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useSettingsStore } from '@/store/settings';
import { getCardFront, getCardBacks } from '@/services/cardDisplay';
import type { Card } from '@/types/models';

// Three bars that fill up as the card is viewed 1, 2 and 3+ times.
const VIEW_BARS = [
  { threshold: 1, height: 'h-[6px]' },
  { threshold: 2, height: 'h-[10px]' },
  { threshold: 3, height: 'h-[14px]' }
];

const props = defineProps<{
  card: Card;
  position: number;
  total: number;
  hoverReveal: boolean;
}>();

const settingsStore = useSettingsStore();
const { frontLanguage, backLanguages } = storeToRefs(settingsStore);

const views = computed(() => props.card.learnedCount || 0);
const front = computed(() => getCardFront(props.card, frontLanguage.value));

const getLanguageName = (code: string) => {
  const lang = settingsStore.availableLanguages.find(l => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};
const backs = computed(() => getCardBacks(props.card, backLanguages.value, getLanguageName));
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.4);
  border-radius: 4px;
}
</style>
