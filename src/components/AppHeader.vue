<template>
  <!-- ===== GLOBAL STICKY HEADER ===== -->
  <header
    class="fixed top-0 left-0 right-0 z-[300] h-[64px] border-b transition-all duration-500"
    :class="isDarkMode
      ? 'bg-slate-900/60 border-slate-700/50 shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-2xl'
      : 'bg-white/70 border-slate-200/60 shadow-[0_8px_32px_rgba(0,0,0,0.04)] backdrop-blur-2xl'"
    style="-webkit-backdrop-filter: blur(24px);"
  >
    <div class="flex items-center h-full px-4 md:px-6 gap-3 md:gap-5 max-w-[1600px] mx-auto">

      <!-- ── LEFT: Brand + XP bar ── -->
      <div class="flex items-center gap-3 md:gap-5 shrink-0">

        <!-- Brand -->
        <div class="flex items-center gap-2.5 cursor-pointer group" @click="router.push('/tabs/dashboard')">
          <div class="relative w-8 h-8 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-all group-hover:-translate-y-0.5">
            <div class="absolute inset-0 bg-gradient-to-br from-indigo-500 to-violet-500 opacity-20 group-hover:opacity-40 transition-opacity"></div>
            <img src="/pwa-icon.svg" alt="Hypatia" class="w-full h-full object-cover relative z-10" />
          </div>
          <span class="hidden md:block text-[1.1rem] font-black tracking-tight bg-gradient-to-br from-indigo-500 via-violet-500 to-indigo-500 bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradient_4s_linear_infinite]">
            Hypatia
          </span>
        </div>

        <!-- XP Progress bar -->
        <div
          class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl cursor-default transition-colors border"
          :class="isDarkMode ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'"
          title="Your overall progress"
        >
          <span class="text-[0.9rem] leading-none drop-shadow-sm">⚡</span>
          <!-- Hidden on mobile, bigger on large screens -->
          <div class="hidden sm:block w-[80px] lg:w-[120px] h-2 rounded-full overflow-hidden shadow-inner" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
            <div
              class="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500 xp-fill relative"
              :style="{ width: progressPct + '%' }"
            >
              <div class="absolute inset-0 bg-white/20 w-full h-full"></div>
            </div>
          </div>
          <span class="text-[0.75rem] font-black text-indigo-600 dark:text-indigo-400 sm:min-w-[32px] text-right">{{ progressPct }}%</span>
        </div>
      </div>

      <!-- ── CENTER: Search bar ── -->
      <div
        class="flex-1 max-w-[480px] relative flex items-center gap-2.5 h-[42px] rounded-2xl border px-3 transition-all duration-300 min-w-0 shadow-sm"
        :class="[
          searchFocused
            ? 'border-indigo-500/40 shadow-[0_0_0_4px_rgba(99,102,241,0.15)] ' + (isDarkMode ? 'bg-slate-800/80' : 'bg-white')
            : 'border-slate-200 dark:border-slate-700/50 ' + (isDarkMode ? 'bg-slate-800/40 hover:bg-slate-800/60' : 'bg-slate-50 hover:bg-white')
        ]"
      >
        <!-- Search icon -->
        <svg class="shrink-0 transition-colors" :class="searchFocused ? 'text-indigo-500' : 'text-slate-400 dark:text-slate-500'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/>
        </svg>

        <input
          id="header-search"
          type="text"
          placeholder="Search topics, cards..."
          autocomplete="off"
          v-model="searchQuery"
          @focus="searchFocused = true"
          @blur="onSearchBlur"
          @keydown.esc="clearSearch"
          class="flex-1 bg-transparent border-none outline-none text-[0.95rem] font-semibold placeholder:font-medium min-w-0"
          :class="isDarkMode ? 'text-slate-50 placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'"
        />

        <button
          v-if="searchQuery"
          @click="clearSearch"
          class="flex items-center justify-center p-1 rounded-full opacity-60 hover:opacity-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border-none bg-transparent cursor-pointer"
          :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <!-- Search results dropdown -->
        <transition name="dropdown">
          <div
            v-if="searchFocused && searchQuery.length > 0"
            class="absolute top-[calc(100%+12px)] left-0 right-0 rounded-[20px] border overflow-hidden z-[9999] shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl"
            :class="isDarkMode ? 'bg-slate-800/95 border-slate-700/50' : 'bg-white/95 border-slate-200/80'"
          >
            <div v-if="searchResults.length === 0" class="px-5 py-6 text-[0.95rem] font-medium text-slate-500 dark:text-slate-400 text-center">
              No results for <strong class="text-slate-900 dark:text-white">"{{ searchQuery }}"</strong>
            </div>
            <template v-else>
              <div
                v-for="result in searchResults"
                :key="result.id"
                class="flex items-center gap-3.5 px-4 py-3 cursor-pointer transition-colors duration-200 border-none w-full text-left bg-transparent"
                :class="isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'"
                @mousedown.prevent="goToTopic()"
              >
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-[1.4rem] shadow-inner shrink-0">
                  {{ result.icon || '📚' }}
                </div>
                <div class="flex-1 flex flex-col gap-0.5">
                  <span class="text-[0.95rem] font-bold" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ result.title }}</span>
                  <span class="text-[0.75rem] font-medium text-slate-500 dark:text-slate-400">{{ result.cards?.length || 0 }} cards</span>
                </div>
                <div class="flex flex-col items-end">
                  <span class="text-[0.85rem] font-black" :style="{ color: pctColor(result.pct) }">{{ result.pct }}%</span>
                  <span class="text-[0.65rem] font-bold text-slate-400 uppercase tracking-wider">Mastery</span>
                </div>
              </div>
            </template>
          </div>
        </transition>
      </div>

      <!-- ── RIGHT: Action buttons ── -->
      <div class="flex items-center gap-2 md:gap-3 shrink-0 ml-auto">

        <!-- Today session chip (hidden on mobile) -->
        <div
          class="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-[0.85rem] font-bold cursor-default whitespace-nowrap shadow-sm border transition-all hover:scale-105"
          :class="isDarkMode ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-amber-50 text-amber-600 border-amber-200/50'"
          title="Today's session"
        >
          <span class="text-[1rem] drop-shadow-sm">🔥</span>
          <span>{{ currentStreak }}d</span>
          <span class="opacity-30 mx-0.5 font-normal">|</span>
          <span class="text-[0.8rem] opacity-90">{{ dueToday }} due</span>
        </div>


        <!-- ── Dark mode toggle ── -->
        <button
          id="header-theme-btn"
          class="flex items-center justify-center w-[40px] h-[40px] rounded-2xl border cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm"
          :class="isDarkMode ? 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
          :title="isDarkMode ? 'Switch to Light' : 'Switch to Dark'"
          @click="toggleTheme"
        >
          <transition name="spin-icon" mode="out-in">
            <svg v-if="isDarkMode" key="sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
            <svg v-else key="moon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </transition>
        </button>

        <!-- ── User avatar / profile ── -->
        <div class="relative">
          <button
            id="header-profile-btn"
            class="relative flex items-center justify-center w-10 h-10 border-[2.5px] cursor-pointer bg-gradient-to-br from-indigo-500 via-violet-500 to-indigo-600 shadow-[0_4px_12px_rgba(99,102,241,0.3)] overflow-hidden transition-transform duration-300 hover:scale-105 active:scale-95"
            style="border-radius: 14px;"
            :class="isDarkMode ? 'border-slate-800' : 'border-white'"
            title="Profile"
            @click.stop="togglePopover('profile')"
          >
            <span class="text-[0.95rem] font-black text-white drop-shadow-sm">{{ userName ? userName.charAt(0).toUpperCase() : 'H' }}</span>
          </button>

          <!-- Profile dropdown -->
          <transition name="dropdown">
            <div
              v-if="showProfile"
              class="absolute top-[calc(100%+10px)] right-0 min-w-[240px] rounded-2xl border overflow-hidden z-[9999] shadow-[0_20px_60px_rgba(0,0,0,0.16),0_4px_16px_rgba(0,0,0,0.08)]"
              :class="isDarkMode ? 'bg-slate-800 border-white/[0.07]' : 'bg-white border-black/[0.07]'"
              @click.stop
            >
              <!-- Profile hero -->
              <div class="flex items-center gap-3 px-3.5 pt-3.5 pb-2.5">
                <div class="w-12 h-12 overflow-hidden bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(99,102,241,0.4)] ring-2 ring-indigo-500/30" style="border-radius: 50%;">
                  <span class="text-xl font-extrabold text-white">{{ userName ? userName.charAt(0).toUpperCase() : 'H' }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <div class="text-[0.95rem] font-bold line-clamp-1" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ userName }}</div>
                    <button @click="editProfile" class="text-indigo-500 hover:text-indigo-600 bg-transparent border-none cursor-pointer p-1 -mr-1">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                    </button>
                  </div>
                  <div class="text-[0.74rem] text-slate-400 mt-0.5">{{ projects.length }} projects · {{ totalWordsInApp }} cards</div>
                </div>
              </div>
            </div>
          </transition>
        </div>

      </div>
    </div>

    <!-- Click-away overlay -->
    <div v-if="anyPopoverOpen" class="fixed inset-0 z-[298]" @click="closeAll"></div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';
