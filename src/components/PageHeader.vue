<template>
  <div class="mb-5 pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 w-full">
    
    <div class="flex items-center gap-4 min-w-0">
      
      <!-- Optional Back Button -->
      <div v-if="$slots.back" class="shrink-0">
        <slot name="back"></slot>
      </div>

      <div class="flex flex-col min-w-0">
        
        <!-- Breadcrumbs -->
        <nav v-if="breadcrumbs && breadcrumbs.length" class="flex items-center gap-2 mb-1">
          <template v-for="(crumb, index) in breadcrumbs" :key="index">
            <span 
              class="text-[0.75rem] font-semibold transition-colors cursor-pointer"
              :class="index === breadcrumbs.length - 1 
                ? 'text-indigo-600 dark:text-indigo-400' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >
              {{ crumb }}
            </span>
            <svg v-if="index < breadcrumbs.length - 1" class="w-3 h-3 text-slate-300 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
          </template>
        </nav>

        <div class="flex items-center gap-3 flex-wrap">
          <h1 class="text-xl md:text-2xl font-bold text-slate-900 dark:text-white m-0 tracking-tight truncate">
            {{ title }}
          </h1>
        </div>
        
        <p v-if="subtitle" class="m-0 mt-1 text-[0.95rem] text-slate-500 dark:text-slate-400 truncate">
          {{ subtitle }}
        </p>
      </div>
    </div>
    
    <div v-if="$slots.actions || layoutRef" class="flex items-center gap-2 shrink-0">
      
      <!-- Default actions slot for page-specific buttons -->
      <slot name="actions" />
      
      <!-- Built-in EditableLayout controls if layoutRef is passed -->
      <template v-if="layoutRef">
        <div v-if="layoutRef.editMode || $slots.actions" class="w-[1px] h-5 bg-slate-200 dark:bg-slate-700 mx-1"></div>
        
        <button
          v-if="layoutRef.editMode"
          @click="layoutRef.resetLayout()"
          class="flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border-none cursor-pointer"
          title="Reset Layout"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        </button>

        <button
          @click="layoutRef.toggleEditMode()"
          class="flex items-center justify-center p-2 rounded-lg transition-colors border-none cursor-pointer"
          :class="layoutRef.editMode ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'"
          :title="layoutRef.editMode ? 'Finish Editing Layout' : 'Edit Layout'"
        >
          <svg v-if="!layoutRef.editMode" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
          <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </button>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);


defineProps<{
  title: string;
  subtitle?: string;
  breadcrumbs?: string[];
  layoutRef?: any;
}>();
</script>
