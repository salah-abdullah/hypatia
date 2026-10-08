import { ref, watch } from 'vue';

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

const frontLanguage = ref('en');
const backLanguages = ref(['de', 'ku', 'ar', 'fa', 'fr', 'es']);

const appLanguage = ref('en');

const themeMode = ref('auto'); // 'light', 'dark', or 'auto'
const isDarkMode = ref(false);
const userName = ref('Hypatia User');

// AI Settings
const aiMode = ref<'cloud' | 'local' | 'chrome'>('cloud');
const geminiApiKey = ref('');
const localModelId = ref('gemma-2b-it-q4f32_1-MLC');
const downloadedModels = ref<string[]>([]);
const globalCardFilter = ref('all'); // 'all', 'not_learned', 'learned', 'mastered', 'hard', 'ok', 'easy'
const globalCardSort = ref('default'); // 'default', 'difficulty', 'learn_status', 'most_views', 'easiest'
const studyMode = ref<'standard' | 'srs'>('standard');
const quickReviewTopics = ref<string[]>([]);
const dashboardLayoutLeft = ref<{id: string}[]>([{id:'quick-practice'}, {id:'insights'}, {id:'pipeline'}]);
const dashboardLayoutRight = ref<{id: string}[]>([{id:'topic-mastery'}]);
const quickPracticeHoverReveal = ref(localStorage.getItem('quickPracticeHoverReveal') !== 'false');
const setQuickPracticeHoverReveal = (val: boolean) => {
  quickPracticeHoverReveal.value = val;
};

// Load persisted settings
const loadPersistedSettings = () => {
  const savedFrontLang = localStorage.getItem('frontLanguage');
  if (savedFrontLang) frontLanguage.value = savedFrontLang;

  const savedBackLangs = localStorage.getItem('backLanguages');
  if (savedBackLangs) {
    try {
      backLanguages.value = JSON.parse(savedBackLangs);
    } catch (_e) {
      // ignore parse error
    }
  }

  const savedAppLang = localStorage.getItem('appLanguage');
  if (savedAppLang) appLanguage.value = savedAppLang;

  const savedTheme = localStorage.getItem('themeMode');
  if (savedTheme) themeMode.value = savedTheme;

  const savedUserName = localStorage.getItem('userName');
  if (savedUserName) userName.value = savedUserName;

  const savedAiMode = localStorage.getItem('aiMode');
  if (savedAiMode === 'cloud' || savedAiMode === 'local' || savedAiMode === 'chrome') aiMode.value = savedAiMode;
  
  const savedApiKey = localStorage.getItem('geminiApiKey');
  if (savedApiKey) geminiApiKey.value = savedApiKey;
  
  const savedModelId = localStorage.getItem('localModelId');
  if (savedModelId) localModelId.value = savedModelId;

  const savedDownloaded = localStorage.getItem('downloadedModels');
  if (savedDownloaded) {
    try {
      downloadedModels.value = JSON.parse(savedDownloaded);
    } catch (e) {
      downloadedModels.value = [];
    }
  }

  const savedFilter = localStorage.getItem('globalCardFilter');
  if (savedFilter && ['all', 'not_learned', 'learned', 'mastered', 'hard', 'ok', 'easy'].includes(savedFilter)) {
    globalCardFilter.value = savedFilter;
  }
  
  const savedSort = localStorage.getItem('globalCardSort');
  if (savedSort && ['default', 'difficulty', 'learn_status', 'most_views', 'easiest'].includes(savedSort)) {
    globalCardSort.value = savedSort;
  }

  const savedStudyMode = localStorage.getItem('studyMode');
  if (savedStudyMode === 'standard' || savedStudyMode === 'srs') {
    studyMode.value = savedStudyMode;
  }

  const savedQRT = localStorage.getItem('quickReviewTopics');
  if (savedQRT) {
    try {
      quickReviewTopics.value = JSON.parse(savedQRT);
    } catch (_e) {
      // ignore parse error
    }
  }

  const savedLayoutLeft = localStorage.getItem('dashboardLayoutLeft');
  const savedLayoutRight = localStorage.getItem('dashboardLayoutRight');
  
  if (savedLayoutLeft && savedLayoutRight) {
    try {
      const parsedLeft = JSON.parse(savedLayoutLeft);
      const parsedRight = JSON.parse(savedLayoutRight);
      if (Array.isArray(parsedLeft)) {
        dashboardLayoutLeft.value = parsedLeft.filter(w => w !== 'hero-stats').map(id => typeof id === 'string' ? {id} : id);
      }
      if (Array.isArray(parsedRight)) {
        dashboardLayoutRight.value = parsedRight.filter(w => w !== 'hero-stats').map(id => typeof id === 'string' ? {id} : id);
      }
    } catch (_e) { /* ignore */ }
  } else {
    // Migration from old single array
    const savedLayout = localStorage.getItem('dashboardLayout');
    if (savedLayout) {
      try {
        const parsed = JSON.parse(savedLayout);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(w => w !== 'hero-stats');
          // split it roughly in half
          const half = Math.ceil(filtered.length / 2);
          dashboardLayoutLeft.value = filtered.slice(0, half).map(id => typeof id === 'string' ? {id} : id);
          dashboardLayoutRight.value = filtered.slice(half).map(id => typeof id === 'string' ? {id} : id);
        }
      } catch (_e) { /* ignore */ }
    }
  }
};
loadPersistedSettings();

