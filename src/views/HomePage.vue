<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="relative overflow-hidden flex flex-col px-4 pt-8 pb-24 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <AmbientOrbs />
        
        <div class="relative z-10 max-w-5xl mx-auto w-full items-start" v-if="isDbReady">
          <PageHeader :title="$t('nav.dashboard')" icon="🏠" badge="Dashboard" :layout-ref="layoutRef">
            <template #actions>
              <AppButton v-if="layoutRef?.editMode" @click="showWidgetModal = true" variant="secondary" size="sm" class="mr-2">
                <svg viewBox="0 0 24 24" class="w-4 h-4 mr-1" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                {{ $t('home.add_widget') }}
              </AppButton>
            </template>
          </PageHeader>

          <EditableLayout
            page-id="home"
            :default-layout="{ left: ['quick-practice', 'insights', 'pipeline'], right: ['topic-mastery'] }"
            ref="layoutRef"
            :show-toolbar="false"
          >


            <template #quick-practice>
              <div class="relative w-full h-full">
                <QuickPracticeWidget class="h-full" />
              </div>
            </template>

            <template #pipeline>
              <!-- Learning Pipeline Chart -->
              <div class="relative w-full h-full flex flex-col" v-if="learningPipelineStats.totalCards > 0">
                <div class="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] border border-white/10 grow flex flex-col justify-center">
                  <h3 class="text-[1.1rem] font-bold text-slate-900 dark:text-slate-50 m-0 mb-6">{{ $t('home.learning_pipeline') }}</h3>
                  <div class="flex h-8 rounded-xl overflow-hidden mb-6 bg-slate-100 dark:bg-slate-700 shadow-inner">
                    <div class="h-full transition-[width] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] bg-gradient-to-br from-emerald-500 to-emerald-600" :style="{ width: learningPipelineStats.masteredPct + '%' }"></div>
                    <div class="h-full transition-[width] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] bg-gradient-to-br from-blue-500 to-blue-600" :style="{ width: learningPipelineStats.learningPct + '%' }"></div>
                    <div class="h-full transition-[width] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] bg-gradient-to-br from-slate-300 to-slate-400 dark:from-slate-600 dark:to-slate-700" :style="{ width: learningPipelineStats.newPct + '%' }"></div>
                  </div>
                  <div class="flex justify-between text-[0.85rem] font-semibold text-slate-500 dark:text-slate-400 px-1">
                    <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-emerald-500 shadow-sm"></span> {{ $t('home.mastered') }} ({{ learningPipelineStats.masteredCards }})</div>
                    <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-blue-500 shadow-sm"></span> {{ $t('home.learning') }} ({{ learningPipelineStats.learningCards }})</div>
                    <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-600 shadow-sm"></span> {{ $t('home.new') }} ({{ learningPipelineStats.newCards }})</div>
                  </div>
                </div>
              </div>
            </template>

            <template #insights>
              <!-- Smart AI Insights -->
              <div class="relative w-full h-full">
                <div class="flex flex-col gap-4 h-full">
                  <div class="flex items-center gap-4 bg-white dark:bg-slate-800 p-5 px-6 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] border-l-[5px] border-l-violet-500 animate-[slideUp_0.5s_ease-out_forwards] grow" v-for="(insight, index) in smartInsights" :key="index">
                    <div class="text-[1.6rem] bg-violet-500/10 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">{{ insight.icon }}</div>
                    <div class="text-[0.95rem] leading-[1.5] text-slate-900 dark:text-slate-50 font-semibold">{{ insight.text }}</div>
                  </div>
                </div>
              </div>
            </template>

            <template #topic-mastery>
              <!-- Topic Mastery Bar Chart -->
              <div class="relative w-full h-full flex flex-col" v-if="topicStats.length > 0">
                <div class="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] grow">
                  <h3 class="text-[1.1rem] font-bold text-slate-900 dark:text-slate-50 m-0 mb-6">{{ $t('home.topic_mastery') }}</h3>
                  <div class="flex flex-col gap-5">
                    <div class="flex items-center gap-5" v-for="stat in topicStats" :key="stat.id">
                      <div class="text-[1.8rem] w-10 flex items-center justify-center">{{ stat.icon || '📚' }}</div>
                      <div class="grow flex flex-col gap-2">
                        <div class="flex justify-between items-center">
                          <span class="text-[0.9rem] font-bold text-slate-900 dark:text-slate-50">{{ stat.title }}</span>
                          <span class="text-[0.85rem] font-extrabold text-emerald-500">{{ stat.percentage }}%</span>
                        </div>
                        <div class="w-full h-2.5 bg-slate-100 dark:bg-slate-900/80 rounded-full overflow-hidden shadow-inner">
                          <div class="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-[width] duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)]" :style="{ width: stat.percentage + '%' }"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </EditableLayout>
        </div>
        <!-- Loading State -->
        <div v-if="!isDbReady" class="flex flex-col items-center justify-center py-[60px] text-slate-500 dark:text-slate-400 max-w-4xl mx-auto w-full">
          <div class="w-10 h-10 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-500 dark:border-t-indigo-400 rounded-full animate-spin mb-4"></div>
          <p>{{ $t('home.loading') }}</p>
        </div>
      </div>

      <!-- Widget Selector Modal -->
      <div v-if="showWidgetModal" class="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md transition-opacity duration-300" @click.self="showWidgetModal = false">
        <div class="bg-white dark:bg-slate-800 rounded-[24px] w-full max-w-[400px] shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_40px_rgba(0,0,0,0.3)] overflow-hidden animate-[scaleIn_0.2s_ease-out]">
          <div class="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/50 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
            <h2 class="text-[1.15rem] font-extrabold text-slate-900 dark:text-slate-50 m-0 tracking-tight">{{ $t('home.add_widgets_title') }}</h2>
            <AppButton variant="subtle" icon class="-mr-2" @click="showWidgetModal = false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </AppButton>
          </div>
          <div class="p-3 sm:p-4 flex flex-col gap-1.5 max-h-[65vh] overflow-y-auto">
            <div v-for="widget in availableWidgets" :key="widget.id" 
                 @click="toggleWidget(widget.id)"
                 class="flex items-center justify-between p-3.5 sm:p-4 rounded-[20px] cursor-pointer transition-all duration-200 border-2 active:scale-[0.98]"
                 :class="isWidgetActive(widget.id) ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-500/5 dark:border-blue-500' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:border-slate-100 dark:hover:border-slate-700/50'" >
              <div class="flex items-center gap-3.5">
                <div class="w-11 h-11 rounded-2xl flex items-center justify-center text-[1.3rem] shadow-sm" :class="widget.bgClass">
                  {{ widget.icon }}
                </div>
                <div class="flex flex-col gap-0.5">
                  <span class="text-[0.95rem] font-bold text-slate-900 dark:text-slate-50">{{ widget.name }}</span>
                  <span class="text-[0.75rem] text-slate-500 font-medium line-clamp-1">{{ widget.desc }}</span>
                </div>
              </div>
              <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0"
                   :class="isWidgetActive(widget.id) ? 'bg-blue-500 border-blue-500' : 'border-slate-300 dark:border-slate-600'">
                <svg v-if="isWidgetActive(widget.id)" class="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import EditableLayout from '@/components/EditableLayout.vue';
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { useDatabaseStore } from '@/store/database';
import QuickPracticeWidget from '@/components/QuickPracticeWidget.vue';

