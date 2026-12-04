// ====== Juego de Parejas ======
// Sobre la mesa hay 12 cartas boca abajo: 6 preguntas (reverso "?") y sus 6 respuestas (reverso "=").
// En cada intento se voltean dos cartas. Si son una pregunta y su respuesta, quedan abiertas;
// si no, se vuelven a tapar. Gana más estrellas quien lo logra en menos intentos.
//
// Las preguntas salen de los mismos temas que Arcade y Tranquilo, con el mismo historial:
//   - no se repiten las que salieron hace poco, y las falladas vuelven como repaso;
//   - una pregunta cuenta como fallada si se une con una carta que YA se había visto y no era
//     su pareja (eso es un error de cuenta). Si la carta era nueva, fue mala suerte, no error.
import { armarRonda } from "./ronda.js";

export const PAREJAS_POR_RONDA = 6;

// Preguntas que no sirven como carta porque solo se entienden viendo las 4 opciones
// ("¿Cuál de estos números es primo?", "¿Cuál fracción es la más grande?")
const DEPENDE_DE_OPCIONES = [/cu[aá]l de est[oa]s/i, /¿cu[aá]l (fracci[oó]n|n[uú]mero) es (el|la) /i];
export function sirveComoCarta(q) { return !DEPENDE_DE_OPCIONES.some((r) => r.test(q.text)); }

// Valor de una respuesta, para que en una misma ronda no haya dos respuestas que valgan lo mismo
// (1/2 y 0,5, o 6/8 y 3/4): si no, una pareja bien hecha se marcaría como mala.
export function valorDe(respuesta) {
  const s = String(respuesta).trim().replace(/−/g, "-");
  const redondear = (x) => String(Math.round(x * 1e9) / 1e9);
  const fr = s.match(/^(-?\d+)\/(\d+)$/);
  if (fr) return "n" + redondear(Number(fr[1]) / Number(fr[2]));
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) || /^-?\d+(,\d+)?$/.test(s)) {
    return "n" + redondear(Number(s.replace(/\./g, "").replace(",", ".")));     // 1.296 y 0,8 (formato colombiano)
  }
  return "t" + s;
}

function mezclar(arr, azar) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Arma las preguntas y las 12 cartas de una ronda de Parejas.
 * Cada carta: { tipo: "pregunta" | "respuesta", pareja: índice de la pregunta, texto }
 */
export function armarParejas(tema, historial, armar, opciones = {}) {
  const azar = opciones.azar || Math.random;
  const preguntas = armarRonda(tema, historial, armar, {
    total: opciones.total || PAREJAS_POR_RONDA,
    azar: azar,
    acepta: sirveComoCarta,
    claveRespuesta: (q) => valorDe(q.correct)
  });
  const cartas = [];
  preguntas.forEach((q, i) => {
    cartas.push({ tipo: "pregunta", pareja: i, texto: q.text });
    cartas.push({ tipo: "respuesta", pareja: i, texto: String(q.correct) });
  });
  return { preguntas: preguntas, cartas: mezclar(cartas, azar) };
}

// ---- Reglas de la partida (sin nada de pantalla, para poder probarlas) ----
// Estado de cada carta: "tapada", "arriba" (recién volteada), "mal" (no era pareja) o "hecha".

export function crearPartida(cartas) {
  return {
    cartas: cartas.map((c) => Object.assign({}, c, { estado: "tapada", vista: false, numero: 0 })),
    abiertas: [],      // índices de las cartas volteadas en este intento
    intentos: 0,
    hechas: 0,
    falladas: [],      // parejas (índices de pregunta) con error de cuenta
    total: cartas.length / 2
  };
}

// Tapa las dos cartas de un intento fallido
export function taparAbiertas(p) {
  p.abiertas.forEach((i) => { if (p.cartas[i].estado === "mal") p.cartas[i].estado = "tapada"; });
  p.abiertas = [];
}

/**
 * Voltea la carta k. Devuelve qué pasó:
 *   null                              no se puede voltear (ya está arriba o hecha)
 *   { tipo: "primera" }               es la primera carta del intento
 *   { tipo: "pareja", pareja }        las dos cartas son pareja
 *   { tipo: "no-pareja", mismoTipo, fallada }
 *      mismoTipo: se voltearon dos preguntas o dos respuestas
 *      fallada:   índice de la pregunta que cuenta como error de cuenta (o null)
 * Si quedaban dos cartas mal abiertas, primero se tapan (así el juego sigue sin esperar).
 */
export function voltear(p, k) {
  if (p.abiertas.length === 2) taparAbiertas(p);
  const c = p.cartas[k];
  if (!c || c.estado !== "tapada") return null;
  const yaVista = c.vista;
  c.estado = "arriba";
  c.vista = true;
  p.abiertas.push(k);
  if (p.abiertas.length === 1) return { tipo: "primera" };

  p.intentos++;
  const a = p.cartas[p.abiertas[0]], b = c;
  if (a.tipo !== b.tipo && a.pareja === b.pareja) {
    p.hechas++;
    a.estado = b.estado = "hecha";
    a.numero = b.numero = p.hechas;
    p.abiertas = [];
    return { tipo: "pareja", pareja: a.pareja };
  }
  a.estado = b.estado = "mal";
  let fallada = null;
  if (a.tipo !== b.tipo && yaVista) {
    fallada = (a.tipo === "pregunta" ? a : b).pareja;
    if (!p.falladas.includes(fallada)) p.falladas.push(fallada);
  }
  return { tipo: "no-pareja", mismoTipo: a.tipo === b.tipo, fallada: fallada };
}

export function terminada(p) { return p.hechas === p.total; }

// 3 estrellas: hasta 4 intentos de más. 2: hasta 7 de más. 1: terminar.
// (Con 6 parejas, alguien con muy buena memoria necesita unos 10 intentos.)
export function estrellasParejas(intentos, parejas = PAREJAS_POR_RONDA) {
  return intentos <= parejas + 4 ? 3 : intentos <= parejas + 7 ? 2 : 1;
}
