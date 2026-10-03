<template>
  <ion-page>
    <ion-content :fullscreen="true" color="none">
      <div class="flex flex-col px-4 pt-8 pb-24 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-slate-900' : 'bg-slate-50'">
        
        <!-- Header -->
        <div class="flex flex-col items-start mb-10 max-w-5xl mx-auto w-full">
          <h1 class="text-[2.5rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Settings</h1>
        </div>

        <!-- Responsive settings grid wrapper -->
        <EditableLayout
          page-id="settings"
          class="max-w-5xl mx-auto"
          :default-layout="{ left: ['appearance', 'display', 'generator'], right: ['languages', 'ai', 'data'] }"
        >

        <!-- Appearance -->
        <template #appearance>
        <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
          <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Appearance</h2>
          <div class="flex items-center gap-5">
            <span class="text-[0.85rem] font-bold uppercase tracking-wider" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">Theme</span>
            <div class="flex gap-3 flex-wrap">
              <button 
                class="border-none px-5 py-2.5 rounded-full text-[0.95rem] font-semibold cursor-pointer transition-all duration-250 hover:bg-slate-200 dark:hover:bg-slate-600" 
                :class="themeMode === 'auto' ? 'bg-blue-500 text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] -translate-y-px' : (isDarkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500')" 
                @click="setThemeMode('auto')"
              >
                Auto
              </button>
              <button 
                class="border-none px-5 py-2.5 rounded-full text-[0.95rem] font-semibold cursor-pointer transition-all duration-250 hover:bg-slate-200 dark:hover:bg-slate-600" 
                :class="themeMode === 'light' ? 'bg-blue-500 text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] -translate-y-px' : (isDarkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500')" 
                @click="setThemeMode('light')"
              >
                Light
              </button>
              <button 
                class="border-none px-5 py-2.5 rounded-full text-[0.95rem] font-semibold cursor-pointer transition-all duration-250 hover:bg-slate-200 dark:hover:bg-slate-600" 
                :class="themeMode === 'dark' ? 'bg-blue-500 text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] -translate-y-px' : (isDarkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500')" 
                @click="setThemeMode('dark')"
              >
                Dark
              </button>
            </div>
          </div>
        </div>
        </template>

        <!-- Language Settings -->
        <template #languages>
        <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
          <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Languages</h2>
          
          <div class="flex flex-col gap-2 mb-2">
            <div>
              <span class="block text-[0.85rem] font-bold uppercase tracking-wider mb-2" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">Front Language</span>
              <ion-item class="rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.05)]" lines="none" :style="isDarkMode ? '--background: #334155; --padding-start: 12px; --inner-padding-end: 12px;' : '--background: #f1f5f9; --padding-start: 12px; --inner-padding-end: 12px;'">
                <ion-select v-model="frontLanguage" interface="alert" :interface-options="{ header: 'Select Front Language' }" class="font-inherit" :style="isDarkMode ? 'color: #f8fafc; --padding-top: 12px; --padding-bottom: 12px;' : 'color: #0f172a; --padding-top: 12px; --padding-bottom: 12px;'">
                  <ion-select-option v-for="lang in sortedFrontLanguages" :key="lang.code" :value="lang.code">
                    {{ lang.name }}
                  </ion-select-option>
                </ion-select>
              </ion-item>
            </div>
          </div>
          
          <div class="flex flex-col gap-2 mb-2">
            <div>
              <span class="block text-[0.85rem] font-bold uppercase tracking-wider mb-2" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">Back Languages (Multi-select)</span>
              <ion-item class="rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.05)]" lines="none" :style="isDarkMode ? '--background: #334155; --padding-start: 12px; --inner-padding-end: 12px;' : '--background: #f1f5f9; --padding-start: 12px; --inner-padding-end: 12px;'">
                <ion-select v-model="backLanguages" multiple interface="alert" :interface-options="{ header: 'Select Back Languages' }" class="font-inherit" :style="isDarkMode ? 'color: #f8fafc; --padding-top: 12px; --padding-bottom: 12px;' : 'color: #0f172a; --padding-top: 12px; --padding-bottom: 12px;'">
                  <ion-select-option v-for="lang in sortedBackLanguages" :key="lang.code" :value="lang.code">
                    {{ lang.name }}
                  </ion-select-option>
                </ion-select>
              </ion-item>
            </div>
          </div>
        </div>
        </template>

        <!-- Display & Preferences -->
        <template #display>
        <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
          <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Display & Preferences</h2>
          <div class="flex flex-col gap-2 mb-2">
            <div class="flex justify-between items-center w-full">
              <div>
                <span class="block font-semibold" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Quick Practice Blur</span>
                <span class="text-[0.85rem]" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">Blur translations until hovered/tapped</span>
              </div>
              <ion-toggle :checked="localHoverReveal" @ionChange="localHoverReveal = $event.detail.checked"></ion-toggle>
            </div>
          </div>
        </div>
        </template>

        <!-- AI Configuration -->
        <template #ai>
        <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
          <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">AI Engine Configuration</h2>
          
          <div class="flex rounded-2xl p-1.5 gap-2 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] mb-4" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
            <button class="flex-1 py-3 px-4 border-none rounded-xl text-[0.95rem] font-semibold cursor-pointer transition-all duration-200" :class="aiMode === 'cloud' ? (isDarkMode ? 'bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.4)]' : 'bg-blue-50 text-blue-700 shadow-[0_2px_8px_rgba(59,130,246,0.15)]') : (isDarkMode ? 'bg-transparent text-slate-400 hover:bg-slate-700' : 'bg-transparent text-slate-500 hover:bg-slate-50')" @click="setAiMode('cloud')">Cloud (Gemini)</button>
            <button class="flex-1 py-3 px-4 border-none rounded-xl text-[0.95rem] font-semibold cursor-pointer transition-all duration-200" :class="aiMode === 'local' ? (isDarkMode ? 'bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.4)]' : 'bg-blue-50 text-blue-700 shadow-[0_2px_8px_rgba(59,130,246,0.15)]') : (isDarkMode ? 'bg-transparent text-slate-400 hover:bg-slate-700' : 'bg-transparent text-slate-500 hover:bg-slate-50')" @click="setAiMode('local')">Local (WebGPU)</button>
            <button class="flex-1 py-3 px-4 border-none rounded-xl text-[0.95rem] font-semibold cursor-pointer transition-all duration-200" :class="aiMode === 'chrome' ? (isDarkMode ? 'bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.4)]' : 'bg-blue-50 text-blue-700 shadow-[0_2px_8px_rgba(59,130,246,0.15)]') : (isDarkMode ? 'bg-transparent text-slate-400 hover:bg-slate-700' : 'bg-transparent text-slate-500 hover:bg-slate-50')" @click="setAiMode('chrome')">Chrome (Native)</button>
          </div>

          <div v-if="aiMode === 'cloud'" class="flex flex-col gap-2 mb-2">
            <div class="flex flex-col">
              <label class="font-semibold mb-2" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Gemini API Key</label>
              <input type="password" v-model="localGeminiKey" @change="saveGeminiKey" placeholder="Paste your free API key here" class="w-full p-4 rounded-xl border font-inherit text-[1rem] outline-none transition-colors duration-200 focus:border-blue-500" :class="isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-100 border-transparent text-slate-900'" />
              <p class="text-[0.85rem] mt-1" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">Get a free key from Google AI Studio. Stored securely on your device.</p>
            </div>
          </div>

          <div v-if="aiMode === 'local'" class="flex flex-col gap-2 mb-2">
            <div class="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
              <div class="mb-3 mt-2">
                <span class="block text-[0.85rem] font-bold uppercase tracking-wider mb-2" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">Local Model</span>
                <button class="flex w-full mt-1 justify-between items-center p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" @click="isModelModalOpen = true">
                  <span class="font-medium text-[0.95rem]">{{ formatModelLabel(selectedLocalModel) }}</span>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
              </div>

              <!-- Model Selection Modal -->
              <ion-modal :is-open="isModelModalOpen" @didDismiss="isModelModalOpen = false">
                <ion-header class="ion-no-border">
                  <ion-toolbar>
                    <ion-title>Select AI Model</ion-title>
                    <ion-buttons slot="end">
                      <ion-button @click="isModelModalOpen = false">Close</ion-button>
                    </ion-buttons>
                  </ion-toolbar>
                  <ion-toolbar>
                    <ion-searchbar v-model="modelSearchQuery" placeholder="Search models (e.g., Llama, Qwen)"></ion-searchbar>
                  </ion-toolbar>
                </ion-header>
                <ion-content>
                  <ion-list>
                    <ion-item 
                      v-for="model in filteredLocalModels" 
                      :key="model.model_id" 
                      button 
                      @click="selectModelFromModal(model.model_id)"
                    >
                      <ion-label class="ion-text-wrap">
                        <h2 class="font-semibold text-base mb-1">
                          {{ formatModelLabel(model.model_id) }}
                        </h2>
                        <p class="text-[0.85rem] text-slate-500 leading-[1.4]">
                          {{ getModelDescription(model) }}
                        </p>
                      </ion-label>
                    </ion-item>
                    <ion-item v-if="filteredLocalModels.length === 0">
                      <ion-label color="medium">No models found.</ion-label>
                    </ion-item>
                  </ion-list>
                </ion-content>
              </ion-modal>
            
              <p class="text-[0.85rem] mt-0" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">Download an open-source model to run entirely on your device's graphics card. Select Qwen 0.5B for mobile devices.</p>
              
              <button class="flex items-center justify-center gap-2 w-full py-3.5 px-5 bg-blue-500 text-white rounded-xl font-bold cursor-pointer transition-all hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed" @click="startLocalAiDownload" :disabled="isDownloadingModel || isCurrentModelDownloaded">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                {{ isCurrentModelDownloaded ? 'Model Downloaded & Ready' : (isDownloadingModel ? 'Starting Download...' : 'Download Local Model') }}
              </button>

              <div v-if="downloadedModels.length > 0" class="mt-6">
                <h3 class="text-[0.95rem] font-semibold mb-2" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">Installed Models</h3>
                <div class="flex justify-between items-center bg-slate-100 dark:bg-slate-800 p-2 px-3 rounded-lg mb-1.5" v-for="model in downloadedModels" :key="model">
                  <span class="text-[0.85rem] font-medium" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">{{ model }}</span>
                  <button class="bg-transparent border-none text-red-500 p-1 cursor-pointer flex items-center disabled:opacity-50" @click="handleDeleteLocalModel(model)" :disabled="isDeletingModel === model">
                    <span v-if="isDeletingModel === model" class="w-4 h-4 border-2 border-slate-200 border-t-red-500 rounded-full animate-spin"></span>
                    <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="aiMode === 'chrome'" class="flex flex-col gap-2 mb-2">
            <div class="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
              <div v-if="isChromeAiAvailable" class="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/30 mb-3">
                <p class="text-emerald-500 font-semibold m-0 mb-1 text-[0.95rem]">✅ Chrome AI Detected</p>
                <p class="m-0 text-[0.85rem]" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Your browser is configured correctly! You can now use Chrome's built-in AI offline.</p>
              </div>
              <div v-else class="bg-red-500/10 p-3 rounded-xl border border-red-500/30 mb-3">
                <p class="text-red-500 font-semibold m-0 mb-1 text-[0.95rem]">⚠️ Chrome AI Not Found</p>
                <p class="m-0 text-[0.85rem]" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">This feature requires Google Chrome with experimental flags enabled.</p>
              </div>
              
              <p class="text-[0.85rem] mt-0" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'"><strong>How to enable on Android/Desktop:</strong><br/>
              1. Open Chrome and navigate to <code class="bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded text-indigo-500">chrome://flags</code><br/>
              2. Enable <strong>Prompt API for Gemini Nano</strong><br/>
              3. Enable <strong>Enables optimization guide on device</strong> (set to BypassPerfRequirement)<br/>
              4. Relaunch Chrome</p>
            </div>
          </div>
        </div>
        </template>

        <!-- AI Topic Generator -->
        <template #generator>
        <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
          <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">AI Topic Generator</h2>
          <p class="text-[0.85rem] mb-4 mt-0" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">
            Customize your deck generation below. You can automatically generate the topic using your configured AI engine, or copy the prompt to use externally.
          </p>

          <div class="flex flex-col gap-2 mb-3">
            <div class="flex flex-col">
              <label class="font-semibold mb-2" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Topic to Generate</label>
              <input type="text" v-model="promptTopic" placeholder="e.g. Common Travel Phrases" class="w-full p-4 rounded-xl border font-inherit text-[1rem] outline-none transition-colors duration-200 focus:border-blue-500" :class="isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-100 border-transparent text-slate-900'" />
            </div>
          </div>
          
          <div class="flex flex-col gap-2 mb-3">
            <div class="flex flex-col">
              <label class="font-semibold mb-2" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Description / Extra Instructions (Optional)</label>
              <textarea v-model="promptDescription" placeholder="e.g. Focus on formal language, include slang, etc." rows="2" class="w-full p-4 rounded-xl border font-inherit text-[1rem] outline-none transition-colors duration-200 focus:border-blue-500 resize-y min-h-[80px]" :class="isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-100 border-transparent text-slate-900'"></textarea>
            </div>
          </div>

          <div class="flex flex-col gap-2 mb-4">
            <div class="flex flex-col">
              <label class="font-semibold mb-2" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Number of Cards</label>
              <input type="number" v-model="promptCount" min="1" max="500" placeholder="100" class="w-full p-4 rounded-xl border font-inherit text-[1rem] outline-none transition-colors duration-200 focus:border-blue-500" :class="isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-100 border-transparent text-slate-900'" />
            </div>
          </div>

          <div class="flex rounded-2xl p-1.5 gap-2 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] mb-4" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
            <button class="flex-1 py-3 px-4 border-none rounded-xl text-[0.95rem] font-semibold cursor-pointer transition-all duration-200" :class="promptType === 'language' ? (isDarkMode ? 'bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.4)]' : 'bg-blue-50 text-blue-700 shadow-[0_2px_8px_rgba(59,130,246,0.15)]') : (isDarkMode ? 'bg-transparent text-slate-400 hover:bg-slate-700' : 'bg-transparent text-slate-500 hover:bg-slate-50')" @click="promptType = 'language'">Language Deck</button>
            <button class="flex-1 py-3 px-4 border-none rounded-xl text-[0.95rem] font-semibold cursor-pointer transition-all duration-200" :class="promptType === 'general' ? (isDarkMode ? 'bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.4)]' : 'bg-blue-50 text-blue-700 shadow-[0_2px_8px_rgba(59,130,246,0.15)]') : (isDarkMode ? 'bg-transparent text-slate-400 hover:bg-slate-700' : 'bg-transparent text-slate-500 hover:bg-slate-50')" @click="promptType = 'general'">General Deck</button>
          </div>
          
          <div class="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
            <textarea readonly class="w-full p-3 font-mono text-[0.8rem] bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg resize-y min-h-[120px] max-h-[300px] outline-none" :value="aiPromptText"></textarea>
            <div class="flex gap-2 mt-2">
              <button class="flex-[2] flex items-center justify-center gap-2 py-3 px-5 bg-blue-500 text-white rounded-xl font-bold cursor-pointer transition-all hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed" @click="generateTopic" :disabled="isGlobalGenerating">
                <svg v-if="!isGlobalGenerating" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
                <span v-if="isGlobalGenerating" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                {{ isGlobalGenerating ? 'Generating...' : 'Generate Automatically' }}
              </button>
              <button class="flex-1 flex items-center justify-center gap-2 py-3 px-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed" @click="copyPrompt" :disabled="isGlobalGenerating">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                {{ copyButtonText }}
              </button>
            </div>
          </div>
        </div>
        </template>

        <!-- Data Management -->
        <template #data>
        <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
          <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Data Management</h2>
          <div class="flex flex-col gap-3">
            <button class="flex items-center justify-center gap-2 py-3.5 px-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-700" @click="handleExport">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export JSON Data
            </button>
            <div class="relative">
              <button class="flex items-center justify-center gap-2 w-full py-3.5 px-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-700" @click="triggerFileInput">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Import JSON Data
              </button>
              <input type="file" ref="fileInput" @change="handleImport" accept=".json" class="hidden" />
            </div>
            <button class="flex items-center justify-center gap-2 py-3.5 px-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-xl font-bold cursor-pointer transition-all hover:bg-red-100 dark:hover:bg-red-900/40" @click="handleReset">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              Reset All Data
            </button>
          </div>
        </div>
        </template>

        </EditableLayout><!-- end draggable layout -->

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonPage, IonContent, IonItem, IonSelect, IonSelectOption, IonToggle, IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonList, IonLabel, IonSearchbar } from '@ionic/vue';
import { useRouter } from 'vue-router';
import EditableLayout from '@/components/EditableLayout.vue';
import { 
  themeMode, setThemeMode, isDarkMode,
  frontLanguage, backLanguages, availableLanguages,
  quickPracticeHoverReveal, setQuickPracticeHoverReveal,
  aiMode, setAiMode, geminiApiKey, setGeminiApiKey,
  localModelId, setLocalModelId, downloadedModels
} from '@/store/settings';
import { exportDatabase, importDatabase, resetDatabase, saveRawTopic } from '@/store/database';
import { initLocalAiEngine, generateTopicJSON, deleteLocalModel } from '@/services/ai';
import { isGlobalGenerating, globalGeneratingText, isGlobalDownloadingModel } from '@/store/ui';
import { prebuiltAppConfig } from '@mlc-ai/web-llm';

