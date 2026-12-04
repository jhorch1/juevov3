<!-- Vista 2: grados del curso elegido, con las estrellas ganadas en cada uno -->
<script setup>
import { computed } from "vue";
import { buscarCurso, gradosDe, MODOS } from "../logica/cursos.js";
import { leerMejores } from "../logica/almacen.js";
import { estrellasGuardadas } from "../logica/puntaje.js";
import EncabezadoPaso from "../componentes/EncabezadoPaso.vue";

const props = defineProps({ curso: { type: String, required: true } });
const curso = computed(() => buscarCurso(props.curso));

// Por cada tema cuenta la mejor cantidad de estrellas entre todos los modos
const grados = computed(() => {
  const mejores = leerMejores();
  return gradosDe(curso.value).map((g) => {
    const ganadas = g.temas.reduce((s, t) => {
      return s + Math.max(...MODOS.map((m) => estrellasGuardadas(mejores, g.n, t.id, m.id)));
    }, 0);
    return { n: g.n, temas: g.temas.length, ganadas: ganadas, posibles: g.temas.length * 3 };
  });
});
</script>

<template>
  <section class="vista">
    <EncabezadoPaso :paso="2" :titulo="'¿En qué grado de ' + curso.nombre + ' estás?'" :volver="{ name: 'cursos' }" />
    <div class="grados-grandes">
      <RouterLink
        v-for="g in grados" :key="g.n" class="grado-tarjeta"
        :to="{ name: 'modo', params: { grado: g.n } }" :aria-label="'Grado ' + g.n"
      >
        <b>{{ g.n }}°</b>
        <span>{{ g.temas }} temas</span>
        <span class="mini-estrellas" :aria-label="g.ganadas + ' de ' + g.posibles + ' estrellas'">★ {{ g.ganadas }}/{{ g.posibles }}</span>
      </RouterLink>
    </div>
  </section>
</template>
