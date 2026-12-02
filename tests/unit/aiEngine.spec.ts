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
  CreateWebWorkerMLCEngine: vi.fn(),
  deleteModelAllInfoInCache: vi.fn(),
  hasModelInCache: vi.fn(),
  prebuiltAppConfig: { model_list: [] as { model_id: string; overrides?: { context_window_size: number } }[] },
}));

vi.mock('@mlc-ai/web-llm', () => webLlmMock);

import {
  askAI,
  buildGenerationParams,
  cancelLocalAiDownload,
  chatAIStream,
  DEVICE_LOST_MESSAGE,
  DOWNLOAD_CANCELLED_ERROR,
  getIsEngineBusy,
  deleteLocalModel,
  initLocalAiEngine,
  stopGeneration,
  syncDownloadedModels,
  unloadLocalEngine,
} from '@/services/ai';
import { useSettingsStore } from '@/store/settings';
import { useUIStore } from '@/store/ui';
import { resetWebGpuCapabilitiesCache } from '@/services/webgpu';

/** Every FakeWorker created during a test, so tests can assert on `terminate()` calls. */
const workers: { terminate: ReturnType<typeof vi.fn> }[] = [];

/** Stand-in for `Worker`: jsdom has none, and the mocked engine factory never talks to it. */
class FakeWorker {
  terminate = vi.fn();
  constructor() {
    workers.push(this);
  }
}

