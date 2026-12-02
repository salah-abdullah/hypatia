import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

const createFakeEngine = () => ({
  unload: vi.fn().mockResolvedValue(undefined),
  interruptGenerate: vi.fn().mockResolvedValue(undefined),
  chat: {
    completions: {
      create: vi.fn().mockResolvedValue({ choices: [{ message: { content: ' reply ' } }] }),
    },
  },
});

const webLlmMock = vi.hoisted(() => ({
  CreateMLCEngine: vi.fn(),
  deleteModelAllInfoInCache: vi.fn(),
}));

vi.mock('@mlc-ai/web-llm', () => webLlmMock);

import {
  askAI,
  buildGenerationParams,
  deleteLocalModel,
  initLocalAiEngine,
  stopGeneration,
  unloadLocalEngine,
} from '@/services/ai';
import { useSettingsStore } from '@/store/settings';
import { useUIStore } from '@/store/ui';
import { resetWebGpuCapabilitiesCache } from '@/services/webgpu';

describe('AI Service - local engine control', () => {
  beforeEach(() => {
    // jsdom has no WebGPU; pretend the device supports it so engine creation is reachable.
    vi.stubGlobal('navigator', {
      gpu: {
        requestAdapter: vi.fn().mockResolvedValue({
          features: { has: () => true },
          limits: { maxBufferSize: 4 * 1024 ** 3, maxStorageBufferBindingSize: 2 * 1024 ** 3 },
        }),
      },
    });
    resetWebGpuCapabilitiesCache();
    localStorage.clear();
    setActivePinia(createPinia());
    webLlmMock.CreateMLCEngine.mockReset().mockImplementation(async () => createFakeEngine());
    webLlmMock.deleteModelAllInfoInCache.mockReset().mockResolvedValue(undefined);
    useSettingsStore().setLocalModelId('model-a');
  });

  afterEach(async () => {
    await unloadLocalEngine();
    vi.unstubAllGlobals();
  });

  it('builds generation params only from the options that are set', () => {
    expect(buildGenerationParams()).toEqual({});
    expect(buildGenerationParams({ temperature: 0 })).toEqual({ temperature: 0 });
    expect(buildGenerationParams({ temperature: 0.5, maxTokens: 256 })).toEqual({ temperature: 0.5, max_tokens: 256 });
  });

  it('tracks the loaded model and releases GPU memory on unload', async () => {
    const engine = await initLocalAiEngine();
    expect(useUIStore().loadedLocalModelId).toBe('model-a');

    await unloadLocalEngine();
    expect(engine.unload).toHaveBeenCalledOnce();
    expect(useUIStore().loadedLocalModelId).toBeNull();
  });

  it('unloads the previous model before loading a different one', async () => {
    const first = await initLocalAiEngine();
    useSettingsStore().setLocalModelId('model-b');
    await initLocalAiEngine();

    expect(first.unload).toHaveBeenCalledOnce();
    expect(useUIStore().loadedLocalModelId).toBe('model-b');
  });

  it('unloads the engine when its model is deleted', async () => {
    const engine = await initLocalAiEngine();
    await deleteLocalModel('model-a');

    expect(engine.unload).toHaveBeenCalledOnce();
    expect(webLlmMock.deleteModelAllInfoInCache).toHaveBeenCalledWith('model-a');
    expect(useSettingsStore().downloadedModels).not.toContain('model-a');
  });

  it('keeps the engine loaded when a different model is deleted', async () => {
    const engine = await initLocalAiEngine();
    await deleteLocalModel('model-b');

    expect(engine.unload).not.toHaveBeenCalled();
    expect(useUIStore().loadedLocalModelId).toBe('model-a');
  });

  it('interrupts generation on the loaded engine and is a no-op without one', async () => {
    await expect(stopGeneration()).resolves.toBeUndefined();

    const engine = await initLocalAiEngine();
    await stopGeneration();
    expect(engine.interruptGenerate).toHaveBeenCalledOnce();
  });

  it('passes generation options through to the engine request', async () => {
    const engine = await initLocalAiEngine();
    const reply = await askAI('hi', { temperature: 0.2, maxTokens: 64 });

    expect(reply).toBe('reply');
    expect(engine.chat.completions.create).toHaveBeenCalledWith({
      messages: [{ role: 'user', content: 'hi' }],
      temperature: 0.2,
      max_tokens: 64,
    });
  });
});
