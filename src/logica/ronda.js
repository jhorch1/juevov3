// ====== Armar una ronda que no se repita ======
// Cada tema guarda un pequeño historial en el equipo:
//   vistas:    textos de las últimas preguntas que salieron (para no repetirlas pronto)
//   falladas:  preguntas que el estudiante respondió mal (se vuelven a preguntar)
//   acertadas: preguntas que respondió bien (de vez en cuando sale una como repaso)
//
// En cada ronda:
//   1. Se eligen al azar hasta 2 preguntas falladas para repasarlas.
//      Si no hay falladas, a veces (1 de cada 3 rondas) sale 1 acertada como repaso.
//   2. El resto son preguntas nuevas que no hayan salido en las últimas rondas.
//      Si el tema ya no tiene preguntas nuevas, se usan las que salieron hace más tiempo.
//   3. Se mezcla el orden de las preguntas y de las opciones de los repasos.
// Una pregunta fallada sale del repaso cuando el estudiante la responde bien.

export const LIMITES = { vistas: 60, falladas: 10, acertadas: 15, repasosFalladas: 2 };
export const PROBABILIDAD_REPASO_ACERTADA = 1 / 3;

export function historialVacio() { return { vistas: [], falladas: [], acertadas: [] }; }

function normalizar(h) {
  return {
    vistas: (h && h.vistas) || [],
    falladas: (h && h.falladas) || [],
    acertadas: (h && h.acertadas) || []
  };
}

function mezclar(arr, azar) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Lo que se guarda de una pregunta (sin marcas de repaso)
function limpia(q) { return { text: q.text, correct: q.correct, options: q.options.slice(), why: q.why }; }

// Copia de una pregunta guardada, con las opciones en otro orden
function comoRepaso(q, tipo, azar) { return Object.assign(limpia(q), { options: mezclar(q.options, azar), repaso: tipo }); }

/**
 * Arma las preguntas de una ronda.
 * @param tema       tema de temas.js
 * @param historial  historial guardado de ese tema (o null)
 * @param armar      función que inventa una pregunta del tema
 * @param opciones   { total, azar, intentos, acepta, claveRespuesta }
 *   acepta(q):          solo se usan las preguntas para las que devuelve true (Parejas
 *                       deja fuera las que no se entienden sin ver las opciones)
 *   claveRespuesta(q):  si se da, no puede haber dos preguntas con la misma clave de respuesta
 */
export function armarRonda(tema, historial, armar, opciones = {}) {
  const total = opciones.total || 6;
  const azar = opciones.azar || Math.random;
  const intentos = opciones.intentos || 120;
  const acepta = opciones.acepta || (() => true);
  const claveRespuesta = opciones.claveRespuesta || null;
  const h = normalizar(historial);

  const respuestas = new Set();
  const cabe = (q) => acepta(q) && !(claveRespuesta && respuestas.has(claveRespuesta(q)));
  const anotar = (q) => { if (claveRespuesta) respuestas.add(claveRespuesta(q)); };

  // 1. Repasos
  const repasos = [];
  const maxRepasos = Math.min(LIMITES.repasosFalladas, total - 1);
  mezclar(h.falladas.filter(acepta), azar).forEach((q) => {
    if (repasos.length < maxRepasos && cabe(q)) { repasos.push(comoRepaso(q, "fallada", azar)); anotar(q); }
  });
  const acertadas = h.acertadas.filter(acepta);
  if (!repasos.length && acertadas.length >= 3 && azar() < PROBABILIDAD_REPASO_ACERTADA) {
    const q = acertadas[Math.floor(azar() * acertadas.length)];
    repasos.push(comoRepaso(q, "repaso", azar)); anotar(q);
  }

  // 2. Preguntas nuevas. "hace" dice qué tan reciente es cada pregunta vista (0 = la más vieja).
  const hace = new Map();
  h.vistas.forEach((t, k) => hace.set(t, k));
  const enRonda = new Set(repasos.map((q) => q.text));
  const nuevas = [];
  while (repasos.length + nuevas.length < total) {
    let elegida = null, mejorVieja = null;
    for (let k = 0; k < intentos; k++) {
      const q = armar(tema);
      if (enRonda.has(q.text) || !cabe(q)) continue;
      if (!hace.has(q.text)) { elegida = q; break; }                  // nunca vista (o hace mucho)
      if (!mejorVieja || hace.get(q.text) < hace.get(mejorVieja.text)) mejorVieja = q;
    }
    // Si todas las que salen ya se vieron, se usa la que salió hace más tiempo.
    // Si el tema es tan pequeño que ni eso, se acepta cualquiera.
    elegida = elegida || mejorVieja || armar(tema);
    enRonda.add(elegida.text);
    anotar(elegida);
    nuevas.push(elegida);
  }

  // 3. Orden al azar
  return mezclar(repasos.concat(nuevas), azar);
}

/**
 * Anota cómo le fue al estudiante con una pregunta y devuelve el historial actualizado.
 */
export function registrarRespuesta(historial, pregunta, acerto) {
  const h = normalizar(historial);
  const t = pregunta.text;
  const sin = (lista) => lista.filter((q) => q.text !== t);
  const vistas = h.vistas.filter((x) => x !== t).concat(t).slice(-LIMITES.vistas);
  if (acerto) {
    return {
      vistas: vistas,
      falladas: sin(h.falladas),                                       // si era un repaso, ya la superó
      acertadas: sin(h.acertadas).concat(limpia(pregunta)).slice(-LIMITES.acertadas)
    };
  }
  return {
    vistas: vistas,
    falladas: sin(h.falladas).concat(limpia(pregunta)).slice(-LIMITES.falladas),
    acertadas: sin(h.acertadas)
  };
}
