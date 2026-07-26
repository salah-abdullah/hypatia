import { ref, computed } from 'vue';
import { topics } from './database';

export const currentStreak = ref(Number(localStorage.getItem('streak')) || 0);
export const lastActiveDate = ref(localStorage.getItem('lastActiveDate') || '');

// Check if streak was broken before user does any activity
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

export const updateStreak = () => {
  const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
  
  if (lastActiveDate.value === today) {
    // Already learned something today
    return;
  }
  
  if (lastActiveDate.value) {
    const lastDate = new Date(lastActiveDate.value);
    const currentDate = new Date(today);
    
    // Calculate difference in days safely using UTC dates to avoid DST issues
    const utcLast = Date.UTC(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
    const utcCurrent = Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
    const diffDays = Math.floor((utcCurrent - utcLast) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      // Streak continues
      currentStreak.value += 1;
    } else if (diffDays > 1) {
      // Streak broken
      currentStreak.value = 1;
    }
  } else {
    // First time
    currentStreak.value = 1;
  }
  
  lastActiveDate.value = today;
  localStorage.setItem('streak', currentStreak.value.toString());
  localStorage.setItem('lastActiveDate', lastActiveDate.value);
};

export const totalMastered = computed(() => {
  let count = 0;
  for (const topic of topics.value) {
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

export const totalWordsInApp = computed(() => {
  let count = 0;
  for (const topic of topics.value) {
    if (topic.cards) {
      count += topic.cards.length;
    }
  }
  return count;
});
