import { computed, readonly, ref } from 'vue';
import { getWebGpuCapabilities, type WebGpuCapabilities } from '@/services/webgpu';

/**
 * Reactive WebGPU capabilities of this device. `capabilities` is `undefined` until detection
 * finishes (a few milliseconds), so templates should not show an "unsupported" message before then.
 */
export const useWebGpuCapabilities = () => {
  const capabilities = ref<WebGpuCapabilities>();

  void getWebGpuCapabilities().then(result => { capabilities.value = result; });

  return {
    capabilities: readonly(capabilities),
    /** True only once detection has finished and found no usable WebGPU. */
    isUnsupported: computed(() => capabilities.value?.isSupported === false),
  };
};
