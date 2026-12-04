// ====== Usuarios, sesión y resultados (todo se guarda en este equipo) ======
// Roles: "admin" (docente), "estudiante" e "invitado" (juega sin cuenta y no deja registro).
// Con servidor y MySQL (npm run servidor o la app de escritorio) todo se guarda en MySQL; si no, en este equipo.
// Importante: en modo local esto no es seguridad de servidor. Sirve para llevar el control en un salón o un
// portátil; quien tenga acceso al equipo y sepa de programación podría ver los datos guardados.
import { reactive, watch } from "vue";
import { memoria } from "../estado.js";
import { usarUsuario, borrarDatosDe } from "./almacen.js";
import { estrellasParejas } from "./parejas.js";
import { estado, probar, llamar, token, guardarToken, ganchos } from "./api.js";
import { cargarTemasPropios } from "./temasPropios.js";

const K_USUARIOS = "retosaber-usuarios";
const K_RESULTADOS = "retosaber-resultados";
const K_SESION = "retosaber-sesion"; // en sessionStorage: al cerrar la app hay que entrar otra vez
const MAX_RESULTADOS = 5000;
export const CLAVE_INICIAL_DOCENTE = "1234";
export const CLAVE_INICIAL_ESTUDIANTE = "1234";

function leerLS(clave, porDefecto) {
  try { const v = JSON.parse(localStorage.getItem(clave)); return v == null ? porDefecto : v; } catch (e) { return porDefecto; }
}
function guardarLS(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); return true; } catch (e) { return false; }
}

export const datos = reactive({ usuarios: [], resultados: [] });
export const sesion = reactive({ usuario: null });

// ---- Claves: nunca se guardan tal cual, solo una huella con sal ----
async function huella(clave, sal) {
  const txt = sal + ":" + clave;
  try {
    if (globalThis.crypto && crypto.subtle) {
      const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
      return "s:" + Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
    }
  } catch (e) { /* se usa la huella simple */ }
  let h = 5381;
  for (const ch of txt) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
  return "d:" + (h >>> 0).toString(16);
}
function salAzar() { return Math.random().toString(36).slice(2, 10); }

async function nuevoUsuario(campos, clave) {
  const sal = salAzar();
  return Object.assign({ sal: sal, huella: await huella(clave, sal), creado: Date.now() }, campos);
}

// ---- Arranque ----
export function docenteSinCambiar() {
  return estado.servidor ? estado.docenteSinCambiar : datos.usuarios.some((u) => u.rol === "admin" && u.claveInicial);
}

// Con servidor: trae la lista de usuarios y los resultados (solo el docente puede)
export async function recargarAdmin() {
  if (!estado.servidor || !sesion.usuario || sesion.usuario.rol !== "admin") return;
  datos.usuarios = await llamar("GET", "/usuarios");
  datos.resultados = await llamar("GET", "/resultados");
}

export async function iniciarUsuarios() {
  await probar();
  ganchos.sesionVencida = () => { salirLocalmente(); };
  if (estado.servidor) {
    datos.usuarios = []; datos.resultados = [];
    try {
      if (sessionStorage.getItem(K_SESION) === "invitado") entrarInvitado();
      else if (token()) { const r = await llamar("GET", "/yo"); abrirSesion(r.usuario); await recargarAdmin(); }
    } catch (e) { guardarToken(""); }
    await cargarTemasPropios();
    watch(() => memoria.resultado, (r) => { if (r) registrarResultado(r); });
    return;
  }
  datos.usuarios = leerLS(K_USUARIOS, []);
  datos.resultados = leerLS(K_RESULTADOS, []);
  await cargarTemasPropios();
  if (!datos.usuarios.some((u) => u.rol === "admin")) {
    datos.usuarios.unshift(await nuevoUsuario(
      { id: "admin", nombre: "Docente", usuario: "docente", rol: "admin", grupo: "", claveInicial: true },
      CLAVE_INICIAL_DOCENTE
    ));
    guardarUsuarios();
  }
  // Recuerda la sesión mientras la app siga abierta
  try {
    const id = sessionStorage.getItem(K_SESION);
    if (id === "invitado") entrarInvitado();
    else { const u = datos.usuarios.find((x) => x.id === id); if (u) abrirSesion(u); }
  } catch (e) { /* sin sessionStorage: se pide entrar */ }
  // Cada ronda terminada se anota a nombre del estudiante que la jugó
  watch(() => memoria.resultado, (r) => { if (r) registrarResultado(r); });
}

