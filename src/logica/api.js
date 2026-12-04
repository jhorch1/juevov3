// ====== Conexión con el servidor (MySQL) ======
// Si el juego se abre desde el servidor (npm run servidor, la app de escritorio) y MySQL responde,
// los usuarios, resultados y temas se guardan en MySQL. Si no, todo sigue funcionando en este equipo.
import { reactive } from "vue";

const K_TOKEN = "retosaber-token";
export const estado = reactive({ servidor: false, docenteSinCambiar: false });
export const ganchos = { sesionVencida: () => {} };

export function token() { try { return sessionStorage.getItem(K_TOKEN) || ""; } catch (e) { return ""; } }
export function guardarToken(t) { try { t ? sessionStorage.setItem(K_TOKEN, t) : sessionStorage.removeItem(K_TOKEN); } catch (e) { /* nada */ } }

export async function probar() {
  estado.servidor = false;
  try {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 2000);
    const r = await fetch("/api/ping", { signal: c.signal, cache: "no-store" });
    clearTimeout(t);
    const j = await r.json();
    estado.servidor = !!(j && j.ok && j.bd);
    estado.docenteSinCambiar = !!(j && j.docenteSinCambiar);
  } catch (e) { /* sin servidor: modo local */ }
  return estado.servidor;
}

export async function llamar(metodo, ruta, cuerpo) {
  const h = {};
  const t = token();
  if (t) h.Authorization = "Bearer " + t;
  if (cuerpo !== undefined) h["Content-Type"] = "application/json";
  let r;
  try {
    r = await fetch("/api" + ruta, { method: metodo, headers: h, body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined });
  } catch (e) { throw Object.assign(new Error("No hay conexión con el servidor."), { codigo: 0 }); }
  let j = null;
  try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
  if (!r.ok) {
    if (r.status === 401 && t) ganchos.sesionVencida();
    throw Object.assign(new Error((j && j.error) || "Error del servidor."), { codigo: r.status });
  }
  return j;
}
