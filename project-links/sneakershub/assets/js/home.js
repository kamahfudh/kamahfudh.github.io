/* SneakersHub — homepage */
(function () {
  "use strict";
  const { P, byId, money, cardHTML, addToBag, bindTilt, observe, I, reduced, toast } = window.SH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // shared icon slots
  $$("[data-bag-icon]").forEach((el) => (el.outerHTML = I.bag));
  $$("[data-arrow]").forEach((el) => (el.outerHTML = I.arrowR));
  $$("[data-stars]").forEach((el) => (el.innerHTML = I.star.repeat(5)));
  const prev = $("[data-prev]"), next = $("[data-next]");
  prev.innerHTML = I.arrowL; next.innerHTML = I.arrowR;

  window.SH_bindBuy($(".hero-buy"), "[data-hero-img]");

  /* ---------- Hero gallery ---------- */
  const frame = $("[data-hero-frame]");
  window.SH_bindGallery(frame, $$(".thumbs button"));

  if (!reduced && matchMedia("(hover: hover)").matches) {
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      frame.style.setProperty("--ry", (x * -7).toFixed(2) + "deg");
      frame.style.setProperty("--rx", (y * 5).toFixed(2) + "deg");
    });
    hero.addEventListener("pointerleave", () => { frame.style.setProperty("--ry", "0deg"); frame.style.setProperty("--rx", "0deg"); });
  }
  // once intro animation ends, hand transform back to the tilt
  frame.addEventListener("animationend", () => (frame.style.animation = "none"), { once: true });

  /* ---------- Scoreboard count-up ---------- */
  const counters = $$("[data-count]");
  const runCount = (el) => {
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduced) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(2, -10 * k);
      el.textContent = Math.round(end * (k === 1 ? 1 : e)) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { runCount(en.target); io.unobserve(en.target); } }), { threshold: 0.6 });
    counters.forEach((c) => { c.textContent = "0" + (c.dataset.suffix || ""); io.observe(c); });
  }

  /* ---------- Trending ---------- */
  $("[data-trending]").innerHTML = P.filter((p) => p.trending).map((p, i) => cardHTML(p, i)).join("");

  /* ---------- Offers ---------- */
  $("[data-offers]").innerHTML = P.filter((p) => p.offer).map((p, i) => `
    <article class="offer slide-in" style="--i:${i};--from:${i ? 80 : -80}px">
      <div class="offer-media">
        <div class="save-stamp"><b>-${Math.round((1 - p.price / p.was) * 100)}%</b><span>Save ${money(p.was - p.price)}</span></div>
        <img src="${p.images[0]}" alt="${p.name} in ${p.colour}" loading="lazy">
      </div>
      <div class="offer-info">
        <div><h3>${p.name}</h3><p>${p.colour} · Hot Offers</p></div>
        <div class="offer-price"><s>${money(p.was)}</s><b>${money(p.price)}</b></div>
      </div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
        <button class="btn" data-offer-add="${p.id}">${I.bag} Add · US 10</button>
        <a class="link-arrow" href="product.html?id=${p.id}" style="margin-top:16px">Choose size ${I.arrowR}</a>
      </div>
    </article>`).join("");
  $("[data-offers]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-offer-add]"); if (!b) return;
    addToBag(b.dataset.offerAdd, 10, 1, b.closest(".offer").querySelector("img"));
  });

  /* ---------- Playbook ink lengths ---------- */
  $$(".play .ink").forEach((p) => { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 2); } catch (e) {} });

  /* ---------- Drops + countdown ---------- */
  let reminders = [];
  try { reminders = JSON.parse(localStorage.getItem("sh-remind") || "[]"); } catch (e) {}
  $("[data-drops]").innerHTML = window.SH_DROPS.map((d, i) => {
    const on = reminders.includes(d.id);
    return `<article class="drop blur-in" style="--i:${i}">
      <div class="drop-media"><img src="${d.image}" alt="${d.name}" loading="lazy"><div class="drop-date" aria-hidden="true"><b>28</b><span>April</span></div></div>
      <div class="drop-body"><h3>${d.name}</h3><p>${d.desc}</p>
        <button class="btn btn--sm btn--chalk remind" data-remind="${d.id}" aria-pressed="${on}">${on ? "Reminder set" : "Remind me"}</button></div>
    </article>`;
  }).join("");
  $("[data-drops]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-remind]"); if (!b) return;
    const id = b.dataset.remind, on = !reminders.includes(id);
    reminders = on ? reminders.concat(id) : reminders.filter((r) => r !== id);
    try { localStorage.setItem("sh-remind", JSON.stringify(reminders)); } catch (err) {}
    b.setAttribute("aria-pressed", on); b.textContent = on ? "Reminder set" : "Remind me";
    toast(on ? "We’ll remind you before the 28 April drop." : "Reminder removed.");
  });

  const { month, day } = window.SH_DROP_DAY;
  const now = new Date();
  let target = new Date(now.getFullYear(), month, day, 10, 0, 0);
  if (target < now) target = new Date(now.getFullYear() + 1, month, day, 10, 0, 0);
  const units = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let ms = Math.max(0, target - new Date());
    const v = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
    for (const k in v) {
      const txt = k === "d" ? String(v[k]).padStart(2, "0") : pad(v[k]);
      if (units[k].textContent !== txt) {
        units[k].textContent = txt;
        if (!reduced) { units[k].classList.remove("tick"); void units[k].offsetWidth; units[k].classList.add("tick"); }
      }
    }
  };
  tick(); setInterval(tick, 1000);

  /* ---------- Testimonials carousel ---------- */
  const car = $("[data-carousel]"), bar = $(".progress i");
  const step = () => (car.firstElementChild.getBoundingClientRect().width + 26);
  const sync = () => {
    const max = car.scrollWidth - car.clientWidth;
    const vis = car.clientWidth / car.scrollWidth;
    bar.style.width = Math.max(vis * 100, 12) + "%";
    bar.style.transform = `translateX(${max > 0 ? (car.scrollLeft / car.clientWidth) * 100 : 0}%)`;
    prev.disabled = car.scrollLeft <= 4;
    next.disabled = car.scrollLeft >= max - 4;
  };
  prev.addEventListener("click", () => car.scrollBy({ left: -step(), behavior: reduced ? "auto" : "smooth" }));
  next.addEventListener("click", () => car.scrollBy({ left: step(), behavior: reduced ? "auto" : "smooth" }));
  car.addEventListener("scroll", sync, { passive: true });
  addEventListener("resize", sync);
  sync();

  bindTilt(); observe();
})();
