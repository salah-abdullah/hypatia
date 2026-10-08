<template>
  <ion-page>

    <!-- ===== GLOBAL HEADER TOOLBAR ===== -->
    <AppHeader />

    <!-- ===== SIDEBAR — fixed, desktop only ===== -->
    <aside
      class="sidebar"
      :class="[sidebarOpen ? 'sidebar--open' : 'sidebar--mini', isDarkMode ? 'bg-[#0b1121] border-slate-800' : 'bg-white border-slate-200']"
      style="top: 60px; height: calc(100% - 60px);"
    >

      <!-- ── Nav links ── -->
      <nav
        class="flex flex-col gap-1 pt-12 pb-5 flex-1 overflow-y-auto overflow-x-hidden"
        :class="sidebarOpen ? 'px-3' : 'px-2 items-center'"
      >
        <router-link to="/tabs/dashboard" custom v-slot="{ isActive, navigate }">
          <button
            @click="navigate"
            class="nav-btn"
            :class="[sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon', isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')]"
            :title="sidebarOpen ? '' : 'Dashboard'"
          >
            <ion-icon :icon="homeOutline" class="text-[1.25rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate leading-normal pt-0.5 pb-1">{{ $t('nav.dashboard') }}</span>
          </button>
        </router-link>

        <router-link to="/tabs/library" custom v-slot="{ isActive, navigate }">
          <button
            @click="navigate"
            class="nav-btn"
            :class="[sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon', isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')]"
            :title="sidebarOpen ? '' : 'Library'"
          >
            <ion-icon :icon="libraryOutline" class="text-[1.25rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate leading-normal pt-0.5 pb-1">{{ $t('nav.library') }}</span>
          </button>
        </router-link>

        <router-link to="/tabs/chat" custom v-slot="{ isActive, navigate }">
          <button
            @click="navigate"
            class="nav-btn"
            :class="[sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon', isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')]"
            :title="sidebarOpen ? '' : 'Chat'"
          >
            <ion-icon :icon="chatbubblesOutline" class="text-[1.25rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate leading-normal pt-0.5 pb-1">{{ $t('nav.chat') }}</span>
          </button>
        </router-link>

        <router-link to="/tabs/focus" custom v-slot="{ isActive, navigate }">
          <button
            @click="navigate"
            class="nav-btn"
            :class="[sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon', isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')]"
            :title="sidebarOpen ? '' : 'Focus'"
          >
            <ion-icon :icon="timerOutline" class="text-[1.25rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate leading-normal pt-0.5 pb-1">{{ $t('nav.focus') }}</span>
          </button>
        </router-link>

        <router-link to="/tabs/projects" custom v-slot="{ isActive, navigate }">
          <button
            @click="navigate"
            class="nav-btn"
            :class="[sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon', isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')]"
            :title="sidebarOpen ? '' : 'Projects'"
          >
            <ion-icon :icon="briefcaseOutline" class="text-[1.25rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate leading-normal pt-0.5 pb-1">{{ $t('nav.projects') }}</span>
          </button>
        </router-link>

        <router-link to="/tabs/settings" custom v-slot="{ isActive, navigate }">
          <button
            @click="navigate"
            class="nav-btn"
            :class="[sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon', isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')]"
            :title="sidebarOpen ? '' : 'Settings'"
          >
            <ion-icon :icon="settingsOutline" class="text-[1.25rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate leading-normal pt-0.5 pb-1">{{ $t('nav.settings') }}</span>
          </button>
        </router-link>
      </nav>

      <!-- ── Footer ── -->
      <div
        class="border-t shrink-0 py-3 flex items-center"
        :class="[isDarkMode ? 'border-slate-800' : 'border-slate-100', sidebarOpen ? 'px-5' : 'px-2 justify-center']"
      >
        <span
          v-if="sidebarOpen"
          class="text-[0.72rem] font-semibold tracking-wide"
          :class="isDarkMode ? 'text-slate-600' : 'text-slate-400'"
        >Hypatia · v1.0</span>
        <div v-else class="w-7 h-1 rounded-full" :class="isDarkMode ? 'bg-slate-800' : 'bg-slate-200'"></div>
      </div>

      <!-- ── Floating edge toggle button ── -->
      <button
        class="sidebar-toggle"
        :class="isDarkMode ? 'sidebar-toggle--dark' : 'sidebar-toggle--light'"
        @click="sidebarOpen = !sidebarOpen"
        :title="sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'"
        aria-label="Toggle sidebar"
      >
        <!-- Animated chevron -->
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="toggle-chevron"
          :class="sidebarOpen ? 'toggle-chevron--open' : ''"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </aside>

    <!-- ===== CONTENT — offset by sidebar width + header height ===== -->
    <div class="content-wrap" :class="sidebarOpen ? 'content-wrap--open' : 'content-wrap--mini'" style="top: 60px;">

      <!-- Single ion-tabs — keeps Ionic routing intact -->
      <ion-tabs>
        <ion-router-outlet />
        <ion-tab-bar slot="bottom" class="tab-bar-mobile border-t border-slate-200 dark:border-slate-800">
          <ion-tab-button tab="dashboard" href="/tabs/dashboard">
            <ion-icon :icon="homeOutline" />
            <ion-label>{{ $t('nav.dashboard') }}</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="library" href="/tabs/library">
            <ion-icon :icon="libraryOutline" />
            <ion-label>{{ $t('nav.library') }}</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="chat" href="/tabs/chat">
            <ion-icon :icon="chatbubblesOutline" />
            <ion-label>{{ $t('nav.chat') }}</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="focus" href="/tabs/focus">
            <ion-icon :icon="timerOutline" />
            <ion-label>{{ $t('nav.focus') }}</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="projects" href="/tabs/projects">
            <ion-icon :icon="briefcaseOutline" />
            <ion-label>{{ $t('nav.projects') }}</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="settings" href="/tabs/settings">
            <ion-icon :icon="settingsOutline" />
            <ion-label>{{ $t('nav.settings') }}</ion-label>
          </ion-tab-button>
        </ion-tab-bar>
      </ion-tabs>
    </div>

  </ion-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { IonTabBar, IonTabButton, IonTabs, IonLabel, IonIcon, IonPage, IonRouterOutlet } from '@ionic/vue';
