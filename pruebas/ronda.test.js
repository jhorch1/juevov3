// Pruebas de cómo se arma cada ronda (preguntas nuevas, repasos y falladas) y del puntaje.
// Uso: node --test pruebas/ronda.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { GRADOS, armar } from "../src/logica/temas.js";
import { armarRonda, registrarRespuesta, LIMITES } from "../src/logica/ronda.js";
import { estrellas, metaDelGrado, segundosDeCaida } from "../src/logica/puntaje.js";

const tema = (g, id) => GRADOS[g - 1].temas.find((t) => t.id === id);
const textos = (ronda) => ronda.map((q) => q.text);

// Juega una ronda: responde bien salvo las posiciones indicadas
function jugar(t, historial, fallar = []) {
  const ronda = armarRonda(t, historial, armar);
  ronda.forEach((q, k) => { historial = registrarRespuesta(historial, q, !fallar.includes(k)); });
  return { ronda, historial };
}

test("la primera ronda tiene 6 preguntas distintas y ningún repaso", () => {
  const ronda = armarRonda(tema(4, "grandes"), null, armar);
  assert.equal(ronda.length, 6);
  assert.equal(new Set(textos(ronda)).size, 6);
  assert.ok(ronda.every((q) => !q.repaso));
});

test("las rondas siguientes no repiten preguntas ya vistas (tema grande)", () => {
  const t = tema(11, "derivadas");
  let h = null; const vistas = new Set();
  for (let r = 0; r < 8; r++) {
    const res = jugar(t, h);
    for (const q of res.ronda) {
      if (!q.repaso) assert.ok(!vistas.has(q.text), "se repitió: " + q.text);
      vistas.add(q.text);
    }
    h = res.historial;
  }
});

test("las preguntas falladas vuelven en la ronda siguiente como repaso", () => {
  const t = tema(5, "fracciones");
  const primera = jugar(t, null, [0, 3]);
  const falladas = [primera.ronda[0].text, primera.ronda[3].text];
  const segunda = armarRonda(t, primera.historial, armar);
  const repasos = segunda.filter((q) => q.repaso === "fallada");
  assert.equal(repasos.length, 2);
  assert.deepEqual(repasos.map((q) => q.text).sort(), falladas.slice().sort());
  // Mismas opciones (quizá en otro orden) y la correcta sigue estando
  for (const q of repasos) {
    const original = primera.ronda.find((o) => o.text === q.text);
    assert.deepEqual(q.options.slice().sort(), original.options.slice().sort());
    assert.ok(q.options.includes(q.correct));
  }
});

test("una fallada sale del repaso cuando se responde bien", () => {
  const t = tema(3, "tablas");
  let { ronda, historial } = jugar(t, null, [1]);
  assert.equal(historial.falladas.length, 1);
  historial = registrarRespuesta(historial, ronda[1], true);
  assert.equal(historial.falladas.length, 0);
  assert.ok(historial.acertadas.some((q) => q.text === ronda[1].text));
});

test("con muchas falladas solo salen 2 por ronda, elegidas al azar", () => {
  const t = tema(7, "ecuaciones");
  let h = null;
  for (let r = 0; r < 3; r++) h = jugar(t, h, [0, 1, 2, 3, 4, 5]).historial;
  assert.equal(h.falladas.length, LIMITES.falladas);
  const elegidas = new Set();
  for (let r = 0; r < 30; r++) {
    const ronda = armarRonda(t, h, armar);
    const rep = ronda.filter((q) => q.repaso === "fallada");
    assert.equal(rep.length, LIMITES.repasosFalladas);
    rep.forEach((q) => elegidas.add(q.text));
  }
  assert.ok(elegidas.size > 4, "siempre salen las mismas falladas");
});

test("sin falladas, a veces sale una acertada como repaso", () => {
  const t = tema(6, "potencias");
  let h = null;
  for (let r = 0; r < 2; r++) h = jugar(t, h).historial;
  let conRepaso = 0;
  for (let r = 0; r < 300; r++) if (armarRonda(t, h, armar).some((q) => q.repaso === "repaso")) conRepaso++;
  assert.ok(conRepaso > 60 && conRepaso < 150, "repasos en 300 rondas: " + conRepaso);
});

test("el historial no crece sin límite", () => {
  const t = tema(9, "lineal");
  let h = null;
  for (let r = 0; r < 30; r++) h = jugar(t, h, [0]).historial;
  assert.ok(h.vistas.length <= LIMITES.vistas);
  assert.ok(h.falladas.length <= LIMITES.falladas);
  assert.ok(h.acertadas.length <= LIMITES.acertadas);
});

test("un tema con pocas preguntas no se bloquea y usa la que salió hace más tiempo", () => {
  let k = 0;
  const pequeno = { id: "x", nombre: "x" };
  const armarPocas = () => { const i = k++ % 7; return { text: "P" + i, correct: "1", options: ["1", "2", "3", "4"], why: "." }; };
  let h = null;
  for (let r = 0; r < 5; r++) {
    const ronda = armarRonda(pequeno, h, armarPocas, { azar: () => 0.99 });
    assert.equal(ronda.length, 6);
    assert.equal(new Set(textos(ronda)).size, 6, "repitió dentro de la misma ronda");
    ronda.forEach((q) => { h = registrarRespuesta(h, q, true); });
  }
});

test("estrellas, meta y velocidad", () => {
  assert.equal(estrellas(6, 4, 6), 3);
  assert.equal(estrellas(4, 4, 6), 2);
  assert.equal(estrellas(2, 4, 6), 1);
  assert.equal(estrellas(1, 4, 6), 0);
  assert.equal(metaDelGrado(5), 4);
  assert.equal(metaDelGrado(6), 5);
  assert.ok(segundosDeCaida(1, 5) < segundosDeCaida(1, 0));
});
