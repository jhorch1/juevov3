<!-- Vista 1: Primaria o Bachiller -->
<script setup>
import { computed } from "vue";
import { CURSOS, cursoDe, buscarGrado, buscarModo, temasDeCurso } from "../logica/cursos.js";
import { leerUltimo } from "../logica/almacen.js";
import EncabezadoPaso from "../componentes/EncabezadoPaso.vue";

// "Seguir donde ibas" si ya jugó antes
const ultimo = computed(() => {
  const u = leerUltimo();
  if (!u || !buscarGrado(u.grado) || !buscarModo(u.modo)) return null;
  return { grado: u.grado, modo: buscarModo(u.modo), curso: cursoDe(u.grado) };
});
</script>

<template>
  <section class="vista">
    <p class="tagline">Elige tu curso, tu grado y un tema. Atrapa la respuesta correcta, haz crecer a Blobi hasta que explote o une las parejas de pregunta y respuesta, y gana estrellas.</p>

    <RouterLink
      v-if="ultimo" class="seguir"
      :to="{ name: 'temas', params: { grado: ultimo.grado, modo: ultimo.modo.id } }"
    >
      <span>Seguir donde ibas</span>
      <b>{{ ultimo.grado }}° · {{ ultimo.curso.nombre }} · {{ ultimo.modo.nombre }} →</b>
    </RouterLink>

    <EncabezadoPaso :paso="1" titulo="¿En qué curso estás?" />
    <div class="opciones-grandes">
      <RouterLink
        v-for="c in CURSOS" :key="c.id" class="tarjeta" :class="'tarjeta-' + c.id"
        :to="{ name: 'grados', params: { curso: c.id } }"
      >
        <b>{{ c.nombre }}</b>
        <span class="rango">Grados {{ c.desde }}° a {{ c.hasta }}°</span>
        <span class="desc">{{ c.desc }}</span>
        <span class="pie">{{ temasDeCurso(c) }} temas · Entrar →</span>
      </RouterLink>
    </div>
  </section>
</template>
