// ====== TEMAS DE MATEMÁTICAS POR GRADO (1° a 11°) ======
// Cada grado tiene una lista de temas, orientados a los Derechos Básicos de Aprendizaje (DBA)
// de matemáticas del Ministerio de Educación.
//
// Cada tema tiene una función "crear" que INVENTA una pregunta nueva cada vez, con números al
// azar, y la devuelve así:
//     P(pregunta, respuestaCorrecta, [respuestas incorrectas], explicación)
//
// Las respuestas incorrectas se escriben a propósito con errores típicos de los estudiantes
// (olvidar "llevar", sumar los denominadores, equivocar el signo...). Se usan las 3 primeras
// que no se repitan. Si faltan y la respuesta es un número, se completan con números cercanos.
//
// Para agregar un tema: copia uno parecido, cambia el id, el nombre y la función "crear".
// Para revisar que todo funciona:  node pruebas/revisar_temas.js

  // ====== Utilidades de azar ======
  function al(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }        // entero entre a y b
  function alNo0(a, b) { var x; do { x = al(a, b); } while (x === 0); return x; }   // igual, sin el cero
  function uno(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function mezclar(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function rango(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function suma(lista) { return lista.reduce(function (s, x) { return s + x; }, 0); }
  function numerico(a, b) { return a - b; }
  // Elige al azar una de varias formas de preguntar el mismo tema
  function variantes() { var fs = Array.prototype.slice.call(arguments); return function () { return uno(fs)(); }; }

  // ====== Utilidades de matemáticas ======
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function mcm(a, b) { return Math.abs(a / mcd(a, b) * b); }
  function divisores(k) { return rango(1, k).filter(function (d) { return k % d === 0; }); }
  function factorMenor(k) { for (var d = 2; d * d <= k; d++) if (k % d === 0) return d; return k; }
  function factorial(k) { return k <= 1 ? 1 : k * factorial(k - 1); }
  function comb(a, b) { return factorial(a) / (factorial(b) * factorial(a - b)); }
  function cifras(x) { return String(x).split("").reverse().map(Number); }           // unidades primero
  function entero(x) { return x % 1 === 0; }

  // ====== Formato de números (estilo Colombia: 12.345,6) ======
  var MENOS = "\u2212"; // signo menos tipográfico: −
  function n(x) {
    x = Math.round(x * 1e6) / 1e6;
    if (x === 0) return "0";
    var neg = x < 0, partes = String(Math.abs(x)).split(".");
    var ent = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? MENOS : "") + ent + (partes[1] ? "," + partes[1] : "");
  }
  function fijo(v, dec) { // con 'dec' cifras decimales exactas: fijo(4, 1) = "4,0"
    var s = n(Number(v.toFixed(dec)));
    if (!dec) return s;
    var p = s.split(","), d = p[1] || "";
    while (d.length < dec) d += "0";
    return p[0] + "," + d;
  }
  function par(x) { return x < 0 ? "(" + n(x) + ")" : n(x); }                         // (−3)
  function pesos(x) { return "$" + n(x); }
  function fr(a, b) {                                                                  // fracción simplificada
    if (b < 0) { a = -a; b = -b; }
    var g = mcd(a, b) || 1; a /= g; b /= g;
    if (b === 1) return n(a);
    return (a < 0 ? MENOS : "") + Math.abs(a) + "/" + b;
  }
  function frSin(a, b) { return a + "/" + b; }                                         // tal cual, sin simplificar
  function frSimple(maxDen) { var b = al(2, maxDen), a; do { a = al(1, b - 1); } while (mcd(a, b) !== 1); return [a, b]; }
  var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
  function sup(k) { return String(k).replace(/-/g, "⁻").replace(/\d/g, function (d) { return SUP[d]; }); }
  function sub(k) { return String(k).replace(/\d/g, function (d) { return SUB[d]; }); }
  // expr([[3, "x"], [-2, "y"], [5, ""]]) → "3x − 2y + 5"
  function expr(terminos) {
    var s = "";
    terminos.forEach(function (t) {
      var c = t[0], lit = t[1] || "";
      if (c === 0) return;
      var abs = Math.abs(c), cuerpo = (abs === 1 && lit ? "" : n(abs)) + lit;
      if (!s) s = (c < 0 ? MENOS : "") + cuerpo;
      else s += (c < 0 ? " " + MENOS + " " : " + ") + cuerpo;
    });
    return s || "0";
  }
  function potx(e) { return e === 0 ? "" : e === 1 ? "x" : "x" + sup(e); }
  // poli([1, -5, 6]) → "x² − 5x + 6" (el primer número es el coeficiente de mayor grado)
  function poli(coefs) { var g = coefs.length - 1; return expr(coefs.map(function (c, i) { return [c, potx(g - i)]; })); }
  function mono(c, lit) { return expr([[c, lit]]); }
  function binomio(p) { return p === 0 ? "x" : "(x " + (p > 0 ? "+ " : MENOS + " ") + Math.abs(p) + ")"; } // (x + p)
  function sinParentesis(s) { return s.replace(/^\(|\)$/g, ""); }
  // (x + p)(x + q), siempre en el mismo orden para que dos iguales se reconozcan
  function fact(p, q) {
    if (p === q) return (p === 0 ? "x" : binomio(p)) + "²";
    var a = Math.max(p, q), b = Math.min(p, q);
    if (a === 0) return "x" + binomio(b);
    if (b === 0) return "x" + binomio(a);
    return binomio(a) + binomio(b);
  }
  function kpi(k) { return k === 1 ? "π" : n(k) + "π"; }                              // 9π
  function rad(k, m) { return (k === 1 ? "" : n(k)) + "√" + m; }                       // 5√2
  function raiz(N) { var r = Math.round(Math.sqrt(N)); return r * r === N ? n(r) : "√" + N; }
  function repetir(x, veces, sep) { var l = []; for (var i = 0; i < veces; i++) l.push(x); return l.join(sep); }
  function cant(k, sing, plur) { return k + " " + (k === 1 ? sing : plur); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function listaY(l) { return l.length === 1 ? l[0] : l.slice(0, -1).join(", ") + " y " + l[l.length - 1]; }

  // ====== Números en palabras (hasta 999.999) ======
  var UNI = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece",
    "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés",
    "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
  var DEC = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  var CEN = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
  function palabras(k) {
    if (k < 30) return UNI[k];
    if (k < 100) return DEC[Math.floor(k / 10)] + (k % 10 ? " y " + UNI[k % 10] : "");
    if (k === 100) return "cien";
    return CEN[Math.floor(k / 100)] + (k % 100 ? " " + palabras(k % 100) : "");
  }
  function palabrasMil(k) {
    var miles = Math.floor(k / 1000), resto = k % 1000, s = "";
    if (miles) s = miles === 1 ? "mil" : palabras(miles).replace(/veintiuno$/, "veintiún").replace(/uno$/, "un") + " mil";
    if (resto) s += (s ? " " : "") + palabras(resto);
    return s || "cero";
  }

  // ====== Ayudas para explicar ======
  var COL = ["Unidades", "Decenas", "Centenas", "Unidades de mil"];
  function explicarSuma(a, b) {
    var A = cifras(a), B = cifras(b), lleva = 0, pasos = [], largo = Math.max(A.length, B.length);
    for (var i = 0; i < largo; i++) {
      var x = A[i] || 0, y = B[i] || 0, s = x + y + lleva;
      var t = COL[i] + ": " + x + " + " + y + (lleva ? " + 1 (que llevabas)" : "") + " = " + s;
      if (s >= 10 && i < largo - 1) { t += ", escribes " + (s % 10) + " y llevas 1"; lleva = 1; } else lleva = 0;
      pasos.push(t);
    }
    return pasos.join(". ") + ". Resultado: " + n(a + b) + ".";
  }
  function sinLlevar(a, b) { // error típico: sumar cada columna sin llevar
    var A = cifras(a), B = cifras(b), r = 0;
    for (var i = 0; i < Math.max(A.length, B.length); i++) r += ((A[i] || 0) + (B[i] || 0)) % 10 * Math.pow(10, i);
    return r;
  }
  function restaAlReves(a, b) { // error típico: en cada columna restar el menor del mayor
    var A = cifras(a), B = cifras(b), r = 0;
    for (var i = 0; i < A.length; i++) r += Math.abs((A[i] || 0) - (B[i] || 0)) * Math.pow(10, i);
    return r;
  }
  function tabla(a, b) {
    var l = []; for (var i = 1; i <= b; i++) l.push(a * i);
    return "Tabla del " + a + ": " + l.join(", ") + ". Entonces " + a + " × " + b + " = " + (a * b) + ".";
  }
  // Cuatro números parecidos; se pregunta por el mayor o el menor
  function compararNumeros(digitos) {
    var min = Math.pow(10, digitos - 1), max = Math.pow(10, digitos) - 1;
    var base = al(min, max), s = String(base).split(""), nums = [base], intentos = 0;
    while (nums.length < 4 && intentos++ < 80) {
      var c = s.slice(), i = al(0, c.length - 1), j = al(0, c.length - 1);
      if (Math.random() < 0.5) { var t = c[i]; c[i] = c[j]; c[j] = t; } else c[i] = String(al(0, 9));
      if (c[0] === "0") continue;
      var x = Number(c.join(""));
      if (nums.indexOf(x) < 0) nums.push(x);
    }
    while (nums.length < 4) { var y = al(min, max); if (nums.indexOf(y) < 0) nums.push(y); }
    var mayor = Math.random() < 0.5, orden = nums.slice().sort(numerico), r = mayor ? orden[3] : orden[0];
    return P("¿Cuál de estos números es el " + (mayor ? "mayor" : "menor") + "?", r, nums.filter(function (x) { return x !== r; }),
      "Se comparan las cifras de izquierda a derecha. De menor a mayor: " + orden.map(n).join(", ") + ". El " + (mayor ? "mayor" : "menor") + " es " + n(r) + ".");
  }

  // ====== Armar la pregunta ======
  function fmt(x) { return typeof x === "number" ? n(x) : String(x); }
  function P(p, r, m, e) { return { p: p, r: fmt(r), m: m.map(fmt), e: e }; }
  function valido(s) { return typeof s === "string" && s.length > 0 && !/NaN|undefined|Infinity|null/.test(s); }
  function agregar(malas, txt, r, sinNegativos) {
    if (!valido(txt) || txt === r || malas.indexOf(txt) >= 0) return;
    if (sinNegativos && txt.indexOf(MENOS) >= 0 && r.indexOf(MENOS) < 0) return;
    malas.push(txt);
  }
  // Si faltan opciones y la respuesta tiene un número, usa números cercanos (conserva "$", "cm", etc.)
  function rellenar(r, malas, sinNegativos) {
    var m = /^(.*?)(−?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(.*)$/.exec(r);
    if (!m) return;
    var dec = m[4] ? m[4].length : 0;
    var valor = parseFloat((m[2] ? "-" : "") + m[3].replace(/\./g, "") + (dec ? "." + m[4] : ""));
    var paso = dec ? Math.pow(10, -dec) : 1, abs = Math.abs(valor);
    if (!dec) while (paso * 10 <= abs && abs % (paso * 10) === 0 && paso < 1000) paso *= 10;
    [1, -1, 2, -2, 3, 10, -10].forEach(function (k) {
      var v = valor + k * paso;
      if (valor >= 0 && v < 0) return;
      agregar(malas, m[1] + fijo(v, dec) + m[5], r, sinNegativos);
    });
  }
  function armar(tema) {
    // Tema escrito a mano por el docente: se elige una de sus preguntas
    if (tema.preguntas) {
      var pp = uno(tema.preguntas);
      return { text: pp.text, correct: pp.correct, options: mezclar([pp.correct].concat(pp.malas)), why: pp.why };
    }
    var sinNegativos = tema.grado <= 6;
    for (var intento = 0; intento < 30; intento++) {
      var q = tema.crear(), malas = [];
      q.m.forEach(function (x) { agregar(malas, x, q.r, sinNegativos); });
      if (malas.length < 3) rellenar(q.r, malas, sinNegativos);
      if (malas.length >= 3 && valido(q.r) && valido(q.p) && valido(q.e)) {
        return { text: q.p, correct: q.r, options: mezclar([q.r].concat(malas.slice(0, 3))), why: q.e };
      }
    }
    throw new Error("El tema «" + tema.nombre + "» no logró armar una pregunta con 4 opciones distintas.");
  }

  // =====================================================================
  // ====== 1° ======
  // =====================================================================
  var G1 = [
    { id: "contar", nombre: "Contar y comparar", desc: "Números hasta 100", crear: variantes(
      function () {
        var k = al(3, 12), c = uno([["🍎", "manzanas", "Cuántas"], ["⭐", "estrellas", "Cuántas"], ["🐟", "peces", "Cuántos"], ["🎈", "globos", "Cuántos"]]);
        var dib = ""; for (var i = 1; i <= k; i++) dib += c[0] + (i % 5 === 0 && i < k ? " " : "");
        var cincos = Math.floor(k / 5), resto = k % 5;
        var e = k < 5 ? "Cuenta uno por uno: hay " + k + "."
          : "Agrupa de 5 en 5: " + (cincos === 2 ? "5 + 5" : "5") + (resto ? " + " + resto : "") + " = " + k + ".";
        return P("¿" + c[2] + " " + c[1] + " hay?\n" + dib, k, [k - 1, k + 1, k + 2], e);
      },
      function () {
        var k = al(10, 98);
        if (Math.random() < 0.5) return P("¿Qué número va después del " + k + "?", k + 1, [k - 1, k + 10, k + 2], "Después del " + k + " viene el " + (k + 1) + ": se cuenta uno más.");
        return P("¿Qué número va antes del " + k + "?", k - 1, [k + 1, k - 10, k - 2], "Antes del " + k + " está el " + (k - 1) + ": se cuenta uno menos.");
      },
      function () { return compararNumeros(2); },
      function () {
        var d = al(1, 9), u = al(1, 9), k = d * 10 + u;
        if (Math.random() < 0.5) return P("¿Cuántas decenas tiene el número " + k + "?", d, [u, k, d + u], k + " tiene " + cant(d, "decena", "decenas") + " y " + cant(u, "unidad", "unidades") + ": " + k + " = " + (d * 10) + " + " + u + ".");
        return P("¿Qué número tiene " + cant(d, "decena", "decenas") + " y " + cant(u, "unidad", "unidades") + "?", k, [u * 10 + d, d + u, d * 100 + u], cant(d, "decena", "decenas") + " son " + (d * 10) + ", y " + (d * 10) + " + " + u + " = " + k + ".");
      }
    ) },
    { id: "sumas", nombre: "Sumas", desc: "Juntar y agregar", crear: variantes(
      function () {
        var a = al(2, 12), b = al(1, 20 - a), s = a + b;
        var e = a < 10 && s > 10
          ? "Completa el 10: " + a + " + " + (10 - a) + " = 10, y te faltan " + (s - 10) + ". Entonces 10 + " + (s - 10) + " = " + s + "."
          : "Desde el " + a + " cuenta " + b + " más y llegas a " + s + ".";
        return P("¿Cuánto es " + a + " + " + b + "?", s, [s - 1, s + 1, Math.abs(a - b)], e);
      },
      function () {
        var ta = al(1, 7), tb = al(1, 8 - ta), ua = al(0, 5), ub = al(0, 9 - ua), a = ta * 10 + ua, b = tb * 10 + ub, s = a + b;
        return P("¿Cuánto es " + a + " + " + b + "?", s, [s + 10, s - 10, s + 1],
          "Suma por partes. Decenas: " + (ta * 10) + " + " + (tb * 10) + " = " + ((ta + tb) * 10) + ". Unidades: " + ua + " + " + ub + " = " + (ua + ub) + ". Total: " + s + ".");
      },
      function () {
        var a = al(3, 12), b = al(2, 20 - a), s = a + b;
        var t = uno([
          "Tienes " + a + " globos y te regalan " + b + " más. ¿Cuántos globos tienes ahora?",
          "En un árbol hay " + a + " pájaros y llegan " + b + " más. ¿Cuántos pájaros hay?",
          "Ana tiene " + a + " colores y Luis tiene " + b + ". ¿Cuántos colores tienen entre los dos?"
        ]);
        return P(t, s, [s - 1, s + 1, Math.abs(a - b)], "Se juntan las dos cantidades: " + a + " + " + b + " = " + s + ".");
      }
    ) },
    { id: "restas", nombre: "Restas", desc: "Quitar y comparar", crear: variantes(
      function () {
        var a = al(6, 20), b = al(1, a - 1), d = a - b;
        return P("¿Cuánto es " + a + " − " + b + "?", d, [d + 1, d - 1, a + b], "Piensa cuánto le falta al " + b + " para llegar al " + a + ": le faltan " + d + ". Entonces " + a + " − " + b + " = " + d + ".");
      },
      function () {
        var ta = al(2, 9), tb = al(1, ta - 1), ua = al(1, 9), ub = al(0, ua), a = ta * 10 + ua, b = tb * 10 + ub, d = a - b;
        return P("¿Cuánto es " + a + " − " + b + "?", d, [d + 10, d - 10, a + b],
          "Resta por partes. Decenas: " + (ta * 10) + " − " + (tb * 10) + " = " + ((ta - tb) * 10) + ". Unidades: " + ua + " − " + ub + " = " + (ua - ub) + ". Total: " + d + ".");
      },
      function () {
        var a = al(6, 20), b = al(2, a - 2), d = a - b;
        var t = uno([
          ["Tenías " + a + " dulces y te comiste " + b + ". ¿Cuántos dulces te quedan?", "Se quita: "],
          ["En el bus iban " + a + " personas y se bajaron " + b + ". ¿Cuántas personas quedaron?", "Se quita: "],
          ["Pedro tiene " + a + " canicas y Sara tiene " + b + ". ¿Cuántas canicas más tiene Pedro que Sara?", "La diferencia es "]
        ]);
        return P(t[0], d, [d + 1, d - 1, a + b], t[1] + a + " − " + b + " = " + d + ".");
      }
    ) },
    { id: "figuras", nombre: "Figuras y secuencias", desc: "Formas y patrones", crear: variantes(
      function () {
        var q = uno([
          ["¿Qué figura tiene 3 lados?", "Triángulo", ["Cuadrado", "Círculo", "Rectángulo"], "El triángulo tiene 3 lados y 3 esquinas."],
          ["¿Qué figura es redonda y no tiene esquinas?", "Círculo", ["Triángulo", "Cuadrado", "Rectángulo"], "El círculo es redondo: no tiene lados rectos ni esquinas."],
          ["¿Qué figura tiene 4 lados iguales?", "Cuadrado", ["Triángulo", "Círculo", "Pentágono"], "El cuadrado tiene 4 lados del mismo tamaño."],
          ["¿Cuántas esquinas tiene un triángulo?", "3", ["4", "2", "5"], "Un triángulo tiene 3 lados y 3 esquinas."],
          ["¿Cuántos lados tiene un cuadrado?", "4", ["3", "5", "6"], "El cuadrado tiene 4 lados iguales."],
          ["¿Cuántos lados tiene un rectángulo?", "4", ["3", "2", "6"], "El rectángulo tiene 4 lados: dos largos y dos cortos."],
          ["¿Qué forma tiene una moneda?", "Círculo", ["Cuadrado", "Triángulo", "Rectángulo"], "Las monedas son redondas: tienen forma de círculo."],
          ["¿Qué forma tiene una puerta?", "Rectángulo", ["Círculo", "Triángulo", "Pentágono"], "Una puerta tiene 4 lados: dos largos y dos cortos. Es un rectángulo."]
        ]);
        return P(q[0], q[1], q[2], q[3]);
      },
      function () {
        var paso = uno([1, 2, 5, 10, -1, -2]);
        var ini = paso === 5 ? 5 * al(0, 10) : paso === 10 ? al(1, 9) + 10 * al(0, 4) : paso < 0 ? al(12, 40) : al(1, 40);
        var serie = [ini, ini + paso, ini + 2 * paso, ini + 3 * paso], sig = ini + 4 * paso;
        var e = paso > 0 ? "Cada número aumenta de " + paso + " en " + paso + ": " + serie[3] + " + " + paso + " = " + sig + "."
          : "Cada número disminuye de " + (-paso) + " en " + (-paso) + ": " + serie[3] + " − " + (-paso) + " = " + sig + ".";
        return P("¿Qué número sigue?\n" + serie.join(", ") + ", __", sig, [sig + paso, sig + 1, sig - 1, serie[3]], e);
      }
    ) }
  ];

  // =====================================================================
  // ====== 2° ======
  // =====================================================================
  function enPunto(h) { return (h === 1 ? "La 1" : "Las " + h) + " en punto"; }
  var G2 = [
    { id: "numeros", nombre: "Números hasta 999", desc: "Leer, escribir y valor posicional", crear: variantes(
      function () {
        var k = al(101, 999), c = Math.floor(k / 100), d = Math.floor(k / 10) % 10, u = k % 10;
        return P("¿Cómo se escribe con números «" + palabras(k) + "»?", k, [c * 100 + u * 10 + d, d * 100 + c * 10 + u, u * 100 + d * 10 + c, k + 10],
          "«" + cap(palabras(k)) + "» son " + cant(c, "centena", "centenas") + ", " + cant(d, "decena", "decenas") + " y " + cant(u, "unidad", "unidades") + ": " + k + ".");
      },
      function () {
        var ds = mezclar(rango(1, 9)).slice(0, 3), k = ds[0] * 100 + ds[1] * 10 + ds[2], pos = al(0, 2), d = ds[2 - pos];
        var valores = [d, d * 10, d * 100, d * 1000], nombres = ["unidades", "decenas", "centenas"];
        return P("En el número " + k + ", ¿cuánto vale el " + d + "?", valores[pos], valores.filter(function (v, i) { return i !== pos; }),
          "En " + k + " el " + d + " está en las " + nombres[pos] + ", así que vale " + n(valores[pos]) + ".");
      },
      function () {
        var c = al(1, 9), d = al(0, 9), u = al(1, 9), k = c * 100 + d * 10 + u;
        return P("¿Qué número tiene " + cant(c, "centena", "centenas") + ", " + cant(d, "decena", "decenas") + " y " + cant(u, "unidad", "unidades") + "?", k,
          [u * 100 + d * 10 + c, c * 100 + u * 10 + d, c * 1000 + d * 10 + u], (c * 100) + " + " + (d * 10) + " + " + u + " = " + k + ".");
      },
      function () { return compararNumeros(3); }
    ) },
    { id: "llevar", nombre: "Suma y resta llevando", desc: "Llevar y pedir prestado", crear: variantes(
      function () {
        var a, b;
        do { a = al(15, 499); b = al(15, 499); } while ((a % 10) + (b % 10) < 10 && (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) < 10);
        var s = a + b;
        return P("¿Cuánto es " + a + " + " + b + "?", s, [sinLlevar(a, b), s + 10, s - 1], explicarSuma(a, b));
      },
      function () {
        var a, b;
        do { a = al(30, 999); b = al(11, a - 5); } while ((a % 10) >= (b % 10) && (Math.floor(a / 10) % 10) >= (Math.floor(b / 10) % 10));
        var d = a - b;
        return P("¿Cuánto es " + a + " − " + b + "?", d, [restaAlReves(a, b), d + 10, d - 10],
          "Cuando la cifra de arriba es menor, pides prestada una decena (o una centena). Compruébalo sumando: " + b + " + " + d + " = " + a + ".");
      }
    ) },
    { id: "multiplicar", nombre: "Empezar a multiplicar", desc: "Sumas repetidas y tablas del 2, 3, 4, 5 y 10", crear: variantes(
      function () {
        var r = al(2, 5), m = al(3, 9), sumandos = []; for (var i = 0; i < r; i++) sumandos.push(m);
        return P("¿Qué multiplicación es igual a " + sumandos.join(" + ") + "?", r + " × " + m,
          [m + " × " + m, r + " + " + m, (r + 1) + " × " + m, r + " × " + (m + 1)],
          "Se suma " + cant(r, "vez", "veces") + " el " + m + ": eso es " + r + " × " + m + " = " + (r * m) + ".");
      },
      function () { var a = uno([2, 3, 4, 5, 10]), b = al(1, 10); return P("¿Cuánto es " + a + " × " + b + "?", a * b, [a * (b + 1), a * (b - 1), a + b], tabla(a, b)); },
      function () {
        var c = uno([
          function () { var r = al(2, 5), m = al(2, 6); return ["Hay " + r + " cajas con " + m + " lápices cada una. ¿Cuántos lápices hay en total?", r, m]; },
          function () { var r = al(2, 5); return ["Un carro tiene 4 ruedas. ¿Cuántas ruedas tienen " + r + " carros?", r, 4]; },
          function () { var r = al(2, 4); return ["Una araña tiene 8 patas. ¿Cuántas patas tienen " + r + " arañas?", r, 8]; },
          function () { var r = al(2, 6), m = al(3, 6); return ["En cada mesa se sientan " + m + " niños. ¿Cuántos niños caben en " + r + " mesas?", r, m]; }
        ])();
        var r = c[1], m = c[2];
        return P(c[0], r * m, [r + m, r * m + m, r * m - 1], "Son " + r + " grupos de " + m + ": " + r + " × " + m + " = " + (r * m) + ".");
      }
    ) },
    { id: "reloj", nombre: "Reloj, dinero y mitades", desc: "Horas, pesos, mitad y doble", crear: variantes(
      function () {
        var q = uno([
          ["¿Cuántos minutos tiene una hora?", "60", ["100", "30", "24"], "Una hora tiene 60 minutos."],
          ["¿Cuántas horas tiene un día?", "24", ["12", "60", "7"], "Un día completo tiene 24 horas."],
          ["¿Cuántos días tiene una semana?", "7", ["5", "10", "30"], "La semana tiene 7 días: de lunes a domingo."],
          ["Media hora son…", "30 minutos", ["50 minutos", "15 minutos", "60 minutos"], "Una hora tiene 60 minutos y la mitad de 60 es 30."],
          ["¿Cuántos meses tiene un año?", "12", ["10", "7", "24"], "El año tiene 12 meses: de enero a diciembre."]
        ]);
        return P(q[0], q[1], q[2], q[3]);
      },
      function () {
        var h = al(1, 7), mas = al(1, 3), f = h + mas;
        var malas = [f + 1, f - 1 !== h ? f - 1 : null, h - mas > 0 ? h - mas : null, h, f + 2].filter(function (x) { return x !== null; }).map(enPunto);
        return P((h === 1 ? "Es la 1 en punto" : "Son las " + h + " en punto") + ". ¿Qué hora será dentro de " + cant(mas, "hora", "horas") + "?", enPunto(f), malas,
          "Desde las " + h + " se cuentan " + mas + " más: " + h + " + " + mas + " = " + f + ".");
      },
      function () {
        var tipos = [100, 200, 500, 1000], i = al(0, 2), j = al(i + 1, 3), c1 = tipos[i], c2 = tipos[j], n1 = al(1, 4), n2 = al(1, 3), t = n1 * c1 + n2 * c2;
        var monedas = function (v, k) { return k + " " + (k === 1 ? "moneda" : "monedas") + " de " + pesos(v); };
        return P("Tienes " + monedas(c1, n1) + " y " + monedas(c2, n2) + ". ¿Cuánto dinero tienes?", pesos(t), [pesos(c1 + c2), pesos(t + c1), pesos(t - c1)],
          n1 + " × " + pesos(c1) + " = " + pesos(n1 * c1) + " y " + n2 + " × " + pesos(c2) + " = " + pesos(n2 * c2) + ". En total: " + pesos(t) + ".");
      },
      function () {
        var paga = uno([1000, 2000]), precio = paga === 1000 ? al(1, 9) * 100 : al(11, 19) * 100, r = paga - precio;
        return P("Compras un dulce de " + pesos(precio) + " y pagas con " + (paga === 1000 ? "una moneda" : "un billete") + " de " + pesos(paga) + ". ¿Cuánto te devuelven?", pesos(r),
          [pesos(precio), pesos(r + 100), r > 100 ? pesos(r - 100) : null, pesos(paga + precio)], "Se resta: " + pesos(paga) + " − " + pesos(precio) + " = " + pesos(r) + ".");
      },
      function () {
        if (Math.random() < 0.5) { var k = 2 * al(2, 20); return P("¿Cuál es la mitad de " + k + "?", k / 2, [k * 2, k / 2 + 1, k - 2], "La mitad es repartir en 2 partes iguales: " + (k / 2) + " + " + (k / 2) + " = " + k + "."); }
        var m = al(2, 25); return P("¿Cuál es el doble de " + m + "?", 2 * m, [m + 2, 3 * m, 2 * m + 1], "El doble es sumar el número dos veces: " + m + " + " + m + " = " + (2 * m) + ".");
      }
    ) }
  ];

  // =====================================================================
  // ====== 3° ======
  // =====================================================================
  var G3 = [
    { id: "tablas", nombre: "Tablas de multiplicar", desc: "Del 2 al 10", crear: variantes(
      function () { var a = al(2, 10), b = al(2, 10); return P("¿Cuánto es " + a + " × " + b + "?", a * b, [a * (b + 1), a * (b - 1), (a + 1) * b, a + b], tabla(a, b)); },
      function () { var a = al(2, 9), b = al(2, 10), r = a * b; return P("¿Qué número falta?\n" + a + " × __ = " + r, b, [b + 1, b - 1, r - a], tabla(a, b)); },
      function () { var p = al(3, 9), k = al(3, 9); return P("Un paquete trae " + p + " galletas. ¿Cuántas galletas hay en " + k + " paquetes?", p * k, [p + k, p * k + p, p * (k - 1)], k + " paquetes de " + p + ": " + k + " × " + p + " = " + (p * k) + "."); }
    ) },
    { id: "division", nombre: "División", desc: "Repartir en partes iguales", crear: variantes(
      function () { var d = al(2, 9), q = al(2, 10), D = d * q; return P("¿Cuánto es " + D + " ÷ " + d + "?", q, [q + 1, q - 1, D - d], D + " ÷ " + d + " = " + q + " porque " + d + " × " + q + " = " + D + "."); },
      function () {
        var d = al(2, 8), q = al(2, 9), D = d * q;
        var t = uno([
          "Hay " + D + " dulces para repartir por igual entre " + d + " niños. ¿Cuántos dulces le tocan a cada uno?",
          "Se acomodan " + D + " libros en " + d + " estantes, con la misma cantidad en cada uno. ¿Cuántos libros quedan en cada estante?",
          D + " estudiantes se organizan en " + d + " grupos iguales. ¿Cuántos estudiantes hay en cada grupo?"
        ]);
        return P(t, q, [q + 1, D - d, d], "Repartir es dividir: " + D + " ÷ " + d + " = " + q + ", porque " + d + " × " + q + " = " + D + ".");
      },
      function () {
        var d = al(3, 9), q = al(2, 9), res = al(1, d - 1), D = d * q + res;
        return P("Repartes " + D + " canicas entre " + d + " amigos, a todos por igual. ¿Cuántas canicas sobran?", res, [q, res + 1, d - res],
          d + " × " + q + " = " + (d * q) + " y de " + (d * q) + " a " + D + " faltan " + res + ". A cada uno le tocan " + q + " y sobran " + res + ".");
      }
    ) },
    { id: "fracciones", nombre: "Fracciones sencillas", desc: "Mitades, tercios y cuartos", crear: variantes(
      function () {
        var p = uno([[2, "la mitad"], [3, "la tercera parte"], [4, "la cuarta parte"], [5, "la quinta parte"]]), q = al(2, 9), k = p[0] * q;
        return P("¿Cuánto es " + p[1] + " de " + k + "?", q, [k - p[0], q + 1, q - 1, p[0] !== 2 && k % 2 === 0 ? k / 2 : null],
          "Se divide en " + p[0] + " partes iguales: " + k + " ÷ " + p[0] + " = " + q + ".");
      },
      function () {
        var den = uno([3, 4, 5, 6, 8]), num; do { num = al(1, den - 1); } while (mcd(num, den) !== 1);
        var cosa = uno([["Una pizza se parte en " + den + " pedazos iguales", "la pizza"], ["Una chocolatina tiene " + den + " cuadritos iguales", "la chocolatina"], ["Una torta se corta en " + den + " porciones iguales", "la torta"]]);
        return P(cosa[0] + " y te comes " + num + ". ¿Qué fracción de " + cosa[1] + " te comiste?", frSin(num, den),
          [frSin(den - num, den), frSin(den, num), frSin(num, den - num)], cosa[1].replace(/^la/, "La") + " tiene " + den + " partes iguales (denominador) y te comiste " + num + " (numerador): " + frSin(num, den) + ".");
      },
      function () {
        var dens = mezclar([2, 3, 4, 5, 6, 8, 10]).slice(0, 4), mayor = Math.random() < 0.5, orden = dens.slice().sort(numerico), r = mayor ? orden[0] : orden[3];
        return P("¿Cuál fracción es la más " + (mayor ? "grande" : "pequeña") + "?", "1/" + r, dens.filter(function (d) { return d !== r; }).map(function (d) { return "1/" + d; }),
          "Entre más partes se divide la unidad, más pequeña es cada parte. Por eso 1/" + orden[0] + " es la más grande y 1/" + orden[3] + " la más pequeña.");
      }
    ) },
    { id: "medidas", nombre: "Perímetro y medidas", desc: "Contorno, metros, horas y kilos", crear: variantes(
      function () {
        var l = al(4, 15), a = al(2, l - 1), p = 2 * (l + a);
        return P("Un rectángulo mide " + l + " cm de largo y " + a + " cm de ancho. ¿Cuál es su perímetro?", p + " cm", [(l + a) + " cm", (l * a) + " cm", (2 * l + a) + " cm"],
          "El perímetro es la suma de todos los lados: " + l + " + " + a + " + " + l + " + " + a + " = " + p + " cm.");
      },
      function () { var s = al(2, 12); return P("Un cuadrado tiene lados de " + s + " cm. ¿Cuál es su perímetro?", 4 * s + " cm", [2 * s + " cm", s * s + " cm", (s + 4) + " cm"], "El cuadrado tiene 4 lados iguales: 4 × " + s + " = " + (4 * s) + " cm."); },
      function () {
        var a = al(3, 9), b = al(3, 9), c = al(3, 9), p = a + b + c;
        return P("Un triángulo tiene lados de " + a + " cm, " + b + " cm y " + c + " cm. ¿Cuál es su perímetro?", p + " cm", [(a + b) + " cm", (p + 1) + " cm", (a * b) + " cm"], "Se suman los tres lados: " + a + " + " + b + " + " + c + " = " + p + " cm.");
      },
      function () {
        var q = uno([
          function () { var k = al(2, 9); return ["¿Cuántos centímetros hay en " + k + " metros?", k * 100, [k * 10, k * 1000, k + 100], "Un metro tiene 100 cm: " + k + " × 100 = " + n(k * 100) + " cm."]; },
          function () { var k = al(2, 5); return ["¿Cuántos minutos hay en " + k + " horas?", k * 60, [k * 100, k * 30, k + 60], "Una hora tiene 60 minutos: " + k + " × 60 = " + (k * 60) + "."]; },
          function () { var k = al(2, 9); return ["¿Cuántos gramos hay en " + k + " kilogramos?", k * 1000, [k * 100, k * 10, k * 10000], "Un kilogramo tiene 1.000 gramos: " + k + " × 1.000 = " + n(k * 1000) + "."]; }
        ])();
        return P(q[0], q[1], q[2], q[3]);
      }
    ) },
    { id: "datos", nombre: "Tablas de datos", desc: "Leer encuestas y conteos", crear: function () {
      var t = uno([["Fruta favorita", ["Mango", "Banano", "Fresa", "Uva", "Piña"]], ["Deporte favorito", ["Fútbol", "Baloncesto", "Voleibol", "Natación", "Ciclismo"]], ["Mascota favorita", ["Perro", "Gato", "Conejo", "Loro", "Pez"]]]);
      var cats = mezclar(t[1]).slice(0, 4), vals = mezclar(rango(2, 12)).slice(0, 4);
      var tab = t[0] + " en un salón:\n" + cats.map(function (c, i) { return c + ": " + vals[i]; }).join(" · ");
      var tipo = al(1, 3);
      if (tipo === 1) {
        var im = vals.indexOf(Math.max.apply(null, vals));
        return P(tab + "\n¿Cuál eligieron más estudiantes?", cats[im], cats.filter(function (c, i) { return i !== im; }), cats[im] + " tiene el número más alto: " + vals[im] + ".");
      }
      if (tipo === 2) { var s = suma(vals); return P(tab + "\n¿Cuántos estudiantes votaron en total?", s, [s - 1, s + 1, s + 10], "Se suman todos: " + vals.join(" + ") + " = " + s + "."); }
      var i = vals[0] > vals[1] ? 0 : 1, j = 1 - i, d = vals[i] - vals[j];
      return P(tab + "\n¿Cuántos estudiantes más eligieron " + cats[i].toLowerCase() + " que " + cats[j].toLowerCase() + "?", d, [vals[i] + vals[j], d + 1, vals[i]], "Se restan: " + vals[i] + " − " + vals[j] + " = " + d + ".");
    } }
  ];

  // =====================================================================
  // ====== 4° ======
  // =====================================================================
  var LUGAR = ["unidades", "decenas", "centenas", "unidades de mil", "decenas de mil", "centenas de mil"];
  var G4 = [
    { id: "grandes", nombre: "Números grandes", desc: "Valor posicional, redondeo y lectura", crear: variantes(
      function () {
        var ds = mezclar(rango(0, 9)); if (ds[0] === 0) ds.push(ds.shift());
        ds = ds.slice(0, 6);
        var k = Number(ds.join("")), pos, d;
        do { pos = al(1, 5); d = ds[5 - pos]; } while (d === 0);
        var v = function (p) { return d * Math.pow(10, p); };
        return P("En el número " + n(k) + ", ¿cuánto vale el " + d + "?", v(pos), [v(pos - 1), v(pos + 1), pos >= 2 ? v(pos - 2) : v(pos + 2)],
          "En " + n(k) + " el " + d + " está en las " + LUGAR[pos] + ": vale " + d + " × " + n(Math.pow(10, pos)) + " = " + n(v(pos)) + ".");
      },
      function () {
        var lugar = uno([[10, "decena"], [100, "centena"], [1000, "unidad de mil"]]), paso = lugar[0], k;
        do { k = al(1001, 99999); } while (k % paso === 0);
        var r = Math.round(k / paso) * paso, abajo = Math.floor(k / paso) * paso, otro = r === abajo ? abajo + paso : abajo;
        var cifra = Math.floor(k / (paso / 10)) % 10;
        return P("Redondea " + n(k) + " a la " + lugar[1] + " más cercana.", r, [otro, Math.round(k / (paso / 10)) * (paso / 10), Math.round(k / (paso * 10)) * paso * 10, r + paso],
          "Se mira la cifra que sigue a la derecha (" + cifra + "). Como es " + (cifra >= 5 ? "5 o más, se sube" : "menor que 5, se deja igual") + ": " + n(r) + ".");
      },
      function () { return compararNumeros(al(5, 6)); },
      function () {
        var miles = al(10, 999), resto = Math.random() < 0.5 ? al(1, 99) : al(100, 999), k = miles * 1000 + resto;
        var revRes = (resto % 10) * 100 + (Math.floor(resto / 10) % 10) * 10 + Math.floor(resto / 100);
        return P("¿Cómo se escribe con números «" + palabrasMil(k) + "»?", k, [miles * 10000 + resto, Number(String(miles) + String(resto)), miles * 1000 + revRes, k + 1000],
          "Primero los miles (" + n(miles) + ") y luego tres cifras para lo que sigue (" + String(resto + 1000).slice(1) + "): " + n(k) + ".");
      }
    ) },
    { id: "operaciones", nombre: "Multiplicar y dividir", desc: "Varias cifras", crear: variantes(
      function () {
        var a = al(12, 99), b = al(3, 9), r = a * b, d = Math.floor(a / 10), u = a % 10;
        return P("¿Cuánto es " + a + " × " + b + "?", r, [Number(String(d * b) + String(u * b)), r + 10, r - b, r + a],
          a + " × " + b + " = " + (d * 10) + " × " + b + " + " + u + " × " + b + " = " + (d * 10 * b) + " + " + (u * b) + " = " + n(r) + ".");
      },
      function () {
        var a = al(11, 49), b = al(11, 29), r = a * b, bd = Math.floor(b / 10), bu = b % 10;
        return P("¿Cuánto es " + a + " × " + b + "?", r, [a * bu + a * bd, r + 10, r - a, r + 100],
          a + " × " + b + " = " + a + " × " + (bd * 10) + " + " + a + " × " + bu + " = " + n(a * bd * 10) + " + " + n(a * bu) + " = " + n(r) + ".");
      },
      function () { var d = al(2, 9), q = al(12, 99), D = d * q; return P("¿Cuánto es " + n(D) + " ÷ " + d + "?", q, [q + 10, q - 10, q + 1], n(D) + " ÷ " + d + " = " + q + " porque " + d + " × " + q + " = " + n(D) + "."); },
      function () {
        var t = uno([
          function () { var a = al(25, 60), b = al(3, 9); return ["Un bus lleva " + a + " pasajeros. ¿Cuántos pasajeros llevan " + b + " buses?", a * b, [a + b, a * b + a, a * (b - 1)], b + " × " + a + " = " + n(a * b) + "."]; },
          function () { var a = uno([12, 24, 30]), b = al(11, 25); return ["Una caja trae " + a + " huevos. ¿Cuántos huevos hay en " + b + " cajas?", a * b, [a + b, a * b + a, a * b - 10], b + " × " + a + " = " + n(a * b) + "."]; },
          function () { var d = al(3, 8), q = al(15, 40); return ["Se reparten " + (d * q) + " cuadernos entre " + d + " salones por igual. ¿Cuántos recibe cada salón?", q, [q + 1, d * q - d, q * 2], (d * q) + " ÷ " + d + " = " + q + "."]; }
        ])();
        return P(t[0], t[1], t[2], t[3]);
      }
    ) },
    { id: "equivalentes", nombre: "Fracciones equivalentes", desc: "Amplificar, simplificar y comparar", crear: variantes(
      function () {
        var f = frSimple(6), a = f[0], b = f[1], k = al(2, 5);
        return P("¿Qué fracción es equivalente a " + a + "/" + b + "?", frSin(a * k, b * k), [frSin(a * k, b * (k + 1)), frSin(a + k, b + k), frSin(b * k, a * k), frSin(a * k, b)],
          "Si se multiplica arriba y abajo por el mismo número, la fracción no cambia: (" + a + " × " + k + ")/(" + b + " × " + k + ") = " + frSin(a * k, b * k) + ".");
      },
      function () {
        var f = frSimple(9), a = f[0], b = f[1], k = al(2, 6);
        return P("Simplifica la fracción " + frSin(a * k, b * k), frSin(a, b), [frSin(b, a), frSin(a + 1, b), frSin(a, b + 1), frSin(a * k, b)],
          "Se dividen arriba y abajo entre " + k + ": " + frSin(a * k, b * k) + " = " + frSin(a, b) + ".");
      },
      function () {
        var b = al(5, 12), nums = mezclar(rango(1, b - 1)).slice(0, 4), mayor = Math.random() < 0.5;
        var r = mayor ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
        return P("¿Cuál fracción es la " + (mayor ? "mayor" : "menor") + "?", frSin(r, b), nums.filter(function (x) { return x !== r; }).map(function (x) { return frSin(x, b); }),
          "Todas tienen el mismo denominador (" + b + "), así que es " + (mayor ? "mayor" : "menor") + " la que tiene el numerador más " + (mayor ? "grande" : "pequeño") + ": " + frSin(r, b) + ".");
      }
    ) },
    { id: "decimales", nombre: "Decimales", desc: "Décimas, centésimas y comparar", crear: variantes(
      function () {
        if (Math.random() < 0.5) {
          var k = al(2, 9);
          return P("¿Cómo se escribe «" + palabras(k) + " décimas»?", "0," + k, ["0,0" + k, String(k), "0,00" + k], "Son " + k + " partes de 10: 0," + k + ".");
        }
        var c; do { c = al(11, 99); } while (c % 10 === 0);
        return P("¿Cómo se escribe «" + palabras(c).replace(/uno$/, "una") + " centésimas»?", "0," + c, [n(c / 10), "0,0" + c, String(c)], "Son " + c + " partes de 100: 0," + c + ".");
      },
      function () {
        var a = al(2, 8), b = al(1, 9), c = al(1, 9);
        var vals = [a * 100, (a - 1) * 100 + b * 10 + c, a * 10 + b, a * 100 + c * 10]; // en milésimas
        var mayor = Math.random() < 0.5, orden = vals.slice().sort(numerico), r = mayor ? orden[3] : orden[0];
        var t = function (v) { return n(v / 1000); };
        return P("¿Cuál número es el " + (mayor ? "mayor" : "menor") + "?", t(r), vals.filter(function (v) { return v !== r; }).map(t),
          "Iguala las cifras después de la coma: " + vals.map(function (v) { return fijo(v / 1000, 3); }).join(" · ") + ". El " + (mayor ? "mayor" : "menor") + " es " + t(r) + ".");
      },
      function () {
        var A, B; do { A = al(11, 99); } while (A % 10 === 0); do { B = al(101, 999); } while (B % 10 === 0); // A en décimas, B en centésimas
        var r = (A * 10 + B) / 100, malo = Math.floor(A / 10) + Math.floor(B / 100) + ((A % 10) + (B % 100)) / 100;
        return P("¿Cuánto es " + n(A / 10) + " + " + n(B / 100) + "?", n(r), [n(malo), n(r + 1), n(r + 0.1)],
          "Alinea las comas: " + fijo(A / 10, 2) + " + " + fijo(B / 100, 2) + " = " + fijo(r, 2) + ".");
      },
      function () {
        var x = al(0, 9), a = al(1, 8);
        return P("¿Qué número está entre " + x + "," + a + " y " + x + "," + (a + 1) + "?", x + "," + a + "5", [x + "," + (a - 1) + "5", x + "," + (a + 1) + "5", x + a + ",5"],
          "Piensa en centésimas: " + x + "," + a + "0 y " + x + "," + (a + 1) + "0. En medio está " + x + "," + a + "5.");
      }
    ) },
    { id: "geometria", nombre: "Ángulos y áreas", desc: "Tipos de ángulos y área de rectángulos", crear: variantes(
      function () {
        var g = uno([al(10, 80), al(100, 170), 90, 180]), tipo = g < 90 ? "Agudo" : g === 90 ? "Recto" : g < 180 ? "Obtuso" : "Llano";
        return P("Un ángulo de " + g + "° es…", tipo, ["Agudo", "Recto", "Obtuso", "Llano"].filter(function (t) { return t !== tipo; }),
          "Agudo: menos de 90°. Recto: 90°. Obtuso: entre 90° y 180°. Llano: 180°. Por eso " + g + "° es " + tipo.toLowerCase() + ".");
      },
      function () {
        var q = uno([
          ["¿Cuántos grados mide un ángulo recto?", "90°", ["180°", "45°", "360°"], "El ángulo recto mide 90°, como la esquina de un cuaderno."],
          ["¿Cuántos grados mide una vuelta completa?", "360°", ["180°", "90°", "100°"], "Una vuelta completa mide 360°."],
          ["¿Cuántos grados mide media vuelta?", "180°", ["90°", "360°", "100°"], "Media vuelta es la mitad de 360°: 180°."]
        ]);
        return P(q[0], q[1], q[2], q[3]);
      },
      function () {
        var l = al(3, 15), a = al(2, 12);
        return P("¿Cuál es el área de un rectángulo de " + l + " cm de largo y " + a + " cm de ancho?", (l * a) + " cm²", [(2 * (l + a)) + " cm²", (l * a) + " cm", (l + a) + " cm²"],
          "Área = largo × ancho = " + l + " × " + a + " = " + (l * a) + " cm². El área se mide en unidades cuadradas.");
      },
      function () {
        var s = al(2, 12);
        return P("¿Cuál es el área de un cuadrado de " + s + " cm de lado?", (s * s) + " cm²", [(4 * s) + " cm²", (2 * s) + " cm²", (s * s) + " cm"], "Área = lado × lado = " + s + " × " + s + " = " + (s * s) + " cm².");
      }
    ) }
  ];

  // =====================================================================
  // ====== 5° ======
  // =====================================================================
  function notaSimpl(num, den) { return fr(num, den) !== frSin(num, den) ? ", que simplificada es " + fr(num, den) : ""; }
  var G5 = [
    { id: "fracciones", nombre: "Operaciones con fracciones", desc: "Sumar, restar, multiplicar y fracción de un número", crear: variantes(
      function () {
        var b = al(3, 12), a = al(1, b - 1), c = al(1, b - 1), resta = Math.random() < 0.4 && a !== c;
        if (resta && a < c) { var t = a; a = c; c = t; }
        var num = resta ? a - c : a + c, op = resta ? " − " : " + ";
        return P("¿Cuánto es " + a + "/" + b + op + c + "/" + b + "?", fr(num, b), [fr(num, 2 * b), fr(a * c, b), fr(num + 1, b), fr(resta ? a + c : Math.abs(a - c), b)],
          "Con el mismo denominador se " + (resta ? "restan" : "suman") + " solo los numeradores: " + a + op + c + " = " + num + ". Queda " + frSin(num, b) + notaSimpl(num, b) + ".");
      },
      function () {
        var b = al(2, 6), d; do { d = al(2, 6); } while (d === b);
        var a = al(1, b - 1), c = al(1, d - 1), L = mcm(b, d), A = a * L / b, C = c * L / d, resta = Math.random() < 0.4 && A !== C;
        if (resta && A < C) { var t; t = a; a = c; c = t; t = b; b = d; d = t; t = A; A = C; C = t; }
        var num = resta ? A - C : A + C, op = resta ? " − " : " + ";
        return P("¿Cuánto es " + a + "/" + b + op + c + "/" + d + "?", fr(num, L), [resta ? fr(Math.abs(a - c), Math.abs(b - d)) : fr(a + c, b + d), fr(num, b * d), fr(a * c, b * d), fr(num + 1, L)],
          "Denominador común " + L + ": " + a + "/" + b + " = " + A + "/" + L + " y " + c + "/" + d + " = " + C + "/" + L + ". Entonces " + A + "/" + L + op + C + "/" + L + " = " + frSin(num, L) + notaSimpl(num, L) + ".");
      },
      function () {
        var f = frSimple(8), a = f[0], b = f[1], q = b * al(2, 10), r = a * q / b;
        return P("¿Cuánto es " + a + "/" + b + " de " + q + "?", r, [q / b, a * q, q - a, r + a],
          a === 1 ? "Se divide entre " + b + ": " + q + " ÷ " + b + " = " + r + "." : q + " ÷ " + b + " = " + (q / b) + " (eso es 1/" + b + ") y " + (q / b) + " × " + a + " = " + r + ".");
      },
      function () {
        var f = frSimple(7), g = frSimple(7);
        return P("¿Cuánto es " + f[0] + "/" + f[1] + " × " + g[0] + "/" + g[1] + "?", fr(f[0] * g[0], f[1] * g[1]), [fr(f[0] * g[1], f[1] * g[0]), fr(f[0] + g[0], f[1] + g[1]), fr(f[0] * g[0], f[1] + g[1])],
          "Numerador por numerador y denominador por denominador: (" + f[0] + " × " + g[0] + ")/(" + f[1] + " × " + g[1] + ") = " + frSin(f[0] * g[0], f[1] * g[1]) + notaSimpl(f[0] * g[0], f[1] * g[1]) + ".");
      }
    ) },
    { id: "porcentajes", nombre: "Decimales y porcentajes", desc: "Por 10, 100 y 1.000, y porcentajes sencillos", crear: variantes(
      function () {
        var p = uno([10, 20, 25, 50, 75]), q = 20 * al(1, 15), r = p * q / 100;
        var como = { 10: "El 10 % es dividir entre 10: " + q + " ÷ 10 = " + r + ".", 20: "El 10 % es " + (q / 10) + " y el 20 % es el doble: " + r + ".",
          25: "El 25 % es la cuarta parte: " + q + " ÷ 4 = " + r + ".", 50: "El 50 % es la mitad: " + q + " ÷ 2 = " + r + ".", 75: "El 25 % es " + (q / 4) + " y el 75 % es el triple: " + r + "." };
        return P("¿Cuánto es el " + p + " % de " + q + "?", r, [q - r, p, r * 2, r + 10], como[p]);
      },
      function () {
        var X; do { X = al(101, 999); } while (X % 10 === 0);
        var x = X / 100, k = uno([10, 100, 1000]), por = Math.random() < 0.6, r = por ? x * k : x / k, lug = String(k).length - 1;
        var ceros = repetir("0", lug, "");
        return P("¿Cuánto es " + n(x) + (por ? " × " : " ÷ ") + n(k) + "?", n(r), por ? [n(r * 10), n(r / 10), n(x) + ceros] : [n(r / 10), n(r * 10), n(x * k)],
          (por ? "Multiplicar" : "Dividir") + " por " + n(k) + " corre la coma " + cant(lug, "lugar", "lugares") + " a la " + (por ? "derecha" : "izquierda") + ": " + n(r) + ".");
      },
      function () {
        var A; do { A = al(11, 99); } while (A % 10 === 0);
        var m = al(2, 9), r = A * m / 10;
        return P("¿Cuánto es " + n(A / 10) + " × " + m + "?", n(r), [A * m, n(r + 1), n(Math.floor(A / 10) * m + (A % 10) / 10)],
          "Multiplica sin la coma: " + A + " × " + m + " = " + (A * m) + ". Como " + n(A / 10) + " tiene una cifra decimal, el resultado también: " + fijo(r, 1) + (fijo(r, 1) !== n(r) ? " = " + n(r) : "") + ".");
      }
    ) },
    { id: "divisibilidad", nombre: "Múltiplos, divisores y primos", desc: "m.c.m., M.C.D. y números primos", crear: variantes(
      function () {
        var primos = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
        var comp = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93, 95];
        var desc = function (c) { var f = factorMenor(c); return c + " = " + f + " × " + (c / f); };
        if (Math.random() < 0.7) {
          var p = uno(primos), cs = mezclar(comp).slice(0, 3);
          return P("¿Cuál de estos números es primo?", p, cs, p + " solo se divide exacto entre 1 y entre " + p + ". Los otros no son primos: " + cs.map(desc).join(", ") + ".");
        }
        var c = uno(comp), ps = mezclar(primos.slice(1)).slice(0, 3);
        return P("¿Cuál de estos números NO es primo?", c, ps, c + " no es primo porque " + desc(c) + ". Los otros solo se dividen exacto entre 1 y entre sí mismos.");
      },
      function () {
        var a, b; do { a = al(3, 12); b = al(3, 15); } while (a === b || a % b === 0 || b % a === 0 || mcm(a, b) > 90);
        var m = mcm(a, b), mayor = Math.max(a, b), menor = Math.min(a, b), l = []; for (var x = mayor; x <= m; x += mayor) l.push(x);
        return P("¿Cuál es el mínimo común múltiplo (m.c.m.) de " + a + " y " + b + "?", m, [a * b, mcd(a, b), m * 2, mayor],
          "Múltiplos de " + mayor + ": " + l.join(", ") + ". El primero que también es múltiplo de " + menor + " es " + m + ".");
      },
      function () {
        var g = al(2, 9), x, y; do { x = al(1, 6); y = al(2, 7); } while (x === y || mcd(x, y) !== 1);
        var a = g * x, b = g * y;
        return P("¿Cuál es el máximo común divisor (M.C.D.) de " + a + " y " + b + "?", g, [mcm(a, b), Math.min(a, b), g * 2, 1],
          "Divisores de " + a + ": " + divisores(a).join(", ") + ". Divisores de " + b + ": " + divisores(b).join(", ") + ". El mayor que está en las dos listas es " + g + ".");
      },
      function () {
        if (Math.random() < 0.5) {
          var k = al(3, 9), m = k * al(3, 12), malos = [];
          while (malos.length < 3) { var x = k * al(2, 12) + al(1, k - 1); if (malos.indexOf(x) < 0) malos.push(x); }
          return P("¿Cuál de estos números es múltiplo de " + k + "?", m, malos, m + " = " + k + " × " + (m / k) + ", así que es múltiplo de " + k + ". Los otros no dan exacto al dividir entre " + k + ".");
        }
        var N = uno([12, 18, 20, 24, 30, 36, 40, 42, 48, 60]), d = uno(divisores(N).filter(function (v) { return v > 1 && v < N; }));
        var no = mezclar(rango(2, N - 1).filter(function (v) { return N % v !== 0; })).slice(0, 3);
        return P("¿Cuál de estos números es divisor de " + N + "?", d, no, N + " ÷ " + d + " = " + (N / d) + " exacto, así que " + d + " es divisor de " + N + ".");
      }
    ) },
    { id: "volumen", nombre: "Áreas y volumen", desc: "Triángulos, cubos y cajas", crear: variantes(
      function () {
        var b, h; do { b = al(3, 16); h = al(2, 12); } while ((b * h) % 2 !== 0);
        return P("Un triángulo tiene base de " + b + " cm y altura de " + h + " cm. ¿Cuál es su área?", (b * h / 2) + " cm²", [(b * h) + " cm²", (b + h) + " cm²", (b * h / 2) + " cm"],
          "Área del triángulo = base × altura ÷ 2 = " + b + " × " + h + " ÷ 2 = " + (b * h / 2) + " cm².");
      },
      function () {
        var s = al(2, 7);
        return P("¿Cuál es el volumen de un cubo de " + s + " cm de lado?", (s * s * s) + " cm³", [(s * s) + " cm³", (3 * s) + " cm³", (6 * s * s) + " cm³"],
          "Volumen del cubo = lado × lado × lado = " + s + " × " + s + " × " + s + " = " + (s * s * s) + " cm³.");
      },
      function () {
        var l = al(3, 10), a = al(2, 8), h = al(2, 9), v = l * a * h;
        return P("Una caja mide " + l + " cm de largo, " + a + " cm de ancho y " + h + " cm de alto. ¿Cuál es su volumen?", n(v) + " cm³", [(l + a + h) + " cm³", (l * a) + " cm³", n(2 * (l * a + l * h + a * h)) + " cm³"],
          "Volumen = largo × ancho × alto = " + l + " × " + a + " × " + h + " = " + n(v) + " cm³.");
      }
    ) },
    { id: "promedio", nombre: "Promedio", desc: "Notas, goles y datos", crear: variantes(
      function () {
        var k = al(3, 4), T, notas, ult;
        do { T = al(25, 45); notas = []; for (var i = 0; i < k - 1; i++) notas.push(al(20, 50)); ult = k * T - suma(notas); notas.push(ult); } while (ult < 10 || ult > 50);
        var f = function (x) { return fijo(x / 10, 1); }, quien = uno(["Sofía", "Andrés", "Valentina", "Samuel", "Mariana", "Juan"]);
        return P("Las notas de " + quien + " en matemáticas son:\n" + notas.map(f).join("   ") + "\n¿Cuál es su promedio?", f(T), [f(k * T), f(Math.max.apply(null, notas)), f(T + 2), f(T - 3)],
          "Se suman: " + notas.map(f).join(" + ") + " = " + f(k * T) + ". Se divide entre " + k + ": " + f(k * T) + " ÷ " + k + " = " + f(T) + ".");
      },
      function () {
        var prom = al(1, 4), goles, ult;
        do { goles = []; for (var i = 0; i < 4; i++) goles.push(al(0, 6)); ult = 5 * prom - suma(goles); } while (ult < 0 || ult > 7);
        goles.push(ult);
        return P("Un equipo hizo estos goles en 5 partidos: " + goles.join(", ") + ". ¿Cuál es el promedio de goles por partido?", prom, [5 * prom, prom + 1, Math.max.apply(null, goles)],
          "Se suman los goles: " + goles.join(" + ") + " = " + (5 * prom) + ". Se divide entre 5 partidos: " + (5 * prom) + " ÷ 5 = " + prom + ".");
      }
    ) }
  ];

  // =====================================================================
  // ====== 6° ======
  // =====================================================================
  var G6 = [
    { id: "combinadas", nombre: "Operaciones combinadas", desc: "Qué se resuelve primero", crear: function () {
      var t = al(1, 5), a = al(2, 12), b = al(2, 9), c = al(2, 9), d = al(2, 6), r;
      if (t === 1) {
        r = a + b * c;
        return P("¿Cuánto es " + a + " + " + b + " × " + c + "?", r, [(a + b) * c, r + 1, a * b + c], "Primero la multiplicación: " + b + " × " + c + " = " + (b * c) + ". Luego la suma: " + a + " + " + (b * c) + " = " + r + ".");
      }
      if (t === 2) {
        var x = al(4, 9), y = al(3, 9), z = al(2, 5), w = al(2, 4); if (x * y <= z * w) x += 5;
        r = x * y - z * w;
        return P("¿Cuánto es " + x + " × " + y + " − " + z + " × " + w + "?", r, [(x * y - z) * w, r + w, x * (y - z) * w],
          "Primero las multiplicaciones: " + x + " × " + y + " = " + (x * y) + " y " + z + " × " + w + " = " + (z * w) + ". Luego la resta: " + (x * y) + " − " + (z * w) + " = " + r + ".");
      }
      if (t === 3) {
        r = (a + b) * c - d;
        return P("¿Cuánto es (" + a + " + " + b + ") × " + c + " − " + d + "?", r, [a + b * c - d, (a + b) * (c - d), r + d],
          "Primero el paréntesis: " + a + " + " + b + " = " + (a + b) + ". Luego " + (a + b) + " × " + c + " = " + ((a + b) * c) + " y al final " + ((a + b) * c) + " − " + d + " = " + r + ".");
      }
      if (t === 4) {
        var k = al(2, 9), B = c * k, A = c * al(1, 6);
        r = A + k;
        return P("¿Cuánto es " + A + " + " + B + " ÷ " + c + "?", r, [(A + B) / c, r + c, A + B], "Primero la división: " + B + " ÷ " + c + " = " + k + ". Luego la suma: " + A + " + " + k + " = " + r + ".");
      }
      var e = al(2, 9);
      r = e * e + b * c;
      return P("¿Cuánto es " + e + "² + " + b + " × " + c + "?", r, [(e * e + b) * c, 2 * e + b * c, r + e],
        "Primero la potencia: " + e + "² = " + (e * e) + ". Luego la multiplicación: " + b + " × " + c + " = " + (b * c) + ". Al final: " + (e * e) + " + " + (b * c) + " = " + r + ".");
    } },
    { id: "potencias", nombre: "Potencias, raíces y logaritmos", desc: "Exponentes y sus operaciones inversas", crear: variantes(
      function () {
        var b, e; do { b = al(2, 10); e = al(2, 5); } while (Math.pow(b, e) > 10000);
        var r = Math.pow(b, e);
        return P("¿Cuánto es " + b + sup(e) + "?", r, [b * e, Math.pow(e, b) <= 100000 ? Math.pow(e, b) : r + b, Math.pow(b, e - 1), Math.pow(b, e + 1)],
          b + sup(e) + " = " + repetir(b, e, " × ") + " = " + n(r) + ". Ojo: no es " + b + " × " + e + ".");
      },
      function () {
        if (Math.random() < 0.7) { var k = al(2, 15), N = k * k; return P("¿Cuánto es √" + N + "?", k, [N / 2, k + 1, k - 1, 2 * k], "√" + N + " = " + k + " porque " + k + " × " + k + " = " + N + ". Ojo: la raíz no es la mitad."); }
        var j = al(2, 6), M = j * j * j;
        return P("¿Cuánto es ∛" + M + "?", j, [M / 3, j + 1, j * j], "∛" + M + " = " + j + " porque " + j + " × " + j + " × " + j + " = " + M + ".");
      },
      function () {
        var b, e; do { b = al(2, 10); e = al(2, 5); } while (Math.pow(b, e) > 10000);
        var N = Math.pow(b, e);
        return P("¿Cuánto es log" + sub(b) + " " + n(N) + "?", e, [N / b, b * e, e + 1, e - 1], "log" + sub(b) + " " + n(N) + " = " + e + " porque " + b + sup(e) + " = " + n(N) + ". El logaritmo es el exponente.");
      }
    ) },
    { id: "fracdec", nombre: "Fracciones y decimales", desc: "Convertir, multiplicar y dividir", crear: variantes(
      function () {
        var lista = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [1, 10], [3, 10], [7, 10], [1, 20], [1, 25]];
        var f = uno(lista), dec = n(f[0] / f[1]), cif = dec.split(",")[1], dig = Number(cif), pot = Math.pow(10, cif.length);
        var otros = mezclar(lista.filter(function (g) { return g !== f; })).slice(0, 2).map(function (g) { return fr(g[0], g[1]); });
        return P("¿Qué fracción es igual a " + dec + "?", fr(f[0], f[1]), [fr(dig, pot * 10), "1/" + dig, otros[0], otros[1]],
          dec + " = " + dig + "/" + pot + ", y al simplificar (entre " + mcd(dig, pot) + ") queda " + fr(f[0], f[1]) + ".");
      },
      function () {
        var f = uno([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8]]), a = f[0], b = f[1];
        return P("¿Qué número decimal es igual a " + a + "/" + b + "?", n(a / b), [a + "," + b, "0," + a + b, "0," + b + a], a + "/" + b + " = " + a + " ÷ " + b + " = " + n(a / b) + ".");
      },
      function () {
        var f = frSimple(9), g = frSimple(9), a = f[0], b = f[1], c = g[0], d = g[1];
        return P("¿Cuánto es " + a + "/" + b + " ÷ " + c + "/" + d + "?", fr(a * d, b * c), [fr(a * c, b * d), fr(b * c, a * d), fr(a + d, b + c)],
          "Dividir es multiplicar por la fracción volteada: " + a + "/" + b + " × " + d + "/" + c + " = " + frSin(a * d, b * c) + notaSimpl(a * d, b * c) + ".");
      }
    ) },
    { id: "estadistica", nombre: "Moda, mediana y media", desc: "Resumir un grupo de datos", crear: variantes(
      function () {
        var m = al(1, 9), otros = mezclar(rango(1, 9).filter(function (x) { return x !== m; })).slice(0, 4), datos = mezclar([m, m, m].concat(otros)), orden = datos.slice().sort(numerico);
        return P("¿Cuál es la moda de estos datos?\n" + datos.join(", "), m, [orden[3], Math.max.apply(null, datos), Math.min.apply(null, datos), otros[0]], "La moda es el dato que más se repite: el " + m + " aparece 3 veces.");
      },
      function () {
        var k = uno([5, 7]), datos = []; while (datos.length < k) { var x = al(1, 30); if (datos.indexOf(x) < 0) datos.push(x); }
        var orden = datos.slice().sort(numerico), med = orden[(k - 1) / 2];
        return P("¿Cuál es la mediana de estos datos?\n" + datos.join(", "), med, [datos[(k - 1) / 2], Math.round(suma(datos) / k), orden[(k - 1) / 2 + 1], orden[k - 1] - orden[0]],
          "Se ordenan de menor a mayor: " + orden.join(", ") + ". La mediana es el dato del centro: " + med + ".");
      },
      function () {
        var k = al(4, 6), prom, datos, ult;
        do { prom = al(5, 20); datos = []; for (var i = 0; i < k - 1; i++) datos.push(al(1, 30)); ult = k * prom - suma(datos); } while (ult < 1 || ult > 40);
        datos.push(ult);
        return P("¿Cuál es la media (promedio) de estos datos?\n" + datos.join(", "), prom, [k * prom, prom + 1, datos.slice().sort(numerico)[Math.floor(k / 2)]],
          "Se suman: " + datos.join(" + ") + " = " + (k * prom) + ". Se divide entre " + k + ": " + (k * prom) + " ÷ " + k + " = " + prom + ".");
      },
      function () {
        var datos = mezclar(rango(1, 40)).slice(0, 6), mx = Math.max.apply(null, datos), mn = Math.min.apply(null, datos);
        return P("¿Cuál es el rango de estos datos?\n" + datos.join(", "), mx - mn, [mx, mx + mn, mn], "Rango = dato mayor − dato menor = " + mx + " − " + mn + " = " + (mx - mn) + ".");
      }
    ) }
  ];

  // =====================================================================
  // ====== 7° ======
  // =====================================================================
  var G7 = [
    { id: "enteros", nombre: "Números enteros", desc: "Positivos, negativos y plano cartesiano", crear: variantes(
      function () {
        var a, b, r;
        do { a = alNo0(-20, 20); b = alNo0(-20, 20); if (a > 0 && b > 0) a = -a; r = a + b; } while (r === 0);
        var mismos = (a < 0) === (b < 0), A = Math.abs(a), B = Math.abs(b);
        var e = mismos ? "Signos iguales: se suman " + A + " + " + B + " = " + (A + B) + " y se deja el signo: " + n(r) + "."
          : "Signos diferentes: se resta " + Math.max(A, B) + " − " + Math.min(A, B) + " = " + Math.abs(r) + " y queda el signo del que tiene mayor valor absoluto: " + n(r) + ".";
        return P("¿Cuánto es " + n(a) + " + " + par(b) + "?", r, [-r, a - b, A + B, -(A + B)], e);
      },
      function () {
        var a, b, r; do { a = alNo0(-15, 15); b = Math.random() < 0.7 ? alNo0(-15, -1) : al(1, 15); r = a - b; } while (r === 0);
        return P("¿Cuánto es " + n(a) + " − " + par(b) + "?", r, [a + b, -r, -(a + b)], "Restar es sumar el opuesto: " + n(a) + " − " + par(b) + " = " + n(a) + " + " + par(-b) + " = " + n(r) + ".");
      },
      function () {
        var a = alNo0(-12, 12), b = alNo0(-9, 9); if (a > 0 && b > 0) b = -b;
        var igual = (a < 0) === (b < 0), regla = "Signos iguales dan positivo y signos diferentes dan negativo. ";
        if (Math.random() < 0.5) {
          var r = a * b;
          return P("¿Cuánto es " + par(a) + " × " + par(b) + "?", r, [-r, a + b, -(a + b)], regla + Math.abs(a) + " × " + Math.abs(b) + " = " + Math.abs(r) + " y como los signos son " + (igual ? "iguales" : "diferentes") + ", queda " + n(r) + ".");
        }
        var D = a * b;
        return P("¿Cuánto es " + par(D) + " ÷ " + par(b) + "?", a, [-a, a + (a > 0 ? 1 : -1), -b], regla + Math.abs(D) + " ÷ " + Math.abs(b) + " = " + Math.abs(a) + " y como los signos son " + (igual ? "iguales" : "diferentes") + ", queda " + n(a) + ".");
      },
      function () {
        var x = alNo0(-9, 9), y = alNo0(-9, 9), q = x > 0 ? (y > 0 ? "I" : "IV") : (y > 0 ? "II" : "III");
        return P("¿En qué cuadrante está el punto (" + n(x) + ", " + n(y) + ")?", "Cuadrante " + q, ["I", "II", "III", "IV"].filter(function (c) { return c !== q; }).map(function (c) { return "Cuadrante " + c; }),
          "La x es " + (x > 0 ? "positiva (derecha)" : "negativa (izquierda)") + " y la y es " + (y > 0 ? "positiva (arriba)" : "negativa (abajo)") + ": cuadrante " + q + ".");
      },
      function () {
        var nums = []; while (nums.length < 4) { var v = al(-20, 15); if (nums.indexOf(v) < 0) nums.push(v); }
        if (Math.min.apply(null, nums) >= 0) nums[0] = -al(1, 20);
        var orden = nums.slice().sort(numerico), menor = Math.random() < 0.6, r = menor ? orden[0] : orden[3];
        return P("¿Cuál de estos números es el " + (menor ? "menor" : "mayor") + "?", r, nums.filter(function (v) { return v !== r; }),
          "En la recta numérica: " + orden.map(n).join(" < ") + ". Entre negativos, es menor el que está más lejos del cero.");
      }
    ) },
    { id: "proporcion", nombre: "Proporcionalidad", desc: "Regla de tres directa e inversa", crear: variantes(
      function () {
        var p = al(5, 40) * 100, a = al(2, 6), b; do { b = al(2, 12); } while (b === a);
        var cosa = uno(["cuadernos", "lápices", "panes", "boletas"]);
        return P("Si " + a + " " + cosa + " cuestan " + pesos(a * p) + ", ¿cuánto cuestan " + b + "?", pesos(b * p), [pesos(a * p * b), pesos(b * p + p), pesos(Math.abs(b * p - p))],
          "Uno cuesta " + pesos(a * p) + " ÷ " + a + " = " + pesos(p) + ". Entonces " + b + " cuestan " + b + " × " + pesos(p) + " = " + pesos(b * p) + ".");
      },
      function () {
        var t = uno([
          function () {
            var w1, w2, d1; do { w1 = al(2, 6); w2 = al(2, 8); d1 = al(2, 15); } while (w1 === w2 || (w1 * d1) % w2 !== 0);
            return ["Si " + w1 + " obreros terminan una obra en " + d1 + " días, ¿en cuántos días la terminan " + w2 + " obreros?", w1, d1, w2, "Más obreros, menos días"];
          },
          function () {
            var w1, w2, d1; do { w1 = al(2, 5); w2 = al(2, 8); d1 = al(2, 12); } while (w1 === w2 || (w1 * d1) % w2 !== 0);
            return ["Con " + w1 + " llaves abiertas un tanque se llena en " + d1 + " horas. ¿En cuántas horas se llena con " + w2 + " llaves iguales?", w1, d1, w2, "Más llaves, menos horas"];
          },
          function () {
            var vs = [30, 40, 50, 60, 80, 90, 100, 120], v1, v2, h1; do { v1 = uno(vs); v2 = uno(vs); h1 = al(2, 8); } while (v1 === v2 || (v1 * h1) % v2 !== 0);
            return ["A " + v1 + " km/h un viaje dura " + h1 + " horas. ¿Cuántas horas dura a " + v2 + " km/h?", v1, h1, v2, "Más velocidad, menos tiempo"];
          }
        ])();
        var tot = t[1] * t[2], r = tot / t[3];
        var directa = t[2] * t[3] / t[1]; // error típico: usar regla de tres directa
        return P(t[0], r, [entero(directa) ? directa : null, tot, r + 1, r * 2], "Es proporción inversa (" + t[4].toLowerCase() + "): " + t[1] + " × " + t[2] + " = " + tot + ", y " + tot + " ÷ " + t[3] + " = " + r + ".");
      },
      function () {
        var a, h, b; do { a = uno([2, 3, 4, 5, 6, 8]); h = al(2, 12); b = al(2, 20); } while (b === a || (b * h) % a !== 0);
        var r = b * h / a;
        return P("Para " + a + " personas se usan " + h + " huevos. ¿Cuántos huevos se necesitan para " + b + " personas?", r, [h + b - a, b * h, r + 1],
          "Es proporción directa: " + h + " × " + b + " ÷ " + a + " = " + r + ".");
      }
    ) },
    { id: "porcentajes", nombre: "Porcentajes", desc: "Descuentos, aumentos y partes", crear: variantes(
      function () {
        var p = uno([5, 10, 15, 20, 25, 30, 40, 60, 75]), q = 20 * al(2, 30), r = p * q / 100;
        return P("¿Cuánto es el " + p + " % de " + q + "?", r, [q - r, r * 10, r + p], p + " % de " + q + " = " + q + " × " + p + " ÷ 100 = " + n(r) + ".");
      },
      function () {
        var P0 = 1000 * al(20, 200), p = uno([10, 20, 25, 30, 40, 50]), dsc = P0 * p / 100, r = P0 - dsc;
        return P("Unos tenis cuestan " + pesos(P0) + " y tienen " + p + " % de descuento. ¿Cuánto pagas?", pesos(r), [pesos(dsc), pesos(P0 + dsc), pesos(P0 - p * 1000)],
          "Descuento: " + p + " % de " + pesos(P0) + " = " + pesos(dsc) + ". Pagas " + pesos(P0) + " − " + pesos(dsc) + " = " + pesos(r) + ".");
      },
      function () {
        var tot = uno([20, 25, 40, 50, 200]), parte; do { parte = al(1, tot - 1); } while ((parte * 100) % tot !== 0);
        var pct = parte * 100 / tot;
        return P("En un colegio de " + tot + " estudiantes, " + parte + " usan gafas. ¿Qué porcentaje usa gafas?", pct + " %", [parte + " %", (100 - pct) + " %", (tot - parte) + " %"],
          parte + " ÷ " + tot + " × 100 = " + pct + " %.");
      },
      function () {
        var P0 = 1000 * al(10, 100), p = uno([5, 10, 20, 25, 50]), inc = P0 * p / 100;
        return P("Un producto de " + pesos(P0) + " sube " + p + " %. ¿Cuál es el nuevo precio?", pesos(P0 + inc), [pesos(P0 - inc), pesos(inc), pesos(P0 + p * 100)],
          "Aumento: " + p + " % de " + pesos(P0) + " = " + pesos(inc) + ". Nuevo precio: " + pesos(P0) + " + " + pesos(inc) + " = " + pesos(P0 + inc) + ".");
      }
    ) },
    { id: "ecuaciones", nombre: "Ecuaciones", desc: "Despejar la x", crear: variantes(
      function () {
        var x = alNo0(-9, 12), a = al(2, 9), b = alNo0(-20, 20), c = a * x + b;
        return P("Resuelve: " + poli([a, b]) + " = " + n(c), "x = " + n(x), [entero((c + b) / a) ? "x = " + n((c + b) / a) : null, "x = " + n(c - b), "x = " + n(-x), "x = " + n(x + 1)],
          a + "x = " + n(c) + " " + (b > 0 ? MENOS : "+") + " " + Math.abs(b) + " = " + n(c - b) + ", entonces x = " + n(c - b) + " ÷ " + a + " = " + n(x) + ".");
      },
      function () {
        var x, b, a = al(2, 6); do { x = alNo0(-6, 10); b = alNo0(-8, 8); } while (x + b === 0);
        var c = a * (x + b), adentro = sinParentesis(binomio(b));
        return P("Resuelve: " + a + binomio(b) + " = " + n(c), "x = " + n(x), ["x = " + n(c / a + b), "x = " + n(c - b), "x = " + n(-x)],
          "Se divide entre " + a + ": " + adentro + " = " + n(c) + " ÷ " + a + " = " + n(x + b) + ". Luego x = " + n(x + b) + " " + (b > 0 ? MENOS + " " + b : "+ " + (-b)) + " = " + n(x) + ".");
      },
      function () {
        var m = uno([[2, "El doble"], [3, "El triple"], [4, "El cuádruple"]]), x = al(2, 20), k = al(1, 15), mas = Math.random() < 0.6, c = mas ? m[0] * x + k : m[0] * x - k;
        if (c <= 0) { mas = true; c = m[0] * x + k; }
        var sinDecimales = function (v) { return entero(v) ? v : null; };
        return P(m[1] + " de un número " + (mas ? "más " : "menos ") + k + " es " + c + ". ¿Cuál es el número?", x, [sinDecimales((mas ? c + k : c - k) / m[0]), mas ? c - k : c + k, sinDecimales(c / m[0]), x + 1],
          m[0] + "x " + (mas ? "+ " : MENOS + " ") + k + " = " + c + " → " + m[0] + "x = " + (mas ? c - k : c + k) + " → x = " + x + ".");
      }
    ) },
    { id: "probabilidad", nombre: "Probabilidad", desc: "Bolsas, dados y ruletas", crear: variantes(
      function () {
        var colores = mezclar([["rojas", "roja"], ["azules", "azul"], ["verdes", "verde"], ["amarillas", "amarilla"]]).slice(0, al(2, 3));
        var cants = colores.map(function () { return al(1, 8); }), tot = suma(cants), i = al(0, colores.length - 1);
        var desc = colores.map(function (c, j) { return cants[j] === 1 ? "1 bola " + c[1] : cants[j] + " bolas " + c[0]; });
        return P("En una bolsa hay " + listaY(desc) + ". Sacas una sin mirar. ¿Cuál es la probabilidad de que sea " + colores[i][1] + "?", fr(cants[i], tot),
          [fr(cants[i], tot - cants[i]), fr(tot - cants[i], tot), fr(1, colores.length), fr(cants[i], tot + 1)],
          "Casos favorables: " + cants[i] + ". Casos posibles: " + tot + ". Probabilidad = " + frSin(cants[i], tot) + notaSimpl(cants[i], tot) + ".");
      },
      function () {
        var ev = uno([["un 5", 1, "solo el 5"], ["un número par", 3, "2, 4 y 6"], ["un número mayor que 4", 2, "5 y 6"], ["un múltiplo de 3", 2, "3 y 6"],
          ["un número menor que 3", 2, "1 y 2"], ["un número primo", 3, "2, 3 y 5"], ["un número menor que 7", 6, "todos"], ["un 7", 0, "ninguno"]]);
        var r = fr(ev[1], 6), malas = mezclar(["1/6", "1/3", "1/2", "2/3", "5/6", "1", "0", "1/4"].filter(function (v) { return v !== r; }));
        return P("Lanzas un dado normal de 6 caras. ¿Cuál es la probabilidad de sacar " + ev[0] + "?", r, malas,
          "Casos favorables: " + ev[2] + " (" + ev[1] + "). Casos posibles: 6. Probabilidad = " + frSin(ev[1], 6) + " = " + r + (ev[1] === 0 ? " (es imposible)." : ev[1] === 6 ? " (es seguro)." : "."));
      },
      function () {
        var tot = uno([5, 6, 8, 10, 12]), rojas = al(1, tot - 1);
        return P("Una ruleta tiene " + tot + " partes iguales: " + cant(rojas, "roja", "rojas") + " y " + cant(tot - rojas, "blanca", "blancas") + ". ¿Cuál es la probabilidad de que caiga en rojo?", fr(rojas, tot),
          [fr(tot - rojas, tot), fr(rojas, tot - rojas), fr(1, 2) === fr(rojas, tot) ? fr(1, tot) : fr(1, 2), fr(1, tot)],
          "Partes rojas: " + rojas + ". Partes en total: " + tot + ". Probabilidad = " + frSin(rojas, tot) + notaSimpl(rojas, tot) + ".");
      }
    ) }
  ];

  // =====================================================================
  // ====== 8° ======
  // =====================================================================
  var G8 = [
    { id: "algebraicas", nombre: "Expresiones algebraicas", desc: "Valor numérico y términos semejantes", crear: variantes(
      function () {
        var a = al(2, 5), b = alNo0(-9, 9), x = alNo0(-4, 5), r = a * x * x + b;
        return P("Si x = " + n(x) + ", ¿cuánto vale " + poli([a, 0, b]) + "?", r, [a * x * a * x + b, 2 * a * x + b, x < 0 ? -a * x * x + b : r + a, r - 2 * b],
          a + " · " + par(x) + "² " + (b > 0 ? "+ " : MENOS + " ") + Math.abs(b) + " = " + a + " · " + (x * x) + " " + (b > 0 ? "+ " : MENOS + " ") + Math.abs(b) + " = " + n(r) + ". Primero la potencia, luego la multiplicación.");
      },
      function () {
        var a, b, c, s; do { a = alNo0(-9, 9); b = alNo0(-9, 9); c = alNo0(-9, 9); s = a + b + c; } while (s === 0);
        return P("Reduce: " + expr([[a, "x"], [b, "x"], [c, "x"]]), mono(s, "x"), [mono(Math.abs(a) + Math.abs(b) + Math.abs(c), "x"), mono(s, "x³"), mono(-s, "x"), mono(s + 1, "x")],
          "Son términos semejantes (todos con x): se suman los coeficientes: " + n(a) + " + " + par(b) + " + " + par(c) + " = " + n(s) + ". Queda " + mono(s, "x") + ".");
      },
      function () {
        var p, q, r2, s2, A, B; do { p = alNo0(-6, 6); q = alNo0(-6, 6); r2 = alNo0(-6, 6); s2 = alNo0(-6, 6); A = p + r2; B = q + s2; } while (A === 0 || B === 0);
        return P("Reduce: " + expr([[p, "a"], [q, "b"], [r2, "a"], [s2, "b"]]), expr([[A, "a"], [B, "b"]]),
          [expr([[A + B, "ab"]]), expr([[Math.abs(p) + Math.abs(r2), "a"], [Math.abs(q) + Math.abs(s2), "b"]]), expr([[A, "a"], [-B, "b"]]), expr([[B, "a"], [A, "b"]])],
          "Se juntan los términos con a (" + n(p) + " + " + par(r2) + " = " + n(A) + ") y los términos con b (" + n(q) + " + " + par(s2) + " = " + n(B) + ").");
      },
      function () {
        var a = al(2, 6), b = al(2, 6), m = al(1, 4), k = al(1, 4);
        return P("Multiplica: (" + mono(a, potx(m)) + ")(" + mono(b, potx(k)) + ")", mono(a * b, potx(m + k)), [mono(a * b, potx(m * k)), mono(a + b, potx(m + k)), mono(a + b, potx(m * k)), mono(a * b, potx(m + k + 1))],
          "Se multiplican los números (" + a + " · " + b + " = " + (a * b) + ") y se suman los exponentes (" + m + " + " + k + " = " + (m + k) + "): " + mono(a * b, potx(m + k)) + ".");
      }
    ) },
    { id: "notables", nombre: "Productos notables", desc: "Cuadrado de un binomio y suma por diferencia", crear: variantes(
      function () {
        var a = alNo0(-9, 9), A = Math.abs(a), s = a > 0 ? "+ " : MENOS + " ";
        return P("Desarrolla " + binomio(a) + "²", poli([1, 2 * a, a * a]), [poli([1, 0, a * a]), poli([1, a, a * a]), poli([1, -2 * a, a * a]), poli([1, 2 * a, -a * a])],
          "El primero al cuadrado, más el doble del primero por el segundo, más el segundo al cuadrado: x² " + s + "2·" + A + "·x + " + A + "² = " + poli([1, 2 * a, a * a]) + ".");
      },
      function () {
        var a = al(1, 12);
        return P("Desarrolla " + binomio(a) + binomio(-a), poli([1, 0, -a * a]), [poli([1, 0, a * a]), poli([1, -2 * a, -a * a]), poli([1, 0, -2 * a]), poli([1, 2 * a, -a * a])],
          "Suma por diferencia: el cuadrado del primero menos el cuadrado del segundo: x² − " + a + "² = " + poli([1, 0, -a * a]) + ".");
      },
      function () {
        var a, b; do { a = alNo0(-8, 8); b = alNo0(-8, 8); } while (a === b || a + b === 0);
        return P("Desarrolla " + binomio(a) + binomio(b), poli([1, a + b, a * b]), [poli([1, a * b, a + b]), poli([1, 0, a * b]), poli([1, a + b, a + b]), poli([1, -(a + b), a * b])],
          "Los dos números se suman para el término del medio (" + n(a) + " + " + par(b) + " = " + n(a + b) + ") y se multiplican para el último (" + n(a) + " · " + par(b) + " = " + n(a * b) + "): " + poli([1, a + b, a * b]) + ".");
      },
      function () {
        var m = al(2, 4), a = alNo0(-6, 6);
        return P("Desarrolla (" + poli([m, a]) + ")²", poli([m * m, 2 * m * a, a * a]), [poli([m * m, 0, a * a]), poli([m, 2 * m * a, a * a]), poli([m * m, m * a, a * a]), poli([m * m, 2 * a, a * a])],
          "(" + m + "x)² = " + (m * m) + "x², el doble producto 2·" + m + "x·" + par(a) + " = " + mono(2 * m * a, "x") + " y " + par(a) + "² = " + (a * a) + ". Resultado: " + poli([m * m, 2 * m * a, a * a]) + ".");
      }
    ) },
    { id: "factorizacion", nombre: "Factorización", desc: "Factor común, diferencia de cuadrados y trinomios", crear: variantes(
      function () {
        var a = al(2, 12);
        return P("Factoriza " + poli([1, 0, -a * a]), fact(a, -a), [fact(-a, -a), fact(a, a), fact(a * a, -1), "x" + binomio(-a * a)],
          "Es una diferencia de cuadrados: x² − " + a + "² = " + fact(a, -a) + ".");
      },
      function () {
        var p, q; do { p = alNo0(-7, 7); q = alNo0(-7, 7); } while (p === q || p + q === 0);
        var pr = p * q, otros = [];
        for (var u = -Math.abs(pr); u <= Math.abs(pr); u++) { if (u !== 0 && pr % u === 0 && u + pr / u !== p + q) otros.push(fact(u, pr / u)); }
        return P("Factoriza " + poli([1, p + q, pr]), fact(p, q), [fact(-p, -q)].concat(mezclar(otros).slice(0, 2), [fact(p + 1, q - 1), fact(p - 1, q + 1)]),
          "Se buscan dos números que multiplicados den " + n(pr) + " y sumados den " + n(p + q) + ": son " + n(p) + " y " + n(q) + ". Entonces " + fact(p, q) + ".");
      },
      function () {
        var g = al(2, 7), a = al(1, 6), b; do { b = alNo0(-9, 9); } while (mcd(a, b) !== 1);
        return P("Factoriza " + poli([g * a, g * b]), g + "(" + poli([a, b]) + ")",
          [g + "(" + poli([g * a, b]) + ")", g + "(" + poli([a, g * b]) + ")", n(g * a) + binomio(b), g + "x(" + a + (b > 0 ? " + " : " " + MENOS + " ") + Math.abs(b) + ")"],
          "El factor común es " + g + ": " + (g * a) + "x = " + g + " · " + mono(a, "x") + " y " + n(g * b) + " = " + g + " · " + par(b) + ". Queda " + g + "(" + poli([a, b]) + ").");
      },
      function () {
        var k = alNo0(-9, 9);
        return P("Factoriza " + poli([1, k, 0]), "x" + binomio(k), ["x" + binomio(-k), binomio(k) + "²", Math.abs(k) + "x" + binomio(k > 0 ? 1 : -1), "x²" + binomio(k)],
          "Los dos términos tienen x: " + poli([1, k, 0]) + " = x · x " + (k > 0 ? "+ " : MENOS + " ") + Math.abs(k) + " · x = x" + binomio(k) + ".");
      }
    ) },
    { id: "pitagoras", nombre: "Teorema de Pitágoras", desc: "Triángulos rectángulos", crear: function () {
      // Ternas pitagóricas y hasta cuántas veces se pueden agrandar sin que los números crezcan demasiado
      var t = uno([[3, 4, 5, 6], [3, 4, 5, 6], [5, 12, 13, 3], [8, 15, 17, 2], [7, 24, 25, 2], [20, 21, 29, 1], [9, 40, 41, 1], [12, 35, 37, 1]]), k = al(1, t[3]);
      var a = t[0] * k, b = t[1] * k, c = t[2] * k; if (Math.random() < 0.5) { var tmp = a; a = b; b = tmp; }
      var tipo = al(1, 3);
      if (tipo === 1) return P("Un triángulo rectángulo tiene catetos de " + a + " cm y " + b + " cm. ¿Cuánto mide la hipotenusa?", c + " cm", [(a + b) + " cm", n(a * a + b * b) + " cm", (c + 1) + " cm"],
        "c² = " + a + "² + " + b + "² = " + (a * a) + " + " + (b * b) + " = " + (c * c) + ", entonces c = √" + (c * c) + " = " + c + " cm.");
      var u = tipo === 2 ? "cm" : "m";
      var texto = tipo === 2 ? "La hipotenusa de un triángulo rectángulo mide " + c + " cm y un cateto mide " + a + " cm. ¿Cuánto mide el otro cateto?"
        : "Una escalera de " + c + " m está apoyada en una pared y su base queda a " + a + " m de la pared. ¿A qué altura de la pared llega?";
      return P(texto, b + " " + u, [(c - a) + " " + u, n(c * c - a * a) + " " + u, raiz(c * c + a * a) + " " + u, (b + 1) + " " + u],
        "b² = " + c + "² − " + a + "² = " + (c * c) + " − " + (a * a) + " = " + (b * b) + ", entonces b = √" + (b * b) + " = " + b + " " + u + ".");
    } },
    { id: "solidos", nombre: "Círculos y sólidos", desc: "Área del círculo y volúmenes", crear: variantes(
      function () {
        var r = al(2, 10);
        return P("Un círculo tiene radio de " + r + " cm. ¿Cuál es su área?", kpi(r * r) + " cm²", [kpi(2 * r) + " cm²", kpi(r) + " cm²", kpi(4 * r * r) + " cm²", kpi(r * r) + " cm"],
          "Área del círculo = π · r² = π · " + r + "² = " + kpi(r * r) + " cm².");
      },
      function () {
        var r = al(2, 10);
        return P("¿Cuánto mide el contorno (circunferencia) de un círculo de radio " + r + " cm?", kpi(2 * r) + " cm", [kpi(r * r) + " cm", kpi(r) + " cm", kpi(4 * r) + " cm"],
          "Longitud = 2 · π · r = 2 · π · " + r + " = " + kpi(2 * r) + " cm.");
      },
      function () {
        var r = al(1, 6), h = al(2, 10);
        return P("Un cilindro tiene radio de " + r + " cm y altura de " + h + " cm. ¿Cuál es su volumen?", kpi(r * r * h) + " cm³", [kpi(2 * r * h) + " cm³", kpi(r * h) + " cm³", kpi(r * r) + " cm³"],
          "Volumen = área de la base × altura = π · " + r + "² · " + h + " = " + kpi(r * r * h) + " cm³.");
      },
      function () {
        var s = al(2, 9), h = 3 * al(1, 5), v = s * s * h / 3;
        return P("Una pirámide de base cuadrada tiene " + s + " cm de lado y " + h + " cm de altura. ¿Cuál es su volumen?", n(v) + " cm³", [n(s * s * h) + " cm³", n(s * s * h / 2) + " cm³", (s * s + h) + " cm³"],
          "Volumen de la pirámide = (área de la base × altura) ÷ 3 = (" + s + "² × " + h + ") ÷ 3 = " + n(v) + " cm³.");
      }
    ) }
  ];

  // =====================================================================
  // ====== 9° ======
  // =====================================================================
  function solx(a, b) { var u = Math.min(a, b), v = Math.max(a, b); return u === v ? "x = " + n(u) : "x = " + n(u) + ", x = " + n(v); }
  var G9 = [
    { id: "lineal", nombre: "Función lineal", desc: "Pendiente, corte con el eje y y ecuación", crear: variantes(
      function () {
        var x1 = al(-5, 5), y1 = al(-6, 6), m = alNo0(-4, 4), dx = al(1, 4), x2 = x1 + dx, y2 = y1 + m * dx;
        return P("¿Cuál es la pendiente de la recta que pasa por (" + n(x1) + ", " + n(y1) + ") y (" + n(x2) + ", " + n(y2) + ")?", m, [fr(1, m), -m, m * dx, dx],
          "m = (y₂ − y₁)/(x₂ − x₁) = (" + n(y2) + " − " + par(y1) + ")/(" + n(x2) + " − " + par(x1) + ") = " + n(m * dx) + "/" + dx + " = " + n(m) + ".");
      },
      function () {
        var m = alNo0(-6, 6), b = alNo0(-9, 9);
        if (Math.random() < 0.5) return P("En la recta y = " + poli([m, b]) + ", ¿cuál es la pendiente?", m, [b, -m, -b], "En y = mx + b, la pendiente es el número que multiplica a x: m = " + n(m) + ".");
        return P("¿En qué punto corta la recta y = " + poli([m, b]) + " al eje y?", "(0, " + n(b) + ")", ["(" + n(b) + ", 0)", "(0, " + n(m) + ")", "(0, " + n(-b) + ")"],
          "En el eje y, x = 0. Entonces y = " + n(m) + " · 0 " + (b > 0 ? "+ " : MENOS + " ") + Math.abs(b) + " = " + n(b) + ": el punto es (0, " + n(b) + ").");
      },
      function () {
        var a = alNo0(-5, 6), b = alNo0(-9, 9), k = alNo0(-4, 6), r = a * k + b;
        return P("Si f(x) = " + poli([a, b]) + ", ¿cuánto es f(" + n(k) + ")?", r, [a + k + b, a * (k + b), a * k - b], "Se reemplaza x por " + n(k) + ": " + n(a) + " · " + par(k) + " " + (b > 0 ? "+ " : MENOS + " ") + Math.abs(b) + " = " + n(r) + ".");
      },
      function () {
        var m = alNo0(-5, 5), b = alNo0(-9, 9);
        return P("¿Cuál es la ecuación de la recta con pendiente " + n(m) + " que corta al eje y en " + n(b) + "?", "y = " + poli([m, b]), ["y = " + poli([b, m]), "y = " + poli([m, -b]), "y = " + poli([-m, b])],
          "La forma es y = mx + b, con m = " + n(m) + " y b = " + n(b) + ": y = " + poli([m, b]) + ".");
      }
    ) },
    { id: "sistemas", nombre: "Sistemas de ecuaciones", desc: "Dos ecuaciones, dos incógnitas", crear: function () {
      var x = alNo0(-5, 8), y = alNo0(-5, 8), a1, b1, a2, b2, sencillo = Math.random() < 0.4;
      if (sencillo) { a1 = 1; b1 = 1; a2 = 1; b2 = -1; }
      else do { a1 = alNo0(-3, 4); b1 = alNo0(-3, 4); a2 = alNo0(-3, 4); b2 = alNo0(-3, 4); } while (a1 * b2 - a2 * b1 === 0);
      var c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      var ec = function (a, b, c) { return expr([[a, "x"], [b, "y"]]) + " = " + n(c); };
      var pareja = function (u, v) { return "x = " + n(u) + ", y = " + n(v); };
      var comp = "en la primera " + n(a1 * x) + " + " + par(b1 * y) + " = " + n(c1) + " y en la segunda " + n(a2 * x) + " + " + par(b2 * y) + " = " + n(c2) + ".";
      return P("Resuelve el sistema:\n" + ec(a1, b1, c1) + "\n" + ec(a2, b2, c2), pareja(x, y), [pareja(y, x), pareja(x, -y), pareja(-x, y), pareja(x + 1, y - 1)],
        (sencillo ? "Sumando las dos ecuaciones: 2x = " + n(c1 + c2) + ", así que x = " + n(x) + ". Luego y = " + n(c1) + " − " + par(x) + " = " + n(y) + ". " : "") + "Comprobación: " + comp);
    } },
    { id: "cuadratica", nombre: "Ecuación cuadrática", desc: "Factorizar y el discriminante", crear: variantes(
      function () {
        var r1, r2; do { r1 = al(-8, 8); r2 = al(-8, 8); } while (r1 === r2);
        var s = r1 + r2, p = r1 * r2;
        return P("Resuelve: " + poli([1, -s, p]) + " = 0", solx(r1, r2), [solx(-r1, -r2), solx(r1, -r2), solx(r1 + 1, r2 + 1), solx(r1 - 1, r2 - 1)],
          "Se factoriza: " + poli([1, -s, p]) + " = " + fact(-r1, -r2) + " = 0. Cada factor puede ser cero: x = " + n(Math.min(r1, r2)) + " o x = " + n(Math.max(r1, r2)) + ".");
      },
      function () {
        var tipo = al(0, 2), b, c;
        if (tipo === 0) { b = 2 * alNo0(-5, 5); c = b * b / 4; }
        else if (tipo === 1) { b = al(-6, 6); c = Math.floor(b * b / 4) - al(1, 9); }
        else { b = al(-6, 6); c = Math.floor(b * b / 4) + al(1, 9); }
        var D = b * b - 4 * c, r = D > 0 ? "Dos" : D === 0 ? "Una" : "Ninguna";
        return P("¿Cuántas soluciones reales tiene " + poli([1, b, c]) + " = 0?", r, ["Dos", "Una", "Ninguna", "Infinitas"].filter(function (v) { return v !== r; }),
          "Discriminante: b² − 4ac = " + par(b) + "² − 4 · 1 · " + par(c) + " = " + n(D) + ". " + (D > 0 ? "Es positivo: dos soluciones." : D === 0 ? "Es cero: una solución." : "Es negativo: no hay soluciones reales."));
      },
      function () {
        var k = al(2, 12);
        return P("Resuelve: x² = " + (k * k), solx(-k, k), ["x = " + k, "x = " + n(k * k / 2), "x = " + n(-k)],
          "Hay dos números que al cuadrado dan " + (k * k) + ": " + k + " y " + n(-k) + ". No olvides el negativo.");
      }
    ) },
    { id: "progresiones", nombre: "Progresiones", desc: "Aritméticas y geométricas", crear: variantes(
      function () {
        var a1 = al(-5, 20), d = alNo0(-5, 9), k = al(8, 20), r = a1 + (k - 1) * d, terms = [a1, a1 + d, a1 + 2 * d, a1 + 3 * d];
        return P("En la progresión " + terms.map(n).join(", ") + ", … ¿cuál es el término número " + k + "?", r, [a1 + k * d, k * d, (k - 1) * d, r + 1],
          "aₙ = a₁ + (n − 1) · d = " + n(a1) + " + " + (k - 1) + " · " + par(d) + " = " + n(r) + ".");
      },
      function () {
        var a1 = al(1, 5), q = uno([2, 3, 4, -2]), t = [a1, a1 * q, a1 * q * q, a1 * q * q * q], sig = a1 * Math.pow(q, 4);
        return P("¿Qué número sigue?\n" + t.map(n).join(", ") + ", __", sig, [t[3] + (t[3] - t[2]), t[3] * (q + 1), t[3] + q, -sig],
          "Cada término se multiplica por " + par(q) + ": " + n(t[3]) + " × " + par(q) + " = " + n(sig) + ".");
      },
      function () {
        var k = al(10, 50), r = k * (k + 1) / 2;
        return P("¿Cuánto es 1 + 2 + 3 + … + " + k + "?", r, [k * k / 2, k * (k - 1) / 2, k * k], "Fórmula de la suma: n(n + 1) ÷ 2 = " + k + " · " + (k + 1) + " ÷ 2 = " + n(r) + ".");
      }
    ) },
    { id: "radicales", nombre: "Radicales", desc: "Simplificar y exponentes fraccionarios", crear: variantes(
      function () {
        var m = uno([2, 3, 5, 6, 7]), k = al(2, 6), N = k * k * m;
        return P("Simplifica √" + N, rad(k, m), [rad(m, k), rad(k * k, m), rad(2 * k, m), rad(k, m + 1)],
          "√" + N + " = √(" + (k * k) + " · " + m + ") = √" + (k * k) + " · √" + m + " = " + rad(k, m) + ".");
      },
      function () {
        // Sumar o restar radicales: primero se simplifican y luego se suman los que quedan con la misma raíz
        var m = uno([2, 3, 5, 6, 7]), a = al(1, 5), b; do { b = al(2, 5); } while (b === a);
        var resta = Math.random() < 0.4;
        var A = a * a * m, B = b * b * m, r = resta ? Math.abs(a - b) : a + b, mayor = Math.max(A, B), menor = Math.min(A, B);
        var izq = resta ? mayor : A, der = resta ? menor : B, ka = Math.sqrt(izq / m), kb = Math.sqrt(der / m);
        var op = resta ? " " + MENOS + " " : " + ";
        return P("Calcula: √" + izq + op + "√" + der, rad(r, m), [raiz(resta ? izq - der : izq + der), rad(resta ? ka + kb : Math.abs(ka - kb), m), rad(ka * kb, m), rad(r * r, m)],
          listaY([[izq, ka], [der, kb]].filter(function (x) { return x[1] > 1; }).map(function (x) { return "√" + x[0] + " = " + rad(x[1], m); })) +
          ". Como los dos quedan con √" + m + ", se " + (resta ? "restan" : "suman") + " los números de afuera: " + (resta ? ka + " " + MENOS + " " + kb : ka + " + " + kb) + " = " + r + ", así que el resultado es " + rad(r, m) + ".");
      },
      function () {
        var t = uno([[8, 2, 3], [27, 2, 3], [16, 3, 4], [32, 2, 5], [4, 3, 2], [9, 3, 2], [25, 3, 2], [64, 2, 3], [81, 3, 4], [125, 2, 3], [16, 3, 2]]);
        var base = t[0], num = t[1], den = t[2], raizB = Math.round(Math.pow(base, 1 / den)), r = Math.pow(raizB, num);
        var simbolo = { 2: "√", 3: "∛", 4: "∜", 5: "⁵√" }[den];
        return P("¿Cuánto es " + base + "^(" + num + "/" + den + ")?", r, [raizB, Math.pow(raizB, num + 1), base * num, entero(base / den) ? base / den : raizB * num],
          base + "^(" + num + "/" + den + ") = (" + simbolo + base + ")" + sup(num) + " = " + raizB + sup(num) + " = " + n(r) + ".");
      },
      function () {
        var t = uno([[1, 2], [1, 3], [2, 2], [3, 3], [6, 3], [10, 5], [1, 5], [4, 2], [5, 5], [6, 2]]), a = t[0], m = t[1], g = mcd(a, m), nu = a / g, de = m / g;
        var r = rad(nu, m) + (de === 1 ? "" : "/" + de);
        return P("Racionaliza: " + a + "/√" + m, r, [rad(a, m), fr(a, m), "√" + m + "/" + (m * m), rad(a * m, m)],
          "Se multiplica arriba y abajo por √" + m + ": " + rad(a, m) + "/" + m + (r !== rad(a, m) + "/" + m ? " = " + r : "") + ".");
      }
    ) }
  ];

  // =====================================================================
  // ====== 10° ======
  // =====================================================================
  var NOTABLE = {
    sen: { 0: "0", 30: "1/2", 45: "√2/2", 60: "√3/2", 90: "1" },
    cos: { 0: "1", 30: "√3/2", 45: "√2/2", 60: "1/2", 90: "0" },
    tan: { 0: "0", 30: "√3/3", 45: "1", 60: "√3" }
  };
  var VALORES = ["0", "1/2", "√2/2", "√3/2", "1", "√3", "√3/3"];
  var RADIANES = [[30, "π/6"], [45, "π/4"], [60, "π/3"], [90, "π/2"], [120, "2π/3"], [135, "3π/4"], [150, "5π/6"], [180, "π"], [270, "3π/2"], [360, "2π"]];
  var G10 = [
    { id: "razones", nombre: "Razones trigonométricas", desc: "Seno, coseno y tangente", crear: variantes(function () {
      var t = uno([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = al(1, t[2] > 20 ? 1 : 3), op = t[0] * k, ad = t[1] * k, hip = t[2] * k;
      if (Math.random() < 0.5) { op = t[1] * k; ad = t[0] * k; }
      var f = uno(["sen", "cos", "tan"]), val = { sen: [op, hip], cos: [ad, hip], tan: [op, ad] }, def = { sen: "cateto opuesto / hipotenusa", cos: "cateto adyacente / hipotenusa", tan: "cateto opuesto / cateto adyacente" };
      var r = fr(val[f][0], val[f][1]), otros = ["sen", "cos", "tan"].filter(function (g) { return g !== f; }).map(function (g) { return fr(val[g][0], val[g][1]); });
      return P("En un triángulo rectángulo, para el ángulo A:\ncateto opuesto = " + op + ", cateto adyacente = " + ad + ", hipotenusa = " + hip + ".\n¿Cuánto es " + f + " A?", r,
        otros.concat([fr(val[f][1], val[f][0])]), f + " A = " + def[f] + " = " + frSin(val[f][0], val[f][1]) + (r !== frSin(val[f][0], val[f][1]) ? " = " + r : "") + ".");
    }, function () {
      // Con una razón se halla otra: se completa el triángulo con Pitágoras
      var t = uno([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]), op = t[0], ad = t[1], hip = t[2];
      if (Math.random() < 0.5) { op = t[1]; ad = t[0]; }
      var val = { sen: [op, hip], cos: [ad, hip], tan: [op, ad] }, fs = mezclar(["sen", "cos", "tan"]), dado = fs[0], pide = fs[1], otra = fs[2];
      var falta = dado === "sen" ? "el cateto adyacente" : dado === "cos" ? "el cateto opuesto" : "la hipotenusa";
      var cuanto = dado === "sen" ? ad : dado === "cos" ? op : hip;
      return P("A es un ángulo agudo y " + dado + " A = " + fr(val[dado][0], val[dado][1]) + ". ¿Cuánto es " + pide + " A?", fr(val[pide][0], val[pide][1]),
        [fr(val[pide][1], val[pide][0]), fr(val[otra][0], val[otra][1]), fr(val[otra][1], val[otra][0])],
        "Se dibuja el triángulo con esos lados y se halla " + falta + " con Pitágoras: " + cuanto + ". Entonces " + pide + " A = " + fr(val[pide][0], val[pide][1]) + ".");
    }) },
    { id: "notables", nombre: "Ángulos notables", desc: "Valores exactos de 0°, 30°, 45°, 60° y 90°", crear: variantes(function () {
      var f = uno(["sen", "cos", "tan"]), angs = Object.keys(NOTABLE[f]), g = uno(angs), r = NOTABLE[f][g];
      var confusion = f === "sen" ? NOTABLE.cos[g] : f === "cos" ? NOTABLE.sen[g] : NOTABLE.tan[90 - g];
      var malas = [confusion].concat(mezclar(VALORES.filter(function (v) { return v !== r && v !== confusion; })));
      return P("¿Cuánto es " + f + " " + g + "°?", r, malas, "Valores de " + f + ": " + angs.map(function (a) { return f + " " + a + "° = " + NOTABLE[f][a]; }).join(" · ") + ".");
    }, function () {
      // Al revés: dado el valor, ¿qué ángulo es?
      var f = uno(["sen", "cos", "tan"]), angs = Object.keys(NOTABLE[f]), g = uno(angs), v = NOTABLE[f][g];
      var compl = f === "tan" ? (g === "0" ? "90" : String(90 - g)) : String(90 - g);
      var malas = [compl + "°"].concat(mezclar(["0", "30", "45", "60", "90"].filter(function (a) { return a !== g && a !== compl; })).map(function (a) { return a + "°"; }));
      return P("¿Qué ángulo entre 0° y 90° cumple que " + f + " x = " + v + "?", g + "°", malas,
        f + " " + g + "° = " + v + ". Ojo: " + (f === "tan" ? "la tangente crece de 0 a infinito entre 0° y 90°." : f === "sen" ? "el seno crece de 0 a 1 entre 0° y 90°." : "el coseno baja de 1 a 0 entre 0° y 90°."));
    }, function () {
      // Operar con valores exactos (todos dan fracciones sin raíz)
      var V = [["sen 30°", 1, 2], ["cos 60°", 1, 2], ["sen 90°", 1, 1], ["cos 0°", 1, 1], ["tan 45°", 1, 1], ["sen 0°", 0, 1], ["cos 90°", 0, 1],
        ["sen² 45°", 1, 2], ["cos² 45°", 1, 2], ["sen² 60°", 3, 4], ["cos² 30°", 3, 4], ["sen² 30°", 1, 4], ["cos² 60°", 1, 4], ["tan² 60°", 3, 1], ["tan² 30°", 1, 3]];
      var x = uno(V), y; do { y = uno(V); } while (y === x || (x[1] === 0 && y[1] === 0));
      var a = al(1, 4), b = al(1, 3), resta = Math.random() < 0.35;
      var num = a * x[1] * y[2] + (resta ? -1 : 1) * b * y[1] * x[2], den = x[2] * y[2];
      var termino = function (k, t) { return (k === 1 ? "" : k + " · ") + t[0]; };
      var r = fr(num, den);
      var sinK = fr(x[1] * y[2] + (resta ? -1 : 1) * y[1] * x[2], den);
      var otroSigno = fr(a * x[1] * y[2] + (resta ? 1 : -1) * b * y[1] * x[2], den);
      var sumaDeTodo = fr(a * x[1] + (resta ? -1 : 1) * b * y[1], x[2] + y[2]); // error típico: sumar numeradores y denominadores
      var porProducto = fr(a * b * x[1] * y[1], den);
      return P("Calcula el valor exacto: " + termino(a, x) + (resta ? " " + MENOS + " " : " + ") + termino(b, y), r, [sumaDeTodo, sinK, otroSigno, porProducto, fr(num + den, den), fr(num, 2 * den)],
        x[0] + " = " + fr(x[1], x[2]) + " y " + y[0] + " = " + fr(y[1], y[2]) + ". Entonces " + (a === 1 ? "" : a + " · ") + fr(x[1], x[2]) + (resta ? " " + MENOS + " " : " + ") + (b === 1 ? "" : b + " · ") + fr(y[1], y[2]) + " = " + r + ".");
    }) },
    { id: "radianes", nombre: "Grados y radianes", desc: "Convertir medidas de ángulos", crear: variantes(function () {
      // Cualquier múltiplo de 15° entre 15° y 360°: k · 15° = kπ/12
      var radianes = function (k) { var g = mcd(k, 12), nu = k / g, de = 12 / g; return (nu === 1 ? "" : nu) + "π" + (de === 1 ? "" : "/" + de); };
      var k = al(1, 24);
      var cerca = mezclar([k - 1, k + 1, k - 2, k + 2, 24 - k, 2 * k, k + 12, k - 12, k - 6, k + 6].filter(function (j) { return j >= 1 && j <= 24 && j !== k; }));
      if (Math.random() < 0.5) return P("¿Cuánto es " + (15 * k) + "° en radianes?", radianes(k), cerca.map(radianes),
        "Se multiplica por π/180: " + (15 * k) + " · π/180 = " + (15 * k) + "π/180 = " + radianes(k) + " (se simplifica la fracción).");
      return P("¿Cuántos grados son " + radianes(k) + " radianes?", (15 * k) + "°", cerca.map(function (j) { return (15 * j) + "°"; }),
        "π radianes equivalen a 180°. Al reemplazar π por 180°: " + radianes(k) + " = " + (15 * k) + "°.");
    }, function () {
      // ¿En qué cuadrante queda el ángulo?
      var t = uno(RADIANES.concat([[210, "7π/6"], [225, "5π/4"], [240, "4π/3"], [300, "5π/3"], [315, "7π/4"], [330, "11π/6"], [20, "π/9"], [100, "5π/9"], [200, "10π/9"], [280, "14π/9"]])
        .filter(function (o) { return o[0] % 90 !== 0; }));
      var cuad = ["I", "II", "III", "IV"], c = Math.floor(t[0] / 90);
      var limites = ["entre 0° y 90°", "entre 90° y 180°", "entre 180° y 270°", "entre 270° y 360°"];
      return P("¿En qué cuadrante queda un ángulo de " + t[1] + " radianes?", "Cuadrante " + cuad[c], cuad.filter(function (q, i) { return i !== c; }).map(function (q) { return "Cuadrante " + q; }),
        t[1] + " = " + t[0] + "°, que está " + limites[c] + ": cuadrante " + cuad[c] + ".");
    }) },
    { id: "leyes", nombre: "Ley del seno y del coseno", desc: "Triángulos que no son rectángulos", crear: variantes(
      function () {
        // Triángulos con lados enteros y ángulo de 60° o 120°; se pueden agrandar (k) y cambiar a por b
        var t = uno([[3, 8, 7, 60], [5, 8, 7, 60], [7, 15, 13, 60], [8, 15, 13, 60], [5, 21, 19, 60], [16, 21, 19, 60], [3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120], [11, 24, 31, 120]]);
        var k = t[1] > 10 ? 1 : al(1, 3), a = t[0] * k, b = t[1] * k, c = t[2] * k, C = t[3];
        if (Math.random() < 0.5) { var tmp = a; a = b; b = tmp; }
        var c2 = c * c, sum = a * a + b * b;
        return P("En un triángulo, a = " + a + ", b = " + b + " y el ángulo entre ellos es C = " + C + "°. ¿Cuánto mide c?", c,
          [raiz(sum), a + b, C === 60 ? raiz(sum + a * b) : raiz(sum - a * b), Math.abs(b - a)],
          "c² = a² + b² − 2ab · cos C = " + (a * a) + " + " + (b * b) + " − 2 · " + a + " · " + b + " · (" + (C === 60 ? "1/2" : MENOS + "1/2") + ") = " + c2 + ", entonces c = √" + c2 + " = " + c + ".");
      },
      function () {
        var casos = [
          function () { var a = al(2, 12); return [a, 30, 90, n(2 * a), [n(a / 2), n(a), rad(a, 3)]]; },
          function () { var a = 2 * al(2, 10); return [a, 90, 30, n(a / 2), [n(2 * a), n(a), rad(a / 2, 3)]]; },
          function () { var a = 2 * al(1, 6); return [a, 30, 45, rad(a, 2), [rad(a / 2, 2), n(2 * a), rad(a, 3)]]; },
          function () { var a = 2 * al(1, 6); return [a, 45, 30, rad(a / 2, 2), [rad(a, 2), n(a / 2), n(2 * a)]]; },
          function () { var a = al(2, 9); return [a, 30, 60, rad(a, 3), [rad(a, 2), n(2 * a), n(a / 2)]]; },
          function () { var a = 3 * al(1, 4); return [a, 60, 30, rad(a / 3, 3), [rad(a, 3), n(a / 2), n(2 * a)]]; }
        ];
        var c = uno(casos)(), a = c[0], A = c[1], B = c[2], sen = { 30: "1/2", 45: "√2/2", 60: "√3/2", 90: "1" };
        return P("En un triángulo, a = " + a + ", A = " + A + "° y B = " + B + "°. ¿Cuánto mide b? (b es el lado opuesto a B)", c[3], c[4],
          "Ley del seno: b = a · sen B / sen A = " + a + " · " + sen[B] + " ÷ " + sen[A] + " = " + c[3] + ".");
      }
    ) },
    { id: "circunferencia", nombre: "La circunferencia", desc: "Centro, radio y ecuación", crear: function () {
      var h, k; do { h = al(-6, 6); k = al(-6, 6); } while (h === 0 && k === 0);
      var R = al(2, 9);
      var tx = function (v, l) { return v === 0 ? l + "²" : "(" + l + " " + (v > 0 ? MENOS + " " : "+ ") + Math.abs(v) + ")²"; };
      var ec = function (u, v, rr) { return tx(u, "x") + " + " + tx(v, "y") + " = " + rr; };
      var cr = function (u, v, rr) { return "Centro (" + n(u) + ", " + n(v) + "), radio " + rr; };
      if (Math.random() < 0.6) return P("¿Cuál es el centro y el radio de " + ec(h, k, R * R) + "?", cr(h, k, R), [cr(-h, -k, R), cr(h, k, R * R), cr(-h, -k, R * R), cr(k, h, R)],
        "En (x − h)² + (y − k)² = r², el centro es (h, k) y el radio es √(r²). Aquí el centro es (" + n(h) + ", " + n(k) + ") y el radio √" + (R * R) + " = " + R + ".");
      return P("¿Cuál es la ecuación de la circunferencia con centro (" + n(h) + ", " + n(k) + ") y radio " + R + "?", ec(h, k, R * R), [ec(-h, -k, R * R), ec(h, k, R), ec(-h, -k, R)],
        "Se usa (x − h)² + (y − k)² = r² con h = " + n(h) + ", k = " + n(k) + " y r² = " + (R * R) + ".");
    } }
  ];

  // =====================================================================
  // ====== 11° ======
  // =====================================================================
  function flip(rel) { return { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }[rel]; }
  function igualdad(rel) { return { "<": "≤", ">": "≥", "≤": "<", "≥": ">" }[rel]; }
  var G11 = [
    { id: "funciones", nombre: "Funciones", desc: "Dominio, composición e inversa", crear: variantes(
      function () {
        var a = alNo0(-9, 9), adentro = sinParentesis(binomio(-a));
        if (Math.random() < 0.5) return P("¿Cuál es el dominio de f(x) = 1/" + binomio(-a) + "?", "ℝ − {" + n(a) + "}", ["ℝ − {" + n(-a) + "}", "ℝ", "x > " + n(a)],
          "No se puede dividir entre cero: " + adentro + " ≠ 0, o sea x ≠ " + n(a) + ".");
        return P("¿Cuál es el dominio de f(x) = √" + binomio(-a) + "?", "x ≥ " + n(a), ["x > " + n(a), "x ≥ " + n(-a), "ℝ", "x ≤ " + n(a)],
          "Dentro de la raíz cuadrada no puede quedar un número negativo: " + adentro + " ≥ 0, o sea x ≥ " + n(a) + ".");
      },
      function () {
        var a = al(2, 5), b = alNo0(-5, 5), c = al(0, 3), k = alNo0(-3, 4);
        var f = function (x) { return a * x + b; }, g = function (x) { return x * x + c; }, r = f(g(k));
        return P("Si f(x) = " + poli([a, b]) + " y g(x) = " + poli([1, 0, c]) + ", ¿cuánto es f(g(" + n(k) + "))?", r, [g(f(k)), f(k) * g(k), f(k) + g(k)],
          "Primero g(" + n(k) + ") = " + par(k) + "² " + (c ? "+ " + c + " " : "") + "= " + g(k) + ". Luego f(" + g(k) + ") = " + a + " · " + g(k) + " " + (b > 0 ? "+ " : MENOS + " ") + Math.abs(b) + " = " + n(r) + ".");
      },
      function () {
        var a = al(2, 6), b = alNo0(-9, 9);
        return P("Si f(x) = " + poli([a, b]) + ", ¿cuál es su función inversa?", "(" + poli([1, -b]) + ")/" + a, ["(" + poli([1, b]) + ")/" + a, poli([a, -b]), "1/(" + poli([a, b]) + ")"],
          "Se despeja x en y = " + poli([a, b]) + ": x = (y " + (b > 0 ? MENOS + " " : "+ ") + Math.abs(b) + ")/" + a + ". Luego se cambia y por x.");
      }
    ) },
    { id: "limites", nombre: "Límites", desc: "Reemplazar, factorizar y hacia el infinito", crear: variantes(
      function () {
        var a = alNo0(-6, 6);
        return P("lím (x → " + n(a) + ") de (" + poli([1, 0, -a * a]) + ")/" + binomio(-a), 2 * a, ["0", "No existe", a, "∞"],
          "Al reemplazar queda 0/0. Se factoriza: " + poli([1, 0, -a * a]) + " = " + fact(a, -a) + ". Se cancela " + binomio(-a) + " y queda " + sinParentesis(binomio(a)) + "; con x = " + n(a) + " da " + n(2 * a) + ".");
      },
      function () {
        var a = al(1, 4), b = al(-5, 5), c = al(-9, 9), k = al(-3, 4), r = a * k * k + b * k + c;
        return P("lím (x → " + n(k) + ") de " + poli([a, b, c]), r, [r + a, -r, "No existe", "∞"],
          "Es un polinomio: basta reemplazar x = " + n(k) + ": " + a + " · " + par(k) + "² " + (b < 0 ? MENOS + " " + Math.abs(b) : "+ " + b) + " · " + par(k) + " " + (c < 0 ? MENOS + " " + Math.abs(c) : "+ " + c) + " = " + n(r) + ".");
      },
      function () {
        var a = al(1, 9), c = al(1, 9), b = alNo0(-9, 9), d = alNo0(-9, 9), tipo = al(1, 3), num, den, r, e;
        if (tipo === 1) { num = poli([a, 0, b]); den = poli([c, 0, d]); r = fr(a, c); e = "Arriba y abajo el grado es 2: el límite es el cociente de los coeficientes principales, " + a + "/" + c + (r !== frSin(a, c) ? " = " + r : "") + "."; }
        else if (tipo === 2) { num = poli([a, b]); den = poli([c, 0, d]); r = "0"; e = "El grado de arriba (1) es menor que el de abajo (2): el límite es 0."; }
        else { num = poli([a, 0, b]); den = poli([c, d]); r = "∞"; e = "El grado de arriba (2) es mayor que el de abajo (1): el límite es infinito."; }
        return P("lím (x → ∞) de (" + num + ")/(" + den + ")", r, ["∞", "0", fr(a, c), fr(b, d), "1"], e);
      }
    ) },
    { id: "derivadas", nombre: "Derivadas", desc: "Regla de la potencia", crear: variantes(
      function () {
        var a = al(1, 9), e = al(2, 7);
        return P("Si f(x) = " + mono(a, potx(e)) + ", ¿cuál es f′(x)?", mono(a * e, potx(e - 1)), [mono(a * e, potx(e)), mono(a, potx(e - 1)), mono(a * (e - 1), potx(e - 1)), mono(a * e, potx(e + 1))],
          "Se multiplica por el exponente y se le resta 1: " + (a === 1 ? "" : a + " · ") + e + " · " + potx(e - 1) + " = " + mono(a * e, potx(e - 1)) + ".");
      },
      function () {
        var a = alNo0(-4, 4), b = al(-9, 9), c = alNo0(-9, 9), d = alNo0(-9, 9), r = poli([3 * a, 2 * b, c]);
        return P("Si f(x) = " + poli([a, b, c, d]) + ", ¿cuál es f′(x)?", r, [poli([3 * a, 2 * b, c, 0]), poli([a, b, c]), poli([3 * a, 2 * b, c + d]), poli([3 * a, 2 * b])],
          "Se deriva cada término: " + mono(a, "x³") + " → " + mono(3 * a, "x²") + (b ? ", " + mono(b, "x²") + " → " + mono(2 * b, "x") : "") + ", " + mono(c, "x") + " → " + n(c) + " y la constante → 0. Queda " + r + ".");
      },
      function () {
        var e = al(2, 4), k = al(2, 4), r = e * Math.pow(k, e - 1);
        return P("Si f(x) = x" + sup(e) + ", ¿cuánto es f′(" + k + ")?", r, [Math.pow(k, e), e * k, (e - 1) * Math.pow(k, e - 1), e * Math.pow(k, e)],
          "f′(x) = " + mono(e, potx(e - 1)) + ", y f′(" + k + ") = " + e + " · " + k + sup(e - 1) + " = " + r + ".");
      }
    ) },
    { id: "conteo", nombre: "Conteo y probabilidad", desc: "Permutaciones, combinaciones y azar", crear: variantes(
      function () {
        var k = al(3, 7), r = factorial(k), ctx = uno([["libros distintos en un estante", "ordenar"], ["amigos en una fila para una foto", "acomodar"], ["cuadros en una pared", "colgar en orden"]]);
        return P("¿De cuántas formas se pueden " + ctx[1] + " " + k + " " + ctx[0] + "?", r, [k * k, k * (k + 1) / 2, k * (k - 1), r / 2],
          k + "! = " + rango(1, k).reverse().join(" × ") + " = " + n(r) + ".");
      },
      function () {
        // Principio de multiplicación
        var a = al(2, 6), b = al(2, 6), c = al(2, 5), r = a * b * c;
        var cosa = uno([[cant(a, "camisa", "camisas") + ", " + cant(b, "pantalón", "pantalones") + " y " + cant(c, "par de zapatos", "pares de zapatos"), "vestirte"],
          [cant(a, "sopa", "sopas") + ", " + cant(b, "plato fuerte", "platos fuertes") + " y " + cant(c, "postre", "postres"), "armar un almuerzo"],
          [cant(a, "color de carcasa", "colores de carcasa") + ", " + cant(b, "tamaño de pantalla", "tamaños de pantalla") + " y " + cant(c, "capacidad", "capacidades"), "escoger un celular"]]);
        return P("Tienes " + cosa[0] + ". ¿De cuántas formas distintas puedes " + cosa[1] + "?", r, [a + b + c, a * b + c, a * b * c - 1, Math.max(a, b, c) * 3],
          "Por cada opción de lo primero hay " + b + " de lo segundo y " + c + " de lo tercero: " + a + " × " + b + " × " + c + " = " + r + ".");
      },
      function () {
        // Sacar dos bolas sin devolver la primera
        var a = al(2, 7), b = al(2, 7), t = a + b, num = a * (a - 1), den = t * (t - 1);
        return P("Una bolsa tiene " + a + " bolas rojas y " + b + " azules. Sacas dos, una después de la otra, sin devolver la primera. ¿Cuál es la probabilidad de que las dos sean rojas?",
          fr(num, den), [fr(a * a, t * t), fr(a, t), fr(a - 1, t - 1), fr(2 * a, t)],
          "Primera roja: " + a + "/" + t + ". Quedan " + (a - 1) + " rojas de " + (t - 1) + ": " + (a - 1) + "/" + (t - 1) + ". Se multiplican: " + frSin(num, den) + (fr(num, den) !== frSin(num, den) ? " = " + fr(num, den) : "") + ".");
      },
      function () {
        var N = al(5, 12), k = al(2, 4), C = comb(N, k), V = C * factorial(k);
        return P("¿Cuántos grupos de " + k + " estudiantes se pueden formar con " + N + " estudiantes? (No importa el orden.)", C, [V, N * k, C + N],
          "C(" + N + ", " + k + ") = (" + rango(N - k + 1, N).reverse().join(" · ") + ") ÷ (" + rango(1, k).reverse().join(" · ") + ") = " + C + ".");
      },
      function () {
        var N = al(5, 10), r = N * (N - 1) * (N - 2);
        return P("En una carrera hay " + N + " atletas. ¿De cuántas formas se pueden repartir las medallas de oro, plata y bronce?", r, [comb(N, 3), N * N * N, 3 * N],
          "Importa el orden: " + N + " posibles para oro, " + (N - 1) + " para plata y " + (N - 2) + " para bronce: " + N + " × " + (N - 1) + " × " + (N - 2) + " = " + n(r) + ".");
      },
      function () {
        var q = uno([
          ["Lanzas dos monedas. ¿Cuál es la probabilidad de sacar dos caras?", "1/4", ["1/2", "1/3", "3/4"], "Resultados posibles: CC, CS, SC, SS (4). Solo uno es CC: 1/4."],
          ["Lanzas dos monedas. ¿Cuál es la probabilidad de sacar al menos una cara?", "3/4", ["1/2", "2/3", "1/4"], "Resultados posibles: CC, CS, SC, SS (4). Tres tienen al menos una cara: 3/4."],
          ["Lanzas dos dados. ¿Cuál es la probabilidad de que la suma sea 7?", "1/6", ["7/36", "1/12", "1/11"], "Hay 36 resultados y 6 suman 7 (1+6, 2+5, 3+4, 4+3, 5+2, 6+1): 6/36 = 1/6."],
          ["Lanzas dos dados. ¿Cuál es la probabilidad de que la suma sea 12?", "1/36", ["1/12", "1/6", "1/11"], "Hay 36 resultados y solo 6+6 suma 12: 1/36."],
          ["Lanzas dos dados. ¿Cuál es la probabilidad de sacar el mismo número en los dos?", "1/6", ["1/36", "1/12", "1/3"], "Hay 36 resultados y 6 son dobles (1-1, 2-2, …, 6-6): 6/36 = 1/6."]
        ]);
        return P(q[0], q[1], q[2], q[3]);
      }
    ) },
    { id: "desigualdades", nombre: "Desigualdades y valor absoluto", desc: "Intervalos y cambio de sentido", crear: variantes(
      function () {
        var a, b = al(-9, 9), x0 = al(-6, 8), rel = uno(["<", ">", "≤", "≥"]);
        do { a = alNo0(-5, 5); } while (Math.abs(a) < 2);
        var c = a * x0 + b, sol = a > 0 ? rel : flip(rel);
        return P("Resuelve: " + poli([a, b]) + " " + rel + " " + n(c), "x " + sol + " " + n(x0), ["x " + flip(sol) + " " + n(x0), "x " + sol + " " + n(-x0), "x " + igualdad(sol) + " " + n(x0), "x " + flip(sol) + " " + n(-x0)],
          mono(a, "x") + " " + rel + " " + n(c) + " " + (b >= 0 ? MENOS + " " + b : "+ " + (-b)) + " = " + n(c - b) + ". Se divide entre " + n(a) + (a > 0 ? " (positivo, la desigualdad no cambia)" : " (negativo, la desigualdad cambia de sentido)") + ": x " + sol + " " + n(x0) + ".");
      },
      function () {
        var a = al(-5, 6), b = al(1, 6), menor = Math.random() < 0.5, izq = n(a - b), der = n(a + b);
        var intervalo = izq + " < x < " + der, fuera = "x < " + izq + " o x > " + der, abs = "|" + poli([1, -a]) + "|";
        if (menor) return P("Resuelve: " + abs + " < " + b, intervalo, ["x < " + der, n(-(a + b)) + " < x < " + der, fuera, "x > " + izq],
          abs + " < " + b + " significa que x está a menos de " + b + " unidades de " + n(a) + ": " + intervalo + ".");
        return P("Resuelve: " + abs + " > " + b, fuera, [intervalo, "x > " + der, "x < " + n(-(a + b)) + " o x > " + der, "x < " + izq],
          abs + " > " + b + " significa que x está a más de " + b + " unidades de " + n(a) + ": " + fuera + ".");
      }
    ) }
  ];

  // ====== Lista final de grados ======
  // Cómo se agrupan en Primaria y Bachiller se define en src/logica/cursos.js
  var GRADOS = [
    { n: 1, temas: G1 }, { n: 2, temas: G2 }, { n: 3, temas: G3 }, { n: 4, temas: G4 }, { n: 5, temas: G5 }, { n: 6, temas: G6 },
    { n: 7, temas: G7 }, { n: 8, temas: G8 }, { n: 9, temas: G9 }, { n: 10, temas: G10 }, { n: 11, temas: G11 }
  ];
  GRADOS.forEach(function (g) { g.temas.forEach(function (t) { t.grado = g.n; }); });

  export { GRADOS, armar };
