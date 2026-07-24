import { ref, watch } from 'vue';

export const availableLanguages = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'Arabic' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'hi', name: 'Hindi' },
  { code: 'bn', name: 'Bengali' },
  { code: 'pa', name: 'Punjabi' },
  { code: 'te', name: 'Telugu' },
  { code: 'mr', name: 'Marathi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'ur', name: 'Urdu' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'tr', name: 'Turkish' },
  { code: 'pl', name: 'Polish' },
  { code: 'uk', name: 'Ukrainian' },
  { code: 'nl', name: 'Dutch' },
  { code: 'th', name: 'Thai' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ms', name: 'Malay' },
  { code: 'fil', name: 'Filipino' },
  { code: 'fa', name: 'Persian' },
  { code: 'he', name: 'Hebrew' },
  { code: 'sv', name: 'Swedish' },
  { code: 'no', name: 'Norwegian' },
  { code: 'da', name: 'Danish' },
  { code: 'fi', name: 'Finnish' },
  { code: 'el', name: 'Greek' },
  { code: 'cs', name: 'Czech' },
  { code: 'ro', name: 'Romanian' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'sk', name: 'Slovak' },
  { code: 'bg', name: 'Bulgarian' },
  { code: 'sr', name: 'Serbian' },
  { code: 'hr', name: 'Croatian' },
  { code: 'sl', name: 'Slovenian' },
  { code: 'lt', name: 'Lithuanian' },
  { code: 'lv', name: 'Latvian' },
  { code: 'et', name: 'Estonian' },
  { code: 'ku', name: 'Kurdish' }
];

export const frontLanguage = ref('en');
export const backLanguages = ref(['ar']);

export const themeMode = ref('auto'); // 'light', 'dark', or 'auto'
export const isDarkMode = ref(false);

// AI Settings
export const aiMode = ref<'cloud' | 'local' | 'chrome'>('cloud');
export const geminiApiKey = ref('');
export const localModelId = ref('gemma-2b-it-q4f32_1-MLC');
export const downloadedModels = ref<string[]>([]);
export const globalCardFilter = ref('all'); // 'all', 'not_learned', 'learned', 'mastered', 'hard', 'ok', 'easy'
export const globalCardSort = ref('default'); // 'default', 'difficulty', 'learn_status', 'most_views', 'easiest'
export const studyMode = ref<'standard' | 'srs'>('standard');
export const quickReviewTopics = ref<string[]>([]);
export const dashboardLayout = ref<string[]>(['quick-practice', 'hero-stats', 'insights', 'topic-mastery', 'pipeline']);
// Load persisted settings
const loadPersistedSettings = () => {
  const savedFrontLang = localStorage.getItem('frontLanguage');
  if (savedFrontLang) frontLanguage.value = savedFrontLang;

  const savedBackLangs = localStorage.getItem('backLanguages');
  if (savedBackLangs) {
    try {
      backLanguages.value = JSON.parse(savedBackLangs);
    } catch(e) {}
  }

  const savedTheme = localStorage.getItem('themeMode');
  if (savedTheme) themeMode.value = savedTheme;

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
    } catch(e) {}
  }

  const savedLayout = localStorage.getItem('dashboardLayout');
  if (savedLayout) {
    try {
      const parsed = JSON.parse(savedLayout);
      if (Array.isArray(parsed) && parsed.length === 5) {
        dashboardLayout.value = parsed;
      }
    } catch(e) {}
  }
};
loadPersistedSettings();

// Auto-save watchers for v-model bindings
watch(frontLanguage, (newVal) => {
  localStorage.setItem('frontLanguage', newVal);
});

watch(backLanguages, (newVal) => {
  localStorage.setItem('backLanguages', JSON.stringify(newVal));
}, { deep: true });

watch(quickReviewTopics, (newVal) => {
  localStorage.setItem('quickReviewTopics', JSON.stringify(newVal));
}, { deep: true });

watch(dashboardLayout, (newVal) => {
  localStorage.setItem('dashboardLayout', JSON.stringify(newVal));
}, { deep: true });

export const setStudyMode = (mode: 'standard' | 'srs') => {
  studyMode.value = mode;
  localStorage.setItem('studyMode', mode);
};

export const setLocalModelId = (modelId: string) => {
  localModelId.value = modelId;
  localStorage.setItem('localModelId', modelId);
};

export const markModelAsDownloaded = (modelId: string) => {
  if (!downloadedModels.value.includes(modelId)) {
    downloadedModels.value.push(modelId);
    localStorage.setItem('downloadedModels', JSON.stringify(downloadedModels.value));
  }
};
export const setAiMode = (mode: 'cloud' | 'local' | 'chrome') => {
  aiMode.value = mode;
  localStorage.setItem('aiMode', mode);
};

export const setGlobalCardFilter = (filter: string) => {
  globalCardFilter.value = filter;
  localStorage.setItem('globalCardFilter', filter);
};

export const setGlobalCardSort = (sort: string) => {
  globalCardSort.value = sort;
  localStorage.setItem('globalCardSort', sort);
};

export const setGeminiApiKey = (key: string) => {
  geminiApiKey.value = key;
  localStorage.setItem('geminiApiKey', key);
};

// Function to update the actual dark mode state based on settings and system
const updateTheme = () => {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (themeMode.value === 'dark') {
    isDarkMode.value = true;
  } else if (themeMode.value === 'light') {
    isDarkMode.value = false;
  } else {
    isDarkMode.value = prefersDark; // Auto
  }

  if (isDarkMode.value) {
    document.body.classList.add('dark');
  } else {
    document.body.classList.remove('dark');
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

export const setThemeMode = (mode: string) => {
  themeMode.value = mode;
  localStorage.setItem('themeMode', mode);
  updateTheme();
};

export const setFrontLanguage = (lang: string) => {
  frontLanguage.value = lang;
  localStorage.setItem('frontLanguage', lang);
};

export const setBackLanguages = (langs: string[]) => {
  backLanguages.value = langs;
  localStorage.setItem('backLanguages', JSON.stringify(langs));
};

export const toggleBackLanguage = (code: string) => {
  if (backLanguages.value.includes(code)) {
    backLanguages.value = backLanguages.value.filter(l => l !== code);
  } else {
    backLanguages.value.push(code);
  }
  localStorage.setItem('backLanguages', JSON.stringify(backLanguages.value));
};

