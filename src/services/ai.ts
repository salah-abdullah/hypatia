import type { MLCEngineInterface, InitProgressReport } from '@mlc-ai/web-llm';
import { useSettingsStore } from '@/store/settings';
import { useUIStore } from '@/store/ui';
import { buildTopicSchema, type TopicSchemaOptions } from '@/services/topicSchema';
import { pickContextWindowSize } from '@/services/modelInfo';
import { getWebGpuCapabilities, isGpuDeviceLostError, WEBGPU_UNSUPPORTED_ERROR } from '@/services/webgpu';

// The SDK is large; load it on first use so it stays out of the main bundle.
const loadWebLlm = () => import('@mlc-ai/web-llm');

export const listLocalModels = async () => (await loadWebLlm()).prebuiltAppConfig.model_list;

// Shared Local Engine Instance
let localEngine: MLCEngineInterface | null = null;
// Worker hosting the engine; terminated together with the engine to free its memory.
let engineWorker: Worker | null = null;
let currentEngineModelId: string | null = null;
let isLocalEngineLoading = false;

export const getIsLocalEngineLoading = () => isLocalEngineLoading;

// Low temperature keeps structured (JSON) output close to the requested schema.
export const TOPIC_JSON_TEMPERATURE = 0.2;

export interface GenerationOptions {
  temperature?: number;
  maxTokens?: number;
  /** Constrains the output to JSON matching this schema (WebLLM grammar-guided decoding). */
  jsonSchema?: Record<string, unknown>;
}

/** Maps app-level generation options to WebLLM request fields, omitting unset values so engine defaults apply. */
export const buildGenerationParams = (options: GenerationOptions = {}) => ({
  ...(options.temperature !== undefined && { temperature: options.temperature }),
  ...(options.maxTokens !== undefined && { max_tokens: options.maxTokens }),
  ...(options.jsonSchema && {
    response_format: { type: 'json_object' as const, schema: JSON.stringify(options.jsonSchema) },
  }),
});

const setLoadedEngine = (engine: MLCEngineInterface | null, modelId: string | null) => {
  localEngine = engine;
  currentEngineModelId = modelId;
  useUIStore().loadedLocalModelId = modelId;
};

/** Kills the worker hosting the engine (if any), which frees its memory and stops in-flight downloads. */
const terminateEngineWorker = () => {
  engineWorker?.terminate();
  engineWorker = null;
};

/** Releases the shared engine's GPU memory. The model stays in the on-disk cache and reloads on next use. */
export const unloadLocalEngine = async () => {
  if (!localEngine) return;
  const engine = localEngine;
  setLoadedEngine(null, null);
  try {
    await engine.unload();
  } catch (err) {
    console.error('Failed to unload local AI engine', err);
    throw err;
  } finally {
    terminateEngineWorker();
  }
};

/** Stops the response currently being generated; a running stream ends early with the text produced so far. */
export const stopGeneration = async () => {
  if (!localEngine) return;
  try {
    await localEngine.interruptGenerate();
  } catch (err) {
    console.warn('Failed to interrupt generation', err);
  }
};

/** Message of the error a pending `initLocalAiEngine` rejects with after `cancelLocalAiDownload`. */
export const DOWNLOAD_CANCELLED_ERROR = 'DOWNLOAD_CANCELLED';

// Aborts the init currently in flight; null when nothing is loading.
let abortPendingInit = null as (() => void) | null;

/**
 * Stops a running model download. WebLLM has no abort API, so the worker hosting the engine is
 * terminated, which also stops its fetches. The pending `initLocalAiEngine` then rejects with
 * `DOWNLOAD_CANCELLED`; files already cached stay on disk and a later download resumes from them.
 */
export const cancelLocalAiDownload = () => {
  if (!isLocalEngineLoading) return;
  terminateEngineWorker();
  abortPendingInit?.();
};

/**
 * Returns the shared engine for the selected model, loading it (and downloading it on first use)
 * in a worker when it is not already in memory.
 *
 * Rejects with `ALREADY_DOWNLOADING` if another load is running, `WEBGPU_UNSUPPORTED` when the
 * device has no WebGPU, and `DOWNLOAD_CANCELLED` after `cancelLocalAiDownload()`.
 */
