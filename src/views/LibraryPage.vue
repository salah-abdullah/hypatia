<template>
  <ion-page class="library-page" :class="{ dark: isDarkMode }">  
    <ion-content>
      <div class="px-4 pt-6 pb-24 md:px-10 max-w-4xl mx-auto w-full">
        <div class="mb-8">
          <div class="flex items-center justify-between mb-4">
            <h1 class="text-[2.5rem] font-extrabold text-slate-900 dark:text-white m-0 tracking-tight">{{ $t('library.title') }}</h1>          
          </div>
          <div class="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-4 mb-2.5 shadow-[0_4px_6px_rgba(0,0,0,0.02)] transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-5 h-5 text-slate-500 dark:text-slate-400 mr-3"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="text" v-model="searchQuery" :placeholder="$t('library.search_placeholder')" class="flex-1 border-none bg-transparent text-base text-slate-900 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 font-inherit" />
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="!isDbReady" class="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
          <div class="w-10 h-10 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <p>{{ $t('library.loading') }}</p>
        </div>

        <!-- Topics List -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" v-else>
          <div v-if="filteredTopics.length === 0" class="col-span-full text-center py-10 px-5 text-slate-500 dark:text-slate-400 text-base bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <p>{{ $t('library.no_topics') }} "{{ searchQuery }}"</p>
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
                {{ $t('library.learned') }}: {{ countLearned(topic) }} / {{ topic.cards.length }}
              </div>
            </div>
            <div class="flex items-center gap-3">
              <AppButton variant="subtle" icon @click.stop="goToEditTopic(topic.id)" :title="$t('library.edit_topic')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </AppButton>
              <div class="text-slate-300 dark:text-slate-600 flex items-center w-6 h-6">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
              </div>
            </div>
          </div>
        </div>

        <Teleport to="body">
          <AppButton
            v-if="isLibraryPage"
            id="new-topic-fab"
            fab
            class="new-topic-fab"
            :title="$t('library.create_new_topic')"
            :aria-label="$t('library.create_new_topic')"
            @click="openNewTopicModal"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </AppButton>
        </Teleport>

      </div>
    </ion-content>


  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { topics, isDbReady, loadDatabase, addTopic } from '@/store/database';
import { isDarkMode } from '@/store/settings';
import { openModal } from '@/store/modal';
import { useI18n } from 'vue-i18n';

const { t: $t } = useI18n();
const route = useRoute();
const router = useRouter();

// Ionic keeps previous pages mounted, so gate the button on the active route
const isLibraryPage = computed(() => route.path.replace(/\/$/, '') === '/tabs/library');

const searchQuery = ref('');
const openNewTopicModal = async () => {
  const result = await openModal({
    title: $t('library.new_topic_modal'),
    confirmText: $t('library.create_topic'),
    fields: [
      { key: 'title', label: $t('library.topic_title'), placeholder: $t('library.topic_title_ph'), required: true },
      { key: 'icon', label: $t('library.icon'), placeholder: $t('library.icon_ph') },
      { key: 'tags', label: $t('library.tags'), type: 'list', placeholder: $t('library.tags_ph') }
    ]
  });

  if (result) {
    const icon = (result.icon as string).trim() || '📚';
    await addTopic((result.title as string).trim(), icon, result.tags || []);
  }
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
    return $t('library.type_language');
  }
  return $t('library.type_standard');
};

const openTopic = (id: string) => {
  router.push(`/topic/${id}`);
};

const goToEditTopic = (id: string) => {
  router.push(`/edit-topic/${id}`);
};
</script>

<style scoped>
.new-topic-fab {
  position: fixed;
  right: 20px;
  bottom: calc(76px + env(safe-area-inset-bottom));
  z-index: 300;
}
@media (min-width: 768px) {
  .new-topic-fab { bottom: 24px; }
}
</style>


