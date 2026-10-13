<template>
  <div class="absolute inset-0 flex flex-col items-center justify-center pt-[clamp(60px,8vh,80px)] px-[clamp(16px,4vw,32px)] pb-[clamp(24px,5vh,40px)] bg-slate-50 dark:bg-slate-900 font-sans box-border transition-colors duration-300 overflow-hidden" :class="{ dark: isDarkMode }">
    
    <!-- Loading State -->
    <div v-if="!isDbReady" class="flex flex-col items-center justify-center gap-4 text-slate-500 dark:text-slate-400 font-semibold h-full w-full">
      <div class="w-10 h-10 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-600 dark:border-t-indigo-400 !rounded-full animate-spin"></div>
      <p>Loading Database...</p>
    </div>

    <template v-else>
      <div class="absolute top-6 left-5 right-5 flex justify-between items-start gap-4 z-50 pointer-events-none [&>*]:pointer-events-auto">
        <!-- Top Bar -->
        <div class="flex items-center gap-3 shrink-0">
          <button class="relative bg-white dark:bg-slate-800 w-12 h-12 !rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] transition-all duration-300 hover:-translate-x-1 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-[0_15px_35px_rgba(79,70,229,0.25)] dark:hover:shadow-[0_15px_30px_rgba(129,140,248,0.25)]" @click="goHome">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          </button>
          
          <div class="flex gap-2 items-center">
            <button class="relative bg-white dark:bg-slate-800 w-12 h-12 !rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] transition-all duration-300 hover:rotate-12 hover:scale-105 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-[0_15px_35px_rgba(79,70,229,0.25)] dark:hover:shadow-[0_15px_30px_rgba(129,140,248,0.25)]" title="Filter Cards" @click="showFilterMenu = true">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              <div class="absolute top-0 right-0 w-3 h-3 bg-indigo-500 !rounded-full border-2 border-white dark:border-slate-800" v-if="activeStatusFilter.length > 0 || activeTagFilter.length > 0"></div>
            </button>
            <button class="relative bg-white dark:bg-slate-800 w-12 h-12 !rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] transition-all duration-300 hover:-rotate-12 hover:scale-105 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-[0_15px_35px_rgba(79,70,229,0.25)] dark:hover:shadow-[0_15px_30px_rgba(129,140,248,0.25)]" title="Sort Cards" @click="showSortMenu = true">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M6 12h12m-9 6h6"/></svg>
              <div class="absolute top-0 right-0 w-3 h-3 bg-indigo-500 !rounded-full border-2 border-white dark:border-slate-800" v-if="globalCardSort !== 'default'"></div>
            </button>
          </div>
        </div>

        <div class="flex flex-row justify-end items-center gap-2 flex-wrap flex-1">
          <!-- Progress Badge (Views) -->
          <div class="bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 py-1.5 px-4 !rounded-full text-sm font-semibold flex items-center gap-1">
            👁️ Views: {{ currentCard?.learnedCount || 0 }}
          </div>
        </div>
      </div>

      <!-- Filter Menu Overlay -->
      <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center animate-[fadeIn_0.2s_ease-out]" v-if="showFilterMenu" @click="showFilterMenu = false">
        <div class="bg-white dark:bg-slate-800 rounded-2xl w-11/12 max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[80vh] animate-[slideUp_0.3s_ease-out]" @click.stop>
          <div class="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <h3 class="m-0 text-lg font-bold text-slate-800 dark:text-slate-100">Filter Cards</h3>
            <button class="w-8 h-8 flex items-center justify-center !rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-300 dark:hover:bg-slate-600 hover:text-slate-700 dark:hover:text-slate-200" @click="showFilterMenu = false">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto" v-if="showFilterMenu">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 mt-0">Study Status</h4>
            <div class="flex flex-col gap-2">
              <button class="w-full text-left px-4 py-3 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400': activeStatusFilter.length === 0 }" @click="toggleStatusFilter('all')">
                All Cards
              </button>
              <button class="w-full text-left px-4 py-3 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400': activeStatusFilter.includes('not_learned') }" @click="toggleStatusFilter('not_learned')">
                Not Learned
              </button>
              <button class="w-full text-left px-4 py-3 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400': activeStatusFilter.includes('learned') }" @click="toggleStatusFilter('learned')">
                Learned
              </button>
            </div>

            <template v-if="availableTags.length > 0">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 mt-6">Tags</h4>
              <div class="flex flex-wrap gap-2">
                <button class="px-4 py-2 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-500 text-white border-transparent': activeTagFilter.length === 0 }" @click="activeTagFilter = []">
                  All Tags
                </button>
                <button v-for="tag in availableTags" :key="tag" class="px-4 py-2 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-500 text-white border-transparent': activeTagFilter.includes(tag) }" @click="toggleTagFilter(tag)">
                  #{{ tag }}
                </button>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- Sort Menu Overlay -->
      <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center animate-[fadeIn_0.2s_ease-out]" v-if="showSortMenu" @click="showSortMenu = false">
        <div class="bg-white dark:bg-slate-800 rounded-2xl w-11/12 max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[80vh] animate-[slideUp_0.3s_ease-out]" @click.stop>
          <div class="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <h3 class="m-0 text-lg font-bold text-slate-800 dark:text-slate-100">Sort Cards</h3>
            <button class="w-8 h-8 flex items-center justify-center !rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-300 dark:hover:bg-slate-600 hover:text-slate-700 dark:hover:text-slate-200" @click="showSortMenu = false">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto" v-if="showSortMenu">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 mt-0">Sort By</h4>
            <div class="flex flex-col gap-2">
              <button class="w-full text-left px-4 py-3 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400': globalCardSort === 'default' }" @click="setSortMode('default')">
                Default Order
              </button>
              <button class="w-full text-left px-4 py-3 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400': globalCardSort === 'learn_status' }" @click="setSortMode('learn_status')">
                Least Viewed First
              </button>
              <button class="w-full text-left px-4 py-3 !rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all hover:border-indigo-300 dark:hover:border-indigo-700" :class="{ 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400': globalCardSort === 'most_views' }" @click="setSortMode('most_views')">
                Most Viewed First
              </button>
            </div>
          </div>
        </div>
      </div>

      <template v-if="topicCards.length > 0 && currentCard">
        <!-- The Card -->
        <div class="w-full max-w-[600px] flex-1 max-h-[70vh] mt-4 overflow-visible shrink-0" style="perspective: 1600px;">
          <div class="relative w-full h-full z-10 origin-bottom touch-pan-y" 
              :style="swipeStyle"
              @touchstart="handleTouchStart"
              @touchmove="handleTouchMove"
              @touchend="handleTouchEnd"
              @mousedown="handleMouseDown"
              @mousemove="handleMouseMove"
              @mouseup="handleMouseUp"
              @mouseleave="handleMouseLeave">

            <div class="w-full h-full relative cursor-pointer [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:-translate-y-1" :class="{ '[transform:rotateY(180deg)] hover:[transform:rotateY(180deg)_translateY(-5px)]': isFlipped }" @click="flipCard">
              
              <!-- Front -->
              <div class="absolute w-full h-full [backface-visibility:hidden] rounded-[32px] shadow-[0_24px_48px_rgba(99,102,241,0.15),0_12px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_24px_48px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.05)] border border-white/80 dark:border-slate-700/50 flex flex-col overflow-hidden bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 items-center justify-center">
                <div class="flex flex-col items-center gap-4" v-if="currentCard.type !== 'standard'">
                  <div class="flex items-center gap-3" :dir="frontLanguage === 'ar' ? 'rtl' : 'ltr'">
                    <h2 class="text-[clamp(1.8rem,6vw,2.8rem)] font-extrabold text-slate-800 dark:text-slate-100 m-0 text-center tracking-tight drop-shadow-sm">{{ currentCard.words?.[frontLanguage] }}</h2>
                    <button class="bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 text-indigo-600 dark:text-indigo-400 border-none !rounded-full w-12 h-12 flex items-center justify-center cursor-pointer shadow-sm transition-all hover:scale-110 hover:shadow-md" @click.stop="playAudio(currentCard.words?.[frontLanguage] || '', frontLanguage)" title="Listen">
                      <svg class="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                    </button>
                  </div>
                </div>
                <div class="flex items-center justify-center p-10 h-full w-full text-center box-border" v-else>
                  <h2 class="text-[clamp(1.4rem,5vw,2.2rem)] font-bold text-slate-800 dark:text-slate-100 leading-tight m-0">{{ currentCard.front }}</h2>
                </div>
              </div>

              <!-- Back -->
              <div class="absolute w-full h-full [backface-visibility:hidden] rounded-[32px] shadow-[0_24px_48px_rgba(99,102,241,0.15),0_12px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_24px_48px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.05)] border border-white/80 dark:border-slate-700/50 flex flex-col overflow-hidden bg-gradient-to-br from-white to-green-50/50 dark:from-slate-800 dark:to-slate-900 [transform:rotateY(180deg)]">
                <div class="px-[clamp(16px,4vw,28px)] py-[clamp(20px,5vw,32px)] w-full h-full overflow-y-auto box-border flex flex-col gap-7" v-if="currentCard.type !== 'standard'">
                  <div v-if="backLanguages.length === 0" class="text-slate-400 dark:text-slate-500 text-center my-auto font-medium">
                    Select languages in settings
                  </div>
                  <template v-for="lang in backLanguages" :key="lang">
                    <div v-if="currentCard.words && currentCard.words[lang]" class="flex flex-col gap-2.5 pb-6 border-b border-slate-200 dark:border-slate-700/50 last:border-b-0 last:pb-0">
                      <span class="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 py-1.5 px-3.5 !rounded-full self-start tracking-wide uppercase shadow-sm rtl:self-end">{{ getLanguageName(lang) }}</span>
                      <div class="flex items-center gap-3" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
                        <h3 class="text-[clamp(1.25rem,4.5vw,1.8rem)] font-semibold text-slate-800 dark:text-slate-100 m-0">
                          {{ currentCard.words[lang] }}
                        </h3>
                        <button class="bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 text-indigo-600 dark:text-indigo-400 border-none !rounded-full w-9 h-9 flex items-center justify-center cursor-pointer shadow-sm transition-all hover:scale-110 hover:shadow-md" @click.stop="playAudio(currentCard.words[lang], lang)" title="Listen">
                          <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                        </button>
                      </div>
                      <div v-if="currentCard.examples && currentCard.examples[lang]" class="flex items-start gap-3 justify-between" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
                        <p class="text-[clamp(0.95rem,3.5vw,1.2rem)] text-slate-500 dark:text-slate-400 m-0 leading-relaxed flex-1">
                          <span v-for="(wordObj, index) in tokenizeSentence(currentCard.examples[lang])" 
                                :key="index"
                                class="cursor-pointer transition-all duration-200 rounded inline-block whitespace-pre-wrap hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400"
                                @click.stop="translateWord(wordObj.cleanWord, lang)"
                                title="Translate Word">{{ wordObj.original }}</span>
                        </p>
                        <button class="bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 text-indigo-600 dark:text-indigo-400 border-none !rounded-full w-7 h-7 shrink-0 mt-0.5 flex items-center justify-center cursor-pointer shadow-sm transition-all hover:scale-110 hover:shadow-md" @click.stop="playAudio(currentCard.examples[lang], lang)" title="Listen to example">
                          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                        </button>
                      </div>
                      <button class="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-dashed border-purple-500/30 !rounded-full py-2 px-3 text-sm font-semibold cursor-pointer flex items-center justify-center w-full mt-2 transition-all hover:bg-purple-500/20 hover:border-solid disabled:opacity-70 disabled:cursor-not-allowed" @click.stop="generateAiExample(lang)" :disabled="isGlobalGenerating">
                        <span v-if="isGlobalGenerating" class="w-4 h-4 border-2 border-purple-500/20 border-t-purple-500 !rounded-full animate-spin"></span>
                        <span v-else>✨ Give me another example</span>
                      </button>
                    </div>
                  </template>
                </div>
                <div class="flex items-center justify-center p-10 h-full w-full text-center box-border" v-else>
                  <h3 class="text-[clamp(1.2rem,4vw,1.8rem)] font-semibold text-slate-800 dark:text-slate-100 leading-tight m-0">{{ currentCard.back }}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Navigation -->
        <div class="flex items-center justify-center gap-[clamp(16px,4vw,32px)] mt-[clamp(24px,5vh,48px)]">
          <button class="bg-white dark:bg-slate-800 border-none w-14 h-14 !rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(79,70,229,0.25)] hover:bg-indigo-600 hover:text-white disabled:text-slate-300 dark:disabled:text-slate-600 disabled:shadow-none disabled:bg-slate-100 dark:disabled:bg-slate-800/50 disabled:cursor-not-allowed disabled:transform-none" @click="previousCard" :disabled="currentIndex === 0">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          
          <div class="text-base font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
            {{ currentIndex + 1 }} of {{ topicCards.length }}
          </div>
          
          <button class="bg-white dark:bg-slate-800 border-none w-14 h-14 !rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(79,70,229,0.25)] hover:bg-indigo-600 hover:text-white disabled:text-slate-300 dark:disabled:text-slate-600 disabled:shadow-none disabled:bg-slate-100 dark:disabled:bg-slate-800/50 disabled:cursor-not-allowed disabled:transform-none" @click="nextCard" :disabled="currentIndex === topicCards.length - 1">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>

        <!-- Secondary Actions -->
        <div class="flex flex-row justify-center items-center gap-[clamp(16px,4vw,32px)] w-full mt-[clamp(16px,3vh,24px)]">
          <button class="bg-white dark:bg-slate-800 border-none w-14 h-14 !rounded-full flex items-center justify-center text-blue-500 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(59,130,246,0.25)] hover:bg-blue-500 hover:text-white" @click="editCurrentCard" title="Edit Card">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button class="bg-red-50 dark:bg-red-900/15 border-none w-14 h-14 !rounded-full flex items-center justify-center text-red-500 dark:text-red-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(239,68,68,0.25)] hover:bg-red-500 hover:text-white dark:hover:bg-red-500 dark:hover:text-white" @click="handleDeleteCard" title="Delete Card">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
          <button v-if="(currentCard.learnedCount || 0) > 0" class="bg-amber-50 dark:bg-amber-900/15 border-none w-14 h-14 !rounded-full flex items-center justify-center text-amber-500 dark:text-amber-400 shadow-[0_10px_25px_rgba(79,70,229,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(245,158,11,0.25)] hover:bg-amber-500 hover:text-white dark:hover:bg-amber-500 dark:hover:text-white" @click="resetLearned" title="Reset Views">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
        </div>
      </template>
      
      <!-- Empty State / Caught Up -->
      <template v-else>
        <div class="flex flex-col items-center justify-center h-[60vh] text-center text-slate-500 dark:text-slate-400">
          <svg class="w-16 h-16 text-emerald-500 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          <h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">You're all caught up!</h2>
          <p class="text-base max-w-[80%] mb-2">No cards matched your current filter.</p>
          
          <div class="flex flex-col gap-2 w-full max-w-[250px] mt-4">
            <button class="bg-indigo-500 text-white border-none !rounded-full py-3 px-6 text-base font-semibold cursor-pointer transition-all duration-200 shadow-[0_4px_12px_rgba(99,102,241,0.3)] hover:-translate-y-0.5 hover:shadow-[0_8px_16px_rgba(99,102,241,0.4)]" @click="goHome">
              Return Home
            </button>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>


