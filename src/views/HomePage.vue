<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="home-container" :class="{ dark: isDarkMode }">
        
        <!-- Header -->
        <div class="header">
          <div class="app-brand">
            <img src="/pwa-icon.svg" class="brand-img" alt="Hypatia Logo" />
            <h1 class="page-title">Hypatia</h1>
          </div>
          <button class="edit-layout-btn" @click="isEditMode = !isEditMode">
            <svg v-if="!isEditMode" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            <span v-else class="done-text">Done</span>
          </button>
        </div>

        <ion-reorder-group :disabled="!isEditMode" @ionItemReorder="handleReorder($event)">
          <template v-for="widget in dashboardLayout" :key="widget">
            <ion-item class="dashboard-reorder-item" lines="none" v-if="isDbReady">
              
              <!-- Direct Child Drag Handle (Required by Ionic) -->
              <ion-reorder v-if="isEditMode" class="widget-drag-handle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>
              </ion-reorder>

              <!-- Quick Practice Widget -->
              <div class="widget-wrapper" v-if="widget === 'quick-practice'">
                <QuickPracticeWidget />
              </div>

              <!-- Hero Stats Row -->
              <div class="widget-wrapper" v-if="widget === 'hero-stats'">
                <div class="hero-stats-row">
                  <div class="mastery-card">
                    <div class="mastery-ring-container">
                      <svg viewBox="0 0 100 100" class="donut-svg">
                        <circle class="donut-bg" cx="50" cy="50" r="40"></circle>
                        <circle class="donut-fill" cx="50" cy="50" r="40" :stroke-dasharray="251.2" :stroke-dashoffset="251.2 - (251.2 * progressPercentage / 100)"></circle>
                      </svg>
                      <div class="donut-content">
                        <span class="donut-percentage">{{ progressPercentage }}%</span>
                        <span class="donut-label">Mastery</span>
                      </div>
                    </div>
                    <div class="mastery-details">
                      <span class="mastery-subtitle">Global Progress</span>
                      <span class="mastery-count">{{ totalMastered }} / {{ totalWordsInApp }} words</span>
                    </div>
                  </div>

                  <div class="streak-card">
                    <div class="streak-icon">🔥</div>
                    <div class="streak-info">
                      <span class="streak-count">{{ currentStreak }}</span>
                      <span class="streak-label">Day Streak</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Learning Pipeline Chart -->
              <div class="widget-wrapper" v-if="widget === 'pipeline' && learningPipelineStats.totalCards > 0">
                <div class="pipeline-card">
                  <h3 class="chart-title">Learning Pipeline</h3>
                  <div class="pipeline-bar">
                    <div class="pipeline-segment mastered" :style="{ width: learningPipelineStats.masteredPct + '%' }"></div>
                    <div class="pipeline-segment learning" :style="{ width: learningPipelineStats.learningPct + '%' }"></div>
                    <div class="pipeline-segment new" :style="{ width: learningPipelineStats.newPct + '%' }"></div>
                  </div>
                  <div class="pipeline-legend">
                    <div class="legend-item"><span class="dot mastered"></span> Mastered ({{ learningPipelineStats.masteredCards }})</div>
                    <div class="legend-item"><span class="dot learning"></span> Learning ({{ learningPipelineStats.learningCards }})</div>
                    <div class="legend-item"><span class="dot new"></span> New ({{ learningPipelineStats.newCards }})</div>
                  </div>
                </div>
              </div>

              <!-- Smart AI Insights -->
              <div class="widget-wrapper" v-if="widget === 'insights'">
                <div class="insights-container">
                  <div class="insight-card" v-for="(insight, index) in smartInsights" :key="index">
                    <div class="insight-icon">{{ insight.icon }}</div>
                    <div class="insight-text">{{ insight.text }}</div>
                  </div>
                </div>
              </div>

              <!-- Topic Mastery Bar Chart -->
              <div class="widget-wrapper" v-if="widget === 'topic-mastery' && topicStats.length > 0">
                <div class="topic-mastery-card">
                  <h3 class="chart-title">Topic Mastery</h3>
                  <div class="bar-chart-container">
                    <div class="bar-row" v-for="stat in topicStats" :key="stat.id">
                      <div class="bar-icon">{{ stat.icon || '📚' }}</div>
                      <div class="bar-wrapper">
                        <div class="bar-header">
                          <span class="bar-title">{{ stat.title }}</span>
                          <span class="bar-value">{{ stat.percentage }}%</span>
                        </div>
                        <div class="bar-track">
                          <div class="bar-fill" :style="{ width: stat.percentage + '%' }"></div>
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
        <div v-if="!isDbReady" class="loading-state">
          <div class="spinner"></div>
          <p>Loading Dashboard...</p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, computed, ref, watch } from 'vue';
