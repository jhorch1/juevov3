// ====== Reto Saber · Matemáticas por grados ======
// Las preguntas salen de temas.js (MATE.GRADOS y MATE.armar). Este archivo maneja las pantallas y el juego.

var GRADOS = MATE.GRADOS;
var PREGUNTAS_POR_RONDA = 6;
var LETRAS = ["A", "B", "C", "D"];
var STORE_KEY = "retosaber-mat-mejores";
var GRADO_KEY = "retosaber-mat-grado";
// Segundos que tarda una respuesta en caer en el modo arcade, para 1° a 11°.
// Los primeros grados apenas están aprendiendo a leer; los últimos hacen cuentas más largas.
var SEGUNDOS_CAIDA = [10, 9, 8.5, 8.5, 8.5, 9, 9.5, 10, 11, 11, 12];

// ====== Utilidades ======
function $(id) { return document.getElementById(id); }
function loadBest() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
}
function saveBest(key, value) {
  try {
    var b = loadBest();
    if (!(b[key] >= value)) { b[key] = value; localStorage.setItem(STORE_KEY, JSON.stringify(b)); }
  } catch (e) { /* sin almacenamiento: no pasa nada */ }
}
function show(name) {
  ["home", "game", "result"].forEach(function (id) { $(id).hidden = id !== name; });
  window.scrollTo(0, 0);
}
function metaDelGrado(g) { return g <= 5 ? 4 : 5; } // aciertos para que Blobi explote
// 3 estrellas: todo bien. 2: llegó a la meta. 1: al menos un tercio bien.
function estrellas(n, meta, total) { return n === total ? 3 : n >= meta ? 2 : n >= Math.ceil(total / 3) ? 1 : 0; }

// ====== Estado ======
var state = { grado: 1, mode: "arcade", tema: 0, qs: [], i: 0, score: 0, streak: 0, correct: 0, lives: 3, goal: 4, boom: false, locked: false };
try { var g0 = parseInt(localStorage.getItem(GRADO_KEY), 10); if (g0 >= 1 && g0 <= GRADOS.length) state.grado = g0; } catch (e) { /* nada */ }
function gradoActual() { return GRADOS[state.grado - 1]; }
function temaActual() { return gradoActual().temas[state.tema]; }
function bestKey(temaId) { return "g" + state.grado + "-" + temaId + (state.mode === "arcade" ? "-a" : ""); }

// ====== Inicio ======
// Los grados se agrupan en dos cursos que se despliegan al tocarlos.
// Para mover el límite (por ejemplo, Primaria de 1° a 5°) basta con cambiar "hasta" y "desde".
var GRUPOS = [
  { id: "primaria", nombre: "Primaria", desde: 1, hasta: 6 },
  { id: "bachiller", nombre: "Bachiller", desde: 7, hasta: 11 }
];
function grupoDe(n) { return GRUPOS.filter(function (gr) { return n >= gr.desde && n <= gr.hasta; })[0]; }
var ultimoGrado = {};            // último grado elegido en cada curso, para volver a él
ultimoGrado[grupoDe(state.grado).id] = state.grado;
var panelAbierto = true;         // si se ven los grados del curso elegido
var grupoPintado = null;         // para animar solo cuando cambia el curso

function elegirGrado(n) {
  state.grado = n;
  ultimoGrado[grupoDe(n).id] = n;
  try { localStorage.setItem(GRADO_KEY, String(n)); } catch (e) { /* nada */ }
  renderGrados(); renderTemas();
}

