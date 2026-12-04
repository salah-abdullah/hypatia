import { ref } from 'vue';
import { useLocalStorage } from '@vueuse/core';

import { defineStore } from 'pinia';

export const useSettingsStore = defineStore('settings', () => {

const appLanguage = useLocalStorage('appLanguage', 'en');

const themeMode = useLocalStorage('themeMode', 'auto');
const isDarkMode = ref(false);
const userName = useLocalStorage('userName', 'Hypatia User');

// Cloud (Gemini) and Chrome built-in AI were removed; only on-device WebLLM remains.
// Drop their leftover keys so a stored API key does not linger on the device.
localStorage.removeItem('aiMode');
localStorage.removeItem('geminiApiKey');
// Language cards were removed, so their front/back language preferences are obsolete too.
localStorage.removeItem('frontLanguage');
localStorage.removeItem('backLanguages');

// Read before useLocalStorage writes its default: a stored id means the model was chosen earlier.
const hadStoredModelId = localStorage.getItem('localModelId') !== null;
const localModelId = useLocalStorage('localModelId', 'gemma-2b-it-q4f32_1-MLC');
// False until the user picks a model themselves; until then the app may swap in a better build
// for this device (see setRecommendedModel). Existing users with a stored model count as chosen.
const isModelChosenByUser = useLocalStorage('modelChosenByUser', hadStoredModelId);
const downloadedModels = useLocalStorage<string[]>('downloadedModels', []);
const globalCardFilter = useLocalStorage('globalCardFilter', 'all');
const globalCardSort = useLocalStorage('globalCardSort', 'default');
const studyMode = useLocalStorage<'standard' | 'srs'>('studyMode', 'standard');
// 0 = let the model decide (no cap). Any positive value caps tokens per response for faster output.
const aiMaxTokens = useLocalStorage('aiMaxTokens', 0);
const quickReviewTopics = useLocalStorage<string[]>('quickReviewTopics', []);
const quickPracticeHoverReveal = useLocalStorage('quickPracticeHoverReveal', true);
// Use the user's flashcards as context in AI chat (needs an extra embedding model, so off by default).
const ragEnabled = useLocalStorage('ragEnabled', false);

// Migrate the legacy single-column layout. This must run before the layout refs are
// created: useLocalStorage writes its default into storage on setup, which would make
// the "no new layout yet" check below always false.
const migrateLegacyDashboardLayout = () => {
  if (localStorage.getItem('dashboardLayoutLeft') || !localStorage.getItem('dashboardLayout')) return;
  try {
    const parsed = JSON.parse(localStorage.getItem('dashboardLayout') || '[]');
    if (!Array.isArray(parsed)) return;
    const widgets = parsed
      .filter(w => w !== 'hero-stats')
      .map(w => (typeof w === 'string' ? { id: w } : w));
    const half = Math.ceil(widgets.length / 2);
    localStorage.setItem('dashboardLayoutLeft', JSON.stringify(widgets.slice(0, half)));
    localStorage.setItem('dashboardLayoutRight', JSON.stringify(widgets.slice(half)));
    localStorage.removeItem('dashboardLayout');
  } catch (e) {
    console.warn('Failed to migrate legacy dashboard layout', e);
  }
};
migrateLegacyDashboardLayout();

const dashboardLayoutLeft = useLocalStorage<{id: string}[]>('dashboardLayoutLeft', [{id:'quick-practice'}, {id:'insights'}, {id:'pipeline'}]);
const dashboardLayoutRight = useLocalStorage<{id: string}[]>('dashboardLayoutRight', [{id:'topic-mastery'}]);

const setAiMaxTokens = (val: number) => { aiMaxTokens.value = val; };
const setRagEnabled = (val: boolean) => { ragEnabled.value = val; };
const setQuickPracticeHoverReveal = (val: boolean) => quickPracticeHoverReveal.value = val;
const setStudyMode = (mode: 'standard' | 'srs') => studyMode.value = mode;
/** Selects a model the user picked explicitly; it will no longer be replaced automatically. */
const setLocalModelId = (modelId: string) => {
  localModelId.value = modelId;
  isModelChosenByUser.value = true;
};
/** Switches to a recommended model without marking it as the user's own choice. */
const setRecommendedModel = (modelId: string) => { localModelId.value = modelId; };
const markModelAsDownloaded = (modelId: string) => { if (!downloadedModels.value.includes(modelId)) downloadedModels.value.push(modelId); };
const removeDownloadedModel = (modelId: string) => { downloadedModels.value = downloadedModels.value.filter(id => id !== modelId); };
const setGlobalCardFilter = (filter: string) => globalCardFilter.value = filter;
const setGlobalCardSort = (sort: string) => globalCardSort.value = sort;

// Function to update the actual dark mode state based on settings and system
const updateTheme = () => {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (themeMode.value === 'dark' || themeMode.value === 'oled' || themeMode.value === 'ocean') {
    isDarkMode.value = true;
  } else if (themeMode.value === 'light' || themeMode.value === 'sepia') {
    isDarkMode.value = false;
  } else {
    isDarkMode.value = prefersDark; // Auto
  }

  // Remove custom themes
  document.documentElement.classList.remove('oled', 'ocean', 'sepia');
  document.body.classList.remove('oled', 'ocean', 'sepia');

  if (isDarkMode.value) {
    document.documentElement.classList.add('dark', 'ion-palette-dark');
    document.body.classList.add('dark', 'ion-palette-dark');
  } else {
    document.documentElement.classList.remove('dark', 'ion-palette-dark');
    document.body.classList.remove('dark', 'ion-palette-dark');
  }

  // Apply custom theme
  if (['oled', 'ocean', 'sepia'].includes(themeMode.value)) {
    document.documentElement.classList.add(themeMode.value);
    document.body.classList.add(themeMode.value);
  }
};

// Watch for system theme changes if set to auto
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (themeMode.value === 'auto') {
      updateTheme();
    }
  });
}

// Initial theme setup
updateTheme();

const setThemeMode = (mode: string) => {
  themeMode.value = mode;
  updateTheme();
};

const setAppLanguage = (lang: string) => {
  appLanguage.value = lang;
};


  return {
    appLanguage,
    themeMode,
    isDarkMode,
    userName,
    localModelId,
    isModelChosenByUser,
    downloadedModels,
    globalCardFilter,
    globalCardSort,
    studyMode,
    aiMaxTokens,
    quickReviewTopics,
    dashboardLayoutLeft,
    dashboardLayoutRight,
    quickPracticeHoverReveal,
    ragEnabled,
    setQuickPracticeHoverReveal,
    setAiMaxTokens,
    setStudyMode,
    setLocalModelId,
    setRagEnabled,
    setRecommendedModel,
    markModelAsDownloaded,
    removeDownloadedModel,
    setGlobalCardFilter,
    setGlobalCardSort,
    setThemeMode,
    setAppLanguage
  };
});
