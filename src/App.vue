<template>
  <ion-app>
    <ion-router-outlet />

    <!-- PWA Install Prompt -->
    <div v-if="deferredPrompt" class="pwa-install-banner">
      <div class="pwa-info">
        <strong>Install Hypatia</strong>
        <span>Add to your home screen for quick access</span>
      </div>
      <button class="pwa-install-btn" @click="installPWA">Install</button>
      <button class="pwa-close-btn" @click="dismissPrompt">✕</button>
    </div>

    <!-- Global Progress Alert Overlay -->
    <GlobalProgressAlert />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import { ref, onMounted } from 'vue';
import GlobalProgressAlert from '@/components/GlobalProgressAlert.vue';

const deferredPrompt = ref<any>(null);

onMounted(() => {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent Chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt.value = e;
  });
});

const installPWA = async () => {
  if (!deferredPrompt.value) return;
  // Show the install prompt
  deferredPrompt.value.prompt();
  // Wait for the user to respond to the prompt
  const { outcome } = await deferredPrompt.value.userChoice;
  if (outcome === 'accepted') {
    console.log('User accepted the install prompt');
  } else {
    console.log('User dismissed the install prompt');
  }
  // We've used the prompt, and can't use it again, throw it away
  deferredPrompt.value = null;
};

const dismissPrompt = () => {
  deferredPrompt.value = null;
};
</script>

<style scoped>
.pwa-install-banner {
  position: fixed;
  bottom: 20px;
  left: 20px;
  right: 20px;
  background: white;
  padding: 16px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 9999;
}

.pwa-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.pwa-info strong {
  font-size: 1rem;
  color: #1e293b;
}

.pwa-info span {
  font-size: 0.8rem;
  color: #64748b;
}

.pwa-install-btn {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
}

.pwa-close-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px;
}
</style>
