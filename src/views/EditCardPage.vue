<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div class="page-container" :class="{ dark: isDarkMode }">
        
        <!-- Header -->
        <div class="header">
          <button class="back-btn" @click="goBack">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="page-title">Edit Card</h1>
          <div style="width: 48px"></div> <!-- Spacer -->
        </div>

        <div class="form-container">
          <div class="card-type-toggle">
            <button class="toggle-btn" :class="{ active: cardType === 'language' }" @click="cardType = 'language'">Language Card</button>
            <button class="toggle-btn" :class="{ active: cardType === 'standard' }" @click="cardType = 'standard'">Standard Q&A</button>
          </div>

          <template v-if="cardType === 'language'">
            <div class="section-card">
              <h2 class="section-title">Main Word</h2>
              <div class="input-group">
                <label>{{ getLanguageName(frontLanguage) }}</label>
                <input type="text" v-model="mainWord" :placeholder="'Enter word in ' + getLanguageName(frontLanguage)" :dir="frontLanguage === 'ar' ? 'rtl' : 'ltr'" />
              </div>
            </div>

            <div class="section-card" v-if="backLanguages.length > 0">
              <h2 class="section-title">Translations</h2>
              <div class="input-group" v-for="lang in backLanguages" :key="lang">
                <label>{{ getLanguageName(lang) }}</label>
                <input type="text" v-model="translations[lang]" :placeholder="'Translation in ' + getLanguageName(lang)" :dir="lang === 'ar' ? 'rtl' : 'ltr'" />
              </div>
            </div>

            <div class="section-card" v-if="backLanguages.length > 0">
              <h2 class="section-title">Example Sentences (Optional)</h2>
              <div class="input-group" v-for="lang in backLanguages" :key="lang + '_ex'">
                <label>{{ getLanguageName(lang) }}</label>
                <textarea v-model="examples[lang]" :placeholder="'Example in ' + getLanguageName(lang)" :dir="lang === 'ar' ? 'rtl' : 'ltr'" rows="2"></textarea>
              </div>
            </div>
          </template>

          <template v-if="cardType === 'standard'">
            <div class="section-card">
              <h2 class="section-title">Question (Front)</h2>
              <div class="input-group">
                <textarea v-model="standardFront" placeholder="e.g. What is the capital of France?" rows="3"></textarea>
              </div>
            </div>

            <div class="section-card">
              <h2 class="section-title">Answer (Back)</h2>
              <div class="input-group">
                <textarea v-model="standardBack" placeholder="e.g. Paris" rows="3"></textarea>
              </div>
            </div>
          </template>

          <div class="section-card">
            <h2 class="section-title">Tags (Optional)</h2>
            <div class="input-group">
              <div class="tags-list" v-if="cardTags.length > 0">
                <span class="tag-chip" v-for="tag in cardTags" :key="tag">
                  #{{ tag }}
                  <button class="remove-tag-btn" @click="removeTag(tag)">×</button>
                </span>
              </div>
              <div class="add-tag-wrapper">
                <input type="text" v-model="currentTagInput" placeholder="Add a tag... (e.g. verb)" @keyup.enter="addTag" />
                <button class="add-tag-btn" @click="addTag">Add</button>
              </div>
            </div>
          </div>

          <button class="save-btn" @click="saveCard" :disabled="!isFormValid">
            Save Changes
          </button>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { IonContent, IonPage, onIonViewWillEnter } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';
import { availableLanguages, frontLanguage, backLanguages, isDarkMode } from '@/store/settings';
import { topics, updateCard, isDbReady, loadDatabase } from '@/store/database';

const route = useRoute();
const router = useRouter();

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
        cardType.value = card.type;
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

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.page-container {
  --bg-color: #f8fafc;
  --surface-color: #ffffff;
  --text-primary: #0f172a;
  --text-secondary: #64748b;
  --border-color: #e2e8f0;
  --input-bg: #f8fafc;
  --btn-bg: #ffffff;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  --primary-color: #3b82f6;
}

.page-container.dark {
  --bg-color: #0f172a;
  --surface-color: #1e293b;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --border-color: #334155;
  --input-bg: #0f172a;
  --btn-bg: #1e293b;
  --btn-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.page-container {
  display: flex;
  flex-direction: column;
  padding: 40px 20px;
  background-color: var(--bg-color);
  font-family: 'Inter', sans-serif;
  min-height: 100%;
  box-sizing: border-box;
  transition: background-color 0.3s ease;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
}

.page-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.back-btn {
  background: var(--btn-bg);
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  box-shadow: var(--btn-shadow);
  cursor: pointer;
  transition: all 0.25s ease;
}

.back-btn svg { width: 24px; height: 24px; }
.back-btn:hover { color: var(--text-primary); transform: translateX(-4px); }

.card-type-toggle {
  display: flex;
  background: var(--surface-color);
  border-radius: 16px;
  padding: 6px;
  box-shadow: var(--btn-shadow);
  gap: 8px;
}

.toggle-btn {
  flex: 1;
  background: transparent;
  border: none;
  padding: 12px;
  border-radius: 12px;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 1rem;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-btn.active {
  background: var(--primary-color);
  color: white;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 600px;
  width: 100%;
  margin: 0 auto;
}

.section-card {
  background: var(--surface-color);
  padding: 24px;
  border-radius: 20px;
  box-shadow: var(--btn-shadow);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  margin-bottom: 8px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.input-group input, .input-group textarea {
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--input-bg);
  color: var(--text-primary);
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.input-group input:focus, .input-group textarea:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.save-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 18px;
  border-radius: 16px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
  transition: all 0.2s ease;
  margin-top: 16px;
}

.save-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 15px 35px rgba(59, 130, 246, 0.4);
}

.save-btn:disabled {
  background: var(--border-color);
  color: var(--text-secondary);
  box-shadow: none;
  cursor: not-allowed;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tag-chip {
  background: var(--bg-color);
  color: var(--text-primary);
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--border-color);
}

.remove-tag-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 1.1rem;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.remove-tag-btn:hover {
  color: #ef4444;
}

.add-tag-wrapper {
  display: flex;
  gap: 8px;
}

.add-tag-btn {
  background: var(--surface-color);
  color: var(--primary-color, #3b82f6);
  border: 1px solid var(--border-color);
  padding: 0 20px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.add-tag-btn:hover {
  background: var(--bg-color);
}
</style>
