<template>
  <ion-page>
    <ion-content :fullscreen="true" color="none">
      <div class="settings-container" :class="{ dark: isDarkMode }">
        
        <!-- Header -->
        <div class="settings-header">
          <h1 class="page-title">Settings</h1>
        </div>

        <!-- Appearance -->
        <div class="settings-section">
          <h2 class="section-title">Appearance</h2>
          <div class="pill-row">
            <span class="row-label">Theme</span>
            <div class="pill-group">
              <button 
                class="pill" 
                :class="{ active: themeMode === 'auto' }" 
                @click="setThemeMode('auto')"
              >
                Auto
              </button>
              <button 
                class="pill" 
                :class="{ active: themeMode === 'light' }" 
                @click="setThemeMode('light')"
              >
                Light
              </button>
              <button 
                class="pill" 
                :class="{ active: themeMode === 'dark' }" 
                @click="setThemeMode('dark')"
              >
                Dark
              </button>
            </div>
          </div>
        </div>

        <!-- Language Settings -->
        <div class="settings-section">
          <h2 class="section-title">Languages</h2>
          
          <div class="input-row">
            <div class="select-wrapper">
              <span class="custom-select-label">Front Language</span>
              <ion-item class="custom-ion-item" lines="none">
                <ion-select v-model="frontLanguage" interface="alert" :interface-options="{ header: 'Select Front Language' }" class="md3-select">
                  <ion-select-option v-for="lang in sortedFrontLanguages" :key="lang.code" :value="lang.code">
                    {{ lang.name }}
                  </ion-select-option>
                </ion-select>
              </ion-item>
            </div>
          </div>
          
          <div class="input-row">
            <div class="select-wrapper">
              <span class="custom-select-label">Back Languages (Multi-select)</span>
              <ion-item class="custom-ion-item" lines="none">
                <ion-select v-model="backLanguages" multiple interface="alert" :interface-options="{ header: 'Select Back Languages' }" class="md3-select">
                  <ion-select-option v-for="lang in sortedBackLanguages" :key="lang.code" :value="lang.code">
                    {{ lang.name }}
                  </ion-select-option>
                </ion-select>
              </ion-item>
            </div>
          </div>
        </div>



        <!-- Display & Preferences -->
        <div class="settings-section">
          <h2 class="section-title">Display & Preferences</h2>
          <div class="input-row">
            <div class="setting-toggle" style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
              <div class="setting-info">
                <span class="setting-label" style="font-weight: 600; color: var(--text-primary); display: block;">Quick Practice Blur</span>
                <span class="setting-desc" style="font-size: 0.85rem; color: var(--text-secondary);">Blur translations until hovered/tapped</span>
              </div>
              <ion-toggle :checked="localHoverReveal" @ionChange="localHoverReveal = $event.detail.checked"></ion-toggle>
            </div>
          </div>
        </div>

        <!-- AI Configuration -->
        <div class="settings-section">
          <h2 class="section-title">AI Engine Configuration</h2>
          
          <div class="card-type-toggle" style="margin-bottom: 16px;">
            <button class="toggle-btn" :class="{ active: aiMode === 'cloud' }" @click="setAiMode('cloud')">Cloud (Gemini)</button>
            <button class="toggle-btn" :class="{ active: aiMode === 'local' }" @click="setAiMode('local')">Local (WebGPU)</button>
            <button class="toggle-btn" :class="{ active: aiMode === 'chrome' }" @click="setAiMode('chrome')">Chrome (Native)</button>
          </div>

          <div v-if="aiMode === 'cloud'" class="input-row">
            <div class="input-group">
              <label>Gemini API Key</label>
              <input type="password" v-model="localGeminiKey" @change="saveGeminiKey" placeholder="Paste your free API key here" />
              <p class="helper-text">Get a free key from Google AI Studio. Stored securely on your device.</p>
            </div>
          </div>

          <div v-if="aiMode === 'local'" class="input-row">
            <div class="local-ai-panel">
              <div class="select-wrapper" style="margin-bottom: 12px; margin-top: 8px;">
                <span class="custom-select-label">Local Model</span>
                <ion-item class="custom-ion-item" lines="none">
                  <ion-select v-model="selectedLocalModel" @ionChange="handleModelChange" interface="alert" :interface-options="{ header: 'Select Local Model' }" class="md3-select">
                    <ion-select-option value="gemma-2b-it-q4f32_1-MLC">Gemma 2B (Default)</ion-select-option>
                    <ion-select-option value="Llama-3-8B-Instruct-q4f32_1-1k">Llama 3 8B (Large)</ion-select-option>
                    <ion-select-option value="Qwen2-0.5B-Instruct-q4f16_1-MLC">Qwen 0.5B (Fast/Mobile)</ion-select-option>
                    <ion-select-option value="Phi-3-mini-4k-instruct-q4f16_1-MLC">Phi-3 Mini (Balanced)</ion-select-option>
                  </ion-select>
                </ion-item>
              </div>
            
              <p class="helper-text" style="margin-top:0;">Download an open-source model to run entirely on your device's graphics card. Select Qwen 0.5B for mobile devices.</p>
              
              <div v-if="localAiProgress > 0 && localAiProgress < 100" class="progress-bar-container">
                <div class="progress-bar-fill" :style="{ width: localAiProgress + '%' }"></div>
                <span>{{ Math.round(localAiProgress) }}% Downloading...</span>
              </div>
              
              <button class="action-btn primary-btn" @click="startLocalAiDownload" :disabled="localAiProgress > 0 && localAiProgress < 100 || isCurrentModelDownloaded">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                {{ isCurrentModelDownloaded ? 'Model Downloaded & Ready' : (localAiProgress === 100 ? 'Model Downloaded' : 'Download Local Model') }}
              </button>

              <div v-if="downloadedModels.length > 0" class="installed-models-section" style="margin-top: 24px;">
                <h3 style="font-size: 0.95rem; font-weight: 600; margin-bottom: 8px;">Installed Models</h3>
                <div class="installed-model-item" v-for="model in downloadedModels" :key="model" style="display: flex; justify-content: space-between; align-items: center; background: var(--pill-bg); padding: 8px 12px; border-radius: 8px; margin-bottom: 6px;">
                  <span style="font-size: 0.85rem; font-weight: 500;">{{ model }}</span>
                  <button class="icon-btn delete-btn" @click="handleDeleteLocalModel(model)" :disabled="isDeletingModel === model" style="background: none; border: none; color: var(--danger-color); cursor: pointer; padding: 4px; display: flex; align-items: center;">
                    <span v-if="isDeletingModel === model" class="spinner-small" style="border-top-color: var(--danger-color); margin-right:0;"></span>
                    <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="aiMode === 'chrome'" class="input-row">
            <div class="local-ai-panel">
              <div v-if="isChromeAiAvailable" style="background: rgba(16, 185, 129, 0.1); padding: 12px; border-radius: 12px; border: 1px solid rgba(16, 185, 129, 0.3); margin-bottom: 12px;">
                <p style="color: #10b981; font-weight: 600; margin: 0 0 4px 0; font-size: 0.95rem;">✅ Chrome AI Detected</p>
                <p style="margin: 0; font-size: 0.85rem; color: var(--text-color);">Your browser is configured correctly! You can now use Chrome's built-in AI offline.</p>
              </div>
              <div v-else style="background: rgba(239, 68, 68, 0.1); padding: 12px; border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.3); margin-bottom: 12px;">
                <p style="color: #ef4444; font-weight: 600; margin: 0 0 4px 0; font-size: 0.95rem;">⚠️ Chrome AI Not Found</p>
                <p style="margin: 0; font-size: 0.85rem; color: var(--text-color);">This feature requires Google Chrome with experimental flags enabled.</p>
              </div>
              
              <p class="helper-text" style="margin-top:0;"><strong>How to enable on Android/Desktop:</strong><br/>
              1. Open Chrome and navigate to <code>chrome://flags</code><br/>
              2. Enable <strong>Prompt API for Gemini Nano</strong><br/>
              3. Enable <strong>Enables optimization guide on device</strong> (set to BypassPerfRequirement)<br/>
              4. Relaunch Chrome</p>
            </div>
          </div>
        </div>

        <!-- AI Topic Generator -->
        <div class="settings-section">
          <h2 class="section-title">AI Topic Generator</h2>
          <p class="helper-text" style="margin-bottom: 16px; margin-top: 0;">
            Customize your deck generation below. You can automatically generate the topic using your configured AI engine, or copy the prompt to use externally.
          </p>

          <div class="input-row" style="margin-bottom: 12px;">
            <div class="input-group">
              <label>Topic to Generate</label>
              <input type="text" v-model="promptTopic" placeholder="e.g. Common Travel Phrases" />
            </div>
          </div>
          
          <div class="input-row" style="margin-bottom: 12px;">
            <div class="input-group">
              <label>Description / Extra Instructions (Optional)</label>
              <textarea v-model="promptDescription" placeholder="e.g. Focus on formal language, include slang, etc." rows="2"></textarea>
            </div>
          </div>

          <div class="input-row" style="margin-bottom: 16px;">
            <div class="input-group">
              <label>Number of Cards</label>
              <input type="number" v-model="promptCount" min="1" max="500" placeholder="100" />
            </div>
          </div>

          <div class="card-type-toggle" style="margin-bottom: 16px;">
            <button class="toggle-btn" :class="{ active: promptType === 'language' }" @click="promptType = 'language'">Language Deck</button>
            <button class="toggle-btn" :class="{ active: promptType === 'general' }" @click="promptType = 'general'">General Deck</button>
          </div>
          <div class="prompt-box">
            <textarea readonly class="prompt-textarea" :value="aiPromptText"></textarea>
            <div style="display: flex; gap: 8px; margin-top: 8px;">
              <button class="action-btn primary-btn" @click="generateTopic" :disabled="isGeneratingTopic" style="flex: 2;">
                <svg v-if="!isGeneratingTopic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
                <span v-if="isGeneratingTopic" class="spinner-small" style="margin-right: 8px;"></span>
                {{ isGeneratingTopic ? 'Generating...' : 'Generate Automatically' }}
              </button>
              <button class="action-btn secondary-btn" @click="copyPrompt" style="flex: 1;" :disabled="isGeneratingTopic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                {{ copyButtonText }}
              </button>
            </div>
          </div>
        </div>

        <!-- Data Management -->
        <div class="settings-section">
          <h2 class="section-title">Data Management</h2>
          <div class="action-row">
            <button class="action-btn" @click="handleExport">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export JSON Data
            </button>
            <div class="file-import-wrapper">
              <button class="action-btn" @click="triggerFileInput">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Import JSON Data
              </button>
              <input type="file" ref="fileInput" @change="handleImport" accept=".json" style="display: none;" />
            </div>
            <button class="action-btn danger-btn" @click="handleReset">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              Reset All Data
            </button>
          </div>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonPage, IonContent, IonItem, IonSelect, IonSelectOption, IonToggle } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { 
  themeMode, setThemeMode, isDarkMode,
  frontLanguage, backLanguages, availableLanguages,
  quickPracticeHoverReveal, setQuickPracticeHoverReveal,
  aiMode, setAiMode, geminiApiKey, setGeminiApiKey,
  localModelId, setLocalModelId, downloadedModels
} from '@/store/settings';
import { exportDatabase, importDatabase, resetDatabase, topics, saveRawTopic } from '@/store/database';
import { initLocalAiEngine, setLocalAiProgressCallback, generateTopicJSON, deleteLocalModel } from '@/services/ai';