import { IonContent, IonPage, IonReorderGroup, IonItem, IonReorder } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { isDarkMode, dashboardLayout } from '@/store/settings';
import { topics, isDbReady, loadDatabase } from '@/store/database';
import { currentStreak, totalMastered, totalWordsInApp } from '@/store/stats';
import QuickPracticeWidget from '@/components/QuickPracticeWidget.vue';

const router = useRouter();

const isEditMode = ref(false);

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

const goToSettings = () => {
  router.push('/settings');
};

const openTopic = (id: string) => {
  router.push(`/topic/${id}`);
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

/* Variables */
.home-container {
  --bg-color: #f8fafc;
  --surface-color: #ffffff;
  --text-primary: #0f172a;
  --text-secondary: #64748b;
  --card-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  --hover-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  --btn-bg: #ffffff;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.home-container.dark {
  --bg-color: #0f172a;
  --surface-color: #1e293b;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --card-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  --hover-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
  --btn-bg: #1e293b;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.home-container {
  display: flex;
  flex-direction: column;
  padding: 40px 20px 100px 20px; /* added bottom padding for FAB */
  background-color: var(--bg-color);
  font-family: 'Inter', sans-serif;
  min-height: 100%;
  box-sizing: border-box;
  transition: background-color 0.3s ease;
}

/* Dashboard Charts */
.hero-stats-row {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.mastery-card {
  background: var(--surface-color);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--card-shadow);
  flex-grow: 1;
}

.mastery-ring-container {
  position: relative;
  width: 64px;
  height: 64px;
}

.donut-svg {
  transform: rotate(-90deg);
  width: 100%;
  height: 100%;
}

.donut-bg {
  fill: none;
  stroke: var(--bg-color);
  stroke-width: 8;
}

.donut-fill {
  fill: none;
  stroke: #3b82f6;
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.donut-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.donut-percentage {
  font-size: 0.85rem;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1;
}

.donut-label {
  display: none; /* Hide label in mini ring to save space */
}

.mastery-details {
  display: flex;
  flex-direction: column;
}

.mastery-subtitle {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-primary);
}

.mastery-count {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.streak-card {
  background: var(--surface-color);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: var(--card-shadow);
  flex-shrink: 0;
}

.streak-icon {
  font-size: 2rem;
}

.streak-info {
  display: flex;
  flex-direction: column;
}

.streak-count {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1.1;
}

.streak-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Horizontal Bar Chart */
.topic-mastery-card {
  background: var(--surface-color);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 32px;
  box-shadow: var(--card-shadow);
}

.chart-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 20px 0;
}

.bar-chart-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.bar-icon {
  font-size: 1.5rem;
  width: 32px;
  text-align: center;
}

.bar-wrapper {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bar-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
}

.bar-value {
  font-size: 0.8rem;
  font-weight: 700;
  color: #10b981;
}

.bar-track {
  width: 100%;
  height: 8px;
  background: var(--bg-color);
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6 0%, #10b981 100%);
  border-radius: 4px;
  transition: width 1s cubic-bezier(0.34, 1.56, 0.64, 1);
}



.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40px;
}

.app-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-img {
  width: 32px;
  height: 32px;
  border-radius: 8px; /* Optional, in case the SVG doesn't have perfectly rounded corners visually */
}

.page-title {
  font-size: 1.75rem;
  font-weight: 800;
  margin: 0;
  background: linear-gradient(135deg, #1e293b, #3b82f6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -0.5px;
}

.edit-layout-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.edit-layout-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-primary);
}

.home-container.dark .edit-layout-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.edit-layout-btn svg {
  width: 20px;
  height: 20px;
}

