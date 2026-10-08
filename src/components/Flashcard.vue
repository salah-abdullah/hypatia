<template>
  <div class="flashcard-container" :class="{ dark: isDarkMode }">
    
    <!-- Loading State -->
    <div v-if="!isDbReady" class="loading-state">
      <div class="spinner"></div>
      <p>Loading Database...</p>
    </div>

    <template v-else>
      <div class="flashcard-header">
        <!-- Top Bar -->
        <div class="top-bar">
          <button class="settings-btn back-btn" @click="goHome">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          </button>
          
          <div class="filter-controls">
            <button class="icon-select-wrapper" title="Filter Cards" @click="showFilterMenu = true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              <div class="filter-badge" v-if="activeStatusFilter.length > 0 || activeDifficultyFilter.length > 0 || activeTagFilter.length > 0"></div>
            </button>
            <button class="icon-select-wrapper" title="Sort Cards" @click="showSortMenu = true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M6 12h12m-9 6h6"/></svg>
              <div class="filter-badge" v-if="globalCardSort !== 'default'"></div>
            </button>
          </div>
        </div>

        <div class="card-badges">
          <!-- Progress Badge (Views) -->
          <div class="progress-badge">
            👁️ Views: {{ currentCard?.learnedCount || 0 }}
          </div>
          
          <!-- SRS Status Badge -->
          <div class="srs-status-badge" :class="currentCardStatus.class">
            {{ currentCardStatus.icon }} {{ currentCardStatus.label }}
          </div>

        </div>
      </div>

      <!-- Filter Menu Overlay -->
      <div class="filter-overlay" v-if="showFilterMenu" @click="showFilterMenu = false">
        <div class="filter-menu-card" @click.stop>
          <div class="filter-menu-header">
            <h3>Filter Cards</h3>
            <button class="close-btn" @click="showFilterMenu = false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          
          <div class="filter-dropdown" v-if="showFilterMenu">
            <h4 class="dropdown-section-title">Study Status</h4>
            <div class="filter-options">
              <button class="filter-option-btn" :class="{ active: activeStatusFilter.length === 0 }" @click="toggleStatusFilter('all')">
                All Cards
              </button>
              <button class="filter-option-btn" :class="{ active: activeStatusFilter.includes('not_learned') }" @click="toggleStatusFilter('not_learned')">
                Not Learned
              </button>
              <button class="filter-option-btn" :class="{ active: activeStatusFilter.includes('learned') }" @click="toggleStatusFilter('learned')">
                Learned
              </button>
            </div>

            <h4 class="dropdown-section-title" style="margin-top: 24px;">Difficulty</h4>
            <div class="filter-options">
              <button class="filter-option-btn" :class="{ active: activeDifficultyFilter.length === 0 }" @click="toggleDifficultyFilter('all')">
                All Difficulties
              </button>
              <button class="filter-option-btn" :class="{ active: activeDifficultyFilter.includes('hard') }" @click="toggleDifficultyFilter('hard')">
                🔴 Hard
              </button>
              <button class="filter-option-btn" :class="{ active: activeDifficultyFilter.includes('ok') }" @click="toggleDifficultyFilter('ok')">
                🟡 OK
              </button>
              <button class="filter-option-btn" :class="{ active: activeDifficultyFilter.includes('easy') }" @click="toggleDifficultyFilter('easy')">
                🟢 Easy (Mastered)
              </button>
            </div>

            <template v-if="availableTags.length > 0">
              <h4 class="dropdown-section-title" style="margin-top: 24px;">Tags</h4>
              <div class="tags-filter-container">
                <button class="tag-chip" :class="{ 'active-tag': activeTagFilter.length === 0 }" @click="activeTagFilter = []">
                  All Tags
                </button>
                <button v-for="tag in availableTags" :key="tag" class="tag-chip" :class="{ 'active-tag': activeTagFilter.includes(tag) }" @click="toggleTagFilter(tag)">
                  #{{ tag }}
                </button>
              </div>
            </template>

        </div>
      </div>
      </div>

      <!-- Sort Menu Overlay -->
      <div class="filter-overlay" v-if="showSortMenu" @click="showSortMenu = false">
        <div class="filter-menu-card" @click.stop>
          <div class="filter-menu-header">
            <h3>Sort Cards</h3>
            <button class="close-btn" @click="showSortMenu = false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          
          <div class="filter-dropdown" v-if="showSortMenu">
            <h4 class="dropdown-section-title">Sort By</h4>
            <div class="filter-options">
              <button class="filter-option-btn" :class="{ active: globalCardSort === 'default' }" @click="setSortMode('default')">
                Default Order
              </button>
              <button class="filter-option-btn" :class="{ active: globalCardSort === 'difficulty' }" @click="setSortMode('difficulty')">
                Hardest First
              </button>
              <button class="filter-option-btn" :class="{ active: globalCardSort === 'easiest' }" @click="setSortMode('easiest')">
                Easiest First
              </button>
              <button class="filter-option-btn" :class="{ active: globalCardSort === 'learn_status' }" @click="setSortMode('learn_status')">
                Least Viewed First
              </button>
              <button class="filter-option-btn" :class="{ active: globalCardSort === 'most_views' }" @click="setSortMode('most_views')">
                Most Viewed First
              </button>
            </div>
          </div>
        </div>
      </div>

      <template v-if="topicCards.length > 0 && currentCard">
      <!-- Progress Bar -->
    <div class="srs-progress-container">
      <div class="srs-progress-bar">
        <div class="srs-progress-segment forgot" :style="{ width: srsStats.forgotPct + '%' }" :title="`Forgot: ${srsStats.forgot}`"></div>
        <div class="srs-progress-segment hard" :style="{ width: srsStats.hardPct + '%' }" :title="`Hard: ${srsStats.hard}`"></div>
        <div class="srs-progress-segment easy" :style="{ width: srsStats.easyPct + '%' }" :title="`Easy: ${srsStats.easy}`"></div>
        <div class="srs-progress-segment unstudied" :style="{ width: srsStats.unstudiedPct + '%' }" :title="`New: ${srsStats.unstudied}`"></div>
      </div>
      <div class="srs-progress-labels">
        <span class="label-forgot" v-if="srsStats.forgot > 0">{{ srsStats.forgot }}</span>
        <span class="label-hard" v-if="srsStats.hard > 0">{{ srsStats.hard }}</span>
        <span class="label-easy" v-if="srsStats.easy > 0">{{ srsStats.easy }}</span>
        <span class="label-unstudied" v-if="srsStats.unstudied > 0">{{ srsStats.unstudied }}</span>
      </div>
    </div>

    <!-- The Card -->
    <div class="card-scene">
      <div class="swipe-wrapper" 
           :style="swipeStyle"
           @touchstart="handleTouchStart"
           @touchmove="handleTouchMove"
           @touchend="handleTouchEnd"
           @mousedown="handleMouseDown"
           @mousemove="handleMouseMove"
           @mouseup="handleMouseUp"
           @mouseleave="handleMouseLeave">
        <div class="swipe-overlay srs-easy-overlay" :style="{ opacity: srsEasyOpacity }">EASY</div>
        <div class="swipe-overlay srs-hard-overlay" :style="{ opacity: srsHardOpacity }">HARD</div>
        <div class="swipe-overlay srs-ok-overlay" :style="{ opacity: srsOkOpacity }">OK</div>

        <div class="flashcard" :class="{ 'is-flipped': isFlipped }" @click="flipCard">
        <!-- Front -->
        <div class="flashcard-face front-face">
          <div class="word-container" v-if="currentCard.type !== 'standard'">
            <div class="word-row" :dir="frontLanguage === 'ar' ? 'rtl' : 'ltr'">
              <h2 class="main-word">{{ currentCard.words?.[frontLanguage] }}</h2>
              <button class="tts-btn" @click.stop="playAudio(currentCard.words?.[frontLanguage] || '', frontLanguage)" title="Listen">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              </button>
            </div>
          </div>
          <div class="standard-container" v-else>
            <h2 class="standard-front">{{ currentCard.front }}</h2>
          </div>
        </div>

        <!-- Back -->
        <div class="flashcard-face back-face">
          <div class="back-content" v-if="currentCard.type !== 'standard'">
            <div v-if="backLanguages.length === 0" class="empty-message">
              Select languages in settings
            </div>
            <template v-for="lang in backLanguages" :key="lang">
              <div v-if="currentCard.words && currentCard.words[lang]" class="translation-block">
                <span class="lang-tag">{{ getLanguageName(lang) }}</span>
                <div class="word-row" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
                  <h3 class="translated-word">
                    {{ currentCard.words[lang] }}
                  </h3>
                  <button class="tts-btn small" @click.stop="playAudio(currentCard.words[lang], lang)" title="Listen">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                  </button>
                </div>
                <div v-if="currentCard.examples && currentCard.examples[lang]" class="example-row" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
                  <p class="translated-example">
                    <span v-for="(wordObj, index) in tokenizeSentence(currentCard.examples[lang])" 
                          :key="index"
                          class="clickable-word"
                          @click.stop="translateWord(wordObj.cleanWord, lang)"
                          title="Translate Word">{{ wordObj.original }}</span>
                  </p>
                  <button class="tts-btn tiny" @click.stop="playAudio(currentCard.examples[lang], lang)" title="Listen to example">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                  </button>
                </div>
                <button class="ai-gen-btn" @click.stop="generateAiExample(lang)" :disabled="isGlobalGenerating">
                  <span v-if="isGlobalGenerating" class="spinner-small"></span>
                  <span v-else>✨ Give me another example</span>
                </button>
              </div>
            </template>
          </div>
          <div class="standard-container" v-else>
            <h3 class="standard-back">{{ currentCard.back }}</h3>
          </div>
        </div>
      </div>
      </div>
    </div>

    <!-- Grading Bar -->
    <div class="srs-grading-bar">
      <button class="srs-btn srs-forgot" @click="simulateSwipeAndGrade('left', 1)" title="Hard (Swipe Left)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="srs-icon"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        <span class="srs-label">Hard</span>
      </button>
      <button class="srs-btn srs-hard" @click="simulateSwipeAndGrade('up', 3)" title="OK (Swipe Up)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="srs-icon"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
        <span class="srs-label">OK</span>
      </button>
      <button class="srs-btn srs-easy" @click="simulateSwipeAndGrade('right', 5)" title="Easy (Swipe Right)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="srs-icon"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        <span class="srs-label">Easy</span>
      </button>
    </div>
    
    <!-- Navigation -->
    <div class="nav-minimal">
      <button class="icon-btn" @click="previousCard" :disabled="currentIndex === 0">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
      </button>
      
      <div class="dots-progress">
        {{ currentIndex + 1 }} of {{ topicCards.length }}
      </div>
      
      <button class="icon-btn" @click="nextCard" :disabled="currentIndex === topicCards.length - 1">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
      </button>
    </div>

    <!-- Secondary Actions -->
    <div class="card-secondary-actions">
      <button class="icon-btn" @click="editCurrentCard" title="Edit Card" style="color: var(--primary-color, #3b82f6);">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
      </button>
      <button class="icon-btn danger-btn" @click="handleDeleteCard" title="Delete Card">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
      </button>
      <button v-if="(currentCard.learnedCount || 0) > 0" class="icon-btn warning-btn" @click="resetLearned" title="Reset Views">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </button>
    </div>
    </template>
    
    <!-- Empty State / Caught Up -->
    <template v-else>
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        <h2>You're all caught up!</h2>
        <p>No cards matched your current filter.</p>
        
        <div class="empty-actions">
          <button class="return-home-btn" @click="goHome">
            Return Home
          </button>
        </div>
      </div>
    </template>
    </template>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';
