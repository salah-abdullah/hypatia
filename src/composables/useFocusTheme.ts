// Tailwind class sets for the focus page that switch between light and dark mode.
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useSettingsStore } from '@/store/settings';

export function useFocusTheme() {
  const { isDarkMode } = storeToRefs(useSettingsStore());

  const pick = (dark: string, light: string) => computed(() => (isDarkMode.value ? dark : light));

  return {
    isDarkMode,
    txt: pick('text-white', 'text-slate-900'),
    txt2: pick('text-slate-300', 'text-slate-700'),
    sub: pick('text-slate-400', 'text-slate-500'),
    inset: pick('bg-slate-800/80 border-white/5', 'bg-slate-50 border-slate-200'),
    pill: pick('bg-slate-800 text-slate-300', 'bg-slate-100 text-slate-600'),
    card: computed(() =>
      'rounded-[32px] border backdrop-blur-xl transition-colors duration-500 ' +
      (isDarkMode.value
        ? 'bg-slate-900/60 border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]'
        : 'bg-white/90 border-white/80 shadow-[0_30px_80px_-25px_rgba(15,23,42,0.15)]')
    ),
    inputCls: pick(
      'bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-500 focus:border-rose-500/80 focus:bg-slate-800/80',
      'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-rose-400 focus:bg-white'
    )
  };
}
