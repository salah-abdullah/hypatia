<template>
  <div class="flex flex-col gap-6">
    <!-- Focus Timer Settings -->
    <div class="flex flex-col gap-6 p-8 rounded-3xl transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]" :class="isDarkMode ? 'bg-slate-800' : 'bg-white'">
      <h2 class="text-[1.2rem] font-bold m-0 transition-colors duration-300" :class="isDarkMode ? 'text-slate-50' : 'text-slate-900'">{{ $t('settings.focus_timer') }}</h2>
      
      <div class="flex flex-col gap-3">
        <div v-for="m in modes" :key="m.id" class="flex items-center justify-between rounded-2xl px-5 py-3 shadow-sm border" :class="isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-slate-50 border-slate-200'">
          <div class="flex items-center gap-3">
            <span class="w-3 h-3 rounded-full shadow-sm" :style="{ background: m.color }"></span>
            <span class="text-[0.9rem] font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ m.label }}</span>
          </div>
          <div class="flex items-center gap-3">
            <AppButton @click="adjustDuration(m.id, -1)" :aria-label="`Decrease ${m.label}`" variant="secondary" size="sm" icon class="rounded-full !w-8 !h-8 !min-h-0 !p-0 text-lg">−</AppButton>
            <span class="w-16 text-center text-[1rem] font-black tabular-nums" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ durations[m.id] }} <span class="text-[0.7rem] font-medium" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.min') }}</span></span>
            <AppButton @click="adjustDuration(m.id, 1)" :aria-label="`Increase ${m.label}`" variant="secondary" size="sm" icon class="rounded-full !w-8 !h-8 !min-h-0 !p-0 text-lg">+</AppButton>
          </div>
        </div>

        <div class="flex items-center justify-between rounded-2xl px-5 py-3 shadow-sm border mt-2" :class="isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-slate-50 border-slate-200'">
          <span class="text-[0.9rem] font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ $t('settings.daily_goal') }}</span>
          <div class="flex items-center gap-3">
            <AppButton @click="dailyGoal = Math.max(10, dailyGoal - 10)" aria-label="Decrease goal" variant="secondary" size="sm" icon class="rounded-full !w-8 !h-8 !min-h-0 !p-0 text-lg">−</AppButton>
            <span class="w-16 text-center text-[1rem] font-black tabular-nums" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ dailyGoal }} <span class="text-[0.7rem] font-medium" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ $t('settings.min') }}</span></span>
            <AppButton @click="dailyGoal = Math.min(600, dailyGoal + 10)" aria-label="Increase goal" variant="secondary" size="sm" icon class="rounded-full !w-8 !h-8 !min-h-0 !p-0 text-lg">+</AppButton>
          </div>
        </div>

        <div class="h-px w-full my-2 opacity-50" :class="isDarkMode ? 'bg-slate-700' : 'bg-slate-200'"></div>

        <label v-for="t in timerToggles" :key="t.label" class="flex items-center justify-between rounded-2xl px-5 py-3.5 cursor-pointer shadow-sm border transition-all hover:border-slate-300 dark:hover:border-slate-600" :class="isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-slate-50 border-slate-200'">
          <div class="flex flex-col">
            <span class="text-[0.9rem] font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ t.label }}</span>
            <span class="text-[0.75rem] font-medium mt-0.5" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">{{ t.desc }}</span>
          </div>
          <AppButton type="button" role="switch" :aria-checked="t.get()" @click.prevent="t.set(!t.get())"
            class="relative w-12 h-6 rounded-full border-none cursor-pointer transition-colors duration-300 shrink-0 !min-h-0 !p-0 block"
            :style="{ background: t.get() ? '#f43f5e' : (isDarkMode ? '#475569' : '#cbd5e1') }">
            <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300"
              :style="{ transform: t.get() ? 'translateX(24px)' : 'translateX(0)' }"></span>
          </AppButton>
        </label>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;
import {
  durations, autoStart, soundOn, notifyOn, dailyGoal, modes, type ModeId
} from '@/store/focus';

const { t: $t } = useI18n();
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);


const adjustDuration = (id: ModeId, delta: number) => {
  durations[id] = Math.min(180, Math.max(1, durations[id] + delta));
};

const timerToggles = computed(() => [
  { label: $t('settings.auto_start_next'), desc: $t('settings.auto_start_desc'), get: () => autoStart.value, set: (v: boolean) => { autoStart.value = v; } },
  { label: $t('settings.sound_alert'), desc: $t('settings.sound_alert_desc'), get: () => soundOn.value, set: (v: boolean) => { soundOn.value = v; } },
  {
    label: $t('settings.desktop_notification'), desc: $t('settings.desktop_notification_desc'),
    get: () => notifyOn.value,
    set: async (v: boolean) => {
      if (v && typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
        const p = await Notification.requestPermission();
        notifyOn.value = p === 'granted';
      } else {
        notifyOn.value = v;
      }
    },
  },
]);
</script>