import { generateExampleSentence } from '@/services/ai';
import { useUIStore } from '@/store/ui';
import { registerPlugin } from '@capacitor/core';

const TranslateIntent = registerPlugin<any>('TranslateIntent');

const route = useRoute();
const settingsStore = useSettingsStore();
const { frontLanguage, backLanguages, isDarkMode, aiMode, geminiApiKey, globalCardFilter, globalCardSort } = storeToRefs(settingsStore);
const { setGlobalCardSort, availableLanguages } = settingsStore;

const router = useRouter();

const uiStore = useUIStore();
const dbStore = useDatabaseStore();
const { isDbReady } = storeToRefs(dbStore);
const { loadDatabase, getCardsByTopic, updateCard, gradeCardSRS, deleteCard } = dbStore;
const { isGlobalGenerating, globalGeneratingText } = storeToRefs(uiStore);

const currentIndex = ref(0);
const isFlipped = ref(false);

// Swipe State
const isDragging = ref(false);
const isScrolling = ref(false);
const dragAxisLocked = ref(false);
const canScrollUp = ref(false);
const canScrollDown = ref(false);

const dragStartX = ref(0);
const dragStartY = ref(0);
const dragCurrentX = ref(0);
const dragCurrentY = ref(0);
const dragDistanceX = computed(() => dragCurrentX.value - dragStartX.value);
const dragDistanceY = computed(() => dragCurrentY.value - dragStartY.value);
const SWIPE_THRESHOLD = 120;

