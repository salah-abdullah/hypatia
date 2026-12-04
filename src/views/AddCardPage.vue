<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="relative overflow-hidden flex flex-col px-4 pt-8 pb-10 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <AmbientOrbs />
        <PageHeader class="relative z-10" title="Add Card">
          <template #back>
            <AppButton fab variant="subtle" @click="goBack" class="!w-12 !h-12 hover:-translate-x-1 transition-transform">
              <svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </AppButton>
          </template>
        </PageHeader>

        <div class="flex flex-col gap-6 max-w-[600px] w-full mx-auto">
            <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4">
              <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Question (Front)</h2>
              <div class="flex flex-col gap-2">
                <textarea class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] resize-y" v-model="standardFront" placeholder="e.g. What is the capital of France?" rows="3"></textarea>
              </div>
            </div>

            <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4">
              <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Answer (Back)</h2>
              <div class="flex flex-col gap-2">
                <textarea class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] resize-y" v-model="standardBack" placeholder="e.g. Paris" rows="3"></textarea>
              </div>
            </div>

          <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4">
            <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Tags (Optional)</h2>
            <div class="flex flex-col gap-2">
              <div class="flex flex-wrap gap-2 mb-3" v-if="cardTags.length > 0">
                <span class="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 py-1.5 px-3 rounded-full text-[0.85rem] font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700" v-for="tag in cardTags" :key="tag">
                  #{{ tag }}
                  <button class="bg-transparent border-none text-slate-500 dark:text-slate-400 text-[1.1rem] leading-none px-0.5 cursor-pointer flex items-center hover:text-red-500" @click="removeTag(tag)">×</button>
                </span>
              </div>
              <div class="flex gap-2">
                <input type="text" class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]" v-model="currentTagInput" placeholder="Add a tag... (e.g. verb)" @keyup.enter="addTag" />
                <AppButton variant="secondary" @click="addTag">Add</AppButton>
              </div>
            </div>
          </div>

          <AppButton block size="lg" class="mt-4" @click="saveCard" :disabled="!isFormValid">
            Save Card
          </AppButton>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { ref, computed } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import { useRouter, useRoute } from 'vue-router';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';

const router = useRouter();
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);

const dbStore = useDatabaseStore();
const { addCardToTopic } = dbStore;
const route = useRoute();

const targetTopicId = computed(() => (route.params.topicId as string) || 'custom_deck');

const standardFront = ref('');
const standardBack = ref('');
const cardTags = ref<string[]>([]);
const currentTagInput = ref('');

const addTag = () => {
  const t = currentTagInput.value.trim().toLowerCase();
  if (t && !cardTags.value.includes(t)) {
    cardTags.value.push(t);
  }
  currentTagInput.value = '';
};

const removeTag = (tag: string) => {
  cardTags.value = cardTags.value.filter(t => t !== tag);
};

const goBack = () => {
  router.back();
};

const isFormValid = computed(() => !!standardFront.value.trim() && !!standardBack.value.trim());

const saveCard = async () => {
  if (!isFormValid.value) return;

  const cardData: any = {
    id: 'custom_' + Date.now(),
    learnedCount: 0,
    type: 'standard',
    front: standardFront.value.trim(),
    back: standardBack.value.trim()
  };

  if (cardTags.value.length > 0) {
    cardData.tags = [...cardTags.value];
  }

  await addCardToTopic(targetTopicId.value, cardData);
  
  // Reset form
  standardFront.value = '';
  standardBack.value = '';
  cardTags.value = [];
  currentTagInput.value = '';
  
  // Go back to the topic or home
  router.back();
};
</script>