import { homeOutline, libraryOutline, settingsOutline, chatbubblesOutline, timerOutline, briefcaseOutline } from 'ionicons/icons';
import AppHeader from '@/components/AppHeader.vue';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);


const saved = localStorage.getItem('hypatia-sidebar-open');
const sidebarOpen = ref(saved !== null ? saved === 'true' : true);
watch(sidebarOpen, (val) => localStorage.setItem('hypatia-sidebar-open', String(val)));
</script>

<style scoped>
/* ── Sidebar ─────────────────────────────────────── */
.sidebar {
  position: fixed;
  top: 60px;
  left: 0;
  height: calc(100% - 60px);
  z-index: 200;
  border-right-width: 1px;
  border-right-style: solid;
  display: none;
  flex-direction: column;
  transition: width 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: visible; /* allow the toggle tab to overflow */
}

@media (min-width: 768px) {
  .sidebar        { display: flex; }
  .sidebar--open  { width: 256px; }
  .sidebar--mini  { width: 64px; }
}

/* ── Content offset ──────────────────────────────── */
.content-wrap {
  position: absolute;
  top: 60px; right: 0; bottom: 0; left: 0;
  display: flex;
  flex-direction: column;
  transition: left 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}

@media (min-width: 768px) {
  .content-wrap--open { left: 256px; }
  .content-wrap--mini { left: 64px; }
}

/* ── Nav buttons ─────────────────────────────────── */
.nav-btn {
  display: flex;
  align-items: center;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-weight: 600;
  font-size: 0.94rem;
  transition: all 0.15s ease;
  background: transparent;
}
.nav-btn--full {
  width: 100%;
  gap: 13px;
  padding: 10px 14px;
  border-radius: 12px;
  justify-content: flex-start;
  white-space: nowrap;
}
.nav-btn--icon {
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 12px;
  justify-content: center;
}
.nav-btn--active { background: rgba(99, 102, 241, 0.12); color: #6366f1; }
.nav-btn--light  { color: #64748b; }
.nav-btn--light:hover { background: #f8fafc; color: #0f172a; }
.nav-btn--dark   { color: #94a3b8; }
.nav-btn--dark:hover  { background: #1e293b; color: #f1f5f9; }

/* ── Floating edge toggle ────────────────────────── */
.sidebar-toggle {
  /* Positioned on the right edge of the sidebar, near the top */
  position: absolute;
  right: -11px;
  top: 24px;
  z-index: 210;

  /* Round small shape */
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: none;
  cursor: pointer;

  display: flex;
  align-items: center;
  justify-content: center;

  transition: background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

/* Hover: scale slightly */
.sidebar-toggle:hover {
  transform: scale(1.1);
}

.sidebar-toggle:active {
  transform: scale(0.94);
}

.sidebar-toggle--light {
  background: #e2e8f0;
  color: #64748b;
  box-shadow: 3px 0 12px rgba(0, 0, 0, 0.08), inset -1px 0 0 rgba(255,255,255,0.6);
}
.sidebar-toggle--light:hover {
  background: #6366f1;
  color: #fff;
  box-shadow: 3px 0 18px rgba(99, 102, 241, 0.35);
}

.sidebar-toggle--dark {
  background: #1e293b;
  color: #64748b;
  box-shadow: 3px 0 12px rgba(0, 0, 0, 0.3), inset -1px 0 0 rgba(255,255,255,0.04);
}
.sidebar-toggle--dark:hover {
  background: #6366f1;
  color: #fff;
  box-shadow: 3px 0 18px rgba(99, 102, 241, 0.4);
}

/* ── Chevron icon rotation ───────────────────────── */
.toggle-chevron {
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  /* Default (mini/collapsed): chevron points RIGHT → expand */
  transform: rotate(0deg);
}
.toggle-chevron--open {
  /* Open: chevron points LEFT → collapse */
  transform: rotate(180deg);
}

/* ── Tab bar: desktop hidden ─────────────────────── */
.tab-bar-mobile {
  --background: #ffffff;
  padding-bottom: env(safe-area-inset-bottom);
}
.tab-bar-mobile ion-tab-button {
  --color: #64748b;
  --color-selected: #4f46e5;
}
@media (min-width: 768px) {
  .tab-bar-mobile { display: none !important; }
}
@media (prefers-color-scheme: dark) {
  .tab-bar-mobile { --background: #1e293b; }
  .tab-bar-mobile ion-tab-button { --color: #94a3b8; --color-selected: #818cf8; }
}
</style>
