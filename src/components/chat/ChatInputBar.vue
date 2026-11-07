<template>
  <div class="max-w-4xl mx-auto w-full px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
    <div class="flex flex-col bg-white/70 dark:bg-slate-800/70 backdrop-blur-2xl border border-slate-200/60 dark:border-slate-700/60 rounded-[28px] p-3 shadow-[0_10px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.2)] transition-all duration-300 focus-within:border-blue-500/50 focus-within:ring-4 focus-within:ring-blue-500/10 hover:shadow-[0_15px_50px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_15px_50px_rgba(0,0,0,0.3)]">

      <div class="flex justify-start pb-2 pl-2">
        <ChatModelPicker />
      </div>

      <div class="flex items-end w-full px-1 relative">
        <textarea
          ref="inputRef"
          v-model="text"
          :placeholder="$t('chat.message_ai')"
          @keydown.enter.prevent="submit"
          rows="1"
          class="flex-1 bg-transparent border-none py-2.5 pl-3 pr-2 text-[1.05rem] font-medium text-slate-900 dark:text-slate-50 resize-none outline-none max-h-[140px] min-h-[28px] placeholder-slate-400 dark:placeholder-slate-500"
        ></textarea>
        <button
          v-if="isGenerating"
          class="flex items-center justify-center w-10 h-10 ml-1 mb-0.5 shrink-0 rounded-full transition-all duration-300 outline-none bg-rose-500 text-white shadow-[0_4px_15px_rgba(244,63,94,0.25)] hover:bg-rose-600 active:scale-95"
          @click="emit('stop')"
          :title="$t('chat.stop_generating')"
          :aria-label="$t('chat.stop_generating')"
        >
          <ion-icon :icon="stopOutline" class="text-[1.2rem]"></ion-icon>
        </button>
        <button
          v-else
          class="flex items-center justify-center w-10 h-10 ml-1 mb-0.5 shrink-0 rounded-full transition-all duration-300 outline-none group"
          :class="canSend ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_4px_15px_rgba(59,130,246,0.25)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)] hover:-translate-y-0.5 active:scale-95' : 'bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500'"
          @click="submit"
          :disabled="!canSend"
        >
          <ion-icon :icon="sendOutline" class="text-[1.2rem] ml-[3px] group-active:translate-x-1 group-active:-translate-y-1 transition-transform"></ion-icon>
        </button>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonIcon } from '@ionic/vue';
import { sendOutline, stopOutline } from 'ionicons/icons';
import ChatModelPicker from './ChatModelPicker.vue';

const props = defineProps<{ isGenerating: boolean }>();
const emit = defineEmits<{ send: [text: string]; stop: [] }>();

const text = ref('');
const inputRef = ref<HTMLTextAreaElement | null>(null);

const canSend = computed(() => !props.isGenerating && text.value.trim().length > 0);

const submit = () => {
  if (!canSend.value) return;
  emit('send', text.value);
  text.value = '';
  if (inputRef.value) inputRef.value.style.height = 'auto'; // shrink the auto-grown textarea back
};
</script>
