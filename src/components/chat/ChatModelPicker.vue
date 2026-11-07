<template>
  <div class="relative z-[100]">
    <!-- Click-away backdrop. Teleported because a blurred ancestor would otherwise confine "fixed" to itself. -->
    <Teleport to="body">
      <div class="fixed top-0 left-0 w-screen h-screen z-[90]" v-if="isOpen" @click="isOpen = false"></div>
    </Teleport>

    <AppButton variant="subtle" size="sm" @click="isOpen = !isOpen" class="relative z-[100] bg-slate-100/50 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600 border border-slate-200/50 dark:border-slate-600/50 rounded-xl px-3 py-1.5 shadow-sm">
      <span class="text-[1.1rem] mr-1.5">{{ MODEL_ICON }}</span>
      <span class="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px] font-bold text-[0.9rem] text-slate-700 dark:text-slate-200">{{ formatModelShortName(localModelId) }}</span>
      <svg class="text-slate-400 dark:text-slate-500 transition-transform duration-300 ml-1.5" :class="{ 'rotate-180': isOpen }" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
    </AppButton>

    <div class="absolute z-[100] bottom-[calc(100%+12px)] left-0 min-w-[260px] bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-[24px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] border border-slate-200/60 dark:border-slate-700/60 p-2.5 opacity-0 invisible translate-y-4 scale-95 origin-bottom-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]" :class="{ 'opacity-100 visible translate-y-0 scale-100': isOpen }">
      <div class="text-[0.7rem] font-black uppercase text-slate-400 py-2 px-3.5 tracking-wider">{{ $t('chat.select_ai') }}</div>

      <div class="flex items-center gap-3.5 p-3 rounded-xl cursor-pointer transition-all duration-150 hover:not-[.opacity-50]:bg-slate-50 dark:hover:not-[.opacity-50]:bg-slate-700" v-for="model in downloadedModels" :key="model" @click="select(model)" :class="{ 'bg-blue-500/10 text-blue-600 dark:text-blue-400': localModelId === model }">
        <div class="flex items-center justify-center w-10 h-10 rounded-xl text-[1.3rem] bg-violet-500/10 shadow-sm">{{ MODEL_ICON }}</div>
        <div class="flex flex-col">
          <span class="text-[0.95rem] font-bold" :class="localModelId === model ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-slate-50'">{{ formatModelShortName(model) }}</span>
          <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5">{{ $t('chat.runs_on_device') }}</span>
        </div>
      </div>

      <div v-if="downloadedModels.length === 0" class="flex items-center gap-3.5 p-3 rounded-xl opacity-50 cursor-not-allowed">
        <div class="flex items-center justify-center w-10 h-10 rounded-xl text-[1.3rem] bg-violet-500/10 opacity-50 shadow-sm">{{ MODEL_ICON }}</div>
        <div class="flex flex-col">
          <span class="text-[0.95rem] font-bold text-slate-900 dark:text-slate-50">{{ $t('chat.no_local_models') }}</span>
          <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5">{{ $t('chat.download_one') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import AppButton from '@/components/AppButton.vue';
import { useSettingsStore } from '@/store/settings';
import { formatModelShortName } from '@/services/modelInfo';

const MODEL_ICON = '💻';

const settingsStore = useSettingsStore();
const { downloadedModels, localModelId } = storeToRefs(settingsStore);

const isOpen = ref(false);

const select = (modelId: string) => {
  isOpen.value = false;
  settingsStore.setLocalModelId(modelId);
};
</script>
