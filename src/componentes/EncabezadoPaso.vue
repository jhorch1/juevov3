<!-- Título de cada vista de elección: botón Volver, "Paso 2 de 4" y la pregunta -->
<script setup>
import { useRouter } from "vue-router";
import { volverA } from "../navegacion.js";

const router = useRouter();

defineProps({
  paso: { type: Number, required: true },
  titulo: { type: String, required: true },
  volver: { type: Object, default: null }   // vista a la que lleva el botón Volver
});
</script>

<template>
  <div class="encabezado-paso">
    <button v-if="volver" class="ghost volver" type="button" @click="volverA(router, volver)">← Volver</button>
    <div>
      <div class="step-label">Paso {{ paso }} de 4</div>
      <h2 class="titulo-vista">{{ titulo }}</h2>
    </div>
  </div>
</template>
