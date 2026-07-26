<template>
  <div class="qr-widget" v-if="isDbReady">
    <div class="qr-header">
      <div class="qr-title-group">
        <div class="qr-icon-wrap">⚡</div>
        <h2 class="qr-title">Quick Practice</h2>
      </div>
      <div class="qr-controls">
        <button class="qr-filter-btn" @click="isTopicModalOpen = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
          </svg>
          <span class="filter-text">Topics</span>
          <span v-if="quickReviewTopics.length > 0 && quickReviewTopics.length < topics.length" class="filter-badge">{{ quickReviewTopics.length }}</span>
        </button>
      </div>
    </div>
    
    <div v-if="!quickReviewCard" class="qr-empty-state">
      <div class="empty-icon">📚</div>
      <p>No cards available for selected topics.</p>
    </div>
    
    <div v-else class="qr-flashcard-container">
      <transition name="card-transition" mode="out-in">
        <div class="qr-card-inner" :key="quickReviewCard.id || currentCardIndex">
          <div class="qr-progress" v-if="shuffledCards.length > 0">
            Card {{ currentCardIndex + 1 }} of {{ shuffledCards.length }}
            <div class="qr-view-stats" v-if="quickReviewCard">
              <span class="qr-view-count">👁 {{ quickReviewCard.learnedCount || 0 }} Views</span>
              <div class="qr-tiny-chart">
                <div class="tin-bar" :class="{ active: (quickReviewCard.learnedCount || 0) >= 1 }"></div>
                <div class="tin-bar" :class="{ active: (quickReviewCard.learnedCount || 0) >= 2 }"></div>
                <div class="tin-bar" :class="{ active: (quickReviewCard.learnedCount || 0) >= 3 }"></div>
              </div>
            </div>
          </div>
          
          <div class="qr-word-container">
            <h2 class="qr-word">{{ getCardFront(quickReviewCard) }}</h2>
          </div>
          
          <div class="qr-def-container" :class="{ 'hover-reveal-enabled': isHoverRevealEnabled }">
            <div v-if="isHoverRevealEnabled" class="qr-def-hint">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              Reveal
            </div>
            <div class="qr-def-list">
              <div v-for="(item, index) in getCardBacks(quickReviewCard)" :key="index" class="qr-def-item">
                <span v-if="item.lang" class="qr-def-lang">{{ item.lang }}</span>
                <span class="qr-def-text">{{ item.text }}</span>
                <p v-if="item.example" class="qr-example-text">"{{ item.example }}"</p>
              </div>
            </div>
          </div>
        </div>
      </transition>
      
      <div class="qr-nav-controls">
        <button class="qr-nav-arrow left" @click.stop="prevCard" :disabled="shuffledCards.length <= 1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <button class="qr-nav-arrow right" @click.stop="nextCard" :disabled="shuffledCards.length <= 1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    </div>
    
    <button v-if="quickReviewCard" class="qr-study-btn" @click="openTopic(quickReviewTopicId)">
      <span>Study Full Topic</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 12h14"></path>
        <path d="M12 5l7 7-7 7"></path>
      </svg>
    </button>

    <!-- Custom Topic Selection Modal -->
    <ion-modal :is-open="isTopicModalOpen" @didDismiss="isTopicModalOpen = false" :initial-breakpoint="0.65" :breakpoints="[0, 0.65, 0.9]" class="topic-modal">
      <div class="topic-modal-content">
        <div class="modal-header">
          <h3>Filter by Topics</h3>
          <button class="modal-close-btn" @click="isTopicModalOpen = false">Done</button>
        </div>
        
        <div class="modal-scroll-area">
          <div class="topic-select-list">
            <div 
              class="topic-select-card" 
              :class="{ 'is-selected': quickReviewTopics.length === 0 || quickReviewTopics.length === topics.length }"
              @click="selectAllTopics()"
            >
              <div class="topic-select-icon">📚</div>
              <div class="topic-select-info">
                <h4>All Topics</h4>
              </div>
              <div class="topic-check">
                <svg v-if="quickReviewTopics.length === 0 || quickReviewTopics.length === topics.length" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
            </div>

            <div 
              v-for="topic in topics" 
              :key="topic.id" 
              class="topic-select-card"
              :class="{ 'is-selected': quickReviewTopics.includes(topic.id) && quickReviewTopics.length !== topics.length && quickReviewTopics.length > 0 }"
              @click="toggleTopic(topic.id)"
            >
              <div class="topic-select-icon">{{ topic.icon }}</div>
              <div class="topic-select-info">
                <h4>{{ topic.title }}</h4>
              </div>
              <div class="topic-check">
                <svg v-if="quickReviewTopics.includes(topic.id) && quickReviewTopics.length !== topics.length && quickReviewTopics.length > 0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ion-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { IonModal } from '@ionic/vue';