<script setup lang="ts">
import { getErrorMessage } from '@/utils/error';
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';
import { generateExampleSentence } from '@/services/ai';
import { useUIStore } from '@/store/ui';
import { registerPlugin } from '@capacitor/core';

const TranslateIntent = registerPlugin<any>('TranslateIntent');

const route = useRoute();
const settingsStore = useSettingsStore();
const { frontLanguage, backLanguages, isDarkMode, aiMode, geminiApiKey, globalCardFilter, globalCardSort } = storeToRefs(settingsStore);
const { setGlobalCardSort, availableLanguages } = settingsStore;

const router = useRouter();

const uiStore = useUIStore();
const dbStore = useDatabaseStore();
const { isDbReady } = storeToRefs(dbStore);
const { loadDatabase, getCardsByTopic, updateCard, deleteCard } = dbStore;
const { isGlobalGenerating, globalGeneratingText } = storeToRefs(uiStore);

const currentIndex = ref(0);
const isFlipped = ref(false);

// Swipe State
const isDragging = ref(false);
const isScrolling = ref(false);
const dragAxisLocked = ref(false);
const canScrollUp = ref(false);
const canScrollDown = ref(false);

const dragStartX = ref(0);
const dragStartY = ref(0);
const dragCurrentX = ref(0);
const dragCurrentY = ref(0);
const dragDistanceX = computed(() => dragCurrentX.value - dragStartX.value);
const dragDistanceY = computed(() => dragCurrentY.value - dragStartY.value);
const SWIPE_THRESHOLD = 120;

