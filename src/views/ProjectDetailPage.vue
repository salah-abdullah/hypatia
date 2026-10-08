<template>
  <ion-page>
    <ion-content class="ion-padding" :class="isDarkMode ? 'dark bg-[#0b1121]' : 'bg-slate-50'">
      <div class="relative overflow-hidden max-w-3xl mx-auto pb-24 lg:pb-8 pt-4 lg:pt-8 px-4 lg:px-0">
        <AmbientOrbs />
        <div v-if="!project" class="relative z-10 text-center py-20" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">
          Project not found.
        </div>

        <template v-else>
          <PageHeader :title="project.title" icon="📂" :badge="statusLabel">
            <template #back>
              <AppButton id="project-back" variant="subtle" size="sm" class="mb-4 -ml-2" @click="router.push('/tabs/projects')">
                <svg class="w-4 h-4 mr-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                Projects
              </AppButton>
            </template>
            <template #actions>
              <AppButton id="project-edit" variant="secondary" size="sm" class="shrink-0" @click="edit">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                Edit
              </AppButton>
            </template>
          </PageHeader>

          <!-- Details card -->
          <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 mb-6 mt-2">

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
              <AppButton type="submit">Add</AppButton>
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
                <AppButton variant="danger-subtle" size="sm" icon title="Remove task" aria-label="Remove task" @click="deleteTask(t.id)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                </AppButton>
              </li>
            </ul>
          </div>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue';
import AmbientOrbs from '@/components/AmbientOrbs.vue';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonContent, IonPage } from '@ionic/vue';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { useProjectsStore, type Project } from '@/store/projects';
import { useModalStore } from '@/store/modal';
import { editProjectDialog } from '@/services/projectEditor';

const route = useRoute();
const settingsStore = useSettingsStore();
const { isDarkMode } = storeToRefs(settingsStore);

const projectsStore = useProjectsStore();
const { projects, tasks } = storeToRefs(projectsStore);
const { uid } = projectsStore;
const modalStore = useModalStore();
const { openModal } = modalStore;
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
