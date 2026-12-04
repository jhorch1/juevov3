// Dibuja el ícono de la app (Blobi sobre fondo azul) y lo guarda en PNG, sin programas extra.
// Uso: npm run icono
//   recursos/icono.png      512 px  -> ícono del .exe (electron-builder lo convierte)
//   public/icono.png        192 px  -> ícono de la pestaña y de la ventana
//   android/app/src/main/res/mipmap-*/  -> íconos de la app Android (si ya existe la carpeta android)
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const AZUL = [31, 79, 216], AMARILLO = [255, 216, 77], BLANCO = [255, 255, 255], TINTA = [26, 26, 26];

// ---- PNG mínimo ----
const tablaCRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = tablaCRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function bloque(tipo, datos) {
  const largo = Buffer.alloc(4); largo.writeUInt32BE(datos.length);
  const td = Buffer.concat([Buffer.from(tipo, "ascii"), datos]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([largo, td, crc]);
}
function png(ancho, alto, rgba) {
  const filas = Buffer.alloc((ancho * 4 + 1) * alto);
  for (let y = 0; y < alto; y++) rgba.copy(filas, y * (ancho * 4 + 1) + 1, y * ancho * 4, (y + 1) * ancho * 4);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(ancho, 0); ihdr.writeUInt32BE(alto, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8 bits, RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloque("IHDR", ihdr), bloque("IDAT", zlib.deflateSync(filas, { level: 9 })), bloque("IEND", Buffer.alloc(0))
  ]);
}

// ---- Dibujo: cada figura dice si un punto (x, y entre 0 y 1) está dentro ----
const elipse = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const cuadradoRedondo = (r) => (x, y) => {
  const dx = Math.max(r - x, 0, x - (1 - r)), dy = Math.max(r - y, 0, y - (1 - r));
  return dx * dx + dy * dy <= r * r;
};
const sonrisa = (cx, cy, r, grosor) => (x, y) => {
  const d = Math.hypot(x - cx, y - cy);
  return y >= cy && d <= r && d >= r - grosor;
};

/**
 * forma: "cuadrado" (fondo azul con esquinas redondas), "circulo" (fondo azul redondo),
 *        "frente" (solo Blobi, fondo transparente, más pequeño: capa de Android)
 *        o "carga" (pantalla de carga: fondo claro de cuaderno y Blobi en el centro)
 */
function dibujar(tam, forma, alto) {
  const ancho = tam; alto = alto || tam;
  const lado = Math.min(ancho, alto);                     // Blobi se dibuja en un cuadrado centrado
  const e = forma === "frente" ? 0.62 : forma === "carga" ? 0.4 : 1;  // en Android el centro seguro es ~2/3
  const T = (v) => 0.5 + (v - 0.5) * e;                   // escala alrededor del centro
  const capas = [];
  if (forma === "cuadrado") capas.push([cuadradoRedondo(0.22), AZUL]);
  if (forma === "circulo") capas.push([elipse(0.5, 0.5, 0.5, 0.5), AZUL]);
  if (forma === "carga") capas.push([() => true, [242, 247, 252]]);
  capas.push(
    [elipse(T(0.5), T(0.57), 0.33 * e, 0.29 * e), AMARILLO],                         // cuerpo
    [elipse(T(0.39), T(0.50), 0.055 * e, 0.07 * e), BLANCO],                         // ojos
    [elipse(T(0.61), T(0.50), 0.055 * e, 0.07 * e), BLANCO],
    [elipse(T(0.395), T(0.515), 0.028 * e, 0.036 * e), TINTA],                       // pupilas
    [elipse(T(0.615), T(0.515), 0.028 * e, 0.036 * e), TINTA],
    [sonrisa(T(0.5), T(0.60), 0.085 * e, 0.025 * e), TINTA]                          // boca
  );
  const M = ancho * alto > 400000 ? 2 : 4, rgba = Buffer.alloc(ancho * alto * 4);  // varias muestras por píxel: bordes suaves
  const dx = (ancho - lado) / 2, dy = (alto - lado) / 2;
  for (let py = 0; py < alto; py++) for (let px = 0; px < ancho; px++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < M; sy++) for (let sx = 0; sx < M; sx++) {
      const x = (px - dx + (sx + 0.5) / M) / lado, y = (py - dy + (sy + 0.5) / M) / lado;
      let color = null;
      for (const [dentro, c] of capas) if (dentro(x, y)) color = c;
      if (color) { r += color[0]; g += color[1]; b += color[2]; a += 255; }
    }
    const i = (py * ancho + px) * 4, n = M * M, cubiertas = a / 255;
    if (cubiertas) { rgba[i] = r / cubiertas; rgba[i + 1] = g / cubiertas; rgba[i + 2] = b / cubiertas; }
    rgba[i + 3] = a / n;
  }
  return png(ancho, alto, rgba);
}

function guardar(ruta, datos) {
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  fs.writeFileSync(ruta, datos);
  console.log("  " + path.relative(raiz, ruta));
}

console.log("Íconos creados:");
guardar(path.join(raiz, "recursos", "icono.png"), dibujar(512, "cuadrado"));
guardar(path.join(raiz, "public", "icono.png"), dibujar(192, "cuadrado"));

const res = path.join(raiz, "android", "app", "src", "main", "res");
if (fs.existsSync(res)) {
  const densidades = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(densidades)) {
    guardar(path.join(res, "mipmap-" + d, "ic_launcher.png"), dibujar(48 * k, "cuadrado"));
    guardar(path.join(res, "mipmap-" + d, "ic_launcher_round.png"), dibujar(48 * k, "circulo"));
    guardar(path.join(res, "mipmap-" + d, "ic_launcher_foreground.png"), dibujar(108 * k, "frente"));
  }
  // Pantallas de carga: se reemplaza cada splash.png con el mismo tamaño que traía
  for (const carpeta of fs.readdirSync(res).filter((d) => d.startsWith("drawable"))) {
    const archivo = path.join(res, carpeta, "splash.png");
    if (!fs.existsSync(archivo)) continue;
    const viejo = fs.readFileSync(archivo);
    guardar(archivo, dibujar(viejo.readUInt32BE(16), "carga", viejo.readUInt32BE(20)));
  }
  // Color de fondo del ícono adaptable de Android
  const fondo = path.join(res, "values", "ic_launcher_background.xml");
  if (fs.existsSync(fondo)) {
    guardar(fondo, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1F4FD8</color>\n</resources>\n');
  }
} else {
  console.log("  (la carpeta android todavía no existe: los íconos de Android se crean después de 'npx cap add android')");
}