// Auto-save watchers for v-model bindings
watch(userName, (newVal) => {
  localStorage.setItem('userName', newVal);
});

watch(frontLanguage, (newVal) => {
  localStorage.setItem('frontLanguage', newVal);
});

watch(backLanguages, (newVal) => {
  localStorage.setItem('backLanguages', JSON.stringify(newVal));
}, { deep: true });

watch(appLanguage, (newVal) => {
  localStorage.setItem('appLanguage', newVal);
});

watch(quickReviewTopics, (newVal) => {
  localStorage.setItem('quickReviewTopics', JSON.stringify(newVal));
}, { deep: true });

watch(quickPracticeHoverReveal, (newVal) => {
  localStorage.setItem('quickPracticeHoverReveal', String(newVal));
});

watch(dashboardLayoutLeft, (newVal) => {
  localStorage.setItem('dashboardLayoutLeft', JSON.stringify(newVal.map(w => w.id)));
}, { deep: true });

watch(dashboardLayoutRight, (newVal) => {
  localStorage.setItem('dashboardLayoutRight', JSON.stringify(newVal.map(w => w.id)));
}, { deep: true });

const setStudyMode = (mode: 'standard' | 'srs') => {
  studyMode.value = mode;
  localStorage.setItem('studyMode', mode);
};

const setLocalModelId = (modelId: string) => {
  localModelId.value = modelId;
  localStorage.setItem('localModelId', modelId);
};

const markModelAsDownloaded = (modelId: string) => {
  if (!downloadedModels.value.includes(modelId)) {
    downloadedModels.value.push(modelId);
    localStorage.setItem('downloadedModels', JSON.stringify(downloadedModels.value));
  }
};

const removeDownloadedModel = (modelId: string) => {
  downloadedModels.value = downloadedModels.value.filter(id => id !== modelId);
  localStorage.setItem('downloadedModels', JSON.stringify(downloadedModels.value));
};
const setAiMode = (mode: 'cloud' | 'local' | 'chrome') => {
  aiMode.value = mode;
  localStorage.setItem('aiMode', mode);
};

const setGlobalCardFilter = (filter: string) => {
  globalCardFilter.value = filter;
  localStorage.setItem('globalCardFilter', filter);
};

const setGlobalCardSort = (sort: string) => {
  globalCardSort.value = sort;
  localStorage.setItem('globalCardSort', sort);
};

const setGeminiApiKey = (key: string) => {
  geminiApiKey.value = key;
  localStorage.setItem('geminiApiKey', key);
};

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
  localStorage.setItem('themeMode', mode);
  updateTheme();
};

const setFrontLanguage = (lang: string) => {
  frontLanguage.value = lang;
  localStorage.setItem('frontLanguage', lang);
};

const setAppLanguage = (lang: string) => {
  appLanguage.value = lang;
  localStorage.setItem('appLanguage', lang);
};

const setBackLanguages = (langs: string[]) => {
  backLanguages.value = langs;
  localStorage.setItem('backLanguages', JSON.stringify(langs));
};

const toggleBackLanguage = (code: string) => {
  if (backLanguages.value.includes(code)) {
    backLanguages.value = backLanguages.value.filter(l => l !== code);
  } else {
    backLanguages.value.push(code);
  }
  localStorage.setItem('backLanguages', JSON.stringify(backLanguages.value));
};


  return {
    availableLanguages,
    frontLanguage,
    backLanguages,
    appLanguage,
    themeMode,
    isDarkMode,
    userName,
    aiMode,
    geminiApiKey,
    localModelId,
    downloadedModels,
    globalCardFilter,
    globalCardSort,
    studyMode,
    quickReviewTopics,
    dashboardLayoutLeft,
    dashboardLayoutRight,
    quickPracticeHoverReveal,
    setQuickPracticeHoverReveal,
    setStudyMode,
    setLocalModelId,
    markModelAsDownloaded,
    removeDownloadedModel,
    setAiMode,
    setGlobalCardFilter,
    setGlobalCardSort,
    setGeminiApiKey,
    setThemeMode,
    setFrontLanguage,
    setAppLanguage,
    setBackLanguages,
    toggleBackLanguage
  };
});
