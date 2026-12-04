<!-- Vista 3: Arcade, Tranquilo o Parejas -->
<script setup>
import { computed } from "vue";
import { MODOS, cursoDe } from "../logica/cursos.js";
import EncabezadoPaso from "../componentes/EncabezadoPaso.vue";

const props = defineProps({ grado: { type: String, required: true } });
const curso = computed(() => cursoDe(Number(props.grado)));
const ICONOS = { arcade: "🎒", tranquilo: "📖", parejas: "🃏" };
</script>

<template>
  <section class="vista">
    <EncabezadoPaso :paso="3" titulo="¿Cómo quieres jugar?" :volver="{ name: 'grados', params: { curso: curso.id } }" />
    <div class="opciones-grandes">
      <RouterLink
        v-for="m in MODOS" :key="m.id" class="tarjeta" :class="'tarjeta-' + m.id"
        :to="{ name: 'temas', params: { grado: grado, modo: m.id } }"
      >
        <span class="icono" aria-hidden="true">{{ ICONOS[m.id] }}</span>
        <b>{{ m.nombre }}</b>
        <span class="desc">{{ m.desc }}</span>
        <span class="pie">Elegir →</span>
      </RouterLink>
    </div>
  </section>
</template>
