/* ---- Edit these ---- */
const PROMISES = [
  "I’ll be there for you. Always.",
  "When I’m angry, hold me, and I’ll stop before I speak.",
  "I’ll listen to all of it before I answer.",
  "I’ll be stronger, for you and for us.",
  "When I’m wrong, let’s talk it out in a healthy way.",
  "I’ll be careful with my words, because you’re the one who hears them.",
  "I’ll choose you on the hard days too.",
];
const PHOTOS = [
  ["first", "The first chapter of our forever story"],
  ["mirror", "You took the photo. I was looking at you."],
  ["pool", "You laughing, me pretending to be cool"],
  ["lake", "That smile. That’s the one I want back."],
  ["cafe", "I could listen to you laugh all day"],
  ["earring", "You, making sure I look good"],
  ["dance", "I’d still pick you for every dance"],
  ["red-hug", "My favourite place to be"],
  ["red-hair", "You, fixing my hair. Or ruining it."],
  ["saree-smile", "Back to back, on the same side"],
  ["saree-look", "Too much attitude for one photo"],
  ["selfie", "Good old days"],
  ["pool-1980", "Same us, different era"],
  ["doorway", "I’d have waited at your door in 1980 too"],
  ["black", "Close, like this"],
  ["party", "I want to make you laugh like this again"],
];
/* -------------------- */

const $ = (s) => document.querySelector(s);
const scenes = [...document.querySelectorAll(".scene")];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PETAL = "M0-42C-46-78-44-176 0-190C44-176 46-78 0-42Z";

document.querySelectorAll("[data-daisy]").forEach((el) => {
  const petals = Array.from({ length: 11 }, (_, i) =>
    `<path transform="rotate(${(i * 360) / 11}) scale(.62 1)" d="${PETAL}" fill="#fff" stroke="#f0aec2" stroke-width="3"/>`).join("");
  el.innerHTML = `<svg viewBox="-195 -195 390 390" aria-hidden="true">${petals}<circle r="56" fill="#f3b52f"/></svg>`;
});

/* hearts in the background */
const HEART = "M16 29C5 20 1 14 1 9a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 5-4 11-15 20Z";
$("#hearts").innerHTML = Array.from({ length: 16 }, (_, i) => {
  const r = Math.random, t = 14 + r() * 14;
  return `<svg viewBox="0 0 32 30" style="--l:${(i * 6.3 + r() * 4).toFixed(1)}%;--s:${14 + r() * 38}px;--o:${(0.2 + r() * 0.3).toFixed(2)};--t:${t}s;--d:${-r() * t}s;--x:${r() * 80 - 40}px;--r:${r() * 60 - 30}deg"><path d="${HEART}"/></svg>`;
}).join("");

/* confetti: paper and hearts, thrown from both bottom corners */
const cv = $("#confetti"), cx = cv.getContext("2d"), heart = new Path2D(HEART);
const COLORS = ["#b8185a", "#ff5c8a", "#ffb3c7", "#ffffff", "#f3b52f", "#e0364f"];
let bits = [], raf = 0;
function confetti(n = 130) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, r = Math.random;
  cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    bits.push({ x: side < 0 ? -10 : W + 10, y: H * 0.85, vx: -side * (0.15 + r() * 0.85) * W * 0.95, vy: -(0.7 + r() * 0.75) * H,
      a: r() * 6, va: r() * 10 - 5, s: 0.35 + r() * 0.45, c: COLORS[i % COLORS.length], h: r() < 0.4, f: r() * 6 });
  }
  cancelAnimationFrame(raf);
  let prev = performance.now();
  const step = (t) => {
    const dt = Math.max(0, Math.min((t - prev) / 1000, 0.04)); prev = t;
    cx.clearRect(0, 0, W, H);
    bits = bits.filter((b) => b.y < H + 40);
    for (const b of bits) {
      b.vx *= 1 - 1.1 * dt; b.vy = Math.min(b.vy + H * 0.95 * dt, H * 0.32);
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.f += 7 * dt;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c;
      if (b.h) { cx.scale(b.s, b.s); cx.translate(-16, -15); cx.fill(heart); }
      else { cx.scale(1, Math.cos(b.f)); cx.fillRect(-4, -7, 8, 14); }
      cx.restore();
    }
    if (bits.length) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

/* moving between scenes */
let at = 0, moving = false;
async function go(n) {
  if (moving || n < 0 || n >= scenes.length) return;
  moving = true;
  scenes[at].classList.add("leaving");
  await wait(330);
  scenes[at].hidden = true;
  scenes[at].classList.remove("leaving");
  at = n;
  scenes[at].hidden = false;
  document.body.dataset.scene = at;
  $("#back").hidden = at < 2;
  scrollTo(0, 0);
  moving = false;
}
document.querySelectorAll("[data-next]").forEach((b) => b.addEventListener("click", () => go(at + 1)));
$("#back").addEventListener("click", () => go(at - 1));

/* envelope and letter */
$("#envelope").addEventListener("click", async (e) => {
  const env = e.currentTarget;
  if (env.classList.contains("open")) return;
  env.classList.add("open");
  await wait(1700);
  go(1);
});
$("#cover").addEventListener("click", async () => {
  $("#card").classList.add("opened");
  await wait(6800);
  $("#afterLetter").disabled = false;
});

/* hold to clear the photo */
let p = 0, holding = false, last = 0;
const hold = $("#hold"), fog = $("#fog");
function tick(t) {
  if (!holding) return;
  p = Math.min(1, p + (t - last) / 3800);
  last = t;
  fog.style.setProperty("--p", p);
  hold.style.setProperty("--p", p);
  if (p < 1) return requestAnimationFrame(tick);
  holding = false;
  $("#fogTitle").textContent = "There we are";
  $("#fogSay").textContent = "This is what I should have protected. I won’t forget it again.";
  hold.hidden = true;
  $("#afterFog").hidden = false;
  confetti();
}
const press = () => { if (holding || p >= 1) return; holding = true; last = performance.now(); requestAnimationFrame(tick); };
const release = () => { holding = false; if (p > 0 && p < 1) $("#fogSay").textContent = "I’m still here. Hold on a little longer."; };
[hold, fog].forEach((el) => {
  el.addEventListener("pointerdown", press);
  el.addEventListener("contextmenu", (e) => e.preventDefault());
});
["pointerup", "pointercancel", "blur"].forEach((n) => addEventListener(n, () => holding && release()));
hold.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } });
hold.addEventListener("keyup", () => holding && release());

