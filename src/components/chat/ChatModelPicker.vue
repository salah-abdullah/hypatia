<template>
  <div class="min-w-0">
    <AppButton variant="ghost" size="sm" class="max-w-full" :aria-expanded="isOpen" @click="isOpen = true">
      <span class="truncate max-w-[130px]">{{ formatModelShortName(localModelId) }}</span>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="shrink-0"><polyline points="6 9 12 15 18 9"/></svg>
    </AppButton>

    <!-- Bottom sheet, same list style as the model picker in Settings -->
    <ion-modal :is-open="isOpen" :initial-breakpoint="0.5" :breakpoints="[0, 0.5, 0.9]" @didDismiss="isOpen = false">
      <ion-header class="ion-no-border">
        <!-- Own header: the default toolbar has no side padding and sits tight under the sheet handle -->
        <div class="flex items-center justify-between gap-3 px-4 pt-6 pb-3 bg-white dark:bg-slate-900">
          <h2 class="m-0 text-lg font-bold text-slate-900 dark:text-white">{{ $t('chat.select_ai') }}</h2>
          <AppButton variant="subtle" size="sm" icon :title="$t('settings.close')" :aria-label="$t('settings.close')" @click="isOpen = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </AppButton>
        </div>
      </ion-header>
      <ion-content>
        <ion-list v-if="downloadedModels.length > 0">
          <ion-item v-for="model in downloadedModels" :key="model" button :detail="false" @click="select(model)">
            <ion-label class="ion-text-wrap">
              <h2 class="font-semibold text-base mb-1">{{ formatModelLabel(model) }}</h2>
              <p class="text-[0.85rem] text-slate-500 leading-[1.4]">{{ $t('chat.runs_on_device') }}</p>
            </ion-label>
            <ion-icon v-if="model === localModelId" slot="end" :icon="checkmarkCircle" color="primary"></ion-icon>
          </ion-item>
        </ion-list>

        <div v-else class="flex flex-col items-center gap-4 p-8 text-center">
          <div>
            <h2 class="font-semibold text-base m-0 mb-1">{{ $t('chat.no_local_models') }}</h2>
            <p class="text-[0.9rem] text-slate-500 m-0">{{ $t('chat.download_one') }}</p>
          </div>
          <AppButton @click="goToSettings">{{ $t('chat.open_settings') }}</AppButton>
        </div>
      </ion-content>
    </ion-modal>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { IonModal, IonHeader, IonContent, IonList, IonItem, IonLabel, IonIcon } from '@ionic/vue';
import { checkmarkCircle } from 'ionicons/icons';
import AppButton from '@/components/AppButton.vue';
import { useSettingsStore } from '@/store/settings';
import { formatModelShortName, formatModelLabel } from '@/services/modelInfo';

const router = useRouter();
const settingsStore = useSettingsStore();
const { downloadedModels, localModelId } = storeToRefs(settingsStore);

const isOpen = ref(false);

const select = (modelId: string) => {
  isOpen.value = false;
  settingsStore.setLocalModelId(modelId);
};

const goToSettings = () => {
  isOpen.value = false;
  router.push('/tabs/settings');
};
</script>
