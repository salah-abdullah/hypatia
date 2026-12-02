<template>
  <div class="fixed inset-0 flex items-start justify-center z-[99999] p-6 pointer-events-none" v-if="isVisible">
    <div class="w-full max-w-[400px] bg-white dark:bg-slate-800 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-slate-200 dark:border-slate-700 overflow-hidden animate-[slideDown_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards] pointer-events-auto">
      
      <!-- Downloading Model UI -->
      <div v-if="isGlobalDownloadingModel" class="p-5">
        <div class="flex justify-between items-center mb-3">
          <div class="flex items-center gap-3">
            <span v-if="globalAiProgressText" class="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-100">{{ globalAiProgressText }}</span>
            <span v-else class="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-100">Downloading Model...</span>
            <span class="text-[0.85rem] font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded-lg">{{ Math.round(globalAiProgress) }}%</span>
          </div>
          <button type="button" @click.prevent="confirmCancelDownload" class="flex items-center gap-1 bg-red-500/10 hover:bg-red-500/20 border-none text-red-500 cursor-pointer text-[0.85rem] font-semibold py-1.5 px-3 rounded-lg transition-colors">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
            Cancel
          </button>
        </div>
        <div class="h-2 bg-slate-100 dark:bg-slate-700 rounded-md overflow-hidden relative w-full">
          <div class="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-md transition-[width] duration-400 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden" :style="{ width: globalAiProgress + '%' }">
            <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
          </div>
        </div>
      </div>

      <!-- Generating UI -->
      <div v-if="isGlobalGenerating" class="p-5">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-3">
            <span class="w-5 h-5 border-3 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></span>
            <span class="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-100">{{ globalGeneratingText || 'Generating...' }}</span>
          </div>
          <button type="button" @click.prevent="cancelGenerating" class="flex items-center gap-1 bg-red-500/10 hover:bg-red-500/20 border-none text-red-500 cursor-pointer text-[0.85rem] font-semibold py-1.5 px-3 rounded-lg transition-colors">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
            Cancel
          </button>
        </div>
      </div>
      
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useUIStore } from '@/store/ui';
import { storeToRefs } from 'pinia';
import { cancelLocalAiDownload } from '@/services/ai';

const uiStore = useUIStore();
const { 
  isGlobalDownloadingModel, 
  globalAiProgress, 
  globalAiProgressText,
  isGlobalGenerating,
  globalGeneratingText
} = storeToRefs(uiStore);

const isVisible = computed(() => {
  return isGlobalDownloadingModel.value || isGlobalGenerating.value;
});

const confirmCancelDownload = () => {
  if (confirm('Are you sure you want to cancel the download? Files already downloaded are kept, so a later download resumes from them.')) {
    cancelLocalAiDownload();
  }
};

const cancelGenerating = () => {
  isGlobalGenerating.value = false;
};
</script>

<style scoped>
@keyframes slideDown {
  from { opacity: 0; transform: translateY(-20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}
</style>
