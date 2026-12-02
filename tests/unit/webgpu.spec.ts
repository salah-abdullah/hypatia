import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  canRunModel,
  isGpuDeviceLostError,
  getWebGpuCapabilities,
  resetWebGpuCapabilitiesCache,
  UNSUPPORTED_WEBGPU,
  type WebGpuCapabilities,
} from '@/services/webgpu';

const stubGpu = (gpu: unknown) => vi.stubGlobal('navigator', { gpu });

describe('getWebGpuCapabilities', () => {
  beforeEach(() => resetWebGpuCapabilitiesCache());
  afterEach(() => vi.unstubAllGlobals());

  it('reports unsupported when navigator.gpu is missing', async () => {
    stubGpu(undefined);
    expect(await getWebGpuCapabilities()).toEqual(UNSUPPORTED_WEBGPU);
  });

  it('reports unsupported when no adapter is available', async () => {
    stubGpu({ requestAdapter: vi.fn().mockResolvedValue(null) });
    expect((await getWebGpuCapabilities()).isSupported).toBe(false);
  });

  it('reports unsupported when requesting an adapter throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    stubGpu({ requestAdapter: vi.fn().mockRejectedValue(new Error('boom')) });
    expect((await getWebGpuCapabilities()).isSupported).toBe(false);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('does not remember a failed request, so the next call asks again', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const requestAdapter = vi.fn()
      .mockRejectedValueOnce(new Error('temporary'))
      .mockResolvedValueOnce({
        features: { has: () => false },
        limits: { maxBufferSize: 1, maxStorageBufferBindingSize: 1 },
      });
    stubGpu({ requestAdapter });

    expect((await getWebGpuCapabilities()).isSupported).toBe(false);
    expect((await getWebGpuCapabilities()).isSupported).toBe(true);
    expect(requestAdapter).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  it('reads shader-f16 support and limits from the adapter', async () => {
    stubGpu({
      requestAdapter: vi.fn().mockResolvedValue({
        features: { has: (f: string) => f === 'shader-f16' },
        limits: { maxBufferSize: 4096, maxStorageBufferBindingSize: 2048 },
      }),
    });
    expect(await getWebGpuCapabilities()).toEqual({
      isSupported: true,
      hasShaderF16: true,
      maxBufferSize: 4096,
      maxStorageBufferBindingSize: 2048,
    });
  });

  it('detects only once and reuses the result', async () => {
    const requestAdapter = vi.fn().mockResolvedValue(null);
    stubGpu({ requestAdapter });
    await getWebGpuCapabilities();
    await getWebGpuCapabilities();
    expect(requestAdapter).toHaveBeenCalledTimes(1);
  });
});

describe('canRunModel', () => {
  const caps = (overrides: Partial<WebGpuCapabilities> = {}): WebGpuCapabilities => ({
    isSupported: true,
    hasShaderF16: false,
    maxBufferSize: 2048 * 1024 * 1024,
    maxStorageBufferBindingSize: 0,
    ...overrides,
  });

  it('rejects everything without WebGPU', () => {
    expect(canRunModel({ vram_required_MB: 100 }, UNSUPPORTED_WEBGPU)).toBe(false);
  });

  it('accepts models that fit within the max buffer size', () => {
    expect(canRunModel({ vram_required_MB: 1024 }, caps())).toBe(true);
  });

  it('rejects models larger than the max buffer size', () => {
    expect(canRunModel({ vram_required_MB: 4096 }, caps())).toBe(false);
  });

  it('accepts models without a reported requirement or when the limit is unknown', () => {
    expect(canRunModel({}, caps())).toBe(true);
    expect(canRunModel({ vram_required_MB: 99999 }, caps({ maxBufferSize: 0 }))).toBe(true);
  });
});

describe('isGpuDeviceLostError', () => {
  it('recognizes WebLLM device-lost errors by name', () => {
    const err = new Error('anything');
    err.name = 'DeviceLostError';
    expect(isGpuDeviceLostError(err)).toBe(true);
  });

  it('recognizes device-lost errors that lost their class crossing the worker boundary', () => {
    expect(isGpuDeviceLostError(new Error('The WebGPU device was lost while loading the model.'))).toBe(true);
    expect(isGpuDeviceLostError(new Error('Device is lost'))).toBe(true);
  });

  it('ignores other errors and non-errors', () => {
    expect(isGpuDeviceLostError(new Error('network failed'))).toBe(false);
    expect(isGpuDeviceLostError('device was lost')).toBe(false);
    expect(isGpuDeviceLostError(null)).toBe(false);
  });
});
