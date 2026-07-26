<template>
  <ion-page class="library-page" :class="{ dark: isDarkMode }">  
    <ion-content>
      <div class="content-wrapper">
        <div class="header-content">
          <div class="header-top">
            <h1>Library</h1>          
          </div>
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
                <span class="tag-badge" v-for="tag in topic.tags" :key="tag">#{{ tag }}</span>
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

        <button class="fab-btn" @click="openNewTopicModal" title="Create New Topic">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
        </button>

      </div>
    </ion-content>

    <!-- Native Ionic Modal for full screen form -->
    <ion-modal :is-open="showNewTopicModal" @didDismiss="showNewTopicModal = false" class="new-topic-modal" :class="{ dark: isDarkMode }">
      <ion-header class="ion-no-border" style="background: var(--bg-color);">
        <ion-toolbar style="--background: var(--bg-color); --color: var(--text-primary);">
          <ion-title style="font-weight: 700;">New Topic</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding" style="--background: var(--bg-color);">
        <div class="modal-form">
          <div class="input-group">
            <label>Topic Title</label>
            <input type="text" v-model="newTopicTitle" placeholder="e.g., Spanish Verbs" autofocus />
          </div>
          <div class="input-group">
            <label>Icon (Emoji)</label>
            <input type="text" v-model="newTopicIcon" placeholder="e.g., 🇪🇸" maxlength="4" />
          </div>
          <div class="input-group">
            <label>Tags</label>
            <div class="tags-list" v-if="newTopicTags.length > 0">
              <span class="tag-chip" v-for="tag in newTopicTags" :key="tag">
                #{{ tag }}
                <button class="remove-tag-btn" @click="removeNewTopicTag(tag)">×</button>
              </span>
            </div>
            <div class="add-tag-wrapper">
              <input type="text" v-model="currentTagInput" placeholder="Add a tag... (e.g. grammar)" @keyup.enter="addNewTopicTag" />
              <button class="add-tag-btn" @click="addNewTopicTag">Add</button>
            </div>
          </div>
          
          <div class="modal-bottom-actions">
            <button class="cancel-btn flex-1" @click="showNewTopicModal = false">
              Cancel
            </button>
            <button class="save-btn flex-1" @click="createNewTopic" :disabled="!newTopicTitle.trim()">
              Create Topic
            </button>
          </div>
        </div>
      </ion-content>
    </ion-modal>

  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonModal, IonButtons } from '@ionic/vue';
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { topics, isDbReady, loadDatabase, addTopic } from '@/store/database';
import { isDarkMode } from '@/store/settings';

const router = useRouter();

const searchQuery = ref('');
const showNewTopicModal = ref(false);
const newTopicTitle = ref('');
const newTopicIcon = ref('');
const newTopicTags = ref<string[]>([]);
const currentTagInput = ref('');

const openNewTopicModal = () => {
  newTopicTitle.value = '';
  newTopicIcon.value = '';
  newTopicTags.value = [];
  currentTagInput.value = '';
  showNewTopicModal.value = true;
};

const addNewTopicTag = () => {
  const tag = currentTagInput.value.trim();
  if (tag && !newTopicTags.value.includes(tag)) {
    newTopicTags.value.push(tag);
  }
  currentTagInput.value = '';
};

const removeNewTopicTag = (tagToRemove: string) => {
  newTopicTags.value = newTopicTags.value.filter(t => t !== tagToRemove);
};

const createNewTopic = async () => {
  if (!newTopicTitle.value.trim()) return;
  const icon = newTopicIcon.value.trim() || '📚';
  await addTopic(newTopicTitle.value.trim(), icon, newTopicTags.value);
  showNewTopicModal.value = false;
};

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

const goToEditTopic = (id: string) => {
  router.push(`/edit-topic/${id}`);
};
</script>

<style scoped>
.library-page, .new-topic-modal {
  --bg-color: #f8fafc;
  --surface-color: #ffffff;
  --text-primary: #0f172a;
  --text-secondary: #64748b;
  --border-color: #e2e8f0;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  --card-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

.library-page.dark, .new-topic-modal.dark {
  --bg-color: #0f172a;
  --surface-color: #1e293b;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --border-color: #334155;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  --card-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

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

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

h1 {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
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
  min-width: 0;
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
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
  flex-shrink: 0;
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

/* Modal form styling */
.modal-form {
  padding: 16px 0;
}

.input-group {
  margin-bottom: 24px;
}

.input-group label {
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.input-group input {
  width: 100%;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-primary);
  font-size: 1.1rem;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input-group input:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tag-chip {
  background: var(--bg-color);
  color: var(--text-primary);
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--border-color);
}

.remove-tag-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 1.1rem;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.remove-tag-btn:hover {
  color: #ef4444;
}

.add-tag-wrapper {
  display: flex;
  gap: 8px;
}

.add-tag-btn {
  background: var(--surface-color);
  color: var(--primary-color, #4f46e5);
  border: 1px solid var(--border-color);
  padding: 0 20px;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.add-tag-btn:hover {
  background: var(--bg-color);
}

.modal-bottom-actions {
  display: flex;
  flex-direction: row;
  gap: 12px;
  margin-top: 10px;
}

.save-btn {
  background: #22c55e;
  color: white;
  border: none;
  border-radius: 14px;
  padding: 16px;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(34, 197, 94, 0.3);
}

.save-btn:disabled {
  background: var(--border-color);
  color: var(--text-secondary);
  box-shadow: none;
  cursor: not-allowed;
}

.cancel-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 14px;
  padding: 16px;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s, background 0.2s;
  box-shadow: 0 8px 20px rgba(239, 68, 68, 0.3);
}

.cancel-btn:active {
  transform: scale(0.95);
  background: #dc2626;
}

.flex-1 {
  flex: 1;
}

.full-width {
  width: 100%;
}
</style>