import { useProjectsStore } from '@/store/projects';
import { useStatsStore } from '@/store/stats';
import { useModalStore } from '@/store/modal';

const router = useRouter();
const settingsStore = useSettingsStore();
const { isDarkMode, userName } = storeToRefs(settingsStore);
const { setThemeMode } = settingsStore;


const modalStore = useModalStore();
const { openModal } = modalStore;
const projectsStore = useProjectsStore();
const { projects } = storeToRefs(projectsStore);
const dbStore = useDatabaseStore();
const { topics } = storeToRefs(dbStore);
const statsStore = useStatsStore();
const { currentStreak, totalMastered, totalWordsInApp } = storeToRefs(statsStore);

// ── Search ──────────────────────────────────────────────────────────────
const searchQuery = ref('');
const searchFocused = ref(false);

const searchResults = computed(() => {
  if (!searchQuery.value.trim()) return [];
  const q = searchQuery.value.toLowerCase();
  return topics.value
    .filter((t: any) => t.title?.toLowerCase().includes(q))
    .slice(0, 6)
    .map((t: any) => {
      const total = t.cards?.length || 0;
      const learned = t.cards?.filter((c: any) => (c.learnedCount || 0) > 0).length || 0;
      return { ...t, pct: total === 0 ? 0 : Math.round((learned / total) * 100) };
    });
});

