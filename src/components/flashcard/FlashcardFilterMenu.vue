<template>
  <FlashcardMenuSheet title="Filter Cards" @close="emit('close')">
    <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 mt-0">Study Status</h4>
    <FlashcardOptionList
      :options="STATUS_OPTIONS"
      :selected="statusSelection"
      @select="onSelectStatus"
    />

    <template v-if="availableTags.length > 0">
      <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 mt-6">Tags</h4>
      <div class="flex flex-wrap gap-2">
        <button :class="[TAG_CHIP_CLASS, { 'bg-indigo-500 text-white border-transparent': activeTags.length === 0 }]" @click="emit('clearTags')">
          All Tags
        </button>
        <button
          v-for="tag in availableTags"
          :key="tag"
          :class="[TAG_CHIP_CLASS, { 'bg-indigo-500 text-white border-transparent': activeTags.includes(tag) }]"
          @click="emit('toggleTag', tag)"
        >
          #{{ tag }}
        </button>
      </div>
    </template>
  </FlashcardMenuSheet>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import FlashcardMenuSheet from './FlashcardMenuSheet.vue';
import FlashcardOptionList from './FlashcardOptionList.vue';

const ALL_STATUSES = 'all';
const STATUS_OPTIONS = [
  { value: ALL_STATUSES, label: 'All Cards' },
  { value: 'not_learned', label: 'Not Learned' },
  { value: 'learned', label: 'Learned' }
];
const TAG_CHIP_CLASS = 'px-4 py-2 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 transition-all hover:border-indigo-300 dark:hover:border-indigo-700';

const props = defineProps<{
  activeStatuses: string[];
  activeTags: string[];
  availableTags: string[];
}>();
const emit = defineEmits<{
  close: [];
  toggleStatus: [status: string];
  clearStatus: [];
  toggleTag: [tag: string];
  clearTags: [];
}>();

// "All Cards" is highlighted when no specific status is selected.
const statusSelection = computed(() => (props.activeStatuses.length === 0 ? [ALL_STATUSES] : props.activeStatuses));

const onSelectStatus = (value: string) => {
  if (value === ALL_STATUSES) emit('clearStatus');
  else emit('toggleStatus', value);
};
</script>
