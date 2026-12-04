// Search box state and the topic list filtered by it, for the library screen.
import { ref, readonly, computed, toValue, type MaybeRefOrGetter } from 'vue';
import type { Topic } from '@/types/models';

/** Pure: topics whose title or any tag contains the query (case-insensitive). Empty query keeps all. */
export function filterTopics(topics: Topic[], query: string): Topic[] {
  const q = query.toLowerCase().trim();
  if (!q) return topics;
  return topics.filter(t =>
    t.title.toLowerCase().includes(q) || (t.tags?.some((tag: string) => tag.toLowerCase().includes(q)) ?? false)
  );
}

/**
 * @param topics Topic list (ref, getter or plain array) to search in.
 * Must be called synchronously in `setup`, before any `await`.
 */
export function useTopicSearch(topics: MaybeRefOrGetter<Topic[]>) {
  const query = ref('');

  const filteredTopics = computed(() => filterTopics(toValue(topics), query.value));

  return {
    query: readonly(query),
    filteredTopics,
    setQuery: (value: string) => { query.value = value; }
  };
}
