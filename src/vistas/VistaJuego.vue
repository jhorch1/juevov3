<!-- Vista 5: la ronda de 6 preguntas (modo Arcade o Tranquilo) -->
<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { armar } from "../logica/temas.js";
import { buscarTema } from "../logica/cursos.js";
import { PREGUNTAS_POR_RONDA, VIDAS, metaDelGrado, puntosPorAcierto, segundosDeCaida } from "../logica/puntaje.js";
import { armarRonda, registrarRespuesta } from "../logica/ronda.js";
import { claveTema, claveRecord, leerHistorial, guardarHistorial, leerMejores, guardarMejor, guardarUltimo } from "../logica/almacen.js";
import { memoria } from "../estado.js";
import { volverA } from "../navegacion.js";
import Blobi from "../componentes/Blobi.vue";
import CampoArcade from "../componentes/CampoArcade.vue";

const props = defineProps({
  grado: { type: String, required: true },
  modo: { type: String, required: true },
  tema: { type: String, required: true }
});
const router = useRouter();
const n = Number(props.grado);
const tema = buscarTema(n, props.tema);
const arcade = props.modo === "arcade";
const LETRAS = ["A", "B", "C", "D"];

// Historial del tema: evita repetir preguntas y trae de vuelta las falladas
const clave = claveTema(n, tema.id);
let historial = leerHistorial(clave);
const preguntas = armarRonda(tema, historial, armar, { total: PREGUNTAS_POR_RONDA });

const p = reactive({
  preguntas: preguntas,
  i: 0, puntos: 0, racha: 0, aciertos: 0, vidas: VIDAS, meta: metaDelGrado(n),
  explotado: false, explotando: false,
  respondida: false, elegida: -1, aviso: null,
  repasos: preguntas.filter((q) => q.repaso).length, superadas: 0
});

const q = computed(() => p.preguntas[p.i]);
const blobi = ref(null);
const tarjeta = ref(null);
const botonSiguiente = ref(null);

// Cómo se pinta cada opción después de responder
const marcas = computed(() => q.value.options.map((op, k) => {
  if (!p.respondida) return "";
  if (op === q.value.correct) return "correct";
  return k === p.elegida ? "wrong" : "dim";
}));

function responder(k) {
  if (p.respondida) return;
  const preg = q.value;
  const ok = preg.options[k] === preg.correct;
  p.respondida = true;
  p.elegida = k;
  historial = registrarRespuesta(historial, preg, ok);
  guardarHistorial(clave, historial);
  if (ok) {
    p.aciertos++; p.racha++;
    const pts = puntosPorAcierto(p.racha);
    p.puntos += pts;
    if (preg.repaso === "fallada") p.superadas++;
    p.aviso = { ok: true, titulo: "¡Correcto! +" + pts + " puntos" + (p.racha >= 3 ? " (racha)" : "") };
  } else {
    p.racha = 0;
    if (arcade) p.vidas--;
    p.aviso = { ok: false, titulo: "Casi. La respuesta era «" + preg.correct + "»" };
  }
  blobi.value.reaccionar(ok, p.aciertos >= p.meta);
  nextTick(() => { if (botonSiguiente.value) botonSiguiente.value.focus(); });
}

const sinVidas = computed(() => arcade && p.vidas <= 0);
const esUltima = computed(() => p.i === p.preguntas.length - 1 || sinVidas.value);
const puedeExplotar = computed(() => p.aciertos >= p.meta && !p.explotado);
const textoSiguiente = computed(() => puedeExplotar.value ? "¡Hacer explotar a Blobi!" : esUltima.value ? "Ver resultado" : "Siguiente");

async function siguiente() {
  if (p.explotando) return;
  if (puedeExplotar.value) {
    const fin = blobi.value.explotar();
    p.explotado = true;
    p.explotando = true;
    await fin;
    p.explotando = false;
  }
  // Después de la explosión la ronda sigue: así se pueden ganar las 3 estrellas
  avanzar();
}

function avanzar() {
  if (!esUltima.value) {
    p.i++;
    p.respondida = false; p.elegida = -1; p.aviso = null;
    const t = tarjeta.value;
    t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
    return;
  }
  terminar();
}

