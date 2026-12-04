// Ayudas para moverse entre vistas. Están aparte de router.js para que las vistas
// no tengan que importar el router (y el router no se importe a sí mismo en círculo).
import { cursoDe } from "./logica/cursos.js";
import { memoria } from "./estado.js";

// Vista "de arriba" de cada vista (la usan el botón Volver y el botón Atrás de Android)
export function rutaPadre(ruta) {
  const p = ruta.params;
  switch (ruta.name) {
    case "grados": return { name: "cursos" };
    case "modo": return { name: "grados", params: { curso: cursoDe(Number(p.grado)).id } };
    case "temas": return { name: "modo", params: { grado: p.grado } };
    case "juego": return { name: "temas", params: { grado: p.grado, modo: p.modo } };
    case "resultado": {
      const r = memoria.resultado;
      return r ? { name: "temas", params: { grado: r.grado, modo: r.modo } } : { name: "cursos" };
    }
    default: return null; // en Cursos no hay a dónde volver
  }
}

// Vuelve a una vista "de arriba": si es justo la anterior en el historial, retrocede
// (así el botón Atrás del celular no queda dando vueltas); si no, la reemplaza.
export function volverA(router, destino) {
  const ruta = router.resolve(destino);
  const anterior = window.history.state && window.history.state.back;
  if (anterior === ruta.fullPath) router.back();
  else router.replace(ruta);
}
