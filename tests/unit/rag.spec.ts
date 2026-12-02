import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import type { Topic } from '@/types/models';

const mocks = vi.hoisted(() => ({
  topics: [] as Topic[],
  embedTexts: vi.fn(),
  vectorIndex: { countIndexed: vi.fn(), searchIndex: vi.fn() },
}));

vi.mock('@/store/database', () => ({ useDatabaseStore: () => ({ topics: mocks.topics }) }));
vi.mock('@/services/embeddings', () => ({ embedTexts: mocks.embedTexts }));
vi.mock('@/services/vectorIndex', () => ({ vectorIndex: mocks.vectorIndex }));

import {
  buildRagContext,
  getRagContext,
  RAG_CONTEXT_MAX_CHARS,
  retrieveCards,
  SOURCE_TITLE_MAX_CHARS,
  type RetrievedCard,
} from '@/services/rag';
import { useSettingsStore } from '@/store/settings';

const retrieved = (id: string, line: string, title = `Title ${id}`): RetrievedCard => ({
  topicId: 't1', cardId: id, line, title,
});

describe('buildRagContext', () => {
  it('returns null when there are no cards', () => {
    expect(buildRagContext([])).toBeNull();
  });

  it('lists the cards best first in a system message and reports them as sources', () => {
    const context = buildRagContext([retrieved('a', 'Topic | First'), retrieved('b', 'Topic | Second')]);

    expect(context?.message.role).toBe('system');
    const content = context?.message.content ?? '';
    expect(content.indexOf('- Topic | First')).toBeLessThan(content.indexOf('- Topic | Second'));
    expect(context?.sources).toEqual([
      { topicId: 't1', cardId: 'a', title: 'Title a' },
      { topicId: 't1', cardId: 'b', title: 'Title b' },
    ]);
  });

  it('leaves out cards that do not fit the budget and does not list them as sources', () => {
    const cards = [retrieved('a', 'x'.repeat(60)), retrieved('b', 'y'.repeat(60)), retrieved('c', 'z'.repeat(30))];
    const context = buildRagContext(cards, 100);

    expect(context?.sources.map(source => source.cardId)).toEqual(['a', 'c']);
    expect(context?.message.content).not.toContain('y'.repeat(60));
  });

  it('shortens the first card instead of dropping all context', () => {
    const context = buildRagContext([retrieved('a', 'x'.repeat(500))], 100);

    expect(context?.sources).toHaveLength(1);
    expect(context?.message.content).toContain('…');
    expect(context?.message.content.match(/x+/)?.[0].length).toBeLessThanOrEqual(100);
  });

  it('never gives the model more card text than the default budget', () => {
    const cards = Array.from({ length: 10 }, (_, i) => retrieved(`c${i}`, 'w'.repeat(400)));
    const context = buildRagContext(cards);
    // Only runs of 10+ "w" are card text; single letters also appear in the instruction sentence.
    const cardText = (context?.message.content.match(/w{10,}/g) ?? []).join('').length;

    expect(cardText).toBeLessThanOrEqual(RAG_CONTEXT_MAX_CHARS);
  });
});

describe('retrieveCards', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    mocks.topics.length = 0;
    mocks.topics.push({
      id: 't1', title: 'JavaScript', icon: '', description: '',
      cards: [{ id: 'a', type: 'standard', front: 'What is a closure?', back: 'A function with its scope.' }],
    });
    mocks.embedTexts.mockReset().mockResolvedValue([new Float32Array([1, 0])]);
    mocks.vectorIndex.countIndexed.mockReset().mockResolvedValue(10);
    mocks.vectorIndex.searchIndex.mockReset().mockResolvedValue([{ topicId: 't1', cardId: 'a', score: 0.9 }]);
  });

  it('embeds the question as a query and maps the hits back to cards', async () => {
    const cards = await retrieveCards('explain closures');

    expect(mocks.embedTexts).toHaveBeenCalledWith(['explain closures'], 'query');
    expect(cards).toEqual([{
      topicId: 't1',
      cardId: 'a',
      line: 'JavaScript | What is a closure? | A function with its scope.',
      title: 'What is a closure?',
    }]);
  });

  it('skips hits whose card was deleted after indexing', async () => {
    mocks.vectorIndex.searchIndex.mockResolvedValue([{ topicId: 't1', cardId: 'gone', score: 0.9 }]);
    expect(await retrieveCards('anything')).toEqual([]);
  });

  it('does not load the embedding model when the index is empty', async () => {
    mocks.vectorIndex.countIndexed.mockResolvedValue(0);

    expect(await retrieveCards('anything')).toEqual([]);
    expect(mocks.embedTexts).not.toHaveBeenCalled();
  });

  it('ignores blank questions', async () => {
    expect(await retrieveCards('   ')).toEqual([]);
    expect(mocks.vectorIndex.countIndexed).not.toHaveBeenCalled();
  });

  it('never throws: a failure gives no cards and a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mocks.embedTexts.mockRejectedValue(new Error('GPU lost'));

    expect(await retrieveCards('anything')).toEqual([]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('shortens long source titles', async () => {
    mocks.topics[0].cards[0] = { id: 'a', type: 'standard', front: 'q'.repeat(200), back: 'x' };
    const [card] = await retrieveCards('anything');
    expect(card.title.length).toBeLessThanOrEqual(SOURCE_TITLE_MAX_CHARS);
    expect(card.title.endsWith('…')).toBe(true);
  });
});

describe('getRagContext', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    mocks.topics.length = 0;
    mocks.topics.push({
      id: 't1', title: 'JavaScript', icon: '', description: '',
      cards: [{ id: 'a', type: 'standard', front: 'Q', back: 'A' }],
    });
    mocks.embedTexts.mockReset().mockResolvedValue([new Float32Array([1, 0])]);
    mocks.vectorIndex.countIndexed.mockReset().mockResolvedValue(1);
    mocks.vectorIndex.searchIndex.mockReset().mockResolvedValue([{ topicId: 't1', cardId: 'a', score: 0.9 }]);
  });

  it('does nothing while RAG is off', async () => {
    useSettingsStore().setRagEnabled(false);

    expect(await getRagContext('question')).toBeNull();
    expect(mocks.embedTexts).not.toHaveBeenCalled();
  });

  it('returns a system message and sources when RAG is on and cards match', async () => {
    useSettingsStore().setRagEnabled(true);
    const context = await getRagContext('question');

    expect(context?.message.role).toBe('system');
    expect(context?.sources).toEqual([{ topicId: 't1', cardId: 'a', title: 'Q' }]);
  });

  it('returns null when nothing matches', async () => {
    useSettingsStore().setRagEnabled(true);
    mocks.vectorIndex.searchIndex.mockResolvedValue([]);
    expect(await getRagContext('question')).toBeNull();
  });
});
