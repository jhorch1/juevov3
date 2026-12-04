// ====== Vistas del juego ======
// Se usa el modo "hash" (#/...) para que funcione igual en el navegador, en el .exe y en Android.
//   #/                              Cursos (Primaria o Bachiller)
//   #/curso/primaria                Grados del curso
//   #/grado/4                       Modo de juego
//   #/grado/4/arcade                Temas del grado
//   #/grado/4/arcade/fracciones     Juego (Arcade o Tranquilo: preguntas; Parejas: cartas)
//   #/resultado                     Resultado de la ronda
import { createRouter, createWebHashHistory } from "vue-router";
import { buscarCurso, buscarGrado, buscarModo, buscarTema } from "./logica/cursos.js";
import { memoria } from "./estado.js";
import VistaCursos from "./vistas/VistaCursos.vue";
import VistaGrados from "./vistas/VistaGrados.vue";
import VistaModo from "./vistas/VistaModo.vue";
import VistaTemas from "./vistas/VistaTemas.vue";
import VistaPartida from "./vistas/VistaPartida.vue";
import VistaResultado from "./vistas/VistaResultado.vue";
import VistaLogin from "./vistas/VistaLogin.vue";
import VistaAdmin from "./vistas/VistaAdmin.vue";
import { sesion } from "./logica/usuarios.js";

const routes = [
  { path: "/entrar", name: "login", component: VistaLogin, meta: { titulo: "Entrar" } },
  { path: "/docente", name: "admin", component: VistaAdmin, meta: { titulo: "Panel del docente" } },
  { path: "/", name: "cursos", component: VistaCursos, meta: { titulo: "Elige tu curso" } },
  { path: "/curso/:curso", name: "grados", component: VistaGrados, props: true, meta: { titulo: "Elige tu grado" } },
  { path: "/grado/:grado", name: "modo", component: VistaModo, props: true, meta: { titulo: "Elige cómo jugar" } },
  { path: "/grado/:grado/:modo", name: "temas", component: VistaTemas, props: true, meta: { titulo: "Elige un tema" } },
  { path: "/grado/:grado/:modo/:tema", name: "juego", component: VistaPartida, props: true, meta: { titulo: "Jugando" } },
  { path: "/resultado", name: "resultado", component: VistaResultado, meta: { titulo: "Resultado" } },
  { path: "/:resto(.*)*", redirect: "/" }
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
});

// Si la dirección trae un curso, grado, modo o tema que no existe, se vuelve a la vista anterior válida
router.beforeEach((to) => {
  // Hay que entrar (docente, estudiante o invitado) antes de jugar; el panel es solo del docente
  if (!sesion.usuario && to.name !== "login") return { name: "login" };
  if (sesion.usuario && to.name === "login") return { name: "cursos" };
  if (to.name === "admin" && (!sesion.usuario || sesion.usuario.rol !== "admin")) return { name: "cursos" };
  const p = to.params;
  if (p.curso !== undefined && !buscarCurso(p.curso)) return { name: "cursos" };
  if (p.grado !== undefined && !buscarGrado(p.grado)) return { name: "cursos" };
  if (p.modo !== undefined && !buscarModo(p.modo)) return { name: "modo", params: { grado: p.grado } };
  if (p.tema !== undefined && !buscarTema(p.grado, p.tema)) return { name: "temas", params: { grado: p.grado, modo: p.modo } };
  if (to.name === "resultado" && !memoria.resultado) return { name: "cursos" };
});

router.afterEach((to) => {
  document.title = (to.meta.titulo ? to.meta.titulo + " · " : "") + "Reto Saber · Matemáticas";
});