const localHoverReveal = computed({
  get: () => quickPracticeHoverReveal.value,
  set: (val) => setQuickPracticeHoverReveal(val)
});

const sortedFrontLanguages = computed(() => {
  return [...availableLanguages].sort((a, b) => {
    if (a.code === frontLanguage.value) return -1;
    if (b.code === frontLanguage.value) return 1;
    return 0;
  });
});

const sortedBackLanguages = computed(() => {
  return [...availableLanguages].sort((a, b) => {
    const aSelected = backLanguages.value.includes(a.code);
    const bSelected = backLanguages.value.includes(b.code);
    if (aSelected && !bSelected) return -1;
    if (!aSelected && bSelected) return 1;
    return 0;
  });
});

const router = useRouter();

const goBack = () => {
  router.back();
};

const fileInput = ref<HTMLInputElement | null>(null);

const handleExport = () => {
  exportDatabase();
};

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleImport = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    try {
      await importDatabase(file);
      alert('Database imported successfully!');
    } catch (e: any) {
      alert('Error importing file: ' + e.message);
    }
    target.value = '';
  }
};

const promptType = ref('language');
const promptTopic = ref('');
const promptDescription = ref('');
const promptCount = ref(10);

const getLanguageName = (code: string) => {
  const lang = availableLanguages.find(l => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};

const languagePromptText = computed(() => {
  const front = frontLanguage.value;
  const backs = backLanguages.value;
  const allLangs = [front, ...backs];
  
  const wordsObj: Record<string, string> = {};
  const examplesObj: Record<string, string> = {};
  
  allLangs.forEach(lang => {
    const langName = getLanguageName(lang);
    wordsObj[lang] = `${langName} word`;
    examplesObj[lang] = `${langName} example sentence`;
  });
  
  const exampleJson = [
    {
      "id": "topic_unique_id",
      "title": "Topic Title",
      "icon": "👋",
      "cards": [
        {
          "id": "card_1",
          "type": "language",
          "words": wordsObj,
          "examples": examplesObj
        }
      ]
    }
  ];

  const langsString = allLangs.map(l => getLanguageName(l)).join(', ');
  const topicText = promptTopic.value.trim() ? `the topic "${promptTopic.value.trim()}"` : `a topic of my choice`;
  const descText = promptDescription.value.trim() ? `\n\nAdditional Instructions:\n${promptDescription.value.trim()}` : '';
  const count = promptCount.value || 100;

  return `Generate a flashcard topic in JSON format. The JSON should be an array containing a single topic object.

Please generate ${count} cards for ${topicText} using the following languages: ${langsString}.${descText}

CRITICAL INSTRUCTION:
1. For every single card, the example sentences across all languages MUST be exact translations of the exact same sentence. This allows the user to see how the same sentence is constructed in all the different languages.
2. However, across the different cards in the deck, the example sentences should be highly unique, diverse, and practical. Do not use repetitive sentence structures across different cards.
3. The output MUST be strictly valid JSON. Do NOT include any comments (like // or /* */) inside the JSON. Every single property key MUST be wrapped in double quotes. Do not use single quotes.

Ensure the structure exactly matches this example:

${JSON.stringify(exampleJson, null, 2)}`;
});

const generalPromptText = computed(() => {
  const topicText = promptTopic.value.trim() ? `the topic "${promptTopic.value.trim()}"` : `a topic of my choice`;
  const descText = promptDescription.value.trim() ? `\n\nAdditional Instructions:\n${promptDescription.value.trim()}` : '';
  const count = promptCount.value || 100;

  return `Generate a flashcard topic in JSON format. The JSON should be an array containing a single topic object.

Please generate ${count} general Q&A cards for ${topicText}.${descText}

CRITICAL INSTRUCTION:
The output MUST be strictly valid JSON. Do NOT include any comments (like // or /* */) inside the JSON. Every single property key MUST be wrapped in double quotes. Do not use single quotes.

Ensure the structure exactly matches this example:

[
  {
    "id": "topic_unique_id",
    "title": "Topic Title",
    "icon": "🧠",
    "cards": [
      {
        "id": "card_1",
        "type": "standard",
        "front": "Question here?",
        "back": "Answer here."
      }
    ]
  }
]`;
});

const aiPromptText = computed(() => promptType.value === 'language' ? languagePromptText.value : generalPromptText.value);

const copyButtonText = ref('Copy Prompt');
const copyPrompt = async () => {
  try {
    await navigator.clipboard.writeText(aiPromptText.value);
    copyButtonText.value = 'Copied!';
    setTimeout(() => {
      copyButtonText.value = 'Copy Prompt';
    }, 2000);
  } catch (err) {
    alert('Failed to copy prompt');
  }
};

const isGeneratingTopic = ref(false);
const generateTopic = async () => {
  if (aiMode.value === 'cloud' && !geminiApiKey.value) {
    alert('Please configure your Gemini API Key first.');
    return;
  }
  
  if (promptCount.value > 30) {
    const proceed = confirm(`You requested ${promptCount.value} cards. Generating a large number of cards can take a very long time and the AI may hit output limits, resulting in errors. It is recommended to generate 10-20 cards at a time. Do you want to proceed anyway?`);
    if (!proceed) return;
  }
  
  isGeneratingTopic.value = true;
  try {
    const generatedTopics = await generateTopicJSON(aiPromptText.value);
    
    if (Array.isArray(generatedTopics) && generatedTopics.length > 0) {
      for (const t of generatedTopics) {
        await saveRawTopic(t);
      }
      alert('Topic generated and saved successfully! Check your Library.');
      router.push('/library');
    } else {
      throw new Error('AI returned an empty or invalid array.');
    }
  } catch (err: any) {
    console.error(err);
    alert('Failed to generate topic: ' + err.message);
  } finally {
    isGeneratingTopic.value = false;
  }
};

const localGeminiKey = ref(geminiApiKey.value);
const saveGeminiKey = () => {
  setGeminiApiKey(localGeminiKey.value);
};



const selectedLocalModel = ref(localModelId.value);
const handleModelChange = () => {
  setLocalModelId(selectedLocalModel.value);
  localAiProgress.value = 0; // reset progress bar when switching
};

const isCurrentModelDownloaded = computed(() => {
  return downloadedModels.value.includes(localModelId.value);
});

const localAiProgress = ref(0);
setLocalAiProgressCallback((p) => {
  localAiProgress.value = p;
});

const startLocalAiDownload = async () => {
  try {
    await initLocalAiEngine();
  } catch (err: any) {
    alert("Download failed: " + err.message);
    localAiProgress.value = 0;
  }
};

const isDeletingModel = ref<string | null>(null);
const handleDeleteLocalModel = async (modelId: string) => {
  if (confirm(`Are you sure you want to delete ${modelId}? This will free up storage space.`)) {
    isDeletingModel.value = modelId;
    try {
      await deleteLocalModel(modelId);
    } catch (e: any) {
      alert('Error deleting model: ' + e.message);
    } finally {
      isDeletingModel.value = null;
    }
  }
};

// Check if Chrome AI is available
const isChromeAiAvailable = computed(() => {
  return !!window.ai;
});

const handleReset = async () => {
  if (confirm('Are you sure you want to completely reset the app? This will delete all your custom flashcards, settings, and learning progress. This action cannot be undone.')) {
    try {
      await resetDatabase();
      localStorage.clear();
      alert('All data has been reset successfully. The app will now reload.');
      window.location.reload();
    } catch (e: any) {
      alert('Error resetting data: ' + e.message);
    }
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* Variables */
.settings-container {
  --bg-color: #f8fafc;
  --surface-color: #ffffff;
  --text-primary: #0f172a;
  --text-secondary: #64748b;
  --pill-bg: #f1f5f9;
  --pill-text: #64748b;
  --pill-hover: #e2e8f0;
  --shadow-color: rgba(0, 0, 0, 0.04);
  --danger-bg: #fef2f2;
  --danger-border: #fca5a5;
  --danger-hover: #fee2e2;
  --danger-color: #ef4444;
  --action-border: #f1f5f9;
  --primary-color: #3b82f6;
  --input-bg: #f1f5f9;
  --btn-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.settings-container.dark {
  --bg-color: #0f172a;
  --surface-color: #1e293b;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --pill-bg: #334155;
  --pill-text: #cbd5e1;
  --pill-hover: #475569;
  --shadow-color: rgba(0, 0, 0, 0.3);
  --danger-bg: #450a0a;
  --danger-border: #7f1d1d;
  --danger-hover: #7f1d1d;
  --danger-color: #fca5a5;
  --action-border: #334155;
  --input-bg: #0f172a;
}

.settings-container {
  display: flex;
  flex-direction: column;
  padding: 40px 20px;
  background-color: var(--bg-color);
  font-family: 'Inter', sans-serif;
  min-height: 100%;
  box-sizing: border-box;
  transition: background-color 0.3s ease;
}

.settings-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 40px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  margin-bottom: 20px;
  transition: color 0.2s;
}

.back-btn svg {
  width: 20px;
  height: 20px;
}

.back-btn:hover {
  color: #3b82f6;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  transition: color 0.3s ease;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: var(--surface-color);
  padding: 32px 28px;
  border-radius: 24px;
  box-shadow: 0 4px 20px var(--shadow-color);
  margin-bottom: 32px;
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  transition: color 0.3s ease;
}

.pill-row {
  display: flex;
  align-items: center;
  gap: 20px;
}

.input-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 8px;
}

.row-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.custom-ion-item {
  --background: var(--pill-bg);
  --border-radius: 12px;
  --padding-start: 12px;
  --inner-padding-end: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.md3-select {
  --padding-top: 12px;
  --padding-bottom: 12px;
  font-family: inherit;
  color: var(--text-primary);
}

.pill-group {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.pill {
  border: none;
  background: var(--pill-bg);
  color: var(--pill-text);
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.pill:hover {
  background: var(--pill-hover);
}

.pill.active {
  background: #3b82f6;
  color: white;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  transform: translateY(-1px);
}

.action-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.file-import-wrapper {
  width: 100%;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--action-border);
  background: var(--surface-color);
  color: var(--text-primary);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn svg {
  width: 18px;
  height: 18px;
}

.action-btn:hover {
  background: var(--pill-bg);
}

.danger-btn {
  color: var(--danger-color);
  border-color: var(--danger-border);
  background: var(--danger-bg);
}

.danger-btn:hover {
  background: var(--danger-hover);
}

.primary-btn {
  background: rgba(59, 130, 246, 0.1);
  color: var(--primary-color);
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.primary-btn:hover:not(:disabled) {
  background: var(--primary-color);
  color: white;
}

.primary-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.helper-text {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-top: 4px;
}

.progress-bar-container {
  height: 24px;
  background: var(--input-bg);
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: var(--primary-color);
  transition: width 0.3s ease;
  z-index: 1;
}

.progress-bar-container span {
  position: relative;
  z-index: 2;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
}

.card-type-toggle {
  display: flex;
  background: var(--surface-color);
  border-radius: 16px;
  padding: 6px;
  box-shadow: var(--btn-shadow);
  gap: 8px;
}

.toggle-btn {
  flex: 1;
  background: transparent;
  border: none;
  padding: 12px;
  border-radius: 12px;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 1rem;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-btn.active {
  background: var(--primary-color);
  color: white;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.local-ai-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label,
.custom-select-label {
  display: block;
  font-size: 0.95rem;
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--text-color);
}

.select-wrapper {
  width: 100%;
}

.input-group input {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--action-border);
  background: var(--input-bg);
  color: var(--text-primary);
  font-size: 1rem;
  font-family: inherit;
  box-sizing: border-box;
}

.input-group input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.prompt-box {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.prompt-textarea {
  width: 100%;
  height: 120px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid var(--action-border);
  background: var(--input-bg);
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-family: monospace;
  resize: vertical;
  box-sizing: border-box;
}

.prompt-textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}
</style>
