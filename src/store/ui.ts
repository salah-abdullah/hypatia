import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUIStore = defineStore('ui', () => {
  const isGlobalDownloadingModel = ref(false);
  const globalAiProgress = ref(0);
  const globalAiProgressText = ref('');
  // Model currently held in GPU memory by the shared WebLLM engine (null when unloaded).
  const loadedLocalModelId = ref<string | null>(null);

  const isGlobalGenerating = ref(false);
  const globalGeneratingText = ref('Generating...');

  return {
    isGlobalDownloadingModel,
    globalAiProgress,
    globalAiProgressText,
    loadedLocalModelId,
    isGlobalGenerating,
    globalGeneratingText
  };
});