const swipeStyle = computed(() => {
  if (!isDragging.value && dragDistanceX.value === 0 && dragDistanceY.value === 0) return {
    transition: 'transform 0.6s ease-out'
  };
  const x = dragDistanceX.value;
  const y = dragDistanceY.value;
  const rotation = x * 0.05;
  return {
    transform: `translate(${x}px, ${y}px) rotate(${rotation}deg)`,
    transition: isDragging.value ? 'none' : 'transform 0.6s ease-out'
  };
});

const srsEasyOpacity = computed(() => Math.min(Math.max(dragDistanceX.value / SWIPE_THRESHOLD, 0), 1));
const srsHardOpacity = computed(() => Math.min(Math.max(-dragDistanceX.value / SWIPE_THRESHOLD, 0), 1));
const srsOkOpacity = computed(() => Math.min(Math.max(-dragDistanceY.value / SWIPE_THRESHOLD, 0), 1));

const startDrag = (clientX: number, clientY: number, e?: Event) => {
  isDragging.value = true;
  isScrolling.value = false;
  dragAxisLocked.value = false;
  canScrollUp.value = false;
  canScrollDown.value = false;
  
  dragStartX.value = clientX;
  dragStartY.value = clientY;
  dragCurrentX.value = clientX;
  dragCurrentY.value = clientY;

  // Smart boundary detection for scroll vs swipe
  if (e && e.target) {
    let el = e.target as HTMLElement;
    while (el && el !== document.body && !el.classList.contains('swipe-wrapper')) {
      if (el.scrollHeight > el.clientHeight) {
        const style = window.getComputedStyle(el);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
           if (el.scrollTop > 0) canScrollUp.value = true;
           if (el.scrollTop + el.clientHeight < el.scrollHeight - 1) canScrollDown.value = true;
           break;
        }
      }
      el = el.parentElement as HTMLElement;
    }
  }
};

const moveDrag = (clientX: number, clientY: number, e?: Event) => {
  if (!isDragging.value || isScrolling.value) return;
  
  const dx = clientX - dragStartX.value;
  const dy = clientY - dragStartY.value;

  // Determine gesture intent in the first 10 pixels of movement
  if (!dragAxisLocked.value) {
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      if (Math.abs(dy) > Math.abs(dx)) {
        // Vertical movement
        if ((dy > 0 && canScrollUp.value) || (dy < 0 && canScrollDown.value)) {
          // Content is scrollable in this direction -> allow native scrolling, cancel swipe
          isScrolling.value = true;
          isDragging.value = false;
          dragCurrentX.value = dragStartX.value;
          dragCurrentY.value = dragStartY.value;
          return;
        } else {
          // Content is NOT scrollable in this direction -> lock into vertical swipe!
          dragAxisLocked.value = true;
        }
      } else {
        // Dominant horizontal movement -> lock into swipe gesture
        dragAxisLocked.value = true;
      }
    }
  }

  // Prevent vertical scrolling if locked into a horizontal swipe
  if (dragAxisLocked.value && e && typeof e.preventDefault === 'function' && e.cancelable) {
    e.preventDefault();
  }

  dragCurrentX.value = clientX;
  dragCurrentY.value = clientY;
};

const endDrag = () => {
  if (isScrolling.value) {
    isScrolling.value = false;
    return;
  }
  if (!isDragging.value) return;
  isDragging.value = false;
  
  if (dragDistanceX.value > SWIPE_THRESHOLD) {
    dragCurrentX.value = dragStartX.value + 800; // Fly right (Easy)
    gradeSRS(5);
    setTimeout(() => resetSwipePosition(), 500);
  } else if (dragDistanceX.value < -SWIPE_THRESHOLD) {
    dragCurrentX.value = dragStartX.value - 800; // Fly left (Hard)
    gradeSRS(1);
    setTimeout(() => resetSwipePosition(), 500);
  } else if (dragDistanceY.value < -SWIPE_THRESHOLD) {
    dragCurrentY.value = dragStartY.value - 800; // Fly up (OK)
    gradeSRS(3);
    setTimeout(() => resetSwipePosition(), 500);
  } else {
    dragStartX.value = 0;
    dragCurrentX.value = 0;
    dragStartY.value = 0;
    dragCurrentY.value = 0;
  }
};

