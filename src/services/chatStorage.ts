// Local "chat history": one record per conversation in its own IndexedDB store.
// Kept separate from the topics store so backup import/export (which clears and iterates it) never touches chats.
import localforage from 'localforage';
import type { ChatMessage } from '@/services/ai';

const MAX_TITLE_LENGTH = 40;

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

const chatStore = localforage.createInstance({
  name: 'FlashcardApp',
  storeName: 'chats'
});

export function deriveTitle(messages: ChatMessage[]): string {
  const firstUser = messages.find(m => m.role === 'user')?.content.trim().replace(/\s+/g, ' ') ?? '';
  if (!firstUser) return '';
  return firstUser.length > MAX_TITLE_LENGTH ? firstUser.slice(0, MAX_TITLE_LENGTH).trimEnd() + '…' : firstUser;
}

function isConversation(value: unknown): value is Conversation {
  const c = value as Conversation | null;
  return !!c && typeof c.id === 'string' && typeof c.updatedAt === 'number' && Array.isArray(c.messages);
}

/** All saved conversations, newest first. Malformed records are skipped. */
export async function listConversations(): Promise<Conversation[]> {
  const items: Conversation[] = [];
  await chatStore.iterate((value) => {
    if (isConversation(value)) items.push(value);
  });
  return items.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveConversation(conversation: Conversation): Promise<void> {
  // Plain copy: reactive proxies can't be cloned into IndexedDB. Error notices (system) aren't history.
  const plain: Conversation = {
    ...conversation,
    messages: conversation.messages
      .filter(m => m.role !== 'system')
      .map(({ role, content, sources }) => ({
        role,
        content,
        ...(sources?.length && { sources: sources.map(source => ({ ...source })) })
      }))
  };
  await chatStore.setItem(plain.id, plain);
}

export async function deleteConversation(id: string): Promise<void> {
  await chatStore.removeItem(id);
}
