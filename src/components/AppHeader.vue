<template>
  <!-- ===== GLOBAL STICKY HEADER ===== -->
  <header
    class="fixed top-0 left-0 right-0 z-[300] h-[60px] border-b transition-all duration-300"
    :class="isDarkMode
      ? 'bg-slate-950/90 border-white/[0.06] shadow-[0_1px_24px_rgba(0,0,0,0.3)] backdrop-blur-xl'
      : 'bg-white/88 border-black/[0.06] shadow-[0_1px_24px_rgba(0,0,0,0.06)] backdrop-blur-xl'"
    style="backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);"
  >
    <div class="flex items-center h-full px-5 gap-3 max-w-[1600px] mx-auto">

      <!-- ── LEFT: Brand + XP bar ── -->
      <div class="flex items-center gap-4 shrink-0">

        <!-- Brand (hidden below 1100px) -->
        <div class="hidden xl:flex items-center gap-2">
          <img src="/pwa-icon.svg" alt="Hypatia" class="w-7 h-7 rounded-lg" />
          <span class="text-base font-extrabold tracking-tight bg-gradient-to-br from-indigo-500 to-indigo-400 bg-clip-text text-transparent">
            Hypatia
          </span>
        </div>

        <!-- XP Progress bar -->
        <div
          class="flex items-center gap-1.5 px-2.5 py-1 rounded-full cursor-default"
          :class="isDarkMode ? 'bg-indigo-500/[0.13]' : 'bg-indigo-500/[0.08]'"
          title="Your overall progress"
        >
          <span class="text-sm leading-none">⚡</span>
          <div class="w-20 sm:w-[80px] h-1.5 rounded-full bg-indigo-500/20 overflow-hidden">
            <div
              class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-400 xp-fill"
              :style="{ width: progressPct + '%' }"
            ></div>
          </div>
          <span class="text-[0.74rem] font-bold text-indigo-500 min-w-[28px] text-right">{{ progressPct }}%</span>
        </div>
      </div>

      <!-- ── CENTER: Search bar ── -->
      <div
        class="flex-1 max-w-[440px] relative flex items-center gap-2 h-[38px] rounded-xl border-[1.5px] px-2.5 transition-all duration-200"
        :class="[
          searchFocused
            ? 'border-indigo-500/50 shadow-[0_0_0_3px_rgba(99,102,241,0.10)] ' + (isDarkMode ? 'bg-slate-950' : 'bg-white')
            : 'border-transparent ' + (isDarkMode ? 'bg-slate-800' : 'bg-slate-100')
        ]"
      >
        <!-- Search icon -->
        <svg class="text-slate-400 shrink-0" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2">
          <circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/>
        </svg>

        <input
          id="header-search"
          type="text"
          placeholder="Search cards, topics…"
          autocomplete="off"
          v-model="searchQuery"
          @focus="searchFocused = true"
          @blur="onSearchBlur"
          @keydown.esc="clearSearch"
          class="flex-1 bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400"
          :class="isDarkMode ? 'text-slate-100 placeholder:text-slate-500' : 'text-slate-900'"
        />

        <button
          v-if="searchQuery"
          @click="clearSearch"
          class="flex items-center justify-center p-0.5 rounded opacity-60 hover:opacity-100 transition-opacity border-none bg-transparent cursor-pointer"
          :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <!-- Search results dropdown -->
        <transition name="dropdown">
          <div
            v-if="searchFocused && searchQuery.length > 0"
            class="absolute top-[calc(100%+8px)] left-0 right-0 rounded-2xl border overflow-hidden z-[9999] shadow-[0_20px_50px_rgba(0,0,0,0.15)]"
            :class="isDarkMode ? 'bg-slate-800 border-white/[0.07]' : 'bg-white border-black/[0.07]'"
          >
            <div v-if="searchResults.length === 0" class="px-4 py-4 text-sm text-slate-400 text-center">
              No results for "<strong>{{ searchQuery }}</strong>"
            </div>
            <template v-else>
              <div
                v-for="result in searchResults"
                :key="result.id"
                class="flex items-center gap-2.5 px-3.5 py-2.5 cursor-pointer transition-colors duration-100 border-none w-full text-left bg-transparent"
                :class="isDarkMode ? 'hover:bg-slate-950' : 'hover:bg-slate-50'"
                @mousedown.prevent="goToTopic(result)"
              >
                <span class="text-xl w-7 text-center">{{ result.icon || '📚' }}</span>
                <div class="flex-1 flex flex-col gap-px">
                  <span class="text-sm font-semibold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-900'">{{ result.title }}</span>
                  <span class="text-[0.73rem] text-slate-400">{{ result.cards?.length || 0 }} cards</span>
                </div>
                <span class="text-[0.8rem] font-bold" :style="{ color: pctColor(result.pct) }">{{ result.pct }}%</span>
              </div>
            </template>
          </div>
        </transition>
      </div>

      <!-- ── RIGHT: Action buttons ── -->
      <div class="flex items-center gap-1.5 shrink-0 ml-auto">

        <!-- Today session chip (hidden on mobile) -->
        <div
          class="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-full text-[0.8rem] font-bold cursor-default whitespace-nowrap"
          :class="isDarkMode ? 'bg-amber-400/10 text-amber-400' : 'bg-amber-400/10 text-amber-700'"
          title="Today's session"
        >
          <span class="text-[0.9rem]">🔥</span>
          <span>{{ currentStreak }}d</span>
          <span class="opacity-40 mx-0.5">·</span>
          <span class="text-[0.76rem] opacity-85">{{ dueToday }} due</span>
        </div>

        <!-- ── Calendar button ── -->
        <div class="relative">
          <button
            id="header-calendar-btn"
            class="relative flex items-center justify-center w-[38px] h-[38px] rounded-xl border-none cursor-pointer bg-transparent transition-all duration-150 hover:scale-105 active:scale-95"
            :class="isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'"
            title="Study Schedule"
            @click.stop="togglePopover('calendar')"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </button>

          <!-- Calendar popover -->
          <transition name="dropdown">
            <div
              v-if="showCalendar"
              class="absolute top-[calc(100%+10px)] right-0 min-w-[260px] rounded-2xl border overflow-hidden z-[9999] shadow-[0_20px_60px_rgba(0,0,0,0.16),0_4px_16px_rgba(0,0,0,0.08)]"
              :class="isDarkMode ? 'bg-slate-800 border-white/[0.07]' : 'bg-white border-black/[0.07]'"
              @click.stop
            >
              <!-- Header -->
              <div class="flex items-center justify-between px-4 py-3 text-[0.76rem] font-bold uppercase tracking-wide text-slate-400">
                <span>{{ calendarMonthLabel }}</span>
                <div class="flex gap-1">
                  <button
                    @click="calOffset--"
                    class="border-none bg-transparent cursor-pointer text-base px-1.5 py-0.5 rounded-md text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-500 transition-colors font-sans"
                  >‹</button>
                  <button
                    @click="calOffset++"
                    class="border-none bg-transparent cursor-pointer text-base px-1.5 py-0.5 rounded-md text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-500 transition-colors font-sans"
                  >›</button>
                </div>
              </div>
              <!-- Grid -->
              <div class="grid grid-cols-7 gap-0.5 px-3 pb-3.5">
                <span v-for="d in ['Su','Mo','Tu','We','Th','Fr','Sa']" :key="d"
                  class="text-center text-[0.63rem] font-bold text-slate-400 uppercase py-0.5">{{ d }}</span>
                <span
                  v-for="(day, i) in calendarDays"
                  :key="i"
                  class="text-center text-[0.77rem] font-medium py-1 rounded-lg cursor-default transition-colors"
                  :class="[
                    !day.date ? 'invisible' : '',
                    day.isToday ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white font-extrabold rounded-xl shadow-[0_2px_8px_rgba(99,102,241,0.4)]' : '',
                    day.hasActivity && !day.isToday ? 'bg-indigo-500/10 text-indigo-500 font-bold' : '',
                    !day.isToday && !day.hasActivity && day.date ? (isDarkMode ? 'text-slate-400' : 'text-slate-500') : ''
                  ]"
                >{{ day.label }}</span>
              </div>
            </div>
          </transition>
        </div>

        <!-- ── Quick Actions button ── -->
        <div class="relative">
          <button
            id="header-quick-actions-btn"
            class="relative flex items-center justify-center w-[38px] h-[38px] rounded-xl border-none cursor-pointer text-white bg-gradient-to-br from-indigo-500 to-violet-500 shadow-[0_4px_14px_rgba(99,102,241,0.4)] transition-all duration-150 hover:from-indigo-600 hover:to-violet-600 hover:scale-[1.06] hover:shadow-[0_6px_20px_rgba(99,102,241,0.5)] active:scale-95"
            title="Quick Actions"
            @click.stop="togglePopover('quickActions')"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </button>

          <!-- Quick actions dropdown -->
          <transition name="dropdown">
            <div
              v-if="showQuickActions"
              class="absolute top-[calc(100%+10px)] right-0 min-w-[240px] rounded-2xl border overflow-hidden z-[9999] shadow-[0_20px_60px_rgba(0,0,0,0.16),0_4px_16px_rgba(0,0,0,0.08)]"
              :class="isDarkMode ? 'bg-slate-800 border-white/[0.07]' : 'bg-white border-black/[0.07]'"
              @click.stop
            >
              <div class="px-4 py-3 text-[0.76rem] font-bold uppercase tracking-wide text-slate-400">Quick Actions</div>
              <button v-for="item in quickActionItems" :key="item.path"
                class="flex items-center gap-3 px-3.5 py-2.5 w-full border-none bg-transparent cursor-pointer text-left font-sans transition-colors duration-100"
                :class="isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'"
                @click="navigateTo(item.path)"
              >
                <span class="text-xl w-7 text-center shrink-0">{{ item.icon }}</span>
                <div>
                  <div class="text-sm font-semibold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">{{ item.title }}</div>
                  <div class="text-[0.73rem] text-slate-400 mt-px">{{ item.sub }}</div>
                </div>
              </button>
            </div>
          </transition>
        </div>

        <!-- ── Notifications button ── -->
        <div class="relative">
          <button
            id="header-notifications-btn"
            class="relative flex items-center justify-center w-[38px] h-[38px] rounded-xl border-none cursor-pointer bg-transparent transition-all duration-150 hover:scale-105 active:scale-95"
            :class="isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'"
            title="Notifications"
            @click.stop="togglePopover('notifications')"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <!-- Badge -->
            <span
              v-if="notifications.length > 0"
              class="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[0.62rem] font-extrabold flex items-center justify-center pointer-events-none badge-pop"
            >{{ notifications.length }}</span>
          </button>

          <!-- Notifications dropdown -->
          <transition name="dropdown">
            <div
              v-if="showNotifications"
              class="absolute top-[calc(100%+10px)] right-0 min-w-[290px] rounded-2xl border overflow-hidden z-[9999] shadow-[0_20px_60px_rgba(0,0,0,0.16),0_4px_16px_rgba(0,0,0,0.08)]"
              :class="isDarkMode ? 'bg-slate-800 border-white/[0.07]' : 'bg-white border-black/[0.07]'"
              @click.stop
            >
              <div class="flex items-center justify-between px-4 py-3 text-[0.76rem] font-bold uppercase tracking-wide text-slate-400">
                <span>Notifications</span>
                <button
                  @click="clearNotifications"
                  class="border-none bg-transparent cursor-pointer text-[0.74rem] font-semibold text-indigo-500 px-2 py-0.5 rounded-md hover:bg-indigo-500/10 transition-colors font-sans normal-case tracking-normal"
                >Clear all</button>
              </div>
              <div v-if="notifications.length === 0" class="px-4 py-5 text-center text-sm text-slate-400">You're all caught up! 🎉</div>
              <div
                v-for="n in notifications"
                :key="n.id"
                class="flex items-start gap-2.5 px-3.5 py-2.5 transition-colors duration-100"
                :class="isDarkMode ? 'hover:bg-white/[0.04]' : 'hover:bg-slate-50'"
              >
                <span class="text-xl pt-px shrink-0">{{ n.icon }}</span>
                <div>
                  <div class="text-[0.85rem] font-semibold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">{{ n.title }}</div>
                  <div class="text-[0.74rem] text-slate-400 mt-0.5">{{ n.sub }}</div>
                </div>
              </div>
            </div>
          </transition>
        </div>

        <!-- ── Dark mode toggle ── -->
        <button
          id="header-theme-btn"
          class="flex items-center justify-center w-[38px] h-[38px] rounded-xl border-none cursor-pointer bg-transparent transition-all duration-150 hover:scale-105 active:scale-95"
          :class="isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'"
          :title="isDarkMode ? 'Switch to Light' : 'Switch to Dark'"
          @click="toggleTheme"
        >
          <transition name="spin-icon" mode="out-in">
            <svg v-if="isDarkMode" key="sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
            <svg v-else key="moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </transition>
        </button>

        <!-- ── User avatar / profile ── -->
        <div class="relative">
          <button
            id="header-profile-btn"
            class="relative flex items-center justify-center w-9 h-9 rounded-full border-2 cursor-pointer bg-gradient-to-br from-indigo-500 to-violet-500 shadow-[0_2px_8px_rgba(99,102,241,0.35)] transition-all duration-150 hover:scale-[1.08] hover:shadow-[0_4px_16px_rgba(99,102,241,0.5)] active:scale-95"
            :class="isDarkMode ? 'border-indigo-500/30' : 'border-indigo-500/20'"
            title="Profile"
            @click.stop="togglePopover('profile')"
          >
            <span class="text-sm font-extrabold text-white">H</span>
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
                <div class="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-lg font-extrabold text-white shrink-0 shadow-[0_4px_12px_rgba(99,102,241,0.4)]">H</div>
                <div>
                  <div class="text-[0.9rem] font-bold" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Hypatia User</div>
                  <div class="text-[0.74rem] text-slate-400 mt-0.5">{{ totalMastered }} mastered · {{ currentStreak }}🔥 streak</div>
                </div>
              </div>
              <div class="h-px mx-0 my-1" :class="isDarkMode ? 'bg-white/[0.06]' : 'bg-black/[0.06]'"></div>
              <button
                class="flex items-center gap-3 px-3.5 py-2.5 w-full border-none bg-transparent cursor-pointer text-left font-sans transition-colors duration-100"
                :class="isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'"
                @click="navigateTo('/tabs/settings')"
              >
                <span class="text-xl w-7 text-center shrink-0">⚙️</span>
                <div>
                  <div class="text-sm font-semibold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">Settings</div>
                  <div class="text-[0.73rem] text-slate-400 mt-px">Customize your experience</div>
                </div>
              </button>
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
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { isDarkMode, setThemeMode } from '@/store/settings';
import { topics } from '@/store/database';
import { currentStreak, totalMastered, totalWordsInApp } from '@/store/stats';

