// Shared chrome for the KL City F.C. inner pages: nav, menu, footer, drawer, toast, reveal.
// Same tokens, crest and icons as the home page (index.html + dash.js).
import { META } from './js/data.js';
import { icon } from './js/icons.js';
import { bagCount, bagHTML, bagRemove } from './catalog.js';

export { icon };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const RM = matchMedia('(prefers-reduced-motion: reduce)');
export const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
export const store = {
  get(k, d) { try { const v = localStorage.getItem('klc-web:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('klc-web:' + k, JSON.stringify(v)); } catch { /* storage blocked */ } },
};
const CREST = 'assets/badges/msl-kuala-lumpur-city.png';
const page = document.body.dataset.page || '';

/* ---------- Theme (dark lead; honours a stored choice; nav toggle) ---------- */
let themePref = store.get('theme', 'dark');
const isDark = () => (themePref === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : themePref === 'dark');
function applyTheme() {
  const dark = isDark();
  for (const el of [document.documentElement, document.body]) { el.classList.toggle('theme-dark', dark); el.classList.toggle('theme-light', !dark); }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0D0D12' : '#FFFFFF');
  const b = document.getElementById('themeBtn');
  if (b) { b.innerHTML = icon(dark ? 'sun' : 'moon', 21); b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); }
}
applyTheme();

/* ---------- Nav + menu ---------- */
const NAV = [['./#news', 'News'], ['./#matches', 'Matches'], ['./#table', 'Table'], ['./#squad', 'First team'], ['./#tickets', 'Tickets'], ['./#shop', 'Shop'], ['./#club', 'Club']];
const bagN = bagCount();
document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">Skip to content</a>
<header class="nav" id="nav"><div class="nav-in">
  <a class="brand" href="./" aria-label="KL City F.C. home"><span class="brand-crest"><img src="${CREST}" alt=""></span><span class="brand-t">KL City <small>F.C.</small></span></a>
  <nav class="links" aria-label="Main">${NAV.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
  <div class="nav-r">
    <button class="icbtn" id="themeBtn" type="button" aria-label="Switch theme"></button>
    <a class="icbtn" href="./#search" aria-label="Search">${icon('search', 21)}</a>
    <button class="icbtn" type="button" id="bagBtn" aria-label="Your bag">${icon('cart', 21)}<b class="dot-n" id="bagN"${bagN ? '' : ' hidden'}>${bagN}</b></button>
    <a class="cta hide-m" href="./#app">${icon('phone', 18)}Get the app</a>
    <button class="icbtn burger" id="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span class="bars"><i></i><i></i></span></button>
  </div></div></header>
<div class="menu" id="menu" hidden><nav class="menu-links" aria-label="Main">${NAV.map(([h, l], i) => `<a href="${h}" style="--i:${i}">${l}</a>`).join('')}</nav>
  <a class="cta wide" href="./#app">${icon('phone', 18)}Get the app</a></div>`);

const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
const setMenu = (open) => { menu.hidden = !open; burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); document.body.style.overflow = open ? 'hidden' : ''; nav.classList.toggle('solid', open || scrollY > 120); };
burger.addEventListener('click', () => setMenu(menu.hidden));
applyTheme();
$('#themeBtn').addEventListener('click', () => { themePref = isDark() ? 'light' : 'dark'; store.set('theme', themePref); applyTheme(); });
const sentinel = $('.phead .crumbs') || $('.phead');
if (sentinel) new IntersectionObserver(([e]) => { if (menu.hidden) nav.classList.toggle('solid', !e.isIntersecting); }, { rootMargin: '-80px 0px 0px 0px' }).observe(sentinel);

/* ---------- Footer ---------- */
const COLS = [
  ['Club', [['./#news', 'News'], ['tv.html', 'KL City TV'], ['squad.html', 'Squad'], ['./#table', 'Table']]],
  ['Fans', [['./#tickets', 'Tickets'], ['membership.html', 'Membership'], ['store.html', 'City Store'], ['./#app', 'KL City app']]],
  ['Help', [['contact.html', 'Contact us'], ['stadium.html', 'Stadium guide'], ['careers.html', 'Careers'], ['partners.html', 'Partners']]],
];
document.body.insertAdjacentHTML('beforeend', `<footer class="site-foot"><div class="wrap"><div class="sf-top">
  <div class="sf-brand"><a class="sf-logo" href="./" aria-label="KL City F.C. home"><span class="sf-crest"><img src="${CREST}" alt=""></span><b>KL City<br>F.C.</b></a>
    <p class="sf-addr">Kuala Lumpur Stadium, Cheras</p><h4 class="sf-h">Follow us</h4>
    <ul class="socials">${['Instagram', 'TikTok', 'Facebook', 'X', 'YouTube'].map((s) => `<li><a href="#" data-soon="${s}">${s}</a></li>`).join('')}</ul></div>
  <nav class="sf-cols" aria-label="Footer">${COLS.map(([h, ls]) => `<div><h4 class="sf-h">${h}</h4><ul>${ls.map(([u, l]) => `<li><a href="${u}"${u === page + '.html' ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></div>`).join('')}</nav>
</div></div>
<div class="sf-bot"><div class="wrap sf-bot-in"><div class="sf-legal"><span>© 2026 Kuala Lumpur City F.C.</span>${['Terms of use', 'Privacy', 'Cookies', 'Accessibility'].map((l) => `<a href="#" data-soon="${l}">${l}</a>`).join('')}</div>
  <p class="sf-data">Real football data, snapshot 7 Oct 2026 · <button type="button" class="ul" id="srcBtn">Sources</button></p></div></div></footer>
<div class="drawer-scrim" id="scrim" hidden></div>
<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle" hidden><button class="icbtn drawer-x" id="drawerX" type="button" aria-label="Close">${icon('close', 21)}</button><div class="drawer-body" id="drawerBody"></div></aside>
<div class="toast" id="toast" role="status" aria-live="polite"></div><canvas class="confetti" id="confetti" aria-hidden="true"></canvas>`);

/* ---------- Toast + confetti ---------- */
let toastT;
export function toast(msg, ic = 'checkCircle') {
  const t = $('#toast'); t.innerHTML = icon(ic, 19) + `<span>${msg}</span>`; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800);
}
export function confetti(x = innerWidth / 2, y = innerHeight / 2) {
  if (RM.matches) return;
  const cv = $('#confetti'), ctx = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#BC1F28', '#E14750', '#E8737A', '#FFFFFF', '#D2232D'];
  const P = Array.from({ length: 90 }, () => ({ x, y, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4, r: Math.random() * 360, vr: (Math.random() - .5) * 18, w: 6 + Math.random() * 6, h: 3 + Math.random() * 5, c: cols[Math.random() * cols.length | 0] }));
  let f = 0;
  (function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach((p) => { p.vy += .42; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r * Math.PI / 180); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
    if (++f < 130) requestAnimationFrame(loop); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })();
}

/* ---------- Drawer ---------- */
let lastFocus;
export function openDrawer(html) {
  lastFocus = document.activeElement;
  const d = $('#drawer'); $('#drawerBody').innerHTML = html; d.classList.remove('out'); d.hidden = false; $('#scrim').hidden = false;
  d.scrollTop = 0; document.body.style.overflow = 'hidden'; $('#drawerX').focus();
}
export function closeDrawer() {
  const d = $('#drawer'); if (d.hidden) return;
  const done = () => { d.hidden = true; $('#scrim').hidden = true; document.body.style.overflow = ''; lastFocus?.focus?.({ preventScroll: true }); };
  if (RM.matches) return done();
  d.classList.add('out'); setTimeout(done, 300);
}
$('#drawerX').addEventListener('click', closeDrawer);
$('#scrim').addEventListener('click', closeDrawer);
$('#drawer').addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const f = $$('#drawer button, #drawer a[href], #drawer input, #drawer select, #drawer textarea'); const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!menu.hidden) setMenu(false); else closeDrawer(); } });