function renderGrados() {
  var actual = grupoDe(state.grado);

  // Botones de curso
  var cajaGrupos = $("grupos");
  cajaGrupos.innerHTML = "";
  GRUPOS.forEach(function (gr) {
    var abierto = gr === actual && panelAbierto;
    var b = document.createElement("button");
    b.className = "level grupo";
    b.setAttribute("aria-pressed", gr === actual ? "true" : "false");
    b.setAttribute("aria-expanded", abierto ? "true" : "false");
    b.setAttribute("aria-controls", "grados");
    b.innerHTML = "<b>" + gr.nombre + " <span class='chev' aria-hidden='true'>▾</span></b>" +
      "<span>Grados " + gr.desde + "° a " + gr.hasta + "°</span>";
    b.addEventListener("click", function () {
      if (gr === actual) {
        // Tocar el curso que ya está elegido lo pliega o lo despliega
        panelAbierto = !panelAbierto;
        renderGrados();
      } else {
        panelAbierto = true;
        elegirGrado(ultimoGrado[gr.id] || gr.desde);
      }
    });
    cajaGrupos.appendChild(b);
  });

  // Grados del curso abierto
  var box = $("grados");
  box.innerHTML = "";
  box.hidden = !panelAbierto;
  box.setAttribute("aria-label", "Grados de " + actual.nombre);
  box.style.setProperty("--n", actual.hasta - actual.desde + 1);
  for (var n = actual.desde; n <= actual.hasta; n++) {
    (function (n) {
      var b = document.createElement("button");
      b.className = "grado";
      b.textContent = n + "°";
      b.setAttribute("aria-label", "Grado " + n);
      b.setAttribute("aria-pressed", n === state.grado ? "true" : "false");
      b.addEventListener("click", function () { elegirGrado(n); });
      box.appendChild(b);
    })(n);
  }
  // La animación de apertura solo se repite cuando cambia el curso o se vuelve a desplegar
  if (grupoPintado !== actual.id + panelAbierto) {
    box.classList.remove("abre"); void box.offsetWidth; box.classList.add("abre");
    grupoPintado = actual.id + panelAbierto;
  }

  var g = gradoActual();
  $("etapa").innerHTML = "<b>" + g.n + "°</b> · " + actual.nombre + " · " + g.temas.length + " temas";
}

function renderTemas() {
  var best = loadBest(), g = gradoActual(), meta = metaDelGrado(g.n);
  var box = $("temas");
  box.innerHTML = "";
  $("pasoTema").textContent = "Paso 3 · Elige un tema de " + g.n + "°";
  g.temas.forEach(function (t, idx) {
    var b = document.createElement("button");
    b.className = "area tema";
    var mejor = best[bestKey(t.id)];
    var st = mejor != null ? estrellas(mejor, meta, PREGUNTAS_POR_RONDA) : 0;
    b.innerHTML = "<b></b><span class='desc'></span>" +
      "<span class='best'>" + (mejor != null ? "Mejor: " + mejor + " de " + PREGUNTAS_POR_RONDA +
        " <span class='st' aria-label='" + st + " estrellas'>" + "★★★".slice(0, st) + "<i>" + "★★★".slice(st) + "</i></span>" : "Aún sin jugar") + "</span>" +
      "<span class='play'>Jugar →</span>";
    b.querySelector("b").textContent = t.nombre;
    b.querySelector(".desc").textContent = t.desc;
    b.addEventListener("click", function () { startGame(idx); });
    box.appendChild(b);
  });
}

document.querySelectorAll("[data-mode]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    state.mode = btn.getAttribute("data-mode");
    document.querySelectorAll("[data-mode]").forEach(function (o) { o.setAttribute("aria-pressed", o === btn ? "true" : "false"); });
    renderTemas();
  });
});

// ====== Juego ======
function startGame(idx) {
  state.tema = idx;
  var tema = temaActual(), vistas = {}, intentos = 0;
  state.qs = [];
  // Se piden preguntas nuevas hasta tener las de la ronda sin repetir ninguna (si el tema lo permite)
  while (state.qs.length < PREGUNTAS_POR_RONDA) {
    var q = MATE.armar(tema);
    intentos++;
    if (vistas[q.text] && intentos < 80) continue;
    vistas[q.text] = true;
    state.qs.push(q);
  }
  state.i = 0; state.score = 0; state.streak = 0; state.correct = 0; state.lives = 3;
  state.goal = metaDelGrado(state.grado); state.boom = false;
  $("pet").className = "pet"; $("pet").style.setProperty("--s", "0.4");
  arc.bx = 0;
  $("areaChip").textContent = state.grado + "° · " + tema.nombre;
  show("game");
  renderQuestion();
}

