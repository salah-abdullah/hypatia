<template>
  <ion-page>
    <ion-content class="ion-padding" :class="isDarkMode ? 'dark bg-slate-900' : 'bg-slate-50'">
      <div class="max-w-7xl mx-auto pb-24 lg:pb-8 pt-4 lg:pt-8 min-h-full flex flex-col">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8 px-4 lg:px-0">
          <div>
            <h1 class="text-3xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
              Projects
            </h1>
            <p class="text-sm font-medium mt-1" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">
              Manage your learning projects and goals
            </p>
          </div>
        </div>

        <!-- Editable Layout -->
        <div class="flex-1">
          <EditableLayout
            page-id="projects"
            :default-layout="{ left: ['kanban'], right: ['progress'] }"
            ratio="2fr 1fr"
            :show-toolbar="true"
          >
            <template #kanban>
              <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 h-full">
                <ProjectKanbanWidget />
              </div>
            </template>
            <template #progress>
              <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 h-full">
                <ProjectProgressWidget />
              </div>
            </template>
          </EditableLayout>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import { isDarkMode } from '@/store/settings';
import EditableLayout from '@/components/EditableLayout.vue';
import ProjectKanbanWidget from '@/components/ProjectKanbanWidget.vue';
import ProjectProgressWidget from '@/components/ProjectProgressWidget.vue';
</script>
