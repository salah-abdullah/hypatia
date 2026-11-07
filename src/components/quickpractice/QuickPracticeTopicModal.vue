<template>
  <ion-modal :is-open="isOpen" @didDismiss="emit('close')" :initial-breakpoint="0.65" :breakpoints="[0, 0.65, 0.9]" class="topic-modal">
    <div class="flex flex-col h-full p-5 bg-slate-50 dark:bg-slate-900">
      <div class="flex justify-between items-center mb-5">
        <h3 class="m-0 text-[1.4rem] font-extrabold text-slate-900 dark:text-white">Filter by Topics</h3>
        <button class="bg-blue-500/10 text-blue-500 border-none py-2 px-4 rounded-full font-bold text-[0.95rem] cursor-pointer" @click="emit('close')">Done</button>
      </div>

      <div class="flex-1 overflow-y-auto">
        <div class="flex flex-col gap-3 pb-10">
          <div :class="[ROW_CLASS, isAllSelected ? SELECTED_CLASS : 'border-transparent']" @click="selectAllTopics">
            <div class="text-[1.8rem] mr-4">📚</div>
            <div class="flex-1">
              <h4 class="m-0 text-[1.1rem] font-bold text-slate-900 dark:text-white">All Topics</h4>
            </div>
            <div class="w-6 h-6 rounded-full flex items-center justify-center text-blue-500">
              <svg v-if="isAllSelected" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
          </div>

          <div v-for="topic in topics" :key="topic.id" :class="[ROW_CLASS, isTopicSelected(topic.id) ? SELECTED_CLASS : 'border-transparent']" @click="toggleTopic(topic.id)">
            <div class="text-[1.8rem] mr-4">{{ topic.icon }}</div>
            <div class="flex-1">
              <h4 class="m-0 text-[1.1rem] font-bold text-slate-900 dark:text-white">{{ topic.title }}</h4>
            </div>
            <div class="w-6 h-6 rounded-full flex items-center justify-center text-blue-500">
              <svg v-if="isTopicSelected(topic.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ion-modal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { IonModal } from '@ionic/vue';
import { useSettingsStore } from '@/store/settings';
import { useDatabaseStore } from '@/store/database';

const ROW_CLASS = 'flex items-center bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-[0_4px_15px_rgba(0,0,0,0.03)] border-2 cursor-pointer transition-all duration-200';
const SELECTED_CLASS = 'border-blue-500 bg-blue-500/5';

defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ close: [] }>();

const { quickReviewTopics } = storeToRefs(useSettingsStore());
const { topics } = storeToRefs(useDatabaseStore());

// An empty list means "all topics"; so does a list that contains every topic.
const isAllSelected = computed(() => quickReviewTopics.value.length === 0 || quickReviewTopics.value.length === topics.value.length);
const isTopicSelected = (id: string) => !isAllSelected.value && quickReviewTopics.value.includes(id);

const selectAllTopics = () => { quickReviewTopics.value = []; };

const toggleTopic = (id: string) => {
  if (isAllSelected.value) {
    // Leaving "all": start an explicit subset with just this topic.
    quickReviewTopics.value = [id];
  } else if (quickReviewTopics.value.includes(id)) {
    quickReviewTopics.value = quickReviewTopics.value.filter(t => t !== id);
  } else {
    quickReviewTopics.value = [...quickReviewTopics.value, id];
  }
};
</script>

<style scoped>
.topic-modal {
  --border-radius: 24px 24px 0 0;
}
</style>
