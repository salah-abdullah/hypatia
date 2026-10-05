import { ref, reactive, computed, watch } from 'vue';

export type ModeId = 'focus' | 'short' | 'long';

export const modes = [
  { id: 'focus' as ModeId, label: 'Focus', short: 'Focus', title: 'Focus Time', subtitle: 'Stay on one task, no distractions', color: '#f43f5e', color2: '#fb923c' },
  { id: 'short' as ModeId, label: 'Short Break', short: 'Short Break', title: 'Short Break', subtitle: 'Stretch, breathe, grab some water', color: '#10b981', color2: '#2dd4bf' },
  { id: 'long' as ModeId, label: 'Long Break', short: 'Long Break', title: 'Long Break', subtitle: 'You earned it. Step away for a while', color: '#3b82f6', color2: '#8b5cf6' },
];

export interface FocusTask {
  id: string;
  text: string;
  done: boolean;
  pomodoros: number;
}

export interface FocusNote {
  id: string;
  text: string;
  time: number;
}

export interface DayLog {
  sessions: number;
  minutes: number;
}

const KEY = 'hypatia-focus-v1';

const defaults = {
  durations: { focus: 25, short: 5, long: 15 } as Record<ModeId, number>,
  autoStart: false,
  soundOn: true,
  notifyOn: false,
  dailyGoal: 120, // minutes
  tasks: [] as FocusTask[],
  notes: [] as FocusNote[],
  log: {} as Record<string, DayLog>,
  activeTaskId: '' as string,
};

let saved: Partial<typeof defaults> = {};
try {
  saved = JSON.parse(localStorage.getItem(KEY) || '{}');
} catch { /* ignore */ }

export const durations = reactive<Record<ModeId, number>>({ ...defaults.durations, ...(saved.durations || {}) });
export const autoStart = ref(saved.autoStart ?? defaults.autoStart);
export const soundOn = ref(saved.soundOn ?? defaults.soundOn);
export const notifyOn = ref(saved.notifyOn ?? defaults.notifyOn);
export const dailyGoal = ref(saved.dailyGoal ?? defaults.dailyGoal);
export const tasks = ref<FocusTask[]>(saved.tasks ?? []);
export const notes = ref<FocusNote[]>(saved.notes ?? []);
export const log = ref<Record<string, DayLog>>(saved.log ?? {});
export const activeTaskId = ref<string>(saved.activeTaskId ?? '');

watch(
  [durations, autoStart, soundOn, notifyOn, dailyGoal, tasks, notes, log, activeTaskId],
  () => {
    localStorage.setItem(KEY, JSON.stringify({
      durations,
      autoStart: autoStart.value,
      soundOn: soundOn.value,
      notifyOn: notifyOn.value,
      dailyGoal: dailyGoal.value,
      tasks: tasks.value,
      notes: notes.value,
      log: log.value,
      activeTaskId: activeTaskId.value,
    }));
  },
  { deep: true }
);

export const dateKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const logSession = (minutes: number) => {
  const k = dateKey();
  const cur = log.value[k] || { sessions: 0, minutes: 0 };
  log.value = { ...log.value, [k]: { sessions: cur.sessions + 1, minutes: cur.minutes + minutes } };
  const t = tasks.value.find(t => t.id === activeTaskId.value);
  if (t) t.pomodoros++;
};

export const today = computed<DayLog>(() => log.value[dateKey()] || { sessions: 0, minutes: 0 });

export const last7Days = computed(() => {
  const out: { key: string; label: string; minutes: number; isToday: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dateKey(d);
    out.push({
      key: k,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      minutes: log.value[k]?.minutes || 0,
      isToday: i === 0,
    });
  }
  return out;
});

export const streak = computed(() => {
  let count = 0;
  const d = new Date();
  // If nothing done today yet, the streak can still be alive from yesterday
  if (!(log.value[dateKey(d)]?.sessions > 0)) d.setDate(d.getDate() - 1);
  while (log.value[dateKey(d)]?.sessions > 0) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
});

export const weekTotal = computed(() => last7Days.value.reduce((a, b) => a + b.minutes, 0));
