<template>
  <ion-modal :is-open="isOpen" @didDismiss="emit('close')">
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>{{ $t('settings.select_ai_model') }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="emit('close')">{{ $t('settings.close') }}</ion-button>
        </ion-buttons>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar v-model="searchQuery" :placeholder="$t('settings.search_models_ph')"></ion-searchbar>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        <ion-item v-for="model in filteredModels" :key="model.model_id" button @click="emit('select', model.model_id)">
          <ion-label class="ion-text-wrap">
            <h2 class="font-semibold text-base mb-1">{{ formatModelLabel(model.model_id) }}</h2>
            <p class="text-[0.85rem] text-slate-500 leading-[1.4]">{{ getModelDescription(model) }}</p>
          </ion-label>
        </ion-item>
        <ion-item v-if="filteredModels.length === 0">
          <ion-label color="medium">{{ $t('settings.no_models_found') }}</ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonLabel, IonItem, IonSearchbar } from '@ionic/vue';
import { formatModelLabel, getModelDescription, type ModelInfo } from '@/services/modelInfo';

const props = defineProps<{ isOpen: boolean; models: ModelInfo[] }>();
const emit = defineEmits<{ close: []; select: [modelId: string] }>();

const searchQuery = ref('');

const filteredModels = computed(() => {
  const q = searchQuery.value.toLowerCase();
  if (!q) return props.models;
  return props.models.filter(m => m.model_id.toLowerCase().includes(q) || getModelDescription(m).toLowerCase().includes(q));
});
</script>
