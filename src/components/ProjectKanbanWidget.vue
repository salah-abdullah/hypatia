<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm shadow-blue-500/20 text-white">
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <div>
          <h3 class="font-bold text-sm text-slate-800 dark:text-slate-100 tracking-tight leading-none">Projects</h3>
        </div>
      </div>
      
      <Teleport to="body">
        <button
          v-if="isProjectsPage"
          id="new-project-fab"
          @click="addProject"
          class="new-project-fab"
          title="New project"
          aria-label="New project"
        >
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        </button>
      </Teleport>
    </div>

    <!-- Boards -->
    <div class="flex-1 flex flex-col md:flex-row gap-4 md:gap-3 overflow-y-auto md:overflow-x-auto md:overflow-y-hidden pb-2 hide-scrollbar">
      <div v-for="col in columns" :key="col.id" class="flex-none min-h-[250px] md:min-h-0 md:flex-1 md:min-w-[200px] flex flex-col bg-slate-50/80 dark:bg-slate-800/40 rounded-xl p-2.5 border border-slate-200/60 dark:border-slate-700/50">
        
        <!-- Column Header -->
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-1.5">
            <div class="w-2 h-2 rounded-full shadow-sm" :class="{
              'bg-amber-400 shadow-amber-400/50': col.id === 'todo',
              'bg-blue-500 shadow-blue-500/50': col.id === 'in_progress',
              'bg-emerald-500 shadow-emerald-500/50': col.id === 'done'
            }"></div>
            <h4 class="text-[11px] font-bold text-slate-700 dark:text-slate-200 leading-none">{{ col.title }}</h4>
          </div>
          <span class="bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[9px] font-bold px-1.5 py-0.5 rounded-md leading-none">
            {{ localLists[col.id].length }}
          </span>
        </div>
        
        <div class="flex-1 relative flex flex-col min-h-[150px]">
          <!-- Empty State -->
          <div v-if="localLists[col.id].length === 0" class="absolute inset-0 flex flex-col items-center justify-center opacity-40 pointer-events-none z-0">
            <svg class="w-6 h-6 text-slate-400 dark:text-slate-500 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="3" x2="9" y2="21"></line>
            </svg>
            <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400">No projects</p>
          </div>

          <!-- Project List -->
          <draggable
            v-model="localLists[col.id]"
            @start="isDragging = true"
            @end="onDragEnd"
            group="projects"
            item-key="id"
            class="flex-1 flex flex-col gap-2 overflow-y-auto hide-scrollbar pr-0.5 -mr-0.5 relative z-10 min-h-full h-full pb-2"
            ghost-class="kanban-ghost"
            drag-class="kanban-drag"
            :animation="200"
            filter="button"
            :prevent-on-filter="false"
            :force-fallback="false"
          >
            <template #item="{ element }">
              <div class="group bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-2.5 shadow-sm hover:shadow-md hover:border-blue-300/50 dark:hover:border-blue-500/30 transition-shadow duration-300 flex flex-col">
                  
                <!-- Card Header -->
                <div class="flex justify-between items-start mb-1.5 gap-1.5">
                  <div class="kanban-drag-handle cursor-grab active:cursor-grabbing text-slate-300 hover:text-blue-500 transition-colors mt-0.5 shrink-0 touch-none select-none">
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>
                  </div>
                  <h5 class="font-bold text-[12px] text-slate-800 dark:text-slate-100 line-clamp-1 flex-1 pr-1">
                    {{ element.title }}
                  </h5>
                  <button @click="editProject(element)" class="text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 p-1 rounded-lg transition-colors shrink-0 -mt-0.5 cursor-pointer" title="Edit" aria-label="Edit project">
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  </button>
                  <button @click="deleteProject(element.id, col.id)" class="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/20 p-1 rounded-lg transition-colors shrink-0 -mt-0.5 -mr-0.5 cursor-pointer" title="Remove" aria-label="Remove project">
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  </button>
                </div>
                
                <!-- Description -->
                <p v-if="element.description" class="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug mb-2 flex-1">
                  {{ element.description }}
                </p>
                
                <!-- Progress -->
                <div class="space-y-1 mb-1 mt-auto">
                  <div class="flex justify-between items-center text-[9px] font-bold tracking-wider uppercase">
                    <span class="text-slate-400 dark:text-slate-500">Progress</span>
                    <span :class="element.progress === 100 ? 'text-emerald-500' : 'text-blue-500'">{{ element.progress }}%</span>
                  </div>
                  <div class="h-1 w-full bg-slate-100 dark:bg-slate-700/70 rounded-full overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-700 ease-out"
                        :class="element.progress === 100 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-gradient-to-r from-blue-400 to-indigo-500'"
                        :style="{ width: element.progress + '%' }"></div>
                  </div>
                </div>
                
              </div>
            </template>
          </draggable>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.new-project-fab {
  position: fixed;
  right: 20px;
  bottom: calc(76px + env(safe-area-inset-bottom));
  z-index: 300;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.45);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.new-project-fab:hover {
  transform: scale(1.08) rotate(90deg);
  box-shadow: 0 12px 30px rgba(99, 102, 241, 0.55);
}
.new-project-fab:active {
  transform: scale(0.94);
}
@media (min-width: 768px) {
  .new-project-fab { bottom: 24px; }
}
.kanban-ghost {
  opacity: 0.5;
  transform: scale(0.95);
}
.kanban-drag {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  cursor: grabbing;
}
.hide-scrollbar::-webkit-scrollbar {
  height: 6px;
  width: 6px;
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
import { computed, reactive, watch, ref } from 'vue';
import draggable from 'vuedraggable';
import { projects, tasks, uid, type Project } from '@/store/projects';
import { openModal } from '@/store/modal';
import { editProjectDialog } from '@/services/projectEditor';
import { useRoute } from 'vue-router';

const route = useRoute();
// Ionic keeps previous pages mounted, so gate the button on the active route
const isProjectsPage = computed(() => route.path.replace(/\/$/, '') === '/tabs/projects');

type ProjectStatus = 'todo' | 'in_progress' | 'done';

const columns = computed(() => [
  { id: 'todo' as ProjectStatus, title: 'To Do' },
  { id: 'in_progress' as ProjectStatus, title: 'In Progress' },
  { id: 'done' as ProjectStatus, title: 'Done' },
]);

const localLists = reactive<Record<ProjectStatus, Project[]>>({
  todo: projects.value.filter(p => p.status === 'todo'),
  in_progress: projects.value.filter(p => p.status === 'in_progress'),
  done: projects.value.filter(p => p.status === 'done')
});

const isDragging = ref(false);

watch(projects, (newProjects) => {
  if (isDragging.value) return;
  localLists.todo = newProjects.filter(p => p.status === 'todo');
  localLists.in_progress = newProjects.filter(p => p.status === 'in_progress');
  localLists.done = newProjects.filter(p => p.status === 'done');
}, { deep: true });

const syncToStore = () => {
  projects.value = [
    ...localLists.todo.map(p => ({ ...p, status: 'todo' as const })),
    ...localLists.in_progress.map(p => ({ ...p, status: 'in_progress' as const })),
    ...localLists.done.map(p => ({ ...p, status: 'done' as const }))
  ];
};

const onDragEnd = () => {
  syncToStore();
  setTimeout(() => {
    isDragging.value = false;
  }, 50);
};

const addProject = async () => {
  const result = await openModal({
    title: 'New project',
    confirmText: 'Create',
    fields: [
      { key: 'title', label: 'Title', placeholder: 'Project title', required: true },
      { key: 'description', label: 'Description', type: 'textarea', placeholder: 'What is this project about?' },
      { key: 'tasks', label: 'Tasks', type: 'list', placeholder: 'Add a task and press Enter' },
    ],
  });
  if (!result) return;
  const id = uid();
  localLists.todo.push({
    id,
    title: result.title.trim(),
    description: result.description.trim(),
    status: 'todo',
    progress: 0,
  });
  (result.tasks as string[]).forEach(title => {
    tasks.value.push({ id: uid(), projectId: id, title, completed: false });
  });
  syncToStore();
};

const deleteProject = (id: string, colId: ProjectStatus) => {
  if (confirm('Delete this project?')) {
    localLists[colId] = localLists[colId].filter(p => p.id !== id);
    syncToStore();
  }
};

const editProject = (p: Project) => editProjectDialog(p);
</script>
