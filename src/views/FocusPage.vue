<template>
  <ion-page>
    <ion-content :fullscreen="true" color="light">
      <div
        class="relative min-h-full px-4 py-8 md:px-10 pb-28 box-border overflow-hidden transition-colors duration-700"
        :class="isDarkMode ? 'bg-[#0b1121]' : 'bg-slate-50'"
        :style="{ '--timer-color': currentMode.color, '--timer-color2': currentMode.color2 }"
      >
        <!-- Animated Ambient Background Orbs -->
        <div class="pointer-events-none absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full blur-[120px] opacity-20 blob-1 transition-all duration-1000"
             :style="{ background: currentMode.color }"></div>
        <div class="pointer-events-none absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[100px] opacity-15 blob-2 transition-all duration-1000"
             :style="{ background: currentMode.color2 }"></div>

        <div class="relative z-10 max-w-6xl mx-auto w-full">
          <PageHeader
            :title="$t('focus.title')"
            icon="🎯"
            badge="Focus Timer"
            :layout-ref="layoutRef"
          />

          <EditableLayout
            page-id="focus"
            :default-layout="{ left: ['timer'], right: ['stats', 'tasks', 'notes'] }"
            ratio="minmax(0, 5fr) minmax(0, 4fr)"
            ref="layoutRef"
            :show-toolbar="false"
          >
            <template #timer>
              <FocusTimerCard
                :current-mode="currentMode"
                :running="running"
                :display="display"
                :dash-offset="dashOffset"
                :cycle="cycle"
                @prev-mode="prevMode"
                @next-mode="nextMode"
                @toggle="toggle"
                @reset="reset"
                @skip="skip"
              />
            </template>
            <template #stats><FocusStatsCard /></template>
            <template #tasks><FocusTasksCard /></template>
            <template #notes><FocusNotesCard /></template>
          </EditableLayout>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import EditableLayout from '@/components/EditableLayout.vue';
import PageHeader from '@/components/PageHeader.vue';
import FocusTimerCard from '@/components/focus/FocusTimerCard.vue';
import FocusStatsCard from '@/components/focus/FocusStatsCard.vue';
import FocusTasksCard from '@/components/focus/FocusTasksCard.vue';
import FocusNotesCard from '@/components/focus/FocusNotesCard.vue';
import { useFocusTheme } from '@/composables/useFocusTheme';
import { useFocusTimer } from '@/composables/useFocusTimer';

const layoutRef = ref();
const { isDarkMode } = useFocusTheme();
const { running, cycle, currentMode, dashOffset, display, toggle, reset, skip, prevMode, nextMode } = useFocusTimer();
</script>

<style scoped>
/* Background Blob Animations */
.blob-1 { animation: drift 25s infinite alternate ease-in-out; }
.blob-2 { animation: drift 30s infinite alternate-reverse ease-in-out; }

@keyframes drift {
  0% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(50px, -50px) scale(1.1); }
  66% { transform: translate(-30px, 30px) scale(0.9); }
  100% { transform: translate(0, 0) scale(1); }
}
</style>