function renderQuestion() {
  var q = state.qs[state.i];
  state.locked = false;
  $("qText").textContent = q.text;
  $("progressText").textContent = "Pregunta " + (state.i + 1) + " de " + state.qs.length;
  $("bar").style.width = (state.i / state.qs.length * 100) + "%";
  $("progress").setAttribute("aria-valuenow", Math.round(state.i / state.qs.length * 100));
  $("score").textContent = state.score;
  $("streak").textContent = state.streak;
  petText();
  $("feedback").hidden = true;
  $("next").hidden = true;
  var card = $("card");
  card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  var box = $("options");
  box.innerHTML = "";
  var arcade = state.mode === "arcade";
  box.hidden = arcade;
  $("field").hidden = !arcade;
  $("hint").hidden = !arcade;
  $("livesWrap").hidden = !arcade;
  renderLives();
  if (arcade) { startFall(); return; }
  q.options.forEach(function (opt, idx) {
    var b = document.createElement("button");
    b.className = "opt";
    b.innerHTML = "<span class='letter'>" + LETRAS[idx] + "</span><span class='txt'></span><span class='mark'></span>";
    b.querySelector(".txt").textContent = opt;
    b.addEventListener("click", function () { answer(idx); });
    box.appendChild(b);
  });
}

function answer(idx) {
  if (state.locked) return;
  state.locked = true;
  var q = state.qs[state.i];
  var ok = q.options[idx] === q.correct;
  $("options").querySelectorAll(".opt").forEach(function (b, n) {
    b.disabled = true;
    if (q.options[n] === q.correct) { b.classList.add("correct"); b.querySelector(".mark").textContent = "✓"; }
    else if (n === idx) { b.classList.add("wrong"); b.querySelector(".mark").textContent = "✗"; }
    else b.classList.add("dim");
  });
  if (state.mode === "arcade") {
    arc.bubbles.forEach(function (b, n) {
      if (q.options[n] === q.correct) b.el.classList.add("correct");
      else if (n === idx) b.el.classList.add("wrong");
      else b.el.classList.add("dim");
    });
  }
  var fb = $("feedback");
  if (ok) {
    state.correct++; state.streak++;
    var pts = 10 + (state.streak >= 3 ? 5 : 0);
    state.score += pts;
    fb.className = "feedback";
    fb.innerHTML = "<strong>¡Correcto! +" + pts + " puntos" + (state.streak >= 3 ? " (racha)" : "") + "</strong>";
    growPet(true);
  } else {
    state.streak = 0;
    if (state.mode === "arcade") { state.lives--; renderLives(); }
    growPet(false);
    fb.className = "feedback bad";
    fb.innerHTML = "<strong></strong>";
    fb.querySelector("strong").textContent = "Casi. La respuesta era «" + q.correct + "»";
  }
  var p = document.createElement("span");
  p.textContent = q.why;
  fb.appendChild(p);
  fb.hidden = false;
  $("score").textContent = state.score;
  $("streak").textContent = state.streak;
  var next = $("next");
  var ultima = state.i === state.qs.length - 1 || (state.mode === "arcade" && state.lives <= 0);
  next.textContent = state.correct >= state.goal && !state.boom ? "¡Hacer explotar a Blobi!" : ultima ? "Ver resultado" : "Siguiente";
  next.hidden = false;
  next.focus();
}

// Pasa a la siguiente pregunta o al resultado
function avanzar() {
  var sinVidas = state.mode === "arcade" && state.lives <= 0;
  if (state.i < state.qs.length - 1 && !sinVidas) { state.i++; renderQuestion(); }
  else finish();
}
$("next").addEventListener("click", function () {
  if (state.correct >= state.goal && !state.boom) { explode(); return; }
  avanzar();
});
$("quit").addEventListener("click", function () { stopArcade(); renderTemas(); show("home"); });

