<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom" class="border-t border-slate-200 dark:border-slate-800">
        <ion-tab-button tab="dashboard" href="/tabs/dashboard">
          <ion-icon aria-hidden="true" :icon="homeOutline" />
          <ion-label>Dashboard</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="library" href="/tabs/library">
          <ion-icon aria-hidden="true" :icon="libraryOutline" />
          <ion-label>Library</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="chat" href="/tabs/chat">
          <ion-icon aria-hidden="true" :icon="chatbubblesOutline" />
          <ion-label>Chat</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="settings" href="/tabs/settings">
          <ion-icon aria-hidden="true" :icon="settingsOutline" />
          <ion-label>Settings</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonTabBar, IonTabButton, IonTabs, IonLabel, IonIcon, IonPage, IonRouterOutlet } from '@ionic/vue';
import { homeOutline, libraryOutline, settingsOutline, chatbubblesOutline } from 'ionicons/icons';
</script>

<style scoped>
ion-tab-bar {
  --background: var(--surface-color, #ffffff);
  padding-bottom: env(safe-area-inset-bottom);
}

ion-tab-button {
  --color: var(--text-secondary, #64748b);
  --color-selected: #4f46e5;
  background: var(--surface-color, #ffffff);
}

@media (prefers-color-scheme: dark) {
  ion-tab-bar {
    --background: var(--surface-color, #1e293b);
  }
  ion-tab-button {
    --color: var(--text-secondary, #94a3b8);
    --color-selected: #818cf8;
    background: var(--surface-color, #1e293b);
  }
}
</style>
