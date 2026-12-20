// Vorix Media HQ. Motion only: every word and link works without this file.
const $ = id => document.getElementById(id), root = document.documentElement, quiet = matchMedia("(prefers-reduced-motion: reduce)");
let calm = quiet.matches;

// Menu and bar
const bar = $("bar"), menu = $("menu"), open = on => { bar.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
menu.onclick = () => open(!bar.classList.contains("open"));
$("nav").onclick = e => e.target.closest("a") && open(false);
addEventListener("keydown", e => { if (e.key === "Escape" && bar.classList.contains("open")) { open(false); menu.focus(); } });
const shade = () => bar.classList.toggle("solid", scrollY > 40); addEventListener("scroll", shade, { passive: true }); shade();
const here = new IntersectionObserver(all => all.forEach(x => { const a = document.querySelector(`nav a[href="#${x.target.id}"]`); if (a) x.isIntersecting ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }), { rootMargin: "-45% 0px -50%" });
document.querySelectorAll("main > section").forEach(s => here.observe(s));

// Scroll reveals
if (!calm) {
  root.classList.add("moving");
  const seen = new IntersectionObserver(all => all.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); seen.unobserve(x.target); } }), { rootMargin: "0px 0px -8%" });
  document.querySelectorAll("[data-rise]").forEach(e => seen.observe(e));
}

// One clock for all canvases; each draws only while it is on screen
const scenes = [];
let clock = 0, last = 0, running = 0;
function scene(canvas, draw, size) {
  const g = canvas.getContext("2d"), s = { on: false, draw: t => draw(g, canvas.width, canvas.height, t), fit() { const r = Math.min(devicePixelRatio, 1.5), b = canvas.getBoundingClientRect(); canvas.width = b.width * r; canvas.height = b.height * r; size?.(r); s.draw(clock); } };
  new IntersectionObserver(([x]) => { s.on = x.isIntersecting; wake(); }).observe(canvas); scenes.push(s); return s;
}
const moving = () => !calm && !document.hidden && scenes.some(s => s.on);
function wake() { if (!running && moving()) { last = performance.now(); running = requestAnimationFrame(tick); } }
function tick(now) { clock += Math.min(Math.max(now - last, 0), 50) / 1000; last = now; scenes.forEach(s => s.on && s.draw(clock)); running = moving() ? requestAnimationFrame(tick) : 0; }
document.addEventListener("visibilitychange", wake);
const still = $("still"); still.hidden = quiet.matches;
still.onclick = () => { calm = !calm; root.classList.toggle("calm", calm); still.setAttribute("aria-pressed", calm); still.textContent = calm ? "Play motion" : "Pause motion"; wake(); };

const aim = { x: 0 }; addEventListener("pointermove", e => { if (e.pointerType === "mouse") aim.x = e.clientX / innerWidth * 2 - 1; }, { passive: true });

// Embers and dust over the city
const spot = c => { const k = document.createElement("canvas"); k.width = k.height = 64; const g = k.getContext("2d"), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, "#fff"); f.addColorStop(.16, c); f.addColorStop(1, c + "00"); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return k; };
const warm = spot("#ffb84d"), cold = spot("#4d9bff");
let bits = [], unit = 1, lean = 0;
const dust = scene($("dust"), (g, w, h, t) => {
  g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; lean += (aim.x - lean) * .05;
  for (const b of bits) {
    const y = ((b.y - t * b.v) % 1 + 1) % 1, x = b.x * w + (Math.sin(t * b.f + b.p) * 26 - lean * b.z * 22) * unit, r = b.z * unit * 7.6;
    g.globalAlpha = Math.max(0, Math.sin(y * Math.PI) * (.55 + .45 * Math.sin(t * b.f * 3 + b.p))) * b.a; g.drawImage(b.warm ? warm : cold, x - r, y * h - r, r * 2, r * 2);
  }
  g.globalAlpha = 1;
}, r => { unit = r; const n = innerWidth < 700 ? 46 : 110; if (bits.length !== n) bits = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: .4 + Math.random() ** 3 * 2, v: .006 + Math.random() * .022, f: .2 + Math.random() * .6, p: Math.random() * 6.3, a: .35 + Math.random() * .6, warm: Math.random() < .42 })); });

// Sound wave above the Music heading
const wave = scene($("wave"), (g, w, h, t) => {
  g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter";
  for (let k = 0; k < 7; k++) {
    g.beginPath(); for (let x = 0; x <= w + 8; x += 8) { const u = Math.min(1, x / w), e = Math.sin(u * Math.PI) ** 1.4 || 0; g.lineTo(x, h * .5 + e * h * .30 * Math.sin(u * (9 + k * 1.7) + t * (.5 + k * .09) + k) * Math.cos(u * 3.1 - t * .23 + k * .4)); }
    g.strokeStyle = k % 3 === 2 ? "#f0b249" : k % 2 ? "#7a5cff" : "#3f8cff"; g.globalAlpha = .16 + k * .05; g.lineWidth = k === 6 ? 3 : 1.6; g.stroke();
  }
  g.globalAlpha = 1;
});
const fit = () => [dust, wave].forEach(s => s.fit()); fit();
let wait; addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(fit, 150); });

// The emblem turns with the pointer, and sways by itself. Frames load after the page is ready.
const FRAMES = 29, MID = (FRAMES - 1) / 2;
async function frame(i) {
  for (let t = 0; ; t++) {
    const m = new Image(); m.src = `img/turn/${String(i).padStart(2, "0")}.webp${t ? "?" + t : ""}`;
    try { await m.decode(); return m; } catch (e) { if (t === 3) throw e; await new Promise(r => setTimeout(r, 600 * (t + 1))); }
  }
}
async function turn() {
  const images = []; // one at a time: asking for all at once made the host refuse some
  try { for (let i = 0; i < FRAMES; i++) images.push(await frame(i)); } catch { return; } // the still picture stays
  let at = MID;
  scene($("turn"), (g, w, h, t) => {
    at += (MID * (1 + Math.max(-1, Math.min(1, Math.sin(t * .55) * .42 + aim.x * .6))) - at) * .07;
    g.clearRect(0, 0, w, h); g.drawImage(images[Math.round(at)], 0, 0, w, h);
  }).draw(clock);
  $("emblem").classList.add("live");
}
if (!calm && !navigator.connection?.saveData) document.readyState === "complete" ? turn() : addEventListener("load", turn);

// Covers lean toward the pointer
document.querySelectorAll(".tilt").forEach(e => {
  const set = (x, y) => { e.style.setProperty("--rx", x + "deg"); e.style.setProperty("--ry", y + "deg"); };
  e.addEventListener("pointermove", p => { if (calm || p.pointerType !== "mouse") return; const b = e.getBoundingClientRect(); set((.5 - (p.clientY - b.top) / b.height) * 10, ((p.clientX - b.left) / b.width - .5) * 13); });
  e.addEventListener("pointerleave", () => set(0, 0));
});
