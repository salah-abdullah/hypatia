<template>
  <section :class="[card, 'p-6 sm:p-8 flex flex-col']">
    <div class="flex items-center justify-between mb-5">
      <h2 class="m-0 text-[1.2rem] font-black" :class="txt">{{ t('focus.tasks') }}</h2>
      <span class="text-[0.75rem] font-bold px-2.5 py-1 rounded-full" :class="pill">{{ doneCount }}/{{ tasks.length }} {{ t('focus.done') }}</span>
    </div>

    <form class="flex gap-3 mb-5" @submit.prevent="addTask">
      <div class="relative flex-1">
        <input id="focus-task-input" v-model="newTask" type="text" maxlength="80" :placeholder="t('focus.what_are_you_working')"
          class="w-full rounded-xl px-5 py-3.5 text-[0.95rem] font-semibold outline-none border-2 transition-all shadow-sm focus:shadow-md"
          :class="inputCls" />
        <div class="absolute inset-y-0 right-3 flex items-center">
          <div v-if="newTask.length > 0" class="text-[0.65rem] font-bold" :class="sub">{{ t('focus.press_enter') }}</div>
        </div>
      </div>
      <AppButton type="submit" id="focus-task-add" aria-label="Add task" variant="primary" class="!px-5 shadow-md hover:shadow-lg transition-shadow" :style="{ background: `linear-gradient(135deg, ${accent.color}, ${accent.color2})`, color: 'white' }">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </AppButton>
    </form>

    <div v-if="tasks.length" class="flex flex-col gap-2.5 max-h-[400px] overflow-y-auto pr-2 -mr-2 focus-scrollbar relative">
      <transition-group name="focus-list">
        <div v-for="task in tasks" :key="task.id"
          class="group flex items-center gap-4 rounded-2xl px-4 py-3 border-2 transition-all cursor-pointer shadow-sm relative overflow-hidden"
          :class="[
            inset,
            activeTaskId === task.id && !task.done ? 'border-rose-400/50 shadow-rose-500/10' : (isDarkMode ? 'border-slate-700/50 hover:border-slate-600' : 'border-slate-200 hover:border-slate-300'),
            task.done ? 'opacity-60 grayscale-[0.5]' : ''
          ]"
          @click="selectTask(task.id)">

          <!-- Active indicator bar -->
          <div v-if="activeTaskId === task.id && !task.done" class="absolute left-0 top-0 bottom-0 w-1.5" :style="{ background: accent.color }"></div>

          <AppButton type="button" :aria-label="task.done ? 'Mark as not done' : 'Mark as done'" @click.stop="task.done = !task.done"
            class="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition-all hover:scale-110 !min-h-0 !p-0"
            :class="task.done ? 'bg-emerald-500 border-emerald-500' : (isDarkMode ? 'border-slate-500 !bg-transparent' : 'border-slate-300 !bg-transparent')">
            <svg v-if="task.done" class="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </AppButton>

          <div class="flex-1 min-w-0 flex flex-col">
            <span class="truncate text-[0.95rem] font-bold transition-all" :class="task.done ? 'line-through opacity-70 ' + txt2 : txt">{{ task.text }}</span>
          </div>

          <div v-if="task.pomodoros > 0" class="flex gap-1" title="Pomodoros completed">
            <span v-for="i in Math.min(task.pomodoros, MAX_VISIBLE_POMODOROS)" :key="i" class="text-sm">🍅</span>
            <span v-if="task.pomodoros > MAX_VISIBLE_POMODOROS" class="text-[0.75rem] font-black px-1.5 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">+{{ task.pomodoros - MAX_VISIBLE_POMODOROS }}</span>
          </div>

          <AppButton type="button" aria-label="Delete task" @click.stop="removeTask(task.id)" variant="danger-subtle" icon size="sm" class="rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all border-none bg-transparent cursor-pointer !min-h-0 !w-8 !h-8 !p-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </AppButton>
        </div>
      </transition-group>
    </div>
    <div v-else class="flex flex-col items-center justify-center py-10 text-center">
      <div class="w-16 h-16 mb-4 rounded-full flex items-center justify-center" :class="isDarkMode ? 'bg-slate-800' : 'bg-slate-100'">
        <svg class="w-8 h-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
      </div>
      <h3 class="m-0 text-[1rem] font-bold mb-1" :class="txt">{{ t('focus.no_tasks') }}</h3>
      <p class="m-0 text-[0.85rem] font-medium max-w-[200px]" :class="sub">{{ t('focus.add_a_task') }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import { useFocusTheme } from '@/composables/useFocusTheme';
import { tasks, activeTaskId, uid, modes } from '@/store/focus';
import '@/components/focus/focusStyles.css';

const MAX_VISIBLE_POMODOROS = 5;
const accent = modes[0];

const { t } = useI18n();
const { isDarkMode, txt, txt2, sub, inset, pill, card, inputCls } = useFocusTheme();

const newTask = ref('');
const doneCount = computed(() => tasks.value.filter(task => task.done).length);

const addTask = () => {
  const text = newTask.value.trim();
  if (!text) return;
  const id = uid();
  tasks.value.unshift({ id, text, done: false, pomodoros: 0 });
  if (!activeTaskId.value) activeTaskId.value = id;
  newTask.value = '';
};

const selectTask = (id: string) => {
  activeTaskId.value = activeTaskId.value === id ? '' : id;
};

const removeTask = (id: string) => {
  tasks.value = tasks.value.filter(task => task.id !== id);
  if (activeTaskId.value === id) activeTaskId.value = '';
};
</script>
