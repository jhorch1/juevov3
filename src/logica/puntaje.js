// ====== Reglas de puntaje ======
import { claveRecord } from "./almacen.js";
import { estrellasParejas } from "./parejas.js";

export const PREGUNTAS_POR_RONDA = 6;
export const VIDAS = 3;

// Segundos que tarda una respuesta en caer en el modo arcade, para 1° a 11°.
// Los primeros grados apenas están aprendiendo a leer; los últimos hacen cuentas más largas.
export const SEGUNDOS_CAIDA = [10, 9, 8.5, 8.5, 8.5, 9, 9.5, 10, 11, 11, 12];

// Cada pregunta cae un 5 % más rápido que la anterior
export function segundosDeCaida(grado, indicePregunta) {
  return SEGUNDOS_CAIDA[grado - 1] / (1 + indicePregunta * 0.05);
}

// Aciertos que necesita Blobi para explotar
export function metaDelGrado(g) { return g <= 5 ? 4 : 5; }

// 3 estrellas: todo bien. 2: llegó a la meta. 1: al menos un tercio bien.
export function estrellas(n, meta, total) {
  return n === total ? 3 : n >= meta ? 2 : n >= Math.ceil(total / 3) ? 1 : 0;
}

// 10 puntos por acierto y 5 más si lleva 3 o más seguidos
export function puntosPorAcierto(racha) { return 10 + (racha >= 3 ? 5 : 0); }

// Estrellas del mejor resultado guardado de un tema en un modo (0 si aún no lo juega)
export function estrellasGuardadas(mejores, grado, temaId, modo) {
  const v = mejores[claveRecord(grado, temaId, modo)];
  if (v == null) return 0;
  return modo === "parejas" ? estrellasParejas(v) : estrellas(v, metaDelGrado(grado), PREGUNTAS_POR_RONDA);
}
