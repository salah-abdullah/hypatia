<template>
  <ion-page>
    <ion-content :fullscreen="true" :class="isDarkMode ? 'dark bg-[#0b1121]' : 'bg-slate-50'">
      <div class="relative overflow-hidden max-w-7xl mx-auto pb-24 md:pb-8 pt-8 md:pt-10 px-4 md:px-10 min-h-full flex flex-col">
        <AmbientOrbs />
        <!-- Header -->
        <div class="relative z-10 mb-4 w-full">
          <PageHeader :title="$t('projects.title')" />
        </div>

        <!-- Kanban -->
        <div class="relative z-10 flex-1">
          <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 h-full">
            <ProjectKanbanWidget />
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);

import ProjectKanbanWidget from '@/components/ProjectKanbanWidget.vue';
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
</script>
