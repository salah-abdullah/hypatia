// WebGPU capability detection. The DOM lib in use has no WebGPU types, so only the
// parts of the API this app reads are declared here.

/** The subset of `GPUAdapter` this module reads. */
interface GpuAdapterLike {
  features: { has(feature: string): boolean };
  limits: { maxBufferSize?: number; maxStorageBufferBindingSize?: number };
}

/** The subset of `navigator.gpu` (`GPU`) this module uses. */
interface GpuLike {
  /** Resolves to `null` when the browser has WebGPU but no usable GPU (blocklisted driver, VM, ...). */
  requestAdapter(): Promise<GpuAdapterLike | null>;
}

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
export const UNSUPPORTED_WEBGPU: WebGpuCapabilities = {
  isSupported: false,
  hasShaderF16: false,
  maxBufferSize: 0,
  maxStorageBufferBindingSize: 0,
};

/**
 * Message of the error `initLocalAiEngine` throws when WebGPU is unavailable.
 * Callers compare against it (like `ALREADY_DOWNLOADING`) to show a friendly message instead of a raw error.
 */
export const WEBGPU_UNSUPPORTED_ERROR = 'WEBGPU_UNSUPPORTED';

const BYTES_PER_MB = 1024 * 1024;

/** Memoized detection promise; `null` until the first call. */
let cachedCapabilities: Promise<WebGpuCapabilities> | null = null;

/** Asks the browser for a GPU adapter and reads its features and limits. Never throws. */
const detectWebGpuCapabilities = async (): Promise<WebGpuCapabilities> => {
  const gpu = (navigator as Navigator & { gpu?: GpuLike }).gpu;
  if (!gpu) return UNSUPPORTED_WEBGPU;

  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) return UNSUPPORTED_WEBGPU;
    return {
      isSupported: true,
      hasShaderF16: adapter.features.has('shader-f16'),
      maxBufferSize: adapter.limits.maxBufferSize ?? 0,
      maxStorageBufferBindingSize: adapter.limits.maxStorageBufferBindingSize ?? 0,
    };
  } catch (err) {
    console.warn('WebGPU adapter request failed', err);
    return UNSUPPORTED_WEBGPU;
  }
};

/** Detects WebGPU support once per page load; later calls reuse the first result. */
export const getWebGpuCapabilities = (): Promise<WebGpuCapabilities> => {
  cachedCapabilities ??= detectWebGpuCapabilities();
  return cachedCapabilities;
};

/** Clears the memoized result. Only meant for tests. */
export const resetWebGpuCapabilitiesCache = () => {
  cachedCapabilities = null;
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
export const isGpuDeviceLostError = (err: unknown): boolean => {
  if (!(err instanceof Error)) return false;
  return err.name === 'DeviceLostError' || /device (was|is) lost/i.test(err.message);
};
