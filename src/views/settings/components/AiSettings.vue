<template>
  <div class="flex flex-col gap-6">
    <AiEngineSettings />
    <RagSettings />
    <AiTopicGenerator />
  </div>
</template>

<script setup lang="ts">
import AiEngineSettings from './AiEngineSettings.vue';
import RagSettings from './RagSettings.vue';
import AiTopicGenerator from './AiTopicGenerator.vue';
</script>
