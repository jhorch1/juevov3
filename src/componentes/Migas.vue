<!-- Camino de vuelta: Inicio › Primaria › 4° › Arcade. Cada paso anterior se puede tocar. -->
<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { buscarCurso, cursoDe, buscarModo } from "../logica/cursos.js";

const route = useRoute();

const pasos = computed(() => {
  const p = route.params;
  const lista = [{ texto: "Inicio", a: { name: "cursos" } }];
  const curso = p.curso ? buscarCurso(p.curso) : p.grado ? cursoDe(Number(p.grado)) : null;
  if (curso) lista.push({ texto: curso.nombre, a: { name: "grados", params: { curso: curso.id } } });
  if (p.grado) lista.push({ texto: p.grado + "°", a: { name: "modo", params: { grado: p.grado } } });
  if (p.modo) lista.push({ texto: buscarModo(p.modo).nombre, a: { name: "temas", params: { grado: p.grado, modo: p.modo } } });
  return lista;
});
</script>

<template>
  <nav v-if="pasos.length > 1" class="migas" aria-label="Dónde estás">
    <ol>
      <li v-for="(paso, k) in pasos" :key="k">
        <span v-if="k === pasos.length - 1" aria-current="page">{{ paso.texto }}</span>
        <RouterLink v-else :to="paso.a">{{ paso.texto }}</RouterLink>
      </li>
    </ol>
  </nav>
</template>
