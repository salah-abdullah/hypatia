import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  progress: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  completed: boolean;
}

export const useProjectsStore = defineStore('projects', () => {
  const KEY = 'hypatia-projects-v1';

  const defaults = {
    projects: [
      { id: '1', title: 'Learn Vue 3', description: 'Master Composition API', status: 'in_progress', progress: 40 },
      { id: '2', title: 'Read French Book', description: 'Finish "Le Petit Prince"', status: 'todo', progress: 0 }
    ] as Project[],

    tasks: [
      { id: 'm1', projectId: '1', title: 'Understand ref and reactive', completed: true },
      { id: 'm2', projectId: '1', title: 'Build a dashboard', completed: false }
    ] as Task[],
  };

  let saved: Partial<typeof defaults> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch { /* ignore */ }

  const projects = ref<Project[]>(saved.projects ?? defaults.projects);
  const tasks = ref<Task[]>(saved.tasks ?? (saved as any).milestones ?? defaults.tasks);

  watch(
    [projects, tasks],
    () => {
      localStorage.setItem(KEY, JSON.stringify({
        projects: projects.value,
        tasks: tasks.value,
      }));
    },
    { deep: true }
  );

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  return { projects, tasks, uid };
});