<template>
  <div class="absolute inset-0 flex flex-col items-center justify-center pt-[clamp(60px,8vh,80px)] px-[clamp(16px,4vw,32px)] pb-[clamp(24px,5vh,40px)] bg-slate-50 dark:bg-slate-900 font-sans box-border transition-colors duration-300 overflow-hidden" :class="{ dark: isDarkMode }">

    <!-- Loading State -->
    <div v-if="!isDbReady" class="flex flex-col items-center justify-center gap-4 text-slate-500 dark:text-slate-400 font-semibold h-full w-full">
      <div class="w-10 h-10 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-600 dark:border-t-indigo-400 !rounded-full animate-spin"></div>
      <p>Loading Database...</p>
    </div>

    <template v-else>
      <FlashcardTopBar
        :has-active-filter="hasActiveFilter"
        :has-active-sort="globalCardSort !== 'default'"
        :view-count="currentCard?.learnedCount || 0"
        @back="goHome"
        @open-filter="showFilterMenu = true"
        @open-sort="showSortMenu = true"
      />

      <FlashcardFilterMenu
        v-if="showFilterMenu"
        :active-statuses="activeStatusFilter"
        :active-tags="activeTagFilter"
        :available-tags="availableTags"
        @close="showFilterMenu = false"
        @toggle-status="toggleStatusFilter"
        @clear-status="clearStatusFilter"
        @toggle-tag="toggleTagFilter"
        @clear-tags="clearTagFilter"
      />

      <FlashcardSortMenu
        v-if="showSortMenu"
        :sort-mode="globalCardSort"
        @close="showSortMenu = false"
        @select="setSortMode"
      />

      <template v-if="topicCards.length > 0 && currentCard">
        <!-- The Card -->
        <div class="w-full max-w-[600px] flex-1 max-h-[70vh] mt-4 overflow-visible shrink-0" style="perspective: 1600px;">
          <div class="relative w-full h-full z-10 origin-bottom touch-pan-y"
              :style="swipeStyle"
              @touchstart="handleTouchStart"
              @touchmove="handleTouchMove"
              @touchend="handleTouchEnd"
              @mousedown="handleMouseDown"
              @mousemove="handleMouseMove"
              @mouseup="handleMouseUp"
              @mouseleave="handleMouseLeave">

            <div class="w-full h-full relative cursor-pointer [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:-translate-y-1" :class="{ '[transform:rotateY(180deg)] hover:[transform:rotateY(180deg)_translateY(-5px)]': isFlipped }" @click="flipCard">
              <FlashcardFront :card="currentCard" :front-language="frontLanguage" />
              <FlashcardBack
                :card="currentCard"
                :front-language="frontLanguage"
                :back-languages="backLanguages"
                :is-generating="isGlobalGenerating"
                @generate-example="generateAiExample"
              />
            </div>
          </div>
        </div>

        <FlashcardActions
          :current-index="currentIndex"
          :total="topicCards.length"
          :can-reset-views="(currentCard.learnedCount || 0) > 0"
          @previous="previousCard"
          @next="nextCard"
          @edit="editCurrentCard"
          @delete="handleDeleteCard"
          @reset-views="resetLearned"
        />
      </template>

      <!-- Empty State / Caught Up -->
      <template v-else>
        <div class="flex flex-col items-center justify-center h-[60vh] text-center text-slate-500 dark:text-slate-400">
          <svg class="w-16 h-16 text-emerald-500 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          <h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">You're all caught up!</h2>
          <p class="text-base max-w-[80%] mb-2">No cards matched your current filter.</p>

          <div class="flex flex-col gap-2 w-full max-w-[250px] mt-4">
            <button class="bg-indigo-500 text-white border-none !rounded-full py-3 px-6 text-base font-semibold cursor-pointer transition-all duration-200 shadow-[0_4px_12px_rgba(99,102,241,0.3)] hover:-translate-y-0.5 hover:shadow-[0_8px_16px_rgba(99,102,241,0.4)]" @click="goHome">
              Return Home
            </button>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useSettingsStore } from '@/store/settings';
import { useDatabaseStore } from '@/store/database';
import { useUIStore } from '@/store/ui';
import { generateExampleSentence } from '@/services/ai';
import { getErrorMessage } from '@/utils/error';
import { useSwipeGesture } from '@/composables/useSwipeGesture';
import { useCardFilters } from '@/composables/useCardFilters';
import FlashcardTopBar from '@/components/flashcard/FlashcardTopBar.vue';
import FlashcardFilterMenu from '@/components/flashcard/FlashcardFilterMenu.vue';
import FlashcardSortMenu from '@/components/flashcard/FlashcardSortMenu.vue';
import FlashcardFront from '@/components/flashcard/FlashcardFront.vue';
import FlashcardBack from '@/components/flashcard/FlashcardBack.vue';
import FlashcardActions from '@/components/flashcard/FlashcardActions.vue';
import type { Card } from '@/types/models';

