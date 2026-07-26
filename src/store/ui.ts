import { ref } from 'vue';

export const isGlobalDownloadingModel = ref(false);
export const globalAiProgress = ref(0);
export const globalAiProgressText = ref('');

export const isGlobalGenerating = ref(false);
export const globalGeneratingText = ref('Generating...');
