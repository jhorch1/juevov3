<!-- Panel del docente: resumen, estudiantes, resultados y ajustes -->
<script setup>
import { computed, ref } from "vue";
import {
  datos, sesion, agregarEstudiante, agregarVarios, cambiarClave, eliminarEstudiante, borrarResultados,
  CLAVE_INICIAL_ESTUDIANTE
} from "../logica/usuarios.js";
import { buscarModo } from "../logica/cursos.js";

const pestana = ref("resumen");
const PESTANAS = [["resumen", "Resumen"], ["estudiantes", "Estudiantes"], ["resultados", "Resultados"], ["ajustes", "Ajustes"]];

const estudiantes = computed(() => datos.usuarios.filter((u) => u.rol === "estudiante"));
const grupos = computed(() => Array.from(new Set(estudiantes.value.map((u) => u.grupo).filter(Boolean))).sort());
const docente = computed(() => datos.usuarios.find((u) => u.id === sesion.usuario.id));

function fecha(t) { return t ? new Date(t).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" }) : "—"; }
function modoNombre(id) { const m = buscarModo(id); return m ? m.nombre : id; }

// Porcentaje de aciertos (Parejas no cuenta: allí se miden intentos)
function pctDe(lista) {
  const j = lista.filter((r) => r.modo !== "parejas");
  const ac = j.reduce((s, r) => s + r.aciertos, 0), tot = j.reduce((s, r) => s + r.total, 0);
  return tot ? Math.round((ac / tot) * 100) : null;
}
function resumenDe(id) {
  const rs = datos.resultados.filter((r) => r.u === id);
  return { partidas: rs.length, pct: pctDe(rs), superadas: rs.filter((r) => r.superado).length, ultima: rs.length ? Math.max.apply(null, rs.map((r) => r.t)) : null };
}

// ---- Resumen ----
const totales = computed(() => ({
  estudiantes: estudiantes.value.length,
  partidas: datos.resultados.length,
  pct: pctDe(datos.resultados)
}));
const temasDificiles = computed(() => {
  const mapa = {};
  datos.resultados.filter((r) => r.modo !== "parejas").forEach((r) => {
    const k = r.grado + "-" + r.temaId;
    (mapa[k] = mapa[k] || { nombre: r.grado + "° · " + r.tema, ac: 0, tot: 0, n: 0 });
    mapa[k].ac += r.aciertos; mapa[k].tot += r.total; mapa[k].n++;
  });
  return Object.values(mapa).filter((t) => t.tot > 0).map((t) => ({ nombre: t.nombre, partidas: t.n, pct: Math.round((t.ac / t.tot) * 100) }))
    .sort((a, b) => a.pct - b.pct).slice(0, 5);
});
const masActivos = computed(() => estudiantes.value.map((u) => ({ u, r: resumenDe(u.id) }))
  .filter((x) => x.r.partidas).sort((a, b) => b.r.partidas - a.r.partidas).slice(0, 5));

// ---- Estudiantes ----
const filtroGrupoE = ref("");
const listaEstudiantes = computed(() => estudiantes.value
  .filter((u) => !filtroGrupoE.value || u.grupo === filtroGrupoE.value)
  .map((u) => ({ u, r: resumenDe(u.id) })));
const nuevo = ref({ nombre: "", grupo: "", clave: "" });
const varios = ref({ texto: "", grupo: "", clave: "" });
const mensaje = ref("");
const editando = ref("");
const claveNueva = ref("");
const confirmar = ref("");

async function agregar() {
  const r = await agregarEstudiante(nuevo.value.nombre, nuevo.value.grupo, nuevo.value.clave);
  mensaje.value = r.ok ? "Listo: usuario «" + r.usuario + "»." : r.error;
  if (r.ok) nuevo.value = { nombre: "", grupo: nuevo.value.grupo, clave: "" };
}
async function agregarLista() {
  const n = await agregarVarios(varios.value.texto, varios.value.grupo, varios.value.clave);
  mensaje.value = n ? "Se agregaron " + n + " estudiantes." : "No se agregó ninguno. Escribe un nombre por línea.";
  if (n) varios.value.texto = "";
}
async function guardarClave(id) {
  const r = await cambiarClave(id, claveNueva.value);
  mensaje.value = r.ok ? "Clave cambiada." : r.error;
  if (r.ok) { editando.value = ""; claveNueva.value = ""; }
}
function borrar(id) {
  if (confirmar.value !== id) { confirmar.value = id; return; }
  eliminarEstudiante(id);
  confirmar.value = "";
}

// ---- Resultados ----
const filtroGrupoR = ref("");
const filtroEstudiante = ref("");
const filtrados = computed(() => datos.resultados
  .filter((r) => (!filtroGrupoR.value || r.grupo === filtroGrupoR.value) && (!filtroEstudiante.value || r.u === filtroEstudiante.value))
  .slice().reverse());

function descargarCSV() {
  const cab = ["Fecha", "Estudiante", "Grupo", "Grado", "Tema", "Modo", "Aciertos", "Total", "Puntos", "Intentos", "Superó"];
  const filas = filtrados.value.map((r) => [fecha(r.t), r.nombre, r.grupo, r.grado, r.tema, modoNombre(r.modo), r.aciertos, r.total, r.puntos, r.intentos, r.superado ? "Sí" : "No"]);
  const csv = "﻿" + [cab].concat(filas).map((f) => f.map((c) => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "resultados-reto-saber.csv";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function borrarTodo() {
  if (confirmar.value !== "todo") { confirmar.value = "todo"; return; }
  borrarResultados();
  confirmar.value = "";
}

// ---- Ajustes ----
const miClave = ref("");
async function guardarMiClave() {
  const r = await cambiarClave(docente.value.id, miClave.value);
  mensaje.value = r.ok ? "Tu clave de docente cambió." : r.error;
  if (r.ok) miClave.value = "";
}
</script>

<template>
  <section class="vista admin">
    <h2 class="question">Panel del docente</h2>

    <div class="pestanas" role="tablist">
      <button
        v-for="p in PESTANAS" :key="p[0]" type="button" role="tab" class="pestana"
        :class="{ activa: pestana === p[0] }" :aria-selected="pestana === p[0]"
        @click="pestana = p[0]; mensaje = ''; confirmar = ''"
      >{{ p[1] }}</button>
    </div>

    <p v-if="mensaje" class="aviso-admin" role="status">{{ mensaje }}</p>

    <!-- Resumen -->
    <div v-if="pestana === 'resumen'" class="panel">
      <div class="cifras">
        <div class="cifra"><b>{{ totales.estudiantes }}</b><span>estudiantes</span></div>
        <div class="cifra"><b>{{ totales.partidas }}</b><span>partidas jugadas</span></div>
        <div class="cifra"><b>{{ totales.pct == null ? "—" : totales.pct + "%" }}</b><span>aciertos en total</span></div>
      </div>
      <article class="card">
        <h3>Temas donde más se falla</h3>
        <p v-if="!temasDificiles.length" class="muted">Todavía no hay partidas registradas.</p>
        <ol v-else class="lista-simple">
          <li v-for="t in temasDificiles" :key="t.nombre"><span>{{ t.nombre }}</span><b>{{ t.pct }}%</b><small>{{ t.partidas }} partidas</small></li>
        </ol>
      </article>
      <article class="card">
        <h3>Quién más ha jugado</h3>
        <p v-if="!masActivos.length" class="muted">Todavía no hay partidas registradas.</p>
        <ol v-else class="lista-simple">
          <li v-for="x in masActivos" :key="x.u.id"><span>{{ x.u.nombre }}</span><b>{{ x.r.partidas }}</b><small>partidas</small></li>
        </ol>
      </article>
    </div>

    <!-- Estudiantes -->
    <div v-if="pestana === 'estudiantes'" class="panel">
      <article class="card">
        <h3>Agregar un estudiante</h3>
        <form class="fila-form" @submit.prevent="agregar">
          <input v-model="nuevo.nombre" class="inp" type="text" placeholder="Nombre completo" aria-label="Nombre completo">
          <input v-model="nuevo.grupo" class="inp corto" type="text" placeholder="Grupo (ej. 5A)" aria-label="Grupo">
          <input v-model="nuevo.clave" class="inp corto" type="text" :placeholder="'Clave (' + CLAVE_INICIAL_ESTUDIANTE + ')'" aria-label="Clave inicial">
          <button class="primary" type="submit">Agregar</button>
        </form>
        <details class="varios">
          <summary>Agregar varios a la vez</summary>
          <p class="muted pequeno">Un nombre por línea. Si quieres, escribe «Nombre; grupo».</p>
          <textarea v-model="varios.texto" class="inp" rows="5" placeholder="Ana Ruiz&#10;Juan Carlos Pérez; 5A"></textarea>
          <div class="fila-form">
            <input v-model="varios.grupo" class="inp corto" type="text" placeholder="Grupo para todos" aria-label="Grupo para todos">
            <input v-model="varios.clave" class="inp corto" type="text" :placeholder="'Clave (' + CLAVE_INICIAL_ESTUDIANTE + ')'" aria-label="Clave inicial">
            <button class="secondary" type="button" @click="agregarLista">Agregar lista</button>
          </div>
        </details>
      </article>

      <div class="filtros">
        <label>Grupo
          <select v-model="filtroGrupoE" class="inp"><option value="">Todos</option><option v-for="g in grupos" :key="g" :value="g">{{ g }}</option></select>
        </label>
      </div>
      <div class="tabla-caja">
        <table class="tabla">
          <thead><tr><th>Nombre</th><th>Usuario</th><th>Grupo</th><th>Partidas</th><th>Aciertos</th><th>Última vez</th><th></th></tr></thead>
          <tbody>
            <tr v-if="!listaEstudiantes.length"><td colspan="7" class="muted">Aún no hay estudiantes. Agrega el primero arriba.</td></tr>
            <tr v-for="x in listaEstudiantes" :key="x.u.id">
              <td>{{ x.u.nombre }}</td><td><code>{{ x.u.usuario }}</code></td><td>{{ x.u.grupo || "—" }}</td>
              <td>{{ x.r.partidas }}</td><td>{{ x.r.pct == null ? "—" : x.r.pct + "%" }}</td><td>{{ fecha(x.r.ultima) }}</td>
              <td class="acciones">
                <template v-if="editando === x.u.id">
                  <input v-model="claveNueva" class="inp corto" type="text" placeholder="Nueva clave" aria-label="Nueva clave" @keyup.enter="guardarClave(x.u.id)">
                  <button class="ghost" type="button" @click="guardarClave(x.u.id)">Guardar</button>
                  <button class="ghost" type="button" @click="editando = ''">Cancelar</button>
                </template>
                <template v-else>
                  <button class="ghost" type="button" @click="editando = x.u.id; claveNueva = ''">Cambiar clave</button>
                  <button class="ghost peligro" type="button" @click="borrar(x.u.id)">{{ confirmar === x.u.id ? "¿Seguro? Borra todo" : "Eliminar" }}</button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Resultados -->
    <div v-if="pestana === 'resultados'" class="panel">
      <div class="filtros">
        <label>Grupo
          <select v-model="filtroGrupoR" class="inp"><option value="">Todos</option><option v-for="g in grupos" :key="g" :value="g">{{ g }}</option></select>
        </label>
        <label>Estudiante
          <select v-model="filtroEstudiante" class="inp"><option value="">Todos</option><option v-for="u in estudiantes" :key="u.id" :value="u.id">{{ u.nombre }}</option></select>
        </label>
        <button class="secondary" type="button" :disabled="!filtrados.length" @click="descargarCSV">Descargar para Excel</button>
      </div>
      <div class="tabla-caja">
        <table class="tabla">
          <thead><tr><th>Fecha</th><th>Estudiante</th><th>Grupo</th><th>Grado y tema</th><th>Modo</th><th>Resultado</th><th>Superó</th></tr></thead>
          <tbody>
            <tr v-if="!filtrados.length"><td colspan="7" class="muted">No hay resultados todavía.</td></tr>
            <tr v-for="(r, k) in filtrados.slice(0, 200)" :key="k">
              <td>{{ fecha(r.t) }}</td><td>{{ r.nombre }}</td><td>{{ r.grupo || "—" }}</td><td>{{ r.grado }}° · {{ r.tema }}</td>
              <td>{{ modoNombre(r.modo) }}</td>
              <td>{{ r.modo === "parejas" ? r.intentos + " intentos" : r.aciertos + " de " + r.total + " · " + r.puntos + " pts" }}</td>
              <td>{{ r.superado ? "Sí" : "No" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="filtrados.length > 200" class="muted pequeno">Se muestran los 200 más recientes. El archivo de Excel trae todos.</p>
    </div>

    <!-- Ajustes -->
    <div v-if="pestana === 'ajustes'" class="panel">
      <article class="card">
        <h3>Clave del docente</h3>
        <form class="fila-form" @submit.prevent="guardarMiClave">
          <input v-model="miClave" class="inp" type="password" placeholder="Nueva clave (mínimo 4)" aria-label="Nueva clave del docente" autocomplete="new-password">
          <button class="primary" type="submit">Cambiar clave</button>
        </form>
      </article>
      <article class="card">
        <h3>Borrar resultados</h3>
        <p class="muted">Quita todas las partidas registradas, de todos los estudiantes. Los estudiantes no se borran.</p>
        <button class="ghost peligro" type="button" :disabled="!datos.resultados.length" @click="borrarTodo">{{ confirmar === "todo" ? "¿Seguro? Pulsa otra vez" : "Borrar todos los resultados" }}</button>
      </article>
      <p class="muted pequeno">Los datos se guardan en este equipo. Si los estudiantes juegan en otros equipos, cada uno guarda lo suyo.</p>
    </div>
  </section>
</template>
