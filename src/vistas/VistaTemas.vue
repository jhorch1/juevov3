<!-- Vista 4: temas del grado, con el mejor resultado y las preguntas por repasar -->
<script setup>
import { computed, onMounted } from "vue";
import { buscarGrado, buscarModo } from "../logica/cursos.js";
import { leerMejores, claveRecord, claveTema, pendientesDeRepaso, guardarUltimo } from "../logica/almacen.js";
import { estrellasGuardadas, PREGUNTAS_POR_RONDA } from "../logica/puntaje.js";
import EncabezadoPaso from "../componentes/EncabezadoPaso.vue";

const props = defineProps({
  grado: { type: String, required: true },
  modo: { type: String, required: true }
});
const n = computed(() => Number(props.grado));
const modo = computed(() => buscarModo(props.modo));
const parejas = computed(() => props.modo === "parejas");

const temas = computed(() => {
  const mejores = leerMejores();
  return buscarGrado(n.value).temas.map((t) => {
    const mejor = mejores[claveRecord(n.value, t.id, props.modo)];
    return {
      id: t.id, nombre: t.nombre, desc: t.desc,
      mejor: mejor,
      estrellas: estrellasGuardadas(mejores, n.value, t.id, props.modo),
      repasar: pendientesDeRepaso(claveTema(n.value, t.id))
    };
  });
});

// Se recuerda para el botón "Seguir donde ibas"
onMounted(() => guardarUltimo(n.value, props.modo));
</script>

<template>
  <section class="vista">
    <EncabezadoPaso :paso="4" :titulo="'Elige un tema de ' + grado + '° · ' + modo.nombre" :volver="{ name: 'modo', params: { grado: grado } }" />
    <div class="areas">
      <RouterLink
        v-for="t in temas" :key="t.id" class="area tema"
        :to="{ name: 'juego', params: { grado: grado, modo: modo.id, tema: t.id } }"
      >
        <b>{{ t.nombre }}</b>
        <span class="desc">{{ t.desc }}</span>
        <span class="best">
          <template v-if="t.mejor != null">
            Mejor: {{ parejas ? t.mejor + " intentos" : t.mejor + " de " + PREGUNTAS_POR_RONDA }}
            <span class="st" :aria-label="t.estrellas + ' estrellas'">{{ "★★★".slice(0, t.estrellas) }}<i>{{ "★★★".slice(t.estrellas) }}</i></span>
          </template>
          <template v-else>Aún sin jugar</template>
        </span>
        <span v-if="t.repasar" class="repasar">{{ t.repasar === 1 ? "1 pregunta por repasar" : t.repasar + " preguntas por repasar" }}</span>
        <span class="play">Jugar →</span>
      </RouterLink>
    </div>
  </section>
</template>
