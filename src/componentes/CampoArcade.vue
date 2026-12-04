<!-- Modo arcade: las 4 respuestas caen y la mochila se mueve debajo de una columna.
     Al llegar abajo, cuenta la columna donde quedó la mochila. -->
<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  opciones: { type: Array, required: true },
  marcas: { type: Array, default: () => [] },      // clase de cada opción después de responder
  segundos: { type: Number, required: true },      // lo que tarda en caer
  ronda: { type: Number, required: true }          // cambia con cada pregunta
});
const emit = defineEmits(["atrapar"]);

const campo = ref(null);
const mochila = ref(null);
const burbujas = [];   // burbujas[k] es la respuesta de la columna k (A, B, C, D)
function guardarBurbuja(k, el) { if (el) burbujas[k] = el; }

const arc = { raf: 0, last: 0, items: [], bx: 0, tx: 0, W: 0, top: 0, speed: 60, keys: {}, running: false };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function ponerMochila() {
  const bw = arc.W / 4 - 8;
  mochila.value.style.width = bw + "px";
  mochila.value.style.transform = "translateX(" + (arc.bx - bw / 2) + "px)";
}

function iniciar() {
  const el = campo.value;
  arc.W = el.clientWidth;
  arc.top = el.clientHeight - 46;
  if (!arc.bx) arc.bx = arc.tx = arc.W / 2;
  arc.items = burbujas.slice(0, props.opciones.length).map((b) => {
    const h = b.offsetHeight;
    b.style.transform = "translateY(" + (-h - 6) + "px)";
    return { el: b, h: h, y: -h - 6 };
  });
  arc.speed = (arc.top + 80) / props.segundos;
  arc.last = 0;
  arc.running = true;
  ponerMochila();
  cancelAnimationFrame(arc.raf);
  arc.raf = requestAnimationFrame(paso);
}

function paso(ts) {
  if (!arc.running) return;
  if (!arc.last) arc.last = ts;
  const dt = Math.min(0.05, (ts - arc.last) / 1000);
  arc.last = ts;
  arc.W = campo.value.clientWidth;
  const carril = arc.W / 4;
  if (arc.keys.left) arc.tx -= 520 * dt;
  if (arc.keys.right) arc.tx += 520 * dt;
  arc.tx = clamp(arc.tx, carril / 2, arc.W - carril / 2);
  arc.bx += (arc.tx - arc.bx) * Math.min(1, dt * 14);
  ponerMochila();
  let llego = false;
  arc.items.forEach((b) => {
    b.y += arc.speed * dt;
    b.el.style.transform = "translateY(" + b.y + "px)";
    if (b.y + b.h >= arc.top) llego = true;
  });
  if (llego) { aterrizar(); return; }
  arc.raf = requestAnimationFrame(paso);
}

function aterrizar() {
  arc.running = false;
  const idx = clamp(Math.floor(arc.bx / (arc.W / 4)), 0, 3);
  arc.items.forEach((b) => { b.el.style.transform = "translateY(" + (arc.top - b.h) + "px)"; });
  emit("atrapar", idx);
}

// Atrapar sin esperar: cuenta la columna donde está la mochila ahora mismo
function atraparYa(carril) {
  if (!arc.running) return;
  arc.running = false;
  cancelAnimationFrame(arc.raf);
  const idx = carril != null ? carril : clamp(Math.floor(arc.tx / (arc.W / 4)), 0, 3);
  arc.tx = arc.bx = (idx + 0.5) * arc.W / 4;
  ponerMochila();
  emit("atrapar", idx);
}

function apuntar(e) { arc.tx = e.clientX - campo.value.getBoundingClientRect().left; }

// Flechas mueven la mochila; Espacio, Enter o ↓ atrapan ya; A-D o 1-4 atrapan esa columna al instante
function teclaAbajo(e) {
  if (!arc.running) return;
  const k = e.key.toLowerCase();
  let n = -1;
  if (k >= "1" && k <= "4" && k.length === 1) n = Number(k) - 1;
  else if (k.length === 1 && k >= "a" && k <= "d") n = k.charCodeAt(0) - 97;
  if (k === "arrowleft") { arc.keys.left = true; e.preventDefault(); }
  else if (k === "arrowright") { arc.keys.right = true; e.preventDefault(); }
  else if (k === " " || k === "enter" || k === "arrowdown") { e.preventDefault(); atraparYa(); }
  else if (n >= 0) atraparYa(n);
}
function teclaArriba(e) {
  const k = e.key.toLowerCase();
  if (k === "arrowleft") arc.keys.left = false;
  if (k === "arrowright") arc.keys.right = false;
}

onMounted(() => {
  window.addEventListener("keydown", teclaAbajo);
  window.addEventListener("keyup", teclaArriba);
  iniciar();
});
// Cada pregunta nueva vuelve a soltar las respuestas desde arriba
watch(() => props.ronda, iniciar, { flush: "post" });
onBeforeUnmount(() => {
  arc.running = false;
  cancelAnimationFrame(arc.raf);
  window.removeEventListener("keydown", teclaAbajo);
  window.removeEventListener("keyup", teclaArriba);
});
</script>

<template>
  <div class="arcade-wrap">
    <div ref="campo" class="field" @pointermove="apuntar" @pointerdown="apuntar">
      <div
        v-for="(op, k) in opciones" :key="ronda + '-' + k" :ref="(el) => guardarBurbuja(k, el)"
        class="bubble" :class="marcas[k]" :style="{ left: 'calc(' + k * 25 + '% + 5px)' }"
      >{{ op }}</div>
      <div ref="mochila" class="basket"></div>
    </div>
    <button class="primary atrapar" type="button" :disabled="marcas.some(Boolean)" @click="atraparYa()">¡Atrapar ya!</button>
  </div>
</template>
