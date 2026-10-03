<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="flex flex-col px-4 pt-8 pb-24 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-slate-900' : 'bg-slate-50'">
        
        <!-- Header -->
        <div class="flex items-center justify-end mb-10 max-w-4xl mx-auto w-full gap-3">
          <button v-if="isEditMode" @click="showWidgetModal = true" class="flex items-center justify-center py-2 px-3.5 gap-1.5 rounded-full cursor-pointer transition-all duration-200 bg-blue-50/80 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20 border-none font-bold text-[0.85rem]">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            Add Widget
          </button>
          
          <button class="flex items-center justify-center p-2 rounded-full cursor-pointer transition-all duration-200 bg-transparent border-none text-slate-500 hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-slate-100" @click="isEditMode = !isEditMode">
            <svg v-if="!isEditMode" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            <span v-else class="text-[0.9rem] font-bold text-blue-500">Done</span>
          </button>
        </div>

        <ion-reorder-group :disabled="!isEditMode" @ionItemReorder="handleReorder($event)" class="max-w-4xl mx-auto w-full">
          <template v-for="widget in dashboardLayout" :key="widget">
            <ion-item class="m-0 w-full" style="--background: transparent; --padding-start: 0; --inner-padding-end: 0;" lines="none" v-if="isDbReady">
              
              <!-- Direct Child Drag Handle (Required by Ionic) -->
              <ion-reorder v-if="isEditMode" class="absolute top-2.5 right-2.5 z-10 w-8 h-8 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-500 shadow-[0_4px_12px_rgba(0,0,0,0.1)] cursor-grab active:cursor-grabbing border border-slate-200 dark:border-slate-700">
                <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>
              </ion-reorder>

              <!-- Quick Practice Widget -->
              <div class="relative w-full" v-if="widget === 'quick-practice'">
                <QuickPracticeWidget />
              </div>

              <!-- Hero Stats Row -->
              <div class="relative w-full" v-if="widget === 'hero-stats'">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div class="bg-white dark:bg-slate-800 rounded-[20px] p-4 flex items-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] grow">
                    <div class="relative w-16 h-16">
                      <svg viewBox="0 0 100 100" class="w-full h-full -rotate-90">
                        <circle class="fill-none stroke-[8] stroke-slate-50 dark:stroke-slate-900" cx="50" cy="50" r="40"></circle>
                        <circle class="fill-none stroke-[8] stroke-blue-500 transition-[stroke-dashoffset] duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)]" stroke-linecap="round" cx="50" cy="50" r="40" :stroke-dasharray="251.2" :stroke-dashoffset="251.2 - (251.2 * progressPercentage / 100)"></circle>
                      </svg>
                      <div class="absolute inset-0 flex flex-col items-center justify-center">
                        <span class="text-[0.85rem] font-extrabold text-slate-900 dark:text-slate-50 leading-none">{{ progressPercentage }}%</span>
                      </div>
                    </div>
                    <div class="flex flex-col">
                      <span class="text-[0.8rem] font-bold text-slate-900 dark:text-slate-50">Global Progress</span>
                      <span class="text-[0.75rem] font-semibold text-slate-500 dark:text-slate-400">{{ totalMastered }} / {{ totalWordsInApp }} words</span>
                    </div>
                  </div>

                  <div class="bg-white dark:bg-slate-800 rounded-[20px] p-4 flex items-center gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] shrink-0">
                    <div class="text-[2rem]">🔥</div>
                    <div class="flex flex-col">
                      <span class="text-[1.4rem] font-extrabold text-slate-900 dark:text-slate-50 leading-[1.1]">{{ currentStreak }}</span>
                      <span class="text-[0.75rem] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.5px]">Day Streak</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Learning Pipeline Chart -->
              <div class="relative w-full" v-if="widget === 'pipeline' && learningPipelineStats.totalCards > 0">
                <div class="bg-white dark:bg-slate-800 rounded-[24px] p-6 mb-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] border border-white/10">
                  <h3 class="text-[1.1rem] font-bold text-slate-900 dark:text-slate-50 m-0 mb-5">Learning Pipeline</h3>
                  <div class="flex h-6 rounded-xl overflow-hidden mb-4 bg-slate-100 dark:bg-slate-700">
                    <div class="h-full transition-[width] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] bg-gradient-to-br from-emerald-500 to-emerald-600" :style="{ width: learningPipelineStats.masteredPct + '%' }"></div>
                    <div class="h-full transition-[width] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] bg-gradient-to-br from-blue-500 to-blue-600" :style="{ width: learningPipelineStats.learningPct + '%' }"></div>
                    <div class="h-full transition-[width] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] bg-gradient-to-br from-slate-300 to-slate-400 dark:from-slate-600 dark:to-slate-700" :style="{ width: learningPipelineStats.newPct + '%' }"></div>
                  </div>
                  <div class="flex justify-between text-[0.85rem] font-semibold text-slate-500 dark:text-slate-400">
                    <div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Mastered ({{ learningPipelineStats.masteredCards }})</div>
                    <div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Learning ({{ learningPipelineStats.learningCards }})</div>
                    <div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600"></span> New ({{ learningPipelineStats.newCards }})</div>
                  </div>
                </div>
              </div>

              <!-- Smart AI Insights -->
              <div class="relative w-full" v-if="widget === 'insights'">
                <div class="flex flex-col gap-3 mb-6">
                  <div class="flex items-center gap-4 bg-white dark:bg-slate-800 p-4 px-5 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] border-l-4 border-l-violet-500 animate-[slideUp_0.5s_ease-out_forwards]" v-for="(insight, index) in smartInsights" :key="index">
                    <div class="text-[1.5rem] bg-violet-500/10 w-10 h-10 rounded-lg flex items-center justify-center shrink-0">{{ insight.icon }}</div>
                    <div class="text-[0.95rem] leading-[1.4] text-slate-900 dark:text-slate-50 font-medium">{{ insight.text }}</div>
                  </div>
                </div>
              </div>

              <!-- Topic Mastery Bar Chart -->
              <div class="relative w-full" v-if="widget === 'topic-mastery' && topicStats.length > 0">
                <div class="bg-white dark:bg-slate-800 rounded-[20px] p-6 mb-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
                  <h3 class="text-[1.1rem] font-bold text-slate-900 dark:text-slate-50 m-0 mb-5">Topic Mastery</h3>
                  <div class="flex flex-col gap-4">
                    <div class="flex items-center gap-4" v-for="stat in topicStats" :key="stat.id">
                      <div class="text-[1.5rem] w-8 text-center">{{ stat.icon || '📚' }}</div>
                      <div class="grow flex flex-col gap-1.5">
                        <div class="flex justify-between items-center">
                          <span class="text-[0.85rem] font-semibold text-slate-900 dark:text-slate-50">{{ stat.title }}</span>
                          <span class="text-[0.8rem] font-bold text-emerald-500">{{ stat.percentage }}%</span>
                        </div>
                        <div class="w-full h-2 bg-slate-50 dark:bg-slate-900 rounded-sm overflow-hidden">
                          <div class="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-sm transition-[width] duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)]" :style="{ width: stat.percentage + '%' }"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </ion-item>
          </template>
        </ion-reorder-group>

        <!-- Loading State -->
        <div v-if="!isDbReady" class="flex flex-col items-center justify-center py-[60px] text-slate-500 dark:text-slate-400 max-w-4xl mx-auto w-full">
          <div class="w-10 h-10 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-500 dark:border-t-indigo-400 rounded-full animate-spin mb-4"></div>
          <p>Loading Dashboard...</p>
        </div>
      </div>

      <!-- Widget Selector Modal -->
      <div v-if="showWidgetModal" class="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md transition-opacity duration-300" @click.self="showWidgetModal = false">
        <div class="bg-white dark:bg-slate-800 rounded-[24px] w-full max-w-[400px] shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_40px_rgba(0,0,0,0.3)] overflow-hidden animate-[scaleIn_0.2s_ease-out]">
          <div class="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/50 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
            <h2 class="text-[1.15rem] font-extrabold text-slate-900 dark:text-slate-50 m-0 tracking-tight">Add Widgets</h2>
            <button @click="showWidgetModal = false" class="p-2 -mr-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-700 transition-colors border-none bg-transparent cursor-pointer">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="p-3 sm:p-4 flex flex-col gap-1.5 max-h-[65vh] overflow-y-auto">
            <div v-for="widget in availableWidgets" :key="widget.id" 
                 @click="toggleWidget(widget.id)"
                 class="flex items-center justify-between p-3.5 sm:p-4 rounded-[20px] cursor-pointer transition-all duration-200 border-2 active:scale-[0.98]"
                 :class="dashboardLayout.includes(widget.id) ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-500/5 dark:border-blue-500' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:border-slate-100 dark:hover:border-slate-700/50'">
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
                   :class="dashboardLayout.includes(widget.id) ? 'bg-blue-500 border-blue-500' : 'border-slate-300 dark:border-slate-600'">
                <svg v-if="dashboardLayout.includes(widget.id)" class="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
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
import { IonContent, IonPage, IonReorderGroup, IonItem, IonReorder } from '@ionic/vue';
import { isDarkMode, dashboardLayout } from '@/store/settings';
import { topics, isDbReady, loadDatabase } from '@/store/database';
import { currentStreak, totalMastered, totalWordsInApp } from '@/store/stats';
import QuickPracticeWidget from '@/components/QuickPracticeWidget.vue';

