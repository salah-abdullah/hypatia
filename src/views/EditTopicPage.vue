<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="page-container" :class="{ dark: isDarkMode }">
        
        <!-- Header -->
        <div class="header">
          <button class="back-btn" @click="goBack">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="page-title">Edit Topic</h1>
          <div style="width: 48px"></div>
        </div>

        <div v-if="!currentTopic" class="empty-state">
          Topic not found
        </div>
        
        <div v-else class="content-body">
          <div class="topic-header-card">
            <div class="topic-icon">{{ currentTopic.icon || '📚' }}</div>
            <h2 class="topic-title-large">{{ currentTopic.title }}</h2>
            
            <div class="topic-tags-section">
              <div class="tags-list">
                <span class="tag-chip" v-for="tag in topicTags" :key="tag">
                  #{{ tag }}
                  <button class="remove-tag-btn" @click="removeTopicTag(tag)">×</button>
                </span>
              </div>
              <div class="add-tag-wrapper">
                <input type="text" v-model="newTopicTag" placeholder="Add a tag..." @keyup.enter="addTopicTag" class="tag-input" />
                <button class="add-tag-btn" @click="addTopicTag">Add</button>
              </div>
            </div>

            <button class="danger-btn full-width" @click="handleDeleteTopic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              Delete Entire Topic
            </button>
          </div>

          <div class="cards-section">
            <div class="cards-header">
              <div class="cards-header-top">
                <h3 class="section-title">Cards ({{ currentTopic.cards.length }})</h3>
              </div>

              <button class="add-card-btn full-width-btn" @click="goToAddCard">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Add Card
              </button>
              
              <div class="search-bar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                <input type="text" v-model="searchQuery" placeholder="Search cards..." class="search-input" />
              </div>
            </div>
            
            <div class="cards-list" v-if="filteredCards.length > 0">
              <div class="card-row" v-for="card in filteredCards" :key="card.id">
                <div class="card-content">
                  <div class="card-text">
                    {{ getCardText(card) }}
                  </div>
                  <div class="card-tags" v-if="card.tags && card.tags.length > 0">
                    <span class="card-tag-badge" v-for="tag in card.tags" :key="tag">#{{ tag }}</span>
                  </div>
                </div>
                <div class="card-actions">
                  <button class="edit-icon-btn" @click="editCard(card.id)" title="Edit Card">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                  </button>
                  <button class="delete-icon-btn" @click="handleDeleteCard(card.id)" title="Delete Card">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </div>
            </div>
            
            <div class="empty-state small" v-else-if="currentTopic.cards.length > 0">
              No cards found matching "{{ searchQuery }}"
            </div>
            
            <div class="empty-state small" v-else>
              No cards found in this topic.
            </div>
          </div>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';
import { isDarkMode, frontLanguage } from '@/store/settings';
import { topics, deleteTopic, deleteCard, updateTopic, updateCard } from '@/store/database';

const route = useRoute();
const router = useRouter();

const topicId = computed(() => route.params.id as string);

const currentTopic = computed(() => {
  return topics.value.find(t => t.id === topicId.value) || null;
});

const searchQuery = ref('');

const filteredCards = computed(() => {
  if (!currentTopic.value) return [];
  if (!searchQuery.value.trim()) return currentTopic.value.cards;
  const q = searchQuery.value.toLowerCase().trim();
  return currentTopic.value.cards.filter((card: any) => {
    const textMatch = getCardText(card).toLowerCase().includes(q);
    const tagsMatch = card.tags && card.tags.some((tag: string) => tag.toLowerCase().includes(q));
    return textMatch || tagsMatch;
  });
});

const newTopicTag = ref('');

const topicTags = computed(() => {
  return currentTopic.value?.tags || [];
});

const addTopicTag = async () => {
  const tag = newTopicTag.value.trim();
  if (!tag || !currentTopic.value) return;
  if (topicTags.value.includes(tag)) {
    newTopicTag.value = '';
    return;
  }
  
  const updatedTopic = JSON.parse(JSON.stringify(currentTopic.value));
  if (!updatedTopic.tags) updatedTopic.tags = [];
  updatedTopic.tags.push(tag);
  
  await updateTopic(updatedTopic);
  newTopicTag.value = '';
};

const removeTopicTag = async (tagToRemove: string) => {
  if (!currentTopic.value) return;
  const updatedTopic = JSON.parse(JSON.stringify(currentTopic.value));
  if (!updatedTopic.tags) return;
  updatedTopic.tags = updatedTopic.tags.filter((t: string) => t !== tagToRemove);
  await updateTopic(updatedTopic);
};

