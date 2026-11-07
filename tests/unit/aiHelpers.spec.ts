import { describe, it, expect } from 'vitest';
import { formatModelLabel, formatModelShortName, getModelDescription } from '@/services/modelInfo';
import { buildLanguagePrompt, buildGeneralPrompt } from '@/services/topicPrompts';
import { countQueuedViews } from '@/services/widgetSync';

describe('modelInfo', () => {
  it('strips quantization noise and adds a speed hint based on parameter count', () => {
    expect(formatModelLabel('gemma-2b-it-q4f32_1-MLC')).toBe('gemma-2b-it (🏃 Fast/Balanced)');
    expect(formatModelLabel('Llama-3.1-8B-Instruct-q4f16_1-MLC')).toContain('🐢');
    expect(formatModelLabel('unknown-model-q4f16_1-MLC')).toBe('unknown-model');
  });

  it('uses a single emoji in the short label', () => {
    expect(formatModelShortName('Qwen2-1.5B-Instruct-q4f16_1-MLC')).toBe('Qwen2-1.5B-Instruct ⚡');
    expect(formatModelShortName('mystery')).toBe('mystery');
  });

  it('describes known families, VRAM and low-resource builds', () => {
    const desc = getModelDescription({ model_id: 'Llama-3.1-8B', vram_required_MB: 2048, low_resource_required: true });
    expect(desc).toContain('Llama 3.1');
    expect(desc).toContain('~2.0GB VRAM');
    expect(desc).toContain('Low-end');
    expect(getModelDescription({ model_id: 'zzz' })).toBe('Open-source language model.');
  });
});

describe('topicPrompts', () => {
  it('builds a language prompt that names every language in the example JSON', () => {
    const prompt = buildLanguagePrompt({
      topic: 'Food',
      description: 'Keep it simple',
      count: 5,
      languages: [{ code: 'en', name: 'English' }, { code: 'de', name: 'German' }]
    });
    expect(prompt).toContain('generate 5 cards for the topic "Food"');
    expect(prompt).toContain('English, German');
    expect(prompt).toContain('"de": "German word"');
    expect(prompt).toContain('Additional Instructions:\nKeep it simple');
  });

  it('falls back to defaults for an empty topic and zero count', () => {
    const prompt = buildGeneralPrompt({ topic: '  ', description: '', count: 0 });
    expect(prompt).toContain('generate 100 general Q&A cards for a topic of my choice');
    expect(prompt).not.toContain('Additional Instructions');
  });
});

describe('countQueuedViews', () => {
  it('counts widget views per topic and card', () => {
    const result = countQueuedViews([
      { tId: 't1', id: 'a' },
      { tId: 't1', id: 'a' },
      { tId: 't1', id: 'b' },
      { tId: 't2', id: 'c' }
    ]);
    expect(result.get('t1')?.get('a')).toBe(2);
    expect(result.get('t1')?.get('b')).toBe(1);
    expect(result.get('t2')?.get('c')).toBe(1);
  });
});
