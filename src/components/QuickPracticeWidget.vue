<template>
  <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08),0_0_20px_rgba(59,130,246,0.05)] border border-black/5 dark:border-white/5 relative flex flex-col gap-5 overflow-hidden" v-if="isDbReady">
    <div class="absolute -top-1/2 -right-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.03)_0%,transparent_50%)] pointer-events-none z-0"></div>

    <!-- Header -->
    <div class="flex justify-between items-center relative z-10 pb-4 border-b border-black/5 dark:border-white/5 mb-1">
      <div class="flex items-center gap-1.5">
        <div class="flex items-center justify-center text-[1rem] animate-[pulse_2s_infinite]">
          {{ currentTopic ? currentTopic.icon : '⚡' }}
        </div>
        <div class="m-0 text-[0.85rem] font-bold text-slate-600 dark:text-slate-400 tracking-tight line-clamp-1 break-all uppercase">
          {{ currentTopic ? currentTopic.title : 'Quick Practice' }}
        </div>
      </div>
      <div class="flex items-center gap-2 sm:gap-3">
        <button v-if="currentCard" :class="ICON_BUTTON" title="Study Full Topic" aria-label="Study Full Topic" @click="openTopic">
          <svg class="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </button>
        <button :class="ICON_BUTTON" title="Filter Topics" aria-label="Filter Topics" @click="isTopicModalOpen = true">
          <svg class="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
          </svg>
          <span v-if="quickReviewTopics.length > 0 && quickReviewTopics.length < topics.length" class="absolute -top-1 -right-1 bg-blue-500 text-white text-[0.65rem] font-extrabold w-4 h-4 flex items-center justify-center rounded-full shadow-sm">{{ quickReviewTopics.length }}</span>
        </button>
      </div>
    </div>

    <div v-if="!currentCard" class="py-10 text-center text-slate-500 dark:text-slate-400 text-[1.1rem] font-medium bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center gap-3">
      <div class="text-5xl opacity-50">📚</div>
      <p>No cards available for selected topics.</p>
    </div>

    <div v-else class="flex flex-col items-stretch justify-center gap-4 min-h-[200px] relative z-10">
      <transition name="card-transition" mode="out-in">
        <QuickPracticeCard
          :key="currentCard.id || currentIndex"
          :card="currentCard"
          :position="currentIndex + 1"
          :total="deckSize"
          :hover-reveal="quickPracticeHoverReveal"
        />
      </transition>

      <div class="flex justify-center items-center gap-6 mt-1">
        <button :class="NAV_BUTTON" @click.stop="prev" :disabled="deckSize <= 1">
          <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <button :class="NAV_BUTTON" @click.stop="next" :disabled="deckSize <= 1">
          <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>
    </div>

    <QuickPracticeTopicModal :is-open="isTopicModalOpen" @close="isTopicModalOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useSettingsStore } from '@/store/settings';
import { useDatabaseStore } from '@/store/database';
import { useQuickPractice } from '@/composables/useQuickPractice';
import QuickPracticeCard from '@/components/quickpractice/QuickPracticeCard.vue';
import QuickPracticeTopicModal from '@/components/quickpractice/QuickPracticeTopicModal.vue';

const ICON_BUTTON = 'relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 bg-slate-100 dark:bg-slate-800 rounded-full border border-blue-500/20 cursor-pointer transition-all hover:bg-blue-500/10 hover:border-blue-500 p-0';
const NAV_BUTTON = 'bg-transparent border-none w-11 rounded-2xl flex items-center justify-center text-slate-400 cursor-pointer transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:not-disabled:bg-slate-100 dark:hover:not-disabled:bg-slate-700 hover:not-disabled:text-blue-500 hover:not-disabled:scale-105';

const router = useRouter();
const { quickReviewTopics, quickPracticeHoverReveal } = storeToRefs(useSettingsStore());
const { topics, isDbReady } = storeToRefs(useDatabaseStore());

const { deckSize, currentIndex, currentCard, currentTopicId, currentTopic, next, prev } = useQuickPractice();

const isTopicModalOpen = ref(false);

const openTopic = () => {
  if (currentTopicId.value) router.push(`/edit-topic/${currentTopicId.value}`);
};
</script>

<style scoped>
/* Card Transitions */
.card-transition-enter-active,
.card-transition-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.card-transition-enter-from {
  opacity: 0;
  transform: translateX(20px) scale(0.98);
}
.card-transition-leave-to {
  opacity: 0;
  transform: translateX(-20px) scale(0.98);
}
</style>