const availableLocalModels = computed(() => {
  return prebuiltAppConfig.model_list;
});

const formatModelLabel = (id: string) => {
  const match = id.match(/(\d+(?:\.\d+)?)[bB]/);
  const params = match ? parseFloat(match[1]) : 0;
  let speedInfo = '';
  
  if (params > 0) {
    if (params < 2) speedInfo = '(⚡ Blazing Fast)';
    else if (params < 5) speedInfo = '(🏃 Fast/Balanced)';
    else if (params < 10) speedInfo = '(🐢 Slower/Smart)';
    else speedInfo = '(🐌 Very Slow/Heavy)';
    
    // Clean up the name a bit
    const cleanName = id.replace(/-q\d+f\d+_\d+-MLC|-1k|-q4f16_1|-q4f32_1/gi, ''); 
    return `${cleanName} ${speedInfo}`;
  }
  
  return id.replace(/-q\d+f\d+_\d+-MLC|-1k|-q4f16_1|-q4f32_1/gi, '');
};

const getModelDescription = (model: any) => {
  let desc = '';
  const id = model.model_id.toLowerCase();
  
  if (id.includes('gemma-2')) {
    desc = "Google's lightweight model. Excellent for general chat and reasoning.";
  } else if (id.includes('llama-3.1')) {
    desc = "Meta's latest Llama 3.1 architecture. State-of-the-art reasoning and knowledge.";
  } else if (id.includes('llama-3')) {
    desc = "Meta's Llama 3 architecture. Very powerful and capable.";
  } else if (id.includes('qwen2')) {
    desc = "Highly efficient model. Great multilingual support and fast generation speeds.";
  } else if (id.includes('phi-3')) {
    desc = "Microsoft's small model. Performs surprisingly well on logic and coding tasks.";
  } else if (id.includes('mistral')) {
    desc = "Strong open-weight model with great performance across many benchmarks.";
  } else if (id.includes('hermes')) {
    desc = "Fine-tuned for uncensored, highly creative, and instruction-following responses.";
  } else if (id.includes('redpajama')) {
    desc = "Open-source reproduction of LLaMA, fast and lightweight.";
  } else {
    desc = "Open-source language model.";
  }
  
  if (model.vram_required_MB) {
    desc += ` Requires ~${(model.vram_required_MB / 1024).toFixed(1)}GB VRAM.`;
  }
  if (model.low_resource_required) {
    desc += " (Optimized for Mobile/Low-end devices).";
  }
  
  return desc;
};