function guardarUsuarios() { guardarLS(K_USUARIOS, datos.usuarios); }
function guardarResultados() { guardarLS(K_RESULTADOS, datos.resultados); }

// ---- Sesión ----
function abrirSesion(u) {
  sesion.usuario = { id: u.id, nombre: u.nombre, usuario: u.usuario, rol: u.rol, grupo: u.grupo || "" };
  usarUsuario(u.id);
  try { sessionStorage.setItem(K_SESION, u.id); } catch (e) { /* nada */ }
}

export async function entrar(usuario, clave) {
  if (estado.servidor) {
    try {
      const r = await llamar("POST", "/entrar", { usuario: usuario, clave: clave });
      guardarToken(r.token);
      abrirSesion(r.usuario);
      await recargarAdmin();
      return { ok: true, usuario: sesion.usuario };
    } catch (e) { return { ok: false, error: e.message }; }
  }
  const nombre = String(usuario || "").trim().toLowerCase();
  const u = datos.usuarios.find((x) => x.usuario === nombre);
  if (!u) return { ok: false, error: "No existe ese usuario." };
  if ((await huella(String(clave || ""), u.sal)) !== u.huella) return { ok: false, error: "La clave no es correcta." };
  abrirSesion(u);
  return { ok: true, usuario: sesion.usuario };
}

export function entrarInvitado() {
  sesion.usuario = { id: "invitado", nombre: "Invitado", usuario: "", rol: "invitado", grupo: "" };
  usarUsuario("invitado");
  try { sessionStorage.setItem(K_SESION, "invitado"); } catch (e) { /* nada */ }
}

function salirLocalmente() {
  sesion.usuario = null;
  datos.usuarios = estado.servidor ? [] : datos.usuarios;
  usarUsuario("");
  memoria.resultado = null;
  guardarToken("");
  try { sessionStorage.removeItem(K_SESION); } catch (e) { /* nada */ }
}

export function salir() {
  if (estado.servidor && token()) llamar("POST", "/salir").catch(() => {});
  salirLocalmente();
}

