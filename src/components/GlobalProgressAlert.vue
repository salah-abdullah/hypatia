<template>
  <div class="global-progress-overlay" v-if="isVisible">
    <div class="global-progress-alert">
      
      <!-- Downloading Model UI -->
      <div v-if="isGlobalDownloadingModel" class="download-progress-wrapper">
        <div class="download-progress-header">
          <div class="progress-text">
            <span v-if="globalAiProgressText" class="progress-status">{{ globalAiProgressText }}</span>
            <span v-else class="progress-status">Downloading Model...</span>
            <span class="progress-percentage">{{ Math.round(globalAiProgress) }}%</span>
          </div>
          <button type="button" @click.prevent="cancelLocalAiDownload" class="cancel-download-btn">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
            Cancel
          </button>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" :style="{ width: globalAiProgress + '%' }">
            <div class="progress-bar-glow"></div>
          </div>
        </div>
      </div>

      <!-- Generating UI -->
      <div v-if="isGlobalGenerating" class="generating-progress-wrapper">
        <div class="generating-header">
          <div class="progress-text">
            <span class="spinner-small" style="border-top-color: var(--primary-color);"></span>
            <span class="progress-status">{{ globalGeneratingText || 'Generating...' }}</span>
          </div>
          <button type="button" @click.prevent="cancelGenerating" class="cancel-download-btn">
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
import { 
  isGlobalDownloadingModel, 
  globalAiProgress, 
  globalAiProgressText,
  isGlobalGenerating,
  globalGeneratingText
} from '@/store/ui';
import { cancelLocalAiDownload } from '@/services/ai';

const isVisible = computed(() => {
  return isGlobalDownloadingModel.value || isGlobalGenerating.value;
});

const cancelGenerating = () => {
  isGlobalGenerating.value = false;
};
</script>

<style scoped>
.global-progress-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  z-index: 99999;
  padding: 24px;
  pointer-events: none;
}

.global-progress-alert {
  width: 100%;
  max-width: 400px;
  background: var(--surface-color, #ffffff);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  border: 1px solid var(--border-color, #e2e8f0);
  overflow: hidden;
  animation: slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  pointer-events: auto;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.download-progress-wrapper {
  padding: 20px;
}

.generating-progress-wrapper {
  padding: 20px;
}

.generating-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.download-progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.progress-text {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-status {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary, #0f172a);
}

.progress-percentage {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--primary-color, #3b82f6);
  background: rgba(59, 130, 246, 0.1);
  padding: 4px 8px;
  border-radius: 8px;
}

.cancel-download-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(239, 68, 68, 0.1);
  border: none;
  color: var(--danger-color, #ef4444);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.cancel-download-btn:hover {
  background: rgba(239, 68, 68, 0.2);
}

.progress-bar-track {
  height: 8px;
  background: var(--input-bg, #f1f5f9);
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.progress-bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  border-radius: 4px;
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.progress-bar-glow {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  );
  transform: translateX(-100%);
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.spinner-small {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(59, 130, 246, 0.2);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
</style>