const isModelModalOpen = ref(false);
const modelSearchQuery = ref('');

const filteredLocalModels = computed(() => {
  if (!modelSearchQuery.value) return availableLocalModels.value;
  const q = modelSearchQuery.value.toLowerCase();
  return availableLocalModels.value.filter(m => 
    m.model_id.toLowerCase().includes(q) || 
    getModelDescription(m).toLowerCase().includes(q)
  );
});

const selectModelFromModal = (modelId: string) => {
  selectedLocalModel.value = modelId;
  handleModelChange();
  isModelModalOpen.value = false;
};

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

const promptType = ref<'language' | 'general'>('language');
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

const generateTopic = async () => {
  if (aiMode.value === 'cloud' && !geminiApiKey.value) {
    alert('Please configure your Gemini API Key first.');
    return;
  }
  
  if (promptCount.value > 20) {
    const proceed = confirm(`You requested ${promptCount.value} cards. Generating a large number of cards can take a very long time and the AI may hit output limits, resulting in errors. It is recommended to generate 10-20 cards at a time. Do you want to proceed anyway?`);
    if (!proceed) return;
  }
  
  isGlobalGenerating.value = true;
  globalGeneratingText.value = 'Generating flashcards...';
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
    isGlobalGenerating.value = false;
  }
};

const localGeminiKey = ref(geminiApiKey.value);
const saveGeminiKey = () => {
  setGeminiApiKey(localGeminiKey.value);
};

const selectedLocalModel = ref(localModelId.value);
const handleModelChange = () => {
  setLocalModelId(selectedLocalModel.value);
};

const isCurrentModelDownloaded = computed(() => {
  return downloadedModels.value.includes(localModelId.value);
});

const isDownloadingModel = isGlobalDownloadingModel;

const startLocalAiDownload = async () => {
  isDownloadingModel.value = true;
  try {
    await initLocalAiEngine();
  } catch (err: any) {
    if (err.message !== 'ALREADY_DOWNLOADING') {
      alert("Download failed: " + err.message);
    }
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


