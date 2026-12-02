/// <reference types="@webgpu/types" />

/** What the current device's WebGPU adapter offers. All numbers are 0 when WebGPU is unsupported. */
export interface WebGpuCapabilities {
  /** True only when `navigator.gpu` exists and an adapter was obtained. */
  isSupported: boolean;
  /** `shader-f16` lets WebLLM run the faster, smaller q4f16 model builds. */
  hasShaderF16: boolean;
  /** Largest single GPU buffer in bytes; a rough proxy for the biggest model that can load. */
  maxBufferSize: number;
  /** Largest storage-buffer binding in bytes. */
  maxStorageBufferBindingSize: number;
}

/** Result used whenever WebGPU is missing, has no adapter, or detection fails. */
export const UNSUPPORTED_WEBGPU: Readonly<WebGpuCapabilities> = Object.freeze({
  isSupported: false,
  hasShaderF16: false,
  maxBufferSize: 0,
  maxStorageBufferBindingSize: 0,
});

/**
 * Message of the error `initLocalAiEngine` throws when WebGPU is unavailable.
 * Callers compare against it (like `ALREADY_DOWNLOADING`) to show a friendly message instead of a raw error.
 */
export const WEBGPU_UNSUPPORTED_ERROR = 'WEBGPU_UNSUPPORTED';

const BYTES_PER_MB = 1024 * 1024;

/** Reads the adapter's features and limits. Rejects only if the browser's `requestAdapter()` itself fails. */
const detectWebGpuCapabilities = async (): Promise<WebGpuCapabilities> => {
  // A null adapter means WebGPU exists but no usable GPU does (blocklisted driver, VM, ...).
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return UNSUPPORTED_WEBGPU;

  return {
    isSupported: true,
    hasShaderF16: adapter.features.has('shader-f16'),
    maxBufferSize: adapter.limits.maxBufferSize,
    maxStorageBufferBindingSize: adapter.limits.maxStorageBufferBindingSize,
  };
};

/** In-flight or finished detection, shared by all callers; `null` until the first call. */
let detection: Promise<WebGpuCapabilities> | null = null;

/**
 * Detects WebGPU support once per page load; later calls reuse the result.
 * Never throws. If the browser fails to answer, the device counts as unsupported for this call only,
 * and the next call asks again.
 */
export const getWebGpuCapabilities = async (): Promise<WebGpuCapabilities> => {
  detection ??= detectWebGpuCapabilities();
  try {
    return await detection;
  } catch (err) {
    console.warn('WebGPU adapter request failed', err);
    detection = null;
    return UNSUPPORTED_WEBGPU;
  }
};

/** Clears the shared result so the next call detects again. Only meant for tests. */
export const resetWebGpuCapabilitiesCache = () => {
  detection = null;
};

/**
 * Heuristic: whether a model's VRAM requirement is within the adapter's max buffer size.
 * WebGPU does not expose total VRAM, so this is only a rough "will probably fit" signal.
 * Models that do not report `vram_required_MB` are treated as fitting.
 */
export const canRunModel = (model: { vram_required_MB?: number }, caps: WebGpuCapabilities): boolean => {
  if (!caps.isSupported) return false;
  if (!model.vram_required_MB || !caps.maxBufferSize) return true;
  return model.vram_required_MB * BYTES_PER_MB <= caps.maxBufferSize;
};

/**
 * Whether an error means the GPU device was lost (usually out of memory) and the engine is dead.
 * Errors that crossed the worker boundary can lose their class, so the message is checked too.
 */
export const isGpuDeviceLostError = (err: unknown): boolean =>
  err instanceof Error && (err.name === 'DeviceLostError' || /device (was|is) lost/i.test(err.message));

/** User-facing message shown when the GPU keeps failing even after the engine was reloaded. */
export const DEVICE_LOST_MESSAGE =
  'The GPU stopped responding, usually because it ran out of memory. Try a smaller model, then send your message again.';

/**
 * Runs `operation`; if the GPU device was lost, calls `dropEngine` (which must forget the dead engine so the
 * next attempt loads a fresh one) and tries once more. Gives up with `DEVICE_LOST_MESSAGE` if the retry is
 * lost too, and passes every other error through untouched.
 */
export const retryOnDeviceLoss = async <T>(operation: () => Promise<T>, dropEngine: () => void): Promise<T> => {
  try {
    return await operation();
  } catch (err) {
    if (!isGpuDeviceLostError(err)) throw err;
    console.warn('GPU device lost; reloading the engine', err);
    dropEngine();
  }

  try {
    return await operation();
  } catch (retryErr) {
    if (!isGpuDeviceLostError(retryErr)) throw retryErr;
    dropEngine();
    throw new Error(DEVICE_LOST_MESSAGE);
  }
};
