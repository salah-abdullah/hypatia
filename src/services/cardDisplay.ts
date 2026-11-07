// How a card is shown in the quick-practice widget: front text and the list of back-side entries.
import type { Card } from '@/types/models';

export interface CardBackEntry {
  lang: string;
  text: string;
  example: string | null;
}

export const getCardFront = (card: Card | null, frontLanguage: string): string => {
  if (!card) return '';
  if (card.type === 'standard') return card.front ?? '';
  if (!card.words) return '';
  return card.words[frontLanguage] || Object.values(card.words)[0] || '';
};

export const getCardBacks = (
  card: Card | null,
  backLanguages: string[],
  getLanguageName: (code: string) => string
): CardBackEntry[] => {
  if (!card) return [];
  if (card.type === 'standard') {
    const back = Array.isArray(card.back) ? card.back.join(', ') : card.back ?? '';
    return [{ lang: '', text: back, example: null }];
  }
  const words = card.words;
  if (!words) return [];

  return backLanguages
    .map(code => ({
      lang: getLanguageName(code),
      text: words[code] ?? '',
      example: card.examples?.[code] ?? null
    }))
    .filter(entry => entry.text);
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
