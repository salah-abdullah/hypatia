import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import type { ChatMessage } from '@/services/ai';

const mocks = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('vue-router', () => ({ useRouter: () => ({ push: mocks.push }) }));

import ChatMessageList from '@/components/chat/ChatMessageList.vue';

const mountList = (messages: ChatMessage[]) =>
  mount(ChatMessageList, {
    props: { messages, isTyping: false, isGenerating: false },
    global: {
      mocks: { $t: (key: string) => key },
      stubs: { IonIcon: true, AppButton: true },
    },
  });

const reply = (sources?: ChatMessage['sources']): ChatMessage => ({ role: 'assistant', content: 'An answer.', sources });

describe('ChatMessageList sources', () => {
  beforeEach(() => mocks.push.mockReset());

  it('shows one chip per source under the reply', () => {
    const wrapper = mountList([
      { role: 'user', content: 'question' },
      reply([
        { topicId: 't1', cardId: 'a', title: 'What is a closure?' },
        { topicId: 't2', cardId: 'b', title: 'What is a promise?' },
      ]),
    ]);

    const chips = wrapper.findAll('li button');
    expect(chips.map(chip => chip.text())).toEqual(['What is a closure?', 'What is a promise?']);
    expect(wrapper.text()).toContain('chat.sources');
  });

  it('shows no sources section for replies without sources', () => {
    const wrapper = mountList([reply(), reply([])]);
    expect(wrapper.findAll('li button')).toHaveLength(0);
    expect(wrapper.text()).not.toContain('chat.sources');
  });

  it('opens the topic of a source when its chip is clicked', async () => {
    const wrapper = mountList([reply([{ topicId: 'vue_interview_questions_de', cardId: 'a', title: 'Q' }])]);

    await wrapper.find('li button').trigger('click');
    expect(mocks.push).toHaveBeenCalledWith('/topic/vue_interview_questions_de');
  });

  it('encodes topic ids that contain special characters', async () => {
    const wrapper = mountList([reply([{ topicId: 'my topic/1?', cardId: 'a', title: 'Q' }])]);

    await wrapper.find('li button').trigger('click');
    expect(mocks.push).toHaveBeenCalledWith('/topic/my%20topic%2F1%3F');
  });

  it('renders a source title as plain text, never as HTML', () => {
    const wrapper = mountList([reply([{ topicId: 't1', cardId: 'a', title: '<img src=x onerror=alert(1)>' }])]);

    expect(wrapper.find('li button img').exists()).toBe(false);
    expect(wrapper.find('li button').text()).toBe('<img src=x onerror=alert(1)>');
  });

  it('gives each chip the full title as a tooltip for truncated labels', () => {
    const title = 'A very long flashcard title that the chip will cut off';
    const wrapper = mountList([reply([{ topicId: 't1', cardId: 'a', title }])]);
    expect(wrapper.find('li button').attributes('title')).toBe(title);
  });
});
