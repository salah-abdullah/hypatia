<template>
  <section :class="[card, 'p-6 sm:p-8 flex flex-col']">
    <div class="flex items-center justify-between mb-2">
      <h2 class="m-0 text-[1.2rem] font-black" :class="txt">{{ t('focus.brain_dump') }}</h2>
      <AppButton v-if="notes.length" @click="notes = []" variant="subtle" size="sm" class="!bg-transparent border-none cursor-pointer text-[0.75rem] font-bold transition-colors hover:text-rose-500 !min-h-0 !p-0" :class="sub">{{ t('focus.clear_all') }}</AppButton>
    </div>
    <p class="m-0 mb-5 text-[0.85rem] font-medium" :class="sub">{{ t('focus.distracting') }}</p>

    <form class="flex gap-3 mb-5" @submit.prevent="addNote">
      <input id="focus-note-input" v-model="newNote" type="text" maxlength="160" :placeholder="t('focus.jot_it_down')"
        class="flex-1 min-w-0 rounded-xl px-4 py-3 text-[0.9rem] font-semibold outline-none border-2 transition-all shadow-sm focus:shadow-md" :class="inputCls" />
      <AppButton type="submit" id="focus-note-add" aria-label="Add note" variant="secondary" class="shadow-sm">{{ t('focus.save') }}</AppButton>
    </form>

    <div v-if="notes.length" class="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-2 -mr-2 focus-scrollbar">
      <transition-group name="focus-list">
        <div v-for="n in notes" :key="n.id" class="group relative rounded-2xl p-4 text-[0.9rem] font-medium shadow-sm border" :class="[inset, txt]">
          <div class="flex justify-between items-start gap-4">
            <span class="flex-1 break-words leading-relaxed">{{ n.text }}</span>
            <span class="text-[0.7rem] font-bold shrink-0 pt-1" :class="sub">{{ timeOf(n.time) }}</span>
          </div>
          <AppButton type="button" aria-label="Delete note" @click="removeNote(n.id)" variant="danger" icon size="sm" class="absolute -top-2 -right-2 w-7 h-7 flex items-center justify-center rounded-full bg-rose-500 text-white shadow-md opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 border-none cursor-pointer !min-h-0 !p-0">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </AppButton>
        </div>
      </transition-group>
    </div>
    <div v-else class="flex items-center justify-center py-6 text-center">
      <p class="m-0 text-[0.85rem] font-medium italic" :class="sub">{{ t('focus.mind_is_clear') }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import AppButton from '@/components/AppButton.vue';
import { useFocusTheme } from '@/composables/useFocusTheme';
import { notes, uid } from '@/store/focus';
import '@/components/focus/focusStyles.css';

const { t } = useI18n();
const { txt, sub, inset, card, inputCls } = useFocusTheme();

const newNote = ref('');

const addNote = () => {
  const text = newNote.value.trim();
  if (!text) return;
  notes.value.unshift({ id: uid(), text, time: Date.now() });
  newNote.value = '';
};

const removeNote = (id: string) => {
  notes.value = notes.value.filter(n => n.id !== id);
};

const timeOf = (time: number) => new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
</script>
