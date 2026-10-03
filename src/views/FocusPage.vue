<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div
        class="relative min-h-full px-4 py-8 md:px-10 pb-28 box-border overflow-hidden transition-colors duration-500"
        :class="isDarkMode ? 'bg-slate-900' : 'bg-slate-50'"
      >
        <!-- Ambient glow -->
        <div class="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[760px] h-[760px] rounded-full blur-3xl transition-all duration-700"
          :style="{ background: `radial-gradient(circle, ${currentColor}${isDarkMode ? '30' : '26'} 0%, transparent 65%)` }"></div>

        <div class="relative z-10 max-w-6xl mx-auto w-full">
          <!-- Page header -->
          <header class="mb-6 md:mb-8">
            <h1 class="m-0 text-[1.8rem] md:text-[2.2rem] font-black tracking-tight" :class="txt">Focus</h1>
            <p class="m-0 mt-1 text-[0.95rem] font-medium" :class="sub">Deep work sessions, tasks and progress in one place.</p>
          </header>

          <EditableLayout
            page-id="focus"
            :default-layout="{ left: ['timer'], right: ['stats', 'tasks', 'notes'] }"
            ratio="minmax(0, 3fr) minmax(0, 2fr)"
          >
            <!-- ===== TIMER ===== -->
            <template #timer>
            <section :class="[card, 'p-6 sm:p-8 flex flex-col items-center gap-6']">
              <!-- Mode title -->
              <div class="flex flex-col items-center text-center gap-1">
                <div class="text-[1.9rem] sm:text-[2.1rem] font-black tracking-tight leading-tight bg-clip-text text-transparent transition-all duration-500"
                  :style="{ backgroundImage: `linear-gradient(135deg, ${currentColor}, ${currentColor2})` }">
                  {{ currentMode.title }}
                </div>
                <p class="m-0 text-[0.9rem] font-medium" :class="sub">{{ currentMode.subtitle }}</p>
              </div>

              <!-- Segmented control -->
              <div class="relative grid grid-cols-3 w-full max-w-md p-1.5 rounded-2xl" :class="isDarkMode ? 'bg-slate-900/70' : 'bg-slate-100'" role="tablist">
                <div class="absolute top-1.5 bottom-1.5 left-1.5 rounded-xl transition-transform duration-300 ease-out"
                  :class="isDarkMode ? 'bg-slate-700 shadow-[0_2px_10px_rgba(0,0,0,0.4)]' : 'bg-white shadow-[0_2px_10px_rgba(15,23,42,0.12)]'"
                  :style="{ width: 'calc((100% - 0.75rem) / 3)', transform: `translateX(${modeIndex * 100}%)` }"></div>
                <button v-for="m in modes" :key="m.id" :id="`focus-mode-${m.id}`" role="tab" :aria-selected="mode === m.id"
                  @click="setMode(m.id)"
                  class="relative z-10 py-2.5 rounded-xl text-[0.85rem] font-bold border-none bg-transparent cursor-pointer text-center transition-colors duration-300"
                  :style="mode === m.id ? { color: m.color } : {}"
                  :class="mode === m.id ? '' : (isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800')"
                >{{ m.short }}</button>
              </div>

              <!-- Active task chip -->
              <div v-if="activeTask" class="flex items-center gap-2 px-4 py-2 rounded-full text-[0.85rem] font-bold max-w-full"
                :style="{ background: currentColor + '1f', color: currentColor }">
                <span class="w-2 h-2 rounded-full shrink-0" :style="{ background: currentColor }"></span>
                <span class="truncate">{{ activeTask.text }}</span>
              </div>

              <!-- Dial -->
              <div class="relative w-72 h-72 sm:w-80 sm:h-80" :class="running ? 'dial-running' : ''">
                <svg class="w-full h-full" viewBox="0 0 220 220">
                  <defs>
                    <linearGradient id="focus-grad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" :stop-color="currentColor" />
                      <stop offset="100%" :stop-color="currentColor2" />
                    </linearGradient>
                  </defs>
                  <g>
                    <line v-for="i in 60" :key="i" x1="110" y1="6" x2="110" :y2="i % 5 === 0 ? 14 : 10"
                      :transform="`rotate(${i * 6} 110 110)`" stroke-width="1.5" stroke-linecap="round"
                      :stroke="isDarkMode ? 'rgba(148,163,184,0.35)' : 'rgba(100,116,139,0.3)'" />
                  </g>
                  <g style="transform: rotate(-90deg); transform-origin: 110px 110px;">
                    <circle cx="110" cy="110" r="88" fill="none" stroke-width="12"
                      :stroke="isDarkMode ? 'rgba(51,65,85,0.7)' : 'rgba(226,232,240,0.9)'" />
                    <circle cx="110" cy="110" r="88" fill="none" stroke-width="12" stroke-linecap="round"
                      stroke="url(#focus-grad)" :stroke-dasharray="circumference" :stroke-dashoffset="dashOffset"
                      :style="{ transition: 'stroke-dashoffset 0.4s linear', filter: `drop-shadow(0 0 8px ${currentColor}88)` }" />
                  </g>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center select-none">
                  <div class="text-[0.72rem] font-extrabold uppercase tracking-[0.25em] mb-1" :style="{ color: currentColor }">
                    {{ running ? 'In progress' : 'Ready' }}
                  </div>
                  <div class="text-[3.6rem] sm:text-[4.2rem] font-extrabold tabular-nums tracking-tight leading-none" :class="txt">{{ display }}</div>
                </div>
              </div>

              <!-- Cycle dots -->
              <div class="flex items-center gap-2.5" aria-label="Sessions until long break">
                <span v-for="n in 4" :key="n" class="w-2.5 h-2.5 rounded-full transition-all duration-300"
                  :style="{ background: n <= cycle % 4 ? currentColor : (isDarkMode ? '#334155' : '#e2e8f0'), transform: n === (cycle % 4) + 1 && mode === 'focus' ? 'scale(1.3)' : 'scale(1)' }"></span>
                <span class="ml-2 text-[0.8rem] font-semibold" :class="sub">{{ today.sessions }} today</span>
              </div>

              <!-- Controls -->
              <div class="flex items-center gap-5">
                <button id="focus-reset" @click="reset" title="Reset" :class="roundBtn">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
                </button>
                <button id="focus-toggle" @click="toggle"
                  class="w-20 h-20 rounded-full border-none cursor-pointer text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                  :style="{ background: `linear-gradient(135deg, ${currentColor}, ${currentColor2})`, boxShadow: `0 14px 34px -8px ${currentColor}` }"
                  :aria-label="running ? 'Pause' : 'Start'">
                  <svg v-if="!running" class="w-8 h-8 ml-1" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>
                  <svg v-else class="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>
                </button>
                <button id="focus-skip" @click="skip" title="Skip" :class="roundBtn">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
                </button>
              </div>

              <!-- Settings -->
              <div class="w-full max-w-md">
                <button id="focus-settings-toggle" @click="showSettings = !showSettings"
                  class="mx-auto flex items-center gap-1.5 bg-transparent border-none cursor-pointer text-[0.8rem] font-bold transition-colors" :class="sub">
                  Timer settings
                  <svg class="w-3.5 h-3.5 transition-transform duration-300" :class="showSettings ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <transition name="settings">
                  <div v-if="showSettings" class="mt-4 flex flex-col gap-2.5 overflow-hidden">
                    <div v-for="m in modes" :key="m.id" class="flex items-center justify-between rounded-2xl px-4 py-2.5" :class="inset">
                      <div class="flex items-center gap-2.5">
                        <span class="w-2.5 h-2.5 rounded-full" :style="{ background: m.color }"></span>
                        <span class="text-[0.85rem] font-bold" :class="txt2">{{ m.label }}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <button @click="adjust(m.id, -1)" :aria-label="`Decrease ${m.label}`" :class="stepBtn">−</button>
                        <span class="w-14 text-center text-[0.95rem] font-extrabold tabular-nums" :class="txt">{{ durations[m.id] }} min</span>
                        <button @click="adjust(m.id, 1)" :aria-label="`Increase ${m.label}`" :class="stepBtn">+</button>
                      </div>
                    </div>

                    <div class="flex items-center justify-between rounded-2xl px-4 py-2.5" :class="inset">
                      <span class="text-[0.85rem] font-bold" :class="txt2">Daily goal</span>
                      <div class="flex items-center gap-2">
                        <button @click="dailyGoal = Math.max(10, dailyGoal - 10)" aria-label="Decrease goal" :class="stepBtn">−</button>
                        <span class="w-14 text-center text-[0.95rem] font-extrabold tabular-nums" :class="txt">{{ dailyGoal }} min</span>
                        <button @click="dailyGoal = Math.min(600, dailyGoal + 10)" aria-label="Increase goal" :class="stepBtn">+</button>
                      </div>
                    </div>

                    <label v-for="t in toggles" :key="t.label" class="flex items-center justify-between rounded-2xl px-4 py-3 cursor-pointer" :class="inset">
                      <div class="flex flex-col">
                        <span class="text-[0.85rem] font-bold" :class="txt2">{{ t.label }}</span>
                        <span class="text-[0.72rem] font-medium" :class="sub">{{ t.desc }}</span>
                      </div>
                      <button type="button" role="switch" :aria-checked="t.get()" @click.prevent="t.set(!t.get())"
                        class="relative w-11 h-6 rounded-full border-none cursor-pointer transition-colors duration-300 shrink-0"
                        :style="{ background: t.get() ? currentColor : (isDarkMode ? '#475569' : '#cbd5e1') }">
                        <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300"
                          :style="{ transform: t.get() ? 'translateX(20px)' : 'translateX(0)' }"></span>
                      </button>
                    </label>
                  </div>
                </transition>
              </div>
            </section>
            </template>

            <!-- ===== STATS ===== -->
            <template #stats>
              <section :class="[card, 'p-5 sm:p-6']">
                <div class="flex items-center justify-between mb-4">
                  <h2 class="m-0 text-[1.05rem] font-extrabold" :class="txt">Today</h2>
                  <div class="flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.78rem] font-extrabold"
                    :class="isDarkMode ? 'bg-orange-500/15 text-orange-400' : 'bg-orange-50 text-orange-600'">
                    🔥 {{ streak }} day streak
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-3 mb-5">
                  <div v-for="s in statTiles" :key="s.label" class="rounded-2xl p-3 text-center" :class="inset">
                    <div class="text-[1.4rem] font-black tabular-nums leading-none" :class="txt">{{ s.value }}</div>
                    <div class="mt-1.5 text-[0.68rem] font-bold uppercase tracking-wider" :class="sub">{{ s.label }}</div>
                  </div>
                </div>

                <div class="flex items-center justify-between mb-2 text-[0.8rem] font-bold">
                  <span :class="txt2">Daily goal</span>
                  <span :class="sub">{{ today.minutes }} / {{ dailyGoal }} min</span>
                </div>
                <div class="w-full h-2.5 rounded-full overflow-hidden" :class="isDarkMode ? 'bg-slate-700' : 'bg-slate-100'">
                  <div class="h-full rounded-full transition-all duration-700"
                    :style="{ width: goalPct + '%', background: `linear-gradient(90deg, ${modes[0].color}, ${modes[0].color2})` }"></div>
                </div>
                <p v-if="goalPct >= 100" class="m-0 mt-2 text-[0.8rem] font-bold text-emerald-500">🎉 Goal reached. Great work!</p>

                <!-- 7 day chart -->
                <div class="mt-6">
                  <div class="flex items-center justify-between mb-3">
                    <h3 class="m-0 text-[0.9rem] font-extrabold" :class="txt">Last 7 days</h3>
                    <span class="text-[0.75rem] font-bold" :class="sub">{{ formatMin(weekTotal) }} total</span>
                  </div>
                  <div class="flex items-end justify-between gap-2 h-32">
                    <div v-for="d in last7Days" :key="d.key" class="flex-1 flex flex-col items-center justify-end h-full gap-1.5" :title="`${d.minutes} min`">
                      <span class="text-[0.62rem] font-bold tabular-nums" :class="sub">{{ d.minutes || '' }}</span>
                      <div class="w-full rounded-lg transition-all duration-700"
                        :style="{
                          height: Math.max(6, (d.minutes / chartMax) * 84) + '%',
                          maxHeight: '78%',
                          background: d.minutes ? (d.isToday ? `linear-gradient(180deg, ${modes[0].color2}, ${modes[0].color})` : (isDarkMode ? '#64748b' : '#cbd5e1')) : (isDarkMode ? '#1e293b' : '#f1f5f9')
                        }"></div>
                      <span class="text-[0.68rem] font-bold" :class="d.isToday ? 'text-rose-500' : sub">{{ d.label }}</span>
                    </div>
                  </div>
                </div>
              </section>
            </template>

            <!-- ===== TASKS ===== -->
            <template #tasks>
              <section :class="[card, 'p-5 sm:p-6']">
                <h2 class="m-0 mb-4 text-[1.05rem] font-extrabold" :class="txt">Tasks</h2>
                <form class="flex gap-2 mb-3" @submit.prevent="addTask">
                  <input id="focus-task-input" v-model="newTask" type="text" maxlength="80" placeholder="What are you working on?"
                    class="flex-1 min-w-0 rounded-xl px-4 py-2.5 text-[0.9rem] font-semibold outline-none border transition-colors"
                    :class="inputCls" />
                  <button type="submit" id="focus-task-add" aria-label="Add task"
                    class="px-4 rounded-xl border-none cursor-pointer text-white font-extrabold text-lg transition-transform hover:scale-105 active:scale-95"
                    :style="{ background: `linear-gradient(135deg, ${modes[0].color}, ${modes[0].color2})` }">+</button>
                </form>

                <ul v-if="tasks.length" class="list-none m-0 p-0 flex flex-col gap-2 max-h-64 overflow-y-auto">
                  <li v-for="t in tasks" :key="t.id"
                    class="group flex items-center gap-3 rounded-2xl px-3 py-2.5 border-2 transition-all cursor-pointer"
                    :class="[inset, activeTaskId === t.id ? 'border-rose-400/70' : 'border-transparent']"
                    @click="selectTask(t.id)">
                    <button type="button" :aria-label="t.done ? 'Mark as not done' : 'Mark as done'" @click.stop="t.done = !t.done"
                      class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer bg-transparent transition-colors"
                      :class="t.done ? 'bg-emerald-500 border-emerald-500' : (isDarkMode ? 'border-slate-500' : 'border-slate-300')">
                      <svg v-if="t.done" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    </button>
                    <span class="flex-1 min-w-0 truncate text-[0.88rem] font-semibold" :class="t.done ? 'line-through opacity-50 ' + txt2 : txt2">{{ t.text }}</span>
                    <span v-if="t.pomodoros" class="text-[0.72rem] font-extrabold px-2 py-0.5 rounded-full shrink-0" :class="isDarkMode ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-rose-500'">🍅 {{ t.pomodoros }}</span>
                    <button type="button" aria-label="Delete task" @click.stop="removeTask(t.id)"
                      class="opacity-0 group-hover:opacity-100 focus:opacity-100 bg-transparent border-none cursor-pointer text-slate-400 hover:text-rose-500 transition-opacity p-1">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                    </button>
                  </li>
                </ul>
                <p v-else class="m-0 text-[0.85rem] font-medium text-center py-4" :class="sub">No tasks yet. Add one and select it to link your sessions.</p>
              </section>
            </template>

            <!-- ===== BRAIN DUMP ===== -->
            <template #notes>
              <section :class="[card, 'p-5 sm:p-6']">
                <div class="flex items-center justify-between mb-1">
                  <h2 class="m-0 text-[1.05rem] font-extrabold" :class="txt">Brain dump</h2>
                  <button v-if="notes.length" @click="notes = []" class="bg-transparent border-none cursor-pointer text-[0.75rem] font-bold" :class="sub">Clear all</button>
                </div>
                <p class="m-0 mb-3 text-[0.8rem] font-medium" :class="sub">Distracting thought? Park it here and get back to focus.</p>
                <form class="flex gap-2 mb-3" @submit.prevent="addNote">
                  <input id="focus-note-input" v-model="newNote" type="text" maxlength="160" placeholder="Jot it down…"
                    class="flex-1 min-w-0 rounded-xl px-4 py-2.5 text-[0.9rem] font-semibold outline-none border transition-colors" :class="inputCls" />
                  <button type="submit" id="focus-note-add" aria-label="Add note"
                    class="px-4 rounded-xl border-none cursor-pointer font-extrabold text-[0.85rem] transition-transform hover:scale-105 active:scale-95"
                    :class="isDarkMode ? 'bg-slate-700 text-slate-100' : 'bg-slate-900 text-white'">Save</button>
                </form>
                <ul v-if="notes.length" class="list-none m-0 p-0 flex flex-col gap-2 max-h-48 overflow-y-auto">
                  <li v-for="n in notes" :key="n.id" class="group flex items-start gap-2 rounded-xl px-3 py-2 text-[0.85rem] font-medium" :class="[inset, txt2]">
                    <span class="flex-1 break-words">{{ n.text }}</span>
                    <span class="text-[0.68rem] font-bold shrink-0 mt-0.5" :class="sub">{{ timeOf(n.time) }}</span>
                    <button type="button" aria-label="Delete note" @click="notes = notes.filter(x => x.id !== n.id)"
                      class="opacity-0 group-hover:opacity-100 focus:opacity-100 bg-transparent border-none cursor-pointer text-slate-400 hover:text-rose-500 transition-opacity p-0.5">
                      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                    </button>
                  </li>
                </ul>
              </section>
            </template>
          </EditableLayout>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import { isDarkMode } from '@/store/settings';