const isEditMode = ref(false);
const showWidgetModal = ref(false);

const availableWidgets = [
  { id: 'quick-practice', name: 'Quick Practice', desc: 'Flashcard practice session', icon: '⚡', bgClass: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400' },
  { id: 'hero-stats', name: 'Hero Stats', desc: 'Global progress & streaks', icon: '🔥', bgClass: 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' },
  { id: 'insights', name: 'Smart Insights', desc: 'AI-driven learning tips', icon: '💡', bgClass: 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400' },
  { id: 'topic-mastery', name: 'Topic Mastery', desc: 'Progress per topic', icon: '📚', bgClass: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' },
  { id: 'pipeline', name: 'Learning Pipeline', desc: 'Overview of cards in learning', icon: '📊', bgClass: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' }
];

const toggleWidget = (id: string) => {
  if (dashboardLayout.value.includes(id)) {
    dashboardLayout.value = dashboardLayout.value.filter((w: string) => w !== id);
  } else {
    dashboardLayout.value.push(id);
  }
};

const handleReorder = (event: CustomEvent) => {
  const itemMove = dashboardLayout.value.splice(event.detail.from, 1)[0];
  dashboardLayout.value.splice(event.detail.to, 0, itemMove);
  event.detail.complete();
};

const progressPercentage = computed(() => {
  if (totalWordsInApp.value === 0) return 0;
  return Math.round((totalMastered.value / totalWordsInApp.value) * 100);
});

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
    insights.push({ icon: '👋', text: "Welcome! Add some topics in your Library to get started." });
    return insights;
  }

  const almostMastered = topicStats.value.find(t => t.percentage > 70 && t.percentage < 100);
  if (almostMastered) {
    const remaining = almostMastered.total - almostMastered.learned;
    insights.push({ icon: '🚀', text: `You're ${almostMastered.percentage}% done with '${almostMastered.title}'. Just ${remaining} more card${remaining > 1 ? 's' : ''} to reach full mastery!` });
  }

  const newTopic = topicStats.value.find(t => t.percentage === 0 && t.total > 0);
  if (newTopic) {
    insights.push({ icon: '💡', text: `You haven't started '${newTopic.title}' yet. Dive in to expand your vocabulary!` });
  }

  const masteredTopics = topicStats.value.filter(t => t.percentage === 100 && t.total > 0);
  if (masteredTopics.length > 0) {
    insights.push({ icon: '🎉', text: `Awesome! You have completely mastered ${masteredTopics.length} topic${masteredTopics.length > 1 ? 's' : ''}!` });
  }
  
  if (insights.length === 0) {
    insights.push({ icon: '🔥', text: "Keep up the great work! Consistency is key to learning." });
  }

  return insights.slice(0, 2);
});

onMounted(() => {
  if (!isDbReady.value) {
    loadDatabase();
  }
});
</script>


