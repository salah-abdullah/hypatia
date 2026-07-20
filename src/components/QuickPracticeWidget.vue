<template>
  <div class="qr-card" v-if="isDbReady">
    <div class="qr-header-row">
      <div class="qr-badge">⚡ Quick Practice</div>
      <div class="qr-actions">
        <ion-item class="qr-select-item" lines="none">
          <ion-select
            v-model="quickReviewTopics"
            :multiple="true"
            placeholder="Select Topics"
            cancel-text="Cancel"
            ok-text="Save"
            class="custom-qr-select"
          >
            <ion-select-option v-for="topic in topics" :key="topic.id" :value="topic.id">
              {{ topic.icon }} {{ topic.title }}
            </ion-select-option>
          </ion-select>
        </ion-item>
        
        <button class="qr-refresh-btn" @click="pickRandomCard" title="Next Card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 2v6h-6"></path>
            <path d="M3 12a9 9 0 1 0 2.1-5.7L2 9"></path>
          </svg>
        </button>
      </div>
    </div>
    
    <div v-if="!quickReviewCard" class="qr-empty-state">
      <p>No cards available.</p>
    </div>
    <div v-else class="qr-content" @click="openTopic(quickReviewTopicId)">
      <h2 class="qr-word">{{ getCardFront(quickReviewCard) }}</h2>
      <p class="qr-def">{{ getCardBack(quickReviewCard) }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { IonItem, IonSelect, IonSelectOption } from '@ionic/vue';
import { quickReviewTopics, frontLanguage, backLanguages } from '@/store/settings';
import { topics, isDbReady } from '@/store/database';

const router = useRouter();

const quickReviewCard = ref<any>(null);
const quickReviewTopicId = ref<string>('');

const pickRandomCard = () => {
  if (!topics.value.length) {
    quickReviewCard.value = null;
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
    return;
  }
  
  const randomIndex = Math.floor(Math.random() * eligibleCards.length);
  quickReviewCard.value = eligibleCards[randomIndex].card;
  quickReviewTopicId.value = eligibleCards[randomIndex].topicId;
  
  // Sync the Android Native Widget immediately with the exact same card
  import('@/store/database').then(({ updateNativeWidget }) => {
    updateNativeWidget(quickReviewCard.value);
  });
};

const getCardFront = (card: any) => {
  if (!card) return '';
  if (card.type === 'standard') return card.front;
  if (card.words) {
    return card.words[frontLanguage.value] || Object.values(card.words)[0];
  }
  return '';
};

const getCardBack = (card: any) => {
  if (!card) return '';
  if (card.type === 'standard') return card.back;
  if (card.words && backLanguages.value.length > 0) {
    return card.words[backLanguages.value[0]];
  }
  return '';
};

const openTopic = (id: string) => {
  if (id) {
    router.push(`/tabs/topic/${id}`);
  }
};

onMounted(() => {
  if (isDbReady.value) {
    pickRandomCard();
  }
});

watch(isDbReady, (ready) => {
  if (ready) pickRandomCard();
});

watch(quickReviewTopics, () => {
  pickRandomCard();
});
</script>

<style scoped>
.qr-card {
  background: var(--surface-color, #ffffff);
  border-radius: 24px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--card-shadow, 0 10px 25px rgba(0,0,0,0.05));
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: transform 0.3s ease;
}

.qr-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.qr-badge {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 10px rgba(16, 185, 129, 0.3);
}

.qr-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qr-select-item {
  --background: transparent;
  --min-height: 34px;
  --padding-start: 0;
  --inner-padding-end: 0;
  margin: 0;
}

.custom-qr-select {
  background: var(--bg-color, #f0f4f8);
  border-radius: 12px;
  padding: 4px 12px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary, #1e293b);
  max-width: 120px;
  border: 1px solid var(--border-color, #e2e8f0);
}

.qr-refresh-btn {
  background: var(--bg-color, #f0f4f8);
  border: 1px solid var(--border-color, #e2e8f0);
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary, #64748b);
  cursor: pointer;
  transition: all 0.2s ease;
}

.qr-refresh-btn:hover {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.qr-refresh-btn svg {
  width: 16px;
  height: 16px;
}

.qr-empty-state {
  padding: 20px 0;
  text-align: center;
  color: var(--text-secondary, #64748b);
  font-size: 0.9rem;
  font-weight: 500;
}

.qr-content {
  text-align: center;
  padding: 10px 0;
  cursor: pointer;
}

.qr-word {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary, #1e293b);
  margin: 0 0 8px 0;
  background: linear-gradient(135deg, #1e293b, #3b82f6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.qr-def {
  font-size: 1.1rem;
  color: var(--text-secondary, #64748b);
  margin: 0;
  font-weight: 500;
}
</style>
