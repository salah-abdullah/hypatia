import { useModalStore } from '@/store/modal';
import { useProjectsStore, type Project } from '@/store/projects';

/**
 * Opens the edit dialog for a project: title, description, status and tasks
 * (rename / complete / remove / add). Applies the result to the stores.
 * Returns true if the project was saved.
 */
export const editProjectDialog = async (p: Project): Promise<boolean> => {
  const current = useProjectsStore().tasks.filter(t => t.projectId === p.id);

  const result = await useModalStore().openModal({
    title: 'Edit project',
    confirmText: 'Save',
    fields: [
      { key: 'title', label: 'Title', required: true, value: p.title },
      { key: 'description', label: 'Description', type: 'textarea', value: p.description },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        value: p.status,
        options: [
          { value: 'todo', label: 'To Do' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'done', label: 'Done' },
        ],
      },
      {
        key: 'tasks',
        label: 'Tasks',
        type: 'checklist',
        placeholder: 'Add a task and press Enter',
        value: current.map(t => ({ id: t.id, title: t.title, completed: t.completed })),
      },
    ],
  });
  if (!result) return false;

  const edited = (result.tasks as { id?: string; title: string; completed: boolean }[])
    .filter(t => t.title.trim() !== '')
    .map(t => ({ id: t.id ?? useProjectsStore().uid(), projectId: p.id, title: t.title.trim(), completed: t.completed }));

  useProjectsStore().tasks = [...useProjectsStore().tasks.filter(t => t.projectId !== p.id), ...edited];

  const target = useProjectsStore().projects.find(x => x.id === p.id);
  if (!target) return false;
  target.title = result.title.trim();
  target.description = result.description.trim();
  target.status = result.status;
  // With tasks, progress follows completion; otherwise keep it as is
  if (edited.length) {
    target.progress = Math.round((edited.filter(t => t.completed).length / edited.length) * 100);
  }
  return true;
};
