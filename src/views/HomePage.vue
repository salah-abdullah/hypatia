<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="home-container" :class="{ dark: isDarkMode }">
        
        <!-- Header -->
        <div class="header">
          <h1 class="page-title">Dashboard</h1>
        </div>


        <!-- Hero Stats Row -->
        <div class="hero-stats-row" v-if="isDbReady">
          <!-- SVG Mastery Ring (Donut Chart) -->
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

        <!-- Learning Pipeline Chart -->
        <div class="pipeline-card" v-if="isDbReady && learningPipelineStats.totalCards > 0">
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

        <!-- Smart AI Insights -->
        <div class="insights-container" v-if="isDbReady">
          <div class="insight-card" v-for="(insight, index) in smartInsights" :key="index">
            <div class="insight-icon">{{ insight.icon }}</div>
            <div class="insight-text">{{ insight.text }}</div>
          </div>
        </div>

        <!-- Topic Mastery Bar Chart -->
        <div class="topic-mastery-card" v-if="isDbReady && topicStats.length > 0">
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

        <!-- Quick Practice Widget -->
        <div class="qr-card" v-if="isDbReady">
          <div class="qr-header-row">
            <div class="qr-badge">⚡ Quick Practice</div>
            <div class="qr-actions">
              <ion-item class="qr-select-item" lines="none">
                <ion-select
                  v-model="quickReviewTopics"
                  :multiple="true"
                  placeholder="Select Topics"
                  cancel-text="Cancel"
                  ok-text="Save"
                  class="custom-qr-select"
                >
                  <ion-select-option v-for="topic in topics" :key="topic.id" :value="topic.id">
                    {{ topic.icon }} {{ topic.title }}
                  </ion-select-option>
                </ion-select>
              </ion-item>
              
              <button class="qr-refresh-btn" @click="pickRandomCard" title="Next Card">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 2v6h-6"></path>
                  <path d="M3 12a9 9 0 1 0 2.1-5.7L2 9"></path>
                </svg>
              </button>
            </div>
          </div>
          
          <div v-if="!quickReviewCard" class="qr-empty-state">
            <p>No cards available.</p>
          </div>
          <div v-else class="qr-content" @click="openTopic(quickReviewTopicId)">
            <h2 class="qr-word">{{ getCardFront(quickReviewCard) }}</h2>
            <p class="qr-def">{{ getCardBack(quickReviewCard) }}</p>
          </div>
        </div>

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
import { IonContent, IonPage, IonHeader, IonToolbar, IonTitle, IonItem, IonSelect, IonSelectOption } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { isDarkMode, quickReviewTopics, frontLanguage, backLanguages } from '@/store/settings';
import { topics, isDbReady, loadDatabase } from '@/store/database';
import { currentStreak, totalMastered, totalWordsInApp } from '@/store/stats';

const router = useRouter();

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
  } else {
    pickRandomCard();
  }
});

watch(isDbReady, (ready) => {
  if (ready) pickRandomCard();
});

const quickReviewCard = ref<any>(null);
const quickReviewTopicId = ref<string>('');

const pickRandomCard = () => {
  if (!topics.value.length) {
    quickReviewCard.value = null;
    return;
  }
  
  const eligibleCards: { card: any; topicId: string }[] = [];
  const targetTopics = quickReviewTopics.value.length > 0 
    ? quickReviewTopics.value.map(id => topics.value.find(t => t.id === id)).filter(t => t)
    : topics.value;
  
  for (const topic of targetTopics as any[]) {
    if (topic && topic.cards && topic.cards.length > 0) {
      for (const card of topic.cards) {
        eligibleCards.push({ card, topicId: topic.id });
      }
    }
  }
  
  if (eligibleCards.length === 0) {
    quickReviewCard.value = null;
    return;
  }
  
  const randomIndex = Math.floor(Math.random() * eligibleCards.length);
  quickReviewCard.value = eligibleCards[randomIndex].card;
  quickReviewTopicId.value = eligibleCards[randomIndex].topicId;
  
  // Sync the Android Native Widget immediately with the exact same card
  import('@/store/database').then(({ updateNativeWidget }) => {
    updateNativeWidget(quickReviewCard.value);
  });
};

watch(quickReviewTopics, () => {
  pickRandomCard();
});

const getCardFront = (card: any) => {
  if (!card) return '';
  if (card.front) return card.front; // Standard
  if (card.words && card.words[frontLanguage.value]) return card.words[frontLanguage.value]; // Language
  // Fallback if missing specific language
  if (card.words) return Object.values(card.words)[0]; 
  return '';
};

const getCardBack = (card: any) => {
  if (!card) return '';
  if (card.back) return Array.isArray(card.back) ? card.back[0] : card.back; // Standard
  if (card.words && backLanguages.value.length > 0 && card.words[backLanguages.value[0]]) {
    return card.words[backLanguages.value[0]]; // Language
  }
  // Fallback if missing specific back language
  if (card.words) {
     const vals = Object.values(card.words);
     return vals.length > 1 ? vals[1] : vals[0];
  }
  return '';
};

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

/* Quick Practice Widget */
.qr-card {
  background: linear-gradient(135deg, var(--surface-color) 0%, rgba(59, 130, 246, 0.05) 100%);
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 32px;
  box-shadow: var(--card-shadow);
  position: relative;
  overflow: hidden;
}

.qr-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.qr-badge {
  font-size: 0.8rem;
  font-weight: 700;
  color: #3b82f6;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: rgba(59, 130, 246, 0.1);
  padding: 6px 12px;
  border-radius: 12px;
}

.qr-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qr-select-item {
  --background: transparent;
  --padding-start: 0;
  --inner-padding-end: 0;
  margin: 0;
  width: auto;
  max-width: 120px;
}

.custom-qr-select {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--bg-color);
  padding: 6px 12px;
  border-radius: 12px;
  max-width: 120px;
  border: 1px solid var(--border-color, #e2e8f0);
}
.home-container.dark .custom-qr-select {
  border-color: #334155;
}

.qr-refresh-btn {
  background: var(--bg-color);
  border: 1px solid var(--border-color, #e2e8f0);
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}
.home-container.dark .qr-refresh-btn {
  border-color: #334155;
}

.qr-refresh-btn:hover {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.qr-refresh-btn svg {
  width: 16px;
  height: 16px;
}

.qr-empty-state {
  padding: 20px 0;
  text-align: center;
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
}

.qr-content {
  text-align: center;
  padding: 10px 0;
  cursor: pointer;
}

.qr-word {
  font-size: 2rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.qr-def {
  font-size: 1rem;
  color: var(--text-secondary);
  margin: 0;
  font-weight: 500;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40px;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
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