const resetSwipePosition = () => {
  isDragging.value = true; // disable transition
  dragStartX.value = 0;
  dragCurrentX.value = 0;
  dragStartY.value = 0;
  dragCurrentY.value = 0;
  setTimeout(() => {
    isDragging.value = false; // re-enable transition
  }, 50);
};

const simulateSwipeAndGrade = (direction: 'left' | 'right' | 'up', quality: number) => {
  if (isDragging.value) return; // prevent triggering if already swiping manually
  dragStartX.value = 0;
  dragStartY.value = 0;
  
  if (direction === 'left') dragCurrentX.value = -800;
  else if (direction === 'right') dragCurrentX.value = 800;
  else if (direction === 'up') dragCurrentY.value = -800;
  
  gradeSRS(quality);
  setTimeout(() => resetSwipePosition(), 500);
};

const handleTouchStart = (e: TouchEvent) => startDrag(e.touches[0].clientX, e.touches[0].clientY, e);
const handleTouchMove = (e: TouchEvent) => moveDrag(e.touches[0].clientX, e.touches[0].clientY, e);
const handleTouchEnd = () => endDrag();

const handleMouseDown = (e: MouseEvent) => startDrag(e.clientX, e.clientY, e);
const handleMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY, e);
const handleMouseUp = () => endDrag();
const handleMouseLeave = () => { if (isDragging.value) endDrag(); };

const topicId = computed(() => route.params.id as string);

const showFilterMenu = ref(false);
const showSortMenu = ref(false);

// const isGeneratingAi = ref<Record<string, boolean>>({}); // removed for global state

const generateAiExample = async (lang: string) => {
  if (aiMode.value === 'cloud' && !geminiApiKey.value) {
    alert("Please set your Gemini API Key in Settings first.");
    return;
  }
  if (isGlobalGenerating.value) return;
  if (!currentCard.value || !currentCard.value.words) return;
  try {
    isGlobalGenerating.value = true;
    globalGeneratingText.value = 'Generating example...';
    const word = currentCard.value.words[lang];
    const oldExample = currentCard.value.examples?.[lang] || '';
    
    const newSentence = await generateExampleSentence(word, lang, oldExample);
    
    if (newSentence) {
      const updatedCard = { ...currentCard.value } as any;
      if (!updatedCard.examples) updatedCard.examples = {};
      updatedCard.examples[lang] = newSentence;
      await updateCard(topicId.value, updatedCard as import('@/types/models').Card);
      // UI updates reactively
    }
  } catch (err: any) {
    alert("Failed to generate example: " + err.message);
  } finally {
    isGlobalGenerating.value = false;
  }
};

const setSortMode = (mode: string) => {
  setGlobalCardSort(mode);
  showSortMenu.value = false;
};

const rawTopicCards = computed(() => {
  if (!isDbReady.value) return [];
  return getCardsByTopic(topicId.value);
});

const srsStats = computed(() => {
  const cards = rawTopicCards.value;
  let forgot = 0;
  let hard = 0;
  let easy = 0;
  let unstudied = 0;
  
  cards.forEach((c: any) => {
    if (!c.srs) unstudied++;
    else if (c.srs.repetition === 0) forgot++;
    else if (c.srs.repetition === 1) hard++;
    else easy++;
  });
  
  const total = cards.length || 1;
  return {
    forgot,
    hard,
    easy,
    unstudied,
    forgotPct: (forgot / total) * 100,
    hardPct: (hard / total) * 100,
    easyPct: (easy / total) * 100,
    unstudiedPct: (unstudied / total) * 100
  };
});

const currentCardStatus = computed(() => {
  if (!currentCard.value) return { label: 'New', class: 'unstudied', icon: '⚪' };
  const srs = currentCard.value.srs;
  if (!srs) return { label: 'New', class: 'unstudied', icon: '⚪' };
  
  if (srs.repetition === 0) return { label: 'Hard', class: 'forgot', icon: '🔴' };
  if (srs.repetition === 1) return { label: 'OK', class: 'hard', icon: '🟡' };
  return { label: 'Easy', class: 'easy', icon: '🟢' };
});

const safeParseLocal = (key: string, fallback: string[]) => {
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    } catch (_e) {
      // ignore parse error
    }
  }
  return fallback;
};

const activeTagFilter = ref<string[]>(safeParseLocal('activeTagFilter', []));
const activeStatusFilter = ref<string[]>(
  safeParseLocal('activeStatusFilter', ['not_learned', 'learned'].includes(globalCardFilter.value) ? [globalCardFilter.value] : [])
);
const activeDifficultyFilter = ref<string[]>(
  safeParseLocal('activeDifficultyFilter', ['hard', 'ok', 'easy', 'mastered'].includes(globalCardFilter.value) ? (globalCardFilter.value === 'mastered' ? ['easy'] : [globalCardFilter.value]) : [])
);

watch(activeTagFilter, (newVal) => localStorage.setItem('activeTagFilter', JSON.stringify(newVal)), { deep: true });
watch(activeStatusFilter, (newVal) => localStorage.setItem('activeStatusFilter', JSON.stringify(newVal)), { deep: true });
watch(activeDifficultyFilter, (newVal) => localStorage.setItem('activeDifficultyFilter', JSON.stringify(newVal)), { deep: true });