import { Preferences } from '@capacitor/preferences';
import { quickReviewTopics, frontLanguage, backLanguages, availableLanguages, quickPracticeHoverReveal } from '@/store/settings';
import { topics, isDbReady } from '@/store/database';

const router = useRouter();

const isHoverRevealEnabled = computed(() => quickPracticeHoverReveal.value);

const quickReviewCard = ref<any>(null);
const quickReviewTopicId = ref<string>('');
const currentCardIndex = ref(0);
const shuffledCards = ref<{ card: any; topicId: string }[]>([]);
const isTopicModalOpen = ref(false);

const toggleTopic = (id: string) => {
  // If "All topics" was effectively selected, explicitly define the subset now
  if (quickReviewTopics.value.length === 0 || quickReviewTopics.value.length === topics.value.length) {
    quickReviewTopics.value = [id];
    return;
  }
  
  if (quickReviewTopics.value.includes(id)) {
    quickReviewTopics.value = quickReviewTopics.value.filter(t => t !== id);
    if (quickReviewTopics.value.length === 0) {
      // If none selected, it means "All" by default in our app logic
      // But let's keep it explicit if needed. The app treats [] as "All".
    }
  } else {
    quickReviewTopics.value = [...quickReviewTopics.value, id];
  }
};

const selectAllTopics = () => {
  quickReviewTopics.value = [];
};

const initializeCards = async () => {
  if (!topics.value.length) {
    quickReviewCard.value = null;
    shuffledCards.value = [];
    return;
  }
  
  const eligibleCards: { card: any; topicId: string }[] = [];
  const targetTopics = quickReviewTopics.value.length > 0 
    ? quickReviewTopics.value.map(id => topics.value.find(t => t.id === id)).filter(t => t)
    : topics.value;
  
  for (const topic of targetTopics as any[]) {
    if (topic && topic.cards && topic.cards.length > 0) {
      for (const card of topic.cards) {
        eligibleCards.push({ card, topicId: topic.id });
      }
    }
  }
  
  if (eligibleCards.length === 0) {
    quickReviewCard.value = null;
    shuffledCards.value = [];
    return;
  }
  
  // Shuffle cards
  for (let i = eligibleCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [eligibleCards[i], eligibleCards[j]] = [eligibleCards[j], eligibleCards[i]];
  }
  
  shuffledCards.value = eligibleCards;
  
  try {
    const { value: widgetWord } = await Preferences.get({ key: 'widget_word' });
    if (widgetWord) {
      const index = eligibleCards.findIndex(item => {
        const card = item.card;
        const front = card.type === 'standard' ? card.front : (card.words ? (card.words[frontLanguage.value] || Object.values(card.words)[0]) : '');
        return front === widgetWord;
      });
      currentCardIndex.value = index !== -1 ? index : 0;
    } else {
      currentCardIndex.value = 0;
    }
  } catch (e) {
    currentCardIndex.value = 0;
  }
  
  updateCurrentCard();
};

let viewTimer: any = null;

const recordView = async (card: any, topicId: string) => {
  if (card && topicId) {
    card.learnedCount = (card.learnedCount || 0) + 1;
    const updatedCard = { ...card };
    import('@/store/database').then(({ updateCard, updateNativeWidget }) => {
      updateCard(topicId, updatedCard);
      updateNativeWidget(updatedCard);
    });
    import('@/store/stats').then(({ updateStreak }) => {
      updateStreak();
    });
  }
};

const updateCurrentCard = () => {
  if (shuffledCards.value.length === 0) return;
  const current = shuffledCards.value[currentCardIndex.value];
  quickReviewCard.value = current.card;
  quickReviewTopicId.value = current.topicId;
  
  // Sync the Android Native Widget immediately with the exact same card
  import('@/store/database').then(({ updateNativeWidget }) => {
    updateNativeWidget(quickReviewCard.value);
  });
  
  if (viewTimer) clearTimeout(viewTimer);
  viewTimer = setTimeout(() => {
    recordView(quickReviewCard.value, quickReviewTopicId.value);
  }, 500);
};

