// Punto de entrada: arma la app Vue con sus vistas
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";
import { prepararAndroid } from "./android.js";
import { prepararApariencia } from "./apariencia.js";
import { iniciarUsuarios } from "./logica/usuarios.js";

// Letras incluidas en la app (funcionan sin internet, también en el .exe y en Android)
import "@fontsource/baloo-2/latin-600.css";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "./estilos/base.css";
import "./estilos/usuarios.css";

prepararApariencia(); // claro u oscuro, antes de dibujar la primera vista
// Primero se cargan usuarios y sesión; después se dibuja la primera vista
iniciarUsuarios().finally(() => {
  createApp(App).use(router).mount("#app");
  prepararAndroid(router);
});
