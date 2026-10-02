<template>
  <ion-page class="library-page" :class="{ dark: isDarkMode }">  
    <ion-content>
      <div class="px-4 pt-6 pb-24 md:px-10 max-w-4xl mx-auto w-full">
        <div class="mb-8">
          <div class="flex items-center justify-between mb-4">
            <h1 class="text-[2.5rem] font-extrabold text-slate-900 dark:text-white m-0 tracking-tight">Library</h1>          
          </div>
          <div class="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-4 mb-2.5 shadow-[0_4px_6px_rgba(0,0,0,0.02)] transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-5 h-5 text-slate-500 dark:text-slate-400 mr-3"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="text" v-model="searchQuery" placeholder="Search topics..." class="flex-1 border-none bg-transparent text-base text-slate-900 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 font-inherit" />
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="!isDbReady" class="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
          <div class="w-10 h-10 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <p>Loading Topics...</p>
        </div>

        <!-- Topics List -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" v-else>
          <div v-if="filteredTopics.length === 0" class="col-span-full text-center py-10 px-5 text-slate-500 dark:text-slate-400 text-base bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <p>No topics found matching "{{ searchQuery }}"</p>
          </div>
          <div 
            v-for="topic in filteredTopics" 
            :key="topic.id" 
            class="bg-white dark:bg-slate-800 rounded-2xl p-5 flex items-center gap-4 cursor-pointer transition-all duration-200 shadow-[0_10px_25px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.2)] border border-slate-200 dark:border-slate-700 active:scale-95"
            @click="openTopic(topic.id)"
          >
            <div class="text-[2.5rem] w-[60px] h-[60px] bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center shrink-0">{{ topic.icon || '📚' }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <h2 class="m-0 text-xl font-bold text-slate-900 dark:text-white whitespace-nowrap overflow-hidden text-ellipsis">{{ topic.title }}</h2>
                <span class="text-[0.7rem] font-bold px-2 py-0.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase tracking-wide shrink-0">{{ getTopicTypeBadge(topic) }}</span>
              </div>
              <div class="flex flex-wrap gap-1.5 mb-2" v-if="topic.tags && topic.tags.length > 0">
                <span class="text-[0.7rem] font-semibold px-2 py-[3px] rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700" v-for="tag in topic.tags" :key="tag">#{{ tag }}</span>
              </div>
              <div class="text-[0.9rem] text-slate-500 dark:text-slate-400 font-medium">
                Learned: {{ countLearned(topic) }} / {{ topic.cards.length }}
              </div>
            </div>
            <div class="flex items-center gap-3">
              <button class="bg-transparent border-none text-slate-500 dark:text-slate-400 w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600" @click.stop="goToEditTopic(topic.id)" title="Edit Topic">
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <div class="text-slate-300 dark:text-slate-600 flex items-center w-6 h-6">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
              </div>
            </div>
          </div>
        </div>

        <button class="fixed bottom-6 right-6 md:bottom-6 md:right-6 w-16 h-16 rounded-full bg-indigo-600 text-white border-none shadow-[0_10px_25px_rgba(79,70,229,0.4)] flex items-center justify-center cursor-pointer transition-transform duration-200 active:scale-95 z-10" @click="openNewTopicModal" title="Create New Topic">
          <svg class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
        </button>

      </div>
    </ion-content>

    <!-- Native Ionic Modal for full screen form -->
    <ion-modal :is-open="showNewTopicModal" @didDismiss="showNewTopicModal = false" class="new-topic-modal" :class="{ dark: isDarkMode }">
      <ion-header class="ion-no-border bg-slate-50 dark:bg-slate-900">
        <ion-toolbar class="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" style="--background: transparent;">
          <ion-title class="font-bold">New Topic</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding bg-slate-50 dark:bg-slate-900" style="--background: transparent;">
        <div class="py-4">
          <div class="mb-6">
            <label class="block text-[0.95rem] font-semibold text-slate-500 dark:text-slate-400 mb-2.5">Topic Title</label>
            <input type="text" v-model="newTopicTitle" placeholder="e.g., Spanish Verbs" autofocus class="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-[1.1rem] outline-none box-border transition-all duration-200 focus:border-indigo-600 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]" />
          </div>
          <div class="mb-6">
            <label class="block text-[0.95rem] font-semibold text-slate-500 dark:text-slate-400 mb-2.5">Icon (Emoji)</label>
            <input type="text" v-model="newTopicIcon" placeholder="e.g., 🇪🇸" maxlength="4" class="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-[1.1rem] outline-none box-border transition-all duration-200 focus:border-indigo-600 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]" />
          </div>
          <div class="mb-6">
            <label class="block text-[0.95rem] font-semibold text-slate-500 dark:text-slate-400 mb-2.5">Tags</label>
            <div class="flex flex-wrap gap-2 mb-3" v-if="newTopicTags.length > 0">
              <span class="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white py-1.5 px-3 rounded-2xl text-[0.85rem] font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700" v-for="tag in newTopicTags" :key="tag">
                #{{ tag }}
                <button class="bg-transparent border-none text-slate-500 dark:text-slate-400 text-[1.1rem] leading-none px-0.5 cursor-pointer flex items-center hover:text-red-500" @click="removeNewTopicTag(tag)">×</button>
              </span>
            </div>
            <div class="flex gap-2">
              <input type="text" v-model="currentTagInput" placeholder="Add a tag... (e.g. grammar)" @keyup.enter="addNewTopicTag" class="flex-1 w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-[1.1rem] outline-none box-border transition-all duration-200 focus:border-indigo-600 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]" />
              <button class="bg-white dark:bg-slate-800 text-indigo-600 border border-slate-200 dark:border-slate-700 px-5 rounded-2xl font-bold cursor-pointer transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-900" @click="addNewTopicTag">Add</button>
            </div>
          </div>
          
          <div class="flex flex-row gap-3 mt-2.5">
            <button class="flex-1 bg-red-500 text-white border-none rounded-2xl p-4 text-[1.1rem] font-bold cursor-pointer transition-all duration-200 shadow-[0_8px_20px_rgba(239,68,68,0.3)] active:scale-95 active:bg-red-600" @click="showNewTopicModal = false">
              Cancel
            </button>
            <button class="flex-1 bg-green-500 text-white border-none rounded-2xl p-4 text-[1.1rem] font-bold cursor-pointer shadow-[0_8px_20px_rgba(34,197,94,0.3)] disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:text-slate-500 disabled:shadow-none disabled:cursor-not-allowed" @click="createNewTopic" :disabled="!newTopicTitle.trim()">
              Create Topic
            </button>
          </div>
        </div>
      </ion-content>
    </ion-modal>

  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonModal } from '@ionic/vue';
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


