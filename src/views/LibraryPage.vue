<template>
  <ion-page class="library-page">  
    <ion-content :fullscreen="true" color="light">
      <div class="relative overflow-hidden flex flex-col px-4 pt-8 pb-24 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <AmbientOrbs />
        <div class="relative z-10 max-w-5xl mx-auto w-full">
          <PageHeader :title="$t('library.title')" icon="📚" badge="Library">
            <template #actions>
              <div class="relative w-full md:w-80 group">
                <div class="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur-md opacity-20 group-focus-within:opacity-40 transition-opacity duration-300"></div>
                <div class="relative flex items-center bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 rounded-2xl py-3.5 px-5 shadow-sm transition-all duration-300 focus-within:border-blue-500/50 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="w-5 h-5 text-slate-400 dark:text-slate-500 mr-3 shrink-0"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                  <input type="text" v-model="searchQuery" :placeholder="$t('library.search_placeholder')" class="flex-1 border-none bg-transparent text-[1.05rem] font-semibold text-slate-900 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-medium" />
                </div>
              </div>
            </template>
          </PageHeader>

          <!-- Loading State -->
          <div v-if="!isDbReady" class="flex flex-col items-center justify-center py-[60px] text-slate-500 dark:text-slate-400">
            <div class="w-10 h-10 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-500 dark:border-t-indigo-400 rounded-full animate-spin mb-4"></div>
            <p>{{ $t('library.loading') }}</p>
          </div>

          <!-- Topics List -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6" v-else>
            <div v-if="filteredTopics.length === 0" class="col-span-full flex flex-col items-center justify-center py-20 px-5 text-center bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-[20px] border border-dashed border-slate-300 dark:border-slate-700">
              <div class="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-500 mb-4">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-8 h-8"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              </div>
              <p class="text-[1.1rem] font-semibold text-slate-600 dark:text-slate-400 m-0">{{ $t('library.no_topics') }} <span class="text-slate-900 dark:text-white">"{{ searchQuery }}"</span></p>
            </div>
            
            <div 
              v-for="topic in filteredTopics" 
              :key="topic.id" 
              class="group bg-white dark:bg-slate-800 rounded-[20px] p-5 flex flex-col cursor-pointer transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] border border-slate-100 dark:border-slate-700/50 hover:shadow-[0_10px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_10px_40px_rgba(0,0,0,0.4)] hover:-translate-y-1 hover:border-blue-500/30 dark:hover:border-blue-500/30 active:scale-[0.98] relative overflow-hidden"
              @click="openTopic(topic.id)"
            >
              <!-- Decorative gradient orb -->
              <div class="absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-violet-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
              
              <div class="flex items-start gap-3.5 mb-3.5 relative z-10">
                <div class="text-[1.7rem] w-[50px] h-[50px] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700/50 dark:to-slate-800 rounded-[14px] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-300">{{ topic.icon || '📚' }}</div>
                
                <div class="flex-1 min-w-0 pt-0.5">
                  <div class="flex items-center gap-2 mb-1">
                    <h2 class="m-0 text-[0.95rem] font-bold text-slate-900 dark:text-white whitespace-nowrap overflow-hidden text-ellipsis leading-tight">{{ topic.title }}</h2>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap gap-1.5 mb-4 relative z-10 min-h-[24px]">
                <template v-if="topic.tags && topic.tags.length > 0">
                  <span class="text-[0.7rem] font-semibold px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-600/50 transition-colors group-hover:bg-slate-100 dark:group-hover:bg-slate-700" v-for="tag in topic.tags" :key="tag">#{{ tag }}</span>
                </template>
              </div>

              <div class="flex items-center justify-between mt-auto pt-3.5 border-t border-slate-100 dark:border-slate-700/50 relative z-10">
                <div class="flex items-center gap-3">
                  <!-- Progress bar -->
                  <div class="w-9 h-9 relative flex items-center justify-center shrink-0">
                    <svg class="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path class="text-slate-100 dark:text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="4.5" stroke-dasharray="100, 100" />
                      <path class="text-emerald-500 transition-all duration-1000 ease-out" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="4.5" :stroke-dasharray="`${topic.cards.length ? Math.round((countLearned(topic) / topic.cards.length) * 100) : 0}, 100`" stroke-linecap="round" />
                    </svg>
                    <div class="absolute inset-0 flex items-center justify-center text-[0.6rem] font-bold text-slate-700 dark:text-slate-200">
                      {{ topic.cards.length ? Math.round((countLearned(topic) / topic.cards.length) * 100) : 0 }}%
                    </div>
                  </div>
                  <div class="text-[0.85rem] text-slate-500 dark:text-slate-400 font-medium">
                    <span class="text-slate-900 dark:text-white font-bold">{{ countLearned(topic) }}</span> / {{ topic.cards.length }}
                  </div>
                </div>
                
                <div class="flex items-center gap-0.5 transition-opacity duration-300">
                  <AppButton variant="subtle" size="sm" icon @click.stop="goToEditTopic(topic.id)" :title="$t('library.edit_topic')" class="hover:bg-slate-200 dark:hover:bg-slate-600 scale-90">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </AppButton>
                  <div class="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center ml-0.5 group-hover:translate-x-1 transition-transform">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Teleport to="body">
          <AppButton
            v-if="isLibraryPage"
            id="new-topic-fab"
            fab
            class="new-topic-fab shadow-xl hover:scale-105 transition-transform"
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
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import PageHeader from '@/components/PageHeader.vue';
import { IonPage, IonContent } from '@ionic/vue';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDatabaseStore } from '@/store/database';
import { storeToRefs } from 'pinia';
import { useSettingsStore } from '@/store/settings';
import { useModalStore } from '@/store/modal';
import { useI18n } from 'vue-i18n';

const { t: $t } = useI18n();
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);

const route = useRoute();
const router = useRouter();
const modalStore = useModalStore();
const dbStore = useDatabaseStore();
const { topics, isDbReady } = storeToRefs(dbStore);
const { loadDatabase, addTopic } = dbStore;
const { openModal } = modalStore;

// Ionic keeps previous pages mounted, so gate the button on the active route
const isLibraryPage = computed(() => route.path.replace(/\/$/, '') === '/tabs/library');

/** Current text of the search box; matched against topic titles and tags. */
const searchQuery = ref('');

/**
 * Opens the "new topic" modal and, if confirmed, creates the topic.
 * The icon falls back to 📚 when left empty; the title is trimmed.
 */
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

/**
 * Topics matching the search query (case-insensitive) by title or tag.
 * An empty query returns all topics.
 */
const filteredTopics = computed(() => {
  if (!searchQuery.value.trim()) return topics.value;
  const q = searchQuery.value.toLowerCase().trim();
  return topics.value.filter(t => {
    const titleMatch = t.title.toLowerCase().includes(q);
    const tagsMatch = t.tags && t.tags.some((tag: string) => tag.toLowerCase().includes(q));
    return titleMatch || tagsMatch;
  });
});

// Load topics from IndexedDB only if the store has not done so yet.
onMounted(() => {
  if (!isDbReady.value) {
    loadDatabase();
  }
});

/** Number of cards in a topic that were learned at least once (learnedCount > 0). */
const countLearned = (topic: any) => {
  if (!topic.cards) return 0;
  return topic.cards.filter((c: any) => (c.learnedCount || 0) > 0).length;
};

/** Navigates to the topic detail page. */
const openTopic = (id: string) => {
  router.push(`/topic/${id}`);
};

/** Navigates to the topic edit page. */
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


