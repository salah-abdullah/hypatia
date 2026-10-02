<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="[--background:transparent] [--border-width:0] overflow-visible" style="contain: none;">
        <ion-title style="display: flex; align-items: center;">
          Chat
        </ion-title>
        <ion-buttons slot="end">
          <ion-button @click="clearChat" fill="clear" color="medium" title="Clear Chat">
            <ion-icon :icon="trashOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content ref="contentRef" class="ion-padding" style="--background: var(--bg-color, #f8fafc);">
      <div v-if="messages.length === 0" class="flex flex-col items-center justify-center h-full text-center px-6">
        <div class="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-blue-500/20 rounded-3xl flex items-center justify-center mb-6 shadow-[0_8px_32px_rgba(59,130,246,0.1)] -rotate-6">
          <ion-icon :icon="chatbubblesOutline" class="text-[40px] text-blue-500 rotate-6"></ion-icon>
        </div>
        <h2 class="text-[1.5rem] font-bold text-slate-900 dark:text-slate-50 m-0 mb-3">Start a Conversation</h2>
        <p class="text-slate-500 dark:text-slate-400 m-0 mb-8 leading-relaxed text-[1rem]">Ask questions about your flashcards, practice your language skills, or just chat with the AI.</p>
        <div class="flex flex-col gap-3 w-full max-w-[300px]">
          <button class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-[0.95rem] font-medium text-slate-900 dark:text-slate-50 shadow-sm transition-all duration-200 cursor-pointer active:bg-slate-200 dark:active:bg-slate-700 active:scale-95" @click="sendSuggestion('Let\'s practice some Spanish phrases.')">Practice Spanish</button>
          <button class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-[0.95rem] font-medium text-slate-900 dark:text-slate-50 shadow-sm transition-all duration-200 cursor-pointer active:bg-slate-200 dark:active:bg-slate-700 active:scale-95" @click="sendSuggestion('Can you quiz me on history?')">Quiz me</button>
          <button class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-[0.95rem] font-medium text-slate-900 dark:text-slate-50 shadow-sm transition-all duration-200 cursor-pointer active:bg-slate-200 dark:active:bg-slate-700 active:scale-95" @click="sendSuggestion('How do I memorize vocabulary faster?')">Study tips</button>
        </div>
      </div>

      <div class="flex flex-col gap-4 pb-6" v-else>
        <div 
          v-for="(msg, index) in messages" 
          :key="index"
          class="flex w-full"
          :class="{ 'justify-end': msg.role === 'user', 'justify-start': msg.role === 'assistant', 'justify-center': msg.role === 'system' }"
        >
          <div v-if="msg.role !== 'system'" class="max-w-[85%] py-3.5 px-4.5 rounded-3xl text-[1rem] leading-relaxed shadow-[0_4px_15px_rgba(0,0,0,0.05)] animate-[slideUpFade_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]" :class="msg.role === 'user' ? 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white rounded-br-md shadow-[0_4px_15px_rgba(59,130,246,0.3)]' : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 border border-slate-200 dark:border-slate-700 rounded-bl-md'">
            <div v-if="msg.role === 'assistant'" class="markdown-body m-0 break-words" v-html="renderMarkdown(msg.content)"></div>
            <div v-else class="m-0 break-words">{{ msg.content }}</div>
          </div>
          <div v-else class="text-red-500 text-[0.85rem] font-medium bg-red-50 dark:bg-red-900/30 py-2 px-4 rounded-xl text-center self-center">
            {{ msg.content }}
          </div>
        </div>

        <div v-if="isTyping" class="flex justify-start py-2 px-4 animate-[slideIn_0.3s_ease-out]">
          <div class="flex items-center gap-2 py-2 px-4 bg-white dark:bg-slate-800 border border-blue-500/30 rounded-full shadow-[0_4px_12px_rgba(59,130,246,0.1)] text-blue-500 text-[0.85rem] font-semibold">
            <svg class="w-4 h-4 animate-[spinPulse_2s_linear_infinite]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
            </svg>
            <span>AI is thinking...</span>
          </div>
        </div>
      </div>
    </ion-content>

    <ion-footer class="ion-no-border bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200/50 dark:border-slate-800/50 py-3 px-4 pb-[calc(12px+env(safe-area-inset-bottom))]">
      <div class="fixed top-0 left-0 w-screen h-screen z-[90]" v-if="isDropdownOpen" @click="isDropdownOpen = false"></div>
      
      <div class="flex flex-col bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[20px] p-2.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[inset_0_2px_4px_rgba(0,0,0,0.02),0_0_0_2px_rgba(59,130,246,0.1)]">
        
        <div class="flex justify-start pb-1.5 pl-1.5">
          <div class="relative z-[100]">
            <button class="flex items-center gap-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-2xl py-1 px-2.5 text-[0.85rem] font-semibold text-slate-900 dark:text-slate-50 cursor-pointer transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-600 hover:border-blue-500 active:translate-y-px" @click="isDropdownOpen = !isDropdownOpen">
              <span class="text-[1rem]">{{ currentAiIcon }}</span>
              <span class="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]">{{ currentAiName }}</span>
              <svg class="text-slate-500 transition-transform duration-300" :class="{ 'rotate-180': isDropdownOpen }" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            
            <div class="absolute bottom-[calc(100%+8px)] left-0 min-w-[240px] bg-white dark:bg-slate-800 rounded-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.15)] dark:shadow-[0_-10px_30px_rgba(0,0,0,0.3)] border border-slate-200 dark:border-slate-700 p-2 opacity-0 invisible translate-y-2.5 scale-95 origin-bottom-left transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]" :class="{ 'opacity-100 visible translate-y-0 scale-100': isDropdownOpen }">
              <div class="text-[0.75rem] font-bold uppercase text-slate-400 py-2 px-3 tracking-[0.5px]">Select AI Engine</div>
              
              <div class="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-150 hover:not-[.opacity-50]:bg-slate-50 dark:hover:not-[.opacity-50]:bg-slate-700" @click="selectAi('cloud')" :class="{ 'opacity-50 cursor-not-allowed': !geminiApiKey, 'bg-blue-500/10 text-blue-500': currentDropdownValue === 'cloud' }">
                <div class="flex items-center justify-center w-8 h-8 rounded-lg text-[1.1rem] bg-sky-500/10">☁️</div>
                <div class="flex flex-col">
                  <span class="text-[0.9rem] font-semibold" :class="currentDropdownValue === 'cloud' ? 'text-blue-500' : 'text-slate-900 dark:text-slate-50'">Cloud (Gemini)</span>
                  <span class="text-[0.75rem] text-slate-500 leading-[1.2] mt-0.5" v-if="!geminiApiKey">Key required in settings</span>
                  <span class="text-[0.75rem] text-slate-500 leading-[1.2] mt-0.5" v-else>Fast & intelligent</span>
                </div>
              </div>
              
              <div class="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-150 hover:not-[.opacity-50]:bg-slate-50 dark:hover:not-[.opacity-50]:bg-slate-700" @click="selectAi('chrome')" :class="{ 'opacity-50 cursor-not-allowed': !isChromeAiAvailable, 'bg-blue-500/10 text-blue-500': currentDropdownValue === 'chrome' }">
                <div class="flex items-center justify-center w-8 h-8 rounded-lg text-[1.1rem] bg-emerald-500/10">🌐</div>
                <div class="flex flex-col">
                  <span class="text-[0.9rem] font-semibold" :class="currentDropdownValue === 'chrome' ? 'text-blue-500' : 'text-slate-900 dark:text-slate-50'">Chrome Native</span>
                  <span class="text-[0.75rem] text-slate-500 leading-[1.2] mt-0.5" v-if="!isChromeAiAvailable">Not available</span>
                  <span class="text-[0.75rem] text-slate-500 leading-[1.2] mt-0.5" v-else>Zero latency, built-in</span>
                </div>
              </div>

              <div class="h-px bg-slate-100 dark:bg-slate-700 my-2"></div>
              <div class="text-[0.75rem] font-bold uppercase text-slate-400 py-2 px-3 tracking-[0.5px]">Local Models</div>
              
              <div class="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-150 hover:not-[.opacity-50]:bg-slate-50 dark:hover:not-[.opacity-50]:bg-slate-700" v-for="model in downloadedModels" :key="model" @click="selectAi(model)" :class="{ 'bg-blue-500/10 text-blue-500': currentDropdownValue === model }">
                <div class="flex items-center justify-center w-8 h-8 rounded-lg text-[1.1rem] bg-violet-500/10">💻</div>
                <div class="flex flex-col">
                  <span class="text-[0.9rem] font-semibold" :class="currentDropdownValue === model ? 'text-blue-500' : 'text-slate-900 dark:text-slate-50'">{{ formatModelName(model) }}</span>
                  <span class="text-[0.75rem] text-slate-500 leading-[1.2] mt-0.5">Runs entirely on device</span>
                </div>
              </div>

              <div v-if="downloadedModels.length === 0" class="flex items-center gap-3 p-2.5 rounded-xl opacity-50 cursor-not-allowed">
                <div class="flex items-center justify-center w-8 h-8 rounded-lg text-[1.1rem] bg-violet-500/10 opacity-50">💻</div>
                <div class="flex flex-col">
                  <span class="text-[0.9rem] font-semibold text-slate-900 dark:text-slate-50">No Local Models</span>
                  <span class="text-[0.75rem] text-slate-500 leading-[1.2] mt-0.5">Download one in Settings</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-end w-full">
          <textarea
            ref="inputRef"
            v-model="inputText"
            placeholder="Message AI..."
            @keydown.enter.prevent="sendMessage"
            rows="1"
            class="flex-1 bg-transparent border-none p-1.5 text-[1rem] text-slate-900 dark:text-slate-50 resize-none outline-none max-h-[120px] min-h-[24px] placeholder-slate-400"
          ></textarea>
          <button 
            class="bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 border-none w-[38px] h-[38px] rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 shrink-0 ml-2"
            :class="{ 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(59,130,246,0.4)]': inputText.trim().length > 0 }"
            @click="sendMessage"
            :disabled="isTyping || inputText.trim().length === 0"
          >
            <ion-icon :icon="sendOutline" class="text-[1.2rem] ml-0.5"></ion-icon>
          </button>
        </div>
        
      </div>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, nextTick, computed } from 'vue';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonFooter, IonIcon, IonButtons, IonButton 
} from '@ionic/vue';
import { sendOutline, chatbubblesOutline, trashOutline } from 'ionicons/icons';
import { chatAIStream, ChatMessage } from '@/services/ai';
import { aiMode, setAiMode, downloadedModels, localModelId, setLocalModelId, geminiApiKey } from '@/store/settings';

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
  if (currentDropdownValue.value === 'cloud') return 'Cloud (Gemini)';
  if (currentDropdownValue.value === 'chrome') return 'Chrome Native';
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
