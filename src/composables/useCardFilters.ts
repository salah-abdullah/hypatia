// Status/tag filters and sort order applied to a topic's cards in the flashcard viewer.
import { ref, computed, watch, toValue, type Ref, type MaybeRefOrGetter } from 'vue';
import type { Card } from '@/types/models';

const STATUS_STORAGE_KEY = 'activeStatusFilter';
const TAG_STORAGE_KEY = 'activeTagFilter';
const STATUS_VALUES = ['not_learned', 'learned'];

const viewCount = (card: Card) => card.learnedCount || 0;

// Pure: filters by status/tags (OR within each group, AND between groups), then sorts.
export function filterAndSortCards(cards: Card[], statuses: string[], tags: string[], sort: string): Card[] {
  let result = [...cards];

  if (statuses.length > 0) {
    result = result.filter(c =>
      (statuses.includes('not_learned') && viewCount(c) === 0) ||
      (statuses.includes('learned') && viewCount(c) > 0)
    );
  }
  if (tags.length > 0) {
    result = result.filter(c => c.tags?.some(t => tags.includes(t)));
  }

  if (sort === 'learn_status') result.sort((a, b) => viewCount(a) - viewCount(b));
  else if (sort === 'most_views') result.sort((a, b) => viewCount(b) - viewCount(a));
  return result;
}

const readStoredList = (key: string, fallback: string[]): string[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (Array.isArray(parsed)) return parsed;
  } catch (e) {
    console.warn(`Ignoring unreadable ${key} in localStorage`, e);
  }
  return fallback;
};

const persistList = (key: string, value: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Could not save ${key}`, e);
  }
};

const toggleInList = (list: Ref<string[]>, value: string) => {
  list.value = list.value.includes(value) ? list.value.filter(v => v !== value) : [...list.value, value];
};

export function useCardFilters(
  rawCards: MaybeRefOrGetter<Card[]>,
  globalFilter: MaybeRefOrGetter<string>,
  sortMode: MaybeRefOrGetter<string>
) {
  const globalAsStatuses = (filter: string) => (STATUS_VALUES.includes(filter) ? [filter] : []);

  const activeTagFilter = ref<string[]>(readStoredList(TAG_STORAGE_KEY, []));
  const activeStatusFilter = ref<string[]>(readStoredList(STATUS_STORAGE_KEY, globalAsStatuses(toValue(globalFilter))));

  watch(activeTagFilter, v => persistList(TAG_STORAGE_KEY, v), { deep: true });
  watch(activeStatusFilter, v => persistList(STATUS_STORAGE_KEY, v), { deep: true });
  watch(() => toValue(globalFilter), v => { activeStatusFilter.value = globalAsStatuses(v); });

  const availableTags = computed(() => {
    const tags = new Set<string>();
    toValue(rawCards).forEach(c => c.tags?.forEach(t => tags.add(t)));
    return [...tags].sort();
  });

  const cards = computed(() =>
    filterAndSortCards(toValue(rawCards), activeStatusFilter.value, activeTagFilter.value, toValue(sortMode))
  );

  const hasActiveFilter = computed(() => activeStatusFilter.value.length > 0 || activeTagFilter.value.length > 0);

  return {
    activeTagFilter: computed(() => activeTagFilter.value),
    activeStatusFilter: computed(() => activeStatusFilter.value),
    availableTags,
    cards,
    hasActiveFilter,
    toggleStatusFilter: (status: string) => toggleInList(activeStatusFilter, status),
    toggleTagFilter: (tag: string) => toggleInList(activeTagFilter, tag),
    clearStatusFilter: () => { activeStatusFilter.value = []; },
    clearTagFilter: () => { activeTagFilter.value = []; }
  };
}