import EditableLayout from '@/components/EditableLayout.vue';
import {
  durations, autoStart, soundOn, notifyOn, dailyGoal, tasks, notes, activeTaskId,
  today, last7Days, streak, weekTotal, logSession, uid,
  type ModeId,
} from '@/store/focus';

const modes = [
  { id: 'focus' as ModeId, label: 'Focus', short: 'Focus', title: 'Focus Time', subtitle: 'Stay on one task, no distractions', color: '#f43f5e', color2: '#fb923c' },
  { id: 'short' as ModeId, label: 'Short Break', short: 'Short Break', title: 'Short Break', subtitle: 'Stretch, breathe, grab some water', color: '#10b981', color2: '#2dd4bf' },
  { id: 'long' as ModeId, label: 'Long Break', short: 'Long Break', title: 'Long Break', subtitle: 'You earned it. Step away for a while', color: '#3b82f6', color2: '#8b5cf6' },
];

// ── Theme helpers ──
const txt = computed(() => (isDarkMode.value ? 'text-white' : 'text-slate-900'));
const txt2 = computed(() => (isDarkMode.value ? 'text-slate-200' : 'text-slate-700'));
const sub = computed(() => (isDarkMode.value ? 'text-slate-400' : 'text-slate-500'));
const inset = computed(() => (isDarkMode.value ? 'bg-slate-900/50' : 'bg-slate-50'));
const card = computed(() =>
  'rounded-[28px] border backdrop-blur-xl transition-colors duration-300 ' +
  (isDarkMode.value
    ? 'bg-slate-800/70 border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]'
    : 'bg-white/80 border-white shadow-[0_30px_80px_-25px_rgba(15,23,42,0.2)]')
);
const roundBtn = computed(() =>
  'w-12 h-12 rounded-full flex items-center justify-center border-none cursor-pointer transition-all hover:scale-110 active:scale-95 ' +
  (isDarkMode.value ? 'bg-slate-700/70 text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900')
);
const stepBtn = computed(() =>
  'w-8 h-8 rounded-full border-none cursor-pointer font-extrabold text-base transition-all hover:scale-110 ' +
  (isDarkMode.value ? 'bg-slate-700 text-slate-200' : 'bg-white text-slate-600 shadow-sm')
);
const inputCls = computed(() =>
  isDarkMode.value
    ? 'bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-500 focus:border-rose-400'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-rose-400'
);

