<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="transparent-toolbar">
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

    <ion-content ref="contentRef" class="chat-content ion-padding">
      <div v-if="messages.length === 0" class="empty-state">
        <div class="empty-icon-wrapper">
          <ion-icon :icon="chatbubblesOutline" class="empty-icon"></ion-icon>
        </div>
        <h2>Start a Conversation</h2>
        <p>Ask questions about your flashcards, practice your language skills, or just chat with the AI.</p>
        <div class="suggestion-chips">
          <button class="chip" @click="sendSuggestion('Let\'s practice some Spanish phrases.')">Practice Spanish</button>
          <button class="chip" @click="sendSuggestion('Can you quiz me on history?')">Quiz me</button>
          <button class="chip" @click="sendSuggestion('How do I memorize vocabulary faster?')">Study tips</button>
        </div>
      </div>

      <div class="messages-container" v-else>
        <div 
          v-for="(msg, index) in messages" 
          :key="index"
          class="message-wrapper"
          :class="{ 'user-message': msg.role === 'user', 'ai-message': msg.role === 'assistant', 'system-message': msg.role === 'system' }"
        >
          <div v-if="msg.role !== 'system'" class="message-bubble">
            <div v-if="msg.role === 'assistant'" class="markdown-body" v-html="renderMarkdown(msg.content)"></div>
            <div v-else class="text-body">{{ msg.content }}</div>
          </div>
        </div>

        <div v-if="isTyping" class="ai-typing-status">
          <div class="ai-typing-pill">
            <svg class="sparkle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
            </svg>
            <span>AI is thinking...</span>
          </div>
        </div>
      </div>
    </ion-content>

    <ion-footer class="chat-footer ion-no-border">
      <div class="dropdown-backdrop" v-if="isDropdownOpen" @click="isDropdownOpen = false"></div>
      
      <div class="input-container">
        
        <div class="input-header">
          <div class="custom-ai-selector-wrapper">
            <button class="ai-selector-pill" @click="isDropdownOpen = !isDropdownOpen">
              <span class="ai-icon">{{ currentAiIcon }}</span>
              <span class="ai-name">{{ currentAiName }}</span>
              <svg class="chevron" :class="{ 'open': isDropdownOpen }" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            
            <div class="ai-dropdown-menu" :class="{ 'show': isDropdownOpen }">
              <div class="dropdown-header">Select AI Engine</div>
              
              <div class="dropdown-item" @click="selectAi('cloud')" :class="{ 'disabled': !geminiApiKey, 'active': currentDropdownValue === 'cloud' }">
                <div class="icon-wrapper cloud-icon">☁️</div>
                <div class="info">
                  <span class="name">Cloud (Gemini)</span>
                  <span class="sub" v-if="!geminiApiKey">Key required in settings</span>
                  <span class="sub" v-else>Fast & intelligent</span>
                </div>
              </div>
              
              <div class="dropdown-item" @click="selectAi('chrome')" :class="{ 'disabled': !isChromeAiAvailable, 'active': currentDropdownValue === 'chrome' }">
                <div class="icon-wrapper chrome-icon">🌐</div>
                <div class="info">
                  <span class="name">Chrome Native</span>
                  <span class="sub" v-if="!isChromeAiAvailable">Not available</span>
                  <span class="sub" v-else>Zero latency, built-in</span>
                </div>
              </div>

              <div class="dropdown-divider"></div>
              <div class="dropdown-header">Local Models</div>
              
              <div class="dropdown-item" v-for="model in downloadedModels" :key="model" @click="selectAi(model)" :class="{ 'active': currentDropdownValue === model }">
                <div class="icon-wrapper local-icon">💻</div>
                <div class="info">
                  <span class="name">{{ formatModelName(model) }}</span>
                  <span class="sub">Runs entirely on device</span>
                </div>
              </div>

              <div v-if="downloadedModels.length === 0" class="dropdown-item disabled">
                <div class="icon-wrapper local-icon" style="opacity: 0.5;">💻</div>
                <div class="info">
                  <span class="name">No Local Models</span>
                  <span class="sub">Download one in Settings</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="input-row">
          <textarea
            ref="inputRef"
            v-model="inputText"
            placeholder="Message AI..."
            @keydown.enter.prevent="sendMessage"
            rows="1"
            class="chat-input"
          ></textarea>
          <button 
            class="send-btn" 
            :class="{ 'active': inputText.trim().length > 0 }"
            @click="sendMessage"
            :disabled="isTyping || inputText.trim().length === 0"
          >
            <ion-icon :icon="sendOutline"></ion-icon>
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
  IonFooter, IonIcon, IonButtons, IonButton, IonSelect, IonSelectOption 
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
.chat-content {
  --background: var(--bg-color, #f8fafc);
}

.transparent-toolbar {
  --background: transparent;
  --border-width: 0;
  overflow: visible; /* Ensure dropdown can overflow */
}

ion-toolbar.transparent-toolbar {
  contain: none;
}

/* Custom AI Selector UI */
.custom-ai-selector-wrapper {
  position: relative;
  z-index: 100;
}

.dropdown-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 90;
}

