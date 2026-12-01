<template>
  <div class="flex flex-col items-center justify-center grow text-center py-10 animate-[fadeIn_0.5s_ease-out]">
    <div class="flex items-center justify-center w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/25">
      <ion-icon :icon="sparklesOutline" class="text-3xl text-white"></ion-icon>
    </div>
    <h2 class="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white m-0 mb-2 tracking-tight">{{ $t('chat.start_conversation') }}</h2>
    <p class="text-slate-500 dark:text-slate-400 m-0 mb-8 leading-relaxed max-w-md">{{ $t('chat.ask_questions') }}</p>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl">
      <button
        v-for="suggestion in suggestions"
        :key="suggestion.label"
        type="button"
        class="group flex sm:flex-col items-center sm:items-start gap-3 p-4! rounded-[1.25rem]! border! leading-normal! text-left overflow-hidden bg-white dark:bg-slate-800 border-slate-300/70 dark:border-slate-600 shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-indigo-400 dark:hover:border-indigo-400 active:scale-[0.98] transition-all duration-200 cursor-pointer appearance-none"
        @click="emit('suggest', $t(suggestion.promptKey))"
      >
        <span class="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl" :class="suggestion.tint">
          <ion-icon :icon="suggestion.icon" class="text-[1.4rem]"></ion-icon>
        </span>
        <span class="flex flex-col gap-0.5 min-w-0">
          <span class="font-semibold text-slate-900 dark:text-slate-100">{{ $t(suggestion.label) }}</span>
          <span class="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{{ $t(suggestion.promptKey) }}</span>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { sparklesOutline, languageOutline, trophyOutline, bulbOutline } from 'ionicons/icons';

// i18n keys: the label shown on the card and the prompt sent when it is clicked.
// Real icons instead of emoji: flag emoji render as plain letters on Windows.
const suggestions = [
  { icon: languageOutline, tint: 'bg-sky-500/10 text-sky-600 dark:text-sky-400', label: 'chat.practice_spanish', promptKey: 'chat.practice_spanish_prompt' },
  { icon: trophyOutline, tint: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', label: 'chat.quiz_me', promptKey: 'chat.quiz_me_prompt' },
  { icon: bulbOutline, tint: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', label: 'chat.study_tips', promptKey: 'chat.study_tips_prompt' }
];

const emit = defineEmits<{ suggest: [prompt: string] }>();
</script>
