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
                <div v-html="tab.icon" class="w-[1.15rem] h-[1.15rem] flex items-center justify-center transition-transform duration-300" :class="activeTab === tab.id ? 'scale-110' : 'opacity-80'"></div>
                {{ tab.label }}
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
import { IonPage, IonContent } from '@ionic/vue';
import { useI18n } from 'vue-i18n';
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { isDarkMode } from '@/store/settings';

// Import the sub-components
import GeneralSettings from './components/GeneralSettings.vue';
import HomeSettings from './components/HomeSettings.vue';
import FocusSettings from './components/FocusSettings.vue';
import LibrarySettings from './components/LibrarySettings.vue';
import AiSettings from './components/AiSettings.vue';

const { t: $t } = useI18n();
const activeTab = ref('general');

const settingsTabs = computed(() => [
  { id: 'general', label: $t('settings.general') || 'General', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>' },
  { id: 'home', label: 'Home Page', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>' },
  { id: 'focus', label: $t('nav.focus') || 'Focus Page', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' },
  { id: 'library', label: $t('nav.library') || 'Library Page', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>' },
  { id: 'ai', label: 'AI Features', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>' }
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
