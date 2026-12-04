<!-- Botón para pasar de modo claro (cuaderno) a oscuro (pizarra) y al revés -->
<script setup>
import { computed } from "vue";
import { oscuro, alternarApariencia } from "../apariencia.js";

const texto = computed(() => (oscuro.value ? "Modo claro" : "Modo oscuro"));
</script>

<template>
  <button class="boton-apariencia" type="button" :aria-label="'Cambiar a ' + texto.toLowerCase()" :title="'Cambiar a ' + texto.toLowerCase()" @click="alternarApariencia">
    <span class="icono" aria-hidden="true">{{ oscuro ? "☀️" : "🌙" }}</span>
    <span class="texto">{{ texto }}</span>
  </button>
</template>