const editCard = (cardId: string) => {
  router.push(`/edit-card/${topicId.value}/${cardId}`);
};

const goToAddCard = () => {
  router.push(`/add-card/${topicId.value}`);
};

const goBack = () => {
  router.back();
};

const getCardText = (card: any) => {
  if (card.type === 'standard') {
    return card.front;
  } else {
    // Fallback if words object missing
    if (!card.words) return 'Unknown Card';
    return card.words[frontLanguage.value] || Object.values(card.words)[0] || 'Unknown Card';
  }
};

const handleDeleteTopic = async () => {
  if (confirm('Are you sure you want to permanently delete this entire topic and all of its cards?')) {
    await deleteTopic(topicId.value);
    router.replace('/home');
  }
};

const handleDeleteCard = async (cardId: string) => {
  if (confirm('Delete this card?')) {
    await deleteCard(topicId.value, cardId);
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.page-container {
  --bg-color: #f8fafc;
  --surface-color: #ffffff;
  --text-primary: #0f172a;
  --text-secondary: #64748b;
  --border-color: #e2e8f0;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.page-container.dark {
  --bg-color: #0f172a;
  --surface-color: #1e293b;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --border-color: #334155;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.page-container {
  display: flex;
  flex-direction: column;
  padding: 40px 20px;
  background-color: var(--bg-color);
  font-family: 'Inter', sans-serif;
  min-height: 100%;
  box-sizing: border-box;
  transition: background-color 0.3s ease;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
}

.page-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.back-btn {
  background: var(--surface-color);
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
  transition: all 0.25s ease;
}

.back-btn svg { width: 24px; height: 24px; }
.back-btn:hover { color: var(--text-primary); transform: translateX(-4px); }

.content-body {
  display: flex;
  flex-direction: column;
  gap: 32px;
  max-width: 600px;
  width: 100%;
  margin: 0 auto;
}

.topic-header-card {
  background: var(--surface-color);
  padding: 32px 24px;
  border-radius: 20px;
  box-shadow: var(--btn-shadow);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
}

.topic-icon {
  font-size: 4rem;
}

.topic-title-large {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.danger-btn {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 14px 24px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.danger-btn.full-width {
  width: 100%;
  margin-top: 8px;
}

.danger-btn:hover {
  background: #ef4444;
  color: white;
}

.danger-btn svg {
  width: 20px;
  height: 20px;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.cards-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
}

.cards-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.add-card-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--primary-color, #4f46e5);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.add-card-btn.full-width-btn {
  width: 100%;
}

.add-card-btn:active {
  transform: scale(0.95);
}

.add-card-btn svg {
  width: 16px;
  height: 16px;
}

.search-bar {
  display: flex;
  align-items: center;
  background: var(--surface-color, #ffffff);
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 12px;
  padding: 10px 14px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.search-bar:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
.search-icon {
  width: 18px;
  height: 18px;
  color: var(--text-secondary);
  margin-right: 10px;
}
.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 0.95rem;
  color: var(--text-primary);
  outline: none;
  font-family: inherit;
}
.search-input::placeholder {
  color: #94a3b8;
}

.cards-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-row {
  background: var(--surface-color);
  padding: 16px 20px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--btn-shadow);
}

.card-text {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-primary);
  flex: 1;
}

.delete-icon-btn {
  background: transparent;
  border: none;
  color: #ef4444;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  opacity: 0.6;
  margin-left: 12px;
}

.delete-icon-btn:hover {
  background: rgba(239, 68, 68, 0.1);
  opacity: 1;
}

.delete-icon-btn svg, .edit-icon-btn svg {
  width: 20px;
  height: 20px;
}

.topic-tags-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
  background: var(--bg-color);
  padding: 16px;
  border-radius: 12px;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-chip {
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.remove-tag-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-tag-btn:hover {
  color: #ef4444;
}

.add-tag-wrapper {
  display: flex;
  gap: 8px;
}

.tag-input {
  flex: 1;
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.9rem;
  outline: none;
}

.tag-input:focus {
  border-color: #3b82f6;
}

.add-tag-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.add-tag-btn:hover {
  background: #2563eb;
}

.card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.card-tag-badge {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 12px;
  background: var(--bg-color);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.edit-icon-btn {
  background: transparent;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  opacity: 0.7;
}

.edit-icon-btn:hover {
  background: rgba(59, 130, 246, 0.1);
  opacity: 1;
}

.empty-state {
  text-align: center;
  color: var(--text-secondary);
  font-size: 1.2rem;
  padding: 40px;
}
.empty-state.small {
  font-size: 1rem;
  padding: 20px;
}
</style>
