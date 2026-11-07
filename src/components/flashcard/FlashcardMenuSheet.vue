<template>
  <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center animate-[fadeIn_0.2s_ease-out]" @click="emit('close')">
    <div class="bg-white dark:bg-slate-800 rounded-2xl w-11/12 max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[80vh] animate-[slideUp_0.3s_ease-out]" @click.stop>
      <div class="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
        <h3 class="m-0 text-lg font-bold text-slate-800 dark:text-slate-100">{{ title }}</h3>
        <button class="w-8 h-8 flex items-center justify-center !rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-300 dark:hover:bg-slate-600 hover:text-slate-700 dark:hover:text-slate-200" @click="emit('close')">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div class="p-6 overflow-y-auto">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();
const emit = defineEmits<{ close: [] }>();
</script>