export const initLocalAiEngine = async () => {
  const settingsStore = useSettingsStore();
  if (localEngine && currentEngineModelId === settingsStore.localModelId) return localEngine;
  if (isLocalEngineLoading) {
    throw new Error('ALREADY_DOWNLOADING');
  }

  const capabilities = await getWebGpuCapabilities();
  if (!capabilities.isSupported) {
    throw new Error(WEBGPU_UNSUPPORTED_ERROR);
  }

  const uiStore = useUIStore();
  isLocalEngineLoading = true;
  uiStore.isGlobalDownloadingModel = true;

  // A terminated worker never answers, so the load is raced against this cancellation promise.
  let isCancelled = false;
  const cancellation = new Promise<never>((_, reject) => {
    abortPendingInit = () => {
      isCancelled = true;
      reject(new Error(DOWNLOAD_CANCELLED_ERROR));
    };
  });
  cancellation.catch(() => {}); // Avoid an unhandled rejection when nothing is awaiting it yet.

  try {
    const initProgressCallback = (initProgress: InitProgressReport) => {
      if (initProgress.progress !== undefined) {
        uiStore.globalAiProgress = initProgress.progress * 100;
        uiStore.globalAiProgressText = initProgress.text;
      }
    };

    const { CreateWebWorkerMLCEngine, prebuiltAppConfig } = await loadWebLlm();
    const modelToLoad = settingsStore.localModelId;
    // A smaller context window shrinks the KV-cache, which matters on devices with little GPU memory.
    const contextWindowSize = pickContextWindowSize(
      prebuiltAppConfig.model_list.find(m => m.model_id === modelToLoad),
      capabilities
    );
    const chatOpts = contextWindowSize ? { context_window_size: contextWindowSize } : undefined;
    // Free the previous model's GPU memory before loading another one.
    await unloadLocalEngine();
    if (isCancelled) throw new Error(DOWNLOAD_CANCELLED_ERROR);
    // The engine runs in a worker so loading and generating do not block the UI thread.
    engineWorker = new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' });
    const loading = CreateWebWorkerMLCEngine(engineWorker, modelToLoad, { initProgressCallback }, chatOpts);
    loading.catch(() => {}); // If cancellation wins the race, a later failure of this promise is expected.
    const engine = await Promise.race([loading, cancellation]);
    setLoadedEngine(engine, modelToLoad);
    settingsStore.markModelAsDownloaded(modelToLoad);
    return engine;
  } catch (err) {
    terminateEngineWorker();
    uiStore.globalAiProgress = 0;
    if (isCancelled) {
      uiStore.globalAiProgressText = '';
    } else {
      console.error('Failed to initialize local AI', err);
      uiStore.globalAiProgressText = 'Download failed or cancelled.';
    }
    throw err;
  } finally {
    abortPendingInit = null;
    isLocalEngineLoading = false;
    uiStore.isGlobalDownloadingModel = false;
  }
};

export const deleteLocalModel = async (modelId: string) => {
  try {
    if (currentEngineModelId === modelId) await unloadLocalEngine();
    const { deleteModelAllInfoInCache } = await loadWebLlm();
    await deleteModelAllInfoInCache(modelId);
    useSettingsStore().removeDownloadedModel(modelId);
  } catch (err) {
    console.error('Failed to delete model from cache', err);
    throw err;
  }
};

/**
 * Drops models from the "downloaded" list whose files were evicted (e.g. site data was cleared).
 * All models are checked at the same time; a model whose check fails is kept, since it may still be cached.
 */
export const syncDownloadedModels = async () => {
  const settingsStore = useSettingsStore();
  if (settingsStore.downloadedModels.length === 0) return;
  const { hasModelInCache } = await loadWebLlm();

  const checks = await Promise.all(
    [...settingsStore.downloadedModels].map(async (modelId) => {
      try {
        return { modelId, isCached: await hasModelInCache(modelId) };
      } catch (err) {
        console.warn(`Could not verify cache for model ${modelId}`, err);
        return { modelId, isCached: true };
      }
    })
  );
  checks.filter(({ isCached }) => !isCached).forEach(({ modelId }) => settingsStore.removeDownloadedModel(modelId));
};

// Returns the shared engine, loading it from the on-disk cache if it is downloaded but not in GPU memory.
const ensureLocalEngine = async (): Promise<MLCEngineInterface> => {
  const settingsStore = useSettingsStore();
  if (localEngine && currentEngineModelId === settingsStore.localModelId) return localEngine;
  if (!settingsStore.downloadedModels.includes(settingsStore.localModelId)) {
    throw new Error('Local AI engine is not downloaded. Please download it in settings first.');
  }
  return initLocalAiEngine();
};

const applyDefaultMaxTokens = (options?: GenerationOptions): GenerationOptions => {
  const { aiMaxTokens } = useSettingsStore();
  if (options?.maxTokens !== undefined || !aiMaxTokens) return options ?? {};
  return { ...options, maxTokens: aiMaxTokens };
};

// Number of askAI / chatAIStream calls currently running; the engine must not be unloaded while > 0.
let activeGenerations = 0;

/** True while the engine is downloading a model or generating text, i.e. it must not be unloaded. */
export const getIsEngineBusy = () => isLocalEngineLoading || activeGenerations > 0;

/** User-facing message shown when the GPU keeps failing even after the engine was reloaded. */
export const DEVICE_LOST_MESSAGE =
  'The GPU stopped responding, usually because it ran out of memory. Try a smaller model, then send your message again.';

