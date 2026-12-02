import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { useWebGpuCapabilities } from '@/composables/useWebGpuCapabilities';
import { resetWebGpuCapabilitiesCache } from '@/services/webgpu';

describe('useWebGpuCapabilities', () => {
  beforeEach(() => resetWebGpuCapabilitiesCache());
  afterEach(() => vi.unstubAllGlobals());

  it('is neither supported nor unsupported until detection has finished', () => {
    vi.stubGlobal('navigator', { gpu: { requestAdapter: () => new Promise(() => {}) } });
    const { capabilities, isUnsupported } = useWebGpuCapabilities();

    expect(capabilities.value).toBeUndefined();
    expect(isUnsupported.value).toBe(false);
  });

  it('reports unsupported once detection finds no WebGPU', async () => {
    vi.stubGlobal('navigator', {});
    const { capabilities, isUnsupported } = useWebGpuCapabilities();
    await flushPromises();

    expect(capabilities.value?.isSupported).toBe(false);
    expect(isUnsupported.value).toBe(true);
  });

  it('exposes the capabilities when WebGPU is available', async () => {
    vi.stubGlobal('navigator', {
      gpu: {
        requestAdapter: vi.fn().mockResolvedValue({
          features: { has: () => true },
          limits: { maxBufferSize: 100, maxStorageBufferBindingSize: 50 },
        }),
      },
    });
    const { capabilities, isUnsupported } = useWebGpuCapabilities();
    await flushPromises();

    expect(capabilities.value).toMatchObject({ isSupported: true, hasShaderF16: true, maxBufferSize: 100 });
    expect(isUnsupported.value).toBe(false);
  });
});
