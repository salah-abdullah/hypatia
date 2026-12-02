<template>
  <ion-app>
    <ion-router-outlet />

    <!-- PWA Install Prompt -->
    <div v-if="deferredPrompt" class="fixed bottom-5 left-5 right-5 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3 z-[9999] dark:bg-slate-800">
      <div class="flex-1 flex flex-col">
        <strong class="text-base text-slate-900 dark:text-white">Install Hypatia</strong>
        <span class="text-xs text-slate-500 dark:text-slate-400">Add to your home screen for quick access</span>
      </div>
      <button class="bg-indigo-600 hover:bg-indigo-700 text-white border-none py-2 px-4 rounded-lg font-bold cursor-pointer transition-colors" @click="installPWA">Install</button>
      <button class="bg-transparent border-none text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xl cursor-pointer p-1 transition-colors" @click="dismissPrompt">✕</button>
    </div>

    <!-- Global Progress Alert Overlay -->
    <GlobalProgressAlert />

    <!-- Global Modal Dialog -->
    <GlobalModal />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
const settingsStore = useSettingsStore();
const { appLanguage } = storeToRefs(settingsStore);

import GlobalProgressAlert from '@/components/GlobalProgressAlert.vue';
import GlobalModal from '@/components/GlobalModal.vue';
import { syncDownloadedModels, unloadLocalEngine, getIsEngineBusy } from '@/services/ai';
import { createIdleUnloader, IDLE_UNLOAD_MS } from '@/services/idleUnload';

const deferredPrompt = ref<any>(null);

const { locale } = useI18n();
watch(appLanguage, (newLang) => {
  locale.value = newLang;
}, { immediate: true });

// Release the model's GPU memory when the app has been in the background for a while.
const idleUnloader = createIdleUnloader({
  delayMs: IDLE_UNLOAD_MS,
  isBusy: getIsEngineBusy,
  unload: unloadLocalEngine,
});
const handleVisibilityChange = () => {
  if (document.hidden) idleUnloader.start();
  else idleUnloader.cancel();
};

onMounted(() => {
  syncDownloadedModels();
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent Chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt.value = e;
  });
});

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  idleUnloader.cancel();
});

const installPWA = async () => {
  if (!deferredPrompt.value) return;
  // Show the install prompt
  deferredPrompt.value.prompt();
  // Wait for the user to respond to the prompt
  await deferredPrompt.value.userChoice;
  // We've used the prompt, and can't use it again, throw it away
  deferredPrompt.value = null;
};

const dismissPrompt = () => {
  deferredPrompt.value = null;
};
</script>