const swipeStyle = computed(() => {
  if (!isDragging.value && dragDistanceX.value === 0 && dragDistanceY.value === 0) return {
    transition: 'transform 0.6s ease-out'
  };
  const x = dragDistanceX.value;
  const y = dragDistanceY.value;
  const rotation = x * 0.05;
  return {
    transform: `translate(${x}px, ${y}px) rotate(${rotation}deg)`,
    transition: isDragging.value ? 'none' : 'transform 0.6s ease-out'
  };
});



const startDrag = (clientX: number, clientY: number, e?: Event) => {
  isDragging.value = true;
  isScrolling.value = false;
  dragAxisLocked.value = false;
  canScrollUp.value = false;
  canScrollDown.value = false;
  
  dragStartX.value = clientX;
  dragStartY.value = clientY;
  dragCurrentX.value = clientX;
  dragCurrentY.value = clientY;

  // Smart boundary detection for scroll vs swipe
  if (e && e.target) {
    let el = e.target as HTMLElement;
    while (el && el !== document.body && !el.classList.contains('swipe-wrapper')) {
      if (el.scrollHeight > el.clientHeight) {
        const style = window.getComputedStyle(el);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
           if (el.scrollTop > 0) canScrollUp.value = true;
           if (el.scrollTop + el.clientHeight < el.scrollHeight - 1) canScrollDown.value = true;
           break;
        }
      }
      el = el.parentElement as HTMLElement;
    }
  }
};