const toggleStatusFilter = (status: string) => {
  if (status === 'all') {
    activeStatusFilter.value = [];
    return;
  }
  if (activeStatusFilter.value.includes(status)) {
    activeStatusFilter.value = activeStatusFilter.value.filter(s => s !== status);
  } else {
    activeStatusFilter.value.push(status);
  }
};

const toggleDifficultyFilter = (difficulty: string) => {
  if (difficulty === 'all') {
    activeDifficultyFilter.value = [];
    return;
  }
  if (activeDifficultyFilter.value.includes(difficulty)) {
    activeDifficultyFilter.value = activeDifficultyFilter.value.filter(d => d !== difficulty);
  } else {
    activeDifficultyFilter.value.push(difficulty);
  }
};

const toggleTagFilter = (tag: string) => {
  if (activeTagFilter.value.includes(tag)) {
    activeTagFilter.value = activeTagFilter.value.filter(t => t !== tag);
  } else {
    activeTagFilter.value.push(tag);
  }
};

const availableTags = computed(() => {
  const tags = new Set<string>();
  rawTopicCards.value.forEach((c: any) => {
    if (c.tags && Array.isArray(c.tags)) {
      c.tags.forEach((t: string) => tags.add(t));
    }
  });
  return Array.from(tags).sort();
});

const topicCards = computed(() => {
  let cards = [...rawTopicCards.value];
  
  if (activeStatusFilter.value.length > 0) {
    cards = cards.filter((c: any) => {
      let match = false;
      if (activeStatusFilter.value.includes('not_learned') && (!c.learnedCount || c.learnedCount === 0)) match = true;
      if (activeStatusFilter.value.includes('learned') && c.learnedCount && c.learnedCount > 0) match = true;
      return match;
    });
  }

  if (activeDifficultyFilter.value.length > 0) {
    cards = cards.filter((c: any) => {
      let match = false;
      if (activeDifficultyFilter.value.includes('hard') && c.srs && c.srs.repetition === 0) match = true;
      if (activeDifficultyFilter.value.includes('ok') && c.srs && c.srs.repetition === 1) match = true;
      if (activeDifficultyFilter.value.includes('easy') && c.srs && c.srs.repetition >= 2) match = true;
      return match;
    });
  }
  
  if (activeTagFilter.value.length > 0) {
    cards = cards.filter((c: any) => c.tags && c.tags.some((t: string) => activeTagFilter.value.includes(t)));
  }
  
  if (globalCardSort.value === 'difficulty') {
    cards.sort((a: any, b: any) => {
      const aRep = a.srs ? a.srs.repetition : -1;
      const bRep = b.srs ? b.srs.repetition : -1;
      return aRep - bRep; // Lowest repetition first (hardest)
    });
  } else if (globalCardSort.value === 'easiest') {
    cards.sort((a: any, b: any) => {
      const aRep = a.srs ? a.srs.repetition : -1;
      const bRep = b.srs ? b.srs.repetition : -1;
      return bRep - aRep; // Highest repetition first (easiest)
    });
  } else if (globalCardSort.value === 'learn_status') {
    cards.sort((a: any, b: any) => {
      const aLearned = a.learnedCount || 0;
      const bLearned = b.learnedCount || 0;
      return aLearned - bLearned; // Lowest learned count first
    });
  } else if (globalCardSort.value === 'most_views') {
    cards.sort((a: any, b: any) => {
      const aLearned = a.learnedCount || 0;
      const bLearned = b.learnedCount || 0;
      return bLearned - aLearned; // Highest learned count first
    });
  }

  return cards;
});

watch(globalCardFilter, (newVal) => {
  activeStatusFilter.value = ['not_learned', 'learned'].includes(newVal) ? [newVal] : [];
  activeDifficultyFilter.value = ['hard', 'ok', 'easy', 'mastered'].includes(newVal) ? (newVal === 'mastered' ? ['easy'] : [newVal]) : [];
  currentIndex.value = 0;
  isFlipped.value = false;
});

watch(globalCardSort, () => {
  currentIndex.value = 0;
  isFlipped.value = false;
});

const currentCard = computed(() => {
  if (topicCards.value.length === 0) return null;
  return topicCards.value[currentIndex.value];
});

let viewTimeout: any = null;
const recordView = async () => {
  if (currentCard.value) {
    const card = { ...currentCard.value };
    card.learnedCount = (card.learnedCount || 0) + 1;
    await updateCard(topicId.value, card);
  }
};

watch(currentIndex, () => {
  if (viewTimeout) clearTimeout(viewTimeout);
  // Auto-record view after 500ms of staying on the card
  viewTimeout = setTimeout(() => {
    recordView();
  }, 500);
});

onMounted(() => {
  if (!isDbReady.value) {
    loadDatabase();
  }
  // Record view for the first card on mount
  setTimeout(() => {
    recordView();
  }, 1000);
});

const handleDeleteCard = async () => {
  if (!currentCard.value) return;
  if (confirm('Are you sure you want to permanently delete this card?')) {
    await deleteCard(topicId.value, currentCard.value.id);
    if (currentIndex.value >= topicCards.value.length) {
      currentIndex.value = Math.max(0, topicCards.value.length - 1);
    }
  }
};

const resetLearned = async () => {
  if (currentCard.value) {
    const updatedCard = { ...currentCard.value } as any;
    updatedCard.learnedCount = 0;
    await updateCard(topicId.value, updatedCard as import('@/types/models').Card);
  }
};

const goHome = () => {
  router.push('/home');
};

const editCurrentCard = () => {
  if (currentCard.value) {
    router.push(`/edit-card/${topicId.value}/${currentCard.value.id}`);
  }
};

