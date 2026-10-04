<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modalOptions"
        class="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        @mousedown.self="closeModal(false)"
        @keydown.esc="closeModal(false)"
      >
        <form
          class="modal-panel w-full max-w-[460px] max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-5"
          role="dialog"
          aria-modal="true"
          @submit.prevent="submit"
        >
          <h2 class="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">{{ modalOptions.title }}</h2>
          <p v-if="modalOptions.message" class="text-sm text-slate-500 dark:text-slate-400 mb-3">{{ modalOptions.message }}</p>

          <div class="space-y-3 mt-3">
            <component :is="field.type === 'list' || field.type === 'checklist' ? 'div' : 'label'" v-for="(field, i) in modalOptions.fields" :key="field.key" class="block">
              <span class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">{{ field.label }}</span>
              <div v-if="field.type === 'checklist'">
                <ul v-if="modalValues[field.key].length" class="mb-2 space-y-1 max-h-48 overflow-y-auto">
                  <li v-for="(item, idx) in modalValues[field.key]" :key="idx" class="flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                    <input type="checkbox" v-model="item.completed" class="w-4 h-4 accent-blue-500 shrink-0 cursor-pointer" />
                    <input type="text" v-model="item.title" class="flex-1 min-w-0 bg-transparent border-none outline-none text-sm text-slate-700 dark:text-slate-200" :class="item.completed ? 'line-through opacity-60' : ''" @keydown.enter.prevent />
                    <button type="button" class="modal-icon-btn" title="Remove" aria-label="Remove" @click="modalValues[field.key].splice(idx, 1)">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                  </li>
                </ul>
                <div class="flex gap-2">
                  <input
                    v-model="pending[field.key]"
                    type="text"
                    :placeholder="field.placeholder"
                    class="modal-input"
                    @keydown.enter.prevent="addItem(field.key)"
                  />
                  <button type="button" class="modal-btn modal-btn--secondary" @click="addItem(field.key)">Add</button>
                </div>
              </div>
              <select v-else-if="field.type === 'select'" v-model="modalValues[field.key]" class="modal-input">
                <option v-for="opt in field.options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
              <div v-else-if="field.type === 'list'">
                <ul v-if="modalValues[field.key].length" class="mb-2 space-y-1 max-h-32 overflow-y-auto">
                  <li v-for="(item, idx) in modalValues[field.key]" :key="idx" class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200">
                    <span class="truncate">{{ item }}</span>
                    <button type="button" class="modal-icon-btn" title="Remove" aria-label="Remove" @click="modalValues[field.key].splice(idx, 1)">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                  </li>
                </ul>
                <div class="flex gap-2">
                  <input
                    v-model="pending[field.key]"
                    type="text"
                    :placeholder="field.placeholder"
                    class="modal-input"
                    @keydown.enter.prevent="addItem(field.key)"
                  />
                  <button type="button" class="modal-btn modal-btn--secondary" @click="addItem(field.key)">Add</button>
                </div>
              </div>
              <textarea
                v-else-if="field.type === 'textarea'"
                :ref="el => { if (i === 0) firstInput = el as HTMLElement }"
                v-model="modalValues[field.key]"
                rows="3"
                :placeholder="field.placeholder"
                class="modal-input resize-none"
              ></textarea>
              <input
                v-else
                :ref="el => { if (i === 0) firstInput = el as HTMLElement }"
                v-model="modalValues[field.key]"
                type="text"
                :placeholder="field.placeholder"
                class="modal-input"
              />
            </component>
          </div>

          <div class="flex justify-end gap-3 mt-6">
            <button type="button" class="modal-btn modal-btn--ghost" @click="closeModal(false)">
              {{ modalOptions.cancelText || 'Cancel' }}
            </button>
            <button type="submit" :disabled="!isValid" class="modal-btn modal-btn--primary">
              {{ modalOptions.confirmText || 'OK' }}
            </button>
          </div>
        </form>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { modalOptions, modalValues, closeModal } from '@/store/modal';

const firstInput = ref<HTMLElement | null>(null);
const pending = reactive<Record<string, string>>({});

const addItem = (key: string) => {
  const text = (pending[key] ?? '').trim();
  if (!text) return;
  const field = modalOptions.value?.fields?.find(f => f.key === key);
  modalValues.value[key].push(field?.type === 'checklist' ? { title: text, completed: false } : text);
  pending[key] = '';
};

const isValid = computed(() =>
  (modalOptions.value?.fields ?? []).every(f => {
    if (!f.required) return true;
    const v = modalValues.value[f.key];
    return Array.isArray(v) ? v.length > 0 : (v ?? '').trim() !== '';
  })
);

const submit = () => {
  // Include any text typed into a list input but not yet added
  (modalOptions.value?.fields ?? []).filter(f => f.type === 'list' || f.type === 'checklist').forEach(f => addItem(f.key));
  if (isValid.value) closeModal(true);
};

watch(modalOptions, async (opts) => {
  if (!opts) return;
  Object.keys(pending).forEach(k => delete pending[k]);
  await nextTick();
  firstInput.value?.focus();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOptions.value) closeModal(false);
});
</script>

<style scoped>
.modal-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 1.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  border: 1px solid transparent;
  border-radius: 0.85rem;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.modal-btn:active:not(:disabled) { transform: scale(0.96); }
.modal-btn:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.35); }
.modal-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.modal-btn--primary {
  color: #fff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  box-shadow: 0 6px 18px rgba(99, 102, 241, 0.35);
}
.modal-btn--primary:hover:not(:disabled) {
  box-shadow: 0 10px 24px rgba(99, 102, 241, 0.5);
  transform: translateY(-1px);
}

.modal-btn--ghost {
  color: rgb(71 85 105);
  background: rgb(241 245 249);
}
.modal-btn--ghost:hover { background: rgb(226 232 240); }
:global(.dark) .modal-btn--ghost { color: rgb(203 213 225); background: rgb(51 65 85); }
:global(.dark) .modal-btn--ghost:hover { background: rgb(71 85 105); }

.modal-btn--secondary {
  min-height: 40px;
  padding: 0 1.1rem;
  color: rgb(79 70 229);
  background: rgba(99, 102, 241, 0.1);
}
.modal-btn--secondary:hover { background: rgba(99, 102, 241, 0.2); }
:global(.dark) .modal-btn--secondary { color: rgb(165 180 252); }

.modal-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border: none;
  border-radius: 0.6rem;
  background: transparent;
  color: rgb(148 163 184);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.modal-icon-btn:hover { background: rgba(239, 68, 68, 0.12); color: rgb(239 68 68); }

.modal-input {
  width: 100%;
  padding: 0.7rem 0.9rem;
  font-size: 0.95rem;
  border-radius: 0.85rem;
  border: 1px solid rgb(203 213 225);
  background: white;
  color: rgb(15 23 42);
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.modal-input:focus {
  border-color: rgb(59 130 246);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}
:global(.dark) .modal-input {
  background: rgb(15 23 42);
  border-color: rgb(51 65 85);
  color: rgb(241 245 249);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .modal-panel,
.modal-leave-active .modal-panel {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .modal-panel,
.modal-leave-to .modal-panel {
  transform: translateY(12px) scale(0.96);
}
</style>
