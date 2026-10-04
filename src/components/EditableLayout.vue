<template>
  <div class="w-full">
    <!-- Toolbar -->
    <div v-if="showToolbar" class="flex items-center justify-end gap-2 mb-4">
      <button
        v-if="editMode"
        :id="`${pageId}-layout-reset`"
        @click="resetLayout"
        class="flex items-center gap-1.5 py-2 px-3.5 rounded-full cursor-pointer border-none font-bold text-[0.8rem] transition-all duration-200"
        :class="isDarkMode ? 'bg-slate-700/70 text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'"
      >
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
        Reset layout
      </button>

      <button
        :id="`${pageId}-layout-edit`"
        @click="editMode = !editMode"
        class="flex items-center gap-1.5 py-2 px-3.5 rounded-full cursor-pointer border-none font-bold text-[0.8rem] transition-all duration-200"
        :class="editMode
          ? 'bg-blue-500 text-white shadow-[0_4px_12px_rgba(59,130,246,0.35)]'
          : (isDarkMode ? 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20' : 'bg-blue-50 text-blue-600 hover:bg-blue-100')"
      >
        <svg v-if="!editMode" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        <svg v-else class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        {{ editMode ? 'Done' : 'Edit layout' }}
      </button>
    </div>

    <!-- Columns -->
    <div class="el-grid" :style="{ '--el-cols': ratio || '1fr 1fr' }">
      <div
        v-for="colName in columns"
        :key="colName"
        class="flex flex-col rounded-[28px] transition-colors duration-300"
        :class="editMode ? 'bg-slate-100/50 dark:bg-slate-800/30 border-2 border-dashed border-slate-300 dark:border-slate-600 p-2 -m-2' : ''"
      >
        <draggable
          v-model="layout[colName]"
          :group="`layout-${pageId}`"
          item-key="id"
          class="flex flex-col gap-5 md:gap-6 min-h-[120px] h-full"
          :disabled="!editMode"
          handle=".drag-handle"
          ghost-class="opacity-40"
          :animation="200"
          :forceFallback="true"
          :fallbackOnBody="true"
          :fallbackTolerance="3"
          :delay="100"
          :delayOnTouchOnly="true"
          :touchStartThreshold="4"
          :emptyInsertThreshold="60"
          :invertSwap="true"
          :swapThreshold="0.5"
          :invertedSwapThreshold="0.5"
        >
          <template #item="{ element }">
            <div class="relative w-full">
              <div
                v-if="editMode"
                class="drag-handle absolute inset-0 z-20 rounded-[28px] border-2 border-blue-500/50 bg-blue-500/5 flex items-center justify-center backdrop-blur-[1px] cursor-grab active:cursor-grabbing touch-none select-none"
              >
                <div class="w-12 h-12 rounded-full bg-white dark:bg-slate-800 shadow-lg flex items-center justify-center text-slate-400 pointer-events-none">
                  <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="18" x2="16" y2="18"/></svg>
                </div>
              </div>
              <slot :name="element.id" />
            </div>
          </template>
        </draggable>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Reusable drag-and-drop page layout.
 *
 * Use it on any page to make its widgets rearrangeable (via "Edit layout"):
 *
 *   <EditableLayout
 *     page-id="mypage"
 *     :default-layout="{ left: ['a'], right: ['b', 'c'] }"
 *     ratio="1fr 1fr">
 *     <template #a>...</template>
 *     <template #b>...</template>
 *     <template #c>...</template>
 *   </EditableLayout>
 *
 * Each widget is a named slot. The layout is saved per `page-id`.
 * Pages that don't want dragging simply don't use this component.
 */
import { ref, reactive, watch } from 'vue';
import draggable from 'vuedraggable';
import { isDarkMode } from '@/store/settings';

type Layout = { left: string[]; right: string[] };
type LayoutObj = { left: { id: string }[]; right: { id: string }[] };

const props = withDefaults(defineProps<{
  pageId: string;
  defaultLayout: Layout;
  ratio?: string;
  showToolbar?: boolean;
}>(), { showToolbar: true });

const columns = ['left', 'right'] as const;
const storageKey = `hypatia-layout-${props.pageId}`;
const editMode = ref(false);

/** Drop unknown ids, de-dupe, and append any widgets missing from the saved layout. */
const normalize = (saved: Partial<Layout> | null): LayoutObj => {
  const valid = new Set([...props.defaultLayout.left, ...props.defaultLayout.right]);
  const seen = new Set<string>();
  const out: LayoutObj = { left: [], right: [] };
  for (const col of columns) {
    for (const id of saved?.[col] || []) {
      if (valid.has(id) && !seen.has(id)) { out[col].push({ id }); seen.add(id); }
    }
  }
  for (const col of columns) {
    for (const id of props.defaultLayout[col]) {
      if (!seen.has(id)) { out[col].push({ id }); seen.add(id); }
    }
  }
  return out;
};

let initial: Partial<Layout> | null = null;
try { initial = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch { /* ignore */ }

const layout = reactive<LayoutObj>(normalize(initial));

watch(layout, () => {
  const toSave: Layout = {
    left: layout.left.map(item => item.id),
    right: layout.right.map(item => item.id)
  };
  localStorage.setItem(storageKey, JSON.stringify(toSave));
}, { deep: true });

const resetLayout = () => {
  layout.left = props.defaultLayout.left.map(id => ({ id }));
  layout.right = props.defaultLayout.right.map(id => ({ id }));
};
</script>

<style scoped>
.el-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  align-items: start;
}
@media (min-width: 1024px) {
  .el-grid {
    grid-template-columns: var(--el-cols);
  }
}
</style>
