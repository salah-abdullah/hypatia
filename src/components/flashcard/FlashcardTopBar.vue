<template>
  <div class="absolute top-6 left-5 right-5 flex justify-between items-start gap-4 z-50 pointer-events-none [&>*]:pointer-events-auto">
    <div class="flex items-center gap-3 shrink-0">
      <button :class="[ROUND_BUTTON, 'hover:-translate-x-1']" @click="emit('back')">
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      <div class="flex gap-2 items-center">
        <button :class="[ROUND_BUTTON, 'hover:rotate-12 hover:scale-105']" title="Filter Cards" @click="emit('openFilter')">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
          <div v-if="hasActiveFilter" :class="BADGE_DOT"></div>
        </button>
        <button :class="[ROUND_BUTTON, 'hover:-rotate-12 hover:scale-105']" title="Sort Cards" @click="emit('openSort')">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M6 12h12m-9 6h6"/></svg>
          <div v-if="hasActiveSort" :class="BADGE_DOT"></div>
        </button>
      </div>
    </div>

    <div class="flex flex-row justify-end items-center gap-2 flex-wrap flex-1">
      <div class="bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 py-1.5 px-4 !rounded-full text-sm font-semibold flex items-center gap-1">
        👁️ Views: {{ viewCount }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const ROUND_BUTTON = 'relative bg-white dark:bg-slate-800 w-12 h-12 !rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] transition-all duration-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-[0_15px_35px_rgba(79,70,229,0.25)] dark:hover:shadow-[0_15px_30px_rgba(129,140,248,0.25)]';
const BADGE_DOT = 'absolute top-0 right-0 w-3 h-3 bg-indigo-500 !rounded-full border-2 border-white dark:border-slate-800';

defineProps<{
  hasActiveFilter: boolean;
  hasActiveSort: boolean;
  viewCount: number;
}>();
const emit = defineEmits<{ back: []; openFilter: []; openSort: [] }>();
</script>
