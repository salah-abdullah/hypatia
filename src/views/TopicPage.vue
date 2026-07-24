<template>
  <ion-page>
    <ion-content :fullscreen="true" :scrollY="false" color="light">
      <div id="container">
        <Flashcard />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import Flashcard from '@/components/Flashcard.vue';
</script>

<style scoped>
#container {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