.ai-selector-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--surface-color, #ffffff);
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 16px;
  padding: 4px 10px 4px 8px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary, #0f172a);
  cursor: pointer;
  transition: all 0.2s ease;
}

.ai-selector-pill:hover {
  background: var(--pill-bg, #f8fafc);
  border-color: var(--primary-color, #3b82f6);
}

.ai-selector-pill:active {
  transform: translateY(1px);
}

.ai-icon {
  font-size: 1rem;
}

.ai-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 140px;
}

.chevron {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--text-secondary, #64748b);
}

.chevron.open {
  transform: rotate(180deg);
}

.ai-dropdown-menu {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  min-width: 240px;
  background: var(--surface-color, #ffffff);
  border-radius: 16px;
  box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.15);
  border: 1px solid var(--border-color, #e2e8f0);
  padding: 8px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(10px) scale(0.95);
  transform-origin: bottom left;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.ai-dropdown-menu.show {
  opacity: 1;
  visibility: visible;
  transform: translateY(0) scale(1);
}

.dropdown-header {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-secondary, #94a3b8);
  padding: 8px 12px 4px 12px;
  letter-spacing: 0.5px;
}

.dropdown-divider {
  height: 1px;
  background: var(--border-color, #f1f5f9);
  margin: 8px 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.dropdown-item:hover:not(.disabled) {
  background: var(--pill-bg, #f8fafc);
}

.dropdown-item.active {
  background: rgba(59, 130, 246, 0.1);
}

.dropdown-item.active .name {
  color: var(--primary-color, #3b82f6);
}

.dropdown-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  font-size: 1.1rem;
}

.cloud-icon { background: rgba(14, 165, 233, 0.1); }
.chrome-icon { background: rgba(16, 185, 129, 0.1); }
.local-icon { background: rgba(139, 92, 246, 0.1); }

.dropdown-item .info {
  display: flex;
  flex-direction: column;
}

.dropdown-item .name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-primary, #0f172a);
}

.dropdown-item .sub {
  font-size: 0.75rem;
  color: var(--text-secondary, #64748b);
  line-height: 1.2;
  margin-top: 2px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  padding: 0 24px;
}

.empty-icon-wrapper {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #3b82f620, #8b5cf620);
  border: 1px solid rgba(59, 130, 246, 0.2);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(59, 130, 246, 0.1);
  transform: rotate(-5deg);
}

.empty-icon {
  font-size: 40px;
  color: var(--primary-color, #3b82f6);
  transform: rotate(5deg);
}

.empty-state h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary, #0f172a);
  margin: 0 0 12px 0;
}

.empty-state p {
  color: var(--text-secondary, #64748b);
  margin: 0 0 32px 0;
  line-height: 1.5;
  font-size: 1rem;
}

.suggestion-chips {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 300px;
}

.chip {
  background: var(--surface-color, #ffffff);
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-primary, #0f172a);
  box-shadow: var(--shadow-sm, 0 1px 2px 0 rgba(0, 0, 0, 0.05));
  transition: all 0.2s ease;
  cursor: pointer;
}

.chip:active {
  background: var(--pill-hover, #e2e8f0);
  transform: scale(0.98);
}

.messages-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
}

.message-wrapper {
  display: flex;
  width: 100%;
}

.user-message {
  justify-content: flex-end;
}

.ai-message {
  justify-content: flex-start;
}

.system-message {
  justify-content: center;
}

.message-bubble {
  max-width: 85%;
  padding: 14px 18px;
  border-radius: 24px;
  font-size: 1rem;
  line-height: 1.5;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  animation: slideUpFade 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  opacity: 0;
  transform: translateY(10px);
}

@keyframes slideUpFade {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.user-message .message-bubble {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  border-bottom-right-radius: 6px;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.ai-message .message-bubble {
  background: var(--surface-color, #ffffff);
  color: var(--text-primary, #0f172a);
  border: 1px solid var(--border-color, #e2e8f0);
  border-bottom-left-radius: 6px;
}

.system-message {
  color: var(--danger-color, #ef4444);
  font-size: 0.85rem;
  font-weight: 500;
  background: var(--danger-bg, #fef2f2);
  padding: 8px 16px;
  border-radius: 12px;
  text-align: center;
  align-self: center;
}

.message-bubble .text-body,
.markdown-body {
  margin: 0;
  word-break: break-word;
}

/* Markdown styling inside AI bubble */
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

/* AI Thought Process (<think> tag) styling */
.markdown-body :deep(.ai-thought-process) {
  margin: 12px 0;
  border-left: 3px solid var(--primary-color, #3b82f6);
  background: linear-gradient(to right, rgba(59, 130, 246, 0.05), transparent);
  border-radius: 0 8px 8px 0;
  overflow: hidden;
  transition: all 0.3s ease;
}

.markdown-body :deep(.thought-header) {
  padding: 10px 14px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--primary-color, #3b82f6);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  user-select: none;
  list-style: none; /* Hide default triangle */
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
  color: var(--text-secondary, #64748b);
  opacity: 0.9;
  line-height: 1.6;
}

/* Pulsing dot when actively thinking */
.markdown-body :deep(.pulsing-dot) {
  width: 8px;
  height: 8px;
  background: var(--primary-color, #3b82f6);
  border-radius: 50%;
  margin-left: 4px;
  animation: pulseDot 1.5s infinite;
}

@keyframes pulseDot {
  0% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
  50% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 6px rgba(59, 130, 246, 0); }
  100% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}

/* Floating AI Status Pill */
.ai-typing-status {
  display: flex;
  justify-content: flex-start;
  padding: 8px 16px;
  animation: slideIn 0.3s ease-out;
}

.ai-typing-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--surface-color, #ffffff);
  border: 1px solid rgba(59, 130, 246, 0.3);
  border-radius: 20px;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
  color: var(--primary-color, #3b82f6);
  font-size: 0.85rem;
  font-weight: 600;
}

.sparkle-icon {
  width: 16px;
  height: 16px;
  animation: spinPulse 2s linear infinite;
}

@keyframes spinPulse {
  0% { transform: scale(0.8) rotate(0deg); opacity: 0.6; }
  50% { transform: scale(1.1) rotate(180deg); opacity: 1; }
  100% { transform: scale(0.8) rotate(360deg); opacity: 0.6; }
}

@keyframes slideIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Footer Input Area */
.chat-footer {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid var(--border-color, rgba(226, 232, 240, 0.5));
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
}

:root[class~="dark"] .chat-footer {
  background: rgba(15, 23, 42, 0.8);
}

.footer-controls {
  padding: 8px 16px 0 16px;
  display: flex;
  justify-content: flex-start;
}

.input-container {
  display: flex;
  flex-direction: column;
  background: var(--input-bg, #f1f5f9);
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 20px;
  padding: 10px;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
  transition: all 0.2s ease;
}

.input-container:focus-within {
  border-color: var(--primary-color, #3b82f6);
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.02), 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.input-header {
  display: flex;
  justify-content: flex-start;
  padding-bottom: 6px;
  padding-left: 6px;
}

.input-row {
  display: flex;
  align-items: flex-end;
  width: 100%;
}

.chat-input {
  flex: 1;
  background: transparent;
  border: none;
  padding: 6px 6px;
  font-size: 1rem;
  color: var(--text-primary, #0f172a);
  resize: none;
  outline: none;
  max-height: 120px;
  min-height: 24px;
}

.chat-input::placeholder {
  color: var(--text-secondary, #94a3b8);
}

.send-btn {
  background: var(--pill-hover, #e2e8f0);
  color: var(--text-secondary, #94a3b8);
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 8px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  flex-shrink: 0;
}

.send-btn ion-icon {
  font-size: 20px;
  transition: transform 0.2s ease;
}

.send-btn.active {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: white;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.send-btn.active ion-icon {
  transform: scale(1.1) translateX(1px);
}

.send-btn:active {
  transform: scale(0.95);
}
</style>
