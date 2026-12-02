// Human-readable labels and descriptions for the on-device WebLLM models.
import { canRunModel, type WebGpuCapabilities } from '@/services/webgpu';

export interface ModelInfo {
  model_id: string;
  vram_required_MB?: number;
  low_resource_required?: boolean;
}

// Quantization / size suffixes that only add noise to a model name.
const MODEL_ID_NOISE = /-q\d+f\d+_\d+-MLC|-1k|-q4f16_1|-q4f32_1/gi;

// Parameter count in billions, parsed from the id (e.g. "gemma-2b" -> 2), or 0 if unknown.
const parseParamsInBillions = (id: string) => {
  const match = id.match(/(\d+(?:\.\d+)?)[bB]/);
  return match ? parseFloat(match[1]) : 0;
};

const speedLabel = (billions: number) => {
  if (billions < 2) return '(⚡ Blazing Fast)';
  if (billions < 5) return '(🏃 Fast/Balanced)';
  if (billions < 10) return '(🐢 Slower/Smart)';
  return '(🐌 Very Slow/Heavy)';
};

export const formatModelLabel = (id: string) => {
  const cleanName = id.replace(MODEL_ID_NOISE, '');
  const billions = parseParamsInBillions(id);
  return billions > 0 ? `${cleanName} ${speedLabel(billions)}` : cleanName;
};

// Compact label for the chat model picker: name plus a single speed emoji.
export const formatModelShortName = (id: string) => {
  const cleanName = id.replace(MODEL_ID_NOISE, '');
  const billions = parseParamsInBillions(id);
  if (billions <= 0) return cleanName || id;

  const emoji = billions < 2 ? '⚡' : billions < 5 ? '🏃' : billions < 10 ? '🐢' : '🐌';
  return `${cleanName} ${emoji}`;
};

// First matching keyword wins, so more specific ids (llama-3.1) come before general ones (llama-3).
const FAMILY_DESCRIPTIONS: [keyword: string, description: string][] = [
  ['gemma-2', "Google's lightweight model. Excellent for general chat and reasoning."],
  ['llama-3.1', "Meta's latest Llama 3.1 architecture. State-of-the-art reasoning and knowledge."],
  ['llama-3', "Meta's Llama 3 architecture. Very powerful and capable."],
  ['qwen2', 'Highly efficient model. Great multilingual support and fast generation speeds.'],
  ['phi-3', "Microsoft's small model. Performs surprisingly well on logic and coding tasks."],
  ['mistral', 'Strong open-weight model with great performance across many benchmarks.'],
  ['hermes', 'Fine-tuned for uncensored, highly creative, and instruction-following responses.'],
  ['redpajama', 'Open-source reproduction of LLaMA, fast and lightweight.']
];

export const getModelDescription = (model: ModelInfo) => {
  const id = model.model_id.toLowerCase();
  const family = FAMILY_DESCRIPTIONS.find(([keyword]) => id.includes(keyword));
  let desc = family ? family[1] : 'Open-source language model.';

  if (model.vram_required_MB) {
    desc += ` Requires ~${(model.vram_required_MB / 1024).toFixed(1)}GB VRAM.`;
  }
  if (model.low_resource_required) {
    desc += ' (Optimized for Mobile/Low-end devices).';
  }
  return desc;
};

const F32_QUANT = 'q4f32_1';
const F16_QUANT = 'q4f16_1';

/**
 * Suggests the faster half-precision build of the selected model when this device supports
 * `shader-f16` (q4f16 builds use roughly half the memory of q4f32). Returns null when the current
 * model is already fine, has no f16 twin in the list, or the twin would not fit the device.
 */
export const pickRecommendedModel = (
  currentId: string,
  models: ModelInfo[],
  caps: WebGpuCapabilities
): string | null => {
  if (!caps.hasShaderF16 || !currentId.includes(F32_QUANT)) return null;
  const twinId = currentId.replace(F32_QUANT, F16_QUANT);
  const twin = models.find(m => m.model_id === twinId);
  return twin && canRunModel(twin, caps) ? twinId : null;
};
