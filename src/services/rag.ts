// Retrieval-augmented chat: finds the flashcards most relevant to a question and turns them into a
// system message for the model plus a list of sources for the UI. Retrieval is best effort: any
// failure falls back to a normal chat without context.
import { embedTexts } from '@/services/embeddings';
import { cardToEmbeddingText } from '@/services/ragText';
import { getCardFront } from '@/services/cardDisplay';
import { vectorIndex } from '@/services/vectorIndex';
import type { ChatMessage, ChatSource } from '@/services/ai';
import { useDatabaseStore } from '@/store/database';
import { useSettingsStore } from '@/store/settings';

/**
 * Most characters of flashcard text given to the model. Small on purpose: on low-memory devices the
 * context window is 2048 tokens, and the conversation itself needs room too.
 */
export const RAG_CONTEXT_MAX_CHARS = 1200;

/** Longest source label shown in the chat UI. */
export const SOURCE_TITLE_MAX_CHARS = 60;

const RAG_INSTRUCTION =
  "The user is studying with their own flashcards. These cards from their library may be relevant to the " +
  "next question. Use them when they help answer it, and ignore them when they do not.";

/** A flashcard found for a question. */
export interface RetrievedCard {
  topicId: string;
  cardId: string;
  /** The card as one line of text for the model, starting with its topic. */
  line: string;
  /** Short label for the source chip in the UI. */
  title: string;
}

/** What chat needs for one question: an optional system message for the model and the cards behind it. */
export interface RagContext {
  message: ChatMessage;
  sources: ChatSource[];
}

const truncate = (text: string, maxChars: number) =>
  text.length > maxChars ? text.slice(0, maxChars - 1).trimEnd() + '…' : text;

/**
 * Packs retrieved cards (best first) into a system message without exceeding `maxChars` of card text.
 * A card that does not fit is left out, except the first, which is shortened so there is always some context.
 * Returns null when there are no cards.
 */
export const buildRagContext = (cards: RetrievedCard[], maxChars = RAG_CONTEXT_MAX_CHARS): RagContext | null => {
  const used: RetrievedCard[] = [];
  const lines: string[] = [];
  let remaining = maxChars;

  for (const card of cards) {
    const line = used.length === 0 ? truncate(card.line, remaining) : card.line;
    if (line.length > remaining) continue;
    used.push(card);
    lines.push(`- ${line}`);
    remaining -= line.length;
  }
  if (used.length === 0) return null;

  return {
    message: { role: 'system', content: `${RAG_INSTRUCTION}\n\n${lines.join('\n')}` },
    sources: used.map(({ topicId, cardId, title }) => ({ topicId, cardId, title })),
  };
};

/**
 * The cards in the user's library most similar to `question`, best first. Never throws: if the index is
 * empty, WebGPU is missing or anything else fails, it logs a warning and returns no cards.
 */
export const retrieveCards = async (question: string): Promise<RetrievedCard[]> => {
  try {
    if (!question.trim() || await vectorIndex.countIndexed() === 0) return [];

    const [queryVector] = await embedTexts([question], 'query');
    const hits = await vectorIndex.searchIndex(queryVector);

    const { topics } = useDatabaseStore();
    const { frontLanguage } = useSettingsStore();
    return hits.flatMap(({ topicId, cardId }) => {
      const topic = topics.find(t => String(t.id) === topicId);
      const card = topic?.cards.find(c => c.id === cardId);
      if (!topic || !card) return []; // deleted since the index was built

      const text = cardToEmbeddingText(card, topic.title);
      if (!text) return [];
      return [{
        topicId,
        cardId,
        line: text.replace(/\s*\n\s*/g, ' | '),
        title: truncate(getCardFront(card, frontLanguage) || topic.title, SOURCE_TITLE_MAX_CHARS),
      }];
    });
  } catch (err) {
    console.warn('Could not retrieve flashcards for the question', err);
    return [];
  }
};

/** Context for one chat question, or null when RAG is off or nothing relevant was found. */
export const getRagContext = async (question: string): Promise<RagContext | null> => {
  if (!useSettingsStore().ragEnabled) return null;
  return buildRagContext(await retrieveCards(question));
};