const nextCard = () => {
  if (shuffledCards.value.length === 0) return;
  currentCardIndex.value = (currentCardIndex.value + 1) % shuffledCards.value.length;
  updateCurrentCard();
};

const prevCard = () => {
  if (shuffledCards.value.length === 0) return;
  currentCardIndex.value = (currentCardIndex.value - 1 + shuffledCards.value.length) % shuffledCards.value.length;
  updateCurrentCard();
};

const getCardFront = (card: any) => {
  if (!card) return '';
  if (card.type === 'standard') return card.front;
  if (card.words) {
    return card.words[frontLanguage.value] || Object.values(card.words)[0];
  }
  return '';
};

const getLanguageName = (code: string) => {
  const lang = availableLanguages.find((l: any) => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};

const getCardBacks = (card: any) => {
  if (!card) return [];
  if (card.type === 'standard') return [{ lang: '', text: card.back, example: null }];
  
  if (card.words) {
    return backLanguages.value.map(langCode => {
      return {
        lang: getLanguageName(langCode),
        text: card.words[langCode],
        example: card.examples ? card.examples[langCode] : null
      };
    }).filter(item => item.text);
  }
  return [];
};

const openTopic = (id: string) => {
  if (id) {
    router.push(`/topic/${id}`);
  }
};

onMounted(() => {
  if (isDbReady.value) {
    initializeCards();
  }
});

watch(isDbReady, (ready) => {
  if (ready) initializeCards();
});

watch(quickReviewTopics, () => {
  initializeCards();
});
</script>

<style scoped>
.qr-widget {
  background: var(--surface-color, #ffffff);
  border-radius: 24px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 10px 40px -10px rgba(0,0,0,0.08), 0 0 20px rgba(59, 130, 246, 0.05);
  border: 1px solid var(--border-color, rgba(0,0,0,0.04));
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow: hidden;
}

.qr-widget::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle at center, rgba(59, 130, 246, 0.03) 0%, transparent 50%);
  pointer-events: none;
  z-index: 0;
}

.qr-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 1;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color, rgba(0,0,0,0.05));
  margin-bottom: 4px;
}

.qr-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qr-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #10b981, #059669);
  border-radius: 12px;
  font-size: 1.2rem;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  animation: pulse 2s infinite;
}

.qr-title {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-primary, #0f172a);
  letter-spacing: -0.5px;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.85; }
  100% { transform: scale(1); opacity: 1; }
}

