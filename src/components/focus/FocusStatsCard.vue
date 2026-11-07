<template>
  <section :class="[card, 'p-6 sm:p-8 flex flex-col h-full']">
    <div class="flex items-center justify-between mb-6">
      <h2 class="m-0 text-[1.2rem] font-black" :class="txt">{{ t('focus.today_progress') }}</h2>
      <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.85rem] font-extrabold shadow-sm border"
        :class="isDarkMode ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-orange-50 text-orange-600 border-orange-200'">
        🔥 {{ streak }} {{ t('focus.day_streak') }}
      </div>
    </div>

    <div class="grid grid-cols-3 gap-4 mb-8">
      <div v-for="s in statTiles" :key="s.label" class="rounded-2xl p-4 text-center shadow-sm border" :class="inset">
        <div class="text-[1.6rem] font-black tabular-nums leading-none bg-clip-text text-transparent" :style="{ backgroundImage: accentGradient }">{{ s.value }}</div>
        <div class="mt-2 text-[0.75rem] font-bold uppercase tracking-wider" :class="sub">{{ s.label }}</div>
      </div>
    </div>

    <div class="mb-8">
      <div class="flex items-center justify-between mb-2.5 text-[0.85rem] font-bold">
        <span :class="txt2">{{ t('focus.daily_goal') }}</span>
        <span :class="sub"><strong :class="txt">{{ today.minutes }}</strong> / {{ dailyGoal }} {{ t('focus.min') }}</span>
      </div>
      <div class="w-full h-3 rounded-full overflow-hidden shadow-inner" :class="isDarkMode ? 'bg-slate-800' : 'bg-slate-100'">
        <div class="h-full rounded-full transition-all duration-1000 ease-out relative"
          :style="{ width: goalPct + '%', background: `linear-gradient(90deg, ${accent.color}, ${accent.color2})` }">
          <div class="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
        </div>
      </div>
      <p v-if="goalPct >= 100" class="m-0 mt-3 text-[0.85rem] font-bold text-emerald-500 flex items-center gap-1.5">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        {{ t('focus.goal_reached') }}
      </p>
    </div>

    <!-- 7 day chart -->
    <div class="mt-auto">
      <div class="flex items-center justify-between mb-4">
        <h3 class="m-0 text-[1rem] font-black" :class="txt">{{ t('focus.last_7_days') }}</h3>
        <span class="text-[0.8rem] font-bold px-3 py-1 rounded-full shadow-sm border" :class="inset"><span :class="txt">{{ formatMinutes(weekTotal) }}</span> <span :class="sub">{{ t('focus.total') }}</span></span>
      </div>
      <div class="flex items-end justify-between gap-2 h-40">
        <div v-for="d in last7Days" :key="d.key" class="flex-1 flex flex-col items-center justify-end h-full gap-2 group relative" :title="`${d.minutes} min`">
          <span class="text-[0.65rem] font-bold tabular-nums transition-opacity duration-300 opacity-0 group-hover:opacity-100 absolute -top-5" :class="txt">{{ d.minutes || '' }}</span>
          <div class="w-full rounded-t-lg transition-all duration-700 ease-out shadow-sm"
            :style="{ height: Math.max(4, (d.minutes / chartMax) * 85) + '%', maxHeight: '85%', background: barBackground(d) }"></div>
          <span class="text-[0.75rem] font-bold" :class="d.isToday ? 'text-rose-500' : sub">{{ d.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useFocusTheme } from '@/composables/useFocusTheme';
import { dailyGoal, today, last7Days, streak, weekTotal, modes } from '@/store/focus';

const MIN_CHART_MAX_MINUTES = 30;
const accent = modes[0]; // the stats use the focus-mode colors
const accentGradient = `linear-gradient(135deg, ${accent.color}, ${accent.color2})`;

const { t } = useI18n();
const { isDarkMode, txt, txt2, sub, inset, card } = useFocusTheme();

const formatMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
const goalPct = computed(() => Math.min(100, Math.round((today.value.minutes / dailyGoal.value) * 100)));
const chartMax = computed(() => Math.max(MIN_CHART_MAX_MINUTES, ...last7Days.value.map(d => d.minutes)));

const statTiles = computed(() => [
  { label: t('focus.sessions'), value: today.value.sessions },
  { label: t('focus.focused'), value: formatMinutes(today.value.minutes) },
  { label: t('focus.goal'), value: goalPct.value + '%' }
]);

const barBackground = (day: { minutes: number; isToday: boolean }) => {
  if (!day.minutes) return isDarkMode.value ? '#1e293b' : '#f1f5f9';
  if (day.isToday) return `linear-gradient(180deg, ${accent.color2}, ${accent.color})`;
  return isDarkMode.value ? '#475569' : '#cbd5e1';
};
</script>

<style scoped>
@keyframes shimmer {
  100% { transform: translateX(100%); }
}
</style>
