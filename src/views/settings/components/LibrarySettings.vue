<template>
  <div class="flex flex-col gap-6">
    <!-- Deck Languages -->
    <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
      <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Languages</h2>

      <div class="flex flex-col gap-2 mb-2">
        <div>
          <span class="block text-[0.85rem] font-bold uppercase tracking-wider mb-2" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.front_language') }}</span>
          <ion-item class="rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.05)]" lines="none" :style="isDarkMode ? '--background: #334155; --padding-start: 12px; --inner-padding-end: 12px;' : '--background: #f1f5f9; --padding-start: 12px; --inner-padding-end: 12px;'">
            <ion-select v-model="frontLanguage" interface="alert" :interface-options="{ header: 'Select Front Language' }" class="font-inherit w-full" :style="isDarkMode ? 'color: #f8fafc; --padding-top: 12px; --padding-bottom: 12px;' : 'color: #0f172a; --padding-top: 12px; --padding-bottom: 12px;'">
              <ion-select-option v-for="lang in sortedFrontLanguages" :key="lang.code" :value="lang.code">
                {{ lang.name }}
              </ion-select-option>
            </ion-select>
          </ion-item>
        </div>
      </div>
      
      <div class="flex flex-col gap-2 mb-2">
        <div>
          <span class="block text-[0.85rem] font-bold uppercase tracking-wider mb-2" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.back_languages') }}</span>
          <ion-item class="rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.05)]" lines="none" :style="isDarkMode ? '--background: #334155; --padding-start: 12px; --inner-padding-end: 12px;' : '--background: #f1f5f9; --padding-start: 12px; --inner-padding-end: 12px;'">
            <ion-select v-model="backLanguages" multiple interface="alert" :interface-options="{ header: 'Select Back Languages' }" class="font-inherit w-full" :style="isDarkMode ? 'color: #f8fafc; --padding-top: 12px; --padding-bottom: 12px;' : 'color: #0f172a; --padding-top: 12px; --padding-bottom: 12px;'">
              <ion-select-option v-for="lang in sortedBackLanguages" :key="lang.code" :value="lang.code">
                {{ lang.name }}
              </ion-select-option>
            </ion-select>
          </ion-item>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonItem, IonSelect, IonSelectOption } from '@ionic/vue';
import { useI18n } from 'vue-i18n';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';

const settingsStore = useSettingsStore();
const { isDarkMode, frontLanguage, backLanguages } = storeToRefs(settingsStore);
const { availableLanguages } = settingsStore;

const { t: $t } = useI18n();

const sortedFrontLanguages = computed(() => {
  return [...availableLanguages].sort((a, b) => {
    if (a.code === frontLanguage.value) return -1;
    if (b.code === frontLanguage.value) return 1;
    return 0;
  });
});

const sortedBackLanguages = computed(() => {
  return [...availableLanguages].sort((a, b) => {
    const aSelected = backLanguages.value.includes(a.code);
    const bSelected = backLanguages.value.includes(b.code);
    if (aSelected && !bSelected) return -1;
    if (!aSelected && bSelected) return 1;
    return 0;
  });
});
</script>
