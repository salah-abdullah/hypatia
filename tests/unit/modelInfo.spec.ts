import { describe, expect, it } from 'vitest';
import { pickRecommendedModel } from '@/services/modelInfo';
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
