<template>
  <ion-page>
    <ion-content class="ion-padding" :class="isDarkMode ? 'dark bg-slate-900' : 'bg-slate-50'">
      <div class="max-w-3xl mx-auto pb-24 lg:pb-8 pt-4 lg:pt-8 px-4 lg:px-0">

        <button
          id="project-back"
          class="flex items-center gap-1.5 text-sm font-semibold mb-5 cursor-pointer bg-transparent border-none transition-colors"
          :class="isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'"
          @click="router.push('/tabs/projects')"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          Projects
        </button>

        <div v-if="!project" class="text-center py-20" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">
          Project not found.
        </div>

        <template v-else>
          <!-- Header card -->
          <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 mb-6">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h1 class="text-2xl font-black tracking-tight break-words" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ project.title }}</h1>
                <span class="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                  :class="{
                    'bg-amber-100 text-amber-700': project.status === 'todo',
                    'bg-blue-100 text-blue-700': project.status === 'in_progress',
                    'bg-emerald-100 text-emerald-700': project.status === 'done'
                  }">{{ statusLabel }}</span>
              </div>
              <button id="project-edit" class="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer border-none bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors" @click="edit">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                Edit
              </button>
            </div>

            <p v-if="project.description" class="mt-4 text-sm leading-relaxed whitespace-pre-line" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">{{ project.description }}</p>

            <div class="mt-5">
              <div class="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-1.5">
                <span class="text-slate-400">Progress</span>
                <span :class="project.progress === 100 ? 'text-emerald-500' : 'text-blue-500'">{{ project.progress }}%</span>
              </div>
              <div class="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-700 ease-out"
                  :class="project.progress === 100 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-gradient-to-r from-blue-400 to-indigo-500'"
                  :style="{ width: project.progress + '%' }"></div>
              </div>
            </div>
          </div>

          <!-- Tasks -->
          <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-base font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                Tasks <span class="text-slate-400 font-semibold text-sm">({{ doneCount }}/{{ projectTasks.length }})</span>
              </h2>
            </div>

            <form class="flex gap-2 mb-4" @submit.prevent="addTask">
              <input
                id="project-new-task"
                v-model="newTask"
                type="text"
                placeholder="Add a task and press Enter"
                class="flex-1 px-3 py-2 text-sm rounded-xl border outline-none transition focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                :class="isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900'"
              />
              <button type="submit" class="px-4 rounded-xl text-sm font-semibold text-white border-none cursor-pointer bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 active:scale-95 transition-all">Add</button>
            </form>

            <p v-if="projectTasks.length === 0" class="text-sm text-slate-400 text-center py-6">No tasks yet.</p>

            <ul class="space-y-2">
              <li
                v-for="t in projectTasks"
                :key="t.id"
                class="group flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors"
                :class="isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'"
              >
                <input type="checkbox" :checked="t.completed" class="w-4 h-4 accent-blue-500 cursor-pointer" @change="toggleTask(t)" />
                <span class="flex-1 text-sm break-words" :class="t.completed ? 'line-through text-slate-400' : (isDarkMode ? 'text-slate-100' : 'text-slate-800')">{{ t.title }}</span>
                <button class="text-slate-400 hover:text-red-500 p-1 rounded-lg cursor-pointer bg-transparent border-none transition-colors" title="Delete task" @click="deleteTask(t.id)">
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
                </button>
              </li>
            </ul>
          </div>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonContent, IonPage } from '@ionic/vue';
import { isDarkMode } from '@/store/settings';
import { projects, tasks, uid } from '@/store/projects';
import { openModal } from '@/store/modal';
import { editProjectDialog } from '@/services/projectEditor';

const route = useRoute();
const router = useRouter();

const project = computed(() => projects.value.find(p => p.id === route.params.id));
const projectTasks = computed(() => tasks.value.filter(t => t.projectId === route.params.id));
const doneCount = computed(() => projectTasks.value.filter(t => t.completed).length);
const statusLabel = computed(() => ({ todo: 'To Do', in_progress: 'In Progress', done: 'Done' }[project.value?.status ?? 'todo']));

const newTask = ref('');

const updateProgress = () => {
  if (!project.value) return;
  const list = projectTasks.value;
  project.value.progress = list.length ? Math.round((list.filter(t => t.completed).length / list.length) * 100) : 0;
};

const addTask = () => {
  const title = newTask.value.trim();
  if (!title || !project.value) return;
  tasks.value.push({ id: uid(), projectId: project.value.id, title, completed: false });
  newTask.value = '';
  updateProgress();
};

const toggleTask = (t: { completed: boolean }) => {
  t.completed = !t.completed;
  updateProgress();
};

const deleteTask = async (id: string) => {
  const ok = await openModal({ title: 'Delete task?', message: 'This cannot be undone.', confirmText: 'Delete' });
  if (!ok) return;
  tasks.value = tasks.value.filter(t => t.id !== id);
  updateProgress();
};

const edit = () => {
  if (project.value) editProjectDialog(project.value);
};
</script>
