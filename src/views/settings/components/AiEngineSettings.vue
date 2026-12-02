<template>
  <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
    <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ $t('settings.ai_engine') }}</h2>

    <div class="flex flex-col gap-2 mb-2">
      <div class="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
        <!-- Model picker -->
        <div class="mb-3 mt-2">
          <span class="block text-[0.85rem] font-bold uppercase tracking-wider mb-2" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.local_model') }}</span>
          <button class="flex w-full mt-1 justify-between items-center p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" @click="isModelModalOpen = true">
            <span class="font-medium text-[0.95rem]">{{ formatModelLabel(localModelId) }}</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>

        <AiModelPickerModal
          :is-open="isModelModalOpen"
          :models="availableLocalModels"
          :capabilities="webGpuCapabilities"
          :recommended-id="recommendedModelId"
          @close="isModelModalOpen = false"
          @select="selectModel"
        />

        <!-- Response length / speed control -->
        <div class="mb-3 mt-2">
          <span class="block text-[0.85rem] font-bold uppercase tracking-wider mb-2" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.response_speed') }}</span>
          <div class="flex gap-2">
            <button
              v-for="preset in MAX_TOKEN_PRESETS" :key="preset.value"
              class="flex-1 py-2 px-1 rounded-xl text-[0.78rem] font-semibold border transition-colors"
              :class="aiMaxTokens === preset.value
                ? 'bg-blue-500 text-white border-blue-500'
                : isDarkMode ? 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'"
              @click="settingsStore.setAiMaxTokens(preset.value)"
            >{{ preset.label }}</button>
          </div>
          <p class="text-[0.78rem] mt-2 mb-0" :class="isDarkMode ? 'text-slate-500' : 'text-slate-400'">
            {{ currentPresetHint }}
          </p>
        </div>

        <p class="text-[0.85rem] mt-0" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.download_model_hint') }}</p>

        <p v-if="isWebGpuUnsupported" class="text-[0.85rem] p-3 rounded-xl bg-amber-500/10 border border-amber-500/20" :class="isDarkMode ? 'text-amber-300' : 'text-amber-700'">{{ $t('settings.webgpu_unsupported') }}</p>

        <AppButton block size="lg" @click="startLocalAiDownload" :disabled="isDownloadingModel || isCurrentModelDownloaded || isWebGpuUnsupported">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          {{ isCurrentModelDownloaded ? $t('settings.model_ready') : (isDownloadingModel ? $t('settings.starting_download') : $t('settings.download_model')) }}
        </AppButton>

        <div v-if="loadedLocalModelId" class="flex justify-between items-center gap-3 mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <span class="text-[0.85rem] font-medium" :class="isDarkMode ? 'text-emerald-300' : 'text-emerald-700'">{{ $t('settings.model_in_memory', { model: formatModelLabel(loadedLocalModelId) }) }}</span>
          <AppButton variant="subtle" size="sm" @click="handleUnloadLocalModel" :loading="isUnloadingModel" :disabled="isGlobalGenerating">
            {{ $t('settings.unload_model') }}
          </AppButton>
        </div>

        <div v-if="downloadedModels.length > 0" class="mt-6">
          <h3 class="text-[0.95rem] font-semibold mb-2" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">{{ $t('settings.installed_models') }}</h3>
          <div class="flex justify-between items-center bg-slate-100 dark:bg-slate-800 p-2 px-3 rounded-lg mb-1.5" v-for="model in downloadedModels" :key="model">
            <span class="text-[0.85rem] font-medium" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">{{ model }}</span>
            <AppButton variant="danger-subtle" size="sm" icon title="Delete model" aria-label="Delete model" @click="handleDeleteLocalModel(model)" :loading="isDeletingModel === model">
              <svg v-if="isDeletingModel !== model" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </AppButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watchEffect } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import AiModelPickerModal from './AiModelPickerModal.vue';
