import { GoogleGenerativeAI } from '@google/generative-ai';
import { CreateMLCEngine, MLCEngine, deleteModelAllInfoInCache } from '@mlc-ai/web-llm';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;

import { useUIStore } from '@/store/ui';

// Shared Local Engine Instance
let localEngine: MLCEngine | null = null;
let currentEngineModelId: string | null = null;
let isLocalEngineLoading = false;

export const getIsLocalEngineLoading = () => isLocalEngineLoading;

export const cancelLocalAiDownload = () => {
  if (isLocalEngineLoading) {
    if (confirm('Are you sure you want to cancel the download? This will reload the app to cleanly stop background processes.')) {
      window.location.reload();
    }
  }
};

export const initLocalAiEngine = async () => {
  if (localEngine && currentEngineModelId === useSettingsStore().localModelId) return localEngine;
  if (isLocalEngineLoading) {
    throw new Error('ALREADY_DOWNLOADING');
  }

  const uiStore = useUIStore();
  uiStore.isGlobalDownloadingModel = true;
  try {
    const initProgressCallback = (initProgress: any) => {
      if (initProgress.progress !== undefined) {
        uiStore.globalAiProgress = initProgress.progress * 100;
        uiStore.globalAiProgressText = initProgress.text;
      }
    };

    const modelToLoad = useSettingsStore().localModelId;
    localEngine = await CreateMLCEngine(
      modelToLoad,
      { initProgressCallback }
    );
    currentEngineModelId = modelToLoad;
    useSettingsStore().markModelAsDownloaded(modelToLoad);
    isLocalEngineLoading = false;
    uiStore.isGlobalDownloadingModel = false;
    return localEngine;
  } catch (err) {
    console.error('Failed to initialize local AI', err);
    isLocalEngineLoading = false;
    uiStore.isGlobalDownloadingModel = false;
    uiStore.globalAiProgress = 0;
    uiStore.globalAiProgressText = 'Download failed or cancelled.';
    throw err;
  }
};

export const deleteLocalModel = async (modelId: string) => {
  try {
    await deleteModelAllInfoInCache(modelId);
    useSettingsStore().removeDownloadedModel(modelId);
  } catch (err) {
    console.error('Failed to delete model from cache', err);
    throw err;
  }
};

export const askAI = async (prompt: string): Promise<string> => {
  if (useSettingsStore().aiMode === 'cloud') {
    if (!useSettingsStore().geminiApiKey) {
      throw new Error('Gemini API key is not set. Please configure it in settings.');
    }
    const genAI = new GoogleGenerativeAI(useSettingsStore().geminiApiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } else if (useSettingsStore().aiMode === 'chrome') {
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
    if (!localEngine || currentEngineModelId !== useSettingsStore().localModelId) {
      if (useSettingsStore().downloadedModels.includes(useSettingsStore().localModelId)) {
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

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const chatAIStream = async function*(messages: ChatMessage[]): AsyncGenerator<string, void, unknown> {
  if (messages.length === 0) return;
  
  if (useSettingsStore().aiMode === 'cloud') {
    if (!useSettingsStore().geminiApiKey) {
      throw new Error('Gemini API key is not set.');
    }
    const genAI = new GoogleGenerativeAI(useSettingsStore().geminiApiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const lastMessage = messages[messages.length - 1];
    const previousMessages = messages.slice(0, -1);
    
    const chat = model.startChat({
      history: previousMessages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
    });
    
    const result = await chat.sendMessageStream(lastMessage.content);
    let fullText = '';
    for await (const chunk of result.stream) {
      fullText += chunk.text();
      yield fullText;
    }
    
  } else if (useSettingsStore().aiMode === 'chrome') {
    if (!window.ai) {
      throw new Error('Chrome Built-in AI is not supported.');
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
    
    const transcript = messages.map(m => {
      if (m.role === 'system') return `System Instruction: ${m.content}`;
      if (m.role === 'user') return `User: ${m.content}`;
      return `Assistant: ${m.content}`;
    }).join('\n\n') + '\n\nAssistant:';
    
    // Fallback to non-streaming for Chrome AI since promptStreaming is still unstable across flags
    const reply = await session.prompt(transcript);
    yield reply.trim();
    
  } else {
    // Local WebGPU Mode
    if (!localEngine || currentEngineModelId !== useSettingsStore().localModelId) {
      if (useSettingsStore().downloadedModels.includes(useSettingsStore().localModelId)) {
        await initLocalAiEngine();
        if (!localEngine) throw new Error('Failed to load local AI from cache.');
      } else {
        throw new Error('Local AI engine is not downloaded. Please download it in settings first.');
      }
    }
    
    const asyncChunkGenerator = await localEngine.chat.completions.create({
      messages: messages as any,
      stream: true
    });
    
    let fullText = '';
    for await (const chunk of asyncChunkGenerator) {
      fullText += chunk.choices[0]?.delta?.content || '';
      yield fullText;
    }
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

export const cleanAndParseTopicJSON = (rawOutput: string): any[] => {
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

export const generateTopicJSON = async (prompt: string): Promise<any[]> => {
  const fullPrompt = prompt + `\n\nCRITICAL INSTRUCTION: You must output ONLY valid JSON. Do not include markdown formatting (like \`\`\`json), explanations, or any conversational filler. Just the raw JSON array containing the topic object.`;
  
  const result = await askAI(fullPrompt);
  return cleanAndParseTopicJSON(result);
};
