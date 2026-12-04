<!-- Vista 6: estrellas, aciertos (o intentos en Parejas) y qué hacer después -->
<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { buscarGrado, buscarModo } from "../logica/cursos.js";
import { estrellas } from "../logica/puntaje.js";
import { estrellasParejas } from "../logica/parejas.js";
import { memoria } from "../estado.js";
import { volverA } from "../navegacion.js";
import Estrellas from "../componentes/Estrellas.vue";

const router = useRouter();
const r = memoria.resultado;
const parejas = r.modo === "parejas";
const st = parejas ? estrellasParejas(r.intentos, r.parejas) : estrellas(r.aciertos, r.meta, r.total);
const temas = buscarGrado(r.grado).temas;
const indice = temas.findIndex((t) => t.id === r.temaId);
const superado = parejas ? st >= 2 : r.aciertos >= r.meta;
const siguienteTema = superado && indice < temas.length - 1 ? temas[indice + 1] : null;

const textos = computed(() => {
  if (parejas) {
    const base = "Encontraste las " + r.parejas + " parejas en " + r.intentos + " intentos.";
    if (st === 3) return { titulo: "¡Excelente memoria!", msg: base + " ¡Ganaste las 3 estrellas!" };
    if (st === 2) return { titulo: "¡Muy bien!", msg: base + " Hazlo en " + (r.parejas + 4) + " intentos o menos para ganar 3 estrellas." };
    return { titulo: "¡Lo lograste!", msg: base + " Fíjate bien dónde queda cada carta: con " + (r.parejas + 7) + " intentos o menos ganas 2 estrellas." };
  }
  if (r.aciertos === r.total) return { titulo: "¡Perfecto!", msg: "Respondiste todo bien y ganaste las 3 estrellas." };
  if (r.explotado) return { titulo: "¡Tema superado!", msg: "Blobi explotó con tus " + r.meta + " aciertos. Responde las " + r.total + " bien para ganar 3 estrellas." };
  if (r.sinVidas) return { titulo: "Se acabaron las vidas", msg: "Lee con calma las explicaciones y vuelve a intentarlo. También puedes probar el modo Tranquilo." };
  return { titulo: "Blobi no alcanzó a explotar", msg: "Necesitabas " + r.meta + " aciertos. Lee las explicaciones y vuelve a intentarlo." };
});

function plural(k, uno, varios) { return k === 1 ? "1 " + uno : k + " " + varios; }

function jugar(temaId) { router.replace({ name: "juego", params: { grado: r.grado, modo: r.modo, tema: temaId } }); }
function cambiarTema() { volverA(router, { name: "temas", params: { grado: r.grado, modo: r.modo } }); }
</script>

<template>
  <section class="vista">
    <article class="card result">
      <span class="chip">{{ r.grado }}° · {{ r.temaNombre }} · {{ buscarModo(r.modo).nombre }}</span>
      <Estrellas :cantidad="st" />
      <h2>{{ textos.titulo }}</h2>
      <template v-if="parejas">
        <div class="big">{{ r.intentos }} intentos</div>
        <p class="muted">{{ r.parejas }} parejas</p>
      </template>
      <template v-else>
        <div class="big">{{ r.aciertos }} de {{ r.total }}</div>
        <p class="muted">{{ r.puntos }} puntos</p>
      </template>
      <p v-if="r.nuevoRecord" class="nuevo-record">¡Nuevo récord en este tema!</p>
      <p>{{ textos.msg }}</p>
      <p v-if="r.superadas" class="resumen-repaso">Superaste {{ plural(r.superadas, "pregunta que habías fallado", "preguntas que habías fallado") }}.</p>
      <p v-if="r.pendientes" class="resumen-repaso">
        Te {{ r.pendientes === 1 ? "queda" : "quedan" }} {{ plural(r.pendientes, "pregunta", "preguntas") }} por repasar: {{ r.pendientes === 1 ? "saldrá" : "saldrán" }} en tus próximas rondas.
      </p>
      <div class="row">
        <button class="primary" type="button" @click="jugar(r.temaId)">Jugar otra vez</button>
        <button v-if="siguienteTema" class="primary" type="button" @click="jugar(siguienteTema.id)">Siguiente tema →</button>
        <button class="secondary" type="button" @click="cambiarTema">Cambiar tema</button>
      </div>
    </article>
  </section>
</template>
