// Bridge to the Android home-screen widget via Capacitor Preferences.
// The key names in WIDGET_KEYS are hard-coded in the Java widget too; change both together.
import { Preferences } from '@capacitor/preferences';
import { WIDGET_KEYS } from '@/constants';
import { buildWidgetPool } from '@/services/widgetPool';
import type { Topic, Card } from '@/types/models';

export type ViewsByTopic = Map<string, Map<string, number>>;

// Counts the views the widget queued while the app was closed, per topic and card.
export const countQueuedViews = (queue: { tId: string; id: string }[]): ViewsByTopic => {
  const viewsByTopic: ViewsByTopic = new Map();
  for (const item of queue) {
    const cardViews = viewsByTopic.get(item.tId) ?? new Map<string, number>();
    cardViews.set(item.id, (cardViews.get(item.id) ?? 0) + 1);
    viewsByTopic.set(item.tId, cardViews);
  }
  return viewsByTopic;
};

// Returns the queued widget views, or null when there is nothing to process.
export const readQueuedViews = async (): Promise<ViewsByTopic | null> => {
  const { value } = await Preferences.get({ key: WIDGET_KEYS.VIEW_QUEUE });
  if (!value || value === '[]') return null;

  const queue = JSON.parse(value);
  if (!Array.isArray(queue) || queue.length === 0) return null;
  return countQueuedViews(queue);
};

export const clearQueuedViews = () => Preferences.set({ key: WIDGET_KEYS.VIEW_QUEUE, value: '[]' });

interface WidgetSettings {
  frontLanguage: string;
  backLanguages: string[];
}

// Publishes the word/definition/pool the widget shows. The widget starts at index 0,
// so the displayed word always comes from pool[0].
export const publishWidgetPool = async (
  topics: Topic[],
  quickReviewTopicIds: string[],
  settings: WidgetSettings,
  specificCard?: Card
) => {
  if (topics.length === 0) return;

  const targetTopics = quickReviewTopicIds.length > 0
    ? quickReviewTopicIds.map(id => topics.find(t => t.id === id)).filter((t): t is Topic => !!t)
    : topics;

  const allCards: Card[] = targetTopics.flatMap(t => t.cards.map(c => ({ ...c, topicId: t.id })));
  if (allCards.length === 0) return;

  const widgetPool = buildWidgetPool(allCards, settings, specificCard);
  const current = widgetPool[0];

  try {
    await Preferences.set({ key: WIDGET_KEYS.CURRENT_INDEX, value: '0' });
    await Preferences.set({ key: WIDGET_KEYS.WORD, value: current.f });
    await Preferences.set({ key: WIDGET_KEYS.DEFINITION, value: current.b });
    await Preferences.set({ key: WIDGET_KEYS.VIEWS, value: String(current.v) });
    await Preferences.set({ key: WIDGET_KEYS.POOL, value: JSON.stringify(widgetPool) });
  } catch (e) {
    console.warn('Failed to update widget preferences:', e);
  }
};
