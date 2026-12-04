// ====== Servidor de Reto Saber (Node + MySQL) ======
// Sirve el juego (carpeta dist) y una API JSON para guardar usuarios, resultados y temas del docente.
// Uso:  node servidor/servidor.cjs      (o npm run servidor)
// La conexión a MySQL se configura en servidor/config.json.
// Si MySQL no está disponible, el juego sigue abriendo y guarda todo en el equipo (modo local).
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const RAIZ = path.join(__dirname, "..");
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2"
};

let configUsada = "";
function leerConfig(extras) {
  const base = { puerto: 3000, mysql: { host: "localhost", port: 3306, user: "root", password: "", database: "retosaber" } };
  // Busca config.json junto al .exe (versión portable), luego en la carpeta del servidor
  const candidatos = [process.env.RETOSABER_CONFIG].concat(extras || [], [path.join(__dirname, "config.json")]).filter(Boolean);
  for (const f of candidatos) {
    try {
      const c = JSON.parse(fs.readFileSync(f, "utf8"));
      configUsada = f;
      return { puerto: c.puerto || base.puerto, mysql: Object.assign({}, base.mysql, c.mysql) };
    } catch (e) { /* prueba con el siguiente */ }
  }
  return base;
}

// ---- Claves con scrypt ----
function huella(clave, sal) { return "scrypt:" + crypto.scryptSync(String(clave), sal, 32).toString("hex"); }
function verificar(clave, sal, guardada) {
  const a = Buffer.from(huella(clave, sal)), b = Buffer.from(guardada || "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const nuevoId = (p) => p + Date.now().toString(36) + crypto.randomBytes(3).toString("hex");

class ErrorHttp extends Error { constructor(codigo, mensaje) { super(mensaje); this.codigo = codigo; } }

async function conectarBD(cfg) {
  const mysql = require("mysql2/promise");
  const { database, ...conexion } = cfg;
  const nombre = String(database).replace(/[^A-Za-z0-9_]/g, "");
  const inicial = await mysql.createConnection(conexion);
  await inicial.query("CREATE DATABASE IF NOT EXISTS `" + nombre + "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
  await inicial.end();
  const pool = mysql.createPool(Object.assign({}, conexion, { database: nombre, waitForConnections: true, connectionLimit: 8, charset: "utf8mb4" }));
  const sql = fs.readFileSync(path.join(__dirname, "esquema.sql"), "utf8").split(";").map((s) => s.trim())
    .filter((s) => /^CREATE TABLE/i.test(s));
  for (const s of sql) await pool.query(s);
  // Docente inicial
  const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM usuarios WHERE rol='admin'");
  if (!n) {
    const sal = crypto.randomBytes(8).toString("hex");
    await pool.query("INSERT INTO usuarios (id,nombre,usuario,rol,grupo,sal,huella,clave_inicial,creado) VALUES ('admin','Docente','docente','admin','',?,?,1,?)",
      [sal, huella("1234", sal), Date.now()]);
  }
  return pool;
}

function iniciar(opciones = {}) {
  const cfg = leerConfig(opciones.configs);
  if (configUsada) console.log("Configuración: " + configUsada);
  const puerto = opciones.puerto || cfg.puerto;
  const carpetaWeb = opciones.carpetaWeb || path.join(RAIZ, "dist");
  const sesiones = new Map(); // token -> { id, rol }
  let bd = null, errorBD = "";

  const arranqueBD = conectarBD(cfg.mysql).then((p) => { bd = p; console.log("MySQL conectado: base «" + cfg.mysql.database + "»"); })
    .catch((e) => { errorBD = e.message; console.log("MySQL no disponible (" + e.message + "). El juego usará el modo local."); });

  const publico = (u) => ({ id: u.id, nombre: u.nombre, usuario: u.usuario, rol: u.rol, grupo: u.grupo, claveInicial: !!u.clave_inicial, creado: Number(u.creado) });

  async function cuerpo(req) {
    const trozos = []; let largo = 0;
    for await (const t of req) { largo += t.length; if (largo > 2e6) throw new ErrorHttp(413, "Datos demasiado grandes"); trozos.push(t); }
    if (!trozos.length) return {};
    try { return JSON.parse(Buffer.concat(trozos).toString("utf8")); } catch (e) { throw new ErrorHttp(400, "JSON inválido"); }
  }
  function quien(req) {
    const t = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    return sesiones.get(t) || null;
  }
  const texto = (v, max) => String(v == null ? "" : v).trim().slice(0, max);

  async function api(req, metodo, ruta) {
    if (ruta === "/ping") {
      let docenteSinCambiar = false;
      if (bd) { const [f] = await bd.query("SELECT clave_inicial FROM usuarios WHERE rol='admin' AND clave_inicial=1 LIMIT 1"); docenteSinCambiar = f.length > 0; }
      return { ok: true, bd: !!bd, error: errorBD, docenteSinCambiar };
    }
    if (!bd) throw new ErrorHttp(503, "MySQL no está disponible");

    if (ruta === "/entrar" && metodo === "POST") {
      const b = await cuerpo(req);
      const [f] = await bd.query("SELECT * FROM usuarios WHERE usuario=?", [texto(b.usuario, 60).toLowerCase()]);
      if (!f.length) throw new ErrorHttp(401, "No existe ese usuario.");
      if (!verificar(b.clave, f[0].sal, f[0].huella)) throw new ErrorHttp(401, "La clave no es correcta.");
      const token = crypto.randomBytes(24).toString("hex");
      sesiones.set(token, { id: f[0].id, rol: f[0].rol });
      return { token, usuario: publico(f[0]) };
    }

    // Los temas del docente los puede leer cualquiera que juegue (también el invitado)
    if (ruta === "/temas" && metodo === "GET") {
      const [t] = await bd.query("SELECT * FROM temas ORDER BY grado, nombre");
      const [p] = await bd.query("SELECT * FROM preguntas ORDER BY id");
      return t.map((x) => ({
        id: x.id, grado: x.grado, nombre: x.nombre, desc: x.descripcion,
        preguntas: p.filter((q) => q.tema_id === x.id).map((q) => ({ text: q.texto, correct: q.correcta, malas: [q.mala1, q.mala2, q.mala3], why: q.explicacion }))
      }));
    }
    const yo = quien(req);
    if (!yo) throw new ErrorHttp(401, "Hay que entrar primero.");
    const esAdmin = yo.rol === "admin";
    const soloAdmin = () => { if (!esAdmin) throw new ErrorHttp(403, "Solo el docente puede hacer esto."); };

    if (ruta === "/yo") {
      const [f] = await bd.query("SELECT * FROM usuarios WHERE id=?", [yo.id]);
      if (!f.length) throw new ErrorHttp(401, "Sesión vencida.");
      return { usuario: publico(f[0]) };
    }
    if (ruta === "/salir" && metodo === "POST") {
      const t = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
      sesiones.delete(t);
      return { ok: true };
    }

    // ---- Usuarios ----
    if (ruta === "/usuarios" && metodo === "GET") {
      soloAdmin();
      const [f] = await bd.query("SELECT * FROM usuarios ORDER BY rol, nombre");
      return f.map(publico);
    }
    if (ruta === "/usuarios" && metodo === "POST") {
      soloAdmin();
      const b = await cuerpo(req);
      const nombre = texto(b.nombre, 120), usuario = texto(b.usuario, 60).toLowerCase();
      if (!nombre || !usuario) throw new ErrorHttp(400, "Faltan el nombre o el usuario.");
      const [ya] = await bd.query("SELECT 1 FROM usuarios WHERE usuario=?", [usuario]);
      if (ya.length) throw new ErrorHttp(409, "Ese usuario ya existe.");
      const sal = crypto.randomBytes(8).toString("hex");
      const id = nuevoId("u");
      await bd.query("INSERT INTO usuarios (id,nombre,usuario,rol,grupo,sal,huella,clave_inicial,creado) VALUES (?,?,?,'estudiante',?,?,?,0,?)",
        [id, nombre, usuario, texto(b.grupo, 40), sal, huella(texto(b.clave, 100) || "1234", sal), Date.now()]);
      return { ok: true, id, usuario };
    }
    let m = ruta.match(/^\/usuarios\/([\w-]+)\/clave$/);
    if (m && metodo === "PUT") {
      if (!esAdmin && m[1] !== yo.id) throw new ErrorHttp(403, "No puedes cambiar esa clave.");
      const b = await cuerpo(req);
      const c = String(b.clave || "");
      if (c.length < 4) throw new ErrorHttp(400, "Usa al menos 4 caracteres.");
      const sal = crypto.randomBytes(8).toString("hex");
      const [r] = await bd.query("UPDATE usuarios SET sal=?, huella=?, clave_inicial=0 WHERE id=?", [sal, huella(c, sal), m[1]]);
      if (!r.affectedRows) throw new ErrorHttp(404, "No se encontró el usuario.");
      return { ok: true };
    }
    m = ruta.match(/^\/usuarios\/([\w-]+)$/);
    if (m && metodo === "DELETE") {
      soloAdmin();
      await bd.query("DELETE FROM usuarios WHERE id=? AND rol='estudiante'", [m[1]]);
      return { ok: true };
    }

    // ---- Resultados ----
    if (ruta === "/resultados" && metodo === "POST") {
      if (yo.rol !== "estudiante") return { ok: true, registrado: false };
      const b = await cuerpo(req);
      const [u] = await bd.query("SELECT nombre, grupo FROM usuarios WHERE id=?", [yo.id]);
      const ent = (v) => (v == null || Number.isNaN(Number(v)) ? null : Math.round(Number(v)));
      await bd.query("INSERT INTO resultados (usuario_id,nombre,grupo,t,grado,tema_id,tema,modo,aciertos,total,puntos,intentos,superado) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
        [yo.id, u[0].nombre, u[0].grupo, Date.now(), ent(b.grado) || 0, texto(b.temaId, 60), texto(b.tema, 160), texto(b.modo, 20),
          ent(b.aciertos), ent(b.total), ent(b.puntos), ent(b.intentos), b.superado ? 1 : 0]);
      return { ok: true, registrado: true };
    }
    if (ruta === "/resultados" && metodo === "GET") {
      soloAdmin();
      const [f] = await bd.query("SELECT * FROM resultados ORDER BY t DESC LIMIT 5000");
      return f.reverse().map((r) => ({ u: r.usuario_id, nombre: r.nombre, grupo: r.grupo, t: Number(r.t), grado: r.grado, temaId: r.tema_id,
        tema: r.tema, modo: r.modo, aciertos: r.aciertos, total: r.total, puntos: r.puntos, intentos: r.intentos, superado: !!r.superado }));
    }
    if (ruta === "/resultados" && metodo === "DELETE") { soloAdmin(); await bd.query("DELETE FROM resultados"); return { ok: true }; }

    // ---- Temas del docente ----
    if (ruta === "/temas" && metodo === "POST") {
      soloAdmin();
      const b = await cuerpo(req);
      const grado = Number(b.grado), nombre = texto(b.nombre, 160);
      const preguntas = Array.isArray(b.preguntas) ? b.preguntas : [];
      if (!(grado >= 1 && grado <= 11)) throw new ErrorHttp(400, "El grado debe ser de 1 a 11.");
      if (!nombre) throw new ErrorHttp(400, "Escribe el nombre del tema.");
      if (preguntas.length < 6) throw new ErrorHttp(400, "Un tema necesita al menos 6 preguntas.");
      const id = nuevoId("p");
      const conn = await bd.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query("INSERT INTO temas (id,grado,nombre,descripcion,creado) VALUES (?,?,?,?,?)", [id, grado, nombre, texto(b.desc, 255), Date.now()]);
        for (const q of preguntas) {
          const malas = (q.malas || []).map((x) => texto(x, 255));
          if (!texto(q.text, 2000) || !texto(q.correct, 255) || malas.length < 3 || malas.some((x) => !x)) throw new ErrorHttp(400, "Hay una pregunta incompleta.");
          await conn.query("INSERT INTO preguntas (tema_id,texto,correcta,mala1,mala2,mala3,explicacion) VALUES (?,?,?,?,?,?,?)",
            [id, texto(q.text, 2000), texto(q.correct, 255), malas[0], malas[1], malas[2], texto(q.why, 2000)]);
        }
        await conn.commit();
      } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
      return { ok: true, id };
    }
    m = ruta.match(/^\/temas\/([\w-]+)$/);
    if (m && metodo === "DELETE") { soloAdmin(); await bd.query("DELETE FROM temas WHERE id=?", [m[1]]); return { ok: true }; }

    throw new ErrorHttp(404, "No existe esa dirección.");
  }

  const servidor = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const enviar = (codigo, datos) => { res.writeHead(codigo, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(datos)); };
    if (url.pathname.startsWith("/api/")) {
      try { await arranqueBD; enviar(200, await api(req, req.method, url.pathname.slice(4))); }
      catch (e) {
        if (e instanceof ErrorHttp) return enviar(e.codigo, { error: e.message });
        console.error(e); enviar(500, { error: "Error del servidor." });
      }
      return;
    }
    // Archivos del juego
    let p = decodeURIComponent(url.pathname);
    if (p === "/") p = "/index.html";
    const archivo = path.join(carpetaWeb, path.normalize(p));
    if (!archivo.startsWith(carpetaWeb)) { res.writeHead(403); return res.end(); }
    fs.readFile(archivo, (err, data) => {
      if (err) { res.writeHead(404); return res.end("No encontrado"); }
      res.writeHead(200, { "Content-Type": TIPOS[path.extname(archivo)] || "application/octet-stream" });
      res.end(data);
    });
  });

  return new Promise((listo, fallo) => {
    servidor.once("error", fallo);
    servidor.listen(puerto, "127.0.0.1", () => {
      console.log("Reto Saber en http://localhost:" + puerto);
      listo({ servidor, puerto, cerrar: () => new Promise((r) => servidor.close(() => (bd ? bd.end().then(r, r) : r()))) });
    });
  });
}

module.exports = { iniciar };
if (require.main === module) iniciar().catch((e) => { console.error(e.message); process.exit(1); });
