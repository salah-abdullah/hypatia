<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="flex flex-col px-4 pt-8 pb-10 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-slate-900' : 'bg-slate-50'">
        
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
          <button class="bg-white dark:bg-slate-800 border-none w-12 h-12 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] cursor-pointer transition-all duration-250 hover:text-slate-900 dark:hover:text-slate-50 hover:-translate-x-1" @click="goBack">
            <svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="text-[1.8rem] font-bold text-slate-900 dark:text-slate-50 m-0">Edit Topic</h1>
          <div style="width: 48px"></div>
        </div>

        <div v-if="!currentTopic" class="text-center text-slate-500 dark:text-slate-400 text-[1.2rem] p-10">
          Topic not found
        </div>
        
        <div v-else class="flex flex-col gap-8 max-w-[600px] w-full mx-auto">
          <div class="bg-white dark:bg-slate-800 p-8 px-6 rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col items-center text-center gap-4">
            <div class="text-[4rem] leading-none">{{ currentTopic.icon || '📚' }}</div>
            <h2 class="text-[1.5rem] font-bold text-slate-900 dark:text-slate-50 m-0">{{ currentTopic.title }}</h2>
            
            <div class="w-full flex flex-col gap-3 mb-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl">
              <div class="flex flex-wrap gap-2">
                <span class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 text-[0.85rem] font-medium py-1.5 px-3 rounded-2xl flex items-center gap-2" v-for="tag in topicTags" :key="tag">
                  #{{ tag }}
                  <button class="bg-transparent border-none text-slate-500 dark:text-slate-400 text-[1.2rem] leading-none cursor-pointer p-0 flex items-center justify-center hover:text-red-500" @click="removeTopicTag(tag)">×</button>
                </span>
              </div>
              <div class="flex gap-2">
                <input type="text" v-model="newTopicTag" placeholder="Add a tag..." @keyup.enter="addTopicTag" class="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 py-2 px-3 rounded-lg text-[0.9rem] outline-none focus:border-blue-500" />
                <button class="bg-blue-500 text-white border-none py-2 px-4 rounded-lg text-[0.9rem] font-semibold cursor-pointer hover:bg-blue-600" @click="addTopicTag">Add</button>
              </div>
            </div>

            <button class="w-full bg-red-500/10 text-red-500 border border-red-500/20 py-3.5 px-6 rounded-xl text-[1rem] font-semibold cursor-pointer flex items-center justify-center gap-2 mt-2 transition-all duration-200 hover:bg-red-500 hover:text-white" @click="handleDeleteTopic">
              <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              Delete Entire Topic
            </button>
          </div>

          <div class="flex flex-col gap-4 mb-5">
            <div class="flex flex-col gap-4 mb-5">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-[1.25rem] font-bold text-slate-900 dark:text-slate-50 m-0">Cards ({{ currentTopic.cards.length }})</h3>
              </div>

              <button class="w-full flex items-center justify-center gap-2 bg-indigo-500 text-white border-none p-3.5 rounded-xl font-semibold text-[1rem] cursor-pointer transition-all duration-200 hover:shadow-md active:scale-95" @click="goToAddCard">
                <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Add Card
              </button>
              
              <div class="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3.5 transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 mr-2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                <input type="text" v-model="searchQuery" placeholder="Search cards..." class="flex-1 border-none bg-transparent text-[0.95rem] text-slate-900 dark:text-slate-50 outline-none font-inherit placeholder-slate-400" />
              </div>
            </div>
            
            <div class="flex flex-col gap-3" v-if="filteredCards.length > 0">
              <div class="bg-white dark:bg-slate-800 py-4 px-5 rounded-2xl flex items-center justify-between shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)]" v-for="card in filteredCards" :key="card.id">
                <div class="flex-1 flex flex-col gap-2">
                  <div class="text-[0.95rem] font-medium text-slate-900 dark:text-slate-50">
                    {{ getCardText(card) }}
                  </div>
                  <div class="flex flex-wrap gap-1.5" v-if="card.tags && card.tags.length > 0">
                    <span class="text-[0.7rem] font-semibold py-1 px-2 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700" v-for="tag in card.tags" :key="tag">#{{ tag }}</span>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <button class="bg-transparent border-none text-blue-500 cursor-pointer p-2 rounded-full flex items-center justify-center transition-all duration-200 opacity-70 hover:bg-blue-500/10 hover:opacity-100" @click="editCard(card.id)" title="Edit Card">
                    <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                  </button>
                  <button class="bg-transparent border-none text-red-500 cursor-pointer p-2 rounded-full flex items-center justify-center transition-all duration-200 opacity-60 ml-3 hover:bg-red-500/10 hover:opacity-100" @click="handleDeleteCard(card.id)" title="Delete Card">
                    <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </div>
            </div>
            
            <div class="text-center text-slate-500 dark:text-slate-400 text-[1rem] p-5" v-else-if="currentTopic.cards.length > 0">
              No cards found matching "{{ searchQuery }}"
            </div>
            
            <div class="text-center text-slate-500 dark:text-slate-400 text-[1rem] p-5" v-else>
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
import { topics, deleteTopic, deleteCard, updateTopic } from '@/store/database';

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


