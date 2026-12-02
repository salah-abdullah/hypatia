import type { MLCEngineInterface, InitProgressReport } from '@mlc-ai/web-llm';
import { useSettingsStore } from '@/store/settings';
import { useUIStore } from '@/store/ui';
import { buildTopicSchema, type TopicSchemaOptions } from '@/services/topicSchema';
import { getWebGpuCapabilities, WEBGPU_UNSUPPORTED_ERROR } from '@/services/webgpu';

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

/** Stops a running model download by reloading the app, which is the only clean way to abort WebLLM. */
export const cancelLocalAiDownload = () => {
  if (isLocalEngineLoading) {
    window.location.reload();
  }
};

export const initLocalAiEngine = async () => {
  const settingsStore = useSettingsStore();
  if (localEngine && currentEngineModelId === settingsStore.localModelId) return localEngine;
  if (isLocalEngineLoading) {
    throw new Error('ALREADY_DOWNLOADING');
  }

  if (!(await getWebGpuCapabilities()).isSupported) {
    throw new Error(WEBGPU_UNSUPPORTED_ERROR);
  }

  const uiStore = useUIStore();
  isLocalEngineLoading = true;
  uiStore.isGlobalDownloadingModel = true;
  try {
    const initProgressCallback = (initProgress: InitProgressReport) => {
      if (initProgress.progress !== undefined) {
        uiStore.globalAiProgress = initProgress.progress * 100;
        uiStore.globalAiProgressText = initProgress.text;
      }
    };

    const { CreateWebWorkerMLCEngine } = await loadWebLlm();
    const modelToLoad = settingsStore.localModelId;
    // Free the previous model's GPU memory before loading another one.
    await unloadLocalEngine();
    // The engine runs in a worker so loading and generating do not block the UI thread.
    engineWorker = new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' });
    const engine = await CreateWebWorkerMLCEngine(engineWorker, modelToLoad, { initProgressCallback });
    setLoadedEngine(engine, modelToLoad);
    settingsStore.markModelAsDownloaded(modelToLoad);
    return engine;
  } catch (err) {
    terminateEngineWorker();
    console.error('Failed to initialize local AI', err);
    uiStore.globalAiProgress = 0;
    uiStore.globalAiProgressText = 'Download failed or cancelled.';
    throw err;
  } finally {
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

/** Drops models from the "downloaded" list whose files were evicted (e.g. site data was cleared). */
export const syncDownloadedModels = async () => {
  const settingsStore = useSettingsStore();
  if (settingsStore.downloadedModels.length === 0) return;
  const { hasModelInCache } = await loadWebLlm();
  for (const modelId of [...settingsStore.downloadedModels]) {
    try {
      if (!(await hasModelInCache(modelId))) settingsStore.removeDownloadedModel(modelId);
    } catch (err) {
      console.warn(`Could not verify cache for model ${modelId}`, err);
    }
  }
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

export const askAI = async (prompt: string, options?: GenerationOptions): Promise<string> => {
  const engine = await ensureLocalEngine();
  const reply = await engine.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    ...buildGenerationParams(applyDefaultMaxTokens(options)),
  });
  return reply.choices[0].message.content?.trim() || '';
};

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const chatAIStream = async function*(messages: ChatMessage[], options?: GenerationOptions): AsyncGenerator<string, void, unknown> {
  if (messages.length === 0) return;

  const engine = await ensureLocalEngine();
  const asyncChunkGenerator = await engine.chat.completions.create({
    messages,
    stream: true,
    ...buildGenerationParams(applyDefaultMaxTokens(options)),
  });

  let fullText = '';
  for await (const chunk of asyncChunkGenerator) {
    fullText += chunk.choices[0]?.delta?.content || '';
    yield fullText;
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