$('#srcBtn').addEventListener('click', () => openDrawer(`<header class="dh"><span class="stk sm" style="--r:-3deg">Data</span><h2 id="drawerTitle">Sources</h2></header><div class="db">
  <p class="lede">Football facts on this site are a public-source snapshot taken 7 Oct 2026.</p>
  <ul class="src-list" style="margin-top:14px">${META.sources.map((x) => `<li><a href="${x.url}" target="_blank" rel="noopener">${esc(x.label)}</a></li>`).join('')}</ul>
  <p class="foot">Anything marked sample on these pages is placeholder content for this preview.</p></div>`));
document.addEventListener('click', (e) => { const a = e.target.closest('[data-soon]'); if (!a) return; e.preventDefault(); toast(`${a.dataset.soon} is coming soon`, 'info'); });

/* ---------- Bag (shared with the home page and the store) ---------- */
export function paintBag(bump) {
  const n = bagCount(), b = $('#bagN'); b.textContent = n; b.hidden = !n;
  $('#bagBtn').setAttribute('aria-label', n ? `Your bag, ${n} item${n > 1 ? 's' : ''}` : 'Your bag, empty');
  if (bump && !RM.matches) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
export const openBag = () => openDrawer(bagHTML());
$('#bagBtn').addEventListener('click', openBag);
paintBag(false);
$('#drawer').addEventListener('click', (e) => {
  const r = e.target.closest('[data-rm]'); if (r) { bagRemove(r.dataset.rm); paintBag(false); openBag(); return; }
  if (e.target.closest('#bagCheckout')) { toast('Checkout is a demo. Nothing was charged', 'cart'); return; }
  if (e.target.closest('[data-close]')) closeDrawer();
});

/* ---------- Icons in static markup, accordions, reveal ---------- */
$$('[data-ic]').forEach((el) => { el.outerHTML = icon(el.dataset.ic, +(el.dataset.size || 20)); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('.acc-q'); if (!b) return;
  const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open);
  const a = document.getElementById(b.getAttribute('aria-controls')); a.hidden = !open;
});
export function reveal(sel) {
  const els = $$(sel); els.forEach((el) => el.classList.add('reveal'));
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 });
  els.forEach((el) => io.observe(el));
}

/* ---------- Forms: label-above fields with inline errors ---------- */
export function validate(form) {
  let first = null;
  $$('[data-req]', form).forEach((f) => {
    const v = (f.type === 'checkbox' ? (f.checked ? 'y' : '') : f.value).trim();
    let msg = '';
    if (!v) msg = f.dataset.req;
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Enter an email address like name@example.com.';
    const err = document.getElementById(f.id + '-err');
    f.setAttribute('aria-invalid', !!msg); if (err) err.textContent = msg;
    if (msg && !first) first = f;
  });
  first?.focus();
  return !first;
}
export function accordion(items, id = 'q') {
  return `<div class="acc">${items.map(([q, a], i) => `<div class="acc-i"><h3><button class="acc-q" type="button" aria-expanded="false" aria-controls="${id}${i}">${esc(q)}${icon('plus', 20)}</button></h3><div class="acc-a" id="${id}${i}" hidden><p>${a}</p></div></div>`).join('')}</div>`;
}
