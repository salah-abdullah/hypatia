<template>
  <div class="relative w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] flex shrink-0 items-center justify-center" :class="running ? 'dial-running' : ''">
    <!-- Outer glow ring -->
    <div class="absolute inset-0 rounded-full opacity-30 transition-all duration-700" :style="{ background: `conic-gradient(from 0deg, ${color}, ${color2}, ${color})`, filter: 'blur(30px)', transform: running ? 'scale(1.05)' : 'scale(1)' }"></div>

    <svg class="w-full h-full relative z-10 drop-shadow-xl" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="focus-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" :stop-color="color" />
          <stop offset="100%" :stop-color="color2" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Tick marks -->
      <g class="transition-opacity duration-500" :class="running ? 'opacity-20' : 'opacity-80'">
        <line v-for="i in 60" :key="i" x1="120" y1="6" x2="120" :y2="i % 5 === 0 ? 16 : 10"
          :transform="`rotate(${i * 6} 120 120)`" stroke-width="2" stroke-linecap="round"
          :stroke="isDarkMode ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.15)'" />
      </g>

      <!-- Progress Ring -->
      <g style="transform: rotate(-90deg); transform-origin: 120px 120px;">
        <circle cx="120" cy="120" r="100" fill="none" stroke-width="8"
          :stroke="isDarkMode ? 'rgba(30,41,59,0.5)' : 'rgba(226,232,240,0.8)'" />
        <circle cx="120" cy="120" r="100" fill="none" stroke-width="12" stroke-linecap="round"
          stroke="url(#focus-grad)" filter="url(#glow)"
          :stroke-dasharray="DIAL_CIRCUMFERENCE" :stroke-dashoffset="dashOffset"
          style="transition: stroke-dashoffset 0.4s linear" />
      </g>
    </svg>

    <div class="absolute inset-0 flex flex-col items-center justify-center select-none z-20 pt-1">
      <div class="text-[0.6rem] sm:text-[0.7rem] font-extrabold uppercase tracking-[0.25em] mb-0.5 transition-colors duration-300" :style="{ color }">
        {{ running ? t('focus.in_progress') : t('focus.ready') }}
      </div>
      <div class="text-[2.5rem] sm:text-[3.2rem] font-black tabular-nums tracking-tighter leading-none" :class="txt">
        {{ display }}
      </div>

      <AppButton id="focus-toggle" @click="emit('toggle')"
        class="mt-2.5 sm:mt-3 relative z-20"
        style="border-radius: 9999px; padding: 0"
        :style="{ width: '3.2rem', height: '3.2rem', background: `linear-gradient(135deg, ${color}, ${color2})`, boxShadow: `0 10px 20px -5px ${color}`, color: 'white', border: 'none' }"
        :aria-label="running ? 'Pause' : 'Start'">
        <span v-if="running" class="absolute inset-0 rounded-full animate-ping opacity-30" :style="{ background: color }"></span>
        <svg v-if="!running" class="w-5 h-5 sm:w-6 sm:h-6 ml-1" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>
        <svg v-else class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="2"/><rect x="13.5" y="4" width="4.5" height="16" rx="2"/></svg>
      </AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import { useFocusTheme } from '@/composables/useFocusTheme';
import { DIAL_CIRCUMFERENCE } from '@/composables/useFocusTimer';

defineProps<{
  running: boolean;
  display: string;
  dashOffset: number;
  color: string;
  color2: string;
}>();
const emit = defineEmits<{ toggle: [] }>();

const { t } = useI18n();
const { isDarkMode, txt } = useFocusTheme();
</script>

<style scoped>
.dial-running {
  animation: dial-breathe 4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
@keyframes dial-breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}
</style>
