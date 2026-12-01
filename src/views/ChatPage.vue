<template>
  <ion-page>
    <!-- Slim top bar: model chip on the left, history / new chat on the right -->
    <ion-header class="ion-no-border">
      <div
        class="flex items-center justify-between gap-3 px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] border-b border-slate-200/70 dark:border-slate-800"
        :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'"
      >
        <div class="flex items-center gap-2 min-w-0">
          <h1 class="m-0 text-lg font-bold tracking-tight text-slate-900 dark:text-white">{{ $t('chat.title') }}</h1>
          <ChatModelPicker />
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <AppButton variant="ghost" size="sm" icon :title="$t('chat.history')" :aria-label="$t('chat.history')" @click="isHistoryOpen = true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>
          </AppButton>
          <AppButton size="sm" icon :title="$t('chat.new_chat')" :aria-label="$t('chat.new_chat')" @click="newChat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </AppButton>
        </div>
      </div>
    </ion-header>

    <ion-content ref="contentRef" :fullscreen="false" color="light" @touchstart.passive="onEdgeTouchStart" @touchend.passive="onEdgeTouchEnd">
      <div class="flex flex-col min-h-full px-4 pt-4 pb-4 transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
        <div class="max-w-3xl mx-auto w-full grow flex flex-col">
          <ChatEmptyState v-if="messages.length === 0" @suggest="send" />
          <ChatMessageList v-else :messages="messages" :is-typing="isTyping" :is-generating="isGenerating" />
        </div>
      </div>
    </ion-content>

    <ion-footer class="ion-no-border transition-colors duration-300" :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'">
      <ChatInputBar :is-generating="isGenerating" @send="send" @stop="stop" />
    </ion-footer>

    <ChatHistoryDrawer
      :is-open="isHistoryOpen"
      :conversations="conversations"
      :current-id="currentId"
      @close="isHistoryOpen = false"
      @new="startNewChat"
      @open="openConversation"
      @remove="removeConversation"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { IonPage, IonHeader, IonContent, IonFooter } from '@ionic/vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import ChatModelPicker from '@/components/chat/ChatModelPicker.vue';
import ChatEmptyState from '@/components/chat/ChatEmptyState.vue';
import ChatMessageList from '@/components/chat/ChatMessageList.vue';
import ChatInputBar from '@/components/chat/ChatInputBar.vue';
import ChatHistoryDrawer from '@/components/chat/ChatHistoryDrawer.vue';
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

const {
  messages, isTyping, isGenerating, conversations, currentId, send, stop, newChat, open, remove
} = useChat(scrollToBottom);

const isHistoryOpen = ref(false);

const confirmDelete = async () => {
  const result = await modalStore.openModal({
    title: $t('chat.clear_chat'),
    message: $t('chat.clear_chat_confirm'),
    confirmText: $t('chat.clear_confirm_btn'),
    cancelText: $t('chat.clear_cancel_btn')
  });
  return result !== null;
};

const startNewChat = () => {
  newChat();
  isHistoryOpen.value = false;
};

// Swipe right starting at the left screen edge opens the drawer.
const EDGE_START_MAX_PX = 30;
const EDGE_SWIPE_MIN_PX = 60;
let edgeTouchStartX = -1;
const onEdgeTouchStart = (event: TouchEvent) => {
  const x = event.touches[0].clientX;
  edgeTouchStartX = x <= EDGE_START_MAX_PX ? x : -1;
};
const onEdgeTouchEnd = (event: TouchEvent) => {
  if (edgeTouchStartX >= 0 && event.changedTouches[0].clientX - edgeTouchStartX > EDGE_SWIPE_MIN_PX) {
    isHistoryOpen.value = true;
  }
  edgeTouchStartX = -1;
};

const openConversation = (id: string) => {
  open(id);
  isHistoryOpen.value = false;
};

const removeConversation = async (id: string) => {
  if (await confirmDelete()) await remove(id);
};
</script>