const moveDrag = (clientX: number, clientY: number, e?: Event) => {
  if (!isDragging.value || isScrolling.value) return;
  
  const dx = clientX - dragStartX.value;
  const dy = clientY - dragStartY.value;

  // Determine gesture intent in the first 10 pixels of movement
  if (!dragAxisLocked.value) {
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      if (Math.abs(dy) > Math.abs(dx)) {
        // Vertical movement
        if ((dy > 0 && canScrollUp.value) || (dy < 0 && canScrollDown.value)) {
          // Content is scrollable in this direction -> allow native scrolling, cancel swipe
          isScrolling.value = true;
          isDragging.value = false;
          dragCurrentX.value = dragStartX.value;
          dragCurrentY.value = dragStartY.value;
          return;
        } else {
          // Content is NOT scrollable in this direction -> lock into vertical swipe!
          dragAxisLocked.value = true;
        }
      } else {
        // Dominant horizontal movement -> lock into swipe gesture
        dragAxisLocked.value = true;
      }
    }
  }

  // Prevent vertical scrolling if locked into a horizontal swipe
  if (dragAxisLocked.value && e && typeof e.preventDefault === 'function' && e.cancelable) {
    e.preventDefault();
  }

  dragCurrentX.value = clientX;
  dragCurrentY.value = clientY;
};

