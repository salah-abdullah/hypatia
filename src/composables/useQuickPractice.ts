// Quick-practice deck: a shuffled pool of cards from the selected topics, with prev/next
// navigation. Each shown card counts as a view and is mirrored to the Android widget.
import { ref, readonly, computed, watch, onMounted, onScopeDispose } from 'vue';
import { storeToRefs } from 'pinia';
import { Preferences } from '@capacitor/preferences';
import { useSettingsStore } from '@/store/settings';
import { useDatabaseStore } from '@/store/database';
import { WIDGET_KEYS } from '@/constants';
import { getCardFront, shuffled } from '@/services/cardDisplay';
import type { Card, Topic } from '@/types/models';

const VIEW_RECORD_DELAY_MS = 500;

interface DeckEntry {
  card: Card;
  topicId: string;
}

export function useQuickPractice() {
  const settingsStore = useSettingsStore();
  const { quickReviewTopics, frontLanguage } = storeToRefs(settingsStore);
  const dbStore = useDatabaseStore();
  const { topics, isDbReady } = storeToRefs(dbStore);

  const deck = ref<DeckEntry[]>([]);
  const currentIndex = ref(0);

  const current = computed(() => deck.value[currentIndex.value] ?? null);
  const currentCard = computed(() => current.value?.card ?? null);
  const currentTopicId = computed(() => current.value?.topicId ?? '');
  const currentTopic = computed(() => topics.value.find(t => t.id === currentTopicId.value));

  // An empty selection means "all topics".
  const selectedTopics = (): Topic[] =>
    quickReviewTopics.value.length > 0
      ? quickReviewTopics.value.map(id => topics.value.find(t => t.id === id)).filter((t): t is Topic => !!t)
      : topics.value;

  // The widget may already show a word; start on that card so app and widget agree.
  const indexOfWidgetWord = async (entries: DeckEntry[]) => {
    try {
      const { value: widgetWord } = await Preferences.get({ key: WIDGET_KEYS.WORD });
      if (!widgetWord) return 0;
      const index = entries.findIndex(e => getCardFront(e.card, frontLanguage.value) === widgetWord);
      return index !== -1 ? index : 0;
    } catch (e) {
      console.warn('Could not read the widget word', e);
      return 0;
    }
  };

  let viewTimer: ReturnType<typeof setTimeout> | undefined;

  const recordView = async (entry: DeckEntry) => {
    entry.card.learnedCount = (entry.card.learnedCount || 0) + 1;
    const updatedCard = { ...entry.card };
    await dbStore.updateCard(entry.topicId, updatedCard);
    await dbStore.updateNativeWidget(updatedCard);
    // Loaded lazily: the stats store depends on the database store.
    const { useStatsStore } = await import('@/store/stats');
    useStatsStore().updateStreak();
  };

  // Called whenever the shown card changes: sync the widget and count a view after a short dwell.
  const onCardShown = () => {
    const entry = current.value;
    if (!entry) return;

    dbStore.updateNativeWidget(entry.card);
    clearTimeout(viewTimer);
    viewTimer = setTimeout(() => recordView(entry), VIEW_RECORD_DELAY_MS);
  };

  let buildId = 0; // lets a newer rebuild supersede one still waiting on the widget word

  const rebuildDeck = async () => {
    const id = ++buildId;
    const entries = selectedTopics().flatMap(topic => topic.cards.map(card => ({ card, topicId: topic.id })));
    deck.value = shuffled(entries);
    const index = deck.value.length > 0 ? await indexOfWidgetWord(deck.value) : 0;
    if (id !== buildId) return;
    currentIndex.value = index;
    onCardShown();
  };

  const move = (step: number) => {
    if (deck.value.length === 0) return;
    currentIndex.value = (currentIndex.value + step + deck.value.length) % deck.value.length;
    onCardShown();
  };

  onMounted(() => { if (isDbReady.value) rebuildDeck(); });
  watch(isDbReady, ready => { if (ready) rebuildDeck(); });
  watch(quickReviewTopics, rebuildDeck);
  onScopeDispose(() => clearTimeout(viewTimer));

  return {
    deckSize: computed(() => deck.value.length),
    currentIndex: readonly(currentIndex),
    currentCard,
    currentTopicId,
    currentTopic,
    next: () => move(1),
    prev: () => move(-1)
  };
}
