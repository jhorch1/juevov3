// Pruebas del juego de Parejas: cartas de todos los temas, reglas de la partida y estrellas.
// Uso: node --test pruebas/parejas.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { GRADOS, armar } from "../src/logica/temas.js";
import { registrarRespuesta } from "../src/logica/ronda.js";
import {
  PAREJAS_POR_RONDA, armarParejas, crearPartida, voltear, taparAbiertas, terminada,
  estrellasParejas, sirveComoCarta, valorDe
} from "../src/logica/parejas.js";

const tema = (g, id) => Object.assign({ grado: g }, GRADOS[g - 1].temas.find((t) => t.id === id));

test("todos los temas arman 12 cartas que se entienden solas y sin respuestas repetidas", () => {
  for (const g of GRADOS) for (const t of g.temas) {
    for (let r = 0; r < 15; r++) {
      const { preguntas, cartas } = armarParejas(Object.assign({ grado: g.n }, t), null, armar);
      const donde = g.n + "° " + t.id;
      assert.equal(preguntas.length, PAREJAS_POR_RONDA, donde);
      assert.equal(cartas.length, PAREJAS_POR_RONDA * 2, donde);
      assert.ok(preguntas.every(sirveComoCarta), donde + ": salió una pregunta que depende de las opciones");
      assert.equal(new Set(preguntas.map((q) => valorDe(q.correct))).size, PAREJAS_POR_RONDA, donde + ": dos respuestas valen lo mismo");
      assert.equal(new Set(cartas.map((c) => c.texto)).size, cartas.length, donde + ": dos cartas dicen lo mismo");
    }
  }
});

test("las preguntas que dependen de las opciones no sirven como carta", () => {
  assert.equal(sirveComoCarta({ text: "¿Cuál de estos números es primo?" }), false);
  assert.equal(sirveComoCarta({ text: "¿Cuál fracción es la más grande?" }), false);
  assert.equal(sirveComoCarta({ text: "¿Cuál número es el menor?" }), false);
  assert.equal(sirveComoCarta({ text: "¿Cuál es la moda de estos datos?\n3, 4, 4" }), true);
  assert.equal(sirveComoCarta({ text: "¿Cuánto es 7 × 8?" }), true);
});

test("respuestas que valen lo mismo tienen el mismo valor", () => {
  assert.equal(valorDe("1/2"), valorDe("0,5"));
  assert.equal(valorDe("6/8"), valorDe("3/4"));
  assert.equal(valorDe("1.296"), valorDe("1296"));
  assert.equal(valorDe("−3"), valorDe("-3"));
  assert.notEqual(valorDe("3/4"), valorDe("4/3"));
  assert.notEqual(valorDe("x = 5"), valorDe("5"));
});

// Cartas fijas para probar las reglas: pareja 0 = (P0, R0), pareja 1 = (P1, R1)
const fijas = () => crearPartida([
  { tipo: "pregunta", pareja: 0, texto: "2 + 2" }, { tipo: "respuesta", pareja: 1, texto: "9" },
  { tipo: "respuesta", pareja: 0, texto: "4" }, { tipo: "pregunta", pareja: 1, texto: "3 × 3" }
]);

test("una pregunta con su respuesta queda abierta y cuenta un intento", () => {
  const p = fijas();
  assert.deepEqual(voltear(p, 0), { tipo: "primera" });
  assert.deepEqual(voltear(p, 2), { tipo: "pareja", pareja: 0 });
  assert.equal(p.intentos, 1);
  assert.equal(p.cartas[0].estado, "hecha");
  assert.equal(p.cartas[2].numero, 1);
  assert.equal(voltear(p, 0), null, "una carta hecha no se vuelve a voltear");
});

test("si no son pareja se tapan, y al tocar otra carta el juego sigue", () => {
  const p = fijas();
  voltear(p, 0);
  const r = voltear(p, 1);
  assert.equal(r.tipo, "no-pareja");
  assert.equal(r.fallada, null, "la respuesta era nueva: fue suerte, no error de cuenta");
  assert.equal(p.cartas[0].estado, "mal");
  assert.deepEqual(voltear(p, 3), { tipo: "primera" }, "la tercera carta empieza otro intento");
  assert.equal(p.cartas[0].estado, "tapada");
  assert.equal(p.cartas[1].estado, "tapada");
  taparAbiertas(p);
  assert.equal(p.cartas[3].estado, "arriba", "taparAbiertas no tapa una carta que no estaba mal");
});

test("unir con una carta ya vista que no era la pareja cuenta como fallada", () => {
  const p = fijas();
  voltear(p, 3); voltear(p, 2);              // 3 × 3 con 4: la respuesta era nueva
  assert.deepEqual(p.falladas, []);
  voltear(p, 0); const r = voltear(p, 2);    // 2 + 2 con 4: pareja
  assert.equal(r.tipo, "pareja");
  voltear(p, 3); const r2 = voltear(p, 1);
  assert.equal(r2.tipo, "pareja");
  assert.ok(terminada(p));
  assert.equal(p.intentos, 3);

  const q = fijas();
  voltear(q, 1); voltear(q, 0);              // ve "9" y "2 + 2"
  voltear(q, 3); const mal = voltear(q, 2);  // nueva "4"... aún no vista: suerte
  assert.equal(mal.fallada, null);
  voltear(q, 3); const error = voltear(q, 2); // "3 × 3" con "4" ya vista: error de cuenta
  assert.equal(error.fallada, 1);
  assert.deepEqual(q.falladas, [1]);
});

test("dos preguntas juntas no son pareja ni cuentan como fallada", () => {
  const p = fijas();
  voltear(p, 0); voltear(p, 3);
  voltear(p, 0); const r = voltear(p, 3);
  assert.equal(r.mismoTipo, true);
  assert.equal(r.fallada, null);
});

test("las falladas en Parejas vuelven en la ronda siguiente", () => {
  const t = tema(3, "tablas");
  const { preguntas } = armarParejas(t, null, armar);
  let h = null;
  preguntas.forEach((q, i) => { h = registrarRespuesta(h, q, i !== 2); });
  const otra = armarParejas(t, h, armar);
  assert.ok(otra.preguntas.some((q) => q.repaso === "fallada" && q.text === preguntas[2].text));
});

test("una fallada de otro modo que depende de las opciones no sale en Parejas", () => {
  const t = tema(5, "divisibilidad");
  const mala = { text: "¿Cuál de estos números es primo?", correct: "7", options: ["7", "8", "9", "10"], why: "." };
  const h = registrarRespuesta(null, mala, false);
  for (let r = 0; r < 10; r++) {
    assert.ok(!armarParejas(t, h, armar).preguntas.some((q) => q.text === mala.text));
  }
});

test("estrellas de Parejas", () => {
  assert.equal(estrellasParejas(6), 3);
  assert.equal(estrellasParejas(10), 3);
  assert.equal(estrellasParejas(11), 2);
  assert.equal(estrellasParejas(13), 2);
  assert.equal(estrellasParejas(14), 1);
});