const endDrag = () => {
  if (isScrolling.value) {
    isScrolling.value = false;
    return;
  }
  if (!isDragging.value) return;
  isDragging.value = false;
  if (dragDistanceX.value > SWIPE_THRESHOLD) {
    dragCurrentX.value = dragStartX.value + 800; // Fly right
    nextCard();
    setTimeout(() => resetSwipePosition(), 500);
  } else if (dragDistanceX.value < -SWIPE_THRESHOLD) {
    dragCurrentX.value = dragStartX.value - 800; // Fly left
    previousCard();
    setTimeout(() => resetSwipePosition(), 500);
  } else {
    dragStartX.value = 0;
    dragCurrentX.value = 0;
    dragStartY.value = 0;
    dragCurrentY.value = 0;
  }
};

const resetSwipePosition = () => {
  isDragging.value = true; // disable transition
  dragStartX.value = 0;
  dragCurrentX.value = 0;
  dragStartY.value = 0;
  dragCurrentY.value = 0;
  setTimeout(() => {
    isDragging.value = false; // re-enable transition
  }, 50);
};



const handleTouchStart = (e: TouchEvent) => startDrag(e.touches[0].clientX, e.touches[0].clientY, e);
const handleTouchMove = (e: TouchEvent) => moveDrag(e.touches[0].clientX, e.touches[0].clientY, e);
const handleTouchEnd = () => endDrag();

