// ====== Modo claro (cuaderno) u oscuro (pizarra) ======
// Mientras nadie toque el botón, el juego sigue al equipo (Windows, Android o el navegador).
// Cuando se toca, la elección se guarda y se usa siempre, hasta volver a tocarlo.
// Los colores de cada modo están en estilos/base.css (:root[data-theme="light"|"dark"]).
import { computed, ref } from "vue";
import { leerApariencia, guardarApariencia } from "./logica/almacen.js";

const consulta = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const equipoOscuro = ref(consulta ? consulta.matches : false);
if (consulta) consulta.addEventListener("change", (e) => { equipoOscuro.value = e.matches; });

const elegida = ref(leerApariencia()); // "claro", "oscuro" o null

export const oscuro = computed(() => (elegida.value ? elegida.value === "oscuro" : equipoOscuro.value));

function aplicar() {
  const raiz = document.documentElement;
  if (elegida.value) raiz.dataset.theme = elegida.value === "oscuro" ? "dark" : "light";
  else delete raiz.dataset.theme;
  // En el .exe también cambia el color de la barra de título de la ventana
  if (window.escritorio) window.escritorio.cambiarApariencia(elegida.value ? (elegida.value === "oscuro" ? "dark" : "light") : "system");
}

export function alternarApariencia() {
  elegida.value = oscuro.value ? "claro" : "oscuro";
  guardarApariencia(elegida.value);
  aplicar();
}

// Se llama una vez al arrancar, antes de mostrar la primera vista
export function prepararApariencia() { aplicar(); }
