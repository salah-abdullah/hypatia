// Chat session state: message list, streaming a reply from the on-device model, stopping,
// and saving/restoring conversations locally (like a chat history sidebar, but on-device).
import { ref } from 'vue';
import { chatAIStream, stopGeneration, type ChatMessage } from '@/services/ai';
import {
  listConversations, saveConversation, deleteConversation, deriveTitle, type Conversation
} from '@/services/chatStorage';
import { getRagContext } from '@/services/rag';
import { getErrorMessage } from '@/utils/error';
import { createFrameBatcher } from '@/utils/frameBatcher';

/**
 * The messages to send to the model: the optional RAG context first (WebLLM only accepts a system
 * message at the start), then the conversation without the UI-only parts. Error notices (system
 * messages) and `sources` stay out of the model's view.
 */
export const toModelHistory = (messages: ChatMessage[], ragMessage?: ChatMessage): ChatMessage[] => {
  const conversation = messages
    .filter(message => message.role !== 'system')
    .map(({ role, content }) => ({ role, content }));
  return ragMessage ? [ragMessage, ...conversation] : conversation;
};

export function useChat(onContentChanged: () => void) {
  const messages = ref<ChatMessage[]>([]);
  // True from sending until the first streamed chunk arrives ("AI is thinking").
  const isTyping = ref(false);
  // True for the whole response.
  const isGenerating = ref(false);
  const conversations = ref<Conversation[]>([]);
  // Id of the conversation being shown; null until the first message of a new chat is saved.
  const currentId = ref<string | null>(null);
  let createdAt = 0;

  const refreshList = async () => {
    try {
      conversations.value = await listConversations();
    } catch (error: unknown) {
      console.error('Could not load chat history:', error);
    }
  };

  const persist = async () => {
    if (!messages.value.some(m => m.role === 'user')) return;
    if (!currentId.value) {
      currentId.value = crypto.randomUUID();
      createdAt = Date.now();
    }
    try {
      await saveConversation({
        id: currentId.value,
        title: deriveTitle(messages.value),
        createdAt,
        updatedAt: Date.now(),
        messages: messages.value
      });
      await refreshList();
    } catch (error: unknown) {
      console.error('Could not save chat:', error);
    }
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isGenerating.value) return;

    messages.value.push({ role: 'user', content: trimmed });
    onContentChanged();
    isTyping.value = true;
    isGenerating.value = true;

    // Chunks arrive per token; writing each one re-renders the whole Markdown reply every time.
    // Batching limits that to once per frame. The message may be gone if the chat was reset meanwhile.
    let replyIndex = -1;
    const replyWriter = createFrameBatcher<string>(text => {
      const reply = messages.value[replyIndex];
      if (!reply) return;
      reply.content = text;
      onContentChanged();
    });

    try {
      // Flashcards relevant to the question (null when RAG is off or finds nothing); never throws.
      const rag = await getRagContext(trimmed);
      const history = toModelHistory(messages.value, rag?.message);

      // The empty assistant message is filled in as the stream arrives, but is not sent to the model.
      messages.value.push({ role: 'assistant', content: '', ...(rag && { sources: rag.sources }) });
      replyIndex = messages.value.length - 1;

      for await (const chunk of chatAIStream(history)) {
        isTyping.value = false;
        replyWriter.push(chunk);
      }
    } catch (error: unknown) {
      console.error('Chat error:', error);
      messages.value.push({ role: 'system', content: 'Error: ' + getErrorMessage(error) });
    } finally {
      // Write the last chunk before saving, so the stored reply is complete.
      replyWriter.flush();
      isTyping.value = false;
      isGenerating.value = false;
      onContentChanged();
      // Save once the reply is finished (or stopped), not on every streamed chunk.
      await persist();
    }
  };

  const newChat = () => {
    if (isGenerating.value) stopGeneration();
    messages.value = [];
    currentId.value = null;
  };

  const open = (id: string) => {
    const found = conversations.value.find(c => c.id === id);
    if (!found || isGenerating.value) return;
    messages.value = found.messages.map(({ role, content, sources }) => ({ role, content, ...(sources && { sources }) }));
    currentId.value = found.id;
    createdAt = found.createdAt;
    onContentChanged();
  };

  const remove = async (id: string) => {
    try {
      await deleteConversation(id);
    } catch (error: unknown) {
      console.error('Could not delete chat:', error);
    }
    if (id === currentId.value) newChat();
    await refreshList();
  };

  void refreshList();

  return {
    messages,
    isTyping,
    isGenerating,
    conversations,
    currentId,
    send,
    stop: stopGeneration,
    newChat,
    open,
    remove
  };
}
