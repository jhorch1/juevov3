import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// Al compilar se agrega una política de seguridad: la app solo carga sus propios archivos
const politica = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:";
const seguridad = {
  name: "politica-de-seguridad",
  apply: "build",
  transformIndexHtml: (html) => html.replace("<head>", '<head>\n<meta http-equiv="Content-Security-Policy" content="' + politica + '">')
};

export default defineConfig({
  plugins: [vue(), seguridad],
  base: "./", // rutas relativas: así funciona dentro del .exe y de la app Android
  server: { port: 8580, strictPort: true, proxy: { "/api": "http://localhost:3000" } },
  preview: { port: 8580, strictPort: true },
  build: { outDir: "dist", emptyOutDir: true }
});
