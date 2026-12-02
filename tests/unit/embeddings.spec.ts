import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const createFakeEngine = () => ({
  unload: vi.fn().mockResolvedValue(undefined),
  embeddings: {
    // One vector per input; the first component encodes the input length so tests can tell inputs apart.
    create: vi.fn(async ({ input }: { input: string[] }) => ({
      data: input.map((text, index) => ({ index, embedding: [text.length, ...new Array(383).fill(0)] })),
    })),
  },
});

const webLlmMock = vi.hoisted(() => ({
  CreateWebWorkerMLCEngine: vi.fn(),
}));

vi.mock('@mlc-ai/web-llm', () => webLlmMock);

import {
  EMBEDDING_BATCH_SIZE,
  embedTexts,
  getIsEmbeddingBusy,
  unloadEmbeddingEngine,
  withEmbeddingSession,
} from '@/services/embeddings';
import { ARCTIC_QUERY_PREFIX } from '@/services/ragText';
import { DEVICE_LOST_MESSAGE, resetWebGpuCapabilitiesCache, WEBGPU_UNSUPPORTED_ERROR } from '@/services/webgpu';

const GB = 1024 ** 3;
const stubGpu = (maxBufferSize: number | null) =>
  vi.stubGlobal('navigator', {
    gpu: maxBufferSize === null
      ? undefined
      : {
          requestAdapter: vi.fn().mockResolvedValue({
            features: { has: () => true },
            limits: { maxBufferSize, maxStorageBufferBindingSize: maxBufferSize },
          }),
        },
  });

const workers: { terminate: ReturnType<typeof vi.fn> }[] = [];
class FakeWorker {
  terminate = vi.fn();
  constructor() {
    workers.push(this);
  }
}

let engines: ReturnType<typeof createFakeEngine>[];

