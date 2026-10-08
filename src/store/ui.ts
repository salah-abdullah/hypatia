import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUIStore = defineStore('ui', () => {
  const isGlobalDownloadingModel = ref(false);
  const globalAiProgress = ref(0);
  const globalAiProgressText = ref('');

  const isGlobalGenerating = ref(false);
  const globalGeneratingText = ref('Generating...');

  return {
    isGlobalDownloadingModel,
    globalAiProgress,
    globalAiProgressText,
    isGlobalGenerating,
    globalGeneratingText
  };
});
