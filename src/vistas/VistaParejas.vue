<!-- Vista 5 (modo Parejas): 12 cartas boca abajo. Une cada pregunta (?) con su respuesta (=). -->
<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { armar } from "../logica/temas.js";
import { buscarTema } from "../logica/cursos.js";
import { registrarRespuesta } from "../logica/ronda.js";
import { armarParejas, crearPartida, voltear, taparAbiertas, terminada } from "../logica/parejas.js";
import { claveTema, claveRecord, leerHistorial, guardarHistorial, leerMejores, guardarMenor, guardarUltimo } from "../logica/almacen.js";
import { memoria } from "../estado.js";
import { volverA } from "../navegacion.js";

const props = defineProps({
  grado: { type: String, required: true },
  tema: { type: String, required: true }
});
const router = useRouter();
const n = Number(props.grado);
const tema = buscarTema(n, props.tema);
const SEGUNDOS_PARA_TAPAR = 1.4;

// Mismo historial que Arcade y Tranquilo: no repite preguntas y trae de vuelta las falladas
const clave = claveTema(n, tema.id);
let historial = leerHistorial(clave);
const { preguntas, cartas } = armarParejas(tema, historial, armar);
const partida = reactive(crearPartida(cartas));
const repasos = preguntas.filter((q) => q.repaso).length;
let superadas = 0;

const aviso = ref(null);
const botonFin = ref(null);
const fin = computed(() => terminada(partida));
let reloj = null;

function tocar(k) {
  clearTimeout(reloj);
  const r = voltear(partida, k);
  if (!r) return;
  if (r.tipo === "primera") return;

  if (r.tipo === "pareja") {
    const q = preguntas[r.pareja];
    const acerto = !partida.falladas.includes(r.pareja);
    if (acerto && q.repaso === "fallada") superadas++;
    historial = registrarRespuesta(historial, q, acerto);
    guardarHistorial(clave, historial);
    aviso.value = { ok: true, titulo: "¡Pareja! (" + partida.hechas + " de " + partida.total + ")", texto: q.why };
    if (fin.value) nextTick(() => { if (botonFin.value) botonFin.value.focus(); });
    return;
  }

  // No eran pareja: se tapan solas en un momento (o al tocar otra carta)
  aviso.value = {
    ok: false,
    titulo: "No son pareja",
    texto: r.mismoTipo ? "Cada pareja tiene una pregunta (?) y una respuesta (=)."
      : r.fallada != null ? "Esa carta ya la habías visto: haz la cuenta antes de elegir. Esta pregunta volverá para repasar."
      : "Recuerda dónde está cada carta para el próximo intento."
  };
  reloj = setTimeout(() => taparAbiertas(partida), SEGUNDOS_PARA_TAPAR * 1000);
}

function terminar() {
  const claveR = claveRecord(n, tema.id, "parejas");
  const antes = leerMejores()[claveR];
  guardarMenor(claveR, partida.intentos);
  memoria.resultado = {
    grado: n, modo: "parejas", temaId: tema.id, temaNombre: tema.nombre,
    parejas: partida.total, intentos: partida.intentos,
    nuevoRecord: antes != null && partida.intentos < antes,
    repasos: repasos, superadas: superadas,
    pendientes: historial && historial.falladas ? historial.falladas.length : 0
  };
  router.replace({ name: "resultado" });
}

function salir() { volverA(router, { name: "temas", params: { grado: props.grado, modo: "parejas" } }); }

// Lo que lee un lector de pantalla en cada carta
function etiqueta(c) {
  const tipo = c.tipo === "pregunta" ? "Pregunta" : "Respuesta";
  if (c.estado === "tapada") return tipo + " tapada";
  if (c.estado === "hecha") return "Pareja " + c.numero + ". " + tipo + ": " + c.texto;
  return tipo + ": " + c.texto;
}

onMounted(() => guardarUltimo(n, "parejas")); // para "Seguir donde ibas"
onBeforeUnmount(() => clearTimeout(reloj));
</script>

<template>
  <section class="vista juego parejas">
    <div class="hud">
      <button class="ghost" type="button" @click="salir">Salir</button>
      <span class="chip">{{ n }}° · {{ tema.nombre }}</span>
      <div class="stats">
        <span>Parejas <b>{{ partida.hechas }}/{{ partida.total }}</b></span>
        <span>Intentos <b>{{ partida.intentos }}</b></span>
      </div>
    </div>

    <p class="hint">
      Voltea una pregunta <span class="reverso-mini pregunta" aria-hidden="true">?</span> y una respuesta
      <span class="reverso-mini respuesta" aria-hidden="true">=</span>. Si son pareja, se quedan abiertas.
      <template v-if="repasos"> Hay {{ repasos === 1 ? "1 pregunta" : repasos + " preguntas" }} de repaso.</template>
    </p>

    <div class="tablero">
      <button
        v-for="(c, k) in partida.cartas" :key="k" type="button"
        class="carta" :class="[c.tipo, c.estado, { larga: c.texto.length > 60 }]"
        :aria-label="etiqueta(c)" :aria-disabled="c.estado === 'hecha'"
        @click="tocar(k)"
      >
        <span class="giro">
          <span class="cara reverso" aria-hidden="true">{{ c.tipo === "pregunta" ? "?" : "=" }}</span>
          <span class="cara frente" aria-hidden="true">
            <span v-if="c.numero" class="numero">{{ c.numero }}</span>
            <span v-if="c.tipo === 'pregunta' && preguntas[c.pareja].repaso" class="etiqueta-repaso">Repaso</span>
            <span class="texto">{{ c.texto }}</span>
          </span>
        </span>
      </button>
    </div>

    <div v-if="aviso" class="feedback" :class="{ bad: !aviso.ok }" aria-live="polite">
      <strong>{{ aviso.titulo }}</strong>
      <span>{{ aviso.texto }}</span>
    </div>
    <button v-if="fin" ref="botonFin" class="primary" type="button" @click="terminar">Ver resultado</button>
  </section>
</template>
