<template>
  <ion-page>

    <!-- ===== GLOBAL HEADER TOOLBAR ===== -->
    <AppHeader />

    <!-- ===== SIDEBAR — fixed, desktop only ===== -->
    <aside class="sidebar"
           :class="[sidebarOpen ? 'sidebar--open' : 'sidebar--mini', isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200']"
           style="top: 60px; height: calc(100% - 60px);">

      <!-- Logo + single toggle button -->
      <div class="flex items-center border-b shrink-0 h-[68px] px-4 overflow-hidden"
           :class="[sidebarOpen ? 'justify-between' : 'justify-center', isDarkMode ? 'border-slate-800' : 'border-slate-100']">
        <div class="flex items-center gap-3 overflow-hidden" v-if="sidebarOpen">
          <img src="/pwa-icon.svg" class="w-8 h-8 rounded-xl shrink-0" alt="Hypatia" />
          <span class="text-lg font-extrabold tracking-tight truncate"
                :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">Hypatia</span>
        </div>

        <!-- Single toggle button — always visible in header -->
        <button @click="sidebarOpen = !sidebarOpen"
                class="sidebar-icon-btn shrink-0"
                :class="isDarkMode ? 'text-slate-500 hover:bg-slate-800 hover:text-slate-300' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'"
                :title="sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/>
          </svg>
        </button>
      </div>

      <!-- Nav links -->
      <nav class="flex flex-col gap-1 py-4 flex-1 overflow-y-auto"
           :class="sidebarOpen ? 'px-3' : 'px-2 items-center'">

        <router-link to="/tabs/dashboard" custom v-slot="{ isActive, navigate }">
          <button @click="navigate"
            class="nav-btn"
            :class="[
              sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon',
              isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')
            ]"
            :title="sidebarOpen ? '' : 'Dashboard'">
            <ion-icon :icon="homeOutline" class="text-[1.3rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate">Dashboard</span>
          </button>
        </router-link>

        <router-link to="/tabs/library" custom v-slot="{ isActive, navigate }">
          <button @click="navigate"
            class="nav-btn"
            :class="[
              sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon',
              isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')
            ]"
            :title="sidebarOpen ? '' : 'Library'">
            <ion-icon :icon="libraryOutline" class="text-[1.3rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate">Library</span>
          </button>
        </router-link>

        <router-link to="/tabs/chat" custom v-slot="{ isActive, navigate }">
          <button @click="navigate"
            class="nav-btn"
            :class="[
              sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon',
              isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')
            ]"
            :title="sidebarOpen ? '' : 'Chat'">
            <ion-icon :icon="chatbubblesOutline" class="text-[1.3rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate">Chat</span>
          </button>
        </router-link>

        <router-link to="/tabs/settings" custom v-slot="{ isActive, navigate }">
          <button @click="navigate"
            class="nav-btn"
            :class="[
              sidebarOpen ? 'nav-btn--full' : 'nav-btn--icon',
              isActive ? 'nav-btn--active' : (isDarkMode ? 'nav-btn--dark' : 'nav-btn--light')
            ]"
            :title="sidebarOpen ? '' : 'Settings'">
            <ion-icon :icon="settingsOutline" class="text-[1.3rem] shrink-0" />
            <span v-if="sidebarOpen" class="truncate">Settings</span>
          </button>
        </router-link>
      </nav>

      <!-- Footer -->
      <div class="border-t shrink-0 px-6 py-4"
           :class="isDarkMode ? 'border-slate-800' : 'border-slate-100'">
        <span v-if="sidebarOpen" class="text-[0.75rem] font-medium"
              :class="isDarkMode ? 'text-slate-600' : 'text-slate-400'">
          Hypatia · Flashcard App
        </span>
      </div>
    </aside>

    <!-- ===== CONTENT — offset by sidebar width + header height ===== -->
    <div class="content-wrap" :class="sidebarOpen ? 'content-wrap--open' : 'content-wrap--mini'" style="top: 60px;">

      <!-- Single ion-tabs — keeps Ionic routing intact -->
      <ion-tabs>
        <ion-router-outlet />
        <ion-tab-bar slot="bottom" class="tab-bar-mobile border-t border-slate-200 dark:border-slate-800">
          <ion-tab-button tab="dashboard" href="/tabs/dashboard">
            <ion-icon :icon="homeOutline" />
            <ion-label>Dashboard</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="library" href="/tabs/library">
            <ion-icon :icon="libraryOutline" />
            <ion-label>Library</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="chat" href="/tabs/chat">
            <ion-icon :icon="chatbubblesOutline" />
            <ion-label>Chat</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="settings" href="/tabs/settings">
            <ion-icon :icon="settingsOutline" />
            <ion-label>Settings</ion-label>
          </ion-tab-button>
        </ion-tab-bar>
      </ion-tabs>
    </div>

  </ion-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { IonTabBar, IonTabButton, IonTabs, IonLabel, IonIcon, IonPage, IonRouterOutlet } from '@ionic/vue';
import { homeOutline, libraryOutline, settingsOutline, chatbubblesOutline } from 'ionicons/icons';
import AppHeader from '@/components/AppHeader.vue';
import { isDarkMode } from '@/store/settings';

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
  display: none; /* hidden on mobile */
  flex-direction: column;
  transition: width 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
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
  font-size: 0.95rem;
  transition: all 0.15s ease;
  background: transparent;
}

/* Full mode */
.nav-btn--full {
  width: 100%;
  gap: 14px;
  padding: 11px 16px;
  border-radius: 12px;
  justify-content: flex-start;
  white-space: nowrap;
}

/* Icon-only mode */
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

/* ── Icon button ─────────────────────────────────── */
.sidebar-icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  background: transparent;
  transition: all 0.15s ease;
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
