/* Fitness Life · interacción y animaciones de scroll */
(() => {
const WA = "5493496660565";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fmt = n => "$" + n.toLocaleString("es-AR");
const priceTxt = n => n == null ? "Consultar" : fmt(n);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

/* ---------- WhatsApp directo ---------- */
const hello = waLink("¡Hola Fitness Life! Quiero consultar por sus suplementos.");
["#waHero", "#waDirect", "#waFoot"].forEach(s => { const a = $(s); if (a) a.href = hello; });

/* ---------- Catálogo ---------- */
const sel = {}; let cat = "Todos", query = "";
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const pic = (p, o) => `<img src="${(o && o.img) || p.img}" alt="${p.name}${o ? " · " + o.l : ""}" loading="lazy">`;
const plus = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;

function drawSeg() {
  $("#seg").innerHTML = CATS.map(c => {
    const n = c === "Todos" ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === c).length;
    return `<button data-cat="${c}" aria-pressed="${c === cat}">${c}<sup>${n}</sup></button>`;
  }).join("");
}
function drawProds() {
  const q = norm(query.trim());
  const list = PRODUCTS.filter(p => (cat === "Todos" || p.cat === cat) && (!q || norm(p.name + " " + p.cat + " " + p.desc).includes(q)));
  $("#result").textContent = `${list.length} ${list.length === 1 ? "producto" : "productos"}${cat !== "Todos" ? " en " + cat : ""}${q ? ` para “${query.trim()}”` : ""}`;
  $("#prods").innerHTML = list.length ? list.map((p, k) => {
    const i = sel[p.id] || 0, o = p.o[i];
    return `<article class="card rv" style="--d:${k % 4}" data-pid="${p.id}" id="p-${p.id}">
      <div class="img">${pic(p, o)}</div>
      <div class="in">
        <small>${p.cat}</small>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <button class="more" data-more aria-expanded="false">Ver detalles</button>
        <ul class="ben">${p.ben.map(b => `<li>${b}</li>`).join("")}</ul>
        ${p.o.length > 1
          ? `<div class="opts" role="group" aria-label="Opciones de ${p.name}">${p.o.map((x, j) => `<button class="opt" data-opt="${j}" aria-pressed="${j === i}">${x.l}</button>`).join("")}</div>`
          : `<span class="var">${o.l}</span>`}
        <div class="row"><span class="price${o.price == null ? " ask" : ""}">${priceTxt(o.price)}</span><button class="add" data-id="${p.id}">${plus}Agregar</button></div>
      </div></article>`;
  }).join("") : `<p class="empty-res">No encontramos productos con esa búsqueda. Probá con otra palabra o escribinos por WhatsApp.</p>`;
  observe();
}
function pick(b) {
  const c = b.closest(".card"), id = c.dataset.pid, i = +b.dataset.opt, p = PRODUCTS.find(x => x.id === id), o = p.o[i];
  sel[id] = i;
  c.querySelectorAll("[data-opt]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  const pr = c.querySelector(".price"); pr.textContent = priceTxt(o.price); pr.classList.toggle("ask", o.price == null);
  if (o.img) { const im = c.querySelector(".img img"); im.src = o.img; im.alt = p.name + " · " + o.l; }
}

/* ---------- Mi pedido ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("fl-pedido") || "{}"); } catch (e) { cart = {}; }
const lines = () => Object.entries(cart).map(([k, q]) => { const [id, i] = k.split("|"), p = PRODUCTS.find(x => x.id === id); return p && p.o[i] ? { k, p, o: p.o[i], q } : null; }).filter(Boolean);
const count = () => lines().reduce((a, l) => a + l.q, 0);
const total = () => lines().reduce((a, l) => a + (l.o.price || 0) * l.q, 0);
const unp = () => lines().some(l => l.o.price == null);
function msg() {
  const l = lines().map(x => `• ${x.q} x ${x.p.name} (${x.o.l}) — ${x.o.price == null ? "precio a confirmar" : fmt(x.q * x.o.price)}`);
  const n = $("#name").value.trim(), o = $("#notes").value.trim();
  return ["¡Hola Fitness Life! 👋 Quiero hacer este pedido:", "", ...l, "", `Total de referencia: ${fmt(total())}${unp() ? " (más productos con precio a confirmar)" : ""}`, n ? `Nombre: ${n}` : "", o ? `Aclaraciones: ${o}` : "", "", "¿Me confirman disponibilidad y forma de pago? ¡Gracias!"].filter((x, i, a) => x || a[i - 1]).join("\n");
}
function render() {
  try { localStorage.setItem("fl-pedido", JSON.stringify(cart)); } catch (e) {}
  $("#count").textContent = count();
  $("#total").textContent = fmt(total()) + (unp() ? " + consulta" : "");
  const ls = lines();
  $("#items").innerHTML = ls.length ? ls.map(({ k, p, o, q }) => `<div class="it"><div class="t">${pic(p, o)}</div><div><h4>${p.name}</h4><span>${o.l} · ${priceTxt(o.price)}</span><div class="qty"><button data-d="-1" data-id="${k}" aria-label="Quitar uno">−</button><output>${q}</output><button data-d="1" data-id="${k}" aria-label="Sumar uno">+</button></div></div><button class="rm" data-rm="${k}">Quitar</button></div>`).join("")
    : `<div class="empty"><b>Tu pedido está vacío</b>Sumá productos del catálogo para empezar.</div>`;
  const s = $("#send");
  s.setAttribute("aria-disabled", ls.length ? "false" : "true");
  s.href = ls.length ? waLink(msg()) : "#";
}
let lastFocus = null;
function openCart(v) {
  $("#drawer").classList.toggle("on", v); $("#shade").classList.toggle("on", v);
  $("#drawer").setAttribute("aria-hidden", String(!v));
  if (v) { lastFocus = document.activeElement; lenis && lenis.stop(); setTimeout(() => $("#close").focus(), 50); }
  else { lenis && lenis.start(); lastFocus && lastFocus.focus(); }
}
let tt;
function toast(t) {
  const el = $("#toast");
  el.innerHTML = `<span>${t}</span><button type="button" data-opencart>Ver mi pedido</button>`;
  el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2600);
}

document.addEventListener("click", e => {
  const t = e.target;
  const op = t.closest("[data-opt]"); if (op) return pick(op);
  const mo = t.closest("[data-more]");
  if (mo) { const o = mo.closest(".card").classList.toggle("open"); mo.textContent = o ? "Ocultar detalles" : "Ver detalles"; mo.setAttribute("aria-expanded", String(o)); return; }
  const g = t.closest("[data-cat]"); if (g) { cat = g.dataset.cat; drawSeg(); drawProds(); return; }
  const a = t.closest(".add");
  if (a) {
    const id = a.dataset.id, k = id + "|" + (sel[id] || 0), p = PRODUCTS.find(x => x.id === id);
    cart[k] = (cart[k] || 0) + 1; render();
    a.innerHTML = "Agregado ✓"; a.classList.add("ok");
    setTimeout(() => { a.innerHTML = plus + "Agregar"; a.classList.remove("ok"); }, 1300);
    const cb = $("#open"); cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump");
    toast(`${p.name} agregado`);
    return;
  }
  const q = t.closest("[data-d]");
  if (q) { const id = q.dataset.id; cart[id] = Math.max(0, (cart[id] || 0) + Number(q.dataset.d)); if (!cart[id]) delete cart[id]; render(); return; }
  const r = t.closest("[data-rm]"); if (r) { delete cart[r.dataset.rm]; render(); return; }
  if (t.closest("[data-opencart]")) { $("#toast").classList.remove("on"); openCart(true); return; }
  const j = t.closest("[data-jump]");
  if (j) {
    cat = "Todos"; query = ""; $("#q").value = ""; drawSeg(); drawProds();
    const card = document.getElementById("p-" + j.dataset.jump);
    if (card) { go(card, -120); card.classList.add("in"); card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash"); }
  }
});
$("#open").onclick = () => openCart(true);
$("#close").onclick = () => openCart(false);
$("#shade").onclick = () => openCart(false);
document.addEventListener("keydown", e => { if (e.key === "Escape") openCart(false); });
$("#name").oninput = $("#notes").oninput = render;
$("#send").addEventListener("click", e => { if ($("#send").getAttribute("aria-disabled") === "true") e.preventDefault(); });
$("#q").addEventListener("input", e => { query = e.target.value; drawProds(); });

/* ---------- Revelados ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
function observe() { $$(".rv:not(.in), .vline:not(.in)").forEach(el => io.observe(el)); }
$$(".steps .rv").forEach((el, i) => el.style.setProperty("--d", i));

/* Palabras que se encienden con el scroll */
$$("[data-words]").forEach(el => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ");
});

drawSeg(); drawProds(); render();

/* ---------- Smooth scroll (Lenis) ---------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: .09, smoothWheel: true });
  document.documentElement.classList.add("lenis");
}
function go(target, offset = 0) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else { const y = (typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY) + offset; scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); }
}
$$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  const id = a.getAttribute("href"); if (id.length < 2) return;
  const el = document.querySelector(id); if (!el) return;
  e.preventDefault(); go(el, id === "#inicio" ? 0 : -70);
}));

/* ---------- Motor de scroll: parallax y escenas ---------- */
const bar = $("#bar"), spine = $("#spine"), hero = $(".hero");
const speeds = $$("[data-speed]"), drifts = $$("[data-drift]"), band = $("[data-band]");
const terr = $("#territorios"), track = $("#terrTrack"), meter = $("#terrMeter"), panels = $$(".panel img");
const wordsEls = $$("[data-words]");
const navLinks = $$(".nav a"), secs = navLinks.map(a => document.querySelector(a.getAttribute("href")));
const mobile = () => innerWidth <= 760;
let lastY = 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function frame() {
  const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
  spine.style.transform = `scaleY(${max > 0 ? y / max : 0})`;

  /* header */
  bar.classList.toggle("solid", y > 40);
  bar.classList.toggle("hide", y > vh * .8 && y > lastY + 2 && !$("#drawer").classList.contains("on"));
  if (y < lastY - 2) bar.classList.remove("hide");
  lastY = y;

  if (reduce) return;

  /* parallax genérico: el elemento se desplaza en relación al centro de su sección */
  speeds.forEach(el => {
    const host = el.parentElement, r = host.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    const s = +el.dataset.speed;
    if (mobile() && el.classList.contains("feat")) { el.style.transform = ""; return; }
    const mid = r.top + r.height / 2 - vh / 2;
    el.style.transform = `translate3d(0,${(-mid * s).toFixed(1)}px,0)`;
  });

  /* hero: las dos líneas del titular se separan */
  if (y < vh * 1.2) {
    const p = y / vh;
    drifts.forEach(el => { el.style.transform = `translate3d(${(+el.dataset.drift * p * 18).toFixed(2)}vw,0,0)`; });
  }

  /* banda de categorías */
  if (band) { const r = band.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) band.style.transform = `translate3d(${(-(y * .35) % (band.scrollWidth / 2)).toFixed(1)}px,0,0)`; }

  /* territorios: scroll horizontal fijado */
  if (terr && !mobile()) {
    const r = terr.getBoundingClientRect(), total = r.height - vh;
    const p = clamp(-r.top / total, 0, 1);
    const dist = track.scrollWidth - innerWidth;
    track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    meter.style.transform = `scaleX(${p})`;
    panels.forEach(img => {
      const pr = img.parentElement.getBoundingClientRect();
      const c = (pr.left + pr.width / 2 - innerWidth / 2) / innerWidth;
      img.style.setProperty("--px", (c * -6).toFixed(2) + "%");
    });
  }

  /* palabras que se encienden */
  wordsEls.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top > vh || r.bottom < 0) return;
    const p = clamp((vh * .85 - r.top) / (r.height + vh * .35), 0, 1);
    const ws = el.children, n = Math.round(p * ws.length * 1.05);
    for (let i = 0; i < ws.length; i++) ws[i].classList.toggle("on", i < n);
  });

  /* navegación activa */
  let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .4) cur = i; });
  navLinks.forEach((a, i) => a.classList.toggle("on", i === cur));
}

if (lenis) {
  const raf = t => { lenis.raf(t); frame(); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
} else {
  let tk = false;
  addEventListener("scroll", () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; frame(); }); } }, { passive: true });
  frame();
}
addEventListener("resize", frame);
observe();
})();
