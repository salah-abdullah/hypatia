<template>
  <div class="pointer-events-none absolute inset-0 overflow-hidden">
    <div class="pointer-events-none absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full blur-[120px] opacity-20 transition-all duration-1000" style="background: #3b82f6;"></div>
    <div class="pointer-events-none absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[100px] opacity-15 transition-all duration-1000" style="background: #4f46e5;"></div>
  </div>
</template>

<script setup lang="ts">
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);

</script>