// ── Timer state ──
const mode = ref<ModeId>('focus');
const remaining = ref(durations.focus * 60);
const running = ref(false);
const cycle = ref(0); // completed focus sessions in current run (resets each page load)
const showSettings = ref(false);

let endTime = 0;
let timer: ReturnType<typeof setInterval> | null = null;

const modeIndex = computed(() => modes.findIndex(m => m.id === mode.value));
const currentMode = computed(() => modes[modeIndex.value]);
const currentColor = computed(() => currentMode.value.color);
const currentColor2 = computed(() => currentMode.value.color2);
const total = computed(() => durations[mode.value] * 60);
const circumference = 2 * Math.PI * 88;
const dashOffset = computed(() => circumference * (1 - remaining.value / total.value));
const display = computed(() => {
  const m = Math.floor(remaining.value / 60);
  const s = remaining.value % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
});

watch(display, (d) => {
  document.title = running.value ? `${d} · ${currentMode.value.label}` : 'Hypatia';
});

const stop = () => {
  if (timer) clearInterval(timer);
  timer = null;
  running.value = false;
  document.title = 'Hypatia';
};

const start = () => {
  endTime = Date.now() + remaining.value * 1000;
  running.value = true;
  timer = setInterval(tick, 250);
};

const beep = () => {
  if (!soundOn.value) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    [0, 0.25].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = delay ? 1046 : 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.5);
      osc.start(ctx.currentTime + delay); osc.stop(ctx.currentTime + delay + 0.5);
    });
  } catch { /* ignore */ }
};

