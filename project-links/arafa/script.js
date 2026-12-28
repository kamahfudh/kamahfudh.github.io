// ---------- header scroll state ----------
const header = document.getElementById('siteHeader');
const heroEl = document.querySelector('.hero, .page-hero');
let heroThreshold = 40;
function computeHeroThreshold() {
  heroThreshold = heroEl ? Math.max(heroEl.offsetHeight - header.offsetHeight, 40) : 40;
}
computeHeroThreshold();
window.addEventListener('resize', computeHeroThreshold);
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > heroThreshold);
});

// ---------- smooth scroll for same-page anchor links only ----------
// (not a sitewide `scroll-behavior:smooth`, which visibly glitches the fixed
// header during fast wheel/trackpad scrolling)
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ---------- burger (mobile) ----------
document.getElementById('burgerBtn').addEventListener('click', () => {
  const links = document.querySelector('.nav-links');
  const open = links.style.display === 'flex';
  links.style.cssText = open ? '' : 'display:flex; flex-direction:column; position:fixed; top:70px; right:20px; background:#052e22; padding:24px; border-radius:16px; gap:18px; box-shadow:0 20px 50px rgba(0,0,0,.4); z-index:200;';
});

// ---------- scroll reveal ----------
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal, .reveal-scale').forEach(el => io.observe(el));

// ---------- bar chart animation ----------
const barIo = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.bar-fill').forEach(f => { f.style.width = f.dataset.w + '%'; });
      barIo.disconnect();
    }
  });
}, { threshold: 0.3 });
const barList = document.getElementById('barList');
if (barList) barIo.observe(barList);

// ---------- widget progress bar fill-in ----------
const progressIo = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const fill = e.target.querySelector('.progress-fill');
      if (fill) fill.style.width = fill.dataset.w + '%';
      progressIo.unobserve(e.target);
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.progress-fill').forEach(f => progressIo.observe(f.closest('.widget-panel')));

// ---------- contact form -> mailto (static site, no backend) ----------
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const formStatus = document.getElementById('formStatus');
  let statusTimer = null;
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }
    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const reason = contactForm.reason.value;
    const phone = contactForm.phone.value.trim();
    const message = contactForm.message.value.trim();
    const subject = encodeURIComponent(`${reason} — from ${name || 'website'}`);
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Reason: ${reason}`,
      phone ? `Phone: ${phone}` : null,
      '',
      message
    ].filter((line) => line !== null);
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:hello@arafa.co?subject=${subject}&body=${body}`;
    if (formStatus) {
      formStatus.classList.add('is-visible');
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => formStatus.classList.remove('is-visible'), 4000);
    }
  });
}