describe('embedTexts', () => {
  beforeEach(() => {
    workers.length = 0;
    engines = [];
    vi.stubGlobal('Worker', FakeWorker);
    stubGpu(4 * GB);
    resetWebGpuCapabilitiesCache();
    webLlmMock.CreateWebWorkerMLCEngine.mockReset().mockImplementation(async () => {
      const engine = createFakeEngine();
      engines.push(engine);
      return engine;
    });
  });

  afterEach(async () => {
    await unloadEmbeddingEngine();
    vi.unstubAllGlobals();
  });

  it('returns nothing and loads nothing for an empty list', async () => {
    expect(await embedTexts([], 'passage')).toEqual([]);
    expect(webLlmMock.CreateWebWorkerMLCEngine).not.toHaveBeenCalled();
  });

  it('adds the search prefix to queries only', async () => {
    await embedTexts(['what is a closure'], 'query');
    await embedTexts(['a closure is a function'], 'passage');

    const calls = engines[0].embeddings.create.mock.calls.map(([request]) => request.input);
    expect(calls[0]).toEqual([ARCTIC_QUERY_PREFIX + 'what is a closure']);
    expect(calls[1]).toEqual(['a closure is a function']);
  });

  it('splits the texts into batches and keeps their order', async () => {
    const texts = ['a', 'bb', 'ccc', 'dddd', 'eeeee', 'ffffff'];
    const vectors = await embedTexts(texts, 'passage');

    expect(engines[0].embeddings.create).toHaveBeenCalledTimes(Math.ceil(texts.length / EMBEDDING_BATCH_SIZE));
    expect(vectors).toHaveLength(texts.length);
    // After normalization every vector is [1, 0, ...] because only the first component is non-zero.
    expect(vectors.every(vector => vector[0] === 1 && vector.length === 384)).toBe(true);
  });

  it('returns unit-length vectors', async () => {
    const [vector] = await embedTexts(['hello'], 'passage');
    const length = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
    expect(length).toBeCloseTo(1);
  });

  it('rejects vectors of the wrong dimension', async () => {
    webLlmMock.CreateWebWorkerMLCEngine.mockImplementationOnce(async () => {
      const engine = createFakeEngine();
      engine.embeddings.create.mockResolvedValue({ data: [{ index: 0, embedding: [1, 2, 3] }] });
      return engine;
    });
    await expect(embedTexts(['x'], 'passage')).rejects.toThrow('dimensions');
  });

  it('reuses the loaded engine across calls on devices with enough memory', async () => {
    await embedTexts(['a'], 'passage');
    await embedTexts(['b'], 'passage');

    expect(webLlmMock.CreateWebWorkerMLCEngine).toHaveBeenCalledTimes(1);
    expect(engines[0].unload).not.toHaveBeenCalled();
  });

  it('unloads the engine after every call on low-memory devices', async () => {
    stubGpu(1 * GB);
    resetWebGpuCapabilitiesCache();

    await embedTexts(['a'], 'passage');
    expect(engines[0].unload).toHaveBeenCalledOnce();
    expect(workers[0].terminate).toHaveBeenCalledOnce();

    await embedTexts(['b'], 'passage');
    expect(webLlmMock.CreateWebWorkerMLCEngine).toHaveBeenCalledTimes(2);
  });

  describe('withEmbeddingSession', () => {
    it('keeps the model loaded across calls on low-memory devices and unloads it once at the end', async () => {
      stubGpu(1 * GB);
      resetWebGpuCapabilitiesCache();

      await withEmbeddingSession(async () => {
        await embedTexts(['a'], 'passage');
        await embedTexts(['b'], 'passage');
        expect(engines[0].unload).not.toHaveBeenCalled();
      });

      expect(webLlmMock.CreateWebWorkerMLCEngine).toHaveBeenCalledTimes(1);
      expect(engines[0].unload).toHaveBeenCalledOnce();
    });

    it('loads the model before running the task and reports download progress', async () => {
      webLlmMock.CreateWebWorkerMLCEngine.mockImplementationOnce(async (_worker, _model, config) => {
        config.initProgressCallback({ progress: 0.5 });
        return createFakeEngine();
      });
      const onProgress = vi.fn();
      const modelLoadedInTask = vi.fn();

      await withEmbeddingSession(async () => modelLoadedInTask(webLlmMock.CreateWebWorkerMLCEngine.mock.calls.length), onProgress);

      expect(onProgress).toHaveBeenCalledWith(0.5);
      expect(modelLoadedInTask).toHaveBeenCalledWith(1);
    });

    it('counts as busy while open', async () => {
      await withEmbeddingSession(async () => {
        expect(getIsEmbeddingBusy()).toBe(true);
      });
      expect(getIsEmbeddingBusy()).toBe(false);
    });

    it('still unloads on low-memory devices when the task fails', async () => {
      stubGpu(1 * GB);
      resetWebGpuCapabilitiesCache();

      await expect(withEmbeddingSession(async () => { throw new Error('task failed'); })).rejects.toThrow('task failed');
      expect(engines[0].unload).toHaveBeenCalledOnce();
      expect(getIsEmbeddingBusy()).toBe(false);
    });

    it('rejects without running the task when WebGPU is unavailable', async () => {
      stubGpu(null);
      resetWebGpuCapabilitiesCache();
      const task = vi.fn();

      await expect(withEmbeddingSession(task)).rejects.toThrow(WEBGPU_UNSUPPORTED_ERROR);
      expect(task).not.toHaveBeenCalled();
      expect(getIsEmbeddingBusy()).toBe(false);
    });

    it('keeps the model loaded until the outermost of nested sessions ends', async () => {
      stubGpu(1 * GB);
      resetWebGpuCapabilitiesCache();

      await withEmbeddingSession(async () => {
        await withEmbeddingSession(async () => { await embedTexts(['a'], 'passage'); });
        expect(engines[0].unload).not.toHaveBeenCalled();
      });
      expect(engines[0].unload).toHaveBeenCalledOnce();
    });
  });

  it('rejects when WebGPU is unavailable, without loading a model', async () => {
    stubGpu(null);
    resetWebGpuCapabilitiesCache();

    await expect(embedTexts(['a'], 'passage')).rejects.toThrow(WEBGPU_UNSUPPORTED_ERROR);
    expect(webLlmMock.CreateWebWorkerMLCEngine).not.toHaveBeenCalled();
  });

  it('terminates the worker when loading the model fails', async () => {
    webLlmMock.CreateWebWorkerMLCEngine.mockRejectedValueOnce(new Error('download failed'));

    await expect(embedTexts(['a'], 'passage')).rejects.toThrow('download failed');
    expect(workers[0].terminate).toHaveBeenCalledOnce();
  });

  it('reloads the engine and retries once when the GPU device is lost', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    webLlmMock.CreateWebWorkerMLCEngine.mockImplementationOnce(async () => {
      const engine = createFakeEngine();
      engine.embeddings.create.mockRejectedValue(
        Object.assign(new Error('The WebGPU device was lost'), { name: 'DeviceLostError' })
      );
      return engine;
    });

    expect(await embedTexts(['a'], 'passage')).toHaveLength(1);
    expect(webLlmMock.CreateWebWorkerMLCEngine).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  it('gives a friendly error when the device keeps getting lost', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const lost = () => Object.assign(new Error('The WebGPU device was lost'), { name: 'DeviceLostError' });
    webLlmMock.CreateWebWorkerMLCEngine.mockImplementation(async () => {
      const engine = createFakeEngine();
      engine.embeddings.create.mockRejectedValue(lost());
      return engine;
    });

    await expect(embedTexts(['a'], 'passage')).rejects.toThrow(DEVICE_LOST_MESSAGE);
    warn.mockRestore();
  });

  it('reports busy while embedding and idle afterwards', async () => {
    const pending = embedTexts(['a'], 'passage');
    expect(getIsEmbeddingBusy()).toBe(true);

    await pending;
    expect(getIsEmbeddingBusy()).toBe(false);
  });

  it('is not busy after a failed call', async () => {
    webLlmMock.CreateWebWorkerMLCEngine.mockRejectedValueOnce(new Error('boom'));
    await expect(embedTexts(['a'], 'passage')).rejects.toThrow('boom');
    expect(getIsEmbeddingBusy()).toBe(false);
  });

  it('runs concurrent calls one after another and loads the model once', async () => {
    const [first, second] = await Promise.all([embedTexts(['a'], 'passage'), embedTexts(['bb'], 'passage')]);

    expect(first).toHaveLength(1);
    expect(second).toHaveLength(1);
    expect(webLlmMock.CreateWebWorkerMLCEngine).toHaveBeenCalledTimes(1);
  });
});