import { useSettingsStore } from '@/store/settings';
import { useUIStore } from '@/store/ui';
import { initLocalAiEngine, DOWNLOAD_CANCELLED_ERROR, deleteLocalModel, listLocalModels, unloadLocalEngine } from '@/services/ai';
import { formatModelLabel, pickRecommendedModel } from '@/services/modelInfo';
import { WEBGPU_UNSUPPORTED_ERROR } from '@/services/webgpu';
import { useWebGpuCapabilities } from '@/composables/useWebGpuCapabilities';
import { getErrorMessage } from '@/utils/error';

const { t: $t } = useI18n();

// "Full" (0) means no cap on generated tokens.
const MAX_TOKEN_PRESETS = [
  { label: 'Fastest\n256', value: 256 },
  { label: 'Fast\n512', value: 512 },
  { label: 'Balanced\n1024', value: 1024 },
  { label: 'Full\n∞', value: 0 }
];
const WORDS_PER_TOKEN = 0.75;

const settingsStore = useSettingsStore();
const { isDarkMode, localModelId, isModelChosenByUser, downloadedModels, aiMaxTokens } = storeToRefs(settingsStore);
const { isGlobalGenerating, isGlobalDownloadingModel: isDownloadingModel, loadedLocalModelId } = storeToRefs(useUIStore());

const currentPresetHint = computed(() => {
  const tokens = aiMaxTokens.value;
  if (tokens === 0) return 'No cap — model generates until done. Slowest but most complete.';
  return `Stops after ${tokens} tokens (~${Math.round(tokens * WORDS_PER_TOKEN)} words). Faster responses.`;
});

// ---- Model selection ----

const availableLocalModels = ref<Awaited<ReturnType<typeof listLocalModels>>>([]);
const { capabilities: webGpuCapabilities, isUnsupported: isWebGpuUnsupported } = useWebGpuCapabilities();

// Faster f16 build of the selected model, when this device supports it.
const recommendedModelId = computed(() =>
  webGpuCapabilities.value
    ? pickRecommendedModel(localModelId.value, availableLocalModels.value, webGpuCapabilities.value)
    : null
);

// Nothing chosen or downloaded yet: start new users on the faster build instead of asking them to find it.
watchEffect(() => {
  if (recommendedModelId.value && !isModelChosenByUser.value && downloadedModels.value.length === 0) {
    settingsStore.setRecommendedModel(recommendedModelId.value);
  }
});

onMounted(async () => {
  try {
    availableLocalModels.value = await listLocalModels();
  } catch (e) {
    console.warn('Failed to load local model list', e);
  }
});

const isModelModalOpen = ref(false);
const selectModel = (modelId: string) => {
  settingsStore.setLocalModelId(modelId);
  isModelModalOpen.value = false;
};

// ---- Download / unload / delete ----

const isCurrentModelDownloaded = computed(() => downloadedModels.value.includes(localModelId.value));

const startLocalAiDownload = async () => {
  isDownloadingModel.value = true;
  try {
    await initLocalAiEngine();
  } catch (err: unknown) {
    // These three are expected outcomes the screen already reflects (message, busy state, cancelled download).
    const expectedErrors = [WEBGPU_UNSUPPORTED_ERROR, 'ALREADY_DOWNLOADING', DOWNLOAD_CANCELLED_ERROR];
    const message = getErrorMessage(err);
    if (!expectedErrors.includes(message)) alert('Download failed: ' + message);
  }
};

const isUnloadingModel = ref(false);
const handleUnloadLocalModel = async () => {
  isUnloadingModel.value = true;
  try {
    await unloadLocalEngine();
  } catch (e: unknown) {
    alert($t('settings.unload_failed') + ' ' + getErrorMessage(e));
  } finally {
    isUnloadingModel.value = false;
  }
};

const isDeletingModel = ref<string | null>(null);
const handleDeleteLocalModel = async (modelId: string) => {
  if (!confirm(`Are you sure you want to delete ${modelId}? This will free up storage space.`)) return;

  isDeletingModel.value = modelId;
  try {
    await deleteLocalModel(modelId);
  } catch (e: unknown) {
    alert('Error deleting model: ' + getErrorMessage(e));
  } finally {
    isDeletingModel.value = null;
  }
};
</script>
