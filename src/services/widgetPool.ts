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

export const getCardFront = (card: Card, frontLanguage: string): string => {
  if (card.front) return card.front;
  if (card.words?.[frontLanguage]) return card.words[frontLanguage];
  if (card.words) return Object.values(card.words)[0] ?? '';
  return '';
};

export const getCardBack = (card: Card, backLanguages: string[]): string => {
  if (card.back) {
    return Array.isArray(card.back) ? card.back.join('\n') : card.back;
  }
  if (!card.words) return '';

  const lines: string[] = [];
  for (const langCode of backLanguages) {
    const word = card.words[langCode];
    if (!word) continue;
    const example = card.examples?.[langCode];
    lines.push(example ? `${word}\n"${example}"` : word);
  }
  if (lines.length === 0) {
    const values = Object.values(card.words);
    lines.push(String(values.length > 1 ? values[1] : values[0]));
  }
  return lines.join('\n\n');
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
export const buildWidgetPool = (
  cards: Card[],
  prefs: { frontLanguage: string; backLanguages: string[] },
  specificCard?: Card
): WidgetPoolEntry[] => {
  const pinned = specificCard ? (cards.find(c => c.id === specificCard.id) ?? specificCard) : undefined;
  const rest = shuffle(cards.filter(c => c.id !== pinned?.id));
  const ordered = pinned ? [pinned, ...rest] : rest;

  return ordered.slice(0, WIDGET_POOL_SIZE).map(card => ({
    f: String(getCardFront(card, prefs.frontLanguage)),
    b: String(getCardBack(card, prefs.backLanguages)),
    id: card.id,
    tId: card.topicId,
    v: card.learnedCount || 0
  }));
};
