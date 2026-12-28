/* SneakersHub — shared chrome and interactions */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  const P = window.SH_PRODUCTS || [];
  const byId = (id) => P.find((p) => p.id === id);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const money = (n) => "$" + n.toLocaleString("en-US");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Icons (drawn for this site) ---------- */
  const I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4.5 8h15l-1.2 12.2a1 1 0 0 1-1 .8H6.7a1 1 0 0 1-1-.8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" stroke-linecap="round"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8.5" r="4"/><path d="M4 20.5c1.4-3.6 4.4-5.5 8-5.5s6.6 1.9 8 5.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-8-4.6-8-10.6A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8 2.5c0 6-8 10.6-8 10.6Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 8h16M4 16h10"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    arrowR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    arrowL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8Z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5H16l.4-3h-2.9V8.7c0-.9.3-1.5 1.5-1.5h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.3H8v3h2.6V21Z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 20l1.2-4A8 8 0 1 1 8.3 19Z"/><path d="M9 9.5c0 2.8 2.7 5.5 5.5 5.5l1-1.4-2-1-1 .8a4 4 0 0 1-1.9-1.9l.8-1-1-2Z" fill="currentColor" stroke="none"/></svg>'
  };
  window.SH_ICONS = I;

  const markSVG = '<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M2 20h36" stroke="currentColor" stroke-width="3"/><path d="M20 2a18 18 0 0 1 0 36" fill="none" stroke="currentColor" stroke-width="3" opacity=".45"/><circle cx="20" cy="20" r="6" fill="#ffb020"/></svg>';

  /* ---------- Storage (safe) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  let bag = store.get("sh-bag", []);
  let wish = store.get("sh-wish", []);
  const saveBag = () => { store.set("sh-bag", bag); renderBag(); };
  const saveWish = () => { store.set("sh-wish", wish); document.dispatchEvent(new CustomEvent("sh:wish")); };

  /* ---------- Chrome ---------- */
  const page = document.body.dataset.page || "";
  const links = [
    ["home", "index.html", "Home"],
    ["shop", "shop.html", "Shop"],
    ["wishlist", "wishlist.html", "Wishlist"],
    ["tracking", "tracking.html", "Order Tracking"],
    ["blog", "blog.html", "Blogs"]
  ];
  const cur = (k) => (k === page ? ' aria-current="page"' : "");

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap bar">
      <a class="brand" href="index.html" aria-label="SneakersHub home">${markSVG}<span>SneakersHub</span></a>
      <nav class="nav" aria-label="Main">${links.map(([k, h, t]) => `<a href="${h}"${cur(k)}>${t}</a>`).join("")}</nav>
      <div class="tools">
        <button class="icon-btn" data-open-search aria-label="Search">${I.search}</button>
        <button class="icon-btn hide-sm" data-open-login aria-label="Log in">${I.user}</button>
        <button class="icon-btn" data-open-bag aria-label="Open bag">${I.bag}<span class="bag-count" aria-hidden="true">0</span></button>
        <button class="icon-btn menu-btn" data-open-menu aria-label="Open menu" aria-expanded="false">${I.menu}</button>
      </div>
    </div>`;
  document.body.prepend(header);
  const skip = document.createElement("a");
  skip.className = "skip"; skip.href = "#main"; skip.textContent = "Skip to content";
  document.body.prepend(skip);

  const sheet = document.createElement("div");
  sheet.className = "sheet"; sheet.id = "menu-sheet";
  sheet.setAttribute("aria-hidden", "true");
  sheet.innerHTML = `<button class="icon-btn close" data-close-menu aria-label="Close menu">${I.close}</button>
    ${links.map(([k, h, t]) => `<a href="${h}"${cur(k)}>${t}</a>`).join("")}
    <a href="#" data-open-login>Login</a>`;
  document.body.append(sheet);

  const footer = document.createElement("footer");
  footer.className = "site-footer mat-ink";
  footer.innerHTML = `
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <a class="brand" href="index.html" style="color:var(--chalk)">${markSVG}<span>SneakersHub</span></a>
          <p style="margin-top:18px">SneakersHub is the most completed sneakers collection with originality and brand new product exclusively for you.</p>
          <div class="socials">
            <a href="#" aria-label="Facebook">${I.fb}</a>
            <a href="#" aria-label="Instagram">${I.ig}</a>
            <a href="#" aria-label="WhatsApp">${I.wa}</a>
          </div>
        </div>
        <div>
          <h4>Our Site</h4>
          <ul><li><a href="#">About Us</a></li><li><a href="#">Career</a></li><li><a href="#">Media</a></li><li><a href="#">Contact</a></li></ul>
        </div>
        <div>
          <h4>Legal</h4>
          <ul><li><a href="#">Security</a></li><li><a href="#">Privacy Policy</a></li><li><a href="#">Terms &amp; Conditions</a></li></ul>
        </div>
        <div>
          <h4>Subscribe to Weekly News</h4>
          <p>Watch latest update, seasonal, trailer, and top sneakers to your collection.</p>
          <form class="subscribe" novalidate>
            <label class="sr-only" for="sub-email">Email address</label>
            <input id="sub-email" type="email" placeholder="Your email address" autocomplete="email">
            <button class="btn btn--sm" style="--bg:var(--paint);--fg:var(--navy)">Subscribe</button>
          </form>
          <p class="form-msg" role="status"></p>
        </div>
      </div>
      <div class="big-mark" aria-hidden="true">Sneakers<span>Hub</span></div>
      <div class="foot-base"><span>© ${new Date().getFullYear()} SneakersHub. All rights reserved.</span><span>Free shipping · Secure payment · 24/7 support</span></div>
    </div>`;
  document.body.append(footer);

  // overlays
  const scrim = document.createElement("div"); scrim.className = "scrim"; document.body.append(scrim);
  const drawer = document.createElement("aside");
  drawer.className = "drawer"; drawer.setAttribute("aria-label", "Your bag"); drawer.setAttribute("aria-hidden", "true");
  drawer.innerHTML = `<div class="drawer-head"><h2>Your Bag</h2><button class="icon-btn" data-close aria-label="Close bag">${I.close}</button></div>
    <ul class="drawer-list"></ul>
    <div class="drawer-foot">
      <div class="row"><span>Shipping</span><span>Free</span></div>
      <div class="row total"><span>Total</span><span data-total>$0</span></div>
      <button class="btn" data-checkout>Checkout</button>
      <p class="note">Secure payment · Free shipping on every order</p>
    </div>`;
  document.body.append(drawer);

  const search = document.createElement("div");
  search.className = "search-panel"; search.setAttribute("role", "dialog"); search.setAttribute("aria-label", "Search sneakers"); search.setAttribute("aria-hidden", "true");
  search.innerHTML = `<div class="search-field">${I.search}<label class="sr-only" for="q">Search sneakers</label><input id="q" type="search" placeholder="Search sneakers" autocomplete="off"><button class="icon-btn" data-close aria-label="Close search">${I.close}</button></div>
    <ul class="search-results"></ul><p class="search-hint">Try “Jordan”, “Yeezy” or “Boost”.</p>`;
  document.body.append(search);

  const login = document.createElement("dialog");
  login.className = "login"; login.setAttribute("aria-labelledby", "login-title");
  login.innerHTML = `<div class="login-top mat-paint"><h2 id="login-title">Welcome back</h2><p>Log in to see your orders and wishlist.</p><button class="icon-btn" data-close aria-label="Close">${I.close}</button></div>
    <form novalidate>
      <div class="field"><label for="li-email">Email</label><input id="li-email" type="email" autocomplete="email" required><span class="err" aria-live="polite"></span></div>
      <div class="field"><label for="li-pass">Password</label><input id="li-pass" type="password" autocomplete="current-password" required minlength="6"><span class="err" aria-live="polite"></span></div>
      <button class="btn">Log in</button>
    </form>`;
  document.body.append(login);

  const toastEl = document.createElement("div");
  toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.innerHTML = "<i></i><span></span>";
  document.body.append(toastEl);
  let toastT;
  function toast(msg) {
    $("span", toastEl).textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  /* ---------- Header scroll state ---------- */
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Overlay control ---------- */
  let lastFocus = null;
  function openPanel(el, focusSel) {
    lastFocus = document.activeElement;
    el.classList.add("open"); el.setAttribute("aria-hidden", "false");
    scrim.classList.add("open");
    document.body.style.overflow = "hidden";
    setTimeout(() => { const f = focusSel ? $(focusSel, el) : $("button, input, a", el); f && f.focus(); }, 60);
  }
  function closePanels() {
    [drawer, search, sheet].forEach((el) => { el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); });
    scrim.classList.remove("open");
    document.body.style.overflow = "";
    $("[data-open-menu]", header).setAttribute("aria-expanded", "false");
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  scrim.addEventListener("click", closePanels);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanels(); });
  $$("[data-close]", drawer).concat($$("[data-close]", search)).forEach((b) => b.addEventListener("click", closePanels));
  $("[data-close-menu]", sheet).addEventListener("click", closePanels);

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-bag],[data-open-search],[data-open-login],[data-open-menu]");
    if (!t) return;
    e.preventDefault();
    if (t.matches("[data-open-bag]")) openPanel(drawer);
    else if (t.matches("[data-open-search]")) { openPanel(search, "input"); runSearch(""); }
    else if (t.matches("[data-open-menu]")) { t.setAttribute("aria-expanded", "true"); openPanel(sheet); }
    else if (t.matches("[data-open-login]")) { closePanels(); login.showModal(); }
  });

  /* ---------- Bag ---------- */
  function renderBag() {
    const count = bag.reduce((a, b) => a + b.qty, 0);
    const badge = $(".bag-count", header);
    badge.textContent = count;
    badge.classList.toggle("has", count > 0);
    $("[data-open-bag]", header).setAttribute("aria-label", `Open bag, ${count} item${count === 1 ? "" : "s"}`);
    const list = $(".drawer-list", drawer);
    if (!bag.length) {
      list.innerHTML = `<li class="empty">${I.bag}<h3>Your bag is empty</h3><p>Pick a pair and a size — it lands here.</p><a class="btn btn--sm" href="shop.html" style="margin-top:14px">Shop sneakers</a></li>`;
    } else {
      list.innerHTML = bag.map((it, i) => {
        const p = byId(it.id); if (!p) return "";
        return `<li class="line-item">
          <img src="${p.images[0]}" alt="">
          <div><h3>${p.short || p.name}${p.colour ? " · " + p.colour : ""}</h3><small>Size US ${it.size}</small>
            <div class="qty"><button data-dec="${i}" aria-label="Decrease quantity">${I.minus}</button><output>${it.qty}</output><button data-inc="${i}" aria-label="Increase quantity">${I.plus}</button></div></div>
          <div class="end"><b>${money(p.price * it.qty)}</b><button class="remove" data-rm="${i}">Remove</button></div>
        </li>`;
      }).join("");
    }
    const total = bag.reduce((a, it) => a + ((byId(it.id) || { price: 0 }).price * it.qty), 0);
    $("[data-total]", drawer).textContent = money(total);
    $("[data-checkout]", drawer).disabled = !bag.length;
  }
  $(".drawer-list", drawer).addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.inc) bag[+b.dataset.inc].qty = Math.min(9, bag[+b.dataset.inc].qty + 1);
    if (b.dataset.dec) { const it = bag[+b.dataset.dec]; it.qty -= 1; if (it.qty < 1) bag.splice(+b.dataset.dec, 1); }
    if (b.dataset.rm) bag.splice(+b.dataset.rm, 1);
    saveBag();
  });
  $("[data-checkout]", drawer).addEventListener("click", () => toast("Checkout is opening soon — your bag is saved on this device."));

  function addToBag(id, size, qty, fromImg) {
    const p = byId(id); if (!p) return;
    const found = bag.find((b) => b.id === id && b.size === size);
    if (found) found.qty = Math.min(9, found.qty + qty); else bag.push({ id, size, qty });
    saveBag();
    const badge = $(".bag-count", header);
    const done = () => { badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); };
    if (fromImg && !reduced) fly(fromImg, $("[data-open-bag]", header), done); else done();
    toast(`${p.short || p.name} · US ${size} added to your bag`);
  }

  function fly(img, target, cb) {
    const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
    const f = document.createElement("img");
    f.src = img.currentSrc || img.src; f.className = "flyer"; f.alt = "";
    const s = Math.min(160, a.width);
    Object.assign(f.style, { left: a.left + a.width / 2 - s / 2 + "px", top: a.top + a.height / 2 - s / 2 + "px", width: s + "px", height: s + "px" });
    document.body.append(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = f.animate([
      { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1, borderRadius: "12px" },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 120}px) scale(.6) rotate(-14deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-30deg)`, opacity: .3, borderRadius: "50%" }
    ], { duration: 850, easing: "cubic-bezier(.5,0,.3,1)" });
    anim.onfinish = () => { f.remove(); cb && cb(); };
  }

  /* ---------- Wishlist ---------- */
  const isWished = (id) => wish.includes(id);
  function toggleWish(id, btn) {
    wish = isWished(id) ? wish.filter((w) => w !== id) : wish.concat(id);
    saveWish();
    const on = isWished(id);
    $$(`[data-wish="${id}"]`).forEach((b) => { b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Remove from wishlist" : "Save to wishlist"); });
    if (btn) { btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop"); }
    toast(on ? "Saved to your wishlist" : "Removed from your wishlist");
  }

  /* ---------- Cards ---------- */
  function cardHTML(p, i = 0) {
    const on = isWished(p.id);
    const price = p.was ? `<s>${money(p.was)}</s><span class="sale">${money(p.price)}</span>` : money(p.price);
    return `<article class="card tip-in" style="--i:${i};--tilt:${i % 2 ? 2 : -2}deg" data-tilt>
      <div class="card-media">
        <span class="card-brand">${p.brand}</span>
        <img src="${p.images[0]}" alt="${p.name}${p.colour ? " in " + p.colour : ""}" loading="lazy">
        <button class="wish" data-wish="${p.id}" aria-pressed="${on}" aria-label="${on ? "Remove from wishlist" : "Save to wishlist"}">${I.heart}</button>
        <button class="quick-add" data-quick="${p.id}">${I.plus} Add · US 10</button>
      </div>
      <div class="card-body">
        <h3 class="card-title"><a href="product.html?id=${p.id}">${p.short || p.name}${p.colour ? " · " + p.colour : ""}</a></h3>
        <span class="card-price">${price}</span>
        <p class="card-sub">${p.collection}</p>
      </div>
    </article>`;
  }

  document.addEventListener("click", (e) => {
    const w = e.target.closest("[data-wish]");
    if (w) { e.preventDefault(); toggleWish(w.dataset.wish, w); return; }
    const q = e.target.closest("[data-quick]");
    if (q) { e.preventDefault(); const img = q.closest(".card").querySelector(".card-media img"); addToBag(q.dataset.quick, 10, 1, img); }
  });

  /* pointer tilt */
  function bindTilt(root = document) {
    if (reduced || !window.matchMedia("(hover: hover)").matches) return;
    $$("[data-tilt]", root).forEach((el) => {
      if (el._tilt) return; el._tilt = true;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
    });
  }

  /* button fill origin */
  document.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".btn"); if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* reveals */
  let io;
  function observe(root = document) {
    const els = $$(".tip-in, .slide-in, .blur-in, [data-reveal]", root);
    if (!("IntersectionObserver" in window) || reduced) { els.forEach((el) => el.classList.add("in")); return; }
    io = io || new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); en.target.dispatchEvent(new CustomEvent("sh:in")); io.unobserve(en.target); }
    }), { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Search ---------- */
  const qInput = $("input", search), results = $(".search-results", search), hint = $(".search-hint", search);
  function runSearch(q) {
    q = q.trim().toLowerCase();
    const hits = P.filter((p) => !q || [p.name, p.brand, p.collection, p.colour || ""].join(" ").toLowerCase().includes(q));
    results.innerHTML = hits.map((p) => `<li><a href="product.html?id=${p.id}"><img src="${p.images[0]}" alt=""><span><b>${p.short || p.name}${p.colour ? " · " + p.colour : ""}</b><small>${p.brand} · ${p.collection}</small></span><span class="p">${money(p.price)}</span></a></li>`).join("");
    hint.textContent = hits.length ? (q ? `${hits.length} pair${hits.length > 1 ? "s" : ""} found` : "Try “Jordan”, “Yeezy” or “Boost”.") : `No pairs match “${q}”. Try a brand like Nike or Adidas.`;
  }
  qInput.addEventListener("input", () => runSearch(qInput.value));

  /* ---------- Forms ---------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const sub = $(".subscribe", footer), subMsg = $(".form-msg", footer);
  sub.addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = $("input", sub);
    if (!emailOk(inp.value.trim())) { subMsg.textContent = "Enter a valid email, like name@example.com."; subMsg.className = "form-msg err"; inp.focus(); return; }
    subMsg.textContent = "You’re on the list — weekly drops land in your inbox."; subMsg.className = "form-msg ok"; inp.value = "";
  });

  $("[data-close]", login).addEventListener("click", () => login.close());
  login.addEventListener("click", (e) => { if (e.target === login) login.close(); });
  $("form", login).addEventListener("submit", (e) => {
    e.preventDefault();
    const em = $("#li-email", login), pw = $("#li-pass", login);
    let ok = true;
    const setErr = (inp, msg) => { inp.setAttribute("aria-invalid", !!msg); inp.nextElementSibling.textContent = msg || ""; if (msg) ok = false; };
    setErr(em, emailOk(em.value.trim()) ? "" : "Enter the email you signed up with.");
    setErr(pw, pw.value.length >= 6 ? "" : "Password needs at least 6 characters.");
    if (!ok) return;
    login.close(); toast("Accounts are opening soon — we’ll email you when login is live.");
  });

  /* ---------- Boot ---------- */
  renderBag();
  document.addEventListener("DOMContentLoaded", () => { bindTilt(); observe(); });

  window.SH = { P, byId, money, cardHTML, addToBag, toggleWish, isWished, bindTilt, observe, toast, I, reduced, getWish: () => wish.slice() };
})();

// Hosted copy only: remember the chosen product in case the host drops the query string.
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href*="product.html?id="]');
  if (a) try { sessionStorage.setItem("sh-open", new URL(a.href).searchParams.get("id")); } catch {}
}, true);