const FLIP_RESET_DELAY_MS = 150;
const VIEW_RECORD_DELAY_MS = 500;
const FIRST_VIEW_RECORD_DELAY_MS = 1000;

const route = useRoute();
const router = useRouter();
const settingsStore = useSettingsStore();
const { frontLanguage, backLanguages, isDarkMode, globalCardFilter, globalCardSort } = storeToRefs(settingsStore);
const { setGlobalCardSort } = settingsStore;

const dbStore = useDatabaseStore();
const { isDbReady } = storeToRefs(dbStore);
const { loadDatabase, getCardsByTopic, updateCard, deleteCard } = dbStore;
const { isGlobalGenerating, globalGeneratingText } = storeToRefs(useUIStore());

const topicId = computed(() => route.params.id as string);
const currentIndex = ref(0);
const isFlipped = ref(false);
const showFilterMenu = ref(false);
const showSortMenu = ref(false);

// ---- Cards: filtering, sorting, current card ----

const rawTopicCards = computed(() => (isDbReady.value ? getCardsByTopic(topicId.value) : []));
const {
  activeTagFilter,
  activeStatusFilter,
  availableTags,
  cards: topicCards,
  hasActiveFilter,
  toggleStatusFilter,
  toggleTagFilter,
  clearStatusFilter,
  clearTagFilter
} = useCardFilters(rawTopicCards, globalCardFilter, globalCardSort);

const currentCard = computed(() => topicCards.value[currentIndex.value] ?? null);

const setSortMode = (mode: string) => {
  setGlobalCardSort(mode);
  showSortMenu.value = false;
};

// A new filter or sort order starts again from the first card.
watch([globalCardFilter, globalCardSort], () => {
  currentIndex.value = 0;
  isFlipped.value = false;
});

// ---- Navigation ----

const flipCard = () => { isFlipped.value = !isFlipped.value; };

const moveBy = (step: number) => {
  const target = currentIndex.value + step;
  if (target < 0 || target >= topicCards.value.length) return;
  isFlipped.value = false;
  // Wait for the flip-back animation before showing the next card's content.
  setTimeout(() => { currentIndex.value += step; }, FLIP_RESET_DELAY_MS);
};
const nextCard = () => moveBy(1);
const previousCard = () => moveBy(-1);

const goHome = () => router.push('/home');

const editCurrentCard = () => {
  if (currentCard.value) router.push(`/edit-card/${topicId.value}/${currentCard.value.id}`);
};

const {
  swipeStyle,
  handleTouchStart,
  handleTouchMove,
  handleTouchEnd,
  handleMouseDown,
  handleMouseMove,
  handleMouseUp,
  handleMouseLeave
} = useSwipeGesture({ onSwipeRight: nextCard, onSwipeLeft: previousCard });

// ---- Card changes ----

let viewTimeout: ReturnType<typeof setTimeout> | undefined;
const recordView = async () => {
  if (!currentCard.value) return;
  await updateCard(topicId.value, { ...currentCard.value, learnedCount: (currentCard.value.learnedCount || 0) + 1 });
};

// Count a view once the user stays on a card briefly.
watch(currentIndex, () => {
  clearTimeout(viewTimeout);
  viewTimeout = setTimeout(recordView, VIEW_RECORD_DELAY_MS);
});

onMounted(() => {
  if (!isDbReady.value) loadDatabase();
  viewTimeout = setTimeout(recordView, FIRST_VIEW_RECORD_DELAY_MS);
});

onBeforeUnmount(() => clearTimeout(viewTimeout));

const resetLearned = async () => {
  if (currentCard.value) await updateCard(topicId.value, { ...currentCard.value, learnedCount: 0 });
};

const handleDeleteCard = async () => {
  if (!currentCard.value) return;
  if (!confirm('Are you sure you want to permanently delete this card?')) return;

  await deleteCard(topicId.value, currentCard.value.id);
  if (currentIndex.value >= topicCards.value.length) {
    currentIndex.value = Math.max(0, topicCards.value.length - 1);
  }
};

const generateAiExample = async (lang: string) => {
  const card = currentCard.value;
  if (isGlobalGenerating.value || !card?.words) return;

  try {
    isGlobalGenerating.value = true;
    globalGeneratingText.value = 'Generating example...';

    const newSentence = await generateExampleSentence(card.words[lang], lang, card.examples?.[lang] || '');
    if (!newSentence) return;

    const updatedCard: Card = { ...card, examples: { ...card.examples, [lang]: newSentence } };
    await updateCard(topicId.value, updatedCard);
  } catch (err: unknown) {
    alert('Failed to generate example: ' + getErrorMessage(err));
  } finally {
    isGlobalGenerating.value = false;
  }
};
</script>
