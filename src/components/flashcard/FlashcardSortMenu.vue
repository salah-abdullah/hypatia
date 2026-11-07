<template>
  <FlashcardMenuSheet title="Sort Cards" @close="emit('close')">
    <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 mt-0">Sort By</h4>
    <FlashcardOptionList :options="SORT_OPTIONS" :selected="[sortMode]" @select="emit('select', $event)" />
  </FlashcardMenuSheet>
</template>

<script setup lang="ts">
import FlashcardMenuSheet from './FlashcardMenuSheet.vue';
import FlashcardOptionList from './FlashcardOptionList.vue';

const SORT_OPTIONS = [
  { value: 'default', label: 'Default Order' },
  { value: 'learn_status', label: 'Least Viewed First' },
  { value: 'most_views', label: 'Most Viewed First' }
];

defineProps<{ sortMode: string }>();
const emit = defineEmits<{ close: []; select: [mode: string] }>();
</script>