.done-text {
  font-size: 0.9rem;
  font-weight: 700;
  color: #3b82f6;
}

/* Drag and Drop Overrides */
.dashboard-reorder-item {
  --background: transparent;
  --padding-start: 0;
  --inner-padding-end: 0;
  margin: 0;
  width: 100%;
}

.widget-wrapper {
  position: relative;
  width: 100%;
}

.widget-drag-handle {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10;
  width: 32px;
  height: 32px;
  background: var(--surface-color);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  cursor: grab;
  border: 1px solid var(--border-color);
}
.home-container.dark .widget-drag-handle {
  border-color: #334155;
}

.widget-drag-handle:active {
  cursor: grabbing;
}

.widget-drag-handle svg {
  width: 18px;
  height: 18px;
}

.settings-btn {
  background: var(--btn-bg);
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
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.settings-btn svg {
  width: 22px;
  height: 22px;
}

.settings-btn:hover {
  transform: rotate(30deg) scale(1.05);
  color: #3b82f6;
}

/* Loading State */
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
  border: 4px solid #e2e8f0;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

.home-container.dark .spinner {
  border-color: #334155;
  border-top-color: #818cf8;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Learning Pipeline */
.pipeline-card {
  background: var(--surface-color);
  border-radius: 24px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--card-shadow);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.pipeline-bar {
  display: flex;
  height: 24px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
  background: #f1f5f9;
}

.home-container.dark .pipeline-bar {
  background: #334155;
}

.pipeline-segment {
  height: 100%;
  transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
}

.pipeline-segment.mastered {
  background: linear-gradient(135deg, #10b981, #059669);
}

.pipeline-segment.learning {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.pipeline-segment.new {
  background: linear-gradient(135deg, #cbd5e1, #94a3b8);
}

.home-container.dark .pipeline-segment.new {
  background: linear-gradient(135deg, #475569, #334155);
}

.pipeline-legend {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.dot.mastered { background: #10b981; }
.dot.learning { background: #3b82f6; }
.dot.new { background: #cbd5e1; }
.home-container.dark .dot.new { background: #475569; }


/* Smart Insights */
.insights-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.insight-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface-color);
  padding: 16px 20px;
  border-radius: 16px;
  box-shadow: var(--card-shadow);
  border-left: 4px solid #8b5cf6;
  animation: slideUp 0.5s ease-out forwards;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.insight-icon {
  font-size: 1.5rem;
  background: rgba(139, 92, 246, 0.1);
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.insight-text {
  font-size: 0.95rem;
  line-height: 1.4;
  color: var(--text-primary);
  font-weight: 500;
}

/* Topics Grid */
.topics-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.topic-card {
  display: flex;
  align-items: center;
  background: var(--surface-color);
  padding: 24px;
  border-radius: 20px;
  box-shadow: var(--card-shadow);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.topic-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--hover-shadow);
}

.topic-icon {
  font-size: 2.5rem;
  margin-right: 20px;
}

.topic-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.topic-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.topic-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.topic-type-badge {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: var(--bg-color);
  color: var(--text-secondary);
  padding: 4px 8px;
  border-radius: 12px;
  border: 1px solid var(--border-color, #e2e8f0);
}

.home-container.dark .topic-type-badge {
  border-color: #334155;
}

.topic-progress {
  font-size: 0.9rem;
  font-weight: 600;
  color: #10b981; /* Success green */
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
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  opacity: 0.6;
}

.edit-btn:hover {
  background: var(--border-color);
  color: var(--primary-color);
  opacity: 1;
}

.edit-btn svg {
  width: 20px;
  height: 20px;
}

.topic-arrow {
  color: var(--text-secondary);
}

.topic-arrow svg {
  width: 24px;
  height: 24px;
}

/* FAB */
.fab-btn {
  position: fixed;
  bottom: 32px;
  right: 32px;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.4);
  cursor: pointer;
  z-index: 100;
  transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.25s ease;
}

.fab-btn svg {
  width: 32px;
  height: 32px;
}

.fab-btn:hover {
  transform: scale(1.1) rotate(90deg);
  box-shadow: 0 15px 35px rgba(59, 130, 246, 0.5);
}

.fab-btn:active {
  transform: scale(0.95);
}
</style>