/** Forgets a dead engine without calling `unload()` on it (the lost device can no longer answer). */
const dropLostEngine = () => {
  setLoadedEngine(null, null);
  terminateEngineWorker();
};

/**
 * Runs `operation`; if the GPU device was lost, drops the dead engine and tries once more, which
 * reloads the model from the on-disk cache. Gives up with `DEVICE_LOST_MESSAGE` if the retry is lost
 * too, and passes every other error through untouched.
 */
const withDeviceRecovery = async <T>(operation: () => Promise<T>): Promise<T> => {
  try {
    return await operation();
  } catch (err) {
    if (!isGpuDeviceLostError(err)) throw err;
    console.warn('GPU device lost; reloading the local AI engine', err);
    dropLostEngine();
  }

  try {
    return await operation();
  } catch (retryErr) {
    if (!isGpuDeviceLostError(retryErr)) throw retryErr;
    dropLostEngine();
    throw new Error(DEVICE_LOST_MESSAGE);
  }
};

/** One-shot completion: sends a single user prompt and resolves with the trimmed reply text. */
export const askAI = async (prompt: string, options?: GenerationOptions): Promise<string> => {
  activeGenerations++;
  try {
    return await withDeviceRecovery(async () => {
      const engine = await ensureLocalEngine();
      const reply = await engine.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        ...buildGenerationParams(applyDefaultMaxTokens(options)),
      });
      return reply.choices[0].message.content?.trim() || '';
    });
  } finally {
    activeGenerations--;
  }
};

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/** Streams a chat reply; every yielded value is the full reply text produced so far, not just the newest chunk. */
export const chatAIStream = async function*(messages: ChatMessage[], options?: GenerationOptions): AsyncGenerator<string, void, unknown> {
  if (messages.length === 0) return;

  activeGenerations++;
  try {
    // Starting the stream is retried after a lost device; once chunks flow a retry would repeat text.
    const asyncChunkGenerator = await withDeviceRecovery(async () => {
      const engine = await ensureLocalEngine();
      return engine.chat.completions.create({
        messages,
        stream: true,
        ...buildGenerationParams(applyDefaultMaxTokens(options)),
      });
    });

    let fullText = '';
    try {
      for await (const chunk of asyncChunkGenerator) {
        fullText += chunk.choices[0]?.delta?.content || '';
        yield fullText;
      }
    } catch (err) {
      if (!isGpuDeviceLostError(err)) throw err;
      // Lost mid-reply: reset so the next message reloads the engine; the text so far stays with the caller.
      dropLostEngine();
      throw new Error(DEVICE_LOST_MESSAGE);
    }
  } finally {
    // Also runs when the consumer stops iterating early, so the counter cannot get stuck.
    activeGenerations--;
  }
};

export const generateExampleSentence = async (word: string, languageCode: string, currentSentence: string): Promise<string> => {
  const prompt = `You are a helpful language teacher.
The user is learning the target language code: ${languageCode}.
The target word is: "${word}".
The previous example was: "${currentSentence}".
Please generate a single, short, simple example sentence in the target language (${languageCode}) using the target word.
CRITICAL INSTRUCTION: You must output ONLY the raw sentence itself. Do not include any translations, explanations, quotes, or conversational filler like "Here is a sentence:". Output absolutely nothing except the target language sentence.`;

  return askAI(prompt);
};

export const cleanAndParseTopicJSON = (rawOutput: string): unknown[] => {
  // Clean up any potential markdown code blocks the AI might have still included
  let cleaned = rawOutput.trim();

  // Robustly extract the JSON array from the output
  const startIndex = cleaned.indexOf('[');
  const endIndex = cleaned.lastIndexOf(']');
  if (startIndex !== -1 && endIndex !== -1 && endIndex >= startIndex) {
    cleaned = cleaned.substring(startIndex, endIndex + 1);
  }

  // Fix common LLM JSON mistakes
  cleaned = cleaned.replace(/(?<!["':])\/\/[^\n]*/g, ''); // Inline // comments first
  cleaned = cleaned.replace(/,\s*([\]}])/g, '$1'); // Trailing commas second

  return JSON.parse(cleaned);
};

export const generateTopicJSON = async (prompt: string, schemaOptions: TopicSchemaOptions): Promise<unknown[]> => {
  // WebLLM requires the prompt itself to ask for JSON when JSON mode is on, otherwise the
  // model may emit whitespace until it hits the token limit.
  const fullPrompt = prompt + `\n\nCRITICAL INSTRUCTION: You must output ONLY valid JSON. Do not include markdown formatting (like \`\`\`json), explanations, or any conversational filler. Just the raw JSON array containing the topic object.`;

  const result = await askAI(fullPrompt, {
    temperature: TOPIC_JSON_TEMPERATURE,
    jsonSchema: buildTopicSchema(schemaOptions),
  });
  return cleanAndParseTopicJSON(result);
};