// Teclado. Tranquilo: A-D o 1-4 responde. Arcade: flechas mueven la mochila; A-D o 1-4 la llevan a esa columna.
document.addEventListener("keydown", function (e) {
  if ($("game").hidden) return;
  var k = e.key.toLowerCase(), n = -1;
  if (k >= "1" && k <= "4") n = parseInt(k, 10) - 1;
  else if (k.length === 1 && k >= "a" && k <= "d") n = k.charCodeAt(0) - 97;
  if (state.mode === "arcade") {
    if (!arc.running) return;
    if (k === "arrowleft") { arc.keys.left = true; e.preventDefault(); }
    else if (k === "arrowright") { arc.keys.right = true; e.preventDefault(); }
    else if (n >= 0) { arc.tx = (n + 0.5) * arc.W / 4; }
    return;
  }
  if (state.locked) return;
  if (n >= 0 && n < state.qs[state.i].options.length) { e.preventDefault(); answer(n); }
});
document.addEventListener("keyup", function (e) {
  var k = e.key.toLowerCase();
  if (k === "arrowleft") arc.keys.left = false;
  if (k === "arrowright") arc.keys.right = false;
});

// ====== Modo arcade: 4 respuestas caen, la mochila se mueve debajo de una columna ======
var arc = { raf: 0, last: 0, bubbles: [], bx: 0, tx: 0, W: 0, H: 0, top: 0, speed: 60, keys: {}, running: false };
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function stopArcade() { arc.running = false; cancelAnimationFrame(arc.raf); }

function renderLives() {
  var h = "";
  for (var i = 0; i < 3; i++) h += "<span" + (i < state.lives ? "" : " class='gone'") + ">♥</span>";
  $("lives").innerHTML = h;
  $("lives").setAttribute("aria-label", "Vidas: " + state.lives);
}

function placeBasket() {
  var bw = arc.W / 4 - 8;
  var bk = $("basket");
  bk.style.width = bw + "px";
  bk.style.transform = "translateX(" + (arc.bx - bw / 2) + "px)";
}

function startFall() {
  var field = $("field");
  Array.prototype.forEach.call(field.querySelectorAll(".bubble"), function (b) { b.remove(); });
  arc.W = field.clientWidth; arc.H = field.clientHeight; arc.top = arc.H - 46;
  if (!arc.bx) { arc.bx = arc.tx = arc.W / 2; }
  var q = state.qs[state.i];
  arc.bubbles = q.options.map(function (opt, i) {
    var el = document.createElement("div");
    el.className = "bubble";
    el.textContent = opt;
    el.style.left = "calc(" + (i * 25) + "% + 5px)";
    field.appendChild(el);
    var h = el.offsetHeight;
    el.style.transform = "translateY(" + (-h - 6) + "px)";
    return { el: el, h: h, y: -h - 6 };
  });
  // Velocidad según el grado (más tiempo en los primeros grados) y un poco más rápida en cada pregunta
  var recorrido = arc.top + 80;
  arc.speed = recorrido / SEGUNDOS_CAIDA[state.grado - 1] * (1 + state.i * 0.05);
  arc.last = 0; arc.running = true;
  placeBasket();
  cancelAnimationFrame(arc.raf);
  arc.raf = requestAnimationFrame(tick);
}

function tick(ts) {
  if (!arc.running) return;
  if (!arc.last) arc.last = ts;
  var dt = Math.min(0.05, (ts - arc.last) / 1000);
  arc.last = ts;
  arc.W = $("field").clientWidth;
  var lane = arc.W / 4;
  if (arc.keys.left) arc.tx -= 520 * dt;
  if (arc.keys.right) arc.tx += 520 * dt;
  arc.tx = clamp(arc.tx, lane / 2, arc.W - lane / 2);
  arc.bx += (arc.tx - arc.bx) * Math.min(1, dt * 14);
  placeBasket();
  var landed = false;
  arc.bubbles.forEach(function (b) {
    b.y += arc.speed * dt;
    b.el.style.transform = "translateY(" + b.y + "px)";
    if (b.y + b.h >= arc.top) landed = true;
  });
  if (landed) { land(); return; }
  arc.raf = requestAnimationFrame(tick);
}

// Al llegar abajo, cuenta la columna donde quedó la mochila
function land() {
  arc.running = false;
  var idx = clamp(Math.floor(arc.bx / (arc.W / 4)), 0, 3);
  arc.bubbles.forEach(function (b) { b.el.style.transform = "translateY(" + (arc.top - b.h) + "px)"; });
  answer(idx);
}

function pointTo(e) { arc.tx = e.clientX - $("field").getBoundingClientRect().left; }
$("field").addEventListener("pointermove", pointTo);
$("field").addEventListener("pointerdown", pointTo);

