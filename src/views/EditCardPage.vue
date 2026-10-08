<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="relative overflow-hidden flex flex-col px-4 pt-8 pb-10 md:px-10 md:pt-10 min-h-full box-border transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <AmbientOrbs />
        <PageHeader class="relative z-10" title="Edit Card">
          <template #back>
            <AppButton fab variant="subtle" @click="goBack" class="!w-12 !h-12 hover:-translate-x-1 transition-transform">
              <svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </AppButton>
          </template>
        </PageHeader>

        <div class="flex flex-col gap-6 max-w-[600px] w-full mx-auto">
          <div class="flex bg-white dark:bg-slate-800 rounded-2xl p-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] gap-2">
            <AppButton class="flex-1" :variant="cardType === 'language' ? 'primary' : 'ghost'" @click="cardType = 'language'">Language Card</AppButton>
            <AppButton class="flex-1" :variant="cardType === 'standard' ? 'primary' : 'ghost'" @click="cardType = 'standard'">Standard Q&A</AppButton>
          </div>

          <template v-if="cardType === 'language'">
            <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4">
              <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Main Word</h2>
              <div class="flex flex-col gap-2">
                <label class="text-[0.9rem] font-medium text-slate-500 dark:text-slate-400">{{ getLanguageName(frontLanguage) }}</label>
                <input class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]" type="text" v-model="mainWord" :placeholder="'Enter word in ' + getLanguageName(frontLanguage)" :dir="frontLanguage === 'ar' ? 'rtl' : 'ltr'" />
              </div>
            </div>

            <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4" v-if="backLanguages.length > 0">
              <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Translations</h2>
              <div class="flex flex-col gap-2" v-for="lang in backLanguages" :key="lang">
                <label class="text-[0.9rem] font-medium text-slate-500 dark:text-slate-400">{{ getLanguageName(lang) }}</label>
                <input class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]" type="text" v-model="translations[lang]" :placeholder="'Translation in ' + getLanguageName(lang)" :dir="lang === 'ar' ? 'rtl' : 'ltr'" />
              </div>
            </div>

            <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4" v-if="backLanguages.length > 0">
              <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Example Sentences (Optional)</h2>
              <div class="flex flex-col gap-2" v-for="lang in backLanguages" :key="lang + '_ex'">
                <label class="text-[0.9rem] font-medium text-slate-500 dark:text-slate-400">{{ getLanguageName(lang) }}</label>
                <textarea class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]" v-model="examples[lang]" :placeholder="'Example in ' + getLanguageName(lang)" :dir="lang === 'ar' ? 'rtl' : 'ltr'" rows="2"></textarea>
              </div>
            </div>
          </template>

          <template v-if="cardType === 'standard'">
            <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4">
              <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Question (Front)</h2>
              <div class="flex flex-col gap-2">
                <textarea class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]" v-model="standardFront" placeholder="e.g. What is the capital of France?" rows="3"></textarea>
              </div>
            </div>

            <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4">
              <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Answer (Back)</h2>
              <div class="flex flex-col gap-2">
                <textarea class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]" v-model="standardBack" placeholder="e.g. Paris" rows="3"></textarea>
              </div>
            </div>
          </template>

          <div class="bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2)] flex flex-col gap-4">
            <h2 class="text-[1.2rem] font-semibold text-slate-900 dark:text-slate-50 m-0 mb-2">Tags (Optional)</h2>
            <div class="flex flex-col gap-2">
              <div class="flex flex-wrap gap-2 mb-3" v-if="cardTags.length > 0">
                <span class="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 py-1.5 px-3 rounded-2xl text-[0.85rem] font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700" v-for="tag in cardTags" :key="tag">
                  #{{ tag }}
                  <button class="bg-transparent border-none text-slate-500 dark:text-slate-400 text-[1.1rem] leading-[1] p-0 px-0.5 cursor-pointer flex items-center hover:text-red-500" @click="removeTag(tag)">×</button>
                </span>
              </div>
              <div class="flex gap-2">
                <input class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 text-[1rem] font-inherit transition-all duration-200 box-border outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]" type="text" v-model="currentTagInput" placeholder="Add a tag... (e.g. verb)" @keyup.enter="addTag" />
                <AppButton variant="secondary" @click="addTag">Add</AppButton>
              </div>
            </div>
          </div>

          <AppButton block size="lg" class="mt-4" @click="saveCard" :disabled="!isFormValid">
            Save Changes
          </AppButton>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { ref, computed, onMounted, watch } from 'vue';
