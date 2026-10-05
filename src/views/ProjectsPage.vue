<template>
  <ion-page>
    <ion-content class="ion-padding" :class="isDarkMode ? 'dark bg-slate-900' : 'bg-slate-50'">
      <div class="max-w-7xl mx-auto pb-24 lg:pb-8 pt-4 lg:pt-8 min-h-full flex flex-col">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8 px-4 lg:px-0">
          <div>
            <h1 class="text-3xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
              {{ $t('projects.title') }}
            </h1>
            <p class="text-sm font-medium mt-1" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">
              {{ $t('projects.subtitle') }}
            </p>
          </div>
        </div>

        <!-- Kanban -->
        <div class="flex-1">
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
import { isDarkMode } from '@/store/settings';
import ProjectKanbanWidget from '@/components/ProjectKanbanWidget.vue';
</script>