// ====== Blobi: crece con cada acierto y explota al llegar a la meta ======
function petText() {
  var t;
  if (state.boom) t = state.correct === state.qs.length ? "¡Explotó! Vas perfecto." : "¡Explotó! Responde las que faltan para buscar las 3 estrellas.";
  else {
    var faltan = state.goal - state.correct;
    t = faltan > 0 ? "Crece con cada acierto. " + (faltan === 1 ? "Falta 1 acierto" : "Faltan " + faltan + " aciertos") + " para que explote." : "¡Está lleno! Ya puede explotar.";
  }
  $("petText").textContent = t;
  if (!state.boom) $("pet").style.setProperty("--s", (0.4 + 0.6 * Math.min(1, state.correct / state.goal)).toFixed(3));
}
function growPet(ok) {
  petText();
  if (state.boom) return; // Blobi ya explotó en esta ronda
  var pet = $("pet");
  pet.classList.remove("happy", "sad", "tense");
  void pet.offsetWidth;
  if (ok) pet.classList.add(state.correct >= state.goal ? "tense" : "happy");
  else pet.classList.add("sad");
}
function explode() {
  state.boom = true;
  $("next").hidden = true;
  var stage = $("petStage"), pet = $("pet");
  var colors = ["#ffd84d", "#ff6b6b", "#4dd2ff", "#7be07b", "#ff9ff3", "#ffffff"];
  pet.classList.remove("tense");
  pet.classList.add("gone");
  for (var i = 0; i < 26; i++) {
    var b = document.createElement("span");
    b.className = "bit";
    b.style.background = colors[i % colors.length];
    stage.appendChild(b);
    var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 140;
    (function (el, x, y) {
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        el.style.transform = "translate(" + x + "px," + y + "px)"; el.style.opacity = "0";
      }); });
      setTimeout(function () { el.remove(); }, 1000);
    })(b, Math.cos(a) * d, Math.sin(a) * d);
  }
  var t = document.createElement("div");
  t.className = "boom"; t.textContent = "¡BOOM!";
  stage.appendChild(t);
  // Después de la explosión la ronda sigue: así se pueden ganar las 3 estrellas
  setTimeout(function () { t.remove(); avanzar(); }, 1100);
}

// ====== Resultado ======
var STAR = "<svg viewBox='0 0 24 24' class='{c}'><path d='M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z'/></svg>";
function finish() {
  stopArcade();
  var n = state.correct, total = state.qs.length, st = estrellas(n, state.goal, total);
  saveBest(bestKey(temaActual().id), n);
  var html = "";
  for (var s = 0; s < 3; s++) html += STAR.replace("{c}", s < st ? "on" : "off");
  $("stars").innerHTML = html;
  var sinVidas = state.mode === "arcade" && state.lives <= 0 && state.i < total - 1;
  var titulo, msg;
  if (n === total) { titulo = "¡Perfecto!"; msg = "Respondiste todo bien y ganaste las 3 estrellas."; }
  else if (state.boom) { titulo = "¡Tema superado!"; msg = "Blobi explotó con tus " + state.goal + " aciertos. Responde las " + total + " bien para ganar 3 estrellas."; }
  else if (sinVidas) { titulo = "Se acabaron las vidas"; msg = "Lee con calma las explicaciones y vuelve a intentarlo. También puedes probar el modo Tranquilo."; }
  else { titulo = "Blobi no alcanzó a explotar"; msg = "Necesitabas " + state.goal + " aciertos. Lee las explicaciones y vuelve a intentarlo."; }
  $("resTitle").textContent = titulo;
  $("resScore").textContent = n + " de " + total;
  $("resPoints").textContent = state.score + " puntos";
  $("resMsg").textContent = msg;
  var hayOtro = state.tema < gradoActual().temas.length - 1;
  $("nextTopic").hidden = !(n >= state.goal && hayOtro);
  show("result");
}
$("again").addEventListener("click", function () { startGame(state.tema); });
$("nextTopic").addEventListener("click", function () { startGame(state.tema + 1); });
$("change").addEventListener("click", function () { renderTemas(); show("home"); });

renderGrados();
renderTemas();
