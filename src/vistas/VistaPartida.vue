<!-- Vista 5: elige el juego según el modo. Arcade y Tranquilo usan preguntas; Parejas, cartas. -->
<script setup>
import VistaJuego from "./VistaJuego.vue";
import VistaParejas from "./VistaParejas.vue";

defineProps({
  grado: { type: String, required: true },
  modo: { type: String, required: true },
  tema: { type: String, required: true }
});
</script>

<template>
  <VistaParejas v-if="modo === 'parejas'" :grado="grado" :tema="tema" />
  <VistaJuego v-else :grado="grado" :modo="modo" :tema="tema" />
</template>
