// ====== Temas que agrega el docente a mano ======
// Cada tema es un grado, un nombre y una lista de preguntas con su respuesta, 3 incorrectas y la explicación.
// Con servidor se guardan en MySQL; sin servidor, en este equipo.
import { reactive } from "vue";
import { estado, llamar } from "./api.js";

const K_LOCAL = "retosaber-temas";
export const MIN_PREGUNTAS = 6;
export const propios = reactive({ lista: [] });

function leerLocal() { try { return JSON.parse(localStorage.getItem(K_LOCAL)) || []; } catch (e) { return []; } }
function guardarLocal(l) { try { localStorage.setItem(K_LOCAL, JSON.stringify(l)); return true; } catch (e) { return false; } }

export async function cargarTemasPropios() {
  if (estado.servidor) {
    try { propios.lista = await llamar("GET", "/temas"); return; } catch (e) { /* se queda lo que había */ }
    return;
  }
  propios.lista = leerLocal();
}

// Revisa una pregunta antes de guardarla. Devuelve un texto con el problema o "" si está bien.
export function revisarPregunta(q) {
  const t = (x) => String(x == null ? "" : x).trim();
  const ops = [q.correct].concat(q.malas || []).map(t);
  if (!t(q.text)) return "Escribe la pregunta.";
  if (ops.length < 4 || ops.some((o) => !o)) return "Falta la respuesta correcta o alguna de las 3 incorrectas.";
  if (new Set(ops.map((o) => o.toLowerCase())).size < 4) return "Las 4 respuestas deben ser distintas.";
  return "";
}

export async function agregarTema(grado, nombre, desc, preguntas) {
  const n = Number(grado);
  if (!(n >= 1 && n <= 11)) return { ok: false, error: "Elige un grado de 1° a 11°." };
  if (!String(nombre || "").trim()) return { ok: false, error: "Escribe el nombre del tema." };
  if (preguntas.length < MIN_PREGUNTAS) return { ok: false, error: "Agrega al menos " + MIN_PREGUNTAS + " preguntas (llevas " + preguntas.length + ")." };
  const limpias = preguntas.map((q) => ({
    text: String(q.text).trim(), correct: String(q.correct).trim(), malas: q.malas.map((x) => String(x).trim()),
    why: String(q.why || "").trim() || "La respuesta correcta es " + String(q.correct).trim() + "."
  }));
  try {
    if (estado.servidor) await llamar("POST", "/temas", { grado: n, nombre: nombre, desc: desc, preguntas: limpias });
    else {
      const l = leerLocal();
      l.push({ id: "p" + Date.now().toString(36), grado: n, nombre: String(nombre).trim(), desc: String(desc || "").trim(), preguntas: limpias });
      if (!guardarLocal(l)) return { ok: false, error: "No hay espacio para guardar en este equipo." };
    }
  } catch (e) { return { ok: false, error: e.message }; }
  await cargarTemasPropios();
  return { ok: true };
}

export async function eliminarTema(id) {
  try {
    if (estado.servidor) await llamar("DELETE", "/temas/" + id);
    else guardarLocal(leerLocal().filter((t) => t.id !== id));
  } catch (e) { return { ok: false, error: e.message }; }
  await cargarTemasPropios();
  return { ok: true };
}

// Formato que entiende el juego (igual que los temas incluidos)
export function temasPropiosDe(grado) {
  return propios.lista.filter((t) => t.grado === Number(grado))
    .map((t) => ({ id: t.id, nombre: t.nombre, desc: t.desc || "Preguntas de tu docente", grado: t.grado, personalizado: true, preguntas: t.preguntas }));
}