// ---- Gestión (solo el docente) ----
function sinTildes(t) { return String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").trim(); }

// "Juan Carlos Pérez Gómez" -> juanp ; "Ana Ruiz" -> anar
function sugerirUsuario(nombre) {
  const p = sinTildes(nombre).split(/\s+/).filter(Boolean);
  if (!p.length) return "estudiante";
  const apellido = p.length >= 3 ? p[p.length - 2] : p[1];
  return p[0] + (apellido ? apellido[0] : "");
}
function usuarioLibre(base) {
  let u = base, k = 2;
  while (datos.usuarios.some((x) => x.usuario === u)) u = base + k++;
  return u;
}

export async function agregarEstudiante(nombre, grupo, clave, usuario) {
  const n = String(nombre || "").trim();
  if (!n) return { ok: false, error: "Escribe el nombre." };
  const c = String(clave || "").trim() || CLAVE_INICIAL_ESTUDIANTE;
  let login = sinTildes(usuario || "").replace(/\s+/g, "");
  if (usuario && datos.usuarios.some((x) => x.usuario === login)) return { ok: false, error: "Ese usuario ya existe." };
  if (!login) login = usuarioLibre(sugerirUsuario(n));
  if (estado.servidor) {
    try {
      await llamar("POST", "/usuarios", { nombre: n, usuario: login, grupo: String(grupo || "").trim(), clave: c });
      await recargarAdmin();
      return { ok: true, usuario: login };
    } catch (e) { return { ok: false, error: e.message }; }
  }
  const u = await nuevoUsuario({ id: "u" + Date.now().toString(36) + salAzar().slice(0, 3), nombre: n, usuario: login, rol: "estudiante", grupo: String(grupo || "").trim() }, c);
  datos.usuarios.push(u);
  guardarUsuarios();
  return { ok: true, usuario: login };
}

// Una línea por estudiante. Opcional: "Nombre; grupo"
export async function agregarVarios(texto, grupoPorDefecto, clave) {
  const lineas = String(texto || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let creados = 0;
  for (const l of lineas) {
    const partes = l.split(/[;,\t]/).map((x) => x.trim());
    const r = await agregarEstudiante(partes[0], partes[1] || grupoPorDefecto, clave);
    if (r.ok) creados++;
  }
  return creados;
}

export async function cambiarClave(id, clave) {
  const u = datos.usuarios.find((x) => x.id === id);
  const c = String(clave || "");
  if (c.length < 4) return { ok: false, error: "Usa al menos 4 caracteres." };
  if (estado.servidor) {
    try { await llamar("PUT", "/usuarios/" + id + "/clave", { clave: c }); estado.docenteSinCambiar = false; await recargarAdmin(); return { ok: true }; }
    catch (e) { return { ok: false, error: e.message }; }
  }
  if (!u) return { ok: false, error: "No se encontró el usuario." };
  u.sal = salAzar();
  u.huella = await huella(c, u.sal);
  delete u.claveInicial;
  guardarUsuarios();
  return { ok: true };
}

export async function eliminarEstudiante(id) {
  if (estado.servidor) { try { await llamar("DELETE", "/usuarios/" + id); await recargarAdmin(); } catch (e) { /* se queda igual */ } return; }
  const i = datos.usuarios.findIndex((x) => x.id === id && x.rol === "estudiante");
  if (i < 0) return;
  datos.usuarios.splice(i, 1);
  datos.resultados = datos.resultados.filter((r) => r.u !== id);
  borrarDatosDe(id);
  guardarUsuarios();
  guardarResultados();
}

export async function borrarResultados() {
  if (estado.servidor) { try { await llamar("DELETE", "/resultados"); await recargarAdmin(); } catch (e) { /* se queda igual */ } return; }
  datos.resultados = [];
  guardarResultados();
}

// ---- Resultados ----
function registrarResultado(r) {
  const u = sesion.usuario;
  if (!u || u.rol !== "estudiante") return; // el docente y los invitados no dejan registro
  const parejas = r.modo === "parejas";
  const superado = parejas ? estrellasParejas(r.intentos, r.parejas) >= 2 : !!(r.explotado || r.aciertos >= r.meta);
  if (estado.servidor) {
    llamar("POST", "/resultados", {
      grado: r.grado, temaId: r.temaId, tema: r.temaNombre, modo: r.modo,
      aciertos: parejas ? null : r.aciertos, total: parejas ? null : r.total, puntos: parejas ? null : r.puntos,
      intentos: parejas ? r.intentos : null, superado: superado
    }).catch(() => { /* si el servidor no responde, esta partida no queda registrada */ });
    return;
  }
  datos.resultados.push({
    u: u.id, nombre: u.nombre, grupo: u.grupo, t: Date.now(),
    grado: r.grado, temaId: r.temaId, tema: r.temaNombre, modo: r.modo,
    aciertos: parejas ? null : r.aciertos, total: parejas ? null : r.total, puntos: parejas ? null : r.puntos,
    intentos: parejas ? r.intentos : null,
    superado: parejas ? estrellasParejas(r.intentos, r.parejas) >= 2 : !!(r.explotado || r.aciertos >= r.meta)
  });
  if (datos.resultados.length > MAX_RESULTADOS) datos.resultados.splice(0, datos.resultados.length - MAX_RESULTADOS);
  guardarResultados();
}
