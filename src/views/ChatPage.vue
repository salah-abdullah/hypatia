<template>
  <ion-page>
    <ion-content ref="contentRef" :fullscreen="true" color="light">
      <div class="relative overflow-hidden flex flex-col min-h-full px-4 pt-8 pb-6 md:px-10 transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <AmbientOrbs />
        <div class="relative z-10 max-w-4xl mx-auto w-full h-full flex flex-col">

          <PageHeader :title="$t('chat.title')" icon="💬" badge="AI Tutor">
            <template #actions>
              <button @click="clearChat" class="flex items-center justify-center p-2 rounded-lg text-rose-500 hover:text-white dark:text-rose-400 hover:bg-rose-500 dark:hover:bg-rose-500 transition-colors border-none cursor-pointer" :title="$t('chat.clear_chat')">
                <ion-icon :icon="trashOutline" class="text-xl"></ion-icon>
              </button>
            </template>
          </PageHeader>

          <ChatEmptyState v-if="messages.length === 0" @suggest="send" />
          <ChatMessageList v-else :messages="messages" :is-typing="isTyping" />

        </div>
      </div>
    </ion-content>

    <ion-footer class="ion-no-border transition-colors duration-300" :class="isDarkMode ? 'bg-slate-900' : 'bg-slate-50'">
      <ChatInputBar :is-generating="isGenerating" @send="send" @stop="stop" />
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { IonPage, IonContent, IonFooter, IonIcon } from '@ionic/vue';
import { trashOutline } from 'ionicons/icons';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import ChatEmptyState from '@/components/chat/ChatEmptyState.vue';
import ChatMessageList from '@/components/chat/ChatMessageList.vue';
import ChatInputBar from '@/components/chat/ChatInputBar.vue';
import { useChat } from '@/composables/useChat';
import { useSettingsStore } from '@/store/settings';
import { useModalStore } from '@/store/modal';

const SCROLL_DURATION_MS = 300;

const { t: $t } = useI18n();
const { isDarkMode } = storeToRefs(useSettingsStore());
const modalStore = useModalStore();

const contentRef = ref<{ $el: HTMLIonContentElement } | null>(null);

const scrollToBottom = async () => {
  await nextTick();
  contentRef.value?.$el?.scrollToBottom(SCROLL_DURATION_MS);
};

const { messages, isTyping, isGenerating, send, stop, clear } = useChat(scrollToBottom);

const clearChat = async () => {
  const result = await modalStore.openModal({
    title: $t('chat.clear_chat'),
    message: $t('chat.clear_chat_confirm'),
    confirmText: $t('chat.clear_confirm_btn'),
    cancelText: $t('chat.clear_cancel_btn')
  });
  if (result !== null) clear();
};
</script>