const clearSearch = () => { searchQuery.value = ''; };
const onSearchBlur = () => { setTimeout(() => { searchFocused.value = false; }, 150); };
const goToTopic = () => {
  clearSearch();
  searchFocused.value = false;
  router.push('/tabs/library');
};
const pctColor = (pct: number) => {
  if (pct >= 80) return '#10b981';
  if (pct >= 40) return '#6366f1';
  return '#94a3b8';
};

// ── Progress ──────────────────────────────────────────────────────────────
const progressPct = computed(() => {
  if (totalWordsInApp.value === 0) return 0;
  return Math.round((totalMastered.value / totalWordsInApp.value) * 100);
});

// ── Due today ─────────────────────────────────────────────────────────────
const dueToday = computed(() => {
  let count = 0;
  for (const topic of topics.value) {
    if (topic.cards) {
      for (const card of topic.cards as any[]) {
        if ((card.learnedCount || 0) < 3) count++;
      }
    }
  }
  return Math.min(count, 999);
});



// ── Theme ─────────────────────────────────────────────────────────────────
const toggleTheme = () => setThemeMode(isDarkMode.value ? 'light' : 'dark');

// ── Popovers ──────────────────────────────────────────────────────────────
const showCalendar      = ref(false);
const showProfile       = ref(false);

const anyPopoverOpen = computed(() =>
  showCalendar.value || showProfile.value
);

type PopoverKey = 'calendar' | 'profile';
const popoverMap: Record<PopoverKey, typeof showCalendar> = {
  calendar: showCalendar,
  profile: showProfile,
};

const closeAll = () => {
  showCalendar.value = false;
  showProfile.value = false;
};

const editProfile = async () => {
  closeAll();
  const res = await openModal({
    title: 'Edit Profile',
    confirmText: 'Save',
    fields: [
      { key: 'name', label: 'Name', placeholder: 'Enter your name', required: true, value: userName.value }
    ]
  });
  if (res && typeof res.name === 'string') {
    userName.value = res.name.trim() || 'Hypatia User';
  }
};

const togglePopover = (key: PopoverKey) => {
  const current = popoverMap[key].value;
  closeAll();
  popoverMap[key].value = !current;
};


</script>

<style scoped>
/* XP bar glow — not expressible in Tailwind */
.xp-fill {
  transition: width 0.9s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 0 8px rgba(99, 102, 241, 0.6);
}



/* Dropdown transition */
.dropdown-enter-active { transition: opacity 0.18s ease, transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1); }
.dropdown-leave-active { transition: opacity 0.12s ease, transform 0.12s ease; }
.dropdown-enter-from   { opacity: 0; transform: translateY(-6px) scale(0.97); }
.dropdown-leave-to     { opacity: 0; transform: translateY(-4px) scale(0.97); }

/* Sun/moon spin transition */
.spin-icon-enter-active { transition: opacity 0.2s, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); }
.spin-icon-leave-active { transition: opacity 0.15s, transform 0.15s ease; }
.spin-icon-enter-from   { opacity: 0; transform: rotate(-90deg) scale(0.6); }
.spin-icon-leave-to     { opacity: 0; transform: rotate(90deg) scale(0.6); }
</style>