const router = useRouter();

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
const goToTopic = (_result: any) => {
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

// ── Quick action items ────────────────────────────────────────────────────
const quickActionItems = [
  { icon: '📚', title: 'Go to Library',  sub: 'Browse all topics',     path: '/tabs/library'   },
  { icon: '🏠', title: 'Dashboard',      sub: 'View your stats',       path: '/tabs/dashboard' },
  { icon: '🤖', title: 'AI Chat',        sub: 'Ask the AI tutor',      path: '/tabs/chat'      },
  { icon: '⚙️', title: 'Settings',       sub: 'Preferences & theme',   path: '/tabs/settings'  },
];

// ── Notifications ─────────────────────────────────────────────────────────
const notifications = ref([
  { id: 1, icon: '🔥', title: 'Keep your streak!',  sub: 'You have cards due today.' },
  { id: 2, icon: '🚀', title: 'New milestone',       sub: `You've mastered ${totalMastered.value} cards!` },
]);
watch(totalMastered, (val) => {
  notifications.value = notifications.value.map(n =>
    n.id === 2 ? { ...n, sub: `You've mastered ${val} cards!` } : n
  );
});
const clearNotifications = () => { notifications.value = []; };

// ── Calendar ──────────────────────────────────────────────────────────────
const calOffset = ref(0);

const calendarDays = computed(() => {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + calOffset.value, 1);
  const year = target.getFullYear();
  const month = target.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = now.toISOString().split('T')[0];
  const lastActive = localStorage.getItem('lastActiveDate') || '';

  const days: { date: string | null; label: string; isToday: boolean; hasActivity: boolean }[] = [];
  for (let i = 0; i < firstDay; i++) days.push({ date: null, label: '', isToday: false, hasActivity: false });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    days.push({ date: dateStr, label: String(d), isToday: dateStr === todayStr, hasActivity: dateStr === lastActive });
  }
  return days;
});

