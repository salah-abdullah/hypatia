<template>
  <div class="flex flex-col gap-4 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] bg-white dark:bg-slate-800">
    <div class="flex items-start justify-between gap-4">
      <div class="min-w-0">
        <h2 class="text-[1.2rem] font-bold m-0 text-slate-900 dark:text-slate-50">{{ $t('settings.rag_title') }}</h2>
        <p class="text-[0.85rem] mt-2 mb-0 text-slate-500 dark:text-slate-400">{{ $t('settings.rag_hint') }}</p>
      </div>
      <ion-toggle
        :checked="ragEnabled"
        :disabled="isWebGpuUnsupported || isBusy"
        :aria-label="$t('settings.rag_title')"
        @ionChange="onToggle"
      />
    </div>

    <p v-if="isWebGpuUnsupported" class="text-[0.85rem] p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300">{{ $t('settings.webgpu_unsupported') }}</p>

    <template v-if="ragEnabled">
      <p class="text-[0.9rem] m-0 font-medium" :class="status === 'error' ? 'text-red-600 dark:text-red-300' : 'text-slate-700 dark:text-slate-200'" role="status">
        {{ statusText }}
      </p>

      <div v-if="progressPercent !== null" class="h-2 bg-slate-100 dark:bg-slate-700 rounded-md overflow-hidden w-full" role="progressbar" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100">
        <div class="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-md transition-[width] duration-300" :style="{ width: progressPercent + '%' }"></div>
      </div>

      <AppButton variant="subtle" size="sm" :disabled="isBusy" @click="onRebuild">{{ $t('settings.rag_rebuild') }}</AppButton>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonToggle } from '@ionic/vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import { useRagIndex } from '@/composables/useRagIndex';
import { useWebGpuCapabilities } from '@/composables/useWebGpuCapabilities';
import { useSettingsStore } from '@/store/settings';

const { t: $t } = useI18n();
const { ragEnabled } = storeToRefs(useSettingsStore());
const { isUnsupported: isWebGpuUnsupported } = useWebGpuCapabilities();
const rag = useRagIndex();
const { status, downloadProgress, indexingDone, indexingTotal, indexedCount, errorMessage } = rag;

const isBusy = computed(() => status.value === 'downloading' || status.value === 'indexing');

/** Percentage for the progress bar, or null when nothing is in progress. */
const progressPercent = computed(() => {
  if (status.value === 'downloading') return Math.round(downloadProgress.value * 100);
  if (status.value === 'indexing' && indexingTotal.value > 0) {
    return Math.round((indexingDone.value / indexingTotal.value) * 100);
  }
  return null;
});

const statusText = computed(() => {
  switch (status.value) {
    case 'downloading': return $t('settings.rag_status_downloading');
    case 'indexing': return $t('settings.rag_status_indexing', { done: indexingDone.value, total: indexingTotal.value });
    case 'ready': return $t('settings.rag_status_ready', { count: indexedCount.value });
    case 'error': return $t('settings.rag_status_error', { message: errorMessage.value });
    default: return $t('settings.rag_status_idle');
  }
});

// The failure is shown through `status`, so the rejected promise only needs to be consumed here.
const onToggle = (event: CustomEvent<{ checked: boolean }>) => {
  if (event.detail.checked === ragEnabled.value) return;
  if (event.detail.checked) rag.enable().catch(() => undefined);
  else rag.disable();
};

const onRebuild = () => { rag.rebuild().catch(() => undefined); };
</script>