const getLanguageName = (code: string) => {
  const lang = availableLanguages.find(l => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};

const playAudio = (text: string, lang: string) => {
  if (!text) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.85; // slightly slower for learners
  window.speechSynthesis.speak(utterance);
};

const tokenizeSentence = (sentence: string) => {
  if (!sentence) return [];
  return sentence.split(' ').map(word => {
    return {
      original: word + ' ',
      cleanWord: word.replace(/[.,!?()[\]{}"'؛،؟]/g, '').trim()
    };
  });
};

const translateWord = async (word: string, sourceLang: string) => {
  if (!word.trim()) return;
  const targetLang = frontLanguage.value;
  
  try {
    // Attempt to open the native Android floating translation window
    await TranslateIntent.processText({ text: word });
  } catch (e) {
    // Fallback to web browser if plugin fails or if running on web
    const url = `https://translate.google.com/m?sl=${sourceLang}&tl=${targetLang}&q=${encodeURIComponent(word)}`;
    window.open(url, '_blank');
  }
};

const flipCard = () => {
  isFlipped.value = !isFlipped.value;
};

const nextCard = () => {
  if (currentIndex.value < topicCards.value.length - 1) {
    isFlipped.value = false;
    setTimeout(() => { currentIndex.value++; }, 150);
  }
};

const previousCard = () => {
  if (currentIndex.value > 0) {
    isFlipped.value = false;
    setTimeout(() => { currentIndex.value--; }, 150);
  }
};

const gradeSRS = async (quality: number) => {
  const card = currentCard.value;
  if (!card) return;
  isFlipped.value = false;
  
  await gradeCardSRS(topicId.value, card, quality);
  
  if (currentIndex.value < topicCards.value.length - 1) {
    setTimeout(() => { currentIndex.value++; }, 500);
  } else {
    // End of deck
    if (currentIndex.value >= topicCards.value.length) {
      currentIndex.value = Math.max(0, topicCards.value.length - 1);
    }
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

/* Variables */
.flashcard-container {
  --bg-color: #f0f4f8;
  
  --card-shadow: 0 24px 48px rgba(99, 102, 241, 0.15), 0 12px 24px rgba(0, 0, 0, 0.05);
  --card-front-bg: linear-gradient(135deg, #ffffff 0%, #f5f7fa 100%);
  --card-back-bg: linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%);
  --card-border: 1px solid rgba(255, 255, 255, 0.8);
  
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  --text-empty: #94a3b8;
  
  --btn-bg: #ffffff;
  --btn-color: #4f46e5;
  --btn-disabled-bg: #f1f5f9;
  --btn-disabled-color: #cbd5e1;
  --btn-shadow: 0 10px 25px rgba(79, 70, 229, 0.1);
  --btn-hover-shadow: 0 15px 35px rgba(79, 70, 229, 0.25);
  
  --tag-bg: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  --tag-color: #4338ca;
  
  --scrollbar-track: transparent;
  --scrollbar-thumb: #cbd5e1;
  
  --success-color: #10b981;
  --success-bg: #ecfdf5;
}

.flashcard-container.dark {
  --bg-color: #0b1120;
  
  --card-shadow: 0 24px 48px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.05) inset;
  --card-front-bg: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  --card-back-bg: linear-gradient(135deg, #1e293b 0%, #064e3b 100%);
  --card-border: 1px solid rgba(255, 255, 255, 0.05);
  
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-empty: #475569;
  
  --btn-bg: #1e293b;
  --btn-color: #818cf8;
  --btn-disabled-bg: #0f172a;
  --btn-disabled-color: #475569;
  --btn-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
  --btn-hover-shadow: 0 15px 30px rgba(129, 140, 248, 0.25);
  
  --tag-bg: linear-gradient(135deg, #3730a3 0%, #312e81 100%);
  --tag-color: #e0e7ff;
  
  --scrollbar-track: transparent;
  --scrollbar-thumb: #475569;
  
  --success-color: #34d399;
  --success-bg: rgba(6, 78, 59, 0.5);
}

.flashcard-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 100px 20px 40px 20px;
  background-color: var(--bg-color);
  font-family: 'Inter', sans-serif;
  height: 100%;
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
  width: 100%;
  flex: 1;
  box-sizing: border-box;
  position: relative;
  transition: background-color 0.3s ease;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--text-secondary);
  font-weight: 600;
}

.card-badges {
  /* Removed absolute positioning, now handled by flashcard-header */
}

/* SRS UI */
.srs-grading-bar {
  display: flex;
  width: 100%;
  max-width: 400px;
  gap: 20px;
  margin: 0 auto;
  margin-top: 40px;
  padding: 16px 0;
  justify-content: center;
  background: transparent;
  box-shadow: none;
  border: none;
}

.srs-btn {
  width: 72px;
  height: 72px;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: none;
  background: var(--btn-disabled-bg);
  color: var(--text-primary);
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--btn-shadow);
}

.srs-btn:active {
  transform: scale(0.95);
}

.srs-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 6px;
}

.srs-label {
  font-weight: 700;
  font-size: 0.85rem;
  margin-bottom: 2px;
}

.srs-sub {
  font-size: 0.75rem;
  opacity: 0.7;
}

.srs-forgot {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.srs-hard {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.srs-easy {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.srs-hint {
  text-align: center;
  margin-top: 24px;
  font-size: 0.9rem;
  color: var(--text-secondary);
  font-weight: 500;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { opacity: 0.6; }
  50% { opacity: 1; }
  100% { opacity: 0.6; }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  text-align: center;
  color: var(--text-secondary);
}

.empty-state svg {
  width: 64px;
  height: 64px;
  color: var(--success-color);
  margin-bottom: 16px;
}

.empty-state h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.empty-state p {
  font-size: 1rem;
  max-width: 80%;
  margin-bottom: 8px;
}

.empty-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 250px;
}

.settings-btn.secondary {
  background: var(--btn-disabled-bg);
  color: var(--text-primary);
  border: 1px solid var(--btn-disabled-color);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--pill-bg);
  border-top-color: var(--btn-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Flashcard Header */
.flashcard-header {
  position: absolute;
  top: 24px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  z-index: 50;
  pointer-events: none; /* Let clicks pass through empty space */
}

.flashcard-header > * {
  pointer-events: auto; /* Re-enable clicks on buttons/badges */
}

/* Card Badges Container */
.card-badges {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1;
}

/* Progress Badge */
.progress-badge {
  background: rgba(99, 102, 241, 0.15);
  color: var(--primary-color);
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.srs-badge {
  background: rgba(16, 185, 129, 0.15);
  color: var(--success-color);
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.srs-status-badge {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
}
.srs-status-badge.forgot { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
.srs-status-badge.hard { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
.srs-status-badge.easy { background: rgba(16, 185, 129, 0.15); color: #10b981; }
.srs-status-badge.unstudied { background: rgba(148, 163, 184, 0.15); color: #94a3b8; }

@keyframes popIn {
  0% { transform: scale(0.8); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}

/* Top Bar */
.top-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.filter-controls {
  display: flex;
  gap: 8px;
  align-items: center;
}

.icon-select-wrapper {
  position: relative;
  background: var(--btn-bg);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  box-shadow: var(--btn-shadow);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.icon-select-wrapper svg {
  width: 24px;
  height: 24px;
}

/* SRS Progress Bar */
.srs-progress-container {
  width: 80%;
  max-width: 600px;
  margin-top: auto;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.srs-progress-bar {
  display: flex;
  height: 8px;
  width: 100%;
  border-radius: 4px;
  overflow: hidden;
  background: var(--btn-disabled-bg);
}

.srs-progress-segment {
  height: 100%;
  transition: width 0.3s ease;
}

.srs-progress-segment.forgot { background: #ef4444; }
.srs-progress-segment.hard { background: #f59e0b; }
.srs-progress-segment.easy { background: #10b981; }
.srs-progress-segment.unstudied { background: #94a3b8; opacity: 0.5; }

.srs-progress-labels {
  display: flex;
  justify-content: center;
  gap: 16px;
  font-size: 0.8rem;
  font-weight: 700;
}

.label-forgot { color: #ef4444; }
.label-hard { color: #f59e0b; }
.label-easy { color: #10b981; }
.label-unstudied { color: #94a3b8; }

.icon-select-wrapper:hover {
  transform: rotate(15deg) scale(1.05);
  color: var(--btn-color);
  box-shadow: var(--btn-hover-shadow);
}

.filter-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--success-color);
  border: 2px solid var(--btn-bg);
}

/* Filter Menu Overlay */
.filter-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.filter-menu-card {
  background: var(--btn-bg);
  width: 90%;
  max-width: 400px;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: slideUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes slideUp {
  from { transform: translateY(40px) scale(0.95); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}

.filter-menu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.filter-menu-header h3 {
  margin: 0;
  font-size: 1.4rem;
  color: var(--text-primary);
}

.close-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: var(--bg-color);
  color: var(--text-primary);
}

.close-btn svg {
  width: 24px;
  height: 24px;
}

.dropdown-section-title {
  margin: 0 0 8px 12px;
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--text-secondary);
  font-weight: 700;
  letter-spacing: 1px;
}

.filter-dropdown {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-option-btn {
  background: var(--bg-color);
  border: 2px solid transparent;
  padding: 16px 20px;
  border-radius: 16px;
  color: var(--text-primary);
  font-size: 1.1rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.filter-option-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.filter-option-btn.active {
  border-color: var(--btn-color);
  background: rgba(129, 140, 248, 0.1);
  color: var(--btn-color);
}

.tags-filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 12px;
}

.tag-chip {
  padding: 8px 16px;
  background: var(--bg-color);
  border: 1px solid rgba(129, 140, 248, 0.2);
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.tag-chip:hover {
  border-color: var(--btn-color);
  color: var(--btn-color);
  transform: translateY(-2px);
}

.tag-chip.active-tag {
  background: var(--btn-color);
  color: white;
  border-color: var(--btn-color);
  box-shadow: 0 4px 12px rgba(129, 140, 248, 0.3);
}

.settings-btn {
  background: var(--btn-bg);
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  box-shadow: var(--btn-shadow);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.settings-btn svg {
  width: 22px;
  height: 22px;
}

.settings-btn:hover {
  transform: rotate(30deg) scale(1.05);
  color: var(--btn-color);
  box-shadow: var(--btn-hover-shadow);
}

.return-home-btn {
  margin-top: 16px;
  background: var(--primary-color, #818cf8);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 12px 24px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(129, 140, 248, 0.3);
}

.return-home-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(129, 140, 248, 0.4);
}

/* Card Scene */
.card-scene {
  width: 90%;
  max-width: 900px;
  height: 60vh;
  min-height: 400px;
  max-height: 700px;
  perspective: 1600px;
  margin-top: 20px;
  overflow: visible;
}

.swipe-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  z-index: 10;
  transform-origin: center bottom;
  touch-action: pan-y; /* allow vertical scroll, prevent horizontal */
}

.swipe-overlay {
  position: absolute;
  top: 40px;
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 2rem;
  font-weight: 800;
  text-transform: uppercase;
  z-index: 100;
  pointer-events: none;
  border: 4px solid;
}

.learned-overlay { right: 40px; color: var(--success-color); border-color: var(--success-color); transform: rotate(15deg); }
.study-overlay { left: 40px; color: #ef4444; border-color: #ef4444; transform: rotate(-15deg); }

.srs-easy-overlay { right: 40px; color: #10b981; border-color: #10b981; transform: rotate(15deg); }
.srs-hard-overlay { left: 40px; color: #ef4444; border-color: #ef4444; transform: rotate(-15deg); }
.srs-ok-overlay { top: 40px; left: 50%; transform: translateX(-50%); color: #f59e0b; border-color: #f59e0b; }

.warning-btn {
  color: #f59e0b;
}
.warning-btn:hover {
  background: rgba(245, 158, 11, 0.1);
}

.danger-btn {
  color: #ef4444;
}
.danger-btn:hover {
  background: rgba(239, 68, 68, 0.1);
}

.flashcard {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: pointer;
  transform-style: preserve-3d;
  transition: transform 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.flashcard:hover {
  transform: translateY(-5px);
}

.flashcard.is-flipped {
  transform: rotateY(180deg);
}

.flashcard.is-flipped:hover {
  transform: rotateY(180deg) translateY(-5px);
}

.flashcard-face {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 32px;
  box-shadow: var(--card-shadow);
  border: var(--card-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: box-shadow 0.3s ease, border 0.3s ease;
}

.front-face {
  align-items: center;
  justify-content: center;
  background: var(--card-front-bg);
}

.standard-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  height: 100%;
  width: 100%;
  text-align: center;
  box-sizing: border-box;
}

.standard-front {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.3;
  margin: 0;
}

.standard-back {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.4;
  margin: 0;
}

.back-face {
  transform: rotateY(180deg);
  background: var(--card-back-bg);
}

.back-content {
  padding: 32px 28px;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.back-content::-webkit-scrollbar { width: 4px; }
.back-content::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb); border-radius: 4px; }

.word-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.word-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tts-btn {
  background: var(--tag-bg);
  color: var(--btn-color);
  border: none;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  transition: all 0.2s ease;
}

.tts-btn.small {
  width: 36px;
  height: 36px;
}

.tts-btn.tiny {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  margin-top: 2px;
}

.tts-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0,0,0,0.1);
}

.tts-btn svg {
  width: 22px;
  height: 22px;
}

.tts-btn.small svg {
  width: 18px;
  height: 18px;
}

.tts-btn.tiny svg {
  width: 14px;
  height: 14px;
}

.ai-gen-btn {
  background: rgba(168, 85, 247, 0.1);
  color: #a855f7;
  border: 1px dashed rgba(168, 85, 247, 0.3);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin-top: 8px;
  transition: all 0.2s ease;
}

.ai-gen-btn:hover:not(:disabled) {
  background: rgba(168, 85, 247, 0.2);
  border-style: solid;
}

.ai-gen-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(168, 85, 247, 0.2);
  border-top-color: #a855f7;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.main-word {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
  text-align: center;
  transition: color 0.3s ease;
  letter-spacing: -1px;
  text-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.translation-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
}

.translation-block:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.lang-tag {
  font-size: 0.75rem;
  font-weight: 800;
  color: var(--tag-color);
  background: var(--tag-bg);
  padding: 6px 14px;
  border-radius: 14px;
  align-self: flex-start;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: all 0.3s ease;
}

.translation-block[dir="rtl"] .lang-tag {
  align-self: flex-end;
}

.translated-word {
  font-size: 1.6rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  transition: color 0.3s ease;
}

.example-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  justify-content: space-between;
}

.translated-example {
  font-size: 1.1rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.6;
  transition: color 0.3s ease;
  flex: 1;
}

.clickable-word {
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 4px;
  display: inline-block;
  white-space: pre-wrap;
}

.clickable-word:hover {
  background-color: rgba(99, 102, 241, 0.15);
  color: var(--btn-color);
}

.empty-message {
  color: var(--text-empty);
  text-align: center;
  margin-top: auto;
  margin-bottom: auto;
  font-weight: 500;
}

/* Navigation */
.nav-minimal {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  margin-top: 48px;
}

.icon-btn {
  background: var(--btn-bg);
  border: none;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--btn-color);
  box-shadow: var(--btn-shadow);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.icon-btn svg {
  width: 24px;
  height: 24px;
}

.icon-btn:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: var(--btn-hover-shadow);
  background: var(--btn-color);
  color: white;
}

.icon-btn:disabled {
  color: var(--btn-disabled-color);
  box-shadow: none;
  background: var(--btn-disabled-bg);
  cursor: not-allowed;
  transform: none;
}

.success-btn {
  color: var(--success-color);
  background: var(--success-bg);
}

.success-btn:hover:not(:disabled) {
  background: var(--success-color);
  color: white;
  box-shadow: 0 15px 30px rgba(16, 185, 129, 0.25);
}

.danger-btn {
  color: #ef4444;
  background: #fef2f2;
}

.danger-btn:hover:not(:disabled) {
  background: #ef4444;
  color: white;
  box-shadow: 0 15px 30px rgba(239, 68, 68, 0.25);
}

.flashcard-container.dark .danger-btn {
  color: #f87171;
  background: rgba(153, 27, 27, 0.15);
}

.flashcard-container.dark .danger-btn:hover:not(:disabled) {
  background: #ef4444;
  color: white;
}

.warning-btn {
  color: #f59e0b;
  background: #fffbeb;
}

.warning-btn:hover:not(:disabled) {
  background: #f59e0b;
  color: white;
  box-shadow: 0 15px 30px rgba(245, 158, 11, 0.25);
}

.flashcard-container.dark .warning-btn {
  color: #fbbf24;
  background: rgba(180, 83, 9, 0.15);
}

.flashcard-container.dark .warning-btn:hover:not(:disabled) {
  background: #f59e0b;
  color: white;
}

.card-secondary-actions {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  gap: 32px;
  width: 100%;
  margin-top: 24px;
  margin-bottom: auto;
}

.dots-progress {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 1px;
}
</style>
