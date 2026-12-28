/* SneakersHub — shared page helpers + inner page logic */
(function () {
  "use strict";
  const { P, byId, money, cardHTML, addToBag, bindTilt, observe, I, reduced, toast } = window.SH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Buy form: jersey-number sizes + qty ---------- */
  window.SH_bindBuy = function (form, imgSel) {
    const id = form.dataset.buy;
    const sizes = $("[data-sizes]", form);
    sizes.innerHTML = window.SH_SIZES.map((s) => `<label><input type="radio" name="size-${id}" value="${s}"><span>${s}</span></label>`).join("");
    const out = $(".qty output", form);
    const [dec, inc] = $$(".qty button", form);
    dec.innerHTML = I.minus; inc.innerHTML = I.plus;
    let qty = 1;
    const setQ = (n) => { qty = Math.max(1, Math.min(9, n)); out.textContent = qty; dec.disabled = qty === 1; };
    dec.addEventListener("click", () => setQ(qty - 1));
    inc.addEventListener("click", () => setQ(qty + 1));
    setQ(1);
    const err = $(".size-err", form);
    sizes.addEventListener("change", () => (err.textContent = ""));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const pick = $("input:checked", sizes);
      if (!pick) {
        err.textContent = "Pick your size first.";
        sizes.classList.remove("shake"); void sizes.offsetWidth; sizes.classList.add("shake");
        $("input", sizes).focus();
        return;
      }
      addToBag(id, +pick.value, qty, $(imgSel));
    });
  };

  /* ---------- Gallery wipe ---------- */
  window.SH_bindGallery = function (frame, thumbs) {
    thumbs.forEach((b) => b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      thumbs.forEach((t) => t.setAttribute("aria-pressed", t === b));
      const old = $("img", frame);
      const img = new Image();
      img.alt = old.alt; img.src = b.dataset.src; img.setAttribute("data-hero-img", "");
      img.className = reduced ? "" : "enter";
      frame.append(img);
      const clean = () => { $$("img", frame).forEach((i) => i !== img && i.remove()); img.classList.remove("enter"); };
      reduced ? clean() : img.addEventListener("animationend", clean, { once: true });
    }));
  };

  const fillIcons = () => {
    $$("[data-bag-icon]").forEach((el) => (el.outerHTML = I.bag));
    $$("[data-arrow]").forEach((el) => (el.outerHTML = I.arrowR));
    $$("[data-heart-icon]").forEach((el) => (el.outerHTML = I.heart));
  };

  const page = document.body.dataset.page;

  /* ---------- Shop ---------- */
  if (page === "shop") {
    fillIcons();
    const grid = $("[data-grid]"), count = $("[data-count]");
    const params = new URLSearchParams(location.search);
    let brand = params.get("brand") || "All", sort = "featured";
    const chips = $$("[data-brand]");
    const render = () => {
      let list = P.filter((p) => brand === "All" || (brand === "Offers" ? p.offer : p.brand === brand));
      if (sort === "low") list = list.slice().sort((a, b) => a.price - b.price);
      if (sort === "high") list = list.slice().sort((a, b) => b.price - a.price);
      count.textContent = `${list.length} pair${list.length === 1 ? "" : "s"}${brand !== "All" ? " · " + brand : ""}`;
      grid.innerHTML = list.length ? list.map((p, i) => cardHTML(p, i)).join("")
        : `<div class="empty" style="grid-column:1/-1;color:var(--maple-ink)">${I.search}<h3>No pairs here yet</h3><p>Try another brand, or see everything.</p><button class="btn btn--sm" data-reset style="margin-top:14px">Show all sneakers</button></div>`;
      chips.forEach((c) => c.setAttribute("aria-pressed", c.dataset.brand === brand));
      bindTilt(grid); observe(grid);
    };
    chips.forEach((c) => c.addEventListener("click", () => { brand = c.dataset.brand; render(); }));
    $("[data-sort]").addEventListener("change", (e) => { sort = e.target.value; render(); });
    grid.addEventListener("click", (e) => { if (e.target.closest("[data-reset]")) { brand = "All"; render(); } });
    render();

    const drops = $("[data-drops]");
    if (drops) drops.innerHTML = window.SH_DROPS.map((d, i) => `<article class="drop blur-in" style="--i:${i}"><div class="drop-media"><img src="${d.image}" alt="${d.name}" loading="lazy"><div class="drop-date" aria-hidden="true"><b>28</b><span>April</span></div></div><div class="drop-body"><h3>${d.name}</h3><p>${d.desc}</p></div></article>`).join("");
  }

  /* ---------- Product detail ---------- */
  if (page === "product") {
    let id = new URLSearchParams(location.search).get("id");
    try { id = id || sessionStorage.getItem("sh-open"); } catch {}
    const p = byId(id) || P[0];
    document.title = `${p.name}${p.colour ? " · " + p.colour : ""} — SneakersHub`;
    const imgs = p.images.length > 1 ? p.images : p.images;
    $("[data-pdp]").innerHTML = `
      <div class="pdp-gallery">
        <div class="hero-frame" data-frame><img src="${imgs[0]}" alt="${p.name}${p.colour ? " in " + p.colour : ""}" data-hero-img></div>
        ${imgs.length > 1 ? `<div class="thumbs" role="group" aria-label="Choose a view">${imgs.map((src, i) => `<button type="button" style="--i:${i}" aria-pressed="${i === 0}" data-src="${src}"><img src="${src}" alt="View ${i + 1}"></button>`).join("")}</div>` : ""}
      </div>
      <div class="pdp-info">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="shop.html">Shop</a> / <a href="shop.html?brand=${p.brand}">${p.brand}</a></nav>
        <p class="brand-line">${p.brand} · ${p.collection}</p>
        <h1 class="display">${p.name}${p.colour ? `<br>${p.colour}` : ""}</h1>
        <div class="pdp-price">${p.was ? `<s>${money(p.was)}</s>` : ""}<div class="price-board"><span class="led">${money(p.price)}</span><small>USD</small></div></div>
        <p class="lede">${p.desc}</p>
        <form class="pdp-buy" data-buy="${p.id}" novalidate style="margin-top:28px">
          <fieldset style="border:0;padding:0;margin:0"><legend class="size-label">Size (US)</legend><div class="sizes" data-sizes></div></fieldset>
          <p class="size-err" aria-live="polite"></p>
          <div class="hero-cta" style="margin-top:12px">
            <div class="qty" role="group" aria-label="Quantity"><button type="button" aria-label="Decrease quantity"></button><output aria-live="polite">1</output><button type="button" aria-label="Increase quantity"></button></div>
            <button class="btn" type="submit">${I.bag} Add to Bag</button>
            <button class="btn btn--ghost" type="button" data-wish="${p.id}" aria-pressed="${window.SH.isWished(p.id)}" aria-label="${window.SH.isWished(p.id) ? "Remove from wishlist" : "Save to wishlist"}">${I.heart} Wishlist</button>
          </div>
        </form>
        <div class="accordion">
          <details open><summary>Free shipping</summary><p>Every order ships free and tracked. Follow it any time from Order Tracking.</p></details>
          <details><summary>Authenticity</summary><p>Every pair we sell is authentic and brand new, checked before it leaves us.</p></details>
          <details><summary>Secure payment &amp; support</summary><p>Checkout is 100% secure, and our team is available 24/7 for sizing or order questions.</p></details>
        </div>
      </div>`;
    window.SH_bindBuy($(".pdp-buy"), "[data-frame] img");
    const frame = $("[data-frame]");
    if (imgs.length > 1) window.SH_bindGallery(frame, $$(".pdp-gallery .thumbs button"));
    $("[data-related]").innerHTML = P.filter((x) => x.id !== p.id).slice(0, 4).map((x, i) => cardHTML(x, i)).join("");
    bindTilt(); observe();
  }

  /* ---------- Wishlist ---------- */
  if (page === "wishlist") {
    fillIcons();
    const grid = $("[data-grid]");
    const render = () => {
      const list = window.SH.getWish().map(byId).filter(Boolean);
      $("[data-count]").textContent = `${list.length} saved pair${list.length === 1 ? "" : "s"}`;
      grid.innerHTML = list.length ? list.map((p, i) => cardHTML(p, i)).join("")
        : `<div class="empty" style="grid-column:1/-1;color:var(--maple-ink)">${I.heart}<h3>No saved pairs yet</h3><p>Tap the heart on any sneaker to keep it here for later.</p><a class="btn btn--sm" href="shop.html" style="margin-top:14px">Browse the shop</a></div>`;
      bindTilt(grid); observe(grid);
    };
    document.addEventListener("sh:wish", render);
    render();
  }

  /* ---------- Order tracking ---------- */
  if (page === "tracking") {
    fillIcons();
    const form = $("[data-track]"), out = $("[data-result]");
    const icons = [
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12l5 5 9-10"/></svg>',
      I.bag,
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>'
    ];
    const stages = ["Order placed", "Packed & checked", "Shipped", "Out for delivery", "Delivered"];
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const idIn = $("#order-id", form), emIn = $("#order-email", form);
      const idOk = /^SH-?\d{4,}$/i.test(idIn.value.trim());
      const emOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emIn.value.trim());
      idIn.setAttribute("aria-invalid", !idOk); idIn.nextElementSibling.textContent = idOk ? "" : "Order numbers look like SH-10234 — check your confirmation email.";
      emIn.setAttribute("aria-invalid", !emOk); emIn.nextElementSibling.textContent = emOk ? "" : "Enter the email used at checkout.";
      if (!idOk || !emOk) return;
      const at = 2; // sample state until the order system is connected
      out.innerHTML = `
        <p style="margin:0 0 6px"><span class="sample-tag">Sample status</span></p>
        <h2 class="h-section" style="font-size:clamp(2.2rem,4vw,3.2rem)">Order ${idIn.value.trim().toUpperCase()}</h2>
        <p class="lede" style="margin:10px 0 26px">Live tracking connects when your order system is linked. Here’s how each stage will appear.</p>
        <ol class="timeline"><span class="fill" aria-hidden="true"></span>
          ${stages.map((s, i) => `<li class="${i < at ? "done" : i === at ? "now" : ""}"><span class="node">${icons[i]}</span><span><b>${s}</b><small>${i < at ? "Complete" : i === at ? "In progress" : "Up next"}</small></span></li>`).join("")}
        </ol>`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const lis = $$(".timeline li", out);
        const fill = $(".timeline .fill", out);
        const a = lis[0].getBoundingClientRect(), b = lis[at].getBoundingClientRect();
        fill.style.setProperty("--h", (b.top - a.top) + "px"); requestAnimationFrame(() => fill.classList.add("go"));
      }));
      out.focus();
    });
  }

  if (page === "blog") { fillIcons(); observe(); }
})();
