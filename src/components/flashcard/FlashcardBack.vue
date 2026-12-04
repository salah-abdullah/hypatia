<template>
  <div class="absolute w-full h-full [backface-visibility:hidden] rounded-[32px] shadow-[0_24px_48px_rgba(99,102,241,0.15),0_12px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_24px_48px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.05)] border border-white/80 dark:border-slate-700/50 flex flex-col overflow-hidden bg-gradient-to-br from-white to-green-50/50 dark:from-slate-800 dark:to-slate-900 [transform:rotateY(180deg)]">
    <div class="flex items-center justify-center p-10 h-full w-full text-center box-border">
      <h3 class="text-[clamp(1.2rem,4vw,1.8rem)] font-semibold text-slate-800 dark:text-slate-100 leading-tight m-0">{{ card.back }}</h3>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Card } from '@/types/models';

defineProps<{ card: Card }>();
</script>
