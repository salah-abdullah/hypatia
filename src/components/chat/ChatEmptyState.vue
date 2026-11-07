<template>
  <div class="flex flex-col items-center justify-center grow text-center px-6 animate-[fadeIn_0.5s_ease-out]">
    <div class="relative w-24 h-24 mb-8">
      <div class="absolute inset-0 bg-gradient-to-br from-blue-500 to-violet-500 rounded-[2rem] blur-xl opacity-30 animate-[pulse_4s_ease-in-out_infinite]"></div>
      <div class="relative w-full h-full bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 rounded-[2rem] flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.2)] transform -rotate-6 hover:rotate-0 transition-transform duration-500 cursor-default">
        <ion-icon :icon="chatbubblesOutline" class="text-[3rem] text-blue-500 dark:text-blue-400 rotate-6"></ion-icon>
      </div>
    </div>
    <h2 class="text-[2rem] font-black text-slate-900 dark:text-white m-0 mb-3 tracking-tight">{{ $t('chat.start_conversation') }}</h2>
    <p class="text-slate-500 dark:text-slate-400 m-0 mb-10 leading-relaxed text-[1.1rem] max-w-md">{{ $t('chat.ask_questions') }}</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl">
      <AppButton
        v-for="suggestion in suggestions"
        :key="suggestion.label"
        block
        variant="secondary"
        class="shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all bg-white dark:bg-slate-800 !text-slate-700 dark:!text-slate-200 border border-slate-200 dark:border-slate-700"
        @click="emit('suggest', $t(suggestion.promptKey))"
      >{{ $t(suggestion.label) }}</AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { chatbubblesOutline } from 'ionicons/icons';
import AppButton from '@/components/AppButton.vue';

// i18n keys: the label shown on the button and the prompt sent when it is clicked.
const suggestions = [
  { label: 'chat.practice_spanish', promptKey: 'chat.practice_spanish_prompt' },
  { label: 'chat.quiz_me', promptKey: 'chat.quiz_me_prompt' },
  { label: 'chat.study_tips', promptKey: 'chat.study_tips_prompt' }
];

const emit = defineEmits<{ suggest: [prompt: string] }>();
</script>