const calendarMonthLabel = computed(() => {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + calOffset.value, 1);
  return target.toLocaleString('default', { month: 'long', year: 'numeric' });
});

// ── Theme ─────────────────────────────────────────────────────────────────
const toggleTheme = () => setThemeMode(isDarkMode.value ? 'light' : 'dark');

// ── Popovers ──────────────────────────────────────────────────────────────
const showCalendar      = ref(false);
const showQuickActions  = ref(false);
const showNotifications = ref(false);
const showProfile       = ref(false);

const anyPopoverOpen = computed(() =>
  showCalendar.value || showQuickActions.value || showNotifications.value || showProfile.value
);

type PopoverKey = 'calendar' | 'quickActions' | 'notifications' | 'profile';
const popoverMap: Record<PopoverKey, typeof showCalendar> = {
  calendar: showCalendar,
  quickActions: showQuickActions,
  notifications: showNotifications,
  profile: showProfile,
};

const closeAll = () => {
  showCalendar.value = false;
  showQuickActions.value = false;
  showNotifications.value = false;
  showProfile.value = false;
};

const togglePopover = (key: PopoverKey) => {
  const current = popoverMap[key].value;
  closeAll();
  popoverMap[key].value = !current;
};

const navigateTo = (path: string) => {
  closeAll();
  router.push(path);
};
</script>

<style scoped>
/* XP bar glow — not expressible in Tailwind */
.xp-fill {
  transition: width 0.9s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 0 8px rgba(99, 102, 241, 0.6);
}

/* Badge pop-in keyframe */
.badge-pop {
  animation: badge-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes badge-pop {
  from { transform: scale(0); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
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
