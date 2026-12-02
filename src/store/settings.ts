import { ref } from 'vue';
import { useLocalStorage } from '@vueuse/core';

import { defineStore } from 'pinia';

export const useSettingsStore = defineStore('settings', () => {

  const availableLanguages = [
  { code: 'af', name: 'Afrikaans' },
  { code: 'sq', name: 'Albanian' },
  { code: 'am', name: 'Amharic' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hy', name: 'Armenian' },
  { code: 'az', name: 'Azerbaijani' },
  { code: 'eu', name: 'Basque' },
  { code: 'be', name: 'Belarusian' },
  { code: 'bn', name: 'Bengali' },
  { code: 'bs', name: 'Bosnian' },
  { code: 'bg', name: 'Bulgarian' },
  { code: 'ca', name: 'Catalan' },
  { code: 'ceb', name: 'Cebuano' },
  { code: 'ny', name: 'Chichewa' },
  { code: 'zh', name: 'Chinese' },
  { code: 'co', name: 'Corsican' },
  { code: 'hr', name: 'Croatian' },
  { code: 'cs', name: 'Czech' },
  { code: 'da', name: 'Danish' },
  { code: 'nl', name: 'Dutch' },
  { code: 'en', name: 'English' },
  { code: 'eo', name: 'Esperanto' },
  { code: 'et', name: 'Estonian' },
  { code: 'tl', name: 'Filipino' },
  { code: 'fi', name: 'Finnish' },
  { code: 'fr', name: 'French' },
  { code: 'fy', name: 'Frisian' },
  { code: 'gl', name: 'Galician' },
  { code: 'ka', name: 'Georgian' },
  { code: 'de', name: 'German' },
  { code: 'el', name: 'Greek' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'ht', name: 'Haitian Creole' },
  { code: 'ha', name: 'Hausa' },
  { code: 'haw', name: 'Hawaiian' },
  { code: 'he', name: 'Hebrew' },
  { code: 'hi', name: 'Hindi' },
  { code: 'hmn', name: 'Hmong' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'is', name: 'Icelandic' },
  { code: 'ig', name: 'Igbo' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ga', name: 'Irish' },
  { code: 'it', name: 'Italian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'jw', name: 'Javanese' },
  { code: 'kn', name: 'Kannada' },
  { code: 'kk', name: 'Kazakh' },
  { code: 'km', name: 'Khmer' },
  { code: 'ko', name: 'Korean' },
  { code: 'ku', name: 'Kurdish' },
  { code: 'ky', name: 'Kyrgyz' },
  { code: 'lo', name: 'Lao' },
  { code: 'la', name: 'Latin' },
  { code: 'lv', name: 'Latvian' },
  { code: 'lt', name: 'Lithuanian' },
  { code: 'lb', name: 'Luxembourgish' },
  { code: 'mk', name: 'Macedonian' },
  { code: 'mg', name: 'Malagasy' },
  { code: 'ms', name: 'Malay' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'mt', name: 'Maltese' },
  { code: 'mi', name: 'Maori' },
  { code: 'mr', name: 'Marathi' },
  { code: 'mn', name: 'Mongolian' },
  { code: 'my', name: 'Myanmar (Burmese)' },
  { code: 'ne', name: 'Nepali' },
  { code: 'no', name: 'Norwegian' },
  { code: 'ps', name: 'Pashto' },
  { code: 'fa', name: 'Persian' },
  { code: 'pl', name: 'Polish' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'pa', name: 'Punjabi' },
  { code: 'ro', name: 'Romanian' },
  { code: 'ru', name: 'Russian' },
  { code: 'sm', name: 'Samoan' },
  { code: 'gd', name: 'Scots Gaelic' },
  { code: 'sr', name: 'Serbian' },
  { code: 'st', name: 'Sesotho' },
  { code: 'sn', name: 'Shona' },
  { code: 'sd', name: 'Sindhi' },
  { code: 'si', name: 'Sinhala' },
  { code: 'sk', name: 'Slovak' },
  { code: 'sl', name: 'Slovenian' },
  { code: 'so', name: 'Somali' },
  { code: 'es', name: 'Spanish' },
  { code: 'su', name: 'Sundanese' },
  { code: 'sw', name: 'Swahili' },
  { code: 'sv', name: 'Swedish' },
  { code: 'tg', name: 'Tajik' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'th', name: 'Thai' },
  { code: 'tr', name: 'Turkish' },
  { code: 'uk', name: 'Ukrainian' },
  { code: 'ur', name: 'Urdu' },
  { code: 'uz', name: 'Uzbek' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'cy', name: 'Welsh' },
  { code: 'xh', name: 'Xhosa' },
  { code: 'yi', name: 'Yiddish' },
  { code: 'yo', name: 'Yoruba' },
  { code: 'zu', name: 'Zulu' }
];

const frontLanguage = useLocalStorage('frontLanguage', 'en');
const backLanguages = useLocalStorage<string[]>('backLanguages', ['de', 'ku', 'ar', 'fa', 'fr', 'es']);

const appLanguage = useLocalStorage('appLanguage', 'en');

const themeMode = useLocalStorage('themeMode', 'auto');
const isDarkMode = ref(false);
const userName = useLocalStorage('userName', 'Hypatia User');

// Cloud (Gemini) and Chrome built-in AI were removed; only on-device WebLLM remains.
// Drop their leftover keys so a stored API key does not linger on the device.
localStorage.removeItem('aiMode');
localStorage.removeItem('geminiApiKey');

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

const setFrontLanguage = (lang: string) => {
  frontLanguage.value = lang;
};

const setAppLanguage = (lang: string) => {
  appLanguage.value = lang;
};

const setBackLanguages = (langs: string[]) => {
  backLanguages.value = langs;
};

const toggleBackLanguage = (code: string) => {
  if (backLanguages.value.includes(code)) {
    backLanguages.value = backLanguages.value.filter(l => l !== code);
  } else {
    backLanguages.value.push(code);
  }
};


  return {
    availableLanguages,
    frontLanguage,
    backLanguages,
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
    setFrontLanguage,
    setAppLanguage,
    setBackLanguages,
    toggleBackLanguage
  };
});
