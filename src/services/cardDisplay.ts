// How a card is shown in the quick-practice widget: its front and back text.
import type { Card } from '@/types/models';

/** The question side of a card, or an empty string when there is no card. */
export const getCardFront = (card: Card | null): string => card?.front ?? '';

/** The answer side of a card; a list of answers is joined with commas. */
export const getCardBack = (card: Card | null): string => {
  if (!card) return '';
  return Array.isArray(card.back) ? card.back.join(', ') : card.back ?? '';
};

// Fisher-Yates shuffle; returns a new array.
export const shuffled = <T>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
