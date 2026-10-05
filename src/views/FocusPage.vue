<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div
        class="relative min-h-full px-4 py-8 md:px-10 pb-28 box-border overflow-hidden transition-colors duration-700"
        :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'"
        :style="{ '--timer-color': currentColor, '--timer-color2': currentColor2 }"
      >
        <!-- Animated Ambient Background Orbs -->
        <div class="pointer-events-none absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full blur-[120px] opacity-20 blob-1 mix-blend-screen transition-all duration-1000"
             :style="{ background: currentColor }"></div>
        <div class="pointer-events-none absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[100px] opacity-15 blob-2 mix-blend-screen transition-all duration-1000"
             :style="{ background: currentColor2 }"></div>

        <div class="relative z-10 max-w-6xl mx-auto w-full">
          <!-- Page header -->
          <header class="mb-8 md:mb-10 flex items-center justify-between">
            <div>
              <h1 class="m-0 text-[2rem] md:text-[2.5rem] font-black tracking-tight" :class="txt">Focus</h1>
              <p class="m-0 mt-1.5 text-[0.95rem] font-medium" :class="sub">Deep work sessions, tasks and progress.</p>
            </div>
          </header>

          <EditableLayout
            page-id="focus"
            :default-layout="{ left: ['timer'], right: ['stats', 'tasks', 'notes'] }"
            ratio="minmax(0, 5fr) minmax(0, 4fr)"
          >
            <!-- ===== TIMER ===== -->
            <template #timer>
            <section :class="[card, 'p-8 sm:p-10 flex flex-col items-center gap-8 relative overflow-hidden']">
              <!-- Mode Selector Carousel -->
              <div class="flex flex-col items-center text-center gap-1.5 z-10 w-full">
                <div class="flex items-center justify-center gap-4 sm:gap-6 w-full">
                  <AppButton variant="ghost" size="sm" icon class="rounded-full !bg-transparent hover:scale-110 active:scale-95 transition-all !min-h-0 !w-10 !h-10 !p-0" @click="prevMode" aria-label="Previous mode">
                    <svg class="w-6 h-6" :style="{ color: currentColor }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
                  </AppButton>
                  
                  <div class="w-64">
                    <div class="text-[2.2rem] sm:text-[2.5rem] font-black tracking-tight leading-tight bg-clip-text text-transparent transition-all duration-500"
                      :style="{ backgroundImage: `linear-gradient(135deg, ${currentColor}, ${currentColor2})` }">
                      {{ currentMode.title }}
                    </div>
                  </div>

                  <AppButton variant="ghost" size="sm" icon class="rounded-full !bg-transparent hover:scale-110 active:scale-95 transition-all !min-h-0 !w-10 !h-10 !p-0" @click="nextMode" aria-label="Next mode">
                    <svg class="w-6 h-6" :style="{ color: currentColor }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </AppButton>
                </div>
                <p class="m-0 text-[0.95rem] font-semibold" :class="sub">{{ currentMode.subtitle }}</p>
              </div>

              <!-- Active task chip -->
              <transition name="fade">
                <div v-if="activeTask" class="flex items-center gap-2 px-5 py-2.5 rounded-full text-[0.9rem] font-bold max-w-full shadow-sm z-10 border"
                  :style="{ background: currentColor + '15', color: currentColor, borderColor: currentColor + '30' }">
                  <div class="relative flex items-center justify-center">
                    <span class="absolute inline-flex h-full w-full rounded-full opacity-30 animate-ping" :style="{ background: currentColor }"></span>
                    <span class="relative inline-flex rounded-full h-2.5 w-2.5" :style="{ background: currentColor }"></span>
                  </div>
                  <span class="truncate">{{ activeTask.text }}</span>
                </div>
              </transition>

              <!-- Timer Container -->
              <div class="flex items-center justify-center gap-3 sm:gap-8 my-2 w-full z-10">
                <!-- Reset Button -->
                <AppButton id="focus-reset" variant="ghost" size="lg" icon style="border-radius: 9999px" @click="reset" title="Reset">
                  <svg class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
                </AppButton>
                
                <!-- Premium Dial -->
                <div class="relative w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] flex shrink-0 items-center justify-center" :class="running ? 'dial-running' : ''">
                  <!-- Outer glow ring -->
                  <div class="absolute inset-0 rounded-full opacity-30 transition-all duration-700" :style="{ background: `conic-gradient(from 0deg, ${currentColor}, ${currentColor2}, ${currentColor})`, filter: 'blur(30px)', transform: running ? 'scale(1.05)' : 'scale(1)' }"></div>
                  
                  <svg class="w-full h-full relative z-10 drop-shadow-xl" viewBox="0 0 240 240">
                    <defs>
                      <linearGradient id="focus-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" :stop-color="currentColor" />
                        <stop offset="100%" :stop-color="currentColor2" />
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
                      <!-- Track -->
                      <circle cx="120" cy="120" r="100" fill="none" stroke-width="8"
                        :stroke="isDarkMode ? 'rgba(30,41,59,0.5)' : 'rgba(226,232,240,0.8)'" />
                      <!-- Indicator -->
                      <circle cx="120" cy="120" r="100" fill="none" stroke-width="12" stroke-linecap="round"
                        stroke="url(#focus-grad)" filter="url(#glow)"
                        :stroke-dasharray="circumference" :stroke-dashoffset="dashOffset"
                        style="transition: stroke-dashoffset 0.4s linear" />
                    </g>
                  </svg>

                  <div class="absolute inset-0 flex flex-col items-center justify-center select-none z-20 pt-1">
                    <div class="text-[0.6rem] sm:text-[0.7rem] font-extrabold uppercase tracking-[0.25em] mb-0.5 transition-colors duration-300" :style="{ color: currentColor }">
                      {{ running ? 'In Progress' : 'Ready' }}
                    </div>
                    <div class="text-[2.5rem] sm:text-[3.2rem] font-black tabular-nums tracking-tighter leading-none" :class="txt">
                      {{ display }}
                    </div>
                    
                    <AppButton id="focus-toggle" @click="toggle"
                      class="mt-2.5 sm:mt-3 relative z-20"
                      style="border-radius: 9999px; padding: 0"
                      :style="{ width: '3.2rem', height: '3.2rem', background: `linear-gradient(135deg, ${currentColor}, ${currentColor2})`, boxShadow: `0 10px 20px -5px ${currentColor}`, color: 'white', border: 'none' }"
                      :aria-label="running ? 'Pause' : 'Start'">
                      <span v-if="running" class="absolute inset-0 rounded-full animate-ping opacity-30" :style="{ background: currentColor }"></span>
                      <svg v-if="!running" class="w-5 h-5 sm:w-6 sm:h-6 ml-1" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>
                      <svg v-else class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="2"/><rect x="13.5" y="4" width="4.5" height="16" rx="2"/></svg>
                    </AppButton>
                  </div>
                </div>

                <!-- Skip Button -->
                <AppButton id="focus-skip" variant="ghost" size="lg" icon style="border-radius: 9999px" @click="skip" title="Skip">
                  <svg class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
                </AppButton>
              </div>

              <!-- Cycle dots -->
              <div class="flex items-center gap-3 mt-1" aria-label="Sessions until long break">
                <div class="flex gap-2">
                  <span v-for="n in 4" :key="n" class="w-2.5 h-2.5 rounded-full transition-all duration-500"
                    :style="{ background: n <= cycle % 4 ? currentColor : (isDarkMode ? '#334155' : '#e2e8f0'), transform: n === (cycle % 4) + 1 && mode === 'focus' ? 'scale(1.4)' : 'scale(1)' }"></span>
                </div>
                <span class="text-[0.8rem] font-bold px-2.5 py-1 rounded-full" :class="isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'">{{ today.sessions }} today</span>
              </div>

            </section>
            </template>

            <!-- ===== STATS ===== -->
            <template #stats>
              <section :class="[card, 'p-6 sm:p-8 flex flex-col h-full']">
                <div class="flex items-center justify-between mb-6">
                  <h2 class="m-0 text-[1.2rem] font-black" :class="txt">Today's Progress</h2>
                  <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.85rem] font-extrabold shadow-sm border"
                    :class="isDarkMode ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-orange-50 text-orange-600 border-orange-200'">
                    🔥 {{ streak }} day streak
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-4 mb-8">
                  <div v-for="s in statTiles" :key="s.label" class="rounded-2xl p-4 text-center shadow-sm border" :class="inset">
                    <div class="text-[1.6rem] font-black tabular-nums leading-none bg-clip-text text-transparent" :style="{ backgroundImage: `linear-gradient(135deg, ${modes[0].color}, ${modes[0].color2})` }">{{ s.value }}</div>
                    <div class="mt-2 text-[0.75rem] font-bold uppercase tracking-wider" :class="sub">{{ s.label }}</div>
                  </div>
                </div>

                <div class="mb-8">
                  <div class="flex items-center justify-between mb-2.5 text-[0.85rem] font-bold">
                    <span :class="txt2">Daily goal</span>
                    <span :class="sub"><strong :class="txt">{{ today.minutes }}</strong> / {{ dailyGoal }} min</span>
                  </div>
                  <div class="w-full h-3 rounded-full overflow-hidden shadow-inner" :class="isDarkMode ? 'bg-slate-800' : 'bg-slate-100'">
                    <div class="h-full rounded-full transition-all duration-1000 ease-out relative"
                      :style="{ width: goalPct + '%', background: `linear-gradient(90deg, ${modes[0].color}, ${modes[0].color2})` }">
                      <div class="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                    </div>
                  </div>
                  <p v-if="goalPct >= 100" class="m-0 mt-3 text-[0.85rem] font-bold text-emerald-500 flex items-center gap-1.5">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    Goal reached. Great work!
                  </p>
                </div>

                <!-- 7 day chart -->
                <div class="mt-auto">
                  <div class="flex items-center justify-between mb-4">
                    <h3 class="m-0 text-[1rem] font-black" :class="txt">Last 7 days</h3>
                    <span class="text-[0.8rem] font-bold px-3 py-1 rounded-full shadow-sm border" :class="inset"><span :class="txt">{{ formatMin(weekTotal) }}</span> <span :class="sub">total</span></span>
                  </div>
                  <div class="flex items-end justify-between gap-2 h-40">
                    <div v-for="d in last7Days" :key="d.key" class="flex-1 flex flex-col items-center justify-end h-full gap-2 group relative" :title="`${d.minutes} min`">
                      <span class="text-[0.65rem] font-bold tabular-nums transition-opacity duration-300 opacity-0 group-hover:opacity-100 absolute -top-5" :class="txt">{{ d.minutes || '' }}</span>
                      <div class="w-full rounded-t-lg transition-all duration-700 ease-out shadow-sm"
                        :style="{
                          height: Math.max(4, (d.minutes / chartMax) * 85) + '%',
                          maxHeight: '85%',
                          background: d.minutes ? (d.isToday ? `linear-gradient(180deg, ${modes[0].color2}, ${modes[0].color})` : (isDarkMode ? '#475569' : '#cbd5e1')) : (isDarkMode ? '#1e293b' : '#f1f5f9')
                        }"></div>
                      <span class="text-[0.75rem] font-bold" :class="d.isToday ? 'text-rose-500' : sub">{{ d.label }}</span>
                    </div>
                  </div>
                </div>
              </section>
            </template>

            <!-- ===== TASKS ===== -->
            <template #tasks>
              <section :class="[card, 'p-6 sm:p-8 flex flex-col']">
                <div class="flex items-center justify-between mb-5">
                  <h2 class="m-0 text-[1.2rem] font-black" :class="txt">Tasks</h2>
                  <span class="text-[0.75rem] font-bold px-2.5 py-1 rounded-full" :class="isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'">{{ tasks.filter(t => t.done).length }}/{{ tasks.length }} Done</span>
                </div>
                
                <form class="flex gap-3 mb-5" @submit.prevent="addTask">
                  <div class="relative flex-1">
                    <input id="focus-task-input" v-model="newTask" type="text" maxlength="80" placeholder="What are you working on?"
                      class="w-full rounded-xl px-5 py-3.5 text-[0.95rem] font-semibold outline-none border-2 transition-all shadow-sm focus:shadow-md"
                      :class="inputCls" />
                    <div class="absolute inset-y-0 right-3 flex items-center">
                      <div v-if="newTask.length > 0" class="text-[0.65rem] font-bold" :class="sub">Press Enter</div>
                    </div>
                  </div>
                  <AppButton type="submit" id="focus-task-add" aria-label="Add task" variant="primary" class="!px-5 shadow-md hover:shadow-lg transition-shadow" :style="{ background: `linear-gradient(135deg, ${modes[0].color}, ${modes[0].color2})`, color: 'white' }">
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </AppButton>
                </form>

                <div v-if="tasks.length" class="flex flex-col gap-2.5 max-h-[400px] overflow-y-auto pr-2 -mr-2 premium-scrollbar relative">
                  <transition-group name="list">
                    <div v-for="t in tasks" :key="t.id"
                      class="group flex items-center gap-4 rounded-2xl px-4 py-3 border-2 transition-all cursor-pointer shadow-sm relative overflow-hidden"
                      :class="[
                        inset, 
                        activeTaskId === t.id && !t.done ? 'border-rose-400/50 shadow-rose-500/10' : (isDarkMode ? 'border-slate-700/50 hover:border-slate-600' : 'border-slate-200 hover:border-slate-300'),
                        t.done ? 'opacity-60 grayscale-[0.5]' : ''
                      ]"
                      @click="selectTask(t.id)">
                      
                      <!-- Active indicator bar -->
                      <div v-if="activeTaskId === t.id && !t.done" class="absolute left-0 top-0 bottom-0 w-1.5" :style="{ background: modes[0].color }"></div>

                      <AppButton type="button" :aria-label="t.done ? 'Mark as not done' : 'Mark as done'" @click.stop="t.done = !t.done"
                        class="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition-all hover:scale-110 !min-h-0 !p-0"
                        :class="t.done ? 'bg-emerald-500 border-emerald-500' : (isDarkMode ? 'border-slate-500 !bg-transparent' : 'border-slate-300 !bg-transparent')">
                        <svg v-if="t.done" class="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </AppButton>
                      
                      <div class="flex-1 min-w-0 flex flex-col">
                        <span class="truncate text-[0.95rem] font-bold transition-all" :class="t.done ? 'line-through opacity-70 ' + txt2 : txt">{{ t.text }}</span>
                      </div>
                      
                      <div v-if="t.pomodoros > 0" class="flex gap-1" title="Pomodoros completed">
                        <span v-for="i in Math.min(t.pomodoros, 5)" :key="i" class="text-sm">🍅</span>
                        <span v-if="t.pomodoros > 5" class="text-[0.75rem] font-black px-1.5 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">+{{t.pomodoros - 5}}</span>
                      </div>
                      
                      <AppButton type="button" aria-label="Delete task" @click.stop="removeTask(t.id)" variant="danger-subtle" icon size="sm" class="rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all border-none bg-transparent cursor-pointer !min-h-0 !w-8 !h-8 !p-0">
                        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                      </AppButton>
                    </div>
                  </transition-group>
                </div>
                <div v-else class="flex flex-col items-center justify-center py-10 text-center">
                  <div class="w-16 h-16 mb-4 rounded-full flex items-center justify-center" :class="isDarkMode ? 'bg-slate-800' : 'bg-slate-100'">
                    <svg class="w-8 h-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                  </div>
                  <h3 class="m-0 text-[1rem] font-bold mb-1" :class="txt">No tasks yet</h3>
                  <p class="m-0 text-[0.85rem] font-medium max-w-[200px]" :class="sub">Add a task and select it to track your focus sessions.</p>
                </div>
              </section>
            </template>

            <!-- ===== BRAIN DUMP ===== -->
            <template #notes>
              <section :class="[card, 'p-6 sm:p-8 flex flex-col']">
                <div class="flex items-center justify-between mb-2">
                  <h2 class="m-0 text-[1.2rem] font-black" :class="txt">Brain dump</h2>
                  <AppButton v-if="notes.length" @click="notes = []" variant="subtle" size="sm" class="!bg-transparent border-none cursor-pointer text-[0.75rem] font-bold transition-colors hover:text-rose-500 !min-h-0 !p-0" :class="sub">Clear all</AppButton>
                </div>
                <p class="m-0 mb-5 text-[0.85rem] font-medium" :class="sub">Distracting thought? Park it here and stay focused.</p>
                
                <form class="flex gap-3 mb-5" @submit.prevent="addNote">
                  <input id="focus-note-input" v-model="newNote" type="text" maxlength="160" placeholder="Jot it down…"
                    class="flex-1 min-w-0 rounded-xl px-4 py-3 text-[0.9rem] font-semibold outline-none border-2 transition-all shadow-sm focus:shadow-md" :class="inputCls" />
                  <AppButton type="submit" id="focus-note-add" aria-label="Add note" variant="secondary" class="shadow-sm">Save</AppButton>
                </form>

                <div v-if="notes.length" class="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-2 -mr-2 premium-scrollbar">
                  <transition-group name="list">
                    <div v-for="n in notes" :key="n.id" class="group relative rounded-2xl p-4 text-[0.9rem] font-medium shadow-sm border" :class="[inset, txt]">
                      <div class="flex justify-between items-start gap-4">
                        <span class="flex-1 break-words leading-relaxed">{{ n.text }}</span>
                        <span class="text-[0.7rem] font-bold shrink-0 pt-1" :class="sub">{{ timeOf(n.time) }}</span>
                      </div>
                      <AppButton type="button" aria-label="Delete note" @click="notes = notes.filter(x => x.id !== n.id)" variant="danger" icon size="sm" class="absolute -top-2 -right-2 w-7 h-7 flex items-center justify-center rounded-full bg-rose-500 text-white shadow-md opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 border-none cursor-pointer !min-h-0 !p-0">
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </AppButton>
                    </div>
                  </transition-group>
                </div>
                <div v-else class="flex items-center justify-center py-6 text-center">
                  <p class="m-0 text-[0.85rem] font-medium italic" :class="sub">Your mind is clear.</p>
                </div>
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
  today, last7Days, streak, weekTotal, logSession, uid, modes,
  type ModeId,
} from '@/store/focus';
import AppButton from '@/components/AppButton.vue';

