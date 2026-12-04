// Puente mínimo entre el juego y la ventana del .exe.
// Solo deja pedir modo claro u oscuro (para que la barra de título combine con el juego).
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("escritorio", {
  cambiarApariencia: (modo) => ipcRenderer.send("apariencia", modo) // "light", "dark" o "system"
});
