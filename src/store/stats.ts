import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useDatabaseStore } from './database';

export const useStatsStore = defineStore('stats', () => {
  const currentStreak = ref(Number(localStorage.getItem('streak')) || 0);
  const lastActiveDate = ref(localStorage.getItem('lastActiveDate') || '');

  const checkStreakOnLoad = () => {
    const storedDate = lastActiveDate.value;
    if (storedDate) {
      const today = new Date().toISOString().split('T')[0];
      const lastDate = new Date(storedDate);
      const currentDate = new Date(today);
      
      const utcLast = Date.UTC(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
      const utcCurrent = Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      const diffDays = Math.floor((utcCurrent - utcLast) / (1000 * 60 * 60 * 24));
      
      if (diffDays > 1 && currentStreak.value > 0) {
        // Streak broken by passing of time, reset to 0
        currentStreak.value = 0;
        localStorage.setItem('streak', '0');
      }
    }
  };

  checkStreakOnLoad();

  const updateStreak = () => {
    const today = new Date().toISOString().split('T')[0];
    
    if (lastActiveDate.value === today) {
      return;
    }
    
    if (lastActiveDate.value) {
      const lastDate = new Date(lastActiveDate.value);
      const currentDate = new Date(today);
      
      const utcLast = Date.UTC(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
      const utcCurrent = Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      const diffDays = Math.floor((utcCurrent - utcLast) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        currentStreak.value += 1;
      } else if (diffDays > 1) {
        currentStreak.value = 1;
      }
    } else {
      currentStreak.value = 1;
    }
    
    lastActiveDate.value = today;
    localStorage.setItem('streak', currentStreak.value.toString());
    localStorage.setItem('lastActiveDate', lastActiveDate.value);
  };

  const totalMastered = computed(() => {
    let count = 0;
    for (const topic of useDatabaseStore().topics) {
      if (topic.cards) {
        for (const card of topic.cards) {
          if ((card.learnedCount || 0) > 0) {
            count++;
          }
        }
      }
    }
    return count;
  });

  const totalWordsInApp = computed(() => {
    let count = 0;
    for (const topic of useDatabaseStore().topics) {
      if (topic.cards) {
        count += topic.cards.length;
      }
    }
    return count;
  });

  return {
    currentStreak,
    lastActiveDate,
    updateStreak,
    totalMastered,
    totalWordsInApp
  };
});
