// On-device text embeddings for retrieval-augmented chat. Runs WebLLM's embedding model in its own
// worker, separate from the chat engine in ai.ts, so the two models never share an engine.
import type { MLCEngineInterface } from '@mlc-ai/web-llm';
import { isLowMemoryDevice } from '@/services/modelInfo';
import { ARCTIC_QUERY_PREFIX, normalize } from '@/services/ragText';
import {
  getWebGpuCapabilities,
  retryOnDeviceLoss,
  WEBGPU_UNSUPPORTED_ERROR,
  type WebGpuCapabilities,
} from '@/services/webgpu';

/** Smallest prebuilt arctic-embed build (about 240 MB of VRAM), chosen so phones can run it. */
export const EMBEDDING_MODEL_ID = 'snowflake-arctic-embed-s-q0f32-MLC-b4';

/** Length of the vectors this model produces. Stored vectors with another length are discarded. */
export const EMBEDDING_DIMENSIONS = 384;

/** The `-b4` build is compiled for batches of 4 inputs. */
export const EMBEDDING_BATCH_SIZE = 4;

/** Queries get the arctic search prefix; passages (the cards being indexed) are embedded as they are. */
export type EmbeddingKind = 'query' | 'passage';

/** Called with the model download / load progress, from 0 to 1. */
export type EmbeddingProgressCallback = (progress: number) => void;

// The SDK is large; load it on first use so it stays out of the main bundle.
const loadWebLlm = () => import('@mlc-ai/web-llm');

let embeddingEngine: MLCEngineInterface | null = null;
let embeddingWorker: Worker | null = null;
// Number of embedTexts calls running or queued; the engine must not be unloaded while > 0.
let pendingCalls = 0;

// Number of open `withEmbeddingSession` blocks; while > 0 the engine stays loaded between calls.
let openSessions = 0;

/** True while texts are being embedded, the model is loading, or a session is open, i.e. the engine must not be unloaded. */
export const getIsEmbeddingBusy = () => pendingCalls > 0 || openSessions > 0;

const terminateEmbeddingWorker = () => {
  embeddingWorker?.terminate();
  embeddingWorker = null;
};

/** Forgets a dead engine without calling `unload()` on it (a lost device can no longer answer). */
const dropEmbeddingEngine = () => {
  embeddingEngine = null;
  terminateEmbeddingWorker();
};

/** Releases the embedding model's GPU memory. The model stays in the on-disk cache and reloads on next use. */
export const unloadEmbeddingEngine = async () => {
  if (!embeddingEngine) return;
  const engine = embeddingEngine;
  embeddingEngine = null;
  try {
    await engine.unload();
  } catch (err) {
    console.error('Failed to unload embedding engine', err);
    throw err;
  } finally {
    terminateEmbeddingWorker();
  }
};

/** Returns the loaded engine, creating its worker and loading (downloading on first use) the model if needed. */
const getEmbeddingEngine = async (onProgress?: EmbeddingProgressCallback): Promise<MLCEngineInterface> => {
  if (embeddingEngine) return embeddingEngine;

  const { CreateWebWorkerMLCEngine } = await loadWebLlm();
  embeddingWorker = new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' });
  try {
    embeddingEngine = await CreateWebWorkerMLCEngine(embeddingWorker, EMBEDDING_MODEL_ID, {
      initProgressCallback: report => onProgress?.(report.progress),
    });
  } catch (err) {
    terminateEmbeddingWorker();
    throw err;
  }
  return embeddingEngine;
};

/** Embeds one batch (at most `EMBEDDING_BATCH_SIZE` texts) and returns unit-length vectors in input order. */
const embedBatch = async (
  engine: MLCEngineInterface,
  batch: string[],
  kind: EmbeddingKind
): Promise<Float32Array[]> => {
  const input = kind === 'query' ? batch.map(text => ARCTIC_QUERY_PREFIX + text) : batch;
  const response = await engine.embeddings.create({ input, model: EMBEDDING_MODEL_ID });

  const sorted = [...response.data].sort((a, b) => a.index - b.index);
  if (sorted.length !== batch.length) {
    throw new Error(`Embedding model returned ${sorted.length} vectors for ${batch.length} texts`);
  }
  return sorted.map(({ embedding }) => {
    if (embedding.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(`Embedding has ${embedding.length} dimensions, expected ${EMBEDDING_DIMENSIONS}`);
    }
    return normalize(embedding);
  });
};

/** Capabilities of this device; rejects with `WEBGPU_UNSUPPORTED` when there is no WebGPU. */
const requireWebGpu = async () => {
  const capabilities = await getWebGpuCapabilities();
  if (!capabilities.isSupported) throw new Error(WEBGPU_UNSUPPORTED_ERROR);
  return capabilities;
};

/** On low-memory devices, unloads the model unless a session is still using it. Unload failures are only logged. */
const releaseIfLowMemory = async (capabilities: WebGpuCapabilities) => {
  if (openSessions > 0 || !isLowMemoryDevice(capabilities)) return;
  await unloadEmbeddingEngine().catch(err => console.warn('Could not unload the embedding model', err));
};

// Calls run one at a time: two callers must not load the model twice, and the low-memory path
// unloads the engine after each call, which would break a call still in flight.
let queue: Promise<unknown> = Promise.resolve();
const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
  const result = queue.then(task, task);
  queue = result.catch(() => undefined);
  return result;
};

/**
 * Turns texts into unit-length vectors, in the same order. Loads the embedding model on first use,
 * which downloads it if needed (`onProgress` reports that, 0 to 1).
 *
 * On low-memory devices the model is unloaded again right after each call, so it never sits in GPU
 * memory next to the chat model; the files stay cached on disk. On other devices it stays loaded
 * until `unloadEmbeddingEngine` is called (the idle unloader does that).
 *
 * Rejects with `WEBGPU_UNSUPPORTED` when the device has no WebGPU. A lost GPU device is retried once.
 */
export const embedTexts = (
  texts: string[],
  kind: EmbeddingKind,
  onProgress?: EmbeddingProgressCallback
): Promise<Float32Array[]> => {
  if (texts.length === 0) return Promise.resolve([]);

  pendingCalls++;
  return runExclusive(async () => {
    const capabilities = await requireWebGpu();
    try {
      return await retryOnDeviceLoss(async () => {
        const engine = await getEmbeddingEngine(onProgress);
        const vectors: Float32Array[] = [];
        for (let start = 0; start < texts.length; start += EMBEDDING_BATCH_SIZE) {
          vectors.push(...await embedBatch(engine, texts.slice(start, start + EMBEDDING_BATCH_SIZE), kind));
        }
        return vectors;
      }, dropEmbeddingEngine);
    } finally {
      await releaseIfLowMemory(capabilities);
    }
  }).finally(() => {
    pendingCalls--;
  });
};

/**
 * Runs `task` with the embedding model loaded for its whole duration, so many `embedTexts` calls (such as
 * indexing a whole card library) load it once instead of once per call on low-memory devices. The model is
 * downloaded first if needed (`onProgress` reports that, 0 to 1), and on low-memory devices it is unloaded
 * when the outermost session ends.
 */
export const withEmbeddingSession = async <T>(
  task: () => Promise<T>,
  onProgress?: EmbeddingProgressCallback
): Promise<T> => {
  openSessions++;
  try {
    await runExclusive(async () => {
      await requireWebGpu();
      await retryOnDeviceLoss(() => getEmbeddingEngine(onProgress), dropEmbeddingEngine);
    });
    return await task();
  } finally {
    openSessions--;
    await releaseIfLowMemory(await getWebGpuCapabilities());
  }
};