function terminar() {
  const total = p.preguntas.length;
  const clave = claveRecord(n, tema.id, props.modo);
  const antes = leerMejores()[clave];
  guardarMejor(clave, p.aciertos);
  memoria.resultado = {
    grado: n, modo: props.modo, temaId: tema.id, temaNombre: tema.nombre,
    aciertos: p.aciertos, total: total, puntos: p.puntos, meta: p.meta, explotado: p.explotado,
    sinVidas: sinVidas.value && p.i < total - 1,
    nuevoRecord: antes != null && p.aciertos > antes,
    repasos: p.repasos, superadas: p.superadas,
    pendientes: historial && historial.falladas ? historial.falladas.length : 0
  };
  router.replace({ name: "resultado" });
}

function salir() { volverA(router, { name: "temas", params: { grado: props.grado, modo: props.modo } }); }

// Modo Tranquilo: A-D o 1-4 responde (las demás teclas no hacen nada)
function tecla(e) {
  if (arcade || p.respondida) return;
  const k = e.key.toLowerCase();
  let i = -1;
  if (k.length === 1 && k >= "1" && k <= "4") i = Number(k) - 1;
  else if (k.length === 1 && k >= "a" && k <= "d") i = k.charCodeAt(0) - 97;
  if (i >= 0 && i < q.value.options.length) { e.preventDefault(); responder(i); }
}
onMounted(() => {
  window.addEventListener("keydown", tecla);
  guardarUltimo(n, props.modo); // para "Seguir donde ibas"
});
onBeforeUnmount(() => window.removeEventListener("keydown", tecla));
</script>

<template>
  <section class="vista juego">
    <div class="hud">
      <button class="ghost" type="button" @click="salir">Salir</button>
      <span class="chip">{{ n }}° · {{ tema.nombre }}</span>
      <div class="stats">
        <span>Puntos <b>{{ p.puntos }}</b></span>
        <span>Racha <b>{{ p.racha }}</b></span>
        <span v-if="arcade">Vidas
          <b class="lives" role="img" :aria-label="'Vidas: ' + p.vidas"><span v-for="v in VIDAS" :key="v" :class="{ gone: v > p.vidas }">♥</span></b>
        </span>
      </div>
    </div>

    <div class="progress-wrap">
      <div class="progress-text">Pregunta {{ p.i + 1 }} de {{ p.preguntas.length }}</div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(p.i / p.preguntas.length * 100)">
        <div :style="{ width: (p.i / p.preguntas.length * 100) + '%' }"></div>
      </div>
    </div>

    <Blobi ref="blobi" :aciertos="p.aciertos" :meta="p.meta" :total="p.preguntas.length" :explotado="p.explotado" />

    <article ref="tarjeta" class="card">
      <span v-if="q.repaso" class="etiqueta-repaso">{{ q.repaso === "fallada" ? "Repaso · la fallaste antes" : "Repaso" }}</span>
      <h2 class="question">{{ q.text }}</h2>

      <div v-if="!arcade" class="options">
        <button
          v-for="(op, k) in q.options" :key="p.i + '-' + k" type="button"
          class="opt" :class="marcas[k]" :disabled="p.respondida" @click="responder(k)"
        >
          <span class="letter">{{ LETRAS[k] }}</span>
          <span class="txt">{{ op }}</span>
          <span class="mark">{{ marcas[k] === "correct" ? "✓" : marcas[k] === "wrong" ? "✗" : "" }}</span>
        </button>
      </div>
      <template v-else>
        <CampoArcade :opciones="q.options" :marcas="marcas" :segundos="segundosDeCaida(n, p.i)" :ronda="p.i" @atrapar="responder" />
        <p class="hint">Mueve la mochila (arrastrando o con ← →) bajo la respuesta correcta y pulsa «¡Atrapar ya!» (o Espacio) sin esperar a que caiga. Con A–D o 1–4 la atrapas al instante.</p>
      </template>

      <div v-if="p.aviso" class="feedback" :class="{ bad: !p.aviso.ok }" aria-live="polite">
        <strong>{{ p.aviso.titulo }}</strong>
        <span>{{ q.why }}</span>
      </div>
      <button v-if="p.respondida && !p.explotando" ref="botonSiguiente" class="primary" type="button" @click="siguiente">{{ textoSiguiente }}</button>
    </article>
  </section>
</template>
