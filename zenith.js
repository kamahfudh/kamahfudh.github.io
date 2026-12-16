// Zenith showcase: the pill in the hero, and the surface picker.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- The pill: every view is a size and a picture; going to one morphs the shape ----------
  const demo = $('[data-demo]');
  const shell = $('[data-shell]', demo);
  const cap = $('[data-cap]', demo);
  const tabs = $$('.z-tabs button', demo);
  const spots = $$('[data-nav] button', demo);
  let view = 'home';
  let touched = false;
  let hovered = false;
  let leave;
  const go = key => {
    const tab = tabs.find(t => t.dataset.go === key);
    const img = $(`[data-view="${key}"]`, shell);
    view = key;
    img.loading = 'eager';
    shell.style.setProperty('--w', tab.dataset.w);
    shell.style.setProperty('--h', tab.dataset.h);
    $$('[data-view]', shell).forEach(i => i.classList.toggle('is-on', i === img));
    tabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
    spots.forEach(s => s.classList.toggle('is-on', s.dataset.go === key));
    shell.classList.toggle('no-nav', !spots.some(s => s.dataset.go === key));
    cap.textContent = tab.dataset.text;
    // on a phone the tabs are one scrolling row: keep the lit one in view
    const row = tab.parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - row.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  };
  const pick = key => { touched = true; hovered = false; clearTimeout(leave); go(key); };
  tabs.forEach(t => t.addEventListener('click', () => pick(t.dataset.go)));
  spots.forEach(s => s.addEventListener('click', e => { e.stopPropagation(); const was = hovered; pick(s.dataset.go); hovered = was; }));
  // As in the app: point at the small pill and it opens; move away and it goes back.
  const small = () => ['rest', 'song', 'msg'].includes(view);
  let back = 'rest';
  const open = () => { back = view === 'song' ? 'song' : 'rest'; touched = true; go(view === 'song' ? 'music' : 'home'); };
  if (fine) {
    shell.addEventListener('pointerenter', () => { clearTimeout(leave); if (small() && view !== 'msg') { open(); hovered = true; } });
    shell.addEventListener('pointerleave', () => { if (hovered) leave = setTimeout(() => { hovered = false; go(back); }, 450); });
  }
  shell.addEventListener('click', () => { if (small()) open(); });
  // The one authored moment: the page arrives with the pill resting, then it opens.
  if (reduce) go('home');
  else {
    go('rest');
    setTimeout(() => { if (!touched) go('home'); }, 2300);
  }
  // Fetch the other views once the page is quiet, so switching never shows a gap.
  addEventListener('load', () => setTimeout(() => $$('[data-view]', shell).forEach(i => { i.loading = 'eager'; }), 1200));

  // ---------- Surfaces ----------
  const sec = $('[data-surfaces]');
  const screen = $('[data-surface]', sec);
  const picks = $$('[data-surface-pick]');
  const time = $('[data-time]', sec);
  const blur = $('[data-blur]', sec);
  const ctl = k => $(`[data-ctl="${k}"]`, sec);
  const PHASES = [['dawn', 'Dawn'], ['day', 'Day'], ['golden', 'Golden hour'], ['dusk', 'Dusk'], ['night', 'Night']];
  const faces = $$('[data-face]', sec);
  const blurs = { glass: 22, clear: 3, smoke: 14 };
  let surface = 'sky';
  let want = 'sky-golden';
  const show = (file, alt) => {
    if (want === file) return;
    want = file;
    const src = `images/zenith/${file}.webp`;
    const pre = new Image();
    pre.src = src;
    pre.decode().catch(() => {}).then(() => {
      if (want !== file) return;   // a newer choice was made while this one loaded
      const next = faces.find(f => !f.classList.contains('is-on'));
      const last = faces.find(f => f !== next);
      next.src = src;
      next.alt = alt;
      next.classList.add('is-on');
      last.classList.remove('is-on');
      last.alt = '';
    });
  };
  const paint = () => {
    const [phase, label] = PHASES[+time.value];
    time.setAttribute('aria-valuetext', label);
    $('[data-time-out]', sec).textContent = label;
    screen.dataset.surface = surface;
    if (surface === 'sky') screen.dataset.phase = phase;
    const glassy = surface === 'glass' || surface === 'clear';
    ctl('sky').hidden = surface !== 'sky';
    ctl('blur').hidden = !glassy;
    ctl('still').hidden = surface === 'sky' || glassy;
    if (surface in blurs) {
      screen.style.setProperty('--blur', `${blurs[surface]}px`);
      blur.value = blurs[surface];
      $('[data-blur-out]', sec).textContent = blurs[surface];
    }
    const name = picks.find(p => p.dataset.surfacePick === surface).textContent;
    show(surface === 'sky' ? `sky-${phase}` : `s-${surface}`, `The Zenith music panel in ${name}${surface === 'sky' ? `, at ${label.toLowerCase()}` : ''}`);
  };
  time.addEventListener('input', paint);
  blur.addEventListener('input', () => { blurs[surface] = +blur.value; paint(); });
  picks.forEach(p => p.addEventListener('click', () => {
    surface = p.dataset.surfacePick;
    picks.forEach(q => q.setAttribute('aria-pressed', String(q === p)));
    paint();
  }));
})();
