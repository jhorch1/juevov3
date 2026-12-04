// ====== Lo que el juego guarda en el equipo (localStorage) ======
// Si el navegador no deja guardar, el juego sigue funcionando: solo no recuerda nada.
const CLAVE_MEJORES = "retosaber-mat-mejores";     // mejor resultado por tema y modo
const CLAVE_ULTIMO = "retosaber-mat-ultimo";       // último grado y modo usados
const CLAVE_HISTORIAL = "retosaber-mat-historial"; // preguntas vistas y falladas por tema
const CLAVE_APARIENCIA = "retosaber-mat-apariencia"; // "claro", "oscuro" o nada (sigue al equipo)

// Cada usuario tiene sus propios récords e historial: la clave lleva ":" + id del usuario.
let sufijo = "";
export function usarUsuario(id) { sufijo = id ? ":" + id : ""; }
export function borrarDatosDe(id) {
  [CLAVE_MEJORES, CLAVE_ULTIMO, CLAVE_HISTORIAL].forEach((c) => { try { localStorage.removeItem(c + ":" + id); } catch (e) { /* nada */ } });
}

function leer(clave, porDefecto) {
  try {
    const v = JSON.parse(localStorage.getItem(clave));
    return v == null ? porDefecto : v;
  } catch (e) { return porDefecto; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* sin espacio o sin permiso */ }
}

// ---- Récords ----
// Arcade y Tranquilo guardan los aciertos (más es mejor); Parejas guarda los intentos (menos es mejor).
const SUFIJO_MODO = { arcade: "-a", tranquilo: "", parejas: "-p" };
export function claveRecord(grado, temaId, modo) { return "g" + grado + "-" + temaId + (SUFIJO_MODO[modo] || ""); }
export function leerMejores() { return leer(CLAVE_MEJORES + sufijo, {}); }
export function guardarMejor(clave, aciertos) {
  const b = leerMejores();
  if (!(b[clave] >= aciertos)) { b[clave] = aciertos; guardar(CLAVE_MEJORES + sufijo, b); return true; }
  return false;
}
export function guardarMenor(clave, intentos) {
  const b = leerMejores();
  if (!(b[clave] <= intentos)) { b[clave] = intentos; guardar(CLAVE_MEJORES + sufijo, b); return true; }
  return false;
}

// ---- Modo claro u oscuro elegido con el botón ----
export function leerApariencia() {
  const v = leer(CLAVE_APARIENCIA, null);
  return v === "claro" || v === "oscuro" ? v : null;
}
export function guardarApariencia(v) { guardar(CLAVE_APARIENCIA, v); }

// ---- Último grado y modo, para "Seguir donde ibas" ----
export function leerUltimo() { return leer(CLAVE_ULTIMO + sufijo, null); }
export function guardarUltimo(grado, modo) { guardar(CLAVE_ULTIMO + sufijo, { grado: grado, modo: modo }); }

// ---- Historial de preguntas por tema (no depende del modo) ----
export function claveTema(grado, temaId) { return "g" + grado + "-" + temaId; }
export function leerHistorial(clave) { return leer(CLAVE_HISTORIAL + sufijo, {})[clave] || null; }
export function guardarHistorial(clave, historial) {
  const todo = leer(CLAVE_HISTORIAL + sufijo, {});
  todo[clave] = historial;
  guardar(CLAVE_HISTORIAL + sufijo, todo);
}
export function pendientesDeRepaso(clave) {
  const h = leerHistorial(clave);
  return h && h.falladas ? h.falladas.length : 0;
}
