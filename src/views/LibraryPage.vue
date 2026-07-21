<template>
  <ion-page>  
    <ion-content>
      <div class="content-wrapper">
        <div class="header-content">
          <h1>Library</h1>          
          <div class="search-bar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="text" v-model="searchQuery" placeholder="Search topics..." class="search-input" />
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="!isDbReady" class="loading-state">
          <div class="spinner"></div>
          <p>Loading Topics...</p>
        </div>

        <!-- Topics List -->
        <div class="topics-grid" v-else>
          <div v-if="filteredTopics.length === 0" class="no-results">
            <p>No topics found matching "{{ searchQuery }}"</p>
          </div>
          <div 
            v-for="topic in filteredTopics" 
            :key="topic.id" 
            class="topic-card"
            @click="openTopic(topic.id)"
          >
            <div class="topic-icon">{{ topic.icon || '📚' }}</div>
            <div class="topic-info">
              <div class="topic-header-row">
                <h2 class="topic-title">{{ topic.title }}</h2>
                <span class="topic-type-badge">{{ getTopicTypeBadge(topic) }}</span>
              </div>
              <div class="topic-tags" v-if="topic.tags && topic.tags.length > 0">
                <span class="tag-badge" v-for="tag in topic.tags" :key="tag">{{ tag }}</span>
              </div>
              <div class="topic-progress">
                Learned: {{ countLearned(topic) }} / {{ topic.cards.length }}
              </div>
            </div>
            <div class="topic-actions">
              <button class="edit-btn" @click.stop="goToEditTopic(topic.id)" title="Edit Topic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <div class="topic-arrow">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
              </div>
            </div>
          </div>
        </div>

        <button class="fab-btn" @click="goToAddCard" title="Add Custom Card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
        </button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/vue';
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { topics, isDbReady, loadDatabase } from '@/store/database';

const router = useRouter();

const searchQuery = ref('');

const filteredTopics = computed(() => {
  if (!searchQuery.value.trim()) return topics.value;
  const q = searchQuery.value.toLowerCase().trim();
  return topics.value.filter(t => {
    const titleMatch = t.title.toLowerCase().includes(q);
    const tagsMatch = t.tags && t.tags.some((tag: string) => tag.toLowerCase().includes(q));
    return titleMatch || tagsMatch;
  });
});

onMounted(() => {
  if (!isDbReady.value) {
    loadDatabase();
  }
});

const countLearned = (topic: any) => {
  if (!topic.cards) return 0;
  return topic.cards.filter((c: any) => (c.learnedCount || 0) > 0).length;
};

const getTopicTypeBadge = (topic: any) => {
  if (topic.cards && topic.cards.length > 0 && topic.cards[0].words) {
    return 'Language';
  }
  return 'Standard';
};

const openTopic = (id: string) => {
  router.push(`/topic/${id}`);
};

const goToAddCard = () => {
  router.push('/add-card');
};

const goToEditTopic = (id: string) => {
  router.push(`/edit-topic/${id}`);
};
</script>

<style scoped>
ion-toolbar {
  --background: var(--bg-color);
  --color: var(--text-primary);
}

ion-content {
  --background: var(--bg-color);
}

.content-wrapper {
  padding: 24px 20px;
  padding-bottom: 100px;
}

.header-content {
  margin-bottom: 32px;
}

h1 {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0 0 8px 0;
  letter-spacing: -1px;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 1rem;
  margin: 0 0 20px 0;
}

.search-bar {
  display: flex;
  align-items: center;
  background: var(--surface-color, #ffffff);
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 16px;
  padding: 12px 16px;
  margin-bottom: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.search-bar:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-icon {
  width: 20px;
  height: 20px;
  color: var(--text-secondary);
  margin-right: 12px;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 1rem;
  color: var(--text-primary);
  outline: none;
  font-family: inherit;
}
.search-input::placeholder {
  color: #94a3b8;
}

.no-results {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 20px;
  color: var(--text-secondary);
  font-size: 1rem;
  background: var(--surface-color);
  border-radius: 20px;
  border: 1px dashed var(--border-color);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: var(--text-secondary);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color);
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.topics-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.topic-card {
  background: var(--surface-color);
  border-radius: 20px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border-color);
}

.topic-card:active {
  transform: scale(0.98);
}

.topic-icon {
  font-size: 2.5rem;
  width: 60px;
  height: 60px;
  background: var(--bg-color);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.topic-info {
  flex: 1;
}

.topic-header-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.topic-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
}

.topic-type-badge {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 12px;
  background: var(--bg-color);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.topic-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.tag-badge {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 12px;
  background: var(--bg-color);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.topic-progress {
  font-size: 0.9rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.topic-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.edit-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.edit-btn:hover {
  background: var(--bg-color);
  color: #4f46e5;
}

.edit-btn svg {
  width: 20px;
  height: 20px;
}

.topic-arrow {
  color: #cbd5e1;
  display: flex;
  align-items: center;
  width: 24px;
  height: 24px;
}

.fab-btn {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 64px;
  height: 64px;
  border-radius: 32px;
  background: #4f46e5;
  color: white;
  border: none;
  box-shadow: 0 10px 25px rgba(79, 70, 229, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease;
  z-index: 10;
}

.fab-btn:active {
  transform: scale(0.95);
}

.fab-btn svg {
  width: 32px;
  height: 32px;
}

@media (prefers-color-scheme: dark) {
  .topic-arrow {
    color: #475569;
  }
}
</style>
