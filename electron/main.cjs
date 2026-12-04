// Ventana de escritorio (.exe). Abre la versión compilada del juego (carpeta dist).
const { app, BrowserWindow, Menu, shell, ipcMain, nativeTheme } = require("electron");
const path = require("path");
const { iniciar } = require("../servidor/servidor.cjs");

// Si el juego ya está abierto, se trae al frente en vez de abrir otra ventana
if (!app.requestSingleInstanceLock()) app.quit();

let ventana = null;
let urlApp = null; // dirección del servidor interno; si no arranca, se abre el juego en modo local

// Arranca el servidor interno (juego + MySQL). Config: config.json junto al .exe o en servidor/
async function arrancarServidor() {
  const junto = process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(process.execPath);
  const configs = [path.join(junto, "config.json"), path.join(app.getPath("userData"), "config.json")];
  for (let k = 0; k < 6; k++) {
    try {
      const s = await iniciar({ carpetaWeb: path.join(__dirname, "..", "dist"), configs, puerto: 3000 + k });
      urlApp = "http://localhost:" + s.puerto;
      return;
    } catch (e) { if (e.code !== "EADDRINUSE") return; }
  }
}

function crearVentana() {
  ventana = new BrowserWindow({
    width: 1024,
    height: 820,
    minWidth: 360,
    minHeight: 560,
    title: "Reto Saber · Matemáticas",
    icon: path.join(__dirname, "..", "dist", "icono.png"),
    backgroundColor: "#f2f7fc",
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, "preload.cjs")
    }
  });
  Menu.setApplicationMenu(null); // sin barra de menú
  if (urlApp) ventana.loadURL(urlApp);
  else ventana.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  ventana.once("ready-to-show", () => ventana.show());

  // Cualquier enlace externo se abre en el navegador, no dentro del juego
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  ventana.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file:") && !(urlApp && url.startsWith(urlApp))) e.preventDefault();
  });

  // F11: pantalla completa
  ventana.webContents.on("before-input-event", (e, input) => {
    if (input.type === "keyDown" && input.key === "F11") {
      ventana.setFullScreen(!ventana.isFullScreen());
      e.preventDefault();
    }
  });
}

// El botón de modo claro/oscuro del juego también cambia la barra de título
ipcMain.on("apariencia", (e, modo) => {
  if (modo === "light" || modo === "dark" || modo === "system") nativeTheme.themeSource = modo;
});

app.on("second-instance", () => {
  if (ventana) { if (ventana.isMinimized()) ventana.restore(); ventana.focus(); }
});
app.whenReady().then(async () => { await arrancarServidor(); crearVentana(); });
app.on("window-all-closed", () => app.quit());
