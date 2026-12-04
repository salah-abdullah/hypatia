import { ref } from 'vue';
import { filterTopics, useTopicSearch } from '@/composables/useTopicSearch';
import type { Topic } from '@/types/models';

const topics = [
  { id: 1, title: 'Biology', tags: ['science'] },
  { id: 2, title: 'History', tags: [] },
  { id: 3, title: 'Algebra' }
] as unknown as Topic[];

describe('filterTopics', () => {
  it('returns all topics for an empty or blank query', () => {
    expect(filterTopics(topics, '  ')).toHaveLength(3);
  });

  it('matches title and tags case-insensitively', () => {
    expect(filterTopics(topics, 'HIST').map(t => t.id)).toEqual([2]);
    expect(filterTopics(topics, 'Science').map(t => t.id)).toEqual([1]);
  });
});

describe('useTopicSearch', () => {
  it('reacts to source changes and setQuery', () => {
    const source = ref(topics);
    const { filteredTopics, setQuery, query } = useTopicSearch(source);
    setQuery('alg');
    expect(query.value).toBe('alg');
    expect(filteredTopics.value.map(t => t.id)).toEqual([3]);
    source.value = [];
    expect(filteredTopics.value).toEqual([]);
  });
});
