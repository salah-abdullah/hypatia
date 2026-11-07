<template>
  <section :class="[card, 'p-8 sm:p-10 flex flex-col items-center gap-8 relative overflow-hidden']">
    <!-- Mode selector -->
    <div class="flex flex-col items-center text-center gap-1.5 z-10 w-full">
      <div class="flex items-center justify-center gap-4 sm:gap-6 w-full">
        <AppButton variant="ghost" size="sm" icon :class="ARROW_BUTTON" @click="emit('prevMode')" aria-label="Previous mode">
          <svg class="w-6 h-6" :style="{ color: currentMode.color }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </AppButton>

        <div class="w-64">
          <div class="text-[2.2rem] sm:text-[2.5rem] font-black tracking-tight leading-tight bg-clip-text text-transparent transition-all duration-500"
            :style="{ backgroundImage: `linear-gradient(135deg, ${currentMode.color}, ${currentMode.color2})` }">
            {{ currentMode.title }}
          </div>
        </div>

        <AppButton variant="ghost" size="sm" icon :class="ARROW_BUTTON" @click="emit('nextMode')" aria-label="Next mode">
          <svg class="w-6 h-6" :style="{ color: currentMode.color }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
        </AppButton>
      </div>
      <p class="m-0 text-[0.95rem] font-semibold" :class="sub">{{ currentMode.subtitle }}</p>
    </div>

    <!-- Active task chip -->
    <transition name="fade">
      <div v-if="activeTask" class="flex items-center gap-2 px-5 py-2.5 rounded-full text-[0.9rem] font-bold max-w-full shadow-sm z-10 border"
        :style="{ background: currentMode.color + '15', color: currentMode.color, borderColor: currentMode.color + '30' }">
        <div class="relative flex items-center justify-center">
          <span class="absolute inline-flex h-full w-full rounded-full opacity-30 animate-ping" :style="{ background: currentMode.color }"></span>
          <span class="relative inline-flex rounded-full h-2.5 w-2.5" :style="{ background: currentMode.color }"></span>
        </div>
        <span class="truncate">{{ activeTask.text }}</span>
      </div>
    </transition>

    <!-- Reset / dial / skip -->
    <div class="flex items-center justify-center gap-3 sm:gap-8 my-2 w-full z-10">
      <AppButton id="focus-reset" variant="ghost" size="lg" icon style="border-radius: 9999px" @click="emit('reset')" title="Reset">
        <svg class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
      </AppButton>

      <FocusDial
        :running="running"
        :display="display"
        :dash-offset="dashOffset"
        :color="currentMode.color"
        :color2="currentMode.color2"
        @toggle="emit('toggle')"
      />

      <AppButton id="focus-skip" variant="ghost" size="lg" icon style="border-radius: 9999px" @click="emit('skip')" title="Skip">
        <svg class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
      </AppButton>
    </div>

    <!-- Cycle dots -->
    <div class="flex items-center gap-3 mt-1" aria-label="Sessions until long break">
      <div class="flex gap-2">
        <span v-for="n in SESSIONS_PER_CYCLE" :key="n" class="w-2.5 h-2.5 rounded-full transition-all duration-500"
          :style="{ background: n <= cycle % SESSIONS_PER_CYCLE ? currentMode.color : (isDarkMode ? '#334155' : '#e2e8f0'), transform: n === (cycle % SESSIONS_PER_CYCLE) + 1 && currentMode.id === 'focus' ? 'scale(1.4)' : 'scale(1)' }"></span>
      </div>
      <span class="text-[0.8rem] font-bold px-2.5 py-1 rounded-full" :class="pill">{{ today.sessions }} {{ t('focus.today') }}</span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import FocusDial from '@/components/focus/FocusDial.vue';
import { useFocusTheme } from '@/composables/useFocusTheme';
import { tasks, activeTaskId, today, modes } from '@/store/focus';

const SESSIONS_PER_CYCLE = 4;
const ARROW_BUTTON = 'rounded-full !bg-transparent hover:scale-110 active:scale-95 transition-all !min-h-0 !w-10 !h-10 !p-0';

defineProps<{
  currentMode: (typeof modes)[number];
  running: boolean;
  display: string;
  dashOffset: number;
  cycle: number;
}>();
const emit = defineEmits<{
  prevMode: [];
  nextMode: [];
  toggle: [];
  reset: [];
  skip: [];
}>();

const { t } = useI18n();
const { isDarkMode, sub, pill, card } = useFocusTheme();

const activeTask = computed(() => tasks.value.find(task => task.id === activeTaskId.value && !task.done));
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
