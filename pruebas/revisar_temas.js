// Revisa que todos los temas armen preguntas válidas.
// Uso:   node pruebas/revisar_temas.js              (revisión completa)
//        node pruebas/revisar_temas.js --muestras   (además muestra 2 preguntas de cada tema)
//        node pruebas/revisar_temas.js --grado 7    (solo un grado)
import { GRADOS, armar } from "../src/logica/temas.js";

const args = process.argv.slice(2);
const muestras = args.includes("--muestras");
const soloGrado = args.includes("--grado") ? Number(args[args.indexOf("--grado") + 1]) : null;
const VECES = 3000;
const MINIMO_DISTINTAS = 60; // para que un estudiante pueda jugar ~10 rondas sin repetir

let errores = 0, total = 0, pocas = 0;
for (const g of GRADOS) {
  if (soloGrado && g.n !== soloGrado) continue;
  for (const t of g.temas) {
    const problemas = new Set();
    const distintas = new Set();
    for (let i = 0; i < VECES; i++) {
      let q;
      try { q = armar(t); } catch (e) { problemas.add("falla al armar: " + e.message); continue; }
      total++;
      distintas.add(q.text);
      const ops = q.options;
      if (ops.length !== 4) problemas.add("no tiene 4 opciones");
      if (new Set(ops).size !== 4) problemas.add("opciones repetidas: " + ops.join(" | "));
      if (!ops.includes(q.correct)) problemas.add("la correcta no está entre las opciones");
      for (const s of [q.text, q.correct, q.why, ...ops]) {
        if (typeof s !== "string" || !s.trim()) problemas.add("texto vacío");
        else if (/NaN|undefined|Infinity|null|\[object/.test(s)) problemas.add("valor raro en: " + s);
        else if (/(^|[^0-9])-0([^0-9,]|$)|−0([^0-9,]|$)/.test(s)) problemas.add("aparece −0 en: " + s);
      }
      if (g.n <= 6) for (const o of ops) if (o.includes("−") && !q.correct.includes("−")) problemas.add("opción negativa en primaria: " + o);
    }
    const marca = problemas.size ? "✗" : "✓";
    const aviso = distintas.size < MINIMO_DISTINTAS ? "  ← pocas preguntas distintas" : "";
    if (aviso) pocas++;
    console.log(`${marca} ${g.n}° · ${t.nombre}  (${distintas.size} preguntas distintas en ${VECES} intentos)${aviso}`);
    for (const p of [...problemas].slice(0, 6)) { console.log("     - " + p); errores++; }
    if (muestras) {
      for (let k = 0; k < 2; k++) {
        const q = armar(t);
        console.log("     P: " + q.text.replace(/\n/g, " / "));
        console.log("     R: " + q.correct + "   |   opciones: " + q.options.join("  ·  "));
        console.log("     E: " + q.why);
      }
    }
  }
}
console.log(`\n${total} preguntas revisadas. ${errores ? errores + " problemas." : "Sin problemas."}` +
  (pocas ? ` ${pocas} temas con menos de ${MINIMO_DISTINTAS} preguntas distintas.` : ""));
process.exit(errores || pocas ? 1 : 0);
