<template>
  <div class="absolute w-full h-full [backface-visibility:hidden] rounded-[32px] shadow-[0_24px_48px_rgba(99,102,241,0.15),0_12px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_24px_48px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.05)] border border-white/80 dark:border-slate-700/50 flex flex-col overflow-hidden bg-gradient-to-br from-white to-green-50/50 dark:from-slate-800 dark:to-slate-900 [transform:rotateY(180deg)]">
    <div class="px-[clamp(16px,4vw,28px)] py-[clamp(20px,5vw,32px)] w-full h-full overflow-y-auto box-border flex flex-col gap-7" v-if="card.type !== 'standard'">
      <div v-if="backLanguages.length === 0" class="text-slate-400 dark:text-slate-500 text-center my-auto font-medium">
        Select languages in settings
      </div>
      <template v-for="lang in backLanguages" :key="lang">
        <div v-if="card.words?.[lang]" class="flex flex-col gap-2.5 pb-6 border-b border-slate-200 dark:border-slate-700/50 last:border-b-0 last:pb-0">
          <span class="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 py-1.5 px-3.5 !rounded-full self-start tracking-wide uppercase shadow-sm rtl:self-end">{{ getLanguageName(lang) }}</span>
          <div class="flex items-center gap-3" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
            <h3 class="text-[clamp(1.25rem,4.5vw,1.8rem)] font-semibold text-slate-800 dark:text-slate-100 m-0">
              {{ card.words[lang] }}
            </h3>
            <button class="bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 text-indigo-600 dark:text-indigo-400 border-none !rounded-full w-9 h-9 flex items-center justify-center cursor-pointer shadow-sm transition-all hover:scale-110 hover:shadow-md" @click.stop="speak(card.words[lang], lang)" title="Listen">
              <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            </button>
          </div>
          <div v-if="card.examples?.[lang]" class="flex items-start gap-3 justify-between" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
            <p class="text-[clamp(0.95rem,3.5vw,1.2rem)] text-slate-500 dark:text-slate-400 m-0 leading-relaxed flex-1">
              <span v-for="(wordObj, index) in tokenizeSentence(card.examples[lang])"
                    :key="index"
                    class="cursor-pointer transition-all duration-200 rounded inline-block whitespace-pre-wrap hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400"
                    @click.stop="translateWord(wordObj.cleanWord, lang, frontLanguage)"
                    title="Translate Word">{{ wordObj.original }}</span>
            </p>
            <button class="bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 text-indigo-600 dark:text-indigo-400 border-none !rounded-full w-7 h-7 shrink-0 mt-0.5 flex items-center justify-center cursor-pointer shadow-sm transition-all hover:scale-110 hover:shadow-md" @click.stop="speak(card.examples[lang], lang)" title="Listen to example">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            </button>
          </div>
          <button class="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-dashed border-purple-500/30 !rounded-full py-2 px-3 text-sm font-semibold cursor-pointer flex items-center justify-center w-full mt-2 transition-all hover:bg-purple-500/20 hover:border-solid disabled:opacity-70 disabled:cursor-not-allowed" @click.stop="emit('generateExample', lang)" :disabled="isGenerating">
            <span v-if="isGenerating" class="w-4 h-4 border-2 border-purple-500/20 border-t-purple-500 !rounded-full animate-spin"></span>
            <span v-else>✨ Give me another example</span>
          </button>
        </div>
      </template>
    </div>
    <div class="flex items-center justify-center p-10 h-full w-full text-center box-border" v-else>
      <h3 class="text-[clamp(1.2rem,4vw,1.8rem)] font-semibold text-slate-800 dark:text-slate-100 leading-tight m-0">{{ card.back }}</h3>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSettingsStore } from '@/store/settings';
import { speak } from '@/utils/speech';
import { tokenizeSentence, translateWord } from '@/services/wordTranslation';
import type { Card } from '@/types/models';

defineProps<{
  card: Card;
  frontLanguage: string;
  backLanguages: string[];
  isGenerating: boolean;
}>();
const emit = defineEmits<{ generateExample: [lang: string] }>();

const { availableLanguages } = useSettingsStore();

const getLanguageName = (code: string) => {
  const lang = availableLanguages.find(l => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};
</script>
