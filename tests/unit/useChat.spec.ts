import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ChatMessage } from '@/services/ai';

const mocks = vi.hoisted(() => ({
  chatAIStream: vi.fn(),
  getRagContext: vi.fn(),
  saveConversation: vi.fn(),
}));

vi.mock('@/services/ai', () => ({ chatAIStream: mocks.chatAIStream, stopGeneration: vi.fn() }));
vi.mock('@/services/rag', () => ({ getRagContext: mocks.getRagContext }));
vi.mock('@/services/chatStorage', () => ({
  listConversations: vi.fn().mockResolvedValue([]),
  saveConversation: mocks.saveConversation,
  deleteConversation: vi.fn(),
  deriveTitle: () => 'title',
}));

import { toModelHistory, useChat } from '@/composables/useChat';

/** A reply stream that yields the given texts, each being the full reply so far. */
const streamOf = (...texts: string[]) => async function* () { for (const text of texts) yield text; };

const ragContext = {
  message: { role: 'system', content: 'Use these cards: - Q | A' } as ChatMessage,
  sources: [{ topicId: 't1', cardId: 'a', title: 'Q' }],
};

describe('toModelHistory', () => {
  it('puts the RAG message first and keeps the conversation order', () => {
    const history = toModelHistory(
      [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hello' }, { role: 'user', content: 'q' }],
      ragContext.message
    );
    expect(history.map(m => m.role)).toEqual(['system', 'user', 'assistant', 'user']);
    expect(history[0]).toBe(ragContext.message);
  });

  it('leaves out UI error notices, which would otherwise break the system-first rule', () => {
    const history = toModelHistory([
      { role: 'user', content: 'hi' },
      { role: 'system', content: 'Error: GPU lost' },
      { role: 'user', content: 'again' },
    ]);
    expect(history).toEqual([{ role: 'user', content: 'hi' }, { role: 'user', content: 'again' }]);
  });

  it('strips sources so the model only sees role and content', () => {
    const history = toModelHistory([
      { role: 'assistant', content: 'answer', sources: [{ topicId: 't', cardId: 'c', title: 'T' }] },
    ]);
    expect(history).toEqual([{ role: 'assistant', content: 'answer' }]);
  });
});

describe('useChat with RAG', () => {
  beforeEach(() => {
    // jsdom may not provide animation frames; run them right away so the reply is written immediately.
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    mocks.chatAIStream.mockReset().mockImplementation(streamOf('Hel', 'Hello'));
    mocks.getRagContext.mockReset().mockResolvedValue(null);
    mocks.saveConversation.mockReset().mockResolvedValue(undefined);
  });

  it('sends the RAG message to the model but never shows it in the chat', async () => {
    mocks.getRagContext.mockResolvedValue(ragContext);
    const chat = useChat(() => {});

    await chat.send('what is a closure?');

    const sent = mocks.chatAIStream.mock.calls[0][0] as ChatMessage[];
    expect(sent[0]).toEqual(ragContext.message);
    expect(sent[sent.length - 1]).toEqual({ role: 'user', content: 'what is a closure?' });
    expect(chat.messages.value.some(m => m.role === 'system')).toBe(false);
  });

  it('attaches the used cards to the assistant reply', async () => {
    mocks.getRagContext.mockResolvedValue(ragContext);
    const chat = useChat(() => {});

    await chat.send('question');

    const reply = chat.messages.value[chat.messages.value.length - 1];
    expect(reply).toMatchObject({ role: 'assistant', content: 'Hello', sources: ragContext.sources });
  });

  it('asks for context using the trimmed question', async () => {
    const chat = useChat(() => {});
    await chat.send('  spaced question  ');
    expect(mocks.getRagContext).toHaveBeenCalledWith('spaced question');
  });

  it('behaves as before when RAG has nothing: no system message and no sources', async () => {
    const chat = useChat(() => {});

    await chat.send('question');

    const sent = mocks.chatAIStream.mock.calls[0][0] as ChatMessage[];
    expect(sent).toEqual([{ role: 'user', content: 'question' }]);
    const reply = chat.messages.value[chat.messages.value.length - 1];
    expect(reply).toEqual({ role: 'assistant', content: 'Hello' });
  });

  it('keeps the chat working after an error notice', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.chatAIStream.mockImplementationOnce(async function* () {
      yield await Promise.reject(new Error('GPU lost'));
    });
    const chat = useChat(() => {});

    await chat.send('first');
    expect(chat.messages.value.some(m => m.role === 'system')).toBe(true);

    await chat.send('second');
    const sent = mocks.chatAIStream.mock.calls[1][0] as ChatMessage[];
    expect(sent.every(m => m.role !== 'system')).toBe(true);
    error.mockRestore();
  });

  it('saves the sources with the conversation', async () => {
    mocks.getRagContext.mockResolvedValue(ragContext);
    const chat = useChat(() => {});

    await chat.send('question');

    const saved = mocks.saveConversation.mock.calls[0][0];
    expect(saved.messages[saved.messages.length - 1].sources).toEqual(ragContext.sources);
  });
});
