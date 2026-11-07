<template>
  <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
    <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ $t('settings.ai_generator') }}</h2>
    <p class="text-[0.85rem] mb-4 mt-0" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">
      {{ $t('settings.generator_hint') }}
    </p>

    <div class="flex flex-col gap-2 mb-3">
      <label class="font-semibold mb-2" :class="labelClass">{{ $t('settings.topic_to_generate') }}</label>
      <input type="text" v-model="promptTopic" :placeholder="$t('settings.topic_to_generate_ph')" :class="[FIELD_CLASS, fieldTheme]" />
    </div>

    <div class="flex flex-col gap-2 mb-3">
      <label class="font-semibold mb-2" :class="labelClass">{{ $t('settings.description_optional') }}</label>
      <textarea v-model="promptDescription" :placeholder="$t('settings.description_optional_ph')" rows="2" :class="[FIELD_CLASS, fieldTheme, 'resize-y min-h-[80px]']"></textarea>
    </div>

    <div class="flex flex-col gap-2 mb-4">
      <label class="font-semibold mb-2" :class="labelClass">{{ $t('settings.number_of_cards') }}</label>
      <input type="number" v-model="promptCount" min="1" max="500" placeholder="100" :class="[FIELD_CLASS, fieldTheme]" />
    </div>

    <div class="flex rounded-2xl p-1.5 gap-2 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] mb-4" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
      <AppButton class="flex-1" :variant="promptType === 'language' ? 'primary' : 'subtle'" @click="promptType = 'language'">{{ $t('settings.language_deck') }}</AppButton>
      <AppButton class="flex-1" :variant="promptType === 'general' ? 'primary' : 'subtle'" @click="promptType = 'general'">{{ $t('settings.general_deck') }}</AppButton>
    </div>

    <div class="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
      <textarea readonly class="w-full p-3 font-mono text-[0.8rem] bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg resize-y min-h-[120px] max-h-[300px] outline-none" :value="aiPromptText"></textarea>
      <div class="flex gap-2 mt-2">
        <AppButton class="flex-[2]" @click="generateTopic" :disabled="isGlobalGenerating" :loading="isGlobalGenerating">
          <svg v-if="!isGlobalGenerating" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
          {{ isGlobalGenerating ? $t('settings.generating') : $t('settings.generate_auto') }}
        </AppButton>
        <AppButton class="flex-1" variant="ghost" @click="copyPrompt" :disabled="isGlobalGenerating">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          {{ copyButtonText }}
        </AppButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import { useSettingsStore } from '@/store/settings';
import { useDatabaseStore } from '@/store/database';
import { useUIStore } from '@/store/ui';
import { generateTopicJSON } from '@/services/ai';
import { normalizeTopics } from '@/services/topicValidation';
import { buildLanguagePrompt, buildGeneralPrompt } from '@/services/topicPrompts';
import { getErrorMessage } from '@/utils/error';

const FIELD_CLASS = 'w-full p-4 rounded-xl border font-inherit text-[1rem] outline-none transition-colors duration-200 focus:border-blue-500';
const LARGE_REQUEST_THRESHOLD = 20;
const COPIED_LABEL_MS = 2000;

useI18n(); // enables $t in the template
const router = useRouter();
const settingsStore = useSettingsStore();
const { isDarkMode, frontLanguage, backLanguages } = storeToRefs(settingsStore);
const { saveRawTopic } = useDatabaseStore();
const { isGlobalGenerating, globalGeneratingText } = storeToRefs(useUIStore());

const labelClass = computed(() => (isDarkMode.value ? 'text-slate-50' : 'text-slate-900'));
const fieldTheme = computed(() => (isDarkMode.value ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-100 border-transparent text-slate-900'));

// ---- Prompt ----

const promptType = ref<'language' | 'general'>('language');
const promptTopic = ref('');
const promptDescription = ref('');
const promptCount = ref(10);

const getLanguageName = (code: string) => {
  const lang = settingsStore.availableLanguages.find(l => l.code === code);
  return lang ? lang.name : code.toUpperCase();
};

const aiPromptText = computed(() => {
  const options = { topic: promptTopic.value, description: promptDescription.value, count: promptCount.value };
  if (promptType.value === 'general') return buildGeneralPrompt(options);

  const languages = [frontLanguage.value, ...backLanguages.value].map(code => ({ code, name: getLanguageName(code) }));
  return buildLanguagePrompt({ ...options, languages });
});

const copyButtonText = ref('Copy Prompt');
const copyPrompt = async () => {
  try {
    await navigator.clipboard.writeText(aiPromptText.value);
    copyButtonText.value = 'Copied!';
    setTimeout(() => { copyButtonText.value = 'Copy Prompt'; }, COPIED_LABEL_MS);
  } catch (err) {
    console.warn('Failed to copy prompt', err);
    alert('Failed to copy prompt');
  }
};

// ---- Generation ----

const generateTopic = async () => {
  if (promptCount.value > LARGE_REQUEST_THRESHOLD) {
    const proceed = confirm(`You requested ${promptCount.value} cards. Generating a large number of cards can take a very long time and the AI may hit output limits, resulting in errors. It is recommended to generate 10-20 cards at a time. Do you want to proceed anyway?`);
    if (!proceed) return;
  }

  isGlobalGenerating.value = true;
  globalGeneratingText.value = 'Generating flashcards...';
  try {
    // LLM output is untrusted: drop malformed topics/cards before anything is stored.
    const schemaOptions = {
      deckType: promptType.value,
      languages: [frontLanguage.value, ...backLanguages.value],
      maxCards: promptCount.value
    };
    const generatedTopics = normalizeTopics(await generateTopicJSON(aiPromptText.value, schemaOptions));
    // Sequential on purpose: saveRawTopic's id-collision check must see earlier saves.
    for (const topic of generatedTopics) {
      await saveRawTopic(topic);
    }
    alert('Topic generated and saved successfully! Check your Library.');
    router.push('/library');
  } catch (err: unknown) {
    console.error(err);
    alert('Failed to generate topic: ' + getErrorMessage(err));
  } finally {
    isGlobalGenerating.value = false;
  }
};
</script>
