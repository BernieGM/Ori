/* ============ Utilidades ============ */
const $ = (id) => document.getElementById(id);
const rand = (a, b) => Math.random() * (b - a) + a;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const snow = $("snow");
const NS = "http://www.w3.org/2000/svg";

/* ============ Nieve (copos con animación CSS) ============ */
function addFlakes(n) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const f = document.createElement("span");
    const size = rand(2, 6);
    f.className = "flake";
    f.style.cssText = `left:${rand(0, 100)}%;width:${size}px;height:${size}px;opacity:${rand(.4, .9)};` +
      `--drift:${rand(-60, 60)}px;animation-duration:${rand(7, 15)}s;animation-delay:${-rand(0, 15)}s`;
    frag.appendChild(f);
  }
  snow.appendChild(frag);
}
addFlakes(55);

/* ============ Corazones flotantes de fondo ============ */
(function () {
  const box = $("floaters");
  for (let i = 0; i < 9; i++) {
    const h = document.createElement("span");
    h.className = "floater";
    h.textContent = "❤";
    h.style.cssText = `left:${rand(3, 97)}%;font-size:${rand(.8, 1.6)}rem;--sway:${rand(-40, 40)}px;` +
      `animation-duration:${rand(12, 22)}s;animation-delay:${-rand(0, 20)}s`;
    box.appendChild(h);
  }
})();

/* ============ Luces del árbol (círculos SVG en posiciones aleatorias) ============ */
(function () {
  const g = $("luces");
  const colors = ["#f2c46d", "#e8607a", "#fbeed3", "#f2c46d"];
  for (let i = 0; i < 34; i++) {
    const y = rand(40, 205);
    const half = Math.min(78, (y - 18) * 0.42); // el árbol se ensancha hacia abajo
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", 100 + rand(-half, half) * 0.9);
    c.setAttribute("cy", y);
    c.setAttribute("r", rand(2, 3.4));
    c.setAttribute("fill", colors[i % colors.length]);
    c.setAttribute("class", "bulb");
    c.style.animationDelay = `${-rand(0, 2.4)}s`;
    c.style.filter = "drop-shadow(0 0 4px currentColor)";
    g.appendChild(c);
  }
})();

/* ============ Rastro de destellos con el cursor / dedo ============ */
let lastSpark = 0;
addEventListener("pointermove", (e) => {
  if (reduced || e.timeStamp - lastSpark < 45) return; // limita la frecuencia
  lastSpark = e.timeStamp;
  const s = document.createElement("span");
  s.className = "spark";
  s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${rand(-18, 18)}px;--dy:${rand(6, 28)}px`;
  document.body.appendChild(s);
  s.addEventListener("animationend", () => s.remove());
});

/* ============ Explosión de corazones y destellos ============ */
function celebrate() {
  const box = $("burst");
  const icons = ["❤", "💖", "✨", "★", "❤", "✦"];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement("span");
    const ang = rand(0, Math.PI * 2), dist = rand(120, Math.min(innerWidth, 700) * 0.75);
    p.className = "pop";
    p.textContent = icons[i % icons.length];
    p.style.color = i % 3 ? "#e8607a" : "#f2c46d";
    p.style.cssText += `--x:${Math.cos(ang) * dist}px;--y:${Math.sin(ang) * dist - 80}px;--r:${rand(-90, 90)}deg;--s:${rand(1, 2.2)}rem;animation-delay:${rand(0, .35)}s`;
    box.appendChild(p);
    p.addEventListener("animationend", () => p.remove());
  }
}

/* ============ Efecto máquina de escribir ============ */
function typeLines() {
  const els = [...document.querySelectorAll(".tw")];
  els.forEach((el) => (el.textContent = ""));
  const token = ++typeLines.run; // permite cancelar si ella vuelve atrás
  let i = 0;
  (function next() {
    if (token !== typeLines.run) return;
    if (i >= els.length) { // al terminar, mostramos la tarjeta y el botón
      document.querySelectorAll(".reveal").forEach((r, k) => setTimeout(() => r.classList.add("show"), k * 500));
      return;
    }
    const el = els[i++], text = el.dataset.text;
    el.classList.add("typing");
    let c = 0;
    const timer = setInterval(() => {
      if (token !== typeLines.run) return clearInterval(timer);
      el.textContent = text.slice(0, ++c);
      if (c >= text.length) { clearInterval(timer); el.classList.remove("typing"); setTimeout(next, 350); }
    }, reduced ? 1 : 42);
  })();
}
typeLines.run = 0;

/* ============ Cambio de pantalla ============ */
function showScreen(from, to, done) {
  from.classList.add("leaving");
  from.classList.remove("active");
  setTimeout(() => {
    from.classList.remove("leaving");
    to.classList.add("active");
    window.scrollTo(0, 0);
    if (done) done();
  }, reduced ? 0 : 800);
}

const inv = $("invitacion"), res = $("respuesta");

/* Botón SÍ: celebración + más nieve + transición a la pantalla 2 */
$("btn-si").addEventListener("click", () => {
  celebrate();
  addFlakes(70); // nieve más intensa
  showScreen(inv, res, typeLines);
});

/* Botón "Volver": regresa a la primera pantalla */
$("btn-volver").addEventListener("click", () => {
  typeLines.run++; // cancela cualquier escritura pendiente
  document.querySelectorAll(".reveal").forEach((r) => r.classList.remove("show"));
  showScreen(res, inv);
});

/* El botón "No..." no tiene ningún listener: no hace absolutamente nada. */
