<template>
  <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08),0_0_20px_rgba(59,130,246,0.05)] border border-black/5 dark:border-white/5 relative flex flex-col gap-5 overflow-hidden" v-if="isDbReady">
    <div class="absolute -top-1/2 -right-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.03)_0%,transparent_50%)] pointer-events-none z-0"></div>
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
        <button v-if="quickReviewCard" class="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 bg-slate-100 dark:bg-slate-800 rounded-full border border-blue-500/20 cursor-pointer transition-all hover:bg-blue-500/10 hover:border-blue-500 p-0" title="Study Full Topic" aria-label="Study Full Topic" @click="openTopic(quickReviewTopicId)">
          <svg class="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </button>
        <button class="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 bg-slate-100 dark:bg-slate-800 rounded-full border border-blue-500/20 cursor-pointer transition-all hover:bg-blue-500/10 hover:border-blue-500 p-0" title="Filter Topics" aria-label="Filter Topics" @click="isTopicModalOpen = true">
          <svg class="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
          </svg>
          <span v-if="quickReviewTopics.length > 0 && quickReviewTopics.length < topics.length" class="absolute -top-1 -right-1 bg-blue-500 text-white text-[0.65rem] font-extrabold w-4 h-4 flex items-center justify-center rounded-full shadow-sm">{{ quickReviewTopics.length }}</span>
        </button>
      </div>
    </div>
    
    <div v-if="!quickReviewCard" class="py-10 text-center text-slate-500 dark:text-slate-400 text-[1.1rem] font-medium bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center gap-3">
      <div class="text-5xl opacity-50">📚</div>
      <p>No cards available for selected topics.</p>
    </div>
    
    <div v-else class="flex flex-col items-stretch justify-center gap-4 min-h-[200px] relative z-10">
      <transition name="card-transition" mode="out-in">
        <div class="flex-1 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] p-6 flex flex-col justify-center items-center text-center gap-5" :key="quickReviewCard.id || currentCardIndex">
          <div class="text-[0.75rem] font-extrabold text-blue-500 bg-blue-500/10 px-3 py-1.5 rounded-full uppercase tracking-wider mb-2 flex items-center justify-between w-full max-w-[300px]" v-if="shuffledCards.length > 0">
            Card {{ currentCardIndex + 1 }} of {{ shuffledCards.length }}
            <div class="flex items-center gap-2" v-if="quickReviewCard">
              <span class="bg-purple-500/15 text-purple-500 px-2 py-0.5 rounded-lg font-extrabold flex items-center gap-1">👁 {{ quickReviewCard.learnedCount || 0 }} Views</span>
              <div class="flex gap-[3px] h-[14px] items-end">
                <div class="w-[6px] h-[6px] rounded-sm transition-all duration-300" :class="(quickReviewCard.learnedCount || 0) >= 1 ? 'bg-purple-500' : 'bg-purple-500/20'"></div>
                <div class="w-[6px] h-[10px] rounded-sm transition-all duration-300" :class="(quickReviewCard.learnedCount || 0) >= 2 ? 'bg-purple-500' : 'bg-purple-500/20'"></div>
                <div class="w-[6px] h-[14px] rounded-sm transition-all duration-300" :class="(quickReviewCard.learnedCount || 0) >= 3 ? 'bg-purple-500' : 'bg-purple-500/20'"></div>
              </div>
            </div>
          </div>
          
          <div class="w-full max-w-[350px] h-[60px] mx-auto flex items-center justify-center overflow-y-auto px-2.5 custom-scrollbar">
            <div class="text-[0.95rem] font-bold text-slate-900 dark:text-white m-0 leading-tight tracking-tight break-words text-center">{{ getCardFront(quickReviewCard) }}</div>
          </div>
          
          <div class="w-full max-w-[350px] h-[160px] mx-auto relative rounded-2xl p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-all duration-300 group flex flex-col justify-center" :class="{ 'hover:border-blue-500 hover:shadow-[0_10px_25px_rgba(59,130,246,0.15)]': isHoverRevealEnabled }">
            <div v-if="isHoverRevealEnabled" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 text-[0.9rem] font-bold text-blue-500 bg-blue-500/10 px-4 py-2 rounded-full transition-all duration-300 pointer-events-none group-hover:opacity-0 group-hover:-translate-y-[60%] group-hover:scale-90 z-20">
              <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              Reveal
            </div>
            <div class="flex flex-col gap-3 w-full h-full overflow-y-auto pr-1.5 transition-all duration-400 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] custom-scrollbar" :class="{ 'blur-md opacity-10 scale-95 group-hover:blur-none group-hover:opacity-100 group-hover:scale-100': isHoverRevealEnabled }">
              <div v-for="(item, index) in getCardBacks(quickReviewCard)" :key="index" class="flex flex-col items-center w-full pb-3 border-b border-black/5 dark:border-white/5 last:pb-0 last:border-none">
                <span v-if="item.lang" class="text-[0.7rem] uppercase tracking-[1.5px] font-extrabold text-purple-500 mb-1">{{ item.lang }}</span>
                <span class="text-[0.8rem] text-slate-600 dark:text-slate-300 font-semibold leading-relaxed m-0 text-center">{{ item.text }}</span>
                <p v-if="item.example" class="text-[0.85rem] text-slate-500 italic mt-1 text-center leading-relaxed opacity-90">"{{ item.example }}"</p>
              </div>
            </div>
          </div>
        </div>
      </transition>
      
      <div class="flex justify-center items-center gap-6 mt-1">
        <button class="bg-transparent border-none w-11 rounded-2xl flex items-center justify-center text-slate-400 cursor-pointer transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:not-disabled:bg-slate-100 dark:hover:not-disabled:bg-slate-700 hover:not-disabled:text-blue-500 hover:not-disabled:scale-105" @click.stop="prevCard" :disabled="shuffledCards.length <= 1">
          <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <button class="bg-transparent border-none w-11 rounded-2xl flex items-center justify-center text-slate-400 cursor-pointer transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:not-disabled:bg-slate-100 dark:hover:not-disabled:bg-slate-700 hover:not-disabled:text-blue-500 hover:not-disabled:scale-105" @click.stop="nextCard" :disabled="shuffledCards.length <= 1">
          <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    </div>
    


    <!-- Custom Topic Selection Modal -->
    <ion-modal :is-open="isTopicModalOpen" @didDismiss="isTopicModalOpen = false" :initial-breakpoint="0.65" :breakpoints="[0, 0.65, 0.9]" class="topic-modal">
      <div class="flex flex-col h-full p-5 bg-slate-50 dark:bg-slate-900">
        <div class="flex justify-between items-center mb-5">
          <h3 class="m-0 text-[1.4rem] font-extrabold text-slate-900 dark:text-white">Filter by Topics</h3>
          <button class="bg-blue-500/10 text-blue-500 border-none py-2 px-4 rounded-full font-bold text-[0.95rem] cursor-pointer" @click="isTopicModalOpen = false">Done</button>
        </div>
        
        <div class="flex-1 overflow-y-auto">
          <div class="flex flex-col gap-3 pb-10">
            <div 
              class="flex items-center bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-[0_4px_15px_rgba(0,0,0,0.03)] border-2 cursor-pointer transition-all duration-200" 
              :class="(quickReviewTopics.length === 0 || quickReviewTopics.length === topics.length) ? 'border-blue-500 bg-blue-500/5' : 'border-transparent'"
              @click="selectAllTopics()"
            >
              <div class="text-[1.8rem] mr-4">📚</div>
              <div class="flex-1">
                <h4 class="m-0 text-[1.1rem] font-bold text-slate-900 dark:text-white">All Topics</h4>
              </div>
              <div class="w-6 h-6 rounded-full flex items-center justify-center text-blue-500">
                <svg v-if="quickReviewTopics.length === 0 || quickReviewTopics.length === topics.length" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
            </div>

            <div 
              v-for="topic in topics" 
              :key="topic.id" 
              class="flex items-center bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-[0_4px_15px_rgba(0,0,0,0.03)] border-2 cursor-pointer transition-all duration-200"
              :class="(quickReviewTopics.includes(topic.id) && quickReviewTopics.length !== topics.length && quickReviewTopics.length > 0) ? 'border-blue-500 bg-blue-500/5' : 'border-transparent'"
              @click="toggleTopic(topic.id)"
            >
              <div class="text-[1.8rem] mr-4">{{ topic.icon }}</div>
              <div class="flex-1">
                <h4 class="m-0 text-[1.1rem] font-bold text-slate-900 dark:text-white">{{ topic.title }}</h4>
              </div>
              <div class="w-6 h-6 rounded-full flex items-center justify-center text-blue-500">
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
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';
import type { Card, Topic } from '@/types/models';