const handleMouseDown = (e: MouseEvent) => startDrag(e.clientX, e.clientY, e);
const handleMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY, e);
const handleMouseUp = () => endDrag();
const handleMouseLeave = () => { if (isDragging.value) endDrag(); };

const topicId = computed(() => route.params.id as string);

const showFilterMenu = ref(false);
const showSortMenu = ref(false);

// const isGeneratingAi = ref<Record<string, boolean>>({}); // removed for global state

const generateAiExample = async (lang: string) => {
  if (aiMode.value === 'cloud' && !geminiApiKey.value) {
    alert("Please set your Gemini API Key in Settings first.");
    return;
  }
  if (isGlobalGenerating.value) return;
  if (!currentCard.value || !currentCard.value.words) return;
  try {
    isGlobalGenerating.value = true;
    globalGeneratingText.value = 'Generating example...';
    const word = currentCard.value.words[lang];
    const oldExample = currentCard.value.examples?.[lang] || '';
    
    const newSentence = await generateExampleSentence(word, lang, oldExample);
    
    if (newSentence) {
      const updatedCard = { ...currentCard.value } as any;
      if (!updatedCard.examples) updatedCard.examples = {};
      updatedCard.examples[lang] = newSentence;
      await updateCard(topicId.value, updatedCard as import('@/types/models').Card);
      // UI updates reactively
    }
  } catch (err: unknown) {
    alert("Failed to generate example: " + getErrorMessage(err));
  } finally {
    isGlobalGenerating.value = false;
  }
};

const setSortMode = (mode: string) => {
  setGlobalCardSort(mode);
  showSortMenu.value = false;
};

const rawTopicCards = computed(() => {
  if (!isDbReady.value) return [];
  return getCardsByTopic(topicId.value);
});


  




const safeParseLocal = (key: string, fallback: string[]) => {
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    } catch (_e) {
      // ignore parse error
    }
  }
  return fallback;
};

const activeTagFilter = ref<string[]>(safeParseLocal('activeTagFilter', []));
const activeStatusFilter = ref<string[]>(
  safeParseLocal('activeStatusFilter', ['not_learned', 'learned'].includes(globalCardFilter.value) ? [globalCardFilter.value] : [])
);


watch(activeTagFilter, (newVal) => localStorage.setItem('activeTagFilter', JSON.stringify(newVal)), { deep: true });
watch(activeStatusFilter, (newVal) => localStorage.setItem('activeStatusFilter', JSON.stringify(newVal)), { deep: true });


const toggleStatusFilter = (status: string) => {
  if (status === 'all') {
    activeStatusFilter.value = [];
    return;
  }
  if (activeStatusFilter.value.includes(status)) {
    activeStatusFilter.value = activeStatusFilter.value.filter(s => s !== status);
  } else {
    activeStatusFilter.value.push(status);
  }
};



const toggleTagFilter = (tag: string) => {
  if (activeTagFilter.value.includes(tag)) {
    activeTagFilter.value = activeTagFilter.value.filter(t => t !== tag);
  } else {
    activeTagFilter.value.push(tag);
  }
};

const availableTags = computed(() => {
  const tags = new Set<string>();
  rawTopicCards.value.forEach((c: any) => {
    if (c.tags && Array.isArray(c.tags)) {
      c.tags.forEach((t: string) => tags.add(t));
    }
  });
  return Array.from(tags).sort();
});