import { useI18n } from 'vue-i18n';

const { t: $t } = useI18n();
const dbStore = useDatabaseStore();
const { topics, isDbReady } = storeToRefs(dbStore);
const { loadDatabase } = dbStore;
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);

const layoutRef = ref();
const showWidgetModal = ref(false);

const availableWidgets = [
  { id: 'quick-practice', name: 'Quick Practice', desc: 'Flashcard practice session', icon: '⚡', bgClass: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400' },
  { id: 'insights', name: 'Smart Insights', desc: 'AI-driven learning tips', icon: '💡', bgClass: 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400' },
  { id: 'topic-mastery', name: 'Topic Mastery', desc: 'Progress per topic', icon: '📚', bgClass: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' },
  { id: 'pipeline', name: 'Learning Pipeline', desc: 'Overview of cards in learning', icon: '📊', bgClass: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' }
];

const isWidgetActive = (id: string) => {
  if (!layoutRef.value) return false;
  const layout = layoutRef.value.layout;
  return layout.left.some((w: any) => w.id === id) || layout.right.some((w: any) => w.id === id);
};

const toggleWidget = (id: string) => {
  if (!layoutRef.value) return;
  const layout = layoutRef.value.layout;
  
  if (layout.left.some((w: any) => w.id === id)) {
    layout.left = layout.left.filter((w: any) => w.id !== id);
  } else if (layout.right.some((w: any) => w.id === id)) {
    layout.right = layout.right.filter((w: any) => w.id !== id);
  } else {
    if (layout.left.length <= layout.right.length) {
      layout.left.push({ id });
    } else {
      layout.right.push({ id });
    }
  }
};

const topicStats = computed(() => {
  return topics.value.map(topic => {
    const total = topic.cards ? topic.cards.length : 0;
    const learned = topic.cards ? topic.cards.filter((c: any) => (c.learnedCount || 0) > 0).length : 0;
    const percentage = total === 0 ? 0 : Math.round((learned / total) * 100);
    return {
      id: topic.id,
      title: topic.title,
      icon: topic.icon,
      total,
      learned,
      percentage
    };
  }).sort((a, b) => b.percentage - a.percentage);
});

const learningPipelineStats = computed(() => {
  let newCards = 0;
  let learningCards = 0;
  let masteredCards = 0;
  let totalCards = 0;

  topics.value.forEach(topic => {
    if (topic.cards) {
      topic.cards.forEach((card: any) => {
        totalCards++;
        const count = card.learnedCount || 0;
        if (count === 0) newCards++;
        else if (count < 3) learningCards++;
        else masteredCards++;
      });
    }
  });

  if (totalCards === 0) return { newPct: 0, learningPct: 0, masteredPct: 0, newCards, learningCards, masteredCards, totalCards };

  return {
    newPct: (newCards / totalCards) * 100,
    learningPct: (learningCards / totalCards) * 100,
    masteredPct: (masteredCards / totalCards) * 100,
    newCards,
    learningCards,
    masteredCards,
    totalCards
  };
});

const smartInsights = computed(() => {
  const insights = [];
  
  if (topicStats.value.length === 0) {
    insights.push({ icon: '👋', text: $t('home.insight_welcome') });
    return insights;
  }

  const almostMastered = topicStats.value.find(t => t.percentage > 70 && t.percentage < 100);
  if (almostMastered) {
    const remaining = almostMastered.total - almostMastered.learned;
    insights.push({ icon: '🚀', text: $t('home.insight_almost', { pct: almostMastered.percentage, title: almostMastered.title, remaining }) });
  }

  const newTopic = topicStats.value.find(t => t.percentage === 0 && t.total > 0);
  if (newTopic) {
    insights.push({ icon: '💡', text: $t('home.insight_new', { title: newTopic.title }) });
  }

  const masteredTopics = topicStats.value.filter(t => t.percentage === 100 && t.total > 0);
  if (masteredTopics.length > 0) {
    insights.push({ icon: '🎉', text: $t('home.insight_mastered', { count: masteredTopics.length }) });
  }
  
  if (insights.length === 0) {
    insights.push({ icon: '🔥', text: $t('home.insight_keep_up') });
  }

  return insights.slice(0, 2);
});

onMounted(() => {
  if (!isDbReady.value) {
    loadDatabase();
  }
});
</script>