const router = useRouter();
const settingsStore = useSettingsStore();
const { quickReviewTopics, frontLanguage, backLanguages, quickPracticeHoverReveal } = storeToRefs(settingsStore);
const { availableLanguages } = settingsStore;

const dbStore = useDatabaseStore();
const { topics, isDbReady } = storeToRefs(dbStore);

const isHoverRevealEnabled = computed(() => quickPracticeHoverReveal.value);

const quickReviewCard = ref<Card | null>(null);
const quickReviewTopicId = ref<string>('');
const currentCardIndex = ref(0);
const shuffledCards = ref<{ card: Card; topicId: string }[]>([]);
const isTopicModalOpen = ref(false);

const currentTopic = computed(() => topics.value.find(t => t.id === quickReviewTopicId.value));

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
  
  const eligibleCards: { card: Card; topicId: string }[] = [];
  const targetTopics = quickReviewTopics.value.length > 0 
    ? quickReviewTopics.value.map(id => topics.value.find(t => t.id === id)).filter(t => t)
    : topics.value;
  
  for (const topic of targetTopics as Topic[]) {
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

let viewTimer: ReturnType<typeof setTimeout> | null = null;

const recordView = async (card: Card, topicId: string) => {
  if (card && topicId) {
    card.learnedCount = (card.learnedCount || 0) + 1;
    const updatedCard = { ...card };
    import('@/store/database').then(({ useDatabaseStore }) => {
      const { updateCard, updateNativeWidget } = useDatabaseStore();
      updateCard(topicId, updatedCard);
      updateNativeWidget(updatedCard);
    });
    import('@/store/stats').then(({ useStatsStore }) => {
      const statsStore = useStatsStore();
      statsStore.updateStreak();
    });
  }
};

const updateCurrentCard = () => {
  if (shuffledCards.value.length === 0) return;
  const current = shuffledCards.value[currentCardIndex.value];
  quickReviewCard.value = current.card;
  quickReviewTopicId.value = current.topicId;
  
  // Sync the Android Native Widget immediately with the exact same card
  import('@/store/database').then(({ useDatabaseStore }) => {
      const { updateNativeWidget } = useDatabaseStore();
    if (quickReviewCard.value) {
      updateNativeWidget(quickReviewCard.value);
    }
  });
  
  if (viewTimer) clearTimeout(viewTimer);
  viewTimer = setTimeout(() => {
    if (quickReviewCard.value) {
      recordView(quickReviewCard.value, quickReviewTopicId.value);
    }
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

const getCardFront = (card: Card | null) => {
  if (!card) return '';
  if (card.type === 'standard') return card.front;
  if (card.words) {
    return card.words[frontLanguage.value] || Object.values(card.words)[0];
  }
  return '';
};

const getLanguageName = (code: string) => {
  const lang = availableLanguages.find((l: {code: string; name: string}) => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};

const getCardBacks = (card: Card | null) => {
  if (!card) return [];
  if (card.type === 'standard') return [{ lang: '', text: card.back, example: null }];
  
  if (card.words) {
    return backLanguages.value.map(langCode => {
      return {
        lang: getLanguageName(langCode),
        text: card.words ? card.words[langCode] : '',
        example: card.examples ? card.examples[langCode] : null
      };
    }).filter(item => item.text);
  }
  return [];
};

const openTopic = (id: string) => {
  if (id) {
    router.push(`/edit-topic/${id}`);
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
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.4);
  border-radius: 4px;
}

.topic-modal {
  --border-radius: 24px 24px 0 0;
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
</style>
