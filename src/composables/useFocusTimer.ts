// Pomodoro timer logic: countdown, mode switching, session logging, beep and notification.
import { ref, readonly, computed, watch, onScopeDispose } from 'vue';
import { useI18n } from 'vue-i18n';
import { durations, autoStart, soundOn, notifyOn, logSession, modes, type ModeId } from '@/store/focus';

const TICK_INTERVAL_MS = 250;
const SESSIONS_BEFORE_LONG_BREAK = 4;
const DIAL_RADIUS = 100;
const DEFAULT_TITLE = 'Hypatia';

export const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

const formatClock = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

// Two short tones to signal that a session ended.
const playBeep = () => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [0, 0.25].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = delay ? 1046 : 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.5);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.5);
    });
  } catch (e) {
    console.warn('Could not play timer sound', e);
  }
};

const showNotification = (body: string) => {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    new Notification('Hypatia Focus', { body });
  } catch (e) {
    console.warn('Could not show notification', e);
  }
};

export function useFocusTimer() {
  const { t } = useI18n();

  const mode = ref<ModeId>('focus');
  const remaining = ref(durations.focus * 60);
  const running = ref(false);
  const cycle = ref(0); // completed focus sessions in this run (resets each page load)

  let endTime = 0;
  let timer: ReturnType<typeof setInterval> | null = null;

  const modeIndex = computed(() => modes.findIndex(m => m.id === mode.value));
  const currentMode = computed(() => modes[modeIndex.value]);
  const total = computed(() => durations[mode.value] * 60);
  const dashOffset = computed(() => DIAL_CIRCUMFERENCE * (1 - remaining.value / total.value));
  const display = computed(() => formatClock(remaining.value));

  watch(display, (d) => {
    document.title = running.value ? `${d} · ${currentMode.value.label}` : DEFAULT_TITLE;
  });

  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
    running.value = false;
    document.title = DEFAULT_TITLE;
  };

  const start = () => {
    endTime = Date.now() + remaining.value * 1000;
    running.value = true;
    timer = setInterval(tick, TICK_INTERVAL_MS);
  };

  const setMode = (id: ModeId) => {
    stop();
    mode.value = id;
    remaining.value = durations[id] * 60;
  };

  const shiftMode = (step: number) => {
    setMode(modes[(modeIndex.value + step + modes.length) % modes.length].id);
  };

  // Moves to the next mode. `finished` is false when the user skips instead of completing.
  const advance = (finished: boolean) => {
    const wasFocus = mode.value === 'focus';
    if (wasFocus && finished) {
      logSession(durations.focus);
      cycle.value++;
    }
    const isLongBreakDue = finished && cycle.value > 0 && cycle.value % SESSIONS_BEFORE_LONG_BREAK === 0;
    setMode(wasFocus ? (isLongBreakDue ? 'long' : 'short') : 'focus');

    if (!finished) return;
    if (notifyOn.value) showNotification(wasFocus ? t('focus.focus_session_complete') : t('focus.break_is_over'));
    if (autoStart.value) start();
  };

  function tick() {
    remaining.value = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    if (remaining.value > 0) return;
    if (soundOn.value) playBeep();
    advance(true);
  }

  watch(durations, () => {
    if (!running.value) remaining.value = total.value;
  }, { deep: true });

  onScopeDispose(stop);

  return {
    mode: readonly(mode),
    running: readonly(running),
    cycle: readonly(cycle),
    currentMode,
    dashOffset,
    display,
    toggle: () => (running.value ? stop() : start()),
    reset: () => { stop(); remaining.value = total.value; },
    skip: () => advance(false),
    prevMode: () => shiftMode(-1),
    nextMode: () => shiftMode(1)
  };
}
