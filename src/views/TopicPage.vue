<template>
  <ion-page>
    <ion-content :fullscreen="true" :scrollY="false" color="light">
      <div class="flex flex-col h-full">
        <Flashcard />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import Flashcard from '@/components/Flashcard.vue';
</script>