describe('AI Service - local engine control', () => {
  beforeEach(() => {
    workers.length = 0;
    vi.stubGlobal('Worker', FakeWorker);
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
    webLlmMock.CreateWebWorkerMLCEngine.mockReset().mockImplementation(async () => createFakeEngine());
    webLlmMock.deleteModelAllInfoInCache.mockReset().mockResolvedValue(undefined);
    webLlmMock.hasModelInCache.mockReset();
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

  it('passes no context window override on devices with enough memory', async () => {
    webLlmMock.prebuiltAppConfig.model_list = [{ model_id: 'model-a', overrides: { context_window_size: 4096 } }];
    await initLocalAiEngine();
    expect(webLlmMock.CreateWebWorkerMLCEngine.mock.calls[0][3]).toBeUndefined();
  });

  it('caps the context window on low-memory devices', async () => {
    webLlmMock.prebuiltAppConfig.model_list = [{ model_id: 'model-a', overrides: { context_window_size: 4096 } }];
    vi.stubGlobal('navigator', {
      gpu: {
        requestAdapter: vi.fn().mockResolvedValue({
          features: { has: () => false },
          limits: { maxBufferSize: 512 * 1024 ** 2, maxStorageBufferBindingSize: 128 * 1024 ** 2 },
        }),
      },
    });
    resetWebGpuCapabilitiesCache();

    await initLocalAiEngine();
    expect(webLlmMock.CreateWebWorkerMLCEngine.mock.calls[0][3]).toEqual({ context_window_size: 2048 });
  });

  it('reports the engine as busy only while a generation is running', async () => {
    await initLocalAiEngine();
    expect(getIsEngineBusy()).toBe(false);

    let finishReply!: (reply: unknown) => void;
    const engine = await initLocalAiEngine();
    (engine.chat.completions.create as ReturnType<typeof vi.fn>).mockReturnValueOnce(
      new Promise(resolve => { finishReply = resolve; })
    );

    const pending = askAI('hi');
    await vi.waitFor(() => expect(getIsEngineBusy()).toBe(true));

    finishReply({ choices: [{ message: { content: 'ok' } }] });
    await pending;
    expect(getIsEngineBusy()).toBe(false);
  });

  describe('syncDownloadedModels', () => {
    beforeEach(() => {
      useSettingsStore().downloadedModels = ['kept', 'evicted', 'unknown'];
    });

    it('removes only the models that are no longer cached', async () => {
      webLlmMock.hasModelInCache.mockImplementation(async (id: string) => id !== 'evicted');
      await syncDownloadedModels();
      expect(useSettingsStore().downloadedModels).toEqual(['kept', 'unknown']);
    });

    it('checks all models at once instead of one after another', async () => {
      let running = 0;
      let maxRunning = 0;
      webLlmMock.hasModelInCache.mockImplementation(async () => {
        maxRunning = Math.max(maxRunning, ++running);
        await Promise.resolve();
        running--;
        return true;
      });
      await syncDownloadedModels();
      expect(maxRunning).toBe(3);
    });

    it('keeps a model whose cache check fails', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      webLlmMock.hasModelInCache.mockImplementation(async (id: string) => {
        if (id === 'unknown') throw new Error('storage error');
        return id !== 'evicted';
      });
      await syncDownloadedModels();
      expect(useSettingsStore().downloadedModels).toEqual(['kept', 'unknown']);
      expect(warn).toHaveBeenCalled();
      warn.mockRestore();
    });

    it('does nothing when no models are downloaded', async () => {
      useSettingsStore().downloadedModels = [];
      await syncDownloadedModels();
      expect(webLlmMock.hasModelInCache).not.toHaveBeenCalled();
    });
  });

  describe('GPU device loss', () => {
    const deviceLost = () => Object.assign(new Error('The WebGPU device was lost'), { name: 'DeviceLostError' });
    const failNextCreate = async (error: Error) => {
      const engine = await initLocalAiEngine();
      (engine.chat.completions.create as ReturnType<typeof vi.fn>).mockRejectedValueOnce(error);
    };

    it('reloads the engine and retries once when the device is lost', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      await failNextCreate(deviceLost());

      expect(await askAI('hi')).toBe('reply');
      expect(webLlmMock.CreateWebWorkerMLCEngine).toHaveBeenCalledTimes(2);
      expect(workers[0].terminate).toHaveBeenCalledOnce();
      warn.mockRestore();
    });

    it('gives a friendly error and resets the engine when the device is lost again', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      await failNextCreate(deviceLost());
      webLlmMock.CreateWebWorkerMLCEngine.mockImplementationOnce(async () => {
        const engine = createFakeEngine();
        engine.chat.completions.create.mockRejectedValue(deviceLost());
        return engine;
      }).mockImplementationOnce(async () => createFakeEngine());

      await expect(askAI('hi')).rejects.toThrow(DEVICE_LOST_MESSAGE);
      expect(useUIStore().loadedLocalModelId).toBeNull();
      expect(getIsEngineBusy()).toBe(false);
      warn.mockRestore();
    });

    it('does not reload the engine for other errors', async () => {
      await failNextCreate(new Error('network failed'));

      await expect(askAI('hi')).rejects.toThrow('network failed');
      expect(webLlmMock.CreateWebWorkerMLCEngine).toHaveBeenCalledTimes(1);
    });

    it('resets the engine when the device is lost in the middle of a streamed reply', async () => {
      const engine = await initLocalAiEngine();
      async function* brokenStream() {
        yield { choices: [{ delta: { content: 'Hel' } }] };
        throw deviceLost();
      }
      (engine.chat.completions.create as ReturnType<typeof vi.fn>).mockResolvedValueOnce(brokenStream());

      const seen: string[] = [];
      await expect((async () => {
        for await (const text of chatAIStream([{ role: 'user', content: 'hi' }])) seen.push(text);
      })()).rejects.toThrow(DEVICE_LOST_MESSAGE);

      expect(seen).toEqual(['Hel']);
      expect(useUIStore().loadedLocalModelId).toBeNull();
    });
  });

  it('is no longer busy after a failed generation', async () => {
    const engine = await initLocalAiEngine();
    (engine.chat.completions.create as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('gpu error'));

    await expect(askAI('hi')).rejects.toThrow('gpu error');
    expect(getIsEngineBusy()).toBe(false);
  });

  it('hosts the engine in a worker and terminates it on unload', async () => {
    await initLocalAiEngine();
    expect(workers).toHaveLength(1);
    expect(workers[0].terminate).not.toHaveBeenCalled();

    await unloadLocalEngine();
    expect(workers[0].terminate).toHaveBeenCalledOnce();
  });

  it('terminates the worker when engine creation fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    webLlmMock.CreateWebWorkerMLCEngine.mockRejectedValueOnce(new Error('load failed'));

    await expect(initLocalAiEngine()).rejects.toThrow('load failed');
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    error.mockRestore();
  });

  it('cancels a pending download by terminating the worker and resetting state', async () => {
    webLlmMock.CreateWebWorkerMLCEngine.mockImplementationOnce(() => new Promise(() => {})); // never settles
    const ui = useUIStore();

    const pending = initLocalAiEngine();
    await vi.waitFor(() => expect(workers).toHaveLength(1));
    expect(ui.isGlobalDownloadingModel).toBe(true);

    cancelLocalAiDownload();

    await expect(pending).rejects.toThrow(DOWNLOAD_CANCELLED_ERROR);
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    expect(ui.isGlobalDownloadingModel).toBe(false);
    expect(ui.loadedLocalModelId).toBeNull();
  });

  it('can download again after a cancelled download', async () => {
    webLlmMock.CreateWebWorkerMLCEngine.mockImplementationOnce(() => new Promise(() => {}));
    const pending = initLocalAiEngine();
    await vi.waitFor(() => expect(workers).toHaveLength(1));
    cancelLocalAiDownload();
    await expect(pending).rejects.toThrow(DOWNLOAD_CANCELLED_ERROR);

    await initLocalAiEngine();
    expect(useUIStore().loadedLocalModelId).toBe('model-a');
    expect(workers).toHaveLength(2);
  });

  it('ignores a cancel request when nothing is downloading', () => {
    cancelLocalAiDownload();
    expect(workers).toHaveLength(0);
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