import { IonContent, IonPage, onIonViewWillEnter } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useDatabaseStore } from '@/store/database';

const route = useRoute();
const settingsStore = useSettingsStore();
const { frontLanguage, backLanguages, isDarkMode } = storeToRefs(settingsStore);
const { availableLanguages } = settingsStore;

const router = useRouter();
const dbStore = useDatabaseStore();
const { topics, isDbReady } = storeToRefs(dbStore);
const { updateCard, loadDatabase } = dbStore;

const topicId = computed(() => route.params.topicId as string);
const cardId = computed(() => route.params.cardId as string);

const cardType = ref<'language' | 'standard'>('language');
const mainWord = ref('');
const translations = ref<Record<string, string>>({});
const examples = ref<Record<string, string>>({});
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

const loadCardData = () => {
  const topic = topics.value.find(t => String(t.id) === topicId.value);
  if (topic) {
    const card = topic.cards.find((c: any) => String(c.id) === cardId.value);
    if (card) {
      if (card.type) {
        cardType.value = card.type as 'standard' | 'language';
      } else if (card.words) {
        cardType.value = 'language';
      } else {
        cardType.value = 'standard';
      }
      
      if (card.tags) {
        cardTags.value = [...card.tags];
      }
      if (cardType.value === 'language') {
        mainWord.value = card.words?.[frontLanguage.value] || '';
        for (const lang of backLanguages.value) {
          if (card.words && card.words[lang]) {
            translations.value[lang] = card.words[lang];
          }
          if (card.examples && card.examples[lang]) {
            examples.value[lang] = card.examples[lang];
          }
        }
      } else {
        standardFront.value = card.front || '';
        // If back is an array, join it
        standardBack.value = card.back ? (Array.isArray(card.back) ? card.back.join(', ') : card.back) : '';
      }
    }
  }
};

onMounted(() => {
  if (!isDbReady.value) {
    loadDatabase();
  } else {
    loadCardData();
  }
});

onIonViewWillEnter(() => {
  if (isDbReady.value) {
    loadCardData();
  }
});

watch(isDbReady, (ready) => {
  if (ready) {
    loadCardData();
  }
});

const getLanguageName = (code: string) => {
  const lang = availableLanguages.find(l => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};

const goBack = () => {
  router.back();
};

const isFormValid = computed(() => {
  if (cardType.value === 'language') {
    if (!mainWord.value.trim()) return false;
    if (backLanguages.value.length > 0) {
      const hasTranslation = backLanguages.value.some(lang => translations.value[lang] && translations.value[lang].trim() !== '');
      if (!hasTranslation) return false;
    }
  } else {
    if (!standardFront.value.trim() || !standardBack.value.trim()) return false;
  }
  return true;
});

const saveCard = async () => {
  if (!isFormValid.value) return;

  const topic = topics.value.find(t => String(t.id) === topicId.value);
  if (!topic) return;
  
  const existingCard = topic.cards.find((c: any) => String(c.id) === cardId.value);
  if (!existingCard) return;

  const cardData = { ...existingCard };

  if (cardType.value === 'language') {
    cardData.type = 'language';
    cardData.words = { [frontLanguage.value]: mainWord.value.trim() };
    cardData.examples = {};
    for (const lang of backLanguages.value) {
      if (translations.value[lang]?.trim()) {
        cardData.words[lang] = translations.value[lang].trim();
      }
      if (examples.value[lang]?.trim()) {
        cardData.examples[lang] = examples.value[lang].trim();
      }
    }
  } else {
    cardData.type = 'standard';
    cardData.front = standardFront.value.trim();
    cardData.back = standardBack.value.trim();
  }

  if (cardTags.value.length > 0) {
    cardData.tags = [...cardTags.value];
  } else {
    cardData.tags = [];
  }

  await updateCard(topicId.value, cardData);
  
  router.back();
};
</script>


