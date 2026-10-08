<template>
  <ion-page>
    <ion-content :fullscreen="true" color="none">
      <div class="relative min-h-full flex flex-col px-4 pt-8 pb-24 md:px-10 md:pt-10 box-border transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <AmbientOrbs />
        
        <PageHeader class="relative z-10 mb-8" :title="$t('settings.title')" />

        <div class="relative z-10 max-w-4xl mx-auto w-full flex flex-col gap-6">
          
          <!-- Top Navigation (Underlined Minimal) -->
          <div class="w-full border-b mb-6" :class="isDarkMode ? 'border-slate-800' : 'border-slate-200'">
            <div class="flex flex-row overflow-x-auto no-scrollbar gap-6 px-2">
              <button 
                v-for="tab in settingsTabs" 
                :key="tab.id"
                @click="activeTab = tab.id"
                class="flex items-center gap-2 pb-3 pt-1 border-b-2 transition-all duration-300 whitespace-nowrap outline-none font-semibold text-[0.95rem] cursor-pointer bg-transparent"
                :class="[
                  activeTab === tab.id 
                    ? (isDarkMode ? 'border-blue-500 text-blue-400' : 'border-blue-600 text-blue-600')
                    : (isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700' : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300')
                ]"
              >
                <ion-icon :icon="tab.icon" class="text-[1.25rem] transition-transform duration-300" :class="activeTab === tab.id ? 'scale-110' : 'opacity-80'" />
                <span class="hidden sm:inline">{{ tab.label }}</span>
              </button>
            </div>
          </div>


          <!-- Content Area -->
          <div class="flex-1 w-full flex flex-col gap-6 min-h-[500px]">
            <transition name="fade" mode="out-in">
              <GeneralSettings v-if="activeTab === 'general'" />
              <HomeSettings v-else-if="activeTab === 'home'" />
              <FocusSettings v-else-if="activeTab === 'focus'" />
              <LibrarySettings v-else-if="activeTab === 'library'" />
              <AiSettings v-else-if="activeTab === 'ai'" />
            </transition>
          </div>
          
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonPage, IonContent, IonIcon } from '@ionic/vue';
import { settingsOutline, homeOutline, timerOutline, libraryOutline, hardwareChipOutline } from 'ionicons/icons';
import { useI18n } from 'vue-i18n';
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;

// Import the sub-components
import GeneralSettings from './components/GeneralSettings.vue';
import HomeSettings from './components/HomeSettings.vue';
import FocusSettings from './components/FocusSettings.vue';
import LibrarySettings from './components/LibrarySettings.vue';
import AiSettings from './components/AiSettings.vue';

const { t: $t } = useI18n();
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);

const activeTab = ref('general');

const settingsTabs = computed(() => [
  { id: 'general', label: $t('settings.general'), icon: settingsOutline },
  { id: 'home', label: $t('nav.dashboard'), icon: homeOutline },
  { id: 'focus', label: $t('nav.focus'), icon: timerOutline },
  { id: 'library', label: $t('nav.library'), icon: libraryOutline },
  { id: 'ai', label: $t('settings.ai_features'), icon: hardwareChipOutline }
]);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
