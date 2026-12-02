import { describe, expect, it } from 'vitest';
import { isLowMemoryDevice, LOW_MEMORY_CONTEXT_WINDOW, pickContextWindowSize, pickRecommendedModel } from '@/services/modelInfo';
import type { WebGpuCapabilities } from '@/services/webgpu';

const GB = 1024 ** 3;
const caps = (overrides: Partial<WebGpuCapabilities> = {}): WebGpuCapabilities => ({
  isSupported: true,
  hasShaderF16: true,
  maxBufferSize: 4 * GB,
  maxStorageBufferBindingSize: 2 * GB,
  ...overrides,
});

const models = [
  { model_id: 'gemma-2b-it-q4f32_1-MLC', vram_required_MB: 2000 },
  { model_id: 'gemma-2b-it-q4f16_1-MLC', vram_required_MB: 1500 },
  { model_id: 'only-f32-q4f32_1-MLC', vram_required_MB: 1000 },
];

describe('pickRecommendedModel', () => {
  it('recommends the f16 twin of an f32 model when shader-f16 is supported', () => {
    expect(pickRecommendedModel('gemma-2b-it-q4f32_1-MLC', models, caps())).toBe('gemma-2b-it-q4f16_1-MLC');
  });

  it('recommends nothing without shader-f16 support', () => {
    expect(pickRecommendedModel('gemma-2b-it-q4f32_1-MLC', models, caps({ hasShaderF16: false }))).toBeNull();
  });

  it('recommends nothing when the model is not an f32 build', () => {
    expect(pickRecommendedModel('gemma-2b-it-q4f16_1-MLC', models, caps())).toBeNull();
  });

  it('recommends nothing when there is no f16 twin in the list', () => {
    expect(pickRecommendedModel('only-f32-q4f32_1-MLC', models, caps())).toBeNull();
  });

  it('recommends nothing when the f16 twin would not fit the device', () => {
    expect(pickRecommendedModel('gemma-2b-it-q4f32_1-MLC', models, caps({ maxBufferSize: 1 * GB }))).toBeNull();
  });
});

describe('pickContextWindowSize', () => {
  const model = (overrides: { context_window_size?: number; sliding_window_size?: number }) => ({
    model_id: 'm',
    overrides,
  });
  const lowMemory = caps({ maxBufferSize: 1 * GB });

  it('caps a larger fixed window on low-memory devices', () => {
    expect(pickContextWindowSize(model({ context_window_size: 4096 }), lowMemory)).toBe(LOW_MEMORY_CONTEXT_WINDOW);
  });

  it('keeps the default on devices with enough memory', () => {
    expect(pickContextWindowSize(model({ context_window_size: 4096 }), caps())).toBeUndefined();
  });

  it('keeps the default when the unknown device limit is 0', () => {
    expect(pickContextWindowSize(model({ context_window_size: 4096 }), caps({ maxBufferSize: 0 }))).toBeUndefined();
  });

  it('never raises a window that is already at or below the cap', () => {
    expect(pickContextWindowSize(model({ context_window_size: 1024 }), lowMemory)).toBeUndefined();
    expect(pickContextWindowSize(model({ context_window_size: LOW_MEMORY_CONTEXT_WINDOW }), lowMemory)).toBeUndefined();
  });

  it('skips sliding-window models, which reject a context window override', () => {
    expect(pickContextWindowSize(model({ context_window_size: -1, sliding_window_size: 4096 }), lowMemory)).toBeUndefined();
  });

  it('skips models without a known window', () => {
    expect(pickContextWindowSize(undefined, lowMemory)).toBeUndefined();
    expect(pickContextWindowSize({ model_id: 'm' }, lowMemory)).toBeUndefined();
  });
});

describe('isLowMemoryDevice', () => {
  it('is true only for a known buffer limit below 2 GiB', () => {
    expect(isLowMemoryDevice(caps({ maxBufferSize: 1 * GB }))).toBe(true);
    expect(isLowMemoryDevice(caps({ maxBufferSize: 2 * GB }))).toBe(false);
    expect(isLowMemoryDevice(caps({ maxBufferSize: 4 * GB }))).toBe(false);
  });

  it('is false when the limit is unknown', () => {
    expect(isLowMemoryDevice(caps({ maxBufferSize: 0 }))).toBe(false);
  });
});
