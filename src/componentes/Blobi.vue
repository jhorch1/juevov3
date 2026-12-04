<!-- Blobi: crece con cada acierto y explota al llegar a la meta -->
<script setup>
import { computed, nextTick, ref } from "vue";

const props = defineProps({
  aciertos: { type: Number, required: true },
  meta: { type: Number, required: true },
  total: { type: Number, required: true },
  explotado: { type: Boolean, default: false }
});

const cuerpo = ref(null);
const escenario = ref(null);
const animo = ref("");        // happy, sad o tense
const escalaFinal = ref(1);

const escala = computed(() => props.explotado ? escalaFinal.value : 0.4 + 0.6 * Math.min(1, props.aciertos / props.meta));

const texto = computed(() => {
  if (props.explotado) {
    return props.aciertos === props.total ? "¡Explotó! Vas perfecto." : "¡Explotó! Responde las que faltan para buscar las 3 estrellas.";
  }
  const faltan = props.meta - props.aciertos;
  if (faltan <= 0) return "¡Está lleno! Ya puede explotar.";
  return "Crece con cada acierto. " + (faltan === 1 ? "Falta 1 acierto" : "Faltan " + faltan + " aciertos") + " para que explote.";
});

// Vuelve a lanzar la animación aunque sea la misma de antes
async function reaccionar(acerto, lleno) {
  if (props.explotado) return;
  animo.value = "";
  await nextTick();
  void cuerpo.value.offsetWidth;
  animo.value = acerto ? (lleno ? "tense" : "happy") : "sad";
}

// Lanza los pedacitos de colores y avisa cuando termina (1,1 s)
function explotar() {
  escalaFinal.value = escala.value;
  animo.value = "";
  const colores = ["#ffd84d", "#ff6b6b", "#4dd2ff", "#7be07b", "#ff9ff3", "#ffffff"];
  const stage = escenario.value;
  for (let i = 0; i < 26; i++) {
    const b = document.createElement("span");
    b.className = "bit";
    b.style.background = colores[i % colores.length];
    stage.appendChild(b);
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 140;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      b.style.transform = "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px)";
      b.style.opacity = "0";
    }));
    setTimeout(() => b.remove(), 1000);
  }
  const t = document.createElement("div");
  t.className = "boom";
  t.textContent = "¡BOOM!";
  stage.appendChild(t);
  return new Promise((listo) => setTimeout(() => { t.remove(); listo(); }, 1100));
}

defineExpose({ reaccionar, explotar });
</script>

<template>
  <div class="pet-wrap">
    <div class="pet-stage" ref="escenario">
      <div ref="cuerpo" class="pet" :class="[animo, { gone: explotado }]" :style="{ '--s': escala.toFixed(3) }" aria-hidden="true">
        <i class="eye l"></i><i class="eye r"></i><i class="mouth"></i>
      </div>
    </div>
    <div class="pet-info" aria-live="polite"><b>Blobi</b> <span>{{ texto }}</span></div>
  </div>
</template>
