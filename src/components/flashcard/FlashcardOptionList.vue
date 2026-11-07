<template>
  <div class="flex flex-col gap-2">
    <button
      v-for="option in options"
      :key="option.value"
      class="w-full text-left px-4 py-3 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all hover:border-indigo-300 dark:hover:border-indigo-700"
      :class="{ 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400': isSelected(option.value) }"
      @click="emit('select', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  options: { value: string; label: string }[];
  selected: string[];
}>();
const emit = defineEmits<{ select: [value: string] }>();

const isSelected = (value: string) => props.selected.includes(value);
</script>
