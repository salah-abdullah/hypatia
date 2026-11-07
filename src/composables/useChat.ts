// Chat session state: message list, streaming a reply from the on-device model, stopping, clearing.
import { ref } from 'vue';
import { chatAIStream, stopGeneration, type ChatMessage } from '@/services/ai';
import { getErrorMessage } from '@/utils/error';

export function useChat(onContentChanged: () => void) {
  const messages = ref<ChatMessage[]>([]);
  // True from sending until the first streamed chunk arrives ("AI is thinking").
  const isTyping = ref(false);
  // True for the whole response.
  const isGenerating = ref(false);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isGenerating.value) return;

    messages.value.push({ role: 'user', content: trimmed });
    onContentChanged();
    isTyping.value = true;
    isGenerating.value = true;

    try {
      // The empty assistant message is filled in as the stream arrives, but is not sent to the model.
      const history = [...messages.value];
      const reply: ChatMessage = { role: 'assistant', content: '' };
      messages.value.push(reply);
      const replyIndex = messages.value.length - 1;

      for await (const chunk of chatAIStream(history)) {
        isTyping.value = false;
        messages.value[replyIndex].content = chunk;
        onContentChanged();
      }
    } catch (error: unknown) {
      console.error('Chat error:', error);
      messages.value.push({ role: 'system', content: 'Error: ' + getErrorMessage(error) });
    } finally {
      isTyping.value = false;
      isGenerating.value = false;
      onContentChanged();
    }
  };

  return {
    messages,
    isTyping,
    isGenerating,
    send,
    stop: stopGeneration,
    clear: () => { messages.value = []; }
  };
}
