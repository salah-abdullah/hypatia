import { GoogleGenerativeAI } from '@google/generative-ai';
import { CreateMLCEngine, MLCEngine } from '@mlc-ai/web-llm';
import { aiMode, geminiApiKey, localModelId, downloadedModels, markModelAsDownloaded } from '@/store/settings';

// Shared Local Engine Instance
let localEngine: MLCEngine | null = null;
let currentEngineModelId: string | null = null;
let isLocalEngineLoading = false;
let localAiProgressCallback: ((progress: number) => void) | null = null;

export const setLocalAiProgressCallback = (cb: (p: number) => void) => {
  localAiProgressCallback = cb;
};

export const initLocalAiEngine = async () => {
  if (localEngine && currentEngineModelId === localModelId.value) return localEngine;
  if (isLocalEngineLoading) return null;

  isLocalEngineLoading = true;
  try {
    const initProgressCallback = (initProgress: any) => {
      // Math to extract percentage. initProgress.progress is usually 0 to 1
      if (localAiProgressCallback && initProgress.progress) {
        localAiProgressCallback(initProgress.progress * 100);
      }
    };

    const modelToLoad = localModelId.value;
    localEngine = await CreateMLCEngine(
      modelToLoad,
      { initProgressCallback }
    );
    currentEngineModelId = modelToLoad;
    if (localAiProgressCallback) localAiProgressCallback(100);
    markModelAsDownloaded(modelToLoad);
    isLocalEngineLoading = false;
    return localEngine;
  } catch (err) {
    console.error('Failed to initialize local AI', err);
    isLocalEngineLoading = false;
    if (localAiProgressCallback) localAiProgressCallback(0);
    throw err;
  }
};

export const generateExampleSentence = async (word: string, languageCode: string, currentSentence: string): Promise<string> => {
  const prompt = `You are a helpful language teacher. 
The user is learning the target language code: ${languageCode}.
The target word is: "${word}".
The previous example was: "${currentSentence}".
Please generate a single, short, simple example sentence in the target language (${languageCode}) using the target word.
CRITICAL INSTRUCTION: You must output ONLY the raw sentence itself. Do not include any translations, explanations, quotes, or conversational filler like "Here is a sentence:". Output absolutely nothing except the target language sentence.`;

  if (aiMode.value === 'cloud') {
    if (!geminiApiKey.value) {
      throw new Error('Gemini API key is not set. Please configure it in settings.');
    }
    const genAI = new GoogleGenerativeAI(geminiApiKey.value);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } else if (aiMode.value === 'chrome') {
    if (!window.ai) {
      throw new Error('Chrome Built-in AI is not supported in this browser. Please enable the required chrome://flags or use a different AI engine.');
    }
    
    let session;
    try {
      if (window.ai.languageModel && window.ai.languageModel.create) {
        session = await window.ai.languageModel.create();
      } else if (window.ai.createTextSession) {
        session = await window.ai.createTextSession();
      } else {
        throw new Error('Chrome AI API found but session creation failed.');
      }
    } catch (e: any) {
      throw new Error(`Failed to initialize Chrome AI: ${e.message}`);
    }
    
    const reply = await session.prompt(prompt);
    return reply.trim();
  } else {
    // Local WebGPU Mode
    if (!localEngine || currentEngineModelId !== localModelId.value) {
      if (downloadedModels.value.includes(localModelId.value)) {
        // Automatically load it into GPU memory since it is already cached on disk
        await initLocalAiEngine();
        if (!localEngine) throw new Error('Failed to load local AI from cache.');
      } else {
        throw new Error('Local AI engine is not downloaded. Please download it in settings first.');
      }
    }
    const reply = await localEngine.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
    });
    return reply.choices[0].message.content?.trim() || '';
  }
};
