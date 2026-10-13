<template>
  <div class="flex flex-col gap-6">
    <!-- General Settings (Theme & Language) -->
    <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
      <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ $t('settings.general') }}</h2>
      
      <!-- Theme Selection -->
      <div class="flex flex-col gap-3">
        <span class="text-[0.95rem] font-semibold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-700'">{{ $t('settings.theme') }}</span>
        
        <ion-item class="rounded-xl shadow-sm border" lines="none" :style="isDarkMode ? '--background: #0f172a; border-color: rgba(255,255,255,0.05); --padding-start: 12px; --inner-padding-end: 12px;' : '--background: #f8fafc; border-color: #e2e8f0; --padding-start: 12px; --inner-padding-end: 12px;'">
          <ion-select :value="themeMode" @ionChange="setThemeMode($event.detail.value)" interface="alert" :interface-options="{ header: 'Select Theme' }" class="font-inherit w-full" :style="isDarkMode ? 'color: #f8fafc; --padding-top: 12px; --padding-bottom: 12px;' : 'color: #0f172a; --padding-top: 12px; --padding-bottom: 12px;'">
            <ion-select-option value="auto">{{ $t('settings.auto') }}</ion-select-option>
            <ion-select-option value="light">{{ $t('settings.light') }}</ion-select-option>
            <ion-select-option value="dark">{{ $t('settings.dark') }}</ion-select-option>
            <ion-select-option value="oled">{{ $t('settings.oled') || 'OLED Dark' }}</ion-select-option>
            <ion-select-option value="ocean">{{ $t('settings.ocean') || 'Ocean (Dark)' }}</ion-select-option>
            <ion-select-option value="sepia">{{ $t('settings.sepia') || 'Sepia (Light)' }}</ion-select-option>
          </ion-select>
        </ion-item>
      </div>

      <div class="h-px w-full opacity-50" :class="isDarkMode ? 'bg-slate-700' : 'bg-slate-200'"></div>

      <!-- App Language -->
      <div class="flex flex-col gap-3">
        <span class="text-[0.95rem] font-semibold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-700'">{{ $t('settings.app_language') }}</span>
        <ion-item class="rounded-xl shadow-sm border" lines="none" :style="isDarkMode ? '--background: #0f172a; border-color: rgba(255,255,255,0.05); --padding-start: 12px; --inner-padding-end: 12px;' : '--background: #f8fafc; border-color: #e2e8f0; --padding-start: 12px; --inner-padding-end: 12px;'">
          <ion-select :value="appLanguage" @ionChange="setAppLanguage($event.detail.value)" interface="alert" :interface-options="{ header: 'Select App Language' }" class="font-inherit w-full" :style="isDarkMode ? 'color: #f8fafc; --padding-top: 12px; --padding-bottom: 12px;' : 'color: #0f172a; --padding-top: 12px; --padding-bottom: 12px;'">
            <ion-select-option value="en">English</ion-select-option>
            <ion-select-option value="de">Deutsch</ion-select-option>
          </ion-select>
        </ion-item>
      </div>
    </div>

    <!-- Data Management -->
    <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
      <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ $t('settings.data_management') }}</h2>
      <div class="flex flex-col gap-3">
        <AppButton variant="ghost" size="lg" @click="handleExport">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          {{ $t('settings.export') }}
        </AppButton>
        <div class="relative">
          <AppButton variant="ghost" size="lg" block @click="triggerFileInput">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            {{ $t('settings.import') }}
          </AppButton>
          <input type="file" ref="fileInput" @change="handleImport" accept=".json" class="hidden" />
        </div>
        <AppButton variant="danger" size="lg" @click="handleReset">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          {{ $t('settings.reset') }}
        </AppButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getErrorMessage } from '@/utils/error';
import { ref } from 'vue';
import { IonItem, IonSelect, IonSelectOption } from '@ionic/vue';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';

const { t: $t } = useI18n();
const settingsStore = useSettingsStore();
const dbStore = useDatabaseStore();
const { exportDatabase, importDatabase, resetDatabase } = dbStore;
const { themeMode, isDarkMode, appLanguage } = storeToRefs(settingsStore);
const { setThemeMode, setAppLanguage } = settingsStore;

const fileInput = ref<HTMLInputElement | null>(null);

const handleExport = () => {
  exportDatabase();
};

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleImport = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    try {
      await importDatabase(file);
      alert('Database imported successfully!');
    } catch (e: unknown) {
      alert('Error importing file: ' + getErrorMessage(e));
    }
    target.value = '';
  }
};

const handleReset = async () => {
  if (confirm('Are you sure you want to completely reset the app? This will delete all your custom flashcards, settings, and learning progress. This action cannot be undone.')) {
    try {
      await resetDatabase();
      localStorage.clear();
      alert('All data has been reset successfully. The app will now reload.');
      window.location.reload();
    } catch (e: unknown) {
      alert('Error resetting data: ' + getErrorMessage(e));
    }
  }
};
</script>