.qr-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qr-progress {
  font-size: 0.75rem;
  font-weight: 800;
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
  padding: 6px 12px;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qr-view-stats {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qr-view-count {
  background: rgba(139, 92, 246, 0.15);
  color: #8b5cf6;
  padding: 2px 8px;
  border-radius: 12px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 4px;
}

.qr-tiny-chart {
  display: flex;
  gap: 3px;
  height: 14px;
  align-items: flex-end;
}

.tin-bar {
  width: 6px;
  background: rgba(139, 92, 246, 0.2);
  border-radius: 2px;
  transition: all 0.3s ease;
}

.tin-bar:nth-child(1) { height: 6px; }
.tin-bar:nth-child(2) { height: 10px; }
.tin-bar:nth-child(3) { height: 14px; }

.tin-bar.active {
  background: #8b5cf6;
}

.qr-filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--bg-color, #f1f5f9);
  border-radius: 20px;
  padding: 8px 16px;
  border: 1px solid rgba(59, 130, 246, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.qr-filter-btn svg {
  width: 16px;
  height: 16px;
  color: #3b82f6;
}

.qr-filter-btn .filter-text {
  font-size: 0.85rem;
  font-weight: 700;
  color: #3b82f6;
}

.filter-badge {
  background: #3b82f6;
  color: white;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 4px;
}

.qr-filter-btn:hover {
  background: rgba(59, 130, 246, 0.1);
  border-color: #3b82f6;
}

/* Modal Styles */
.topic-modal {
  --background: var(--bg-color, #f8fafc);
  --border-radius: 24px 24px 0 0;
}

.topic-modal-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-primary, #0f172a);
}

.modal-close-btn {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
}

.modal-scroll-area {
  flex: 1;
  overflow-y: auto;
}

.topic-select-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 40px;
}

.topic-select-card {
  display: flex;
  align-items: center;
  background: var(--surface-color, #ffffff);
  padding: 16px;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.03);
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.topic-select-card.is-selected {
  border-color: #3b82f6;
  background: rgba(59, 130, 246, 0.05);
}

.topic-select-icon {
  font-size: 1.8rem;
  margin-right: 16px;
}

.topic-select-info {
  flex: 1;
}

.topic-select-info h4 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary, #0f172a);
}

.topic-check {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3b82f6;
}

.qr-flashcard-container {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 16px;
  min-height: 200px;
  position: relative;
  z-index: 1;
}

.qr-nav-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24px;
  margin-top: 4px;
}

.qr-nav-arrow {
  background: transparent;
  border: none;
  width: 44px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary, #94a3b8);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.qr-nav-arrow:not(:disabled):hover {
  background: var(--bg-color, #f1f5f9);
  color: #3b82f6;
  transform: scale(1.05);
}

.qr-nav-arrow:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.qr-nav-arrow svg {
  width: 28px;
  height: 28px;
}

.qr-card-inner {
  flex: 1;
  background: var(--bg-color, #f8fafc);
  border-radius: 20px;
  border: 1px solid var(--border-color, #e2e8f0);
  box-shadow: inset 0 2px 10px rgba(0,0,0,0.02);
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 20px;
}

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

.qr-word {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--text-primary, #0f172a);
  margin: 0;
  line-height: 1.3;
  letter-spacing: -0.5px;
  word-wrap: break-word;
  word-break: break-word;
  padding: 0 10px;
}

.qr-def-container {
  width: 100%;
  position: relative;
  border-radius: 16px;
  padding: 16px;
  background: var(--surface-color, #ffffff);
  border: 1px solid var(--border-color, #e2e8f0);
  transition: all 0.3s ease;
}

.qr-def-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 700;
  color: #3b82f6;
  opacity: 1;
  transition: all 0.3s ease;
  pointer-events: none;
  background: rgba(59, 130, 246, 0.1);
  padding: 8px 16px;
  border-radius: 20px;
}

.qr-def-hint svg {
  width: 18px;
  height: 18px;
}

.qr-def-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 180px;
  overflow-y: auto;
  padding-right: 6px;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.qr-def-list::-webkit-scrollbar {
  width: 4px;
}

.qr-def-list::-webkit-scrollbar-track {
  background: transparent;
}

.qr-def-list::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.4);
  border-radius: 4px;
}

.hover-reveal-enabled .qr-def-list {
  filter: blur(12px);
  opacity: 0.1;
  transform: scale(0.95);
}

.qr-def-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color, rgba(0,0,0,0.06));
}

.qr-def-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.qr-def-lang {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  font-weight: 800;
  color: #8b5cf6;
  margin-bottom: 4px;
}

.qr-def-text {
  font-size: 0.8rem;
  color: var(--text-secondary, #475569);
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
  text-align: center;
}

.qr-example-text {
  font-size: 0.85rem;
  color: #64748b;
  font-style: italic;
  margin: 4px 0 0 0;
  text-align: center;
  line-height: 1.4;
  opacity: 0.9;
}

.hover-reveal-enabled.qr-def-container:hover,
.hover-reveal-enabled.qr-def-container:active {
  background: var(--surface-color, #ffffff);
  border-color: #3b82f6;
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.15);
}

.hover-reveal-enabled.qr-def-container:hover .qr-def-hint,
.hover-reveal-enabled.qr-def-container:active .qr-def-hint {
  opacity: 0;
  transform: translate(-50%, -30%) scale(0.9);
}

.hover-reveal-enabled.qr-def-container:hover .qr-def-list,
.hover-reveal-enabled.qr-def-container:active .qr-def-list {
  filter: blur(0);
  opacity: 1;
  transform: scale(1);
}

.qr-study-btn {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  border: none;
  padding: 14px 24px;
  border-radius: 16px;
  font-weight: 700;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
  position: relative;
  z-index: 1;
}

.qr-study-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
}

.qr-study-btn svg {
  width: 20px;
  height: 20px;
  transition: transform 0.3s ease;
}

.qr-study-btn:hover svg {
  transform: translateX(4px);
}

.qr-empty-state {
  padding: 40px 0;
  text-align: center;
  color: var(--text-secondary, #64748b);
  font-size: 1.1rem;
  font-weight: 500;
  background: var(--bg-color, #f8fafc);
  border-radius: 20px;
  border: 2px dashed var(--border-color, #cbd5e1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 3rem;
  opacity: 0.5;
}
</style>
