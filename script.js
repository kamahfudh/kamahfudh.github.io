(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EMAIL = 'mahfudhkhoiri2906@gmail.com';
  const pad = n => String(n).padStart(2, '0');

  // ---------- Rooms: each product slab carries its own brand colour; the page itself stays pearl ----------
  // Slabs read data-bg / data-accent into --room / --accent. Pearl sections that carry a brand (case bodies) use the deep brand colour as their accent.
  const SLAB = '.project, .case-hero, .next, .scene.explore, .cta, .foot';
  $$('[data-bg]').forEach(el => {
    el.style.setProperty('--room', el.dataset.bg);
    if (el.matches(SLAB)) el.style.setProperty('--accent', el.dataset.accent);
    else if (el.matches('.case-body')) el.style.setProperty('--accent', el.dataset.bg);
  });
  $('meta[name="theme-color"]')?.setAttribute('content', '#f3f4f7');

  // ---------- Header: solid once scrolled, tucks away while reading down ----------
  const top = $('[data-top]');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('is-solid', y > 40);
    top.classList.toggle('is-hidden', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Menu ----------
  const menuBtn = $('[data-menu]');
  const menu = $('[data-menu-panel]');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 600); }
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false); });

  // ---------- Reveals: lines slide up out of their masks, media unclips ----------
  $$('.lines').forEach(l => $$('.w > span', l).forEach((s, i) => s.style.setProperty('--i', i)));
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // ---------- Scroll parallax: each project's layers drift at different speeds ----------
  const layered = $$('.project, [data-parallax]');
  let ticking = false;
  const parallax = () => {
    ticking = false;
    const vh = innerHeight;
    layered.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      if (el.hasAttribute('data-parallax')) el.style.transform = `translateY(${(p * parseFloat(el.dataset.parallax) * vh).toFixed(1)}px)`;
      else el.style.setProperty('--p', p.toFixed(3));
    });
  };
  if (!reduce) {
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
    parallax();
  }

  // ---------- Work index: follows the product in view ----------
  const index = $('.work-index');
  const work = $('.work');
  if (index && work && 'IntersectionObserver' in window) {
    const links = $$('[data-index-link]', index);
    new IntersectionObserver(([en]) => index.classList.toggle('is-shown', en.isIntersecting), { rootMargin: '-40% 0px -40% 0px' }).observe(work);
    const pio = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const i = +en.target.dataset.index;
      links.forEach((a, k) => a.classList.toggle('is-on', k === i));
    }), { rootMargin: '-50% 0px -50% 0px' });
    $$('.project').forEach(p => pio.observe(p));
  }

  // ---------- Hero: device stack leans toward the pointer; the accent word rotates ----------
  const stage = $('[data-stage]');
  if (stage && fine && !reduce) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      stage.style.setProperty('--mx', cx.toFixed(4));
      stage.style.setProperty('--my', cy.toFixed(4));
      requestAnimationFrame(loop);
    };
    loop();
  }
  const rot = $('[data-rotate]');
  if (rot && !reduce) {
    const tones = ['#6d93ff', '#35e0a5', '#ffb54d', '#ff7cb8', '#82caff', '#ff8a73'];
    const spans = rot.dataset.rotate.split(',').map((word, i) => {
      const s = i === 0 ? rot.firstElementChild : document.createElement('span');
      s.textContent = word;
      s.style.color = tones[i % tones.length];
      if (i) rot.append(s);
      return s;
    });
    let w = 0;
    const size = () => { rot.style.width = `${spans[w].offsetWidth}px`; };
    document.fonts?.ready.then(size);
    addEventListener('resize', size);
    size();
    setInterval(() => {
      if (document.hidden || scrollY > innerHeight) return;
      const out = spans[w];
      w = (w + 1) % spans.length;
      out.classList.remove('is-on');
      out.classList.add('is-out');
      spans[w].classList.remove('is-out');
      spans[w].classList.add('is-on');
      size();
      setTimeout(() => out.classList.remove('is-out'), 800);
    }, 2600);
  }

  // ---------- Cursor with labels, and magnetic buttons ----------
  const cursor = $('[data-cursor]');
  if (cursor && fine && !reduce) {
    const label = $('[data-cursor-label]', cursor);
    let x = -100, y = -100, px = -100, py = -100;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cursor.classList.add('is-on'); }, { passive: true });
    // Hide the disc when the pointer leaves the window, so it never parks in a corner.
    document.documentElement.addEventListener('mouseleave', () => cursor.classList.remove('is-on'));
    addEventListener('blur', () => cursor.classList.remove('is-on'));
    const follow = () => {
      px += (x - px) * 0.22;
      py += (y - py) * 0.22;
      cursor.style.transform = `translate(${px}px, ${py}px)`;
      requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor-text]');
      cursor.classList.toggle('is-label', !!t);
      label.textContent = t ? t.dataset.cursorText : '';
    });
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  // ---------- Experience rows preview their project under the pointer ----------
  const preview = $('[data-exp-preview]');
  if (preview && fine) {
    const pimg = document.createElement('img');
    pimg.alt = '';
    preview.append(pimg);
    $$('[data-preview]').forEach(row => {
      row.addEventListener('pointerenter', () => {
        pimg.src = row.dataset.preview;
        preview.classList.add('is-on');
      });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
      row.addEventListener('pointermove', e => { preview.style.left = `${e.clientX + 170}px`; preview.style.top = `${e.clientY}px`; });
    });
  }

  // ---------- Copy email ----------
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const small = $('small', b);
    try { await navigator.clipboard.writeText(b.dataset.copy); small.textContent = 'Copied'; }
    catch (e) { location.href = `mailto:${b.dataset.copy}`; return; }
    setTimeout(() => { small.textContent = 'Copy'; }, 1800);
  }));

  // ---------- Videos play only while on screen ----------
  const vids = $$('video[data-inview-play], video[data-autoplay]');
  if (vids.length && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting && !reduce) en.target.play().catch(() => {});
      else en.target.pause();
    }), { threshold: 0.2 });
    vids.forEach(v => { if (reduce) v.removeAttribute('autoplay'); vio.observe(v); });
  }

  // ---------- Medan clock ----------
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const clocks = $$('[data-clock]');
  const tick = () => {
    const [h, m, s] = fmt.format(new Date()).split(':');
    clocks.forEach(c => { c.textContent = c.hasAttribute('data-seconds') ? `${h}:${m}:${s}` : `${h}:${m}`; });
  };
  tick();
  setInterval(tick, 1000);

  // ---------- Screen viewer ----------
  const lb = $('[data-lb]');
  const stageEl = $('[data-lb-stage]', lb);
  const lbImg = document.createElement('img');
  stageEl.append(lbImg);
  const lbCount = $('[data-lb-count]', lb);
  const lbCap = $('[data-lb-cap]', lb);
  const prev = $('[data-lb-prev]', lb);
  const next = $('[data-lb-next]', lb);
  let set = [];
  let at = 0;
  let opener = null;
  const render = dir => {
    const s = set[at];
    lbImg.src = s.dataset.full;
    lbImg.alt = s.dataset.alt;
    lbCap.textContent = s.dataset.alt;
    lbCount.textContent = `${pad(at + 1)} / ${pad(set.length)}`;
    prev.hidden = next.hidden = set.length < 2;
    if (!reduce) { lbImg.style.setProperty('--from', `${dir * 30}px`); lbImg.classList.remove('is-in'); void lbImg.offsetWidth; lbImg.classList.add('is-in'); }
  };
  $$('[data-shot]').forEach(btn => btn.addEventListener('click', () => {
    set = $$(`[data-shot="${CSS.escape(btn.dataset.shot)}"]`);
    at = set.indexOf(btn);
    opener = btn;
    render(0);
    lb.showModal();
  }));
  prev.addEventListener('click', () => { at = (at - 1 + set.length) % set.length; render(-1); });
  next.addEventListener('click', () => { at = (at + 1) % set.length; render(1); });
  $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') prev.click(); if (e.key === 'ArrowRight') next.click(); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target === stageEl) lb.close(); });
  lb.addEventListener('close', () => { lbImg.removeAttribute('src'); opener?.focus(); });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) (dx > 0 ? prev : next).click();
    sx = null;
  });

  // ---------- Drifting gallery: moves right to left, stops under the pointer. Touch and reduced motion keep the plain scroller ----------
  if (fine && !reduce && 'IntersectionObserver' in window) $$('[data-drift]').forEach(gal => {
    const shots = $$('.shot', gal);
    const track = document.createElement('div');
    track.className = 'drift-track';
    track.append(...shots);
    shots.forEach(shot => {
      const copy = shot.cloneNode(true);
      copy.removeAttribute('data-shot'); // keeps the viewer's count to the real screens
      copy.tabIndex = -1;
      copy.setAttribute('aria-hidden', 'true');
      copy.addEventListener('click', () => shot.click());
      track.append(copy);
    });
    gal.append(track);
    gal.classList.add('is-drifting', 'is-away');
    // Keyboard focus can land on a screen that has drifted out of view: bring it to the left edge.
    track.addEventListener('focusin', e => {
      if (!e.target.matches(':focus-visible')) return;
      const g = gal.getBoundingClientRect();
      const r = e.target.getBoundingClientRect();
      if (r.left >= g.left && r.right <= g.right) return;
      const anim = track.getAnimations()[0];
      const { duration } = anim.effect.getComputedTiming();
      const left = Math.max(0, e.target.offsetLeft - track.offsetLeft - g.width * 0.06);
      anim.currentTime = duration * left / (track.offsetWidth / 2);
    });
    new IntersectionObserver(([en]) => {
      gal.classList.toggle('is-away', !en.isIntersecting);
      if (en.isIntersecting) $$('img', track).forEach(i => { i.loading = 'eager'; });
    }, { rootMargin: '200px 0px' }).observe(gal);
  });

  // ---------- Contact: opens a prefilled email ----------
  const contact = $('#contact-form');
  if (contact) {
    const err = $('[data-contact-error]', contact);
    contact.addEventListener('submit', e => {
      e.preventDefault();
      err.hidden = true;
      if (invalid(contact, ['name', 'email', 'message'], err)) return;
      const f = contact.elements;
      const name = f.name.value.trim();
      const lines = [`Name: ${name}`, `Email: ${f.email.value.trim()}`];
      if (f.company.value.trim()) lines.push(`Company: ${f.company.value.trim()}`);
      lines.push('', f.message.value.trim());
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Project enquiry from ${name || 'website visitor'}`)}&body=${encodeURIComponent(lines.join('\n'))}`;
    });
  }
})();
