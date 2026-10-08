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
          
          <div v-if="messages.length === 0" class="flex flex-col items-center justify-center grow text-center px-6 animate-[fadeIn_0.5s_ease-out]">
            <div class="relative w-24 h-24 mb-8">
              <div class="absolute inset-0 bg-gradient-to-br from-blue-500 to-violet-500 rounded-[2rem] blur-xl opacity-30 animate-[pulse_4s_ease-in-out_infinite]"></div>
              <div class="relative w-full h-full bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 rounded-[2rem] flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.2)] transform -rotate-6 hover:rotate-0 transition-transform duration-500 cursor-default">
                <ion-icon :icon="chatbubblesOutline" class="text-[3rem] text-blue-500 dark:text-blue-400 rotate-6"></ion-icon>
              </div>
            </div>
            <h2 class="text-[2rem] font-black text-slate-900 dark:text-white m-0 mb-3 tracking-tight">{{ $t('chat.start_conversation') }}</h2>
            <p class="text-slate-500 dark:text-slate-400 m-0 mb-10 leading-relaxed text-[1.1rem] max-w-md">{{ $t('chat.ask_questions') }}</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl">
              <AppButton block variant="secondary" class="shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all bg-white dark:bg-slate-800 !text-slate-700 dark:!text-slate-200 border border-slate-200 dark:border-slate-700" @click="sendSuggestion($t('chat.practice_spanish_prompt'))">{{ $t('chat.practice_spanish') }}</AppButton>
              <AppButton block variant="secondary" class="shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all bg-white dark:bg-slate-800 !text-slate-700 dark:!text-slate-200 border border-slate-200 dark:border-slate-700" @click="sendSuggestion($t('chat.quiz_me_prompt'))">{{ $t('chat.quiz_me') }}</AppButton>
              <AppButton block variant="secondary" class="shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all bg-white dark:bg-slate-800 !text-slate-700 dark:!text-slate-200 border border-slate-200 dark:border-slate-700" @click="sendSuggestion($t('chat.study_tips_prompt'))">{{ $t('chat.study_tips') }}</AppButton>
            </div>
          </div>

          <div class="flex flex-col gap-5 pb-4 grow" v-else>
            <div 
              v-for="(msg, index) in messages" 
              :key="index"
              class="flex w-full group"
              :class="{ 'justify-end': msg.role === 'user', 'justify-start': msg.role === 'assistant', 'justify-center': msg.role === 'system' }"
            >
              <div v-if="msg.role !== 'system'" class="max-w-[85%] py-4 px-5 rounded-[24px] text-[1.05rem] leading-relaxed animate-[slideUpFade_0.4s_cubic-bezier(0.16,1,0.3,1)_forwards] transition-all hover:shadow-lg" 
                   :class="msg.role === 'user' 
                     ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-br-[8px] shadow-[0_10px_25px_rgba(59,130,246,0.25)]' 
                     : 'bg-white/90 dark:bg-slate-800/90 backdrop-blur-md text-slate-900 dark:text-slate-50 border border-slate-200/50 dark:border-slate-700/50 rounded-bl-[8px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.15)]'">
                <div v-if="msg.role === 'assistant'" class="markdown-body m-0 break-words" v-html="renderMarkdown(msg.content)"></div>
                <div v-else class="m-0 break-words font-medium">{{ msg.content }}</div>
              </div>
              <div v-else class="text-red-500 text-[0.85rem] font-bold bg-red-50 dark:bg-red-900/20 py-2.5 px-5 rounded-2xl border border-red-100 dark:border-red-800/30 text-center self-center shadow-sm">
                {{ msg.content }}
              </div>
            </div>

            <div v-if="isTyping" class="flex justify-start py-2 animate-[slideIn_0.3s_ease-out]">
              <div class="flex items-center gap-2.5 py-2.5 px-5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-blue-500/20 rounded-full shadow-[0_8px_20px_rgba(59,130,246,0.12)] text-blue-500 text-[0.9rem] font-bold">
                <svg class="w-4.5 h-4.5 animate-[spinPulse_2s_linear_infinite]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
                </svg>
                <span class="tracking-wide">{{ $t('chat.ai_thinking') }}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </ion-content>

    <ion-footer class="ion-no-border transition-colors duration-300" :class="isDarkMode ? 'bg-slate-900' : 'bg-slate-50'">
      <div class="max-w-4xl mx-auto w-full px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <div class="fixed top-0 left-0 w-screen h-screen z-[90]" v-if="isDropdownOpen" @click="isDropdownOpen = false"></div>
        
        <div class="flex flex-col bg-white/70 dark:bg-slate-800/70 backdrop-blur-2xl border border-slate-200/60 dark:border-slate-700/60 rounded-[28px] p-3 shadow-[0_10px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.2)] transition-all duration-300 focus-within:border-blue-500/50 focus-within:ring-4 focus-within:ring-blue-500/10 hover:shadow-[0_15px_50px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_15px_50px_rgba(0,0,0,0.3)]">
          
          <div class="flex justify-start pb-2 pl-2">
            <div class="relative z-[100]">
              <AppButton variant="subtle" size="sm" @click="isDropdownOpen = !isDropdownOpen" class="bg-slate-100/50 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600 border border-slate-200/50 dark:border-slate-600/50 rounded-xl px-3 py-1.5 shadow-sm">
                <span class="text-[1.1rem] mr-1.5">{{ currentAiIcon }}</span>
                <span class="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px] font-bold text-[0.9rem] text-slate-700 dark:text-slate-200">{{ currentAiName }}</span>
                <svg class="text-slate-400 dark:text-slate-500 transition-transform duration-300 ml-1.5" :class="{ 'rotate-180': isDropdownOpen }" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </AppButton>
              
              <div class="absolute bottom-[calc(100%+12px)] left-0 min-w-[260px] bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-[24px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] border border-slate-200/60 dark:border-slate-700/60 p-2.5 opacity-0 invisible translate-y-4 scale-95 origin-bottom-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]" :class="{ 'opacity-100 visible translate-y-0 scale-100': isDropdownOpen }">
                <div class="text-[0.7rem] font-black uppercase text-slate-400 py-2 px-3.5 tracking-wider">{{ $t('chat.select_ai') }}</div>
                
                <div class="flex items-center gap-3.5 p-3 rounded-xl cursor-pointer transition-all duration-150 hover:not-[.opacity-50]:bg-slate-50 dark:hover:not-[.opacity-50]:bg-slate-700" @click="selectAi('cloud')" :class="{ 'opacity-50 cursor-not-allowed': !geminiApiKey, 'bg-blue-500/10 text-blue-600 dark:text-blue-400': currentDropdownValue === 'cloud' }">
                  <div class="flex items-center justify-center w-10 h-10 rounded-xl text-[1.3rem] bg-sky-500/10 shadow-sm">☁️</div>
                  <div class="flex flex-col">
                    <span class="text-[0.95rem] font-bold" :class="currentDropdownValue === 'cloud' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-slate-50'">{{ $t('settings.cloud') }}</span>
                    <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5" v-if="!geminiApiKey">{{ $t('chat.key_required') }}</span>
                    <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5" v-else>{{ $t('chat.fast_intelligent') }}</span>
                  </div>
                </div>
                
                <div class="flex items-center gap-3.5 p-3 rounded-xl cursor-pointer transition-all duration-150 hover:not-[.opacity-50]:bg-slate-50 dark:hover:not-[.opacity-50]:bg-slate-700" @click="selectAi('chrome')" :class="{ 'opacity-50 cursor-not-allowed': !isChromeAiAvailable, 'bg-blue-500/10 text-blue-600 dark:text-blue-400': currentDropdownValue === 'chrome' }">
                  <div class="flex items-center justify-center w-10 h-10 rounded-xl text-[1.3rem] bg-emerald-500/10 shadow-sm">🌐</div>
                  <div class="flex flex-col">
                    <span class="text-[0.95rem] font-bold" :class="currentDropdownValue === 'chrome' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-slate-50'">{{ $t('chat.chrome_native') }}</span>
                    <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5" v-if="!isChromeAiAvailable">{{ $t('chat.not_available') }}</span>
                    <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5" v-else>{{ $t('chat.zero_latency') }}</span>
                  </div>
                </div>

                <div class="h-px bg-slate-100 dark:bg-slate-700/50 my-2.5 mx-2"></div>
                <div class="text-[0.7rem] font-black uppercase text-slate-400 py-2 px-3.5 tracking-wider">{{ $t('chat.local_models') }}</div>
                
                <div class="flex items-center gap-3.5 p-3 rounded-xl cursor-pointer transition-all duration-150 hover:not-[.opacity-50]:bg-slate-50 dark:hover:not-[.opacity-50]:bg-slate-700" v-for="model in downloadedModels" :key="model" @click="selectAi(model)" :class="{ 'bg-blue-500/10 text-blue-600 dark:text-blue-400': currentDropdownValue === model }">
                  <div class="flex items-center justify-center w-10 h-10 rounded-xl text-[1.3rem] bg-violet-500/10 shadow-sm">💻</div>
                  <div class="flex flex-col">
                    <span class="text-[0.95rem] font-bold" :class="currentDropdownValue === model ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-slate-50'">{{ formatModelName(model) }}</span>
                    <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5">{{ $t('chat.runs_on_device') }}</span>
                  </div>
                </div>

                <div v-if="downloadedModels.length === 0" class="flex items-center gap-3.5 p-3 rounded-xl opacity-50 cursor-not-allowed">
                  <div class="flex items-center justify-center w-10 h-10 rounded-xl text-[1.3rem] bg-violet-500/10 opacity-50 shadow-sm">💻</div>
                  <div class="flex flex-col">
                    <span class="text-[0.95rem] font-bold text-slate-900 dark:text-slate-50">{{ $t('chat.no_local_models') }}</span>
                    <span class="text-[0.8rem] text-slate-500 font-medium leading-[1.3] mt-0.5">{{ $t('chat.download_one') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex items-end w-full px-1 relative">
            <textarea
              ref="inputRef"
              v-model="inputText"
              :placeholder="$t('chat.message_ai')"
              @keydown.enter.prevent="sendMessage"
              rows="1"
              class="flex-1 bg-transparent border-none py-2.5 pl-3 pr-2 text-[1.05rem] font-medium text-slate-900 dark:text-slate-50 resize-none outline-none max-h-[140px] min-h-[28px] placeholder-slate-400 dark:placeholder-slate-500"
            ></textarea>
            <button 
              class="flex items-center justify-center w-10 h-10 ml-1 mb-0.5 shrink-0 rounded-full transition-all duration-300 outline-none group" 
              :class="(isTyping || inputText.trim().length === 0) ? 'bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500' : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_4px_15px_rgba(59,130,246,0.25)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)] hover:-translate-y-0.5 active:scale-95'"
              @click="sendMessage"
              :disabled="isTyping || inputText.trim().length === 0"
            >
              <ion-icon :icon="sendOutline" class="text-[1.2rem] ml-[3px] group-active:translate-x-1 group-active:-translate-y-1 transition-transform"></ion-icon>
            </button>
          </div>
          
        </div>
      </div>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { ref, nextTick, computed } from 'vue';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonFooter, IonIcon, IonButtons, IonButton 
} from '@ionic/vue';
import { sendOutline, chatbubblesOutline, trashOutline } from 'ionicons/icons';
import { chatAIStream, ChatMessage } from '@/services/ai';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;
import { useI18n } from 'vue-i18n';

const { t: $t } = useI18n();
const settingsStore = useSettingsStore();
const { aiMode, downloadedModels, localModelId, geminiApiKey, isDarkMode } = storeToRefs(settingsStore);
const { setAiMode, setLocalModelId } = settingsStore;


const isChromeAiAvailable = computed(() => {
  return !!(window as any).ai;
});

const currentDropdownValue = ref(aiMode.value === 'local' ? localModelId.value : aiMode.value);
const isDropdownOpen = ref(false);

const currentAiIcon = computed(() => {
  if (currentDropdownValue.value === 'cloud') return '☁️';
  if (currentDropdownValue.value === 'chrome') return '🌐';
  return '💻';
});

const currentAiName = computed(() => {
  if (currentDropdownValue.value === 'cloud') return $t('settings.cloud');
  if (currentDropdownValue.value === 'chrome') return $t('chat.chrome_native');
  return formatModelName(currentDropdownValue.value);
});

const selectAi = (val: string) => {
  if (val === 'cloud' && !geminiApiKey.value) return;
  if (val === 'chrome' && !isChromeAiAvailable.value) return;
  
  currentDropdownValue.value = val;
  isDropdownOpen.value = false;
  
  if (val === 'cloud' || val === 'chrome') {
    setAiMode(val);
  } else {
    setAiMode('local');
    setLocalModelId(val);
  }
};

const formatModelName = (id: string) => {
  if (id.includes('gemma-2b')) return 'Gemma 2B';
  if (id.includes('Llama-3-8B')) return 'Llama 3';
  if (id.includes('Qwen2-0.5B')) return 'Qwen 0.5B';
  if (id.includes('Phi-3-mini')) return 'Phi-3 Mini';
  return id;
};

const contentRef = ref<any>(null);
const inputRef = ref<HTMLTextAreaElement | null>(null);

const inputText = ref('');
const messages = ref<ChatMessage[]>([]);
const isTyping = ref(false);

const renderMarkdown = (text: string) => {
  if (!text) return '';
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  // Handle <think> tags (Reasoning models)
  // First, parse fully closed think blocks (AI has finished thinking)
  html = html.replace(/&lt;think&gt;([\s\S]*?)&lt;\/think&gt;/gi, (match, content) => {
    return `<details class="ai-thought-process"><summary class="thought-header"><span class="thought-title">Thought Process</span></summary><div class="thought-content">${content}</div></details>`;
  });

  // Then, parse unclosed think blocks (AI is currently streaming thoughts)
  html = html.replace(/&lt;think&gt;([\s\S]*)$/i, (match, content) => {
    return `<details class="ai-thought-process" open><summary class="thought-header active-thinking"><span class="thought-title">Thinking</span><span class="pulsing-dot"></span></summary><div class="thought-content">${content}</div></details>`;
  });

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italics
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Newlines
  html = html.replace(/\n/g, '<br/>');

  return html;
};

const scrollToBottom = async () => {
  await nextTick();
  if (contentRef.value && contentRef.value.$el) {
    contentRef.value.$el.scrollToBottom(300);
  }
};

const sendSuggestion = (text: string) => {
  inputText.value = text;
  sendMessage();
};

const clearChat = () => {
  if (confirm("Are you sure you want to clear the conversation?")) {
    messages.value = [];
  }
};

const sendMessage = async () => {
  const text = inputText.value.trim();
  if (!text || isTyping.value) return;

  // Add user message
  messages.value.push({
    role: 'user',
    content: text
  });
  
  inputText.value = '';
  
  // Auto-resize textarea back to default
  if (inputRef.value) {
    inputRef.value.style.height = 'auto';
  }

  scrollToBottom();
  isTyping.value = true;

  try {
    // Add empty assistant message that will be populated via stream
    messages.value.push({
      role: 'assistant',
      content: ''
    });
    const assistantMessageIndex = messages.value.length - 1;
    
    const stream = chatAIStream(messages.value.slice(0, -1)); // Don't send the empty assistant message to the AI
    
    let isFirstChunk = true;
    for await (const chunk of stream) {
      if (isFirstChunk) {
        isTyping.value = false;
        isFirstChunk = false;
      }
      messages.value[assistantMessageIndex].content = chunk;
      scrollToBottom();
    }
  } catch (error: any) {
    console.error("Chat error:", error);
    messages.value.push({
      role: 'system',
      content: 'Error: ' + error.message
    });
  } finally {
    isTyping.value = false;
    scrollToBottom();
  }
};
</script>

<style scoped>
.markdown-body {
  margin: 0;
  word-break: break-word;
}
.markdown-body :deep(p:last-child) {
  margin-bottom: 0;
}
.markdown-body :deep(p:first-child) {
  margin-top: 0;
}
.markdown-body :deep(pre) {
  background: #f1f5f9;
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
}
.markdown-body :deep(code) {
  background: #f1f5f9;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
}
.markdown-body :deep(.ai-thought-process) {
  margin: 12px 0;
  border-left: 3px solid #3b82f6;
  background: linear-gradient(to right, rgba(59, 130, 246, 0.05), transparent);
  border-radius: 0 8px 8px 0;
  overflow: hidden;
  transition: all 0.3s ease;
}
.markdown-body :deep(.thought-header) {
  padding: 10px 14px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #3b82f6;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  user-select: none;
  list-style: none;
}
.markdown-body :deep(.thought-header::-webkit-details-marker) {
  display: none;
}
.markdown-body :deep(.thought-header::before) {
  content: '▶';
  font-size: 0.7rem;
  transition: transform 0.2s ease;
}
.markdown-body :deep(.ai-thought-process[open] .thought-header::before) {
  transform: rotate(90deg);
}
.markdown-body :deep(.thought-content) {
  padding: 0 14px 14px 32px;
  font-size: 0.9rem;
  color: #64748b;
  opacity: 0.9;
  line-height: 1.6;
}
.markdown-body :deep(.pulsing-dot) {
  width: 8px;
  height: 8px;
  background: #3b82f6;
  border-radius: 50%;
  margin-left: 4px;
  animation: pulseDot 1.5s infinite;
}
@keyframes pulseDot {
  0% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
  50% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 6px rgba(59, 130, 246, 0); }
  100% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}
</style>
