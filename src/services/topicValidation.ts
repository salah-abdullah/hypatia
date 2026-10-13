import type { Card, Topic } from '@/types/models';
import { uid } from '@/utils/id';

const DEFAULT_TOPIC_ICON = '📚';
const DEFAULT_TOPIC_TITLE = 'Untitled topic';

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isStringRecord = (value: unknown): value is Record<string, string> =>
  isPlainObject(value) && Object.values(value).every(v => typeof v === 'string');

const toId = (value: unknown): string | null => {
  if (typeof value === 'string' && value.trim()) return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return null;
};

/** Returns a cleaned card, or null when the value cannot be rendered as a card. */
export const normalizeCard = (raw: unknown): Card | null => {
  if (!isPlainObject(raw)) return null;

  const hasFront = typeof raw.front === 'string' && raw.front.trim() !== '';
  const hasWords = isStringRecord(raw.words) && Object.keys(raw.words).length > 0;
  if (!hasFront && !hasWords) return null;

  const card: Card = { ...(raw as unknown as Card), id: toId(raw.id) ?? uid() };

  const back = raw.back;
  const isValidBack = typeof back === 'string' || (Array.isArray(back) && back.every(b => typeof b === 'string'));
  if (back !== undefined && !isValidBack) delete card.back;
  if (raw.words !== undefined && !hasWords) delete card.words;
  if (raw.examples !== undefined && !isStringRecord(raw.examples)) delete card.examples;
  if (typeof raw.learnedCount !== 'number') delete card.learnedCount;

  return card;
};

/** Returns a cleaned topic, or null when the value is not an object with a cards array. */
export const normalizeTopic = (raw: unknown): Topic | null => {
  if (!isPlainObject(raw) || !Array.isArray(raw.cards)) return null;

  const cards = raw.cards.map(normalizeCard).filter((c): c is Card => c !== null);
  return {
    ...(raw as unknown as Topic),
    id: toId(raw.id) ?? uid(),
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title : DEFAULT_TOPIC_TITLE,
    icon: typeof raw.icon === 'string' && raw.icon ? raw.icon : DEFAULT_TOPIC_ICON,
    description: typeof raw.description === 'string' ? raw.description : '',
    cards
  };
};

/**
 * Validates untrusted topic data (backup files, LLM output) and returns clean topics.
 * Invalid topics and cards are dropped; throws if nothing usable remains.
 */
export const normalizeTopics = (data: unknown): Topic[] => {
  if (!Array.isArray(data)) {
    throw new Error('Invalid format: expected an array of topics');
  }

  const topics = data.map(normalizeTopic).filter((t): t is Topic => t !== null);
  if (topics.length === 0) {
    throw new Error('Invalid format: no valid topics found');
  }
  return topics;
};
