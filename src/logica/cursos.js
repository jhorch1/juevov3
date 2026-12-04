// ====== Cursos, grados y modos de juego ======
// Los grados se agrupan en dos cursos. Para mover el límite (por ejemplo, Primaria de 1° a 5°)
// basta con cambiar "hasta" y "desde".
import { GRADOS } from "./temas.js";
import { temasPropiosDe } from "./temasPropios.js";

export const CURSOS = [
  { id: "primaria", nombre: "Primaria", desde: 1, hasta: 6, desc: "Contar, sumar, tablas, fracciones y más" },
  { id: "bachiller", nombre: "Bachiller", desde: 7, hasta: 11, desc: "Enteros, álgebra, funciones y trigonometría" }
];

export const MODOS = [
  { id: "arcade", nombre: "Arcade", desc: "Las respuestas caen: mueve la mochila y atrapa la correcta. Tienes 3 vidas." },
  { id: "tranquilo", nombre: "Tranquilo", desc: "Lee con calma y toca la respuesta. Sin tiempo y sin vidas." },
  { id: "parejas", nombre: "Parejas", desc: "Voltea una pregunta y una respuesta. Si son pareja, se quedan abiertas. Gana con pocos intentos." }
];

export function buscarCurso(id) { return CURSOS.find((c) => c.id === id) || null; }
export function cursoDe(n) { return CURSOS.find((c) => n >= c.desde && n <= c.hasta) || null; }
export function gradosDe(curso) { return GRADOS.filter((g) => g.n >= curso.desde && g.n <= curso.hasta); }
// Los temas del docente se suman a los que trae el juego
export function buscarGrado(n) {
  const g = GRADOS.find((x) => x.n === Number(n));
  return g ? Object.assign({}, g, { temas: g.temas.concat(temasPropiosDe(g.n)) }) : null;
}
export function buscarModo(id) { return MODOS.find((m) => m.id === id) || null; }
export function buscarTema(n, id) {
  const g = buscarGrado(n);
  return g ? g.temas.find((t) => t.id === id) || null : null;
}
export function temasDeCurso(curso) { return gradosDe(curso).reduce((s, g) => s + buscarGrado(g.n).temas.length, 0); }