const topicCards = computed(() => {
  let cards = [...rawTopicCards.value];
  
  if (activeStatusFilter.value.length > 0) {
    cards = cards.filter((c: any) => {
      let match = false;
      if (activeStatusFilter.value.includes('not_learned') && (!c.learnedCount || c.learnedCount === 0)) match = true;
      if (activeStatusFilter.value.includes('learned') && c.learnedCount && c.learnedCount > 0) match = true;
      return match;
    });
  }

  if (activeTagFilter.value.length > 0) {
    cards = cards.filter((c: any) => c.tags && c.tags.some((t: string) => activeTagFilter.value.includes(t)));
  }
  
  if (globalCardSort.value === 'learn_status') {
    cards.sort((a: any, b: any) => {
      const aLearned = a.learnedCount || 0;
      const bLearned = b.learnedCount || 0;
      return aLearned - bLearned; // Lowest learned count first
    });
  } else if (globalCardSort.value === 'most_views') {
    cards.sort((a: any, b: any) => {
      const aLearned = a.learnedCount || 0;
      const bLearned = b.learnedCount || 0;
      return bLearned - aLearned; // Highest learned count first
    });
  }

  return cards;
});

watch(globalCardFilter, (newVal) => {
  activeStatusFilter.value = ['not_learned', 'learned'].includes(newVal) ? [newVal] : [];
  
  currentIndex.value = 0;
  isFlipped.value = false;
});

watch(globalCardSort, () => {
  currentIndex.value = 0;
  isFlipped.value = false;
});

const currentCard = computed(() => {
  if (topicCards.value.length === 0) return null;
  return topicCards.value[currentIndex.value];
});

let viewTimeout: any = null;
const recordView = async () => {
  if (currentCard.value) {
    const card = { ...currentCard.value };
    card.learnedCount = (card.learnedCount || 0) + 1;
    await updateCard(topicId.value, card);
  }
};

watch(currentIndex, () => {
  if (viewTimeout) clearTimeout(viewTimeout);
  // Auto-record view after 500ms of staying on the card
  viewTimeout = setTimeout(() => {
    recordView();
  }, 500);
});

onMounted(() => {
  if (!isDbReady.value) {
    loadDatabase();
  }
  // Record view for the first card on mount
  setTimeout(() => {
    recordView();
  }, 1000);
});

const handleDeleteCard = async () => {
  if (!currentCard.value) return;
  if (confirm('Are you sure you want to permanently delete this card?')) {
    await deleteCard(topicId.value, currentCard.value.id);
    if (currentIndex.value >= topicCards.value.length) {
      currentIndex.value = Math.max(0, topicCards.value.length - 1);
    }
  }
};

const resetLearned = async () => {
  if (currentCard.value) {
    const updatedCard = { ...currentCard.value } as any;
    updatedCard.learnedCount = 0;
    await updateCard(topicId.value, updatedCard as import('@/types/models').Card);
  }
};

const goHome = () => {
  router.push('/home');
};

const editCurrentCard = () => {
  if (currentCard.value) {
    router.push(`/edit-card/${topicId.value}/${currentCard.value.id}`);
  }
};

const getLanguageName = (code: string) => {
  const lang = availableLanguages.find(l => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};

const playAudio = (text: string, lang: string) => {
  if (!text) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.85; // slightly slower for learners
  window.speechSynthesis.speak(utterance);
};

const tokenizeSentence = (sentence: string) => {
  if (!sentence) return [];
  return sentence.split(' ').map(word => {
    return {
      original: word + ' ',
      cleanWord: word.replace(/[.,!?()[\]{}"'؛،؟]/g, '').trim()
    };
  });
};

const translateWord = async (word: string, sourceLang: string) => {
  if (!word.trim()) return;
  const targetLang = frontLanguage.value;
  
  try {
    // Attempt to open the native Android floating translation window
    await TranslateIntent.processText({ text: word });
  } catch (e) {
    // Fallback to web browser if plugin fails or if running on web
    const url = `https://translate.google.com/m?sl=${sourceLang}&tl=${targetLang}&q=${encodeURIComponent(word)}`;
    window.open(url, '_blank');
  }
};

const flipCard = () => {
  isFlipped.value = !isFlipped.value;
};

const nextCard = () => {
  if (currentIndex.value < topicCards.value.length - 1) {
    isFlipped.value = false;
    setTimeout(() => { currentIndex.value++; }, 150);
  }
};

const previousCard = () => {
  if (currentIndex.value > 0) {
    isFlipped.value = false;
    setTimeout(() => { currentIndex.value--; }, 150);
  }
};


</script>