// ── Theme helpers ──
const txt = computed(() => (isDarkMode.value ? 'text-white' : 'text-slate-900'));
const txt2 = computed(() => (isDarkMode.value ? 'text-slate-300' : 'text-slate-700'));
const sub = computed(() => (isDarkMode.value ? 'text-slate-400' : 'text-slate-500'));
const inset = computed(() => (isDarkMode.value ? 'bg-slate-800/80 border-white/5' : 'bg-slate-50 border-slate-200'));
const card = computed(() =>
  'rounded-[32px] border backdrop-blur-xl transition-colors duration-500 ' +
  (isDarkMode.value
    ? 'bg-slate-900/60 border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]'
    : 'bg-white/90 border-white/80 shadow-[0_30px_80px_-25px_rgba(15,23,42,0.15)]')
);
const stepBtn = computed(() =>
  'w-8 h-8 rounded-full border-none cursor-pointer font-extrabold text-lg transition-all hover:scale-110 active:scale-95 flex items-center justify-center ' +
  (isDarkMode.value ? 'bg-slate-700 text-slate-200 hover:bg-slate-600' : 'bg-white text-slate-600 shadow-sm border border-slate-100 hover:bg-slate-50')
);
const inputCls = computed(() =>
  isDarkMode.value
    ? 'bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-500 focus:border-rose-500/80 focus:bg-slate-800/80'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-rose-400 focus:bg-white'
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
const circumference = 2 * Math.PI * 100;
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

const prevMode = () => {
  const i = modeIndex.value;
  setMode(modes[i === 0 ? modes.length - 1 : i - 1].id);
};

const nextMode = () => {
  const i = modeIndex.value;
  setMode(modes[i === modes.length - 1 ? 0 : i + 1].id);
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
};

watch(durations, () => {
  if (!running.value) remaining.value = total.value;
}, { deep: true });

onBeforeUnmount(stop);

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
  animation: dial-breathe 4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
@keyframes dial-breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

@keyframes shimmer {
  100% { transform: translateX(100%); }
}

/* Background Blob Animations */
.blob-1 { animation: drift 25s infinite alternate ease-in-out; }
.blob-2 { animation: drift 30s infinite alternate-reverse ease-in-out; }

@keyframes drift {
  0% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(50px, -50px) scale(1.1); }
  66% { transform: translate(-30px, 30px) scale(0.9); }
  100% { transform: translate(0, 0) scale(1); }
}

.settings-enter-active,
.settings-leave-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  max-height: 700px;
  opacity: 1;
}
.settings-enter-from,
.settings-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-10px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.list-enter-active,
.list-leave-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
.list-leave-active {
  position: absolute;
  width: 100%;
}

.premium-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.premium-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.premium-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.3);
  border-radius: 20px;
}
:global(.dark) .premium-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(71, 85, 105, 0.5);
}
</style>
