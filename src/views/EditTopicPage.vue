<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="relative overflow-hidden flex flex-col px-4 pt-8 pb-10 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <AmbientOrbs />
        <PageHeader class="relative z-10" title="Edit Topic">
          <template #back>
            <AppButton fab variant="subtle" @click="goBack" class="!w-12 !h-12 hover:-translate-x-1 transition-transform">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </AppButton>
          </template>
        </PageHeader>

        <div v-if="!currentTopic" class="text-center text-slate-500 dark:text-slate-400 text-[1.2rem] p-10">
          Topic not found
        </div>
        
        <div v-else class="flex flex-col gap-8 max-w-[600px] w-full mx-auto">
          <div class="flex flex-col items-center justify-center text-center gap-5 bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05),0_10px_20px_-2px_rgba(0,0,0,0.02)] border border-slate-100 dark:border-slate-800 mb-2 relative">
            <button class="absolute top-4 right-4 bg-slate-50 dark:bg-slate-700/50 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-full w-10 h-10 flex items-center justify-center transition-colors cursor-pointer border-none" @click="handleDeleteTopic" title="Delete Topic">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>

            <div class="flex flex-col items-center gap-3 mt-2">
              <div class="text-[4rem] leading-none drop-shadow-sm">{{ currentTopic.icon || '📚' }}</div>
              <div>
                <h2 class="text-[1.8rem] font-bold text-slate-900 dark:text-white m-0 tracking-tight">{{ currentTopic.title }}</h2>
                <div class="text-[0.9rem] font-semibold text-blue-500 mt-1">{{ currentTopic.cards.length }} Flashcards</div>
              </div>
            </div>

            <div class="w-full flex flex-col gap-4 mt-4">
              <div class="flex flex-wrap justify-center gap-2" v-if="topicTags.length > 0">
                <span class="bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20 text-[0.8rem] font-bold py-1 px-3 rounded-full flex items-center gap-1" v-for="tag in topicTags" :key="tag">
                  #{{ tag }}
                  <button class="bg-transparent border-none text-blue-400 hover:text-rose-500 ml-1 text-[1rem] leading-none cursor-pointer p-0 flex items-center justify-center" @click="removeTopicTag(tag)">×</button>
                </span>
              </div>
              <div class="flex justify-center gap-2 w-full max-w-[300px] mx-auto mt-1">
                <input type="text" v-model="newTopicTag" placeholder="Add a tag..." @keyup.enter="addTopicTag" class="flex-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 py-2.5 px-4 rounded-xl text-[0.9rem] font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all" />
                <AppButton variant="secondary" @click="addTopicTag" class="!rounded-xl">Add</AppButton>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-4 mb-5">
            <div class="flex flex-col gap-3 mb-2">
              <div class="flex items-center justify-between px-1">
                <h3 class="text-[1.3rem] font-extrabold text-slate-900 dark:text-slate-50 m-0">Cards</h3>
              </div>
              
              <div class="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-full py-3 px-5 transition-all shadow-sm focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.15)]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="w-5 h-5 text-slate-400 mr-3 shrink-0"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                <input type="text" v-model="searchQuery" placeholder="Search flashcards..." class="flex-1 border-none bg-transparent text-[0.95rem] font-medium text-slate-800 dark:text-slate-100 outline-none placeholder-slate-400" />
              </div>
            </div>
            
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4" v-if="filteredCards.length > 0">
              <div class="relative bg-white dark:bg-slate-800 p-0 rounded-2xl flex flex-col overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] border border-slate-100 dark:border-slate-700/50 hover:shadow-[0_10px_30px_-10px_rgba(59,130,246,0.15)] dark:hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] transition-all duration-300 h-[150px] md:h-[160px] group" v-for="card in filteredCards" :key="card.id">
                
                <div class="flex-1 p-3 flex flex-col gap-2 overflow-hidden custom-scrollbar">
                  <div class="text-[0.85rem] font-extrabold text-slate-800 dark:text-slate-100 line-clamp-2 leading-tight">
                    <span class="text-blue-500 mr-0.5 opacity-80">Q:</span> {{ getCardText(card) }}
                  </div>
                  <div class="w-6 h-[2px] bg-slate-200 dark:bg-slate-700 rounded-full my-0.5 shrink-0"></div>
                  <div class="text-[0.8rem] font-medium text-slate-500 dark:text-slate-400 line-clamp-2 leading-tight">
                    <span class="text-purple-500 mr-0.5 opacity-80">A:</span> {{ getCardAnswer(card) }}
                  </div>
                </div>

                <div class="bg-slate-50/80 dark:bg-slate-900/50 p-2 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between shrink-0">
                  <div class="flex flex-wrap gap-1 w-1/2 overflow-hidden pr-1" v-if="card.tags && card.tags.length > 0">
                     <span class="text-[0.6rem] font-bold text-slate-400 bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 px-1.5 py-0.5 rounded-md truncate max-w-full">#{{ card.tags[0] }}</span>
                  </div>
                  <div v-else class="w-1/2"></div>
                  
                  <div class="flex items-center gap-1 shrink-0">
                    <button class="bg-blue-500/10 text-blue-600 hover:bg-blue-500 hover:text-white rounded-lg p-1.5 flex items-center justify-center transition-colors border-none cursor-pointer" @click="editCard(card.id)" title="Edit Card">
                      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white rounded-lg p-1.5 flex items-center justify-center transition-colors border-none cursor-pointer" @click="handleDeleteCard(card.id)" title="Delete Card">
                      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                    </button>
                  </div>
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
      
      <!-- Fixed Floating Add Button (outside scroll flow) -->
      <ion-fab slot="fixed" vertical="bottom" horizontal="end" class="mb-2 mr-2 md:mb-6 md:mr-6 z-[100]">
        <AppButton fab class="!rounded-full !w-[60px] !h-[60px] !p-0 flex items-center justify-center shadow-[0_4px_20px_rgba(59,130,246,0.5)] cursor-pointer" @click="goToAddCard" title="Add New Card">
          <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </AppButton>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { computed, ref } from 'vue';
import { IonContent, IonPage, IonFab } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';

const route = useRoute();
const settingsStore = useSettingsStore();
const { isDarkMode, frontLanguage } = storeToRefs(settingsStore);

const router = useRouter();
const dbStore = useDatabaseStore();
const { topics } = storeToRefs(dbStore);
const { deleteTopic, deleteCard, updateTopic } = dbStore;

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

const getCardAnswer = (card: any) => {
  if (card.type === 'standard') {
    return card.back;
  } else {
    if (!card.words) return '';
    const keys = Object.keys(card.words);
    const backKey = keys.find(k => k !== frontLanguage.value) || keys[0];
    return card.words[backKey] || '';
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


