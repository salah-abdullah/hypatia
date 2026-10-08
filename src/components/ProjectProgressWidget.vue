<template>
  <div class="h-full flex flex-col min-h-[300px]">
    <div class="flex items-center justify-between mb-5">
      <div class="flex items-center gap-2.5">
        <div class="bg-indigo-100 dark:bg-indigo-500/20 p-2 rounded-xl text-indigo-500">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg tracking-tight">Tasks</h3>
      </div>
      <span class="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold px-2.5 py-1 rounded-full">{{ activeProjects.length }} Active</span>
    </div>

    <div v-if="activeProjects.length === 0" class="flex-1 flex flex-col items-center justify-center text-center px-4 py-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
      <div class="w-12 h-12 mb-3 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-2xl">🚧</div>
      <h4 class="font-bold text-slate-700 dark:text-slate-300 text-sm mb-1">No Active Projects</h4>
      <p class="text-slate-500 dark:text-slate-500 text-xs max-w-[200px]">Add a project in the Kanban board to track tasks here.</p>
    </div>

    <div v-else class="flex-1 flex flex-col gap-4 overflow-y-auto pr-1 pb-2 hide-scrollbar">
      <div v-for="p in activeProjects" :key="p.id" class="bg-white dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
        <div class="flex justify-between items-center mb-2.5">
          <h4 class="font-bold text-slate-800 dark:text-slate-100 truncate pr-4">{{ p.title }}</h4>
          <span class="text-xs font-black px-2 py-0.5 rounded-md" :class="p.progress === 100 ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'">{{ p.progress }}%</span>
        </div>
        
        <div class="w-full bg-slate-100 dark:bg-slate-900/50 rounded-full h-2.5 mb-4 overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
          <div class="h-full rounded-full transition-all duration-700 relative overflow-hidden"
               :class="p.progress === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'" 
               :style="{ width: p.progress + '%' }">
               <div class="absolute inset-0 bg-white/20" style="background-image: linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent); background-size: 1rem 1rem;"></div>
          </div>
        </div>

        <!-- Tasks -->
        <div class="flex flex-col gap-2">
          <div v-for="m in getProjectTasks(p.id)" :key="m.id" 
               class="group flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50 cursor-pointer"
               @click="toggleTask(m, p)">
            <div class="mt-0.5 relative flex items-center justify-center w-4 h-4 shrink-0 rounded border transition-colors"
                 :class="m.completed ? 'bg-indigo-500 border-indigo-500' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'">
              <svg v-if="m.completed" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <span class="text-sm flex-1 leading-snug transition-all" 
                  :class="m.completed ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-700 dark:text-slate-300'">
              {{ m.title }}
            </span>
            <button @click.stop="deleteTask(m.id, p)" class="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1 -m-1">
               <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          
          <button @click="addTask(p)" class="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 self-start mt-1 py-1 px-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Task
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.hide-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.hide-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.2);
  border-radius: 10px;
}
.hide-scrollbar:hover::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.4);
}
</style>

<script setup lang="ts">
import { computed } from 'vue';
import { useProjectsStore, type Project, type Task } from '@/store/projects';
import { storeToRefs } from 'pinia';

const projectsStore = useProjectsStore();
const { projects, tasks } = storeToRefs(projectsStore);
const { uid } = projectsStore;

const activeProjects = computed(() => projects.value.filter((p: Project) => p.status !== 'done'));

const getProjectTasks = (projectId: string) => tasks.value.filter((m: Task) => m.projectId === projectId);

const addTask = (p: Project) => {
  const title = prompt('Task name:');
  if (title) {
    tasks.value.push({ id: uid(), projectId: p.id, title, completed: false });
    updateProgress(p);
  }
};

const toggleTask = (m: Task, p: Project) => {
  m.completed = !m.completed;
  updateProgress(p);
};

const deleteTask = (id: string, p: Project) => {
  if (confirm('Delete this task?')) {
    tasks.value = tasks.value.filter(m => m.id !== id);
    updateProgress(p);
  }
};

const updateProgress = (p: Project) => {
  const projTasks = getProjectTasks(p.id);
  if (projTasks.length === 0) {
    p.progress = 0;
    return;
  }
  const completed = projTasks.filter(m => m.completed).length;
  p.progress = Math.round((completed / projTasks.length) * 100);
};
</script>
