import type { Card } from '@/types/models';

export const WIDGET_POOL_SIZE = 50;

/** Compact shape read by the Android widget (keys are hard-coded in the Java side). */
export interface WidgetPoolEntry {
  f: string;
  b: string;
  id: string;
  tId?: string;
  v: number;
}

/** Widget front text: the card's question. */
export const getCardFront = (card: Card): string => card.front ?? '';

/** Widget back text: the card's answer; a list of answers goes on separate lines. */
export const getCardBack = (card: Card): string => {
  if (!card.back) return '';
  return Array.isArray(card.back) ? card.back.join('\n') : card.back;
};

/** Fisher–Yates shuffle; returns a new array. */
export const shuffle = <T>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/**
 * Builds the random pool the widget cycles through. When `specificCard` is given it is
 * placed at index 0, because the widget starts at CURRENT_INDEX 0 and credits views to
 * the pool entry at its current index.
 */
export const buildWidgetPool = (cards: Card[], specificCard?: Card): WidgetPoolEntry[] => {
  const pinned = specificCard ? (cards.find(c => c.id === specificCard.id) ?? specificCard) : undefined;
  const rest = shuffle(cards.filter(c => c.id !== pinned?.id));
  const ordered = pinned ? [pinned, ...rest] : rest;

  return ordered.slice(0, WIDGET_POOL_SIZE).map(card => ({
    f: getCardFront(card),
    b: getCardBack(card),
    id: card.id,
    tId: card.topicId,
    v: card.learnedCount || 0
  }));
};