/* daisy of promises */
const flower = $("#flower"), promise = $("#promise");
flower.innerHTML =
  `<path d="M0 40C14 130-18 210 6 315" fill="none" stroke="#44733f" stroke-width="11" stroke-linecap="round"/>
   <path d="M2 232C40 178 92 176 122 190C98 232 48 250 2 232Z" fill="#44733f"/>` +
  PROMISES.map((_, i) => {
    const a = (i * 360) / PROMISES.length;
    // fall straight down the screen, whatever way the petal points
    const r = (a * Math.PI) / 180, d = 330;
    return `<g class="petal" tabindex="0" role="button" aria-label="Petal ${i + 1}" transform="rotate(${a})"
      style="--dx:${Math.sin(r) * d}px;--dy:${Math.cos(r) * d}px;--dr:${i % 2 ? 70 : -60}deg"><g class="p"><path transform="scale(1.35 1)" d="${PETAL}"/></g></g>`;
  }).join("") + `<circle r="52" fill="#f3b52f"/>`;
let pulled = 0, regrow;
function say(text) {
  promise.textContent = text;
  promise.classList.remove("pop");
  void promise.offsetWidth;
  promise.classList.add("pop");
}
function pull(petal) {
  if (petal.classList.contains("gone")) return;
  clearTimeout(regrow);
  petal.classList.add("gone");
  petal.setAttribute("tabindex", "-1");
  say(PROMISES[pulled++]);
  if (pulled === PROMISES.length) regrow = setTimeout(() => {
    flower.querySelectorAll(".petal").forEach((x) => { x.classList.remove("gone"); x.setAttribute("tabindex", "0"); });
    pulled = 0;
    confetti(90);
    say("They grow back. I’ll work until your trust does too.");
  }, 3600);
}
flower.querySelectorAll(".petal").forEach((x) => {
  x.addEventListener("click", () => pull(x));
  x.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pull(x); } });
});

/* photo stack */
const stack = $("#stack"), TILT = [0, 4, -5, 3];
let order = PHOTOS.map(([name, text], i) => {
  const el = document.createElement("div");
  el.className = "print";
  el.innerHTML = `<img src="img/${name}.jpg" alt="${text}" draggable="false"${i > 3 ? ' loading="lazy"' : ""}${name === "first" ? ' class="whole"' : ""}>`;
  stack.append(el);
  return { el, text };
});
function lay() {
  order.forEach(({ el }, i) => {
    el.style.zIndex = order.length - i;
    el.style.transform = `rotate(${TILT[Math.min(i, 3)]}deg)`;
    el.style.visibility = i < 4 ? "visible" : "hidden";
  });
  $("#caption").textContent = order[0].text;
}
let busy = false;
async function next(dir = 1) {
  if (busy) return;
  busy = true;
  order[0].el.style.transform = `translateX(${dir * 130}vw) rotate(${dir * 22}deg)`;
  await wait(300);
  order.push(order.shift());
  lay();
  busy = false;
}
lay();
let sx = null;
stack.addEventListener("pointerdown", (e) => {
  if (busy) return;
  sx = e.clientX;
  stack.setPointerCapture(e.pointerId);
  order[0].el.classList.add("drag");
});
stack.addEventListener("pointermove", (e) => {
  if (sx === null) return;
  const dx = e.clientX - sx;
  order[0].el.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
});
function drop(e) {
  if (sx === null) return;
  const dx = e.type === "pointercancel" ? 0 : e.clientX - sx;
  sx = null;
  order[0].el.classList.remove("drag");
  Math.abs(dx) > 60 ? next(Math.sign(dx)) : lay();
}
stack.addEventListener("pointerup", drop);
stack.addEventListener("pointercancel", drop);
stack.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") next(1); if (e.key === "ArrowLeft") next(-1); });
$("#nextPhoto").addEventListener("click", () => next(1));

/* her answer */
function answer(hug) {
  $("#ansImg").hidden = !hug;
  $("#ansTitle").hidden = $("#ansText").hidden = hug;
  $("#ansTitle").textContent = hug ? "" : "Take all the time you need";
  $("#ansText").textContent = hug ? "" : "I won’t rush you. I’m not going anywhere.";
  $("#ask").hidden = true;
  $("#answer").hidden = false;
  $("#answer").focus();
}
$("#yes").addEventListener("click", () => {
  answer(true);
  confetti(180);
  $("#petals").innerHTML = Array.from({ length: 34 }, () => {
    const r = Math.random;
    return `<i style="left:${r() * 100}%;--t:${4 + r() * 4}s;--d:${r() * 2.5}s;--x:${r() * 160 - 80}px;--r:${r() * 900 - 450}deg"></i>`;
  }).join("");
});
$("#time").addEventListener("click", () => answer(false));
$("#change").addEventListener("click", () => { $("#answer").hidden = true; $("#ask").hidden = false; $("#petals").innerHTML = ""; });
