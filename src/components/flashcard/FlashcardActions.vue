<template>
  <!-- Previous / counter / next -->
  <div class="flex items-center justify-center gap-[clamp(16px,4vw,32px)] mt-[clamp(24px,5vh,48px)]">
    <button :class="NAV_BUTTON" @click="emit('previous')" :disabled="currentIndex === 0">
      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
    </button>

    <div class="text-base font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
      {{ currentIndex + 1 }} of {{ total }}
    </div>

    <button :class="NAV_BUTTON" @click="emit('next')" :disabled="currentIndex === total - 1">
      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
    </button>
  </div>

  <!-- Edit / delete / reset -->
  <div class="flex flex-row justify-center items-center gap-[clamp(16px,4vw,32px)] w-full mt-[clamp(16px,3vh,24px)]">
    <button :class="[ACTION_BUTTON, 'bg-white dark:bg-slate-800 text-blue-500 hover:shadow-[0_15px_35px_rgba(59,130,246,0.25)] hover:bg-blue-500 hover:text-white']" @click="emit('edit')" title="Edit Card">
      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
    </button>
    <button :class="[ACTION_BUTTON, 'bg-red-50 dark:bg-red-900/15 text-red-500 dark:text-red-400 hover:shadow-[0_15px_30px_rgba(239,68,68,0.25)] hover:bg-red-500 hover:text-white dark:hover:bg-red-500 dark:hover:text-white']" @click="emit('delete')" title="Delete Card">
      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
    </button>
    <button v-if="canResetViews" :class="[ACTION_BUTTON, 'bg-amber-50 dark:bg-amber-900/15 text-amber-500 dark:text-amber-400 hover:shadow-[0_15px_30px_rgba(245,158,11,0.25)] hover:bg-amber-500 hover:text-white dark:hover:bg-amber-500 dark:hover:text-white']" @click="emit('resetViews')" title="Reset Views">
      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
    </button>
  </div>
</template>

<script setup lang="ts">
const ACTION_BUTTON = 'border-none w-14 h-14 !rounded-full flex items-center justify-center shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1';
const NAV_BUTTON = 'bg-white dark:bg-slate-800 border-none w-14 h-14 !rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(79,70,229,0.25)] hover:bg-indigo-600 hover:text-white disabled:text-slate-300 dark:disabled:text-slate-600 disabled:shadow-none disabled:bg-slate-100 dark:disabled:bg-slate-800/50 disabled:cursor-not-allowed disabled:transform-none';

defineProps<{
  currentIndex: number;
  total: number;
  canResetViews: boolean;
}>();
const emit = defineEmits<{
  previous: [];
  next: [];
  edit: [];
  delete: [];
  resetViews: [];
}>();
</script>
