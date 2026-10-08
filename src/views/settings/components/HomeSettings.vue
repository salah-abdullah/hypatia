<template>
  <div class="flex flex-col gap-6">
    <!-- Display & Preferences -->
    <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
      <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ $t('settings.display') }}</h2>
      <div class="flex flex-col gap-2 mb-2">
        <div class="flex justify-between items-center w-full">
          <div>
            <span class="block font-semibold" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ $t('settings.quick_practice_blur') }}</span>
            <span class="text-[0.85rem]" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.quick_practice_blur_desc') }}</span>
          </div>
          <ion-toggle :checked="localHoverReveal" @ionChange="localHoverReveal = $event.detail.checked"></ion-toggle>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonToggle } from '@ionic/vue';
import { useI18n } from 'vue-i18n';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';

const settingsStore = useSettingsStore();
const { isDarkMode, quickPracticeHoverReveal } = storeToRefs(settingsStore);
const { setQuickPracticeHoverReveal } = settingsStore;

const { t: $t } = useI18n();

const localHoverReveal = computed({
  get: () => quickPracticeHoverReveal.value,
  set: (val) => setQuickPracticeHoverReveal(val)
});
</script>