const notify = (body: string) => {
  if (!notifyOn.value || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try { new Notification('Hypatia Focus', { body }); } catch { /* ignore */ }
};

const setMode = (id: ModeId) => {
  stop();
  mode.value = id;
  remaining.value = durations[id] * 60;
};

const advance = (finished: boolean) => {
  const wasFocus = mode.value === 'focus';
  if (wasFocus && finished) {
    logSession(durations.focus);
    cycle.value++;
  }
  const next: ModeId = wasFocus ? (cycle.value > 0 && cycle.value % 4 === 0 && finished ? 'long' : 'short') : 'focus';
  setMode(next);
  if (finished) {
    notify(wasFocus ? 'Focus session complete. Time for a break!' : 'Break is over. Ready to focus?');
    if (autoStart.value) start();
  }
};

const tick = () => {
  remaining.value = Math.max(0, Math.round((endTime - Date.now()) / 1000));
  if (remaining.value <= 0) {
    beep();
    advance(true);
  }
};

const toggle = () => {
  if (running.value) { stop(); return; }
  start();
};

const reset = () => { stop(); remaining.value = total.value; };
const skip = () => advance(false);

const adjust = (id: ModeId, delta: number) => {
  durations[id] = Math.min(180, Math.max(1, durations[id] + delta));
  if (id === mode.value && !running.value) remaining.value = durations[id] * 60;
};

onBeforeUnmount(stop);

// ── Settings toggles ──
const toggles = [
  { label: 'Auto-start next session', desc: 'Begin the next timer automatically', get: () => autoStart.value, set: (v: boolean) => { autoStart.value = v; } },
  { label: 'Sound alert', desc: 'Play a chime when a session ends', get: () => soundOn.value, set: (v: boolean) => { soundOn.value = v; } },
  {
    label: 'Desktop notification', desc: 'Notify me when a session ends',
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
];

// ── Stats ──
const formatMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
const goalPct = computed(() => Math.min(100, Math.round((today.value.minutes / dailyGoal.value) * 100)));
const chartMax = computed(() => Math.max(30, ...last7Days.value.map(d => d.minutes)));
const statTiles = computed(() => [
  { label: 'Sessions', value: today.value.sessions },
  { label: 'Focused', value: formatMin(today.value.minutes) },
  { label: 'Goal', value: goalPct.value + '%' },
]);

// ── Tasks ──
const newTask = ref('');
const activeTask = computed(() => tasks.value.find(t => t.id === activeTaskId.value && !t.done));
const addTask = () => {
  const text = newTask.value.trim();
  if (!text) return;
  const id = uid();
  tasks.value.unshift({ id, text, done: false, pomodoros: 0 });
  if (!activeTaskId.value) activeTaskId.value = id;
  newTask.value = '';
};
const selectTask = (id: string) => { activeTaskId.value = activeTaskId.value === id ? '' : id; };
const removeTask = (id: string) => {
  tasks.value = tasks.value.filter(t => t.id !== id);
  if (activeTaskId.value === id) activeTaskId.value = '';
};

// ── Notes ──
const newNote = ref('');
const addNote = () => {
  const text = newNote.value.trim();
  if (!text) return;
  notes.value.unshift({ id: uid(), text, time: Date.now() });
  newNote.value = '';
};
const timeOf = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
</script>

<style scoped>
.dial-running {
  animation: dial-breathe 3s ease-in-out infinite;
}
@keyframes dial-breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.012); }
}
.settings-enter-active,
.settings-leave-active {
  transition: all 0.3s ease;
  max-height: 700px;
}
.settings-enter-from,
.settings-leave-to {
  opacity: 0;
  max-height: 0;
  margin-top: 0;
}
</style>
