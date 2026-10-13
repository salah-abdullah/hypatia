import type { MLCEngine, InitProgressReport } from '@mlc-ai/web-llm';
import { useSettingsStore } from '@/store/settings';
import { useUIStore } from '@/store/ui';

const GEMINI_MODEL = 'gemini-3.8-flash';

// Both SDKs are large; load them on first use so they stay out of the main bundle.
const loadWebLlm = () => import('@mlc-ai/web-llm');
const loadGemini = () => import('@google/genai');

export const listLocalModels = async () => (await loadWebLlm()).prebuiltAppConfig.model_list;

// Shared Local Engine Instance
let localEngine: MLCEngine | null = null;
let currentEngineModelId: string | null = null;
let isLocalEngineLoading = false;

export const getIsLocalEngineLoading = () => isLocalEngineLoading;

/** Stops a running model download by reloading the app, which is the only clean way to abort WebLLM. */
export const cancelLocalAiDownload = () => {
  if (isLocalEngineLoading) {
    window.location.reload();
  }
};

const getErrorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

export const initLocalAiEngine = async () => {
  const settingsStore = useSettingsStore();
  if (localEngine && currentEngineModelId === settingsStore.localModelId) return localEngine;
  if (isLocalEngineLoading) {
    throw new Error('ALREADY_DOWNLOADING');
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

    const { CreateMLCEngine } = await loadWebLlm();
    const modelToLoad = settingsStore.localModelId;
    localEngine = await CreateMLCEngine(modelToLoad, { initProgressCallback });
    currentEngineModelId = modelToLoad;
    settingsStore.markModelAsDownloaded(modelToLoad);
    return localEngine;
  } catch (err) {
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

const getGeminiClient = async () => {
  const { geminiApiKey } = useSettingsStore();
  if (!geminiApiKey) {
    throw new Error('Gemini API key is not set. Please configure it in settings.');
  }
  const { GoogleGenAI } = await loadGemini();
  return new GoogleGenAI({ apiKey: geminiApiKey });
};

// Re-throws Gemini errors with the API key stripped, since messages end up in UI alerts.
const redactGeminiError = (e: unknown): Error => {
  const { geminiApiKey } = useSettingsStore();
  const message = getErrorMessage(e);
  return new Error(geminiApiKey ? message.split(geminiApiKey).join('[redacted]') : message);
};

const createChromeSession = async () => {
  const ai = window.ai;
  if (!ai) {
    throw new Error('Chrome Built-in AI is not supported in this browser. Please enable the required chrome://flags or use a different AI engine.');
  }
  try {
    if (ai.languageModel?.create) return await ai.languageModel.create();
    if (ai.createTextSession) return await ai.createTextSession();
  } catch (e) {
    throw new Error(`Failed to initialize Chrome AI: ${getErrorMessage(e)}`);
  }
  throw new Error('Chrome AI API found but session creation failed.');
};

// Returns the shared engine, loading it from the on-disk cache if it is downloaded but not in GPU memory.
const ensureLocalEngine = async (): Promise<MLCEngine> => {
  const settingsStore = useSettingsStore();
  if (localEngine && currentEngineModelId === settingsStore.localModelId) return localEngine;
  if (!settingsStore.downloadedModels.includes(settingsStore.localModelId)) {
    throw new Error('Local AI engine is not downloaded. Please download it in settings first.');
  }
  return initLocalAiEngine();
};

export const askAI = async (prompt: string): Promise<string> => {
  const { aiMode } = useSettingsStore();

  if (aiMode === 'cloud') {
    const ai = await getGeminiClient();
    try {
      const response = await ai.models.generateContent({ model: GEMINI_MODEL, contents: prompt });
      return (response.text ?? '').trim();
    } catch (e) {
      throw redactGeminiError(e);
    }
  }

  if (aiMode === 'chrome') {
    const session = await createChromeSession();
    const reply = await session.prompt(prompt);
    return reply.trim();
  }

  const engine = await ensureLocalEngine();
  const reply = await engine.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
  });
  return reply.choices[0].message.content?.trim() || '';
};

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const chatAIStream = async function*(messages: ChatMessage[]): AsyncGenerator<string, void, unknown> {
  if (messages.length === 0) return;
  const { aiMode } = useSettingsStore();

  if (aiMode === 'cloud') {
    const lastMessage = messages[messages.length - 1];
    const ai = await getGeminiClient();
    const chat = ai.chats.create({
      model: GEMINI_MODEL,
      history: messages.slice(0, -1).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
    });

    try {
      let fullText = '';
      for await (const chunk of await chat.sendMessageStream({ message: lastMessage.content })) {
        fullText += chunk.text ?? '';
        yield fullText;
      }
    } catch (e) {
      throw redactGeminiError(e);
    }
    return;
  }

  if (aiMode === 'chrome') {
    const session = await createChromeSession();
    const transcript = messages.map(m => {
      if (m.role === 'system') return `System Instruction: ${m.content}`;
      if (m.role === 'user') return `User: ${m.content}`;
      return `Assistant: ${m.content}`;
    }).join('\n\n') + '\n\nAssistant:';

    // Fallback to non-streaming for Chrome AI since promptStreaming is still unstable across flags
    const reply = await session.prompt(transcript);
    yield reply.trim();
    return;
  }

  const engine = await ensureLocalEngine();
  const asyncChunkGenerator = await engine.chat.completions.create({
    messages,
    stream: true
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

export const generateTopicJSON = async (prompt: string): Promise<unknown[]> => {
  const fullPrompt = prompt + `\n\nCRITICAL INSTRUCTION: You must output ONLY valid JSON. Do not include markdown formatting (like \`\`\`json), explanations, or any conversational filler. Just the raw JSON array containing the topic object.`;

  const result = await askAI(fullPrompt);
  return cleanAndParseTopicJSON(result);
};
